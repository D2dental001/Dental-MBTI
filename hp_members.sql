-- =====================================================================
-- 홈페이지 회원(치료 전후 사진 열람용) 설정 스크립트
-- Supabase → SQL Editor 에 이 파일 내용을 전부 붙여넣고 [Run] 한 번만 실행하세요.
--
-- · DENTAL MBTI 포털 로그인(Supabase Auth, accounts 테이블)과 완전히 분리된 별도 회원입니다.
--   홈페이지 회원은 포털에 로그인할 수 없습니다.
-- · 비밀번호는 bcrypt 해시로만 저장합니다(원문 저장 안 함).
-- · 회원 표·세션 표는 외부에서 직접 읽거나 쓸 수 없고, 아래 함수로만 다룹니다.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.hp_members (
  id uuid primary key default gen_random_uuid(),
  site text not null,
  email text not null,
  name text,
  pw_hash text not null,
  agreed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  last_login_at timestamptz,
  unique (site, email)
);

create table if not exists public.hp_member_sessions (
  token text primary key,
  member_id uuid not null references public.hp_members(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '90 days'
);

alter table public.hp_members enable row level security;
alter table public.hp_member_sessions enable row level security;
-- 정책을 만들지 않으므로 anon/authenticated 사용자는 두 표를 직접 볼 수 없습니다.

-- 관리자(포털 admin)는 회원 목록을 볼 수 있음
drop policy if exists "hp_members admin read" on public.hp_members;
create policy "hp_members admin read" on public.hp_members for select
  using (exists (select 1 from public.accounts a where a.id = auth.uid() and a.role = 'admin'));

-- 준비 확인용
create or replace function public.hp_member_ready() returns boolean
language sql stable as $$ select true $$;

-- 회원가입 → 세션 토큰 반환
create or replace function public.hp_member_signup(p_site text, p_email text, p_pw text, p_name text, p_agree boolean)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v_id uuid; v_tok text; v_email text := lower(trim(p_email));
begin
  if not coalesce(p_agree, false) then raise exception 'AGREE_REQUIRED'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'BAD_EMAIL'; end if;
  if length(coalesce(p_pw, '')) < 8 then raise exception 'SHORT_PW'; end if;
  if exists (select 1 from hp_members where site = p_site and email = v_email) then raise exception 'EXISTS'; end if;
  insert into hp_members(site, email, name, pw_hash, last_login_at)
    values (left(p_site, 80), v_email, left(nullif(trim(p_name), ''), 40), crypt(p_pw, gen_salt('bf')), now())
    returning id into v_id;
  v_tok := encode(gen_random_bytes(24), 'hex');
  insert into hp_member_sessions(token, member_id) values (v_tok, v_id);
  return v_tok;
end $$;

-- 로그인 → 세션 토큰 반환
create or replace function public.hp_member_login(p_site text, p_email text, p_pw text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v_id uuid; v_hash text; v_tok text;
begin
  select id, pw_hash into v_id, v_hash from hp_members where site = p_site and email = lower(trim(p_email));
  if v_id is null or crypt(p_pw, v_hash) <> v_hash then raise exception 'BAD_LOGIN'; end if;
  update hp_members set last_login_at = now() where id = v_id;
  delete from hp_member_sessions where member_id = v_id and expires_at < now();
  v_tok := encode(gen_random_bytes(24), 'hex');
  insert into hp_member_sessions(token, member_id) values (v_tok, v_id);
  return v_tok;
end $$;

-- 토큰 확인
create or replace function public.hp_member_check(p_token text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from hp_member_sessions where token = p_token and expires_at > now());
$$;

-- 로그아웃
create or replace function public.hp_member_logout(p_token text)
returns void language sql security definer set search_path = public as $$
  delete from hp_member_sessions where token = p_token;
$$;

-- 회원 탈퇴(정보 즉시 삭제)
create or replace function public.hp_member_delete(p_token text)
returns void language sql security definer set search_path = public as $$
  delete from hp_members where id = (select member_id from hp_member_sessions where token = p_token and expires_at > now());
$$;

revoke all on function public.hp_member_signup(text, text, text, text, boolean) from public;
revoke all on function public.hp_member_login(text, text, text) from public;
grant execute on function public.hp_member_ready() to anon, authenticated;
grant execute on function public.hp_member_signup(text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.hp_member_login(text, text, text) to anon, authenticated;
grant execute on function public.hp_member_check(text) to anon, authenticated;
grant execute on function public.hp_member_logout(text) to anon, authenticated;
grant execute on function public.hp_member_delete(text) to anon, authenticated;
