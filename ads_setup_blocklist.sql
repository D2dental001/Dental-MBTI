-- =====================================================================
-- 키워드광고 관리: 의심 IP 자동 차단용 (DENTAL MBTI Supabase → SQL Editor 에서 한 번 실행)
--  - 홈페이지 Worker 가 비밀 토큰(ADS_INGEST_TOKEN)으로 최근 광고 클릭 IP 요약을 가져갑니다.
--  - 여러 번 실행해도 안전합니다.
-- =====================================================================
create or replace function public.ad_click_suspects(p_token text, p_days int default 3)
returns table(ip text, country text, asorg text, n bigint)
language plpgsql security definer set search_path = public as $$
begin
  if p_token is null or p_token <> (select v from public.ad_settings where k = 'ingest_token') then
    raise exception 'denied';
  end if;
  return query
    select c.ip, max(c.country), max(c.asorg), count(*)::bigint
    from public.ad_clicks c
    where c.created_at > now() - make_interval(days => greatest(1, least(coalesce(p_days,3), 30))) and c.ip is not null and c.ip <> ''
    group by c.ip;
end $$;
revoke all on function public.ad_click_suspects(text,int) from public;
grant execute on function public.ad_click_suspects(text,int) to anon, authenticated;
