// =====================================================================
// 이 파일 상단 두 줄만 본인 Supabase 프로젝트 값으로 바꾸면 됩니다.
// Supabase 대시보드 → Project Settings → API 에서 확인할 수 있습니다.
// =====================================================================
const SUPABASE_URL = "https://fpkncnlslyojvbscsatl.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_esByF7c4c3dR2VU9cKS8fg_xu1ROIZo";
// =====================================================================

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 현재 로그인한 사람의 accounts 테이블 정보(역할, 활성여부, 치과명, 로고 등)를 가져옵니다.
async function sbGetMyProfile() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data, error } = await sb.from('accounts').select('*').eq('id', user.id).single();
  if (error) { console.error('[sbGetMyProfile]', error); return null; }
  return data;
}

// 로그인 성공 직후 호출합니다. 동시접속 제한은 없으므로 DB에는 아무것도 기록하지 않고,
// 이 브라우저 탭에 "로그인함" 표시만 남겨 새로고침 시 자동으로 이어서 쓸 수 있게 합니다.
async function sbClaimSession(accountId) {
  sessionStorage.setItem('sb_session_id', 'local-' + Date.now());
}

// 체험 계정: accounts.expires_at(만료 시각)이 지났으면 true. 값이 없으면 기한 없는 일반 계정입니다.
function sbIsExpired(profile) {
  return !!(profile && profile.expires_at && new Date(profile.expires_at).getTime() < Date.now());
}

// 로그인이 필요한 화면(문진표, 분석 화면 등)에서 페이지가 열릴 때 호출합니다.
// 로그인이 안 되어 있으면 즉시 로그인 페이지로 보냅니다.
async function sbRequireLogin(loginPageUrl) {
  const profile = await sbGetMyProfile();
  if (!profile) { location.href = loginPageUrl; return null; }
  if (!profile.is_active) {
    alert('관리자에 의해 계정 사용이 정지되었습니다.');
    await sb.auth.signOut();
    location.href = loginPageUrl;
    return null;
  }
  if (sbIsExpired(profile)) {
    alert('체험 기간이 종료되었습니다. 디투덴탈 담당자에게 문의해 주세요.');
    await sb.auth.signOut();
    location.href = loginPageUrl;
    return null;
  }
  return profile;
}

// 보호된 화면에서 계속 실행하며, 계정이 정지(비활성)되었는지 주기적으로(기본 20초) 검사합니다.
// 같은 계정으로 여러 기기·여러 명이 동시에 접속해도 서로 로그아웃되지 않습니다.
function sbStartGuard(loginPageUrl, intervalMs) {
  async function check() {
    const profile = await sbGetMyProfile();
    if (!profile) { location.href = loginPageUrl; return; }
    if (!profile.is_active) {
      alert('관리자에 의해 계정 사용이 정지되었습니다.');
      await sb.auth.signOut();
      sessionStorage.removeItem('sb_session_id');
      location.href = loginPageUrl;
      return;
    }
    if (sbIsExpired(profile)) {
      alert('체험 기간이 종료되었습니다. 디투덴탈 담당자에게 문의해 주세요.');
      await sb.auth.signOut();
      sessionStorage.removeItem('sb_session_id');
      location.href = loginPageUrl;
    }
  }
  check();
  return setInterval(check, intervalMs || 20000);
}
