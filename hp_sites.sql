-- =====================================================================
-- 병원 홈페이지 게시(공개) 설정 — 홈페이지 스튜디오 [🌐 게시]
-- Supabase → SQL Editor 에 전부 붙여넣고 [Run] 한 번만 실행
--
-- · hp-sites 저장소: 병원마다 '<사이트키>/' 폴더에 완성된 HTML·사진 (공개 읽기, 관리자만 쓰기)
-- · hp_sites 표: 도메인 → 병원 폴더 연결표 (Cloudflare 서버가 읽음)
-- =====================================================================

insert into storage.buckets (id, name, public)
values ('hp-sites', 'hp-sites', true)
on conflict (id) do update set public = true;

drop policy if exists "hp-sites admin insert" on storage.objects;
create policy "hp-sites admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'hp-sites' and exists (select 1 from public.accounts a where a.id = (select auth.uid()) and a.role = 'admin'));
drop policy if exists "hp-sites admin update" on storage.objects;
create policy "hp-sites admin update" on storage.objects for update to authenticated
  using (bucket_id = 'hp-sites' and exists (select 1 from public.accounts a where a.id = (select auth.uid()) and a.role = 'admin'));
drop policy if exists "hp-sites admin delete" on storage.objects;
create policy "hp-sites admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'hp-sites' and exists (select 1 from public.accounts a where a.id = (select auth.uid()) and a.role = 'admin'));
drop policy if exists "hp-sites admin select" on storage.objects;
create policy "hp-sites admin select" on storage.objects for select to authenticated
  using (bucket_id = 'hp-sites' and exists (select 1 from public.accounts a where a.id = (select auth.uid()) and a.role = 'admin'));

create table if not exists public.hp_sites (
  site_key text primary key,
  portfolio_id text,
  title text,
  domains text[] not null default '{}',
  page_count int,
  published_at timestamptz,
  active boolean not null default true
);
alter table public.hp_sites enable row level security;

-- 누구나 '연결표'만 읽기 가능 (도메인 → 폴더 이름. 개인정보 없음)
drop policy if exists "hp_sites public read" on public.hp_sites;
create policy "hp_sites public read" on public.hp_sites for select using (active);
drop policy if exists "hp_sites admin all" on public.hp_sites;
create policy "hp_sites admin all" on public.hp_sites for all to authenticated
  using (exists (select 1 from public.accounts a where a.id = (select auth.uid()) and a.role = 'admin'))
  with check (exists (select 1 from public.accounts a where a.id = (select auth.uid()) and a.role = 'admin'));

select 'hp_sites ready' as result;
