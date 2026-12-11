// 무료 노출 점검 리포트 이메일 본문(HTML) 만들기 — 첨부 없이 메일 내용으로만 구성
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const GC = { A: '#2f9e6b', B: '#2a8fa6', C: '#e08a1e', D: '#d64545' };
const FONT = "'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif";
const BRAND = { dark: '#2b2421', teal: '#1eae9f', soft: '#8a7f75', line: '#ebe6e0', bg: '#f4f1ec' };

function bar(score, grade) {
  const w = Math.max(2, Math.min(100, score));
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr>
    <td width="${w}%" height="8" style="background:${GC[grade]};border-radius:6px;font-size:0;line-height:0">&nbsp;</td>
    <td width="${100 - w}%" height="8" style="background:#eeeae5;border-radius:6px;font-size:0;line-height:0">&nbsp;</td></tr></table>`;
}

function indicatorBlock(i) {
  const bad = i.checks.filter(c => c.ok !== true && c.detail).sort((a, b) => b.max - a.max).slice(0, 3);
  const good = i.checks.filter(c => c.ok === true && c.detail).sort((a, b) => b.max - a.max).slice(0, 2);
  const li = (c, color, mark) => `<tr><td width="18" valign="top" style="padding:3px 0;color:${color};font-size:13px;font-weight:700">${mark}</td><td style="padding:3px 0;font-size:13.5px;line-height:1.6;color:#3b342e">${esc(c.detail)}</td></tr>`;
  const shown = i.score >= 70 ? [...good.map(c => li(c, GC.A, '✓')), ...bad.map(c => li(c, GC.C, '△'))] : [...bad.map(c => li(c, GC.D, '✕')), ...good.slice(0, 1).map(c => li(c, GC.A, '✓'))];
  return `<tr><td style="padding:0 32px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${BRAND.line};border-radius:12px"><tr><td style="padding:16px 18px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="font-size:16px;font-weight:700;color:${BRAND.dark}">${esc(i.name.replace(' (참고)', ''))}${i.sub ? ' <span style="font-size:12px;color:' + BRAND.soft + ';font-weight:600">· 참고 항목</span>' : ''}</td>
      <td align="right" style="white-space:nowrap"><span style="display:inline-block;background:${GC[i.grade]};color:#fff;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700">${i.grade}</span> <span style="font-size:22px;font-weight:800;color:${GC[i.grade]};margin-left:6px">${i.score}</span></td></tr></table>
    <div style="margin:10px 0 12px">${bar(i.score, i.grade)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${shown.join('') || `<tr><td style="font-size:13.5px;color:${BRAND.soft}">확인된 내용이 없습니다.</td></tr>`}</table>
  </td></tr></table></td></tr>`;
}

function rankRows(ex, noSite) {
  if (!ex || !ex.enabled || !ex.rows || !ex.rows.length) return '';
  const rows = ex.rows.filter(r => !r.error);
  if (!rows.length) return '';
  const badge = (v, lim, sp) => v == null ? `<span style="color:${GC.D};font-weight:700">${lim}위 밖</span>` : `<span style="color:${v <= 3 ? GC.A : v <= 10 ? GC.B : GC.C};font-weight:700">${v}위</span>`;
  return `<tr><td style="padding:6px 32px 22px"><div style="font-size:16px;font-weight:700;color:${BRAND.dark};margin-bottom:10px">네이버 검색 노출 순위</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:13.5px">
      <tr style="background:#f8f6f2;color:${BRAND.soft}"><td style="padding:9px 10px">검색어</td><td style="padding:9px 10px" align="center">플레이스</td>${noSite ? '' : '<td style="padding:9px 10px" align="center">웹문서</td>'}</tr>
      ${rows.map(r => `<tr><td style="padding:10px;border-bottom:1px solid ${BRAND.line};font-weight:600">${esc(r.query)}</td><td align="center" style="padding:10px;border-bottom:1px solid ${BRAND.line}">${r.place === undefined ? '-' : badge(r.place, 5)}</td>${noSite ? '' : `<td align="center" style="padding:10px;border-bottom:1px solid ${BRAND.line}">${badge(r.web, 50)}</td>`}</tr>`).join('')}
    </table><div style="font-size:12px;color:${BRAND.soft};margin-top:8px;line-height:1.6">네이버 검색 기준이며 플레이스는 상위 5곳, 웹문서는 상위 50위까지 확인했습니다. 검색하는 위치·시간에 따라 순위는 달라질 수 있습니다.</div></td></tr>`;
}

function renderReportEmail(res, ctx) {
  const clinic = ctx.clinic || '귀 치과';
  const who = ctx.name ? `${ctx.name}님` : '원장님';
  const noSite = !!(res.facts && res.facts.noSite);
  const d = new Date(res.analyzedAt || Date.now());
  const ds = d.toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'long', day: 'numeric' });
  const main = res.indicators.filter(i => !i.sub), subs = res.indicators.filter(i => i.sub);
  const sorted = [...main].sort((a, b) => b.score - a.score);
  const strong = sorted.filter(i => i.score >= 70).slice(0, 2), weak = sorted.filter(i => i.score < 70).reverse().slice(0, 3);
  const summary = noSite
    ? '홈페이지가 없는 상태라 홈페이지와 관련된 항목은 0점으로 계산되었고, 네이버 플레이스 노출 순위만 평가에 반영되었습니다.'
    : `${strong.length ? `<b>${strong.map(i => esc(i.name)).join('·')}</b> 부분은 잘 갖춰져 있습니다. ` : ''}${weak.length ? `점수가 낮은 영역은 <b>${weak.map(i => esc(i.name)).join(', ')}</b>입니다.` : '전체적으로 노출 최적화가 잘 되어 있습니다.'}`;
  const subject = `[모두의덴탈마케팅] ${clinic} 노출 점검 리포트 (종합 ${res.total}점)`;
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;background:${BRAND.bg};font-family:${FONT};color:#2b2622">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.bg};padding:28px 10px"><tr><td align="center">
<table role="presentation" width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#fff;border-radius:16px;overflow:hidden">
  <tr><td style="background:${BRAND.dark};padding:28px 32px"><div style="font-size:13px;letter-spacing:.14em;color:${BRAND.teal};font-weight:700">모두의덴탈마케팅</div>
    <div style="font-size:24px;font-weight:800;color:#fff;margin-top:8px;line-height:1.35">${esc(clinic)}<br>온라인 노출 점검 리포트</div>
    <div style="font-size:13px;color:#cfc7bf;margin-top:8px">${esc(ds)} 분석</div></td></tr>
  <tr><td style="padding:26px 32px 8px;font-size:15px;line-height:1.75">안녕하세요, ${esc(who)}.<br>무료 노출 점검을 신청해 주셔서 감사합니다. 검색봇이 읽는 홈페이지 원본과 네이버 검색 결과를 기준으로 <b>${esc(clinic)}</b>의 온라인 노출 상태를 점수로 정리했습니다.</td></tr>
  <tr><td style="padding:14px 32px 22px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f6f2;border-radius:14px"><tr>
    <td width="130" align="center" style="padding:22px 10px"><div style="font-size:46px;font-weight:800;line-height:1;color:${GC[res.grade]}">${res.total}</div><div style="font-size:12px;color:${BRAND.soft};margin-top:6px">종합 점수 / 100</div>
      <div style="display:inline-block;margin-top:8px;background:${GC[res.grade]};color:#fff;border-radius:999px;padding:3px 14px;font-size:13px;font-weight:700">${res.grade} 등급</div></td>
    <td style="padding:20px 22px 20px 6px;font-size:14.5px;line-height:1.7">${summary}</td></tr></table></td></tr>
  <tr><td style="padding:0 32px 12px"><div style="font-size:16px;font-weight:700;color:${BRAND.dark}">지표별 점수</div></td></tr>
  ${main.map(indicatorBlock).join('')}
  ${rankRows(res.exposure, noSite)}
  ${subs.length ? `<tr><td style="padding:2px 32px 6px"><div style="font-size:14px;font-weight:700;color:${BRAND.dark}">참고: 입력하신 키워드</div><div style="font-size:12px;color:${BRAND.soft};margin-top:2px">종합 점수에는 반영되지 않는 참고 항목입니다.</div></td></tr>${subs.map(indicatorBlock).join('')}` : ''}
  <tr><td style="padding:6px 32px 22px"><div style="font-size:12px;color:${BRAND.soft};line-height:1.7">점수 기준: A 85점 이상 · B 70점 이상 · C 50점 이상 · D 50점 미만. 검색봇 접근성과 AI 검색 최적화는 엄격한 기준으로 채점합니다. 이 리포트는 검색 순위를 보장하는 값이 아니며, 분석 시점의 공개된 정보를 기준으로 합니다.</div></td></tr>
  <tr><td style="padding:0 32px"><div style="border-top:1px solid ${BRAND.line}"></div></td></tr>
  <tr><td style="padding:26px 32px 8px"><div style="font-size:12px;letter-spacing:.14em;color:${BRAND.teal};font-weight:700">ABOUT US</div>
    <div style="font-size:19px;font-weight:800;color:${BRAND.dark};margin-top:6px;line-height:1.45">만들고 끝나지 않고,<br>노출까지 책임지는 치과 마케팅</div>
    <div style="font-size:14.5px;line-height:1.8;margin-top:12px;color:#3b342e">모두의덴탈마케팅은 덴탈업계 경영관리 경력 15년차의 노하우로, 치과 홈페이지 제작부터 검색 노출 설정까지 담당합니다. 단순히 예쁜 홈페이지를 만드는 데서 끝내지 않고, 환자가 검색했을 때 우리 치과가 보이도록 정리하는 일까지 맡습니다.</div></td></tr>
  <tr><td style="padding:10px 32px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.7;color:#3b342e">
    ${[['치과 홈페이지 제작', '진료 항목별 페이지 구성, 검색봇·AI가 읽기 좋은 구조로 제작합니다. 제작 후 6개월간 문구·사진 수정은 무료입니다.'], ['검색 노출 세팅', '네이버·구글·AI 검색에서 읽히도록 제목·설명·구조화 정보를 정리하고, 원하는 키워드 노출을 세팅합니다.'], ['플레이스 정보 정비', '네이버 플레이스 등 노출 정보의 정확도를 점검하고 정리합니다.'], ['담당자 배정', '거래처마다 담당자를 정해 끝까지 관리합니다.']].map(([t, b]) => `<tr><td width="18" valign="top" style="padding:6px 0;color:${BRAND.teal};font-weight:800">●</td><td style="padding:6px 0"><b>${t}</b><br><span style="color:${BRAND.soft}">${b}</span></td></tr>`).join('')}
  </table></td></tr>
  <tr><td align="center" style="padding:22px 32px 28px"><a href="tel:16682845" style="display:inline-block;background:${BRAND.teal};color:#fff;text-decoration:none;padding:13px 24px;border-radius:10px;font-weight:700;font-size:15px;margin:4px">전화 상담 1668-2845</a>
    <a href="https://modoomarketing.co.kr/" style="display:inline-block;border:1px solid ${BRAND.dark};color:${BRAND.dark};text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:700;font-size:15px;margin:4px">홈페이지 보기</a>
    <div style="font-size:13px;color:${BRAND.soft};margin-top:10px">이 메일에 바로 회신하셔도 담당자에게 전달됩니다.</div></td></tr>
  <tr><td style="background:#faf8f5;padding:20px 32px;font-size:11.5px;line-height:1.8;color:${BRAND.soft}">
    모두의덴탈마케팅(경영닥터) · 대표 이상협 · 사업자등록번호 318-08-01226<br>서울특별시 금천구 가산디지털1로 2, 5층 514호 · 전화 1668-2845 · soju0104@naver.com<br>
    이 메일은 홈페이지(modoomarketing.co.kr)에서 무료 노출 점검과 리포트·서비스 안내 수신에 동의하여 신청하신 분께 발송되었습니다. 수신을 원치 않으시면 이 메일에 “수신거부”라고 회신해 주세요. 즉시 처리해 드립니다.</td></tr>
</table></td></tr></table></body></html>`;
  const text = `${clinic} 온라인 노출 점검 리포트 (${ds})\n종합 ${res.total}점 (${res.grade}등급)\n` + main.map(i => `- ${i.name}: ${i.score}점`).join('\n') + `\n\n문의: 1668-2845 / soju0104@naver.com\n수신을 원치 않으시면 "수신거부"라고 회신해 주세요.`;
  return { subject, html, text };
}
module.exports = { renderReportEmail };
