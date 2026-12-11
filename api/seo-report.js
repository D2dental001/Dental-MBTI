// 무료 노출 점검 자동 리포트용: 비밀 토큰으로만 호출 (관리자 로그인 없이, Cloudflare Worker가 호출)
// POST /api/seo-report { token, clinic, name, url, noSite, region, keywords }
// → { ok, subject, html, text, total, grade, scores }
const { analyze } = require('./_seo-engine');
const { renderReportEmail } = require('./_seo-mail');
const SUPA_URL = 'https://fpkncnlslyojvbscsatl.supabase.co';
const SUPA_KEY = 'sb_publishable_esByF7c4c3dR2VU9cKS8fg_xu1ROIZo'; // 공개용 키 (supabase-init.js와 동일)

async function tokenOk(token) {
  if (!token || String(token).length < 20) return false;
  const r = await fetch(SUPA_URL + '/rest/v1/rpc/diag_check', { method: 'POST', headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_token: token }) });
  if (!r.ok) return false;
  return (await r.json()) === true;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method !== 'POST') { res.status(405).json({ error: 'POST만 지원합니다.' }); return; }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    if (!(await tokenOk(body.token))) { res.status(401).json({ error: 'denied' }); return; }
    const clinic = String(body.clinic || '').trim().slice(0, 40);
    const input = { url: String(body.url || '').trim(), noSite: !!body.noSite, region: String(body.region || '').trim().slice(0, 30), keywords: String(body.keywords || '').slice(0, 200), industry: 'dental', name: clinic };
    const result = await analyze(input, process.env);
    const mail = renderReportEmail(result, { clinic, name: String(body.name || '').trim().slice(0, 30) });
    res.status(200).json({ ok: true, ...mail, total: result.total, grade: result.grade, scores: result.indicators.map(i => `${i.name} ${i.score}`).join(' / '), exposureEnabled: !!(result.exposure && result.exposure.enabled && result.exposure.rows && result.exposure.rows.length) });
  } catch (e) {
    res.status(200).json({ ok: false, error: String(e.message || e).slice(0, 300), code: e.code || '' });
  }
};
