// 관리자 전용: 홈페이지·블로그 노출 최적화 분석 API
// POST /api/seo-audit  { url, region, keywords, industry, name }
// Authorization: Bearer <로그인한 관리자의 Supabase access token>
const { analyze } = require('./_seo-engine');

const SUPA_URL = 'https://fpkncnlslyojvbscsatl.supabase.co';
const SUPA_KEY = 'sb_publishable_esByF7c4c3dR2VU9cKS8fg_xu1ROIZo'; // 공개용 키 (supabase-init.js와 동일)

async function isAdmin(token) {
  if (!token) return false;
  const h = { apikey: SUPA_KEY, Authorization: 'Bearer ' + token };
  const u = await fetch(SUPA_URL + '/auth/v1/user', { headers: h });
  if (!u.ok) return false;
  const user = await u.json();
  const a = await fetch(`${SUPA_URL}/rest/v1/accounts?id=eq.${encodeURIComponent(user.id)}&select=role,is_active`, { headers: h });
  if (!a.ok) return false;
  const rows = await a.json();
  return !!(rows[0] && rows[0].role === 'admin' && rows[0].is_active !== false);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method !== 'POST') { res.status(405).json({ error: 'POST만 지원합니다.' }); return; }
  try {
    const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!(await isAdmin(token))) { res.status(401).json({ error: '관리자 로그인이 필요합니다. 다시 로그인해 주세요.' }); return; }
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const result = await analyze(body, process.env);
    res.status(200).json(result);
  } catch (e) {
    res.status(400).json({ error: e.message || '분석 중 오류가 발생했습니다.' });
  }
};
