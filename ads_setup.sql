-- =====================================================================
-- 키워드광고 관리: 광고 클릭 기록 표 (DENTAL MBTI Supabase → SQL Editor 에서 한 번 실행)
--  - 홈페이지(d2dental.co.kr) Worker 가 네이버 광고 클릭 방문을 여기에 기록합니다.
--  - 기록은 비밀 토큰을 아는 Worker 만 넣을 수 있고, 조회는 관리자(role=admin)만 가능합니다.
--  - 90일이 지난 기록은 자동으로 지워집니다 (개인정보처리방침의 보관기간과 동일).
--  - 여러 번 실행해도 안전합니다. 토큰은 처음 한 번만 만들어집니다.
-- =====================================================================
create extension if not exists pgcrypto;

create table if not exists public.ad_clicks (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  ip text, ua text, device text,
  keyword text, query text, rank int, media text,
  ad_group text, keyword_id text, campaign_type text,
  path text, country text, asn int, asorg text
);
create index if not exists ad_clicks_created_idx on public.ad_clicks (created_at desc);
create index if not exists ad_clicks_ip_idx on public.ad_clicks (ip, created_at desc);

alter table public.ad_clicks enable row level security;
drop policy if exists ad_clicks_admin_read on public.ad_clicks;
create policy ad_clicks_admin_read on public.ad_clicks for select
  using (exists (select 1 from public.accounts a where a.id = auth.uid() and a.role = 'admin'));

-- Worker 전용 비밀 토큰 보관 (아무도 직접 읽을 수 없음)
create table if not exists public.ad_settings (k text primary key, v text not null);
alter table public.ad_settings enable row level security;
insert into public.ad_settings (k, v)
  values ('ingest_token', encode(gen_random_bytes(24), 'hex'))
  on conflict (k) do nothing;

create or replace function public.ad_click_log(
  p_token text, p_ip text, p_ua text, p_device text, p_keyword text, p_query text, p_rank int,
  p_media text, p_ad_group text, p_keyword_id text, p_campaign_type text, p_path text,
  p_country text, p_asn int, p_asorg text
) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_token is null or p_token <> (select v from public.ad_settings where k = 'ingest_token') then
    raise exception 'denied';
  end if;
  insert into public.ad_clicks (ip, ua, device, keyword, query, rank, media, ad_group, keyword_id, campaign_type, path, country, asn, asorg)
  values (p_ip, p_ua, p_device, p_keyword, p_query, p_rank, p_media, p_ad_group, p_keyword_id, p_campaign_type, p_path, p_country, p_asn, p_asorg);
  delete from public.ad_clicks where created_at < now() - interval '90 days';
end $$;

revoke all on function public.ad_click_log(text,text,text,text,text,text,int,text,text,text,text,text,text,int,text) from public;
grant execute on function public.ad_click_log(text,text,text,text,text,text,int,text,text,text,text,text,text,int,text) to anon, authenticated;

-- ▼ 마지막 줄: 결과 칸에 나오는 긴 영문·숫자(토큰)를 복사해
--   Cloudflare → d2dental → 설정 → 런타임 변수 및 시크릿 → 변수 추가
--   키: ADS_INGEST_TOKEN / 값: 복사한 토큰 / ✅ 비밀 체크 → 변수 추가 및 배포
select v as "ADS_INGEST_TOKEN (Cloudflare 비밀로 등록)" from public.ad_settings where k = 'ingest_token';
