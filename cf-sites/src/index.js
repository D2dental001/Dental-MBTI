/* 병원 홈페이지 서버 (Cloudflare Worker)
   도메인 → hp_sites 연결표 → Supabase Storage 'hp-sites/<사이트키>/' 의 완성된 HTML·사진을 그대로 응답
   · 검색봇·AI 검색이 받는 화면 = 완성된 HTML (스크립트 실행 불필요)
   · /_s/<사이트키>/… : 도메인 연결 전 미리보기 (검색 제외)
   · www.도메인 → 도메인 (301), http → https 는 Cloudflare 설정
*/
const MAP_TTL = 60;
let MAP = null, MAP_AT = 0, VER = {};

async function siteMap(env){
  if (MAP && Date.now() - MAP_AT < MAP_TTL * 1000) return MAP;
  const r = await fetch(`${env.SUPA_URL}/rest/v1/hp_sites?select=site_key,domains,published_at&active=eq.true`, { headers: { apikey: env.SUPA_KEY, authorization: `Bearer ${env.SUPA_KEY}` }, cf: { cacheTtl: MAP_TTL } });
  if (!r.ok) { if (MAP) return MAP; throw new Error('map ' + r.status); }
  const m = {}, v = {}; for (const row of await r.json()){ v[row.site_key] = Date.parse(row.published_at || '') || 0; (row.domains || []).forEach(d => { m[String(d).toLowerCase()] = row.site_key; }); }
  MAP = m; VER = v; MAP_AT = Date.now(); return m;
}

const CT = { html:'text/html; charset=utf-8', xml:'application/xml; charset=utf-8', txt:'text/plain; charset=utf-8', webp:'image/webp', png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', svg:'image/svg+xml', gif:'image/gif', ico:'image/x-icon', mp4:'video/mp4', webm:'video/webm', json:'application/json' };
const SEC = { 'x-content-type-options':'nosniff', 'referrer-policy':'strict-origin-when-cross-origin', 'permissions-policy':'camera=(), microphone=(), geolocation=()' };

function notFound(msg){ return new Response(`<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>페이지를 찾을 수 없습니다</title><body style="font-family:sans-serif;text-align:center;padding:80px 20px;color:#333"><h1 style="font-size:22px">페이지를 찾을 수 없습니다</h1><p>${msg || '주소를 다시 확인해 주세요.'}</p><p><a href="/">첫 화면으로</a></p></body>`, { status: 404, headers: { 'content-type': CT.html, ...SEC } }); }

function gone(){ return new Response('<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>삭제된 페이지</title><body style="font-family:sans-serif;text-align:center;padding:80px 20px">삭제된 페이지입니다. <a href="/">첫 화면으로</a></body>', { status: 410, headers: { 'content-type': CT.html, 'x-robots-tag': 'noindex', ...SEC } }); }
/* 옛 홈페이지 주소 연결표: 병원 폴더의 _redirects.json ([[옛 경로, 새 경로 | 410], …], '*' 로 끝나면 앞부분 일치) */
const RD = {};
async function oldRedirect(env, key, path){
  let e = RD[key];
  if (!e || Date.now() - e.at > 60000){
    let list = [];
    try { const r = await fetch(`${env.SUPA_URL}/storage/v1/object/public/${env.BUCKET}/${key}/_redirects.json`, { cf: { cacheTtl: 60 } }); if (r.ok) list = await r.json(); } catch(_){}
    e = RD[key] = { at: Date.now(), list: Array.isArray(list) ? list : [] };
  }
  const p = path.toLowerCase();
  for (const [from, to] of e.list){ const f = String(from).toLowerCase(); if (f.endsWith('*') ? p.startsWith(f.slice(0, -1)) : p === f) return to; }
  return null;
}

/* 팝업: /_popups.json (오늘 보여줄 목록, 60초 캐시) · /_popimg/<id>-<ver>.<ext> (이미지, 1년 캐시) */
async function popRoute(env, key, path, ctx){
  const isList = path === '/_popups.json', im = path.match(/^\/_popimg\/([0-9a-f-]{36})-(\d+)\.(webp|jpg|png)$/);
  if (!isList && !im) return null;
  const cache = caches.default; const ck = new Request(`https://pop.cache/${key}${path}`);
  let res = await cache.match(ck); if (res) return res;
  const rpc = (fn, body) => fetch(`${env.SUPA_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: env.SUPA_KEY, authorization: `Bearer ${env.SUPA_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (isList){
    let t = '[]'; try { const r = await rpc('hp_popup_public', { p_site: key }); if (r.ok) t = await r.text(); } catch(_){}
    res = new Response(t, { headers: { 'content-type': CT.json, 'cache-control': 'public, max-age=60', ...SEC } });
  } else {
    const r = await rpc('hp_popup_img', { p_site: key, p_id: im[1] });
    const d = r.ok ? await r.json() : null; const m = typeof d === 'string' && d.match(/^data:(image\/(?:webp|jpeg|png));base64,(.+)$/);
    if (!m) return new Response('Not found', { status: 404 });
    const bin = atob(m[2]); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    res = new Response(u8, { headers: { 'content-type': m[1], 'cache-control': 'public, max-age=31536000, immutable', ...SEC } });
  }
  ctx.waitUntil(cache.put(ck, res.clone()));
  return res;
}

async function serve(env, key, path, req, preview, ctx){
  path = decodeURIComponent(path || '/').replace(/\/{2,}/g, '/');
  if (path.includes('..')) return notFound();
  let file = path.replace(/^\//, '');
  if (file === '' ) file = 'index.html';
  else if (file.endsWith('/')) file += 'index.html';
  else if (!/\.[a-z0-9]+$/i.test(file)) file += '.html';
  const ext = (file.split('.').pop() || '').toLowerCase();
  const ver = preview ? 0 : (VER[key] || 0), short = ext === 'html' || ext === 'xml' || ext === 'txt' || ext === 'json'; /* 게시 버전을 붙여 HTML도 하루 보관, 새로 게시하면 버전이 바뀜 */
  const url = `${env.SUPA_URL}/storage/v1/object/public/${env.BUCKET}/${key}/${file}` + (ver && short ? `?v=${ver}` : '');
  const cache = caches.default; const ck = new Request(url, { method: 'GET' });
  let res = await cache.match(ck);
  if (!res){
    const r = await fetch(url, { cf: { cacheTtl: short && !ver ? 60 : 86400 } });
    if (r.status === 404 || r.status === 400){
      if (!preview){ const to = await oldRedirect(env, key, path); if (to === 410) return gone(); if (to) return Response.redirect(`https://${new URL(req.url).hostname}${to}`, 301); }
      return ext === 'html' ? notFound() : new Response('Not found', { status: 404 });
    }
    if (!r.ok) return new Response('Upstream error', { status: 502 });
    const h = new Headers({ 'content-type': CT[ext] || r.headers.get('content-type') || 'application/octet-stream', ...SEC });
    h.set('cache-control', /^images\/|^video\//.test(file) ? 'public, max-age=31536000, immutable' : (ver ? 'public, max-age=60, s-maxage=86400' : 'public, max-age=60'));
    res = new Response(r.body, { status: 200, headers: h });
    ctx.waitUntil(cache.put(ck, res.clone()));
  }
  if (preview){
    const h = new Headers(res.headers); h.set('x-robots-tag', 'noindex, nofollow');
    if (ext === 'html'){ let t = await res.text(); t = t.replace('<head>', '<head><meta name="robots" content="noindex,nofollow">'); return new Response(t, { status: 200, headers: h }); }
    return new Response(res.body, { status: 200, headers: h });
  }
  if (req.method === 'HEAD') return new Response(null, { status: res.status, headers: res.headers });
  return res;
}

const DEF = { SUPA_URL:'https://fpkncnlslyojvbscsatl.supabase.co', SUPA_KEY:'sb_publishable_esByF7c4c3dR2VU9cKS8fg_xu1ROIZo', BUCKET:'hp-sites' };
export default {
  async fetch(req, env0, ctx){
    const env = Object.assign({}, DEF, env0 || {});
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    const u = new URL(req.url);
    const host = u.hostname.toLowerCase();
    // 미리보기: /_s/<키>/...
    const pm = u.pathname.match(/^\/_s\/([a-z0-9-]+)(\/.*)?$/);
    if (pm){ if (!pm[2]) return Response.redirect(`${u.origin}/_s/${pm[1]}/`, 301); const pr = await popRoute(env, pm[1].replace(/-preview$/, ''), pm[2], ctx); if (pr) return pr; return serve(env, pm[1], pm[2], req, true, ctx); }
    if (host.endsWith('.workers.dev')) return notFound('도메인이 연결되지 않은 주소입니다.');
    if (host.startsWith('www.')) return Response.redirect(`https://${host.slice(4)}${u.pathname}${u.search}`, 301);
    let map; try { map = await siteMap(env); } catch(e){ return new Response('일시적인 오류입니다. 잠시 후 다시 시도해 주세요.', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8', 'retry-after': '30' } }); }
    const key = map[host];
    if (!key) return notFound('연결된 홈페이지가 없습니다.');
    if (u.pathname === '/index.html') return Response.redirect(`https://${host}/`, 301);
    const pr = await popRoute(env, key, u.pathname, ctx); if (pr) return pr;
    return serve(env, key, u.pathname, req, false, ctx);
  }
};
