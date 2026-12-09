-- =====================================================================
-- 병원 홈페이지 팝업 관리 — 병원별 관리자 계정 + 팝업 (홈페이지 스튜디오)
-- Supabase → SQL Editor 에 전부 붙여넣고 [Run] 한 번만 실행 (다시 실행해도 안전)
--
-- · 병원 관리자 계정은 DENTAL MBTI 포털 로그인과 완전히 분리 (비밀번호는 bcrypt 해시만 저장)
-- · 계정 만들기·비밀번호 변경은 포털 관리자(accounts.role='admin')만 가능 — 스튜디오 [팝업 관리]
-- · 표는 외부에서 직접 읽거나 쓸 수 없고 아래 함수로만 다룹니다 (RLS, 정책 없음)
-- · 팝업 이미지는 표에 압축 이미지(data URL)로 저장 → Cloudflare 서버가 1년 캐시해서 전달
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.hp_padmins (
  site text primary key,
  login_id text not null,
  pw_hash text not null,
  fails int not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.hp_padmin_sessions (
  token text primary key,
  site text not null references public.hp_padmins(site) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '12 hours'
);

create table if not exists public.hp_popups (
  id uuid primary key default gen_random_uuid(),
  site text not null,
  title text not null default '',
  link text not null default '',
  new_tab boolean not null default false,
  device text not null default 'all' check (device in ('all','pc','mo')),
  start_on date,
  end_on date,
  sort int not null default 0,
  active boolean not null default true,
  img text not null,
  img_w int not null default 0,
  img_h int not null default 0,
  ver int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists hp_popups_site_idx on public.hp_popups (site, sort);

alter table public.hp_padmins enable row level security;
alter table public.hp_padmin_sessions enable row level security;
alter table public.hp_popups enable row level security;

-- 포털 관리자: 병원 관리자 계정 만들기 / 비밀번호 변경
create or replace function public.hp_padmin_set(p_site text, p_id text, p_pw text)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from public.accounts a where a.id = auth.uid() and a.role = 'admin') then raise exception 'NOT_ADMIN'; end if;
  if coalesce(trim(p_site),'') = '' or coalesce(trim(p_id),'') = '' then raise exception 'BAD_INPUT'; end if;
  if length(coalesce(p_pw,'')) < 6 then raise exception 'PW_SHORT'; end if;
  insert into public.hp_padmins(site, login_id, pw_hash) values (lower(trim(p_site)), lower(trim(p_id)), crypt(p_pw, gen_salt('bf', 10)))
  on conflict (site) do update set login_id = excluded.login_id, pw_hash = excluded.pw_hash, fails = 0, locked_until = null, updated_at = now();
  delete from public.hp_padmin_sessions where site = lower(trim(p_site));
end $$;

-- 포털 관리자: 계정 확인 (아이디만)
create or replace function public.hp_padmin_get(p_site text)
returns text language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.accounts a where a.id = auth.uid() and a.role = 'admin') then raise exception 'NOT_ADMIN'; end if;
  return (select login_id from public.hp_padmins where site = lower(trim(p_site)));
end $$;

-- 병원 관리자 로그인 → 세션 토큰 (10번 틀리면 15분 잠금)
create or replace function public.hp_padmin_login(p_site text, p_id text, p_pw text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare r public.hp_padmins%rowtype; v_tok text;
begin
  select * into r from public.hp_padmins where site = lower(trim(p_site));
  if not found then perform pg_sleep(0.5); raise exception 'LOGIN_FAIL'; end if;
  if r.locked_until is not null and r.locked_until > now() then raise exception 'LOCKED'; end if;
  if r.login_id <> lower(trim(coalesce(p_id,''))) or r.pw_hash <> crypt(coalesce(p_pw,''), r.pw_hash) then
    update public.hp_padmins set fails = fails + 1, locked_until = case when fails + 1 >= 10 then now() + interval '15 minutes' else null end where site = r.site;
    perform pg_sleep(0.5); raise exception 'LOGIN_FAIL';
  end if;
  update public.hp_padmins set fails = 0, locked_until = null where site = r.site;
  delete from public.hp_padmin_sessions where expires_at < now();
  v_tok := encode(gen_random_bytes(32), 'hex');
  insert into public.hp_padmin_sessions(token, site) values (v_tok, r.site);
  return v_tok;
end $$;

create or replace function public.hp_padmin_site(p_token text)
returns text language sql stable security definer set search_path = public as $$
  select site from public.hp_padmin_sessions where token = p_token and expires_at > now()
$$;
revoke all on function public.hp_padmin_site(text) from public, anon, authenticated;

create or replace function public.hp_padmin_logout(p_token text)
returns void language sql security definer set search_path = public as $$
  delete from public.hp_padmin_sessions where token = p_token
$$;

-- 병원 관리자: 내 병원 팝업 목록 (이미지 포함)
create or replace function public.hp_popup_admin_list(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_site text := public.hp_padmin_site(p_token);
begin
  if v_site is null then raise exception 'SESSION'; end if;
  return coalesce((select jsonb_agg(to_jsonb(p) - 'site' order by p.sort, p.created_at) from public.hp_popups p where p.site = v_site), '[]'::jsonb);
end $$;

-- 병원 관리자: 팝업 저장 (id 없으면 새로 만들기)
create or replace function public.hp_popup_save(p_token text, p jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_site text := public.hp_padmin_site(p_token); v_id uuid := nullif(p->>'id','')::uuid; v_img text := coalesce(p->>'img',''); v_link text := trim(coalesce(p->>'link',''));
begin
  if v_site is null then raise exception 'SESSION'; end if;
  if v_link <> '' and v_link !~* '^(https?://|/)' then raise exception 'BAD_LINK'; end if;
  if v_img <> '' and (v_img !~ '^data:image/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$' or length(v_img) > 1400000) then raise exception 'BAD_IMG'; end if;
  if v_id is null then
    if v_img = '' then raise exception 'NO_IMG'; end if;
    if (select count(*) from public.hp_popups where site = v_site) >= 12 then raise exception 'TOO_MANY'; end if;
    insert into public.hp_popups(site, title, link, new_tab, device, start_on, end_on, sort, active, img, img_w, img_h)
    values (v_site, left(coalesce(p->>'title',''),100), v_link, coalesce((p->>'new_tab')::boolean,false), coalesce(nullif(p->>'device',''),'all'),
            nullif(p->>'start_on','')::date, nullif(p->>'end_on','')::date, coalesce((p->>'sort')::int,0), coalesce((p->>'active')::boolean,true),
            v_img, coalesce((p->>'img_w')::int,0), coalesce((p->>'img_h')::int,0))
    returning id into v_id;
  else
    update public.hp_popups set title = left(coalesce(p->>'title',''),100), link = v_link, new_tab = coalesce((p->>'new_tab')::boolean,false),
      device = coalesce(nullif(p->>'device',''),'all'), start_on = nullif(p->>'start_on','')::date, end_on = nullif(p->>'end_on','')::date,
      sort = coalesce((p->>'sort')::int,0), active = coalesce((p->>'active')::boolean,true),
      img = case when v_img <> '' then v_img else img end,
      img_w = case when v_img <> '' then coalesce((p->>'img_w')::int,0) else img_w end,
      img_h = case when v_img <> '' then coalesce((p->>'img_h')::int,0) else img_h end,
      ver = case when v_img <> '' then ver + 1 else ver end, updated_at = now()
    where id = v_id and site = v_site;
    if not found then raise exception 'NOT_FOUND'; end if;
  end if;
  return v_id;
end $$;

create or replace function public.hp_popup_delete(p_token text, p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_site text := public.hp_padmin_site(p_token);
begin
  if v_site is null then raise exception 'SESSION'; end if;
  delete from public.hp_popups where id = p_id and site = v_site;
end $$;

-- 공개: 오늘(한국 시간) 보여줄 팝업 목록 (이미지 제외)
create or replace function public.hp_popup_public(p_site text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'v',ver,'t',title,'l',link,'nt',new_tab,'d',device,'w',img_w,'h',img_h,'e',end_on) order by sort, created_at), '[]'::jsonb)
  from public.hp_popups
  where site = lower(p_site) and active
    and (start_on is null or start_on <= (now() at time zone 'Asia/Seoul')::date)
    and (end_on is null or end_on >= (now() at time zone 'Asia/Seoul')::date)
$$;

-- 공개: 팝업 이미지 1장 (Cloudflare 서버가 받아서 캐시)
create or replace function public.hp_popup_img(p_site text, p_id uuid)
returns text language sql stable security definer set search_path = public as $$
  select img from public.hp_popups where site = lower(p_site) and id = p_id and active
$$;

grant execute on function public.hp_padmin_set(text,text,text), public.hp_padmin_get(text) to authenticated;
grant execute on function public.hp_padmin_login(text,text,text), public.hp_padmin_logout(text), public.hp_popup_admin_list(text),
  public.hp_popup_save(text,jsonb), public.hp_popup_delete(text,uuid), public.hp_popup_public(text), public.hp_popup_img(text,uuid) to anon, authenticated;
