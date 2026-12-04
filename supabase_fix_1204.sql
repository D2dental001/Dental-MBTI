-- 2026-12-04 Supabase 보안 점검 정리 (Advisor 경고)
-- A) 면접 설문용 회사 조회를 '토큰을 알 때 한 곳만' 돌려주는 함수로 (토큰 목록 노출 방지)
create or replace function public.hr_company_by_token(p_token text)
returns table(id uuid, name text, share_token uuid)
language sql stable security definer set search_path = public as $$
  select c.id, c.name, c.share_token from hr_company c
  where p_token ~* '^[0-9a-f-]{36}$' and c.share_token = p_token::uuid limit 1;
$$;
revoke all on function public.hr_company_by_token(text) from public;
grant execute on function public.hr_company_by_token(text) to anon, authenticated;

-- B) 거래처 치과 목록 뷰: 호출한 사람 권한으로만 보이게 (외부에서 목록 조회 차단)
alter view public.clinic_public_info set (security_invoker = true);
revoke select on public.clinic_public_info from anon;

-- C) 보안 규칙 속도 개선: auth.uid() 등을 (select auth.uid())로 — 의미는 같고 한 번만 계산
do $$ declare r record; q text; c text; begin
  for r in select * from pg_policies where schemaname = 'public'
    and ((qual ~ 'auth\.(uid|role|jwt)\(\)' and qual !~ 'SELECT auth\.') or (with_check ~ 'auth\.(uid|role|jwt)\(\)' and with_check !~ 'SELECT auth\.'))
  loop
    q := r.qual; c := r.with_check;
    if q is not null and q !~ 'SELECT auth\.' then q := regexp_replace(q, 'auth\.(uid|role|jwt)\(\)', '(select auth.\1())', 'g'); end if;
    if c is not null and c !~ 'SELECT auth\.' then c := regexp_replace(c, 'auth\.(uid|role|jwt)\(\)', '(select auth.\1())', 'g'); end if;
    execute format('alter policy %I on public.%I %s %s', r.policyname, r.tablename,
      case when q is not null then 'using (' || q || ')' else '' end,
      case when c is not null then 'with check (' || c || ')' else '' end);
  end loop;
end $$;
