// =====================================================================
// 홈페이지·블로그 노출 최적화 분석 엔진 (SEO · AEO · GEO)
// - 홈페이지: 메인 + 내부 페이지(최대 8개)를 검색봇처럼 받아서 7개 지표로 채점
// - 네이버 블로그: RSS로 최근 글을 받아서 같은 7개 지표 틀로 채점
// - 네이버 검색 API 키가 있으면 '지역+키워드' 실제 노출 순위도 확인
// =====================================================================
const dns = require('dns').promises;
const net = require('net');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const MAX_BYTES = 1500000;
const MAX_SUBPAGES = 10;

// ---------------------------------------------------------------------
// 업종별 핵심 용어 사전 (업종 내 최적화 판단용)
// ---------------------------------------------------------------------
const INDUSTRY = {
  dental: { label: '치과', medical: true, schema: ['Dentist', 'MedicalClinic', 'MedicalBusiness', 'MedicalOrganization'],
    terms: ['임플란트', '교정', '투명교정', '라미네이트', '미백', '충치', '신경치료', '사랑니', '발치', '잇몸', '치주', '스케일링', '크라운', '보철', '틀니', '소아치과', '레진', '인레이', '턱관절', '심미', '브릿지', '뼈이식', '수면치료', '치아성형'] },
  derma: { label: '피부과', medical: true, schema: ['MedicalClinic', 'Physician', 'MedicalBusiness'],
    terms: ['여드름', '리프팅', '보톡스', '필러', '레이저', '기미', '색소', '탈모', '흉터', '모공', '아토피', '제모', '점제거', '홍조', '울쎄라', '써마지', '스킨부스터', '사마귀'] },
  plastic: { label: '성형외과', medical: true, schema: ['MedicalClinic', 'Physician', 'MedicalBusiness'],
    terms: ['쌍꺼풀', '눈성형', '코성형', '안면윤곽', '가슴성형', '지방흡입', '지방이식', '리프팅', '눈매교정', '거상', '이마', '양악', '필러', '보톡스', '재수술'] },
  oriental: { label: '한의원', medical: true, schema: ['MedicalClinic', 'Physician', 'MedicalBusiness'],
    terms: ['한약', '침', '추나', '약침', '뜸', '부항', '교통사고', '다이어트', '비염', '체질', '공진단', '경락', '두통', '소화불량', '불면'] },
  ortho: { label: '정형외과·통증의학과', medical: true, schema: ['MedicalClinic', 'Physician', 'MedicalBusiness'],
    terms: ['도수치료', '척추', '허리디스크', '목디스크', '관절', '무릎', '어깨', '오십견', '체외충격파', '물리치료', '골절', '인공관절', '비수술', '주사치료', '재활'] },
  eye: { label: '안과', medical: true, schema: ['MedicalClinic', 'Physician', 'MedicalBusiness'],
    terms: ['라식', '라섹', '스마일라식', '렌즈삽입술', '백내장', '녹내장', '망막', '안구건조', '노안', '시력교정', '드림렌즈', '황반'] },
  clinic: { label: '내과·일반 의원', medical: true, schema: ['MedicalClinic', 'Physician', 'MedicalBusiness', 'Hospital'],
    terms: ['건강검진', '내시경', '위내시경', '대장내시경', '예방접종', '당뇨', '고혈압', '갑상선', '초음파', '수액', '독감', '만성질환'] },
  lab: { label: '치과기공소', medical: false, schema: ['LocalBusiness', 'Organization', 'MedicalBusiness'],
    terms: ['지르코니아', '라미네이트', '크라운', '임플란트', '보철', '브릿지', '인레이', '틀니', '교정장치', '디지털', '스캔', '캐드캠', '셰이드', '기공'] },
  other: { label: '기타 업종', medical: false, schema: ['LocalBusiness', 'Organization'], terms: [] },
};

// 의료광고에서 문제가 되기 쉬운 표현 (의료법 제56조 관련)
const RISKY = [
  [/최고의?/g, '최고'], [/최초/g, '최초'], [/유일/g, '유일'], [/최상의?/g, '최상'], [/(국내|업계|지역)\s?1위/g, '1위'],
  [/100\s?%/g, '100%'], [/부작용\s?(이\s?)?(없|zero|제로)/gi, '부작용 없음'], [/통증\s?(이\s?)?없/g, '통증 없음'], [/완치/g, '완치'],
  [/보장/g, '보장'], [/할인/g, '할인'], [/이벤트/g, '이벤트'], [/특가/g, '특가'], [/\d{1,3}(,\d{3})*\s?만\s?원/g, '가격 표시'],
];

const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'PerplexityBot', 'Google-Extended'];
const SEARCH_BOTS = ['Googlebot', 'Yeti', 'Bingbot'];

// ---------------------------------------------------------------------
// 공통 도구
// ---------------------------------------------------------------------
const strip = s => String(s || '').replace(/\s+/g, '');
const decode = s => String(s || '')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n))
  .replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCharCode(parseInt(n, 16)));
const clean = s => decode(String(s || '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const count = (hay, needle) => { if (!needle) return 0; const m = strip(hay).match(new RegExp(esc(strip(needle)), 'gi')); return m ? m.length : 0; };
const has = (hay, needle) => count(hay, needle) > 0;
const hostKey = h => String(h || '').toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
const pct = (a, b) => b ? a / b : 0;

function attr(tag, name) {
  const m = tag.match(new RegExp('\\b' + name + '\\s*=\\s*("([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i'));
  return m ? decode(m[2] ?? m[3] ?? m[4] ?? '') : null;
}
function metaContent(html, key) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const t of tags) {
    const n = (attr(t, 'name') || attr(t, 'property') || '').toLowerCase();
    if (n === key) return attr(t, 'content') || '';
  }
  return null;
}

function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
  }
  if (net.isIPv6(ip)) { const l = ip.toLowerCase(); return l === '::1' || l.startsWith('fc') || l.startsWith('fd') || l.startsWith('fe80') || l.startsWith('::ffff:127.') || l.startsWith('::ffff:10.') || l.startsWith('::ffff:192.168.'); }
  return false;
}
async function assertPublic(u) {
  const url = new URL(u);
  if (!/^https?:$/.test(url.protocol)) throw new Error('http 또는 https 주소만 분석할 수 있습니다.');
  const h = url.hostname;
  if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || isPrivateIp(h)) throw new Error('내부망 주소는 분석할 수 없습니다.');
  try { const rs = await dns.lookup(h, { all: true }); if (rs.some(r => isPrivateIp(r.address))) throw new Error('내부망 주소는 분석할 수 없습니다.'); }
  catch (e) { if (/내부망/.test(e.message)) throw e; }
}

// 리디렉션을 직접 따라가며 받기 (단계마다 내부망 여부 확인)
async function get(u, { ua = UA, timeout = 8000, max = MAX_BYTES } = {}) {
  const t0 = Date.now(); const hops = []; let cur = u;
  for (let i = 0; i < 6; i++) {
    await assertPublic(cur);
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), timeout);
    let r;
    try { r = await fetch(cur, { redirect: 'manual', signal: ctl.signal, headers: { 'User-Agent': ua, 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language': 'ko-KR,ko;q=0.9' } }); }
    catch (e) { clearTimeout(timer); return { ok: false, status: 0, error: e.name === 'AbortError' ? '응답 시간 초과' : '접속 실패', url: cur, hops, ms: Date.now() - t0 }; }
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) {
      clearTimeout(timer); hops.push({ from: cur, status: r.status });
      cur = new URL(r.headers.get('location'), cur).href; continue;
    }
    let body = '';
    try {
      const reader = r.body.getReader(); const chunks = []; let n = 0;
      while (true) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); n += value.length; if (n > max) { try { ctl.abort(); } catch (e) {} break; } }
      const buf = Buffer.concat(chunks.map(c => Buffer.from(c)));
      const ct = r.headers.get('content-type') || '';
      let cs = (ct.match(/charset=([\w-]+)/i) || [])[1];
      if (!cs) { const head = buf.slice(0, 3000).toString('latin1'); cs = (head.match(/charset=["']?([\w-]+)/i) || [])[1]; }
      cs = (cs || 'utf-8').toLowerCase();
      try { body = new TextDecoder(cs === 'ks_c_5601-1987' ? 'euc-kr' : cs).decode(buf); } catch (e) { body = buf.toString('utf8'); }
    } catch (e) { /* 일부만 받은 경우 그대로 사용 */ }
    clearTimeout(timer);
    return { ok: r.status >= 200 && r.status < 300, status: r.status, url: cur, hops, headers: Object.fromEntries(r.headers), body, ms: Date.now() - t0 };
  }
  return { ok: false, status: 0, error: '리디렉션이 너무 많음', url: cur, hops, ms: Date.now() - t0 };
}

// ---------------------------------------------------------------------
// HTML 한 페이지 분석
// ---------------------------------------------------------------------
function parsePage(html, pageUrl) {
  const raw = html || '';
  const noScript = raw.replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ').replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ').replace(/<template\b[\s\S]*?<\/template>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  const bodyM = noScript.match(/<body\b[^>]*>([\s\S]*)<\/body>/i);
  const text = clean(bodyM ? bodyM[1] : noScript);
  const title = clean((raw.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
  const heads = tag => (noScript.match(new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)<\\/' + tag + '>', 'gi')) || []).map(clean).filter(Boolean);
  const h1 = heads('h1'), h2 = heads('h2'), h3 = heads('h3');
  const imgs = noScript.match(/<img\b[^>]*>/gi) || [];
  // alt 속성이 있으면 정상(장식용 이미지는 alt="" 가 올바른 방법), 속성 자체가 없을 때만 누락
  const imgAlt = imgs.filter(t => attr(t, 'alt') !== null).length;
  const imgAltEmpty = imgs.filter(t => attr(t, 'alt') !== null && !(attr(t, 'alt') || '').trim()).length;
  const links = [], anchors = [];
  for (const m of noScript.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) { const h = attr('<a ' + m[1] + '>', 'href'); if (h) { links.push(h.trim()); anchors.push(clean(m[2]).slice(0, 60)); } }
  const ld = [];
  // 스크립트를 순서대로 훑어 '진짜' ld+json 블록만 읽음 (다른 스크립트 안의 문자열 템플릿은 제외)
  for (const m of raw.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!/type\s*=\s*["']?application\/ld\+json/i.test(m[1])) continue;
    const body = m[2].trim(); if (!body || /\$\{/.test(body)) continue;
    try { ld.push(JSON.parse(body)); } catch (e) { ld.push({ '@invalid': true }); }
  }
  const types = new Set(); let ldInvalid = 0;
  const walk = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk); if (o['@invalid']) ldInvalid++; const t = o['@type']; (Array.isArray(t) ? t : t ? [t] : []).forEach(x => types.add(String(x))); Object.values(o).forEach(v => { if (v && typeof v === 'object') walk(v); }); };
  walk(ld);
  // BreadcrumbList: 마지막 단계를 뺀 나머지는 item(주소)이 있어야 구글 검사에서 오류가 나지 않음
  let bcBad = 0;
  const walkBc = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walkBc);
    const t = o['@type']; if ((Array.isArray(t) ? t : [t]).includes('BreadcrumbList') && Array.isArray(o.itemListElement)) {
      o.itemListElement.slice(0, -1).forEach(el => { const it = el && (el.item && (typeof el.item === 'string' ? el.item : el.item['@id'] || el.item.url)); if (!it) bcBad++; }); }
    Object.values(o).forEach(v => { if (v && typeof v === 'object') walkBc(v); }); };
  walkBc(ld);
  const scripts = (raw.match(/<script\b/gi) || []).length;
  const iframes = (noScript.match(/<iframe\b[^>]*>/gi) || []);
  const frameset = /<frameset\b/i.test(raw);
  const robotsMeta = (metaContent(raw, 'robots') || '') + ' ' + (metaContent(raw, 'googlebot') || '');
  const canonical = (() => { for (const t of raw.match(/<link\b[^>]*>/gi) || []) { if (/rel\s*=\s*["']?canonical/i.test(t)) return attr(t, 'href'); } return null; })();
  const favicon = (raw.match(/<link\b[^>]*rel\s*=\s*["'][^"']*icon[^"']*["'][^>]*>/i) || []).length > 0;
  const lang = attr((raw.match(/<html\b[^>]*>/i) || [''])[0], 'lang');
  return {
    url: pageUrl, title, desc: metaContent(raw, 'description') || '', h1, h2, h3, text, textLen: strip(text).length,
    imgs: imgs.length, imgAlt, imgAltEmpty, links, anchors, ldTypes: [...types], ldCount: ld.length, ldInvalid, bcBad, ldRaw: JSON.stringify(ld).slice(0, 20000),
    ogTitle: metaContent(raw, 'og:title'), ogDesc: metaContent(raw, 'og:description'), ogImage: metaContent(raw, 'og:image'),
    viewport: metaContent(raw, 'viewport'), robotsMeta: robotsMeta.toLowerCase(), canonical, favicon, lang,
    scripts, iframes: iframes.map(t => attr(t, 'src') || ''), frameset,
    naverVerify: metaContent(raw, 'naver-site-verification'), googleVerify: metaContent(raw, 'google-site-verification'),
    telLinks: (noScript.match(/href\s*=\s*["']tel:/gi) || []).length,
    ga: /gtag\s*\(|googletagmanager\.com|google-analytics\.com|G-[A-Z0-9]{6,}/.test(raw),
    naverAnalytics: /wcs\.naver\.net|wcslog|wcs_add/i.test(raw),
    otherAnalytics: /(t1\.daumcdn\.net\/kas|kakaoPixel|connect\.facebook\.net\/[^"']*fbevents|clarity\.ms|hotjar|beusable|acecounter|logger\.co\.kr)/i.test(raw),
    mapLinks: (raw.match(/(map\.naver\.com|naver\.me\/|place\.naver\.com|map\.kakao\.com|kko\.to|maps\.google|google\.[a-z.]+\/maps|goo\.gl\/maps|maps\.app\.goo\.gl|dapi\.kakao\.com|openapi\.map\.naver\.com|oapi\.map\.naver\.com)/gi) || []).length,
  };
}

// robots.txt 해석: 해당 봇이 사이트 전체에서 막혀 있는지
function robotsBlocked(txt, agent) {
  if (!txt) return false;
  const groups = []; let cur = null; let lastWasUA = false;
  for (let line of txt.split(/\r?\n/)) {
    line = line.replace(/#.*/, '').trim(); if (!line) continue;
    const m = line.match(/^([\w-]+)\s*:\s*(.*)$/); if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === 'user-agent') { if (!lastWasUA || !cur) { cur = { agents: [], rules: [] }; groups.push(cur); } cur.agents.push(v.toLowerCase()); lastWasUA = true; }
    else { lastWasUA = false; if (cur && (k === 'disallow' || k === 'allow')) cur.rules.push([k, v]); }
  }
  const a = agent.toLowerCase();
  let g = groups.find(x => x.agents.some(n => n !== '*' && a.includes(n)));
  if (!g) g = groups.find(x => x.agents.includes('*'));
  if (!g) return false;
  const full = g.rules.some(([k, v]) => k === 'disallow' && v === '/');
  const allowRoot = g.rules.some(([k, v]) => k === 'allow' && (v === '/' || v === '/$'));
  return full && !allowRoot;
}

// ---------------------------------------------------------------------
// 채점 도구: 항목(check)마다 배점을 주고 0~100점으로 환산
// ---------------------------------------------------------------------
// opts.strict: 만점에 가깝게 나오지 않도록 감점이 하나라도 있으면 더 깎는 엄격 채점(ratio^1.7)
// opts.sub: 참고 항목(종합 점수에서 제외, 맨 뒤에 표시)
function indicator(key, name, desc, checks, opts = {}) {
  const max = checks.reduce((s, c) => s + c.max, 0) || 1;
  const got = checks.reduce((s, c) => s + c.points, 0);
  const ratio = Math.max(0, Math.min(1, got / max));
  const score = Math.round((opts.strict ? Math.pow(ratio, 1.7) : ratio) * 100);
  return { key, name, desc, score, grade: score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 50 ? 'C' : 'D', checks, strict: !!opts.strict, sub: !!opts.sub };
}
// ratio: 0~1 → 배점, ok 판정 (1 이면 통과, 0.5 이상 부분)
function chk(label, max, ratio, good, bad, tip) {
  const r = Math.max(0, Math.min(1, ratio));
  return { label, max, points: Math.round(max * r * 10) / 10, ok: r >= 0.999 ? true : r >= 0.5 ? 'partial' : false, detail: r >= 0.999 ? good : bad, tip: r >= 0.999 ? '' : (tip || '') };
}

// ---------------------------------------------------------------------
// 홈페이지 분석
// ---------------------------------------------------------------------
async function analyzeSite(input) {
  const { region, keywords, industry, name } = input;
  const ind = INDUSTRY[industry] || INDUSTRY.other;
  let start = input.url;
  // 보안 확인(봇 차단) 화면인지: 내용 없이 쿠키 설정·이동 스크립트만 있는 짧은 페이지
  const isChallenge = r => r && r.ok && r.body.length < 6000 && !/<title\b[^>]*>[^<]{2,}/i.test(r.body) && strip(clean(r.body.replace(/<script\b[\s\S]*?<\/script>/gi, ''))).length < 50 && /<script/i.test(r.body);
  let home = await get(start);
  if (isChallenge(home)) {
    // 검색봇에게 보여주는 화면을 확인 (네이버 검색봇 기준)
    const again = await get(start, { ua: 'Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)' });
    if (isChallenge(again) || !again.ok) { const e = new Error('이 사이트는 보안 확인(봇 차단) 화면을 먼저 띄워 내용을 받지 못했습니다. 호스팅 업체의 보안 설정 때문이며, 실제 검색봇도 같은 화면을 받는다면 검색 노출에 문제가 생길 수 있습니다. 잠시 뒤 다시 시도해 주세요.'); e.code = 'BLOCK'; throw e; }
    home = again; home.viaBot = true;
  }
  if (!home.ok) {
    const reason = home.status ? `서버가 ${home.status} 응답을 보냈습니다.` : (home.error || '접속하지 못했습니다.');
    const e = new Error('홈페이지를 열지 못했습니다: ' + reason); e.code = 'FETCH'; throw e;
  }
  const finalUrl = new URL(home.url);
  const origin = finalUrl.origin;
  const H = parsePage(home.body, home.url);

  // http → https 전환 확인
  let httpRedirect = null;
  if (finalUrl.protocol === 'https:') {
    const h = await get('http://' + finalUrl.host + '/', { timeout: 5000 }).catch(() => null);
    httpRedirect = h && h.status ? h.url.startsWith('https:') : null; // 확인 불가면 null
  }

  // robots / sitemap / llms.txt
  const [robots, llms] = await Promise.all([get(origin + '/robots.txt', { timeout: 5000 }), get(origin + '/llms.txt', { timeout: 5000 })]);
  const robotsTxt = robots.ok && !/<html/i.test(robots.body.slice(0, 500)) ? robots.body : '';
  const smDeclared = (robotsTxt.match(/^\s*sitemap\s*:\s*(\S+)/gim) || []).map(l => l.replace(/^\s*sitemap\s*:\s*/i, '').trim());
  let sitemapUrls = [], sitemapOk = false, sitemapAt = smDeclared[0] || origin + '/sitemap.xml';
  const sm = await get(sitemapAt, { timeout: 6000 });
  if (sm.ok && /<(urlset|sitemapindex)\b/i.test(sm.body)) { sitemapOk = true; sitemapUrls = [...sm.body.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map(m => decode(m[1])); }
  const llmsOk = llms.ok && !/<html/i.test(llms.body.slice(0, 500)) && strip(llms.body).length > 30;
  const probeUA = home.viaBot ? 'Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)' : UA;
  const AIUA = { GPTBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)', ClaudeBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)', PerplexityBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)' };
  const [nf, ...aiProbe] = await Promise.all([
    get(origin + '/zz-page-not-exist-' + Date.now().toString(36), { timeout: 6000, ua: probeUA }).catch(() => null),
    ...Object.entries(AIUA).map(([n, ua]) => get(home.url, { timeout: 7000, ua }).then(r => ({ n, r })).catch(() => ({ n, r: null }))),
  ]);
  // 없는 주소: 404/410이면 정상, 200이면 '가짜 페이지(소프트 404)'
  const nfStatus = nf && nf.status ? nf.status : null;
  const nfOk = nfStatus === null || isChallenge(nf) ? null : (nfStatus === 404 || nfStatus === 410);
  // AI봇으로 실제 요청: 403/401/429/503 또는 보안 확인 화면이면 방화벽 차단
  const fwBlockedAI = aiProbe.filter(x => x.r && (x.r.status === 401 || x.r.status === 403 || x.r.status === 429 || x.r.status === 503 || isChallenge(x.r))).map(x => x.n);
  const fwChecked = aiProbe.filter(x => x.r && x.r.status).length;

  // 내부 페이지 고르기 (메뉴 순서대로, 같은 사이트만)
  const hk = hostKey(finalUrl.hostname);
  const seen = new Set([home.url.replace(/#.*$/, '').replace(/\/$/, '')]);
  let hashLinks = 0; const cand = [], candText = {};
  for (let li = 0; li < H.links.length; li++) { const href = H.links[li];
    if (/^(mailto:|tel:|javascript:|sms:)/i.test(href)) continue;
    if (/^#[!/]/.test(href) || /\/#[!/]/.test(href)) { hashLinks++; continue; }
    if (href.startsWith('#')) continue;
    let u; try { u = new URL(href, home.url); } catch (e) { continue; }
    if (hostKey(u.hostname) !== hk) continue;
    if (/\.(jpe?g|png|gif|webp|svg|pdf|zip|hwp|docx?|xlsx?|mp4|mp3)$/i.test(u.pathname)) continue;
    const k = (u.origin + u.pathname + u.search).replace(/\/$/, '');
    if (seen.has(k)) { candText[k] = (candText[k] || '') + ' ' + H.anchors[li]; continue; } seen.add(k); candText[k] = H.anchors[li] || ''; cand.push(u.origin + u.pathname + u.search);
  }
  if (cand.length < 3 && sitemapUrls.length) for (const s of sitemapUrls) { const k = s.replace(/\/$/, ''); if (!seen.has(k) && (() => { try { return hostKey(new URL(s).hostname) === hk; } catch (e) { return false; } })()) { seen.add(k); cand.push(s); } }
  // 키워드·업종 용어가 들어간 주소/메뉴를 앞쪽으로
  const wantTerms = [...keywords, ...(ind.terms || [])];
  const rel = u => { const k = u.replace(/\/$/, ''); const t = decodeURIComponent(u) + ' ' + (candText[k] || ''); return keywords.some(w => has(t, w)) ? 2 : wantTerms.some(w => has(t, w)) ? 1 : 0; };
  for (const s of sitemapUrls.slice(0, 200)) { const k = s.replace(/\/$/, ''); try { if (!seen.has(k) && hostKey(new URL(s).hostname) === hk && rel(s) > 0) { seen.add(k); cand.push(s); } } catch (e) {} }
  const ranked = cand.slice(0, 80).map((u, i) => ({ u, i, r: rel(u) })).sort((a, b) => b.r - a.r || a.i - b.i);
  const subUrls = [...ranked.filter(x => x.r === 2).slice(0, 4), ...ranked.filter(x => x.r < 2).slice(0, MAX_SUBPAGES)].map(x => x.u).filter((u, i, a) => a.indexOf(u) === i).slice(0, MAX_SUBPAGES);
  const subUA = home.viaBot ? 'Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)' : UA;
  const subs = (await Promise.all(subUrls.map(u => get(u, { timeout: 7000, ua: subUA }).catch(() => null))))
    .filter(r => r && r.ok && /<html|<body|<title/i.test(r.body || '') && !isChallenge(r)).map(r => parsePage(r.body, r.url));
  const pages = [H, ...subs];
  const allText = pages.map(p => [p.title, p.desc, p.h1.join(' '), p.h2.join(' '), p.h3.join(' '), p.text].join(' ')).join(' ');
  const headsAll = pages.map(p => [...p.h1, ...p.h2, ...p.h3].join(' ')).join(' ');
  const indicators = [];

  // 1) 검색봇 접근성
  const blockedSearch = SEARCH_BOTS.filter(b => robotsBlocked(robotsTxt, b));
  const noindex = /noindex/.test(H.robotsMeta) || /noindex/i.test((home.headers || {})['x-robots-tag'] || '');
  const jsOnly = H.textLen < 150 && H.scripts >= 3;
  indicators.push(indicator('crawl', '검색봇 접근성', '검색봇이 사이트에 들어와 페이지를 읽고 등록(색인)할 수 있는지', [
    chk('정상 응답', 15, home.status === 200 ? 1 : 0, `메인 주소가 정상(200)으로 열립니다.`, `메인 주소가 ${home.status} 응답을 보냅니다.`, '서버 설정을 확인해 200 응답이 나오게 합니다.'),
    chk('보안 연결(HTTPS)', 10, finalUrl.protocol === 'https:' ? (httpRedirect === false ? 0.3 : 1) : 0,
      'https 보안 주소를 쓰고, http로 들어와도 https로 자동 이동합니다.',
      finalUrl.protocol === 'https:' ? 'https는 쓰지만 http 주소로 들어오면 https로 넘어가지 않습니다.' : '보안 연결(https)을 쓰지 않아 브라우저에 "주의 요함"이 뜨고 검색 평가에서 불리합니다.',
      'SSL 인증서를 적용하고 http → https 자동 이동을 설정합니다.'),
    chk('응답 속도', 15, home.ms <= 1000 ? 1 : home.ms <= 1500 ? 0.8 : home.ms <= 2500 ? 0.5 : home.ms <= 3500 ? 0.25 : 0, `메인 페이지가 ${home.ms < 100 ? '0.1초 이내에' : (home.ms / 1000).toFixed(1) + '초 만에'} 응답합니다.`, `메인 페이지 응답에 ${(home.ms / 1000).toFixed(1)}초가 걸립니다(권장 1.5초 이내).`, '이미지 용량을 줄이고 호스팅 속도를 점검합니다.'),
    chk('검색봇 차단 여부(robots.txt)', 20, blockedSearch.length ? 0 : 1, robotsTxt ? 'robots.txt가 구글·네이버 검색봇을 막지 않습니다.' : 'robots.txt가 없어 기본적으로 모든 검색봇이 들어올 수 있습니다.', `robots.txt가 ${blockedSearch.join(', ')} 검색봇을 사이트 전체에서 막고 있습니다. 검색에 나오지 않는 직접 원인입니다.`, 'robots.txt의 "Disallow: /" 규칙을 지웁니다.'),
    chk('검색 등록 차단(noindex) 없음', 15, noindex ? 0 : 1, '페이지에 "검색 등록 금지(noindex)" 표시가 없습니다.', '페이지에 "검색 등록 금지(noindex)" 표시가 있어 검색 결과에 나오지 않습니다.', 'meta robots의 noindex를 지웁니다.'),
    chk('robots.txt에 사이트맵 안내', 5, smDeclared.length ? 1 : 0, 'robots.txt에 사이트맵 주소가 안내되어 있어 검색봇이 바로 찾습니다.', 'robots.txt에 사이트맵 주소(Sitemap:) 안내가 없습니다. 검색봇이 사이트맵을 스스로 찾아야 합니다.', 'robots.txt 맨 아래에 "Sitemap: 사이트맵주소" 한 줄을 넣습니다.'),
    chk('하위 페이지 noindex 없음', 10, pages.slice(1).some(p => /noindex/.test(p.robotsMeta)) ? 0 : 1, '확인한 하위 페이지에도 "검색 등록 금지(noindex)" 표시가 없습니다.', '하위 페이지 일부에 "검색 등록 금지(noindex)" 표시가 있어 그 페이지는 검색에 나오지 않습니다.', '검색에 노출할 페이지의 meta robots noindex를 지웁니다.'),
    chk('사이트맵(sitemap.xml)', 15, sitemapOk ? 1 : 0, `사이트맵에 ${sitemapUrls.length}개 주소가 등록되어 있어 검색봇이 페이지를 빠짐없이 찾습니다.`, '사이트맵(sitemap.xml)이 없어 검색봇이 하위 페이지를 놓칠 수 있습니다.', 'sitemap.xml을 만들고 구글 서치콘솔·네이버 서치어드바이저에 제출합니다.'),
    chk('없는 주소 처리(404)', 10, nfOk === null ? 1 : nfOk ? 1 : 0, nfOk === null ? '없는 주소 응답은 보안 설정 때문에 확인하지 못했습니다(감점 없음).' : `없는 주소에 ${nfStatus} 응답을 보내 검색봇이 가짜 페이지를 등록하지 않습니다.`,
      `없는 주소에도 ${nf && nf.hops && nf.hops.length ? '오류 안내 페이지로 이동시킨 뒤 ' : ''}정상 응답(${nfStatus})을 보냅니다. 검색봇이 내용 없는 가짜 페이지를 계속 등록해 사이트 평가가 떨어질 수 있습니다(소프트 404).`, '없는 주소에는 404 응답과 안내 페이지를 보여줍니다.'),
    chk('검색엔진 소유확인', 15, H.naverVerify && H.googleVerify ? 1 : (H.naverVerify || H.googleVerify) ? 0.6 : 0.25,
      '네이버 서치어드바이저와 구글 서치콘솔 소유확인 태그가 모두 있어 두 검색엔진에 사이트가 등록되어 있습니다.',
      `${H.naverVerify ? '네이버 소유확인 태그는 있으나' : '네이버 서치어드바이저 소유확인 태그가 없고'} ${H.googleVerify ? '구글 태그는 있습니다.' : '구글 서치콘솔 소유확인 태그가 없습니다.'} 태그가 없으면 검색엔진에 사이트를 직접 등록하지 않았을 가능성이 큽니다(파일 방식으로 등록했다면 외부에서는 확인되지 않습니다).`,
      '네이버 서치어드바이저·구글 서치콘솔에 사이트를 등록하고 사이트맵을 제출합니다.'),
    chk('대표 주소(canonical)', 10, H.canonical ? pages.filter(p => p.canonical).length / pages.length : 0, '메인과 확인한 모든 페이지에 대표 주소(canonical)가 지정되어 중복 페이지 문제가 없습니다.', !H.canonical ? '대표 주소(canonical)가 없어 같은 페이지가 여러 주소로 나뉘어 평가될 수 있습니다.' : `확인한 ${pages.length}개 페이지 중 ${pages.filter(p => !p.canonical).length}개에 대표 주소(canonical)가 없습니다.`, '각 페이지에 canonical 태그를 넣습니다.'),
    chk('봇이 읽을 수 있는 구조', 10, (H.frameset || jsOnly || hashLinks > 3) ? 0 : 1, '프레임·자바스크립트 전용 구조가 아니라 검색봇이 본문을 바로 읽습니다.',
      H.frameset ? '프레임(frameset) 구조라 검색봇이 본문을 메인 주소의 내용으로 인식하지 못합니다.' : jsOnly ? '내용이 자바스크립트로만 그려져 검색봇·AI봇에게는 거의 빈 페이지로 보입니다.' : `메뉴 주소가 "#/" 형태(${hashLinks}개)라 검색봇이 각 메뉴를 별도 페이지로 인식하지 못합니다.`,
      '페이지마다 고유 주소를 두고, 서버에서 본문이 담긴 HTML을 내려주게 합니다.'),
  ], { strict: true }));

  // 2) 페이지 정보 (메타)
  const tl = H.title.length, dl = (H.desc || '').length;
  const titled = pages.filter(p => p.title);
  const uniqTitles = new Set(titled.map(p => p.title)).size;
  const uniqRatio = pages.length > 1 ? pct(uniqTitles - 1, pages.length - 1) : 1;
  const descPages = pages.filter(p => (p.desc || '').length >= 20).length;
  const uniqDescs = new Set(pages.filter(p => (p.desc || '').length >= 20).map(p => p.desc.trim())).size;
  const ogFull = p => ((p.ogTitle ? 1 : 0) + (p.ogDesc ? 1 : 0) + (p.ogImage ? 1 : 0)) / 3;
  const ogAvg = pages.reduce((a, p) => a + ogFull(p), 0) / pages.length;
  const ogTitles = pages.filter(p => p.ogTitle).map(p => p.ogTitle.trim());
  const ogUniq = ogTitles.length > 1 ? new Set(ogTitles).size / ogTitles.length : 1;
  indicators.push(indicator('meta', '페이지 정보', '검색 결과에 보이는 제목·설명과 페이지 구조 정보가 제대로 들어 있는지', [
    chk('검색 제목(title)', 20, !tl ? 0 : (tl >= 10 && tl <= 60 ? 1 : 0.6), `메인 제목이 ${tl}자로 적당합니다: "${H.title}"`, !tl ? '메인 페이지에 검색 제목(title)이 없습니다.' : `메인 제목이 ${tl}자로 ${tl < 10 ? '너무 짧습니다' : '너무 깁니다(검색 결과에서 잘림)'}: "${H.title}"`, '"지역 + 핵심 진료 + 상호" 형태로 15~40자 제목을 씁니다.'),
    chk('검색 설명(description)', 20, !dl ? 0 : (dl >= 40 && dl <= 160 ? 1 : 0.6), `메인 설명문이 ${dl}자로 적당합니다.`, !dl ? '메인 페이지에 검색 설명문(description)이 없어 검색엔진이 본문 일부를 임의로 잘라 보여줍니다.' : `메인 설명문이 ${dl}자로 ${dl < 40 ? '너무 짧습니다' : '너무 깁니다'}.`, '핵심 진료·지역·특징을 담은 80~150자 설명문을 씁니다.'),
    chk('페이지별 고유 제목', 15, uniqRatio, `확인한 ${pages.length}개 페이지의 제목이 모두 다릅니다.`, `확인한 ${pages.length}개 페이지 중 제목이 겹치는 페이지가 많습니다(고유 제목 ${uniqTitles}개). 검색엔진이 페이지를 구분하지 못합니다.`, '진료 항목마다 "지역 + 진료명 | 상호" 형태로 제목을 따로 씁니다.'),
    chk('페이지별 설명문', 10, pct(descPages, pages.length) * (descPages > 1 ? Math.min(1, pct(uniqDescs, descPages) / 0.8) : 1),
      `${pages.length}개 페이지 모두 서로 다른 설명문이 있습니다.`,
      descPages < pages.length ? `${pages.length}개 페이지 중 ${descPages}개에만 설명문이 있습니다.${descPages > 1 && uniqDescs < descPages ? ` 그중 서로 다른 설명문은 ${uniqDescs}개뿐입니다.` : ''}` : `${pages.length}개 페이지의 설명문 중 서로 다른 것은 ${uniqDescs}개뿐입니다. 같은 설명문이 여러 페이지에 반복되면 검색엔진이 페이지를 구분하지 못합니다.`,
      '페이지마다 내용에 맞는 설명문을 따로 씁니다.'),
    chk('대표 제목(H1)', 15, H.h1.length === 1 ? 1 : H.h1.length > 1 ? 0.5 : 0, `대표 제목(H1)이 하나로 명확합니다: "${(H.h1[0] || '').slice(0, 40)}"`, H.h1.length ? `대표 제목(H1)이 ${H.h1.length}개라 페이지 주제가 흐려집니다.` : '대표 제목(H1)이 없어 검색봇이 페이지 주제를 파악하기 어렵습니다.', '페이지마다 H1을 1개만 두고 핵심 키워드를 넣습니다.'),
    chk('공유 미리보기(og 태그)', 10, ogAvg * (ogUniq >= 0.8 ? 1 : 0.6), `카카오톡·SNS 공유 시 페이지마다 제목·설명·이미지가 나옵니다.`,
      ogAvg < 0.999 ? `공유 미리보기 정보(og:title·description·image)가 ${pages.filter(p => ogFull(p) < 1).length}개 페이지에서 일부 또는 전부 빠져 있습니다${!H.ogTitle || !H.ogImage ? '(메인 포함)' : ''}.` : `모든 페이지에 공유 미리보기가 있지만 ${ogTitles.length}개 중 ${new Set(ogTitles).size}개만 서로 달라, 어느 페이지를 공유해도 같은 미리보기가 나옵니다.`,
      '페이지마다 og:title·description·image를 따로 넣습니다.'),
    chk('방문자 분석 도구', 10, (pages.some(p => p.ga) || pages.some(p => p.naverAnalytics)) ? 1 : pages.some(p => p.otherAnalytics) ? 0.6 : 0,
      `방문자 분석 도구가 설치되어 있습니다(${[pages.some(p => p.ga) && '구글 애널리틱스', pages.some(p => p.naverAnalytics) && '네이버 애널리틱스'].filter(Boolean).join('·')}). 방문·문의 성과를 측정할 수 있습니다.`,
      pages.some(p => p.otherAnalytics) ? '구글·네이버 애널리틱스가 없고 다른 분석 도구만 있어 검색 유입 성과를 정확히 알기 어렵습니다.' : '구글 애널리틱스(GA4)·네이버 애널리틱스 같은 방문자 분석 도구가 없어, 검색으로 몇 명이 들어와 문의했는지 측정할 수 없습니다.',
      'GA4와 네이버 애널리틱스를 설치하고 문의 접수를 전환으로 설정합니다.'),
    chk('모바일 화면 설정', 5, H.viewport ? 1 : 0, '모바일 화면 설정(viewport)이 있습니다.', '모바일 화면 설정(viewport)이 없어 모바일 검색 평가에서 불리합니다.', 'viewport 메타 태그를 넣고 반응형으로 만듭니다.'),
    chk('언어·아이콘 표시', 5, ((H.lang ? 1 : 0) + (H.favicon ? 1 : 0)) / 2, '언어(lang)와 사이트 아이콘이 지정되어 있습니다.', `${[!H.lang && '언어(lang)', !H.favicon && '사이트 아이콘(favicon)'].filter(Boolean).join('·')} 표시가 없습니다.`, '<html lang="ko">와 favicon을 넣습니다.'),
  ]));

  // 3) 본문 콘텐츠
  const avgSub = subs.length ? subs.reduce((s, p) => s + p.textLen, 0) / subs.length : H.textLen;
  const totImg = pages.reduce((s, p) => s + p.imgs, 0), totAlt = pages.reduce((s, p) => s + p.imgAlt, 0), totEmpty = pages.reduce((s, p) => s + (p.imgAltEmpty || 0), 0);
  const altRatio = totImg ? totAlt / totImg : 1;
  const textPerImg = pages.reduce((s, p) => s + p.textLen, 0) / Math.max(1, totImg);
  const subHeads = H.h2.length + H.h3.length;
  indicators.push(indicator('content', '본문 콘텐츠', '검색봇·AI가 읽을 수 있는 글이 충분하고 정리되어 있는지(글이 이미지 속에만 있지 않은지)', [
    chk('메인 본문 글자 수', 30, H.textLen >= 800 ? 1 : H.textLen >= 300 ? 0.6 : H.textLen >= 100 ? 0.3 : 0, `메인 페이지에서 검색봇이 읽는 글이 ${H.textLen.toLocaleString()}자로 충분합니다.`, `메인 페이지에서 검색봇이 읽을 수 있는 글이 ${H.textLen.toLocaleString()}자뿐입니다(권장 800자 이상).`, '진료 특징·의료진·장비 소개를 글(텍스트)로 씁니다.'),
    chk('하위 페이지 글자 수', 20, avgSub >= 600 ? 1 : avgSub >= 250 ? 0.6 : avgSub >= 80 ? 0.3 : 0, `하위 페이지 평균 ${Math.round(avgSub).toLocaleString()}자의 설명 글이 있습니다.`, `하위 페이지 평균 글이 ${Math.round(avgSub).toLocaleString()}자로 적습니다(권장 600자 이상).`, '진료 페이지마다 대상·과정·기간·주의사항을 글로 씁니다.'),
    chk('이미지 설명(alt)', 20, altRatio, totImg ? `이미지 ${totImg}개 모두 설명(alt)이 지정되어 있습니다${totEmpty ? `(장식용 ${totEmpty}개는 빈 설명으로 올바르게 처리)` : ''}.` : '본문에 이미지가 없어 alt 문제가 없습니다.', `이미지 ${totImg}개 중 ${totImg - totAlt}개에 설명(alt)이 아예 없습니다. 검색봇은 alt가 없는 이미지 내용을 알 수 없습니다.`, '이미지마다 "지역 + 진료 + 내용" 설명을 alt에 넣습니다.'),
    chk('글과 이미지의 균형', 15, textPerImg >= 120 ? 1 : textPerImg >= 50 ? 0.6 : 0.2, '이미지에 비해 글이 충분해 내용이 이미지 속에만 있지 않습니다.', `이미지 1개당 글이 약 ${Math.round(textPerImg)}자로, 핵심 내용이 이미지 속 글자로만 되어 있을 가능성이 큽니다. 검색봇·AI는 이미지 속 글자를 읽지 못합니다.`, '통이미지 대신 글자는 텍스트로 올리고 이미지는 보조로 씁니다.'),
    chk('소제목 구조(H2·H3)', 15, subHeads >= 4 ? 1 : subHeads >= 2 ? 0.6 : 0, `메인에 소제목 ${subHeads}개로 내용이 정리되어 있습니다.`, `메인 소제목(H2·H3)이 ${subHeads}개뿐이라 내용 구조를 파악하기 어렵습니다.`, '섹션마다 H2 소제목을 붙입니다.'),
  ]));

  // 4) 키워드 최적화
  const kwChecks = [];
  if (keywords.length) {
    const per = keywords.map(k => {
      const inTitle = has(H.title, k), inDesc = has(H.desc, k), inHead = has(H.h1.join(' ') + H.h2.join(' '), k);
      const bodyN = count(H.text, k);
      const dedicated = subs.find(p => has(p.title, k) || has(decodeURIComponent(p.url), k) || has(p.h1.join(' '), k));
      const siteN = count(allText, k);
      return { k, inTitle, inDesc, inHead, bodyN, dedicated, siteN };
    });
    const avg = f => per.reduce((s, x) => s + f(x), 0) / per.length;
    const list = f => per.filter(f).map(x => `"${x.k}"`).join(', ');
    kwChecks.push(
      chk('메인 제목에 키워드', 25, avg(x => x.inTitle ? 1 : 0), `메인 제목에 키워드가 모두 들어 있습니다.`, `메인 제목에 ${list(x => !x.inTitle)} 키워드가 없습니다. 제목은 검색 순위에 가장 큰 영향을 줍니다.`, '가장 중요한 키워드 1~2개를 메인 제목 앞쪽에 넣습니다.'),
      chk('설명문에 키워드', 15, avg(x => x.inDesc ? 1 : 0), '검색 설명문에 키워드가 들어 있습니다.', `검색 설명문에 ${list(x => !x.inDesc)} 키워드가 없습니다.`, '설명문에 키워드를 자연스럽게 넣습니다.'),
      chk('대표·소제목에 키워드', 20, avg(x => x.inHead ? 1 : 0), 'H1·H2 제목에 키워드가 들어 있습니다.', `H1·H2 제목에 ${list(x => !x.inHead)} 키워드가 없습니다.`, '섹션 소제목에 키워드를 넣습니다.'),
      chk('본문 언급 횟수', 20, avg(x => x.bodyN >= 3 ? 1 : x.bodyN >= 1 ? 0.5 : 0), `메인 본문에 키워드가 충분히 나옵니다(${per.map(x => x.k + ' ' + x.bodyN + '회').join(', ')}).`, `메인 본문 언급이 부족합니다(${per.map(x => x.k + ' ' + x.bodyN + '회').join(', ')}). 3회 이상이 적당합니다.`, '본문 설명에 키워드를 자연스럽게 2~5회 씁니다.'),
      chk('키워드 전용 페이지', 20, avg(x => x.dedicated ? 1 : x.siteN >= 3 ? 0.4 : 0), `키워드마다 전용 페이지가 있습니다(${per.map(x => x.dedicated ? x.k + ': ' + new URL(x.dedicated.url).pathname : '').filter(Boolean).join(', ')}).`, `${list(x => !x.dedicated)} 키워드를 제목으로 둔 전용 페이지를 찾지 못했습니다. 검색엔진은 주제별 전용 페이지를 우선 보여줍니다.`, '키워드마다 별도 진료 페이지를 만들고 제목·H1에 키워드를 넣습니다.'),
    );
  } else kwChecks.push(chk('분석 키워드 입력', 1, 0, '', '분석할 키워드를 입력하지 않았습니다.', '노출을 원하는 키워드를 입력하고 다시 분석합니다.'));
  // 키워드는 입력했을 때만 '참고 항목'으로 평가(종합 점수 제외, 맨 뒤에 표시)
  if (keywords.length) indicators.push(indicator('keyword', '키워드 최적화 (참고)', '입력한 키워드가 제목·설명·본문·전용 페이지에 제대로 들어가 있는지 · 종합 점수에는 반영되지 않습니다', kwChecks, { sub: true }));

  // 5) 지역 최적화
  const addrRe = /(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|충청|전북|전남|전라|경북|경남|경상|제주)[^\n]{0,25}?(시|군|구)\s?[^\n]{0,25}?(로|길)\s?\d+/;
  const phoneRe = /(0\d{1,2}[-.)\s]\d{3,4}[-.\s]\d{4}|1[5-9]\d{2}-\d{4})/;
  const fullText = pages.map(p => p.text).join(' ');
  const hasAddr = addrRe.test(fullText), hasPhone = phoneRe.test(fullText) || pages.some(p => p.telLinks > 0);
  const ldAll = pages.map(p => p.ldRaw).join(' ');
  const localSchema = /"(LocalBusiness|Dentist|MedicalClinic|MedicalBusiness|Physician|Hospital|MedicalOrganization|HealthAndBeautyBusiness|Store|ProfessionalService)"/.test(ldAll) && /"address"/.test(ldAll);
  const mapLinked = pages.some(p => p.mapLinks > 0);
  const regChecks = [];
  if (region) {
    const combo = keywords.length ? keywords.filter(k => new RegExp(esc(strip(region)) + '.{0,12}' + esc(strip(k)), 'i').test(strip(allText))) : [];
    regChecks.push(
      chk('제목에 지역명', 20, has(H.title, region) ? 1 : pages.some(p => has(p.title, region)) ? 0.5 : 0, `메인 제목에 "${region}"이(가) 들어 있습니다.`, `메인 제목에 "${region}"이(가) 없습니다. "${region} + 진료명" 검색에서 불리합니다.`, `메인 제목을 "${region} ${keywords[0] || '진료명'} | 상호" 형태로 바꿉니다.`),
      chk('설명문·본문에 지역명', 15, (has(H.desc, region) ? 0.5 : 0) + (count(fullText, region) >= 3 ? 0.5 : count(fullText, region) >= 1 ? 0.25 : 0), `설명문과 본문에 "${region}"이(가) 충분히 나옵니다.`, `설명문·본문에 "${region}" 언급이 부족합니다(본문 ${count(fullText, region)}회).`, '오시는 길·소개 글에 지역명과 주변 랜드마크를 씁니다.'),
    ...(keywords.length ? [chk('지역+키워드 조합 문구', 15, keywords.length ? combo.length / keywords.length : 0, `"${region} ${combo[0] || ''}"처럼 지역과 키워드를 붙인 문구가 있습니다.`, keywords.length ? `"${region} ${keywords.find(k => !combo.includes(k))}"처럼 지역명과 키워드를 붙인 문구가 없습니다. 사람들이 실제로 검색하는 형태입니다.` : '키워드가 없어 조합 문구를 확인하지 못했습니다.', `"${region} ${keywords[0] || '진료명'}" 문구를 제목·본문에 넣습니다.`)] : []),
    );
  } else regChecks.push(chk('지역명 입력', 1, 0, '', '지역명을 입력하지 않아 지역 노출을 평가하지 못했습니다.', '지역명(예: 신촌, 강남역)을 입력하고 다시 분석합니다.'));
  regChecks.push(
    chk('주소 표기', 15, hasAddr ? 1 : 0, '도로명 주소가 글자로 적혀 있습니다.', '도로명 주소를 글자로 찾지 못했습니다(이미지 속 주소는 검색봇이 못 읽습니다).', '하단과 오시는 길에 도로명 주소를 글자로 씁니다.'),
    chk('전화번호 표기', 10, hasPhone ? 1 : 0, '전화번호가 글자(또는 전화 걸기 링크)로 있습니다.', '전화번호를 글자로 찾지 못했습니다.', '전화번호를 글자와 tel: 링크로 넣습니다.'),
    chk('지역 사업장 구조화 정보', 15, localSchema ? 1 : 0, '검색엔진용 사업장 정보(주소 포함 LocalBusiness 계열)가 들어 있습니다.', '검색엔진용 사업장 정보(LocalBusiness·Dentist 등 구조화 데이터)가 없습니다. 지도·지역 검색과 AI가 위치를 확신하지 못합니다.', 'JSON-LD로 상호·주소·전화·진료시간을 넣습니다.'),
    chk('지도·플레이스 연결', 10, mapLinked ? 1 : 0, '네이버·카카오·구글 지도로 연결되어 있습니다.', '네이버 플레이스·지도 연결을 찾지 못했습니다.', '오시는 길에 네이버 플레이스(지도) 링크를 넣습니다.'),
  );
  indicators.push(indicator('local', '지역 최적화', '"지역명 + 진료" 검색과 지도·플레이스 검색에 맞게 위치 정보가 갖춰져 있는지', regChecks));

  // 6) 업종 전문성
  const terms = ind.terms;
  const found = terms.filter(t => has(allText, t));
  const svcPages = subs.filter(p => terms.some(t => has(p.title, t) || has(p.h1.join(' '), t) || has(decodeURIComponent(p.url), t)));
  const expert = /(대표\s?원장|원장|전문의|의학박사|치의학박사|약력|학력|경력|소장|기공사|전문가|대표\s?이사)/.test(allText);
  const indSchema = ind.schema.filter(s => H.ldTypes.concat(...subs.map(p => p.ldTypes)).includes(s));
  const riskFound = [];
  for (const [re, label] of RISKY) { const m = allText.match(re); if (m) riskFound.push(label + (m.length > 1 ? `(${m.length}회)` : '')); }
  const indChecks = [];
  if (terms.length) {
    indChecks.push(
      chk(`${ind.label} 핵심 진료 용어`, 30, found.length >= 8 ? 1 : found.length / 8, `${ind.label} 주요 진료 용어 ${found.length}개를 다루고 있습니다: ${found.slice(0, 10).join(', ')}`, `${ind.label} 주요 진료 용어 중 ${found.length}개만 나옵니다${found.length ? '(' + found.slice(0, 8).join(', ') + ')' : ''}. 빠진 예: ${terms.filter(t => !found.includes(t)).slice(0, 6).join(', ')}`, '실제 하는 진료를 각각 글로 소개합니다.'),
      chk('진료 항목별 페이지', 20, svcPages.length >= 4 ? 1 : svcPages.length / 4, `진료 항목 전용 페이지가 ${svcPages.length}개 이상 있습니다.`, `확인한 하위 페이지 중 진료 항목 전용 페이지가 ${svcPages.length}개입니다. 진료마다 페이지가 있어야 각 진료 검색에 나옵니다.`, '주요 진료마다 개별 페이지를 만듭니다.'),
    );
  }
  indChecks.push(
    chk('전문가(의료진) 정보', 15, expert ? 1 : 0, '대표자·의료진의 이력 정보가 있어 전문성(E-E-A-T)이 드러납니다.', '대표자·의료진 이력 정보를 찾지 못했습니다. 구글과 AI는 "누가 진료하는지"를 신뢰도 판단에 씁니다.', '의료진 소개 페이지에 학력·경력·학회 활동을 글로 씁니다.'),
    chk('업종 구조화 정보', 10, indSchema.length ? 1 : 0, `업종을 알려주는 구조화 정보(${indSchema.join(', ')})가 있습니다.`, `검색엔진에 업종을 알려주는 구조화 정보(${ind.schema.slice(0, 2).join(' 또는 ')})가 없습니다.`, `JSON-LD @type을 ${ind.schema[0]}(으)로 지정합니다.`),
  );
  if (ind.medical) indChecks.push(chk('의료광고 위험 표현', 25, riskFound.length === 0 ? 1 : riskFound.length <= 2 ? 0.4 : 0, '의료광고에서 문제가 되기 쉬운 표현(최고·최초·100%·가격·이벤트 등)이 없습니다.', `의료광고 심의에서 문제가 될 수 있는 표현이 있습니다: ${riskFound.join(', ')}. 네이버 광고 심사 반려나 행정처분 위험이 있습니다.`, '객관적 근거 없는 최상급 표현과 가격·이벤트 문구를 지웁니다.'));
  indicators.push(indicator('industry', '업종 전문성', `${ind.label} 업종에서 기대하는 진료 정보·전문가 정보·신뢰 요소를 갖췄는지`, indChecks));

  // 7) AI 검색 최적화
  const blockedAI = AI_BOTS.filter(b => robotsBlocked(robotsTxt, b));
  const ldBad = pages.reduce((a, p) => a + p.ldInvalid, 0), bcBadAll = pages.reduce((a, p) => a + (p.bcBad || 0), 0), ldErr = ldBad + bcBadAll;
  const faqSchema = /"FAQPage"/.test(ldAll);
  const qHeads = (headsAll.match(/[^.?!]{4,}\?/g) || []).length + ((allText.match(/(Q\.|Q\d|질문)\s/g) || []).length > 2 ? 3 : 0);
  const numFacts = (fullText.match(/\d[\d,]*\s?(년|건|명|개|케이스|case|분|일|가지|회|%|mm|대)/gi) || []).length;
  const hours = /(진료\s?시간|운영\s?시간|영업\s?시간|평일|토요일|점심\s?시간|휴진|공휴일)/.test(fullText);
  const nameOk = name ? (has(H.title, name) || has(H.text, name)) : true;
  const bizInfo = /(사업자\s?(등록)?\s?번호|대표\s?(자|원장)?\s?[:：]?|상호)/.test(fullText);
  const ldTypesAll = new Set(pages.flatMap(p => p.ldTypes));
  const anyT = arr => arr.some(t => ldTypesAll.has(t));
  const schemaScore = (anyT(['Organization', 'LocalBusiness', 'Dentist', 'MedicalClinic', 'MedicalBusiness', 'MedicalOrganization', 'Physician', 'Hospital', 'ProfessionalService', 'Corporation']) ? 0.3 : 0)
    + (anyT(['PostalAddress', 'OpeningHoursSpecification', 'GeoCoordinates']) ? 0.1 : 0)
    + (anyT(['FAQPage']) ? 0.2 : 0)
    + (anyT(['Person', 'Physician']) ? 0.15 : 0)
    + (anyT(['Service', 'MedicalProcedure', 'MedicalWebPage', 'Article', 'NewsArticle', 'BlogPosting', 'Product', 'Offer']) ? 0.1 : 0)
    + (anyT(['WebSite', 'WebPage', 'BreadcrumbList']) ? 0.15 : 0);
  const ldPageRatio = pages.filter(p => p.ldCount > 0).length / pages.length;
  const faqPages = pages.filter(p => /"FAQPage"/.test(p.ldRaw)).length, faqShare = faqPages / pages.length;
  const faqRatio = faqShare >= 0.5 ? 1 : faqShare > 0 ? 0.4 + faqShare * 1.2 : qHeads >= 3 ? 0.25 : 0;
  const factRatio = Math.min(1, numFacts / 50) * 0.6 + (hours ? 0.4 : 0);
  indicators.push(indicator('ai', 'AI 검색 최적화', 'ChatGPT·Perplexity·구글 AI 개요 등이 사이트를 읽고 답변에 인용하기 좋은 구조인지 (AEO·GEO)', [
    chk('AI 검색봇 허용(robots.txt)', 15, 1 - blockedAI.length / AI_BOTS.length, 'robots.txt가 ChatGPT·Claude·Perplexity·구글 AI 수집봇을 막지 않습니다.', `robots.txt가 AI 수집봇(${blockedAI.join(', ')})을 막고 있어 AI 답변에 인용되기 어렵습니다.`, 'robots.txt에서 AI 봇 차단 규칙을 지웁니다.'),
    chk('AI 검색봇 실제 접속', 15, fwChecked ? 1 - fwBlockedAI.length / Object.keys(AIUA).length : 1, fwChecked ? 'GPTBot·ClaudeBot·PerplexityBot으로 직접 접속해 보니 모두 정상으로 들어갑니다.' : 'AI봇 접속은 확인하지 못했습니다(감점 없음).', `robots.txt와 별개로 서버 보안(방화벽)이 ${fwBlockedAI.join(', ')} 접속을 막고 있습니다. 이 AI 서비스들은 사이트 내용을 읽지 못합니다.`, '호스팅·Cloudflare 보안 설정에서 AI 검색봇 차단을 해제합니다.'),
    chk('구조화 데이터(JSON-LD) 구성', 25, schemaScore, `구조화 데이터가 기관·주소·FAQ·인물·페이지 정보까지 고르게 갖춰져 있습니다(${[...ldTypesAll].slice(0, 8).join(', ')}).`,
      ldTypesAll.size ? `구조화 데이터 구성이 부족합니다(${[...ldTypesAll].slice(0, 8).join(', ')}). 기관(Organization/LocalBusiness)·주소·FAQPage·의료진(Person)·페이지(WebSite/WebPage) 정보까지 있어야 AI가 확신하고 인용합니다.` : '구조화 데이터(JSON-LD)가 전혀 없습니다. AI와 검색엔진이 상호·주소·진료 정보를 확신하지 못합니다.',
      'Organization·LocalBusiness·Person·FAQPage·WebSite JSON-LD를 넣습니다.'),
    chk('하위 페이지 구조화 데이터', 10, Math.min(1, ldPageRatio / 0.9), '확인한 페이지 대부분에 구조화 데이터가 들어 있습니다.', `확인한 ${pages.length}개 페이지 중 ${pages.filter(p => p.ldCount > 0).length}개에만 구조화 데이터가 있습니다. 메인뿐 아니라 진료 페이지에도 있어야 AI가 진료별로 인용합니다.`, '진료 페이지마다 Service·FAQPage·BreadcrumbList 데이터를 넣습니다.'),
    chk('구조화 데이터 오류', 10, ldErr === 0 && pages.some(p => p.ldCount) ? 1 : 0, '구조화 데이터에 문법 오류나 주소 없는 이동경로(Breadcrumb) 단계가 없습니다.', ldErr ? `구조화 데이터에 오류가 있습니다(${[ldBad && `문법 오류 ${ldBad}건`, bcBadAll && `주소 없는 이동경로 단계 ${bcBadAll}건`].filter(Boolean).join(', ')}). 구글 리치 검색결과 검사에서 오류로 잡혀 해당 정보가 무시됩니다.` : '구조화 데이터가 없어 오류 검사를 통과할 수 없습니다.', '구글 리치 검색결과 테스트로 오류를 확인해 고칩니다.'),
    chk('질문·답변(FAQ) 구성', 20, faqRatio, `FAQ 구조화 데이터가 확인한 ${pages.length}개 중 ${faqPages}개 페이지에 있어 AI가 질문·답변을 바로 인용할 수 있습니다.`, faqPages ? `FAQ 구조화 데이터가 ${pages.length}개 페이지 중 ${faqPages}개에만 있습니다(50% 이상 권장).` : qHeads >= 3 ? '질문형 문구는 있지만 FAQ 구조화 데이터(FAQPage)가 없습니다.' : '자주 묻는 질문(FAQ) 구성이 없습니다. AI 답변은 질문·답변 형태의 글을 가장 많이 인용합니다.', '진료별로 환자가 실제로 묻는 질문 3~5개와 답변을 쓰고 FAQPage 데이터를 넣습니다.'),
    chk('기관 연결 정보(sameAs)', 10, /"sameAs"/.test(ldAll) ? 1 : 0, '구조화 데이터에 공식 SNS·플레이스·지도 주소(sameAs)가 연결되어 있어 AI가 같은 기관임을 확신합니다.', '구조화 데이터에 공식 SNS·네이버 플레이스·지도 주소(sameAs) 연결이 없습니다. AI가 이 사이트와 플레이스·SNS를 같은 기관으로 묶어 인식하기 어렵습니다.', 'Organization/LocalBusiness JSON-LD에 sameAs로 네이버 플레이스·블로그·인스타 주소를 넣습니다.'),
    chk('콘텐츠 최신 날짜 정보', 5, /"(dateModified|datePublished)"/.test(ldAll) || pages.some(p => /article:(modified|published)_time/.test(p.ldRaw)) ? 1 : 0, '구조화 데이터에 작성·수정 날짜가 있어 AI가 최신 정보로 인용합니다.', '구조화 데이터에 작성·수정 날짜(datePublished/dateModified)가 없어 AI가 정보의 최신성을 판단하기 어렵습니다.', '글·진료 페이지에 datePublished·dateModified를 넣습니다.'),
    chk('AI 안내 파일(llms.txt)', 5, llmsOk ? 1 : 0, 'AI용 안내 파일(llms.txt)이 있습니다.', 'AI용 안내 파일(llms.txt)이 없습니다(새로운 권장 사항).', '사이트 요약·페이지 목록을 담은 llms.txt를 올립니다.'),
    chk('구체적 사실 정보', 15, factRatio, `숫자로 된 사실 정보(${numFacts}곳)와 진료·운영 시간이 있어 AI가 인용하기 좋습니다.`, `AI가 인용할 구체적 사실이 부족합니다(숫자 정보 ${numFacts}곳${numFacts >= 50 ? '' : ', 50곳 이상 권장'}${hours ? '' : ', 진료·운영 시간 없음'}).`, '경력 연수·진료 기간·장비·진료 시간처럼 확인 가능한 사실을 글로 씁니다.'),
    chk('기관 정보 명확성', 10, (nameOk ? 0.6 : 0) + (bizInfo ? 0.4 : 0), '상호와 사업자·대표자 정보가 명확해 AI가 같은 기관으로 인식합니다.', `${!nameOk ? `상호 "${name}"이(가) 메인 제목·본문에 없습니다. ` : ''}${!bizInfo ? '사업자·대표자 정보를 찾지 못했습니다.' : ''}`, '하단에 상호·대표자·사업자번호·주소를 글자로 씁니다.'),
  ], { strict: true }));

  return finalize({
    mode: 'site', finalUrl: home.url, indicators,
    pages: pages.map(p => ({ url: p.url, title: p.title, desc: (p.desc || '').slice(0, 160), h1: p.h1.length, textLen: p.textLen, imgs: p.imgs, imgAlt: p.imgAlt, ld: p.ldTypes.slice(0, 6) })),
    facts: { ms: home.ms, https: finalUrl.protocol === 'https:', robots: !!robotsTxt, sitemap: sitemapOk, sitemapCount: sitemapUrls.length, llms: llmsOk, naverVerify: !!H.naverVerify, googleVerify: !!H.googleVerify, riskFound, blockedAI, blockedSearch },
  });
}

// ---------------------------------------------------------------------
// 홈페이지가 없는 경우: 홈페이지 관련 지표는 0점 처리, 네이버 플레이스 순위만 평가
// ---------------------------------------------------------------------
function analyzeNoSite(input) {
  const ind = INDUSTRY[input.industry] || INDUSTRY.other;
  const zero = (label, max) => chk(label, max, 0, '', '홈페이지가 없어 이 항목은 0점으로 처리됩니다.', '');
  const indicators = [
    indicator('crawl', '검색봇 접근성', '검색봇이 사이트에 들어와 페이지를 읽고 등록(색인)할 수 있는지', [zero('검색봇이 읽을 수 있는 홈페이지', 100)], { strict: true }),
    indicator('meta', '페이지 정보', '검색 결과에 보이는 제목·설명과 페이지 구조 정보가 제대로 들어 있는지', [zero('검색 제목·설명·공유 정보', 100)]),
    indicator('content', '본문 콘텐츠', '검색봇·AI가 읽을 수 있는 글이 충분하고 정리되어 있는지', [zero('검색봇이 읽을 수 있는 본문', 100)]),
    indicator('local', '지역 최적화', '"지역명 + 진료" 검색과 지도·플레이스 검색에 맞게 위치 정보가 갖춰져 있는지', [zero('홈페이지의 지역명·주소·전화번호·사업장 정보', 100)]),
    indicator('industry', '업종 전문성', `${ind.label} 업종에서 기대하는 진료 정보·전문가 정보·신뢰 요소를 갖췄는지`, [zero('진료 항목별 페이지·의료진 정보', 100)]),
    indicator('ai', 'AI 검색 최적화', 'ChatGPT·Perplexity·구글 AI 개요 등이 사이트를 읽고 답변에 인용하기 좋은 구조인지 (AEO·GEO)', [zero('AI가 읽고 인용할 수 있는 홈페이지·구조화 정보', 100)], { strict: true }),
  ];
  return finalize({ mode: 'site', finalUrl: '', indicators, pages: [], facts: { noSite: true } });
}

// ---------------------------------------------------------------------
// 네이버 블로그 분석 (RSS 기반)
// ---------------------------------------------------------------------
function naverBlogId(u) {
  const url = new URL(u);
  if (!/(^|\.)blog\.naver\.com$/i.test(url.hostname)) return null;
  const q = url.searchParams.get('blogId'); if (q) return q;
  const seg = url.pathname.split('/').filter(Boolean)[0];
  return seg && !/\.naver$|PostView|PostList/i.test(seg) ? seg : null;
}

async function analyzeBlog(input, blogId) {
  const { region, keywords, industry, name } = input;
  const ind = INDUSTRY[industry] || INDUSTRY.other;
  const r = await get(`https://rss.blog.naver.com/${encodeURIComponent(blogId)}.xml`, { timeout: 8000 });
  if (!r.ok || !/<rss|<channel/i.test(r.body)) { const e = new Error('블로그 정보를 받지 못했습니다. 블로그 주소가 맞는지, 블로그가 전체 공개인지 확인해 주세요.'); e.code = 'FETCH'; throw e; }
  const ch = r.body.replace(/<item>[\s\S]*$/i, '');
  const cdata = s => decode(String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1'));
  const tag = (s, t) => cdata((s.match(new RegExp('<' + t + '>([\\s\\S]*?)<\\/' + t + '>', 'i')) || [])[1] || '').trim();
  const blogTitle = clean(tag(ch, 'title')), blogDesc = clean(tag(ch, 'description'));
  const items = [...r.body.matchAll(/<item>([\s\S]*?)<\/item>/gi)].map(m => ({
    title: clean(tag(m[1], 'title')), link: tag(m[1], 'link'), desc: clean(tag(m[1], 'description')), cat: clean(tag(m[1], 'category')), tags: clean(tag(m[1], 'tag')), date: new Date(tag(m[1], 'pubDate')),
  })).filter(x => x.title);
  const now = Date.now(), day = 86400000;
  const last = items[0] ? items[0].date.getTime() : 0;
  const in90 = items.filter(x => now - x.date.getTime() <= 90 * day).length;
  const in30 = items.filter(x => now - x.date.getTime() <= 30 * day).length;
  const gaps = []; for (let i = 1; i < Math.min(items.length, 20); i++) gaps.push((items[i - 1].date - items[i].date) / day);
  const avgGap = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 999;
  const titles = items.map(x => x.title).join(' \n ');
  const textAll = items.map(x => [x.title, x.desc, x.tags].join(' ')).join(' ');
  const recent10 = items.slice(0, 10);
  const share = f => items.length ? items.filter(f).length / items.length : 0;
  const indicators = [];
  const daysAgo = last ? Math.floor((now - last) / day) : null;

  indicators.push(indicator('crawl', '검색봇 접근성', '블로그가 공개되어 검색봇이 새 글을 계속 수집할 수 있는 상태인지', [
    chk('블로그 공개·수집 가능', 40, 1, '블로그가 공개되어 있고 새 글 목록(RSS)이 정상 제공됩니다.', '', ''),
    chk('최근 글 발행', 30, daysAgo === null ? 0 : daysAgo <= 14 ? 1 : daysAgo <= 30 ? 0.6 : daysAgo <= 90 ? 0.3 : 0, `마지막 글이 ${daysAgo}일 전으로 최근에 활동 중입니다.`, daysAgo === null ? '발행된 글이 없습니다.' : `마지막 글이 ${daysAgo}일 전입니다. 오래 쉬면 네이버가 블로그 활동성을 낮게 평가합니다.`, '최소 주 2회 이상 꾸준히 발행합니다.'),
    chk('누적 글 수', 30, items.length >= 30 ? 1 : items.length / 30, `최근 글 목록에 ${items.length}개 이상 글이 있습니다.`, `최근 글 목록에 ${items.length}개 글만 있습니다(30개 이상 권장).`, '진료 주제별로 글을 꾸준히 쌓습니다.'),
  ]));
  indicators.push(indicator('meta', '블로그 정보', '블로그 이름·소개글이 상호·지역·업종을 분명히 알려주는지', [
    chk('블로그 이름에 상호', 30, name ? (has(blogTitle, name) ? 1 : 0) : 0.5, `블로그 이름 "${blogTitle}"에 상호가 들어 있습니다.`, name ? `블로그 이름 "${blogTitle}"에 상호 "${name}"이(가) 없습니다.` : '상호를 입력하지 않아 확인하지 못했습니다.', '블로그 이름을 "지역 + 상호" 형태로 바꿉니다.'),
    chk('블로그 이름·소개에 지역명', 25, region ? (has(blogTitle + blogDesc, region) ? 1 : 0) : 0.5, `블로그 이름·소개에 "${region}"이(가) 있습니다.`, region ? `블로그 이름·소개에 "${region}"이(가) 없습니다.` : '지역명을 입력하지 않아 확인하지 못했습니다.', '소개글에 지역과 위치를 씁니다.'),
    chk('블로그 소개글', 25, blogDesc.length >= 30 ? 1 : blogDesc.length ? 0.5 : 0, '블로그 소개글이 충분히 쓰여 있습니다.', blogDesc ? `블로그 소개글이 ${blogDesc.length}자로 짧습니다.` : '블로그 소개글이 없습니다.', '진료 분야·위치·특징을 담은 소개글을 씁니다.'),
    chk('소개에 업종 용어', 20, ind.terms.some(t => has(blogTitle + blogDesc, t)) || has(blogTitle + blogDesc, ind.label.split('·')[0]) ? 1 : 0, '블로그 이름·소개에 업종이 드러납니다.', '블로그 이름·소개에서 업종(진료 분야)이 드러나지 않습니다.', '소개글에 주요 진료 분야를 넣습니다.'),
  ]));
  const tagRatio = share(x => x.tags.length > 0), catCount = new Set(items.map(x => x.cat).filter(Boolean)).size;
  indicators.push(indicator('content', '게시 활동', '꾸준히, 정리된 형태로 글을 발행하는지 (네이버 블로그 노출의 기본)', [
    chk('최근 3개월 발행 수', 40, in90 >= 24 ? 1 : in90 / 24, `최근 3개월 동안 ${in90}개 글을 발행했습니다.`, `최근 3개월 발행이 ${in90}개입니다(주 2회, 약 24개 권장).`, '발행 일정을 정해 주 2회 이상 올립니다.'),
    chk('발행 간격', 20, daysAgo === null || daysAgo > 30 ? 0 : avgGap <= 4 ? 1 : avgGap <= 7 ? 0.7 : avgGap <= 14 ? 0.4 : 0.1, `평균 ${avgGap.toFixed(1)}일 간격으로 꾸준히 발행합니다.`, daysAgo !== null && daysAgo > 30 ? `예전에는 평균 ${avgGap.toFixed(1)}일 간격으로 올렸지만 ${daysAgo}일째 발행이 멈춰 있습니다.` : `평균 발행 간격이 ${avgGap >= 999 ? '-' : avgGap.toFixed(1)}일입니다.`, '몰아서 올리기보다 일정한 간격으로 발행합니다.'),
    chk('태그 사용', 20, tagRatio, '글마다 태그를 달고 있습니다.', `글 ${Math.round(tagRatio * 100)}%에만 태그가 있습니다.`, '글마다 "지역+진료" 태그를 5~10개 답니다.'),
    chk('카테고리 정리', 20, catCount >= 3 ? 1 : catCount / 3, `카테고리 ${catCount}개로 주제가 정리되어 있습니다.`, `카테고리가 ${catCount}개뿐이라 주제 구분이 약합니다.`, '진료 항목별로 카테고리를 나눕니다.'),
  ]));
  const kwChecks = keywords.length ? [
    chk('글 제목에 키워드', 50, Math.min(1, share(x => keywords.some(k => has(x.title, k))) / 0.4), `글 제목의 ${Math.round(share(x => keywords.some(k => has(x.title, k))) * 100)}%에 키워드가 들어 있습니다.`, `키워드가 들어간 글 제목이 ${Math.round(share(x => keywords.some(k => has(x.title, k))) * 100)}%뿐입니다(40% 이상 권장).`, '노출을 원하는 키워드를 글 제목 앞쪽에 넣습니다.'),
    chk('태그에 키워드', 25, Math.min(1, share(x => keywords.some(k => has(x.tags, k))) / 0.4), '태그에 키워드를 꾸준히 씁니다.', '태그에 키워드를 거의 쓰지 않습니다.', '키워드를 태그로도 답니다.'),
    chk('최근 글 키워드 반영', 25, recent10.length ? Math.min(1, recent10.filter(x => keywords.some(k => has(x.title + x.tags, k))).length / 4) : 0, '최근 10개 글에 키워드가 충분히 반영되어 있습니다.', `최근 10개 글 중 ${recent10.filter(x => keywords.some(k => has(x.title + x.tags, k))).length}개만 키워드를 다룹니다.`, '최근 글부터 키워드 주제를 늘립니다.'),
  ] : [chk('분석 키워드 입력', 1, 0, '', '분석할 키워드를 입력하지 않았습니다.', '키워드를 입력하고 다시 분석합니다.')];
  const keyWordList = keywords.map(k => `"${k}"`).join(', ');
  if (keywords.length) indicators.push(indicator('keyword', '키워드 최적화 (참고)', `입력한 키워드(${keyWordList})를 글 제목·태그에 쓰는지 · 종합 점수에는 반영되지 않습니다`, kwChecks, { sub: true }));
  const regChecks = region ? [
    chk('글 제목에 지역명', 40, Math.min(1, share(x => has(x.title, region)) / 0.3), `글 제목의 ${Math.round(share(x => has(x.title, region)) * 100)}%에 "${region}"이(가) 있습니다.`, `"${region}"이(가) 들어간 글 제목이 ${Math.round(share(x => has(x.title, region)) * 100)}%뿐입니다(30% 이상 권장).`, `제목을 "${region} ${keywords[0] || '진료명'} …" 형태로 씁니다.`),
    chk('지역+키워드 조합 제목', 35, keywords.length ? Math.min(1, share(x => keywords.some(k => new RegExp(esc(strip(region)) + '.{0,12}' + esc(strip(k)), 'i').test(strip(x.title)))) / 0.2) : 0, '"지역+키워드" 조합 제목이 충분합니다.', `"${region} ${keywords[0] || ''}" 같은 조합 제목이 부족합니다. 지역 검색에서 블로그가 노출되는 핵심 형태입니다.`, '지역+키워드 조합 제목 비율을 20% 이상으로 늘립니다.'),
    chk('태그에 지역명', 25, Math.min(1, share(x => has(x.tags, region)) / 0.3), '태그에 지역명을 씁니다.', '태그에 지역명을 거의 쓰지 않습니다.', '"지역명", "지역명+진료" 태그를 답니다.'),
  ] : [chk('지역명 입력', 1, 0, '', '지역명을 입력하지 않았습니다.', '지역명을 입력하고 다시 분석합니다.')];
  indicators.push(indicator('local', '지역 최적화', '지역 검색에 걸리도록 지역명을 제목·태그에 쓰는지', regChecks));
  const bfound = ind.terms.filter(t => has(textAll, t));
  const riskFound = []; for (const [re, label] of RISKY) { const m = (titles + ' ' + items.map(x => x.desc).join(' ')).match(re); if (m) riskFound.push(label + (m.length > 1 ? `(${m.length}회)` : '')); }
  const indChecks = [];
  if (ind.terms.length) indChecks.push(chk(`${ind.label} 진료 주제 다양성`, 50, bfound.length >= 8 ? 1 : bfound.length / 8, `${bfound.length}개 진료 주제를 다룹니다: ${bfound.slice(0, 10).join(', ')}`, `다루는 진료 주제가 ${bfound.length}개입니다${bfound.length ? '(' + bfound.join(', ') + ')' : ''}. 빠진 예: ${ind.terms.filter(t => !bfound.includes(t)).slice(0, 6).join(', ')}`, '실제 하는 진료별로 정보 글을 씁니다.'));
  indChecks.push(chk('전문가 관점 글', 20, share(x => /(원장|전문의|소장|기공사|의료진|진료\s?후기|증례|케이스)/.test(x.title + x.desc)) >= 0.2 ? 1 : 0.3, '전문가(원장·의료진) 관점의 글이 꾸준히 있습니다.', '전문가가 직접 설명하는 글이 드뭅니다. 네이버는 전문가 글(C-Rank·D.I.A.)을 우대합니다.', '원장이 설명하는 형식의 글을 늘립니다.'));
  if (ind.medical) indChecks.push(chk('의료광고 위험 표현', 30, riskFound.length === 0 ? 1 : riskFound.length <= 2 ? 0.4 : 0, '문제가 되기 쉬운 표현(최고·100%·가격·이벤트 등)이 없습니다.', `문제가 될 수 있는 표현이 있습니다: ${riskFound.join(', ')}. 블로그도 의료광고 규제 대상입니다.`, '최상급 표현과 가격·이벤트 문구를 지웁니다.'));
  indicators.push(indicator('industry', '업종 전문성', `${ind.label} 블로그로서 진료 주제와 전문성이 드러나는지`, indChecks));
  const qShare = share(x => /\?|까요|나요|인가요|방법|차이|기간|주의|과정|이유|원인/.test(x.title));
  indicators.push(indicator('ai', 'AI 검색 최적화', 'AI 답변과 네이버 AI 브리핑에 인용되기 좋은 정보형 글인지', [
    chk('질문·정보형 제목', 40, Math.min(1, qShare / 0.3), `글 제목의 ${Math.round(qShare * 100)}%가 질문·정보형입니다.`, `질문·정보형 제목(방법·차이·기간·주의사항 등)이 ${Math.round(qShare * 100)}%뿐입니다. AI는 질문에 답하는 글을 인용합니다.`, '"○○ 기간은 얼마나 걸리나요?"처럼 환자 질문을 제목으로 씁니다.'),
    chk('글 요약 정보량', 30, items.length ? Math.min(1, items.reduce((s, x) => s + strip(x.desc).length, 0) / items.length / 150) : 0, '글 앞부분에 내용 요약이 충분합니다.', '글 앞부분(요약)이 짧습니다. AI·검색 미리보기는 글 앞부분을 주로 씁니다.', '글 첫 문단에 핵심 답을 2~3문장으로 씁니다.'),
    chk('상호 일관 노출', 30, name ? Math.min(1, share(x => has(x.title + x.desc + x.tags, name)) / 0.3) : 0.5, '글에 상호가 꾸준히 나와 AI가 같은 기관으로 인식합니다.', name ? `상호 "${name}"이(가) 글에 거의 나오지 않습니다.` : '상호를 입력하지 않아 확인하지 못했습니다.', '글 마지막에 상호·위치 안내를 넣습니다.'),
  ]));
  return finalize({
    mode: 'blog', finalUrl: `https://blog.naver.com/${blogId}`, indicators,
    pages: items.slice(0, 15).map(x => ({ url: x.link, title: x.title, date: x.date.toISOString().slice(0, 10), tags: x.tags.slice(0, 80), cat: x.cat })),
    facts: { blogTitle, blogDesc, posts: items.length, in30, in90, daysAgo, riskFound },
  });
}

// 실제 네이버 검색 순위를 점수에 반영: 플레이스 → 지역 최적화, 웹문서(블로그) → 키워드 최적화
function applyRank(res, input) {
  const ex = res.exposure;
  if (!ex || !ex.enabled || !ex.rows || !ex.rows.length) return;
  const rows = ex.rows.filter(r => !r.error);
  if (!rows.length) return;
  const addTo = (key, check, front) => {
    const i = res.indicators.findIndex(x => x.key === key); if (i < 0) return;
    const old = res.indicators[i];
    const kept = old.checks.filter(c => c.max > 1 || c.points > 0);
    res.indicators[i] = indicator(old.key, old.name, old.desc, front ? [check, ...kept] : [...kept, check], { strict: old.strict, sub: old.sub });
  };
  const rk = v => v == null ? '순위 밖' : v + '위';
  if (input.name) {
    // 네이버 플레이스 순위: 지역 최적화에서 가장 큰 배점(100점). 1위 만점, 순위가 내려갈수록 크게 깎임
    const pr = v => v == null ? 0 : v === 1 ? 1 : v === 2 ? 0.9 : v === 3 ? 0.8 : v === 4 ? 0.55 : 0.45;
    const ratio = rows.map(r => pr(r.place)).reduce((a, b) => a + b, 0) / rows.length;
    const list = rows.map(r => `"${r.query}" ${r.place == null ? '5위 밖' : r.place + '위'}`).join(', ');
    const msg = `네이버 플레이스 순위: ${list}. ` + (ratio >= 0.999 ? '모든 검색어에서 1위로 노출됩니다.' : rows.some(r => r.place == null) ? '5위 밖이면 지도 영역 첫 화면에 나오지 않아 방문·매출에 직접 영향이 큽니다.' : '1위가 아니면 상위 노출 효과가 줄어듭니다.');
    addTo('local', chk('네이버 플레이스 순위 (가장 중요)', 100, ratio, msg, msg, '플레이스 순위는 대표사진·소식·리뷰·길찾기·저장 수와 업체 정보 정확도에 좌우됩니다. 플레이스 관리가 가장 먼저입니다.'), true);
  }
  if (res.facts && res.facts.noSite) { finalize(res); return; }
  const isSite = res.mode === 'site';
  const wv = rows.map(r => { const v = isSite ? r.web : r.blog; return v == null ? 0 : v <= 10 ? 1 : v <= 20 ? 0.7 : v <= 50 ? 0.4 : 0.2; });
  const wratio = wv.reduce((a, b) => a + b, 0) / wv.length;
  const lab = isSite ? '웹문서' : '블로그', lim = isSite ? 50 : 100;
  addTo('keyword', chk(`네이버 ${lab} 순위`, 30, wratio,
    `네이버 ${lab} 검색에서 ${rows.map(r => `"${r.query}" ${rk(isSite ? r.web : r.blog)}`).join(', ')}로 10위 안에 노출됩니다.`,
    `네이버 ${lab} 순위: ${rows.map(r => { const v = isSite ? r.web : r.blog; return `"${r.query}" ${v == null ? lim + '위 밖' : v + '위'}`; }).join(', ')}. 10위 밖은 검색 첫 화면에 보이지 않습니다.`, ''));
  finalize(res);
}

function finalize(res) {
  // 종합 점수 가중치: 지역(플레이스 순위 포함)과 AI·검색봇은 크게, 참고(sub) 항목은 제외
  const W = { crawl: 1.2, meta: 1, content: 1, local: 1.5, industry: 1, ai: 1.3 };
  res.indicators.sort((a, b) => (a.sub ? 1 : 0) - (b.sub ? 1 : 0));
  const scored = res.indicators.filter(i => !i.sub);
  const tw = scored.reduce((s, i) => s + (W[i.key] || 1), 0);
  res.total = Math.round(scored.reduce((s, i) => s + i.score * (W[i.key] || 1), 0) / tw);
  res.grade = res.total >= 85 ? 'A' : res.total >= 70 ? 'B' : res.total >= 50 ? 'C' : 'D';
  return res;
}

// ---------------------------------------------------------------------
// (선택) 네이버 검색 API로 실제 노출 확인
// ---------------------------------------------------------------------
async function naverExposure(input, result, env) {
  const id = env.NAVER_CLIENT_ID, secret = env.NAVER_CLIENT_SECRET;
  if (!id || !secret) return { enabled: false };
  const { region, keywords, name } = input;
  const indWord = ({ dental: '치과', derma: '피부과', plastic: '성형외과', oriental: '한의원', ortho: '정형외과', eye: '안과', clinic: '내과', lab: '치과기공소' })[input.industry];
  // "지역 + 업종"(예: 판교 치과)을 먼저, 그다음 "지역 + 키워드"
  const qs = [region && indWord ? region + ' ' + indWord : '', ...keywords.slice(0, 3).map(k => [region, k].filter(Boolean).join(' '))]
    .filter(Boolean).filter((q, i, a) => a.indexOf(q) === i).slice(0, 4);
  if (!qs.length) return { enabled: true, rows: [], note: '지역명이나 키워드를 입력해야 검색 순위를 확인할 수 있습니다.' };
  const target = result.mode === 'blog' ? { blog: result.finalUrl.split('/').pop().toLowerCase() } : (result.finalUrl ? { host: hostKey(new URL(result.finalUrl).hostname) } : {});
  const api = async (kind, q, display) => {
    // NAVER API HUB(네이버 클라우드 플랫폼) — 기존 개발자센터 검색 API의 이전처
    const r = await fetch(`https://naverapihub.apigw.ntruss.com/search/v1/${kind}?query=${encodeURIComponent(q)}&display=${display}`, { headers: { 'X-NCP-APIGW-API-KEY-ID': id, 'X-NCP-APIGW-API-KEY': secret } });
    if (!r.ok) throw new Error(r.status === 429 ? '네이버 검색 API 하루 호출 한도를 넘었습니다.' : r.status === 401 || r.status === 403 ? '네이버 API HUB 인증에 실패했습니다(키 또는 검색 API 선택 확인).' : '네이버 검색 API 오류 ' + r.status);
    return (await r.json()).items || [];
  };
  const out = [];
  for (const q of qs) {
    const row = { query: q };
    try {
      if (target.host) { const w = await api('webkr', q, 50); const i = w.findIndex(x => { try { return hostKey(new URL(x.link).hostname) === target.host; } catch (e) { return false; } }); row.web = i >= 0 ? i + 1 : null; }
      const b = await api('blog', q, 100);
      const bi = target.blog ? b.findIndex(x => /blog\.naver\.com\/([^/?]+)/i.test(x.bloggerlink || x.link) && (x.bloggerlink || x.link).toLowerCase().includes('/' + target.blog)) : -1;
      row.blog = target.blog ? (bi >= 0 ? bi + 1 : null) : undefined;
      const l = await api('local', q, 5);
      const nm = strip(name).replace(/(의원|병원|치과의원|치과병원)$/, '');
      const li = name ? l.findIndex(x => has(String(x.title || '').replace(/<[^>]*>/g, ''), nm) || (target.host && x.link && (() => { try { return hostKey(new URL(x.link).hostname) === target.host; } catch (e) { return false; } })())) : -1;
      row.place = name ? (li >= 0 ? li + 1 : null) : undefined;
      row.placeTop = l.map(x => ({ name: decode(String(x.title || '').replace(/<[^>]*>/g, '')).trim(), cat: x.category || '', addr: x.roadAddress || x.address || '' }));
    } catch (e) { row.error = e.message; }
    out.push(row);
  }
  return { enabled: true, rows: out };
}

async function analyze(raw, env = {}) {
  let url = String(raw.url || '').trim();
  if (raw.noSite && !url) url = 'https://홈페이지없음.invalid';
  if (!url) throw new Error('분석할 주소를 입력해 주세요.');
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  try { new URL(url); } catch (e) { throw new Error('주소 형식이 올바르지 않습니다.'); }
  const input = {
    url, region: String(raw.region || '').trim().slice(0, 30),
    keywords: String(raw.keywords || '').split(/[,\n]/).map(s => s.trim()).filter(Boolean).slice(0, 5),
    industry: INDUSTRY[raw.industry] ? raw.industry : 'other', name: String(raw.name || '').trim().slice(0, 40),
  };
  const blogId = naverBlogId(url);
  let result;
  if (raw.noSite) result = analyzeNoSite(input);
  else if (blogId) result = await analyzeBlog(input, blogId);
  else {
    try { result = await analyzeSite(input); }
    catch (e) {
      // https로 안 열리면 http로 한 번 더
      if (e.code === 'FETCH' && /^https:/i.test(url) && !/^https:/i.test(String(raw.url).trim())) { input.url = url.replace(/^https:/i, 'http:'); result = await analyzeSite(input); }
      else throw e;
    }
  }
  result.input = input; result.analyzedAt = new Date().toISOString();
  result.industryLabel = (INDUSTRY[input.industry] || INDUSTRY.other).label;
  try { result.exposure = await naverExposure(input, result, env); } catch (e) { result.exposure = { enabled: true, error: e.message }; }
  applyRank(result, input);
  return result;
}

module.exports = { applyRank, analyze, INDUSTRY, robotsBlocked, parsePage, naverBlogId };
