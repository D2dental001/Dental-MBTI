-- =====================================================================
-- 고객용 시안 링크 설정 스크립트 (홈페이지 스튜디오)
-- Supabase → SQL Editor 에 이 파일 내용을 전부 붙여넣고 [Run] 한 번만 실행하세요.
--
-- · 시안 링크에는 '그 시안의 완성된 화면'만 저장됩니다(스튜디오 엔진·다른 테마·원본 데이터 없음).
-- · 링크마다 만료일, 끊기, PIN(선택), 열람 기록이 있습니다.
-- · 표는 외부에서 직접 읽을 수 없고, 고객은 hp_preview_get 함수로 '한 페이지씩'만 받습니다.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.hp_previews (
  token text primary key,
  portfolio_id text,
  title text,
  recipient text,
  pages jsonb not null,               -- { 페이지주소: 압축된 화면 }
  home text not null,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked boolean not null default false,
  pin_hash text,
  pin_fail int not null default 0,
  pin_fail_at timestamptz,
  view_count int not null default 0,
  last_view_at timestamptz
);

create table if not exists public.hp_preview_views (
  id bigserial primary key,
  token text not null references public.hp_previews(token) on delete cascade,
  page text,
  at timestamptz not null default now(),
  ip text,
  ua text
);
create index if not exists hp_preview_views_token on public.hp_preview_views(token, at desc);

alter table public.hp_previews enable row level security;
alter table public.hp_preview_views enable row level security;

-- 관리자만 목록 보기·끊기·연장 가능 (고객은 표에 직접 접근 불가)
drop policy if exists "hp_previews admin all" on public.hp_previews;
create policy "hp_previews admin all" on public.hp_previews for all
  using (exists (select 1 from public.accounts a where a.id = auth.uid() and a.role = 'admin'))
  with check (exists (select 1 from public.accounts a where a.id = auth.uid() and a.role = 'admin'));
drop policy if exists "hp_preview_views admin read" on public.hp_preview_views;
create policy "hp_preview_views admin read" on public.hp_preview_views for select
  using (exists (select 1 from public.accounts a where a.id = auth.uid() and a.role = 'admin'));

-- 관리자: 시안 링크 만들기 (PIN은 암호화해서 저장)
create or replace function public.hp_preview_create(p_token text, p_portfolio text, p_title text, p_recipient text,
  p_pages jsonb, p_home text, p_days int, p_pin text)
returns text language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from accounts a where a.id = auth.uid() and a.role = 'admin') then raise exception 'NOT_ADMIN'; end if;
  if length(coalesce(p_token, '')) < 24 then raise exception 'BAD_TOKEN'; end if;
  insert into hp_previews(token, portfolio_id, title, recipient, pages, home, expires_at, pin_hash)
  values (p_token, p_portfolio, left(p_title, 120), left(p_recipient, 80), p_pages, p_home,
          now() + make_interval(days => greatest(1, least(coalesce(p_days, 14), 90))),
          case when coalesce(p_pin, '') = '' then null else crypt(p_pin, gen_salt('bf')) end);
  return p_token;
end $$;

-- 고객: 시안 한 페이지 받기 (만료·끊김·PIN 확인, 열람 기록)
create or replace function public.hp_preview_get(p_token text, p_page text, p_pin text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare r hp_previews%rowtype; v_page text; v_h json;
begin
  select * into r from hp_previews where token = p_token;
  if not found or r.revoked then return json_build_object('error', 'NOT_FOUND'); end if;
  if r.expires_at < now() then return json_build_object('error', 'EXPIRED'); end if;
  if r.pin_hash is not null then
    if r.pin_fail >= 10 and r.pin_fail_at > now() - interval '15 minutes' then
      return json_build_object('error', 'LOCKED');
    end if;
    if coalesce(p_pin, '') = '' then return json_build_object('error', 'PIN_REQUIRED'); end if;
    if crypt(p_pin, r.pin_hash) <> r.pin_hash then
      update hp_previews set pin_fail = case when pin_fail_at < now() - interval '15 minutes' then 1 else pin_fail + 1 end,
        pin_fail_at = now() where token = p_token;
      return json_build_object('error', 'BAD_PIN');
    end if;
    if r.pin_fail > 0 then update hp_previews set pin_fail = 0 where token = p_token; end if;
  end if;
  v_page := coalesce(nullif(p_page, ''), r.home);
  if not (r.pages ? v_page) then v_page := r.home; end if;
  begin v_h := current_setting('request.headers', true)::json; exception when others then v_h := null; end;
  insert into hp_preview_views(token, page, ip, ua)
    values (p_token, v_page, left(split_part(coalesce(v_h->>'x-forwarded-for', ''), ',', 1), 60), left(coalesce(v_h->>'user-agent', ''), 300));
  update hp_previews set view_count = view_count + 1, last_view_at = now() where token = p_token;
  return json_build_object('html', r.pages->>v_page, 'page', v_page, 'title', r.title, 'recipient', r.recipient, 'expires', r.expires_at);
end $$;

revoke all on function public.hp_preview_create(text, text, text, text, jsonb, text, int, text) from public;
grant execute on function public.hp_preview_create(text, text, text, text, jsonb, text, int, text) to authenticated;
grant execute on function public.hp_preview_get(text, text, text) to anon, authenticated;
