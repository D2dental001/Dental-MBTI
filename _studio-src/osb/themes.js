/* ===== 디투 홈페이지 템플릿 — 디자인 렌더러 =====
   c = 포트폴리오 내용(JSON), mode = 'edit' | 'export'
   텍스트는 data-k, 사진은 data-img 로 표시되어 편집기에서 클릭 수정됩니다. */

const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const fmt = s => esc(s).replace(/\n/g,'<br>');

function phSvg(label){
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${label==='AFTER'?'#eef3f6':'#e9e4de'}"/><stop offset="1" stop-color="${label==='AFTER'?'#d8e2e9':'#d6cec5'}"/></linearGradient></defs><rect width="900" height="600" fill="url(#g)"/><g fill="none" stroke="#9a948c" stroke-width="5" opacity=".55"><path d="M250 270c0-40 30-60 55-60s35 15 45 15 20-15 45-15 55 20 55 60c0 70-25 130-45 130s-20-60-55-60-35 60-55 60-45-60-45-130z"/><path d="M470 270c0-40 30-60 55-60s35 15 45 15 20-15 45-15 55 20 55 60c0 70-25 130-45 130s-20-60-55-60-35 60-55 60-45-60-45-130z"/></g><text x="${label==='AFTER'?675:225}" y="480" text-anchor="middle" font-family="sans-serif" font-size="24" fill="#7b746c">실제 ${label==='AFTER'?'치료 후':'치료 전'} 사진</text><text x="${label==='AFTER'?675:225}" y="515" text-anchor="middle" font-family="sans-serif" font-size="24" fill="#7b746c">으로 교체하세요</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const HP_ASSET_BASE = 'assets/hp-studio/';
function makeR(c, mode, files){
  const src = k => {
    const v = c[k] || '';
    let data;
    if (v.startsWith('asset:')) data = HP_ASSET_BASE + v.slice(6) + '.webp';
    else if (v.startsWith('ph:')) data = phSvg(v.slice(3));
    else data = v;
    if (mode !== 'export' || !data) return data || '';
    let ext = 'jpg';
    const m = /^data:image\/([a-z+]+)/.exec(data);
    if (m) ext = m[1].replace('svg+xml','svg').replace('jpeg','jpg');
    else { const e = /\.([a-z0-9]{3,4})(?:\?|#|$)/i.exec(data); if (e) ext = e[1].toLowerCase(); }
    const name = 'images/' + k + '.' + ext;
    files[name] = data.startsWith('data:') ? data : { url: data };
    return name;
  };
  return {
    t: (k, tag='x-t', cls='') => `<${tag}${cls?` class="${cls}"`:''} data-k="${k}">${fmt(c[k])}</${tag}>`,
    i: (k, cls='', alt='') => `<img${cls?` class="${cls}"`:''} data-img="${k}" src="${src(k)}" alt="${esc(alt||c.name)}" loading="lazy">`,
    src, v: k => esc(c[k])
  };
}

const ICON = {
  tooth:'<path d="M7 3c-2.5 0-4 2-4 5 0 4 1.5 13 3.5 13S8 15 12 15s3.5 6 5.5 6S21 12 21 8c0-3-1.5-5-4-5-2 0-3 1-5 1S9 3 7 3z"/>',
  implant:'<path d="M8 2h8v4H8zM9 6h6l-1 3h-4zM10 9h4M9.5 12h5M10 15h4M10.5 18h3M12 21v-3"/>',
  ortho:'<path d="M3 10h18M3 14h18"/><rect x="5" y="8" width="3" height="8" rx="1"/><rect x="10.5" y="8" width="3" height="8" rx="1"/><rect x="16" y="8" width="3" height="8" rx="1"/>',
  sparkle:'<path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/>',
  shield:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  child:'<circle cx="12" cy="6" r="3"/><path d="M6 21v-6a6 6 0 0 1 12 0v6M9 21v-4M15 21v-4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  phone:'<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  pin:'<path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  chat:'<path d="M4 4h16v12H8l-4 4z"/>',
  play:'<path d="M8 5v14l11-7z"/>',
  up:'<path d="M12 19V5M5 12l7-7 7 7"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  won:'<path d="M3 8l3 10 3-10 3 10 3-10 3 10 3-10M2 11h20"/>'
};
const ic = (n, cls='ic') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[n]||''}</svg>`;

function mapBox(c){
  const a = c.address || '';
  if (!a || /0000|00구/.test(a)) return `<div class="mapbox ph"><div>${ic('pin')}<b>지도 영역</b><small>실제 주소를 입력하면 지도가 표시됩니다</small></div></div>`;
  return `<div class="mapbox"><iframe src="https://maps.google.com/maps?q=${encodeURIComponent(a)}&z=16&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`;
}

/* 하단 저작권 문구 — 모든 테마 공통 (치과명 필수). copyright 칸을 채우면 그 문구를 그대로 사용 */
function copyHTML(R){
  const own = String(R.v('copyright')||'').trim(); if (own) return `<p class="cpy" style="margin:10px 0 0;font-size:12px;opacity:.75">${own}</p>`;
  const ko = String(R.v('name')||'').trim(), en = String(R.v('nameEn')||'').trim();
  const y = String(R.v('copyYear')||'').trim() || String(new Date().getFullYear());
  const nm = ko && en ? `${ko} (${en})` : (ko || en);
  return nm ? `<p class="cpy" style="margin:10px 0 0;font-size:12px;opacity:.75">COPYRIGHT © ${y} ${nm}. ALL RIGHTS RESERVED.</p>` : '';
}

function formHTML(c, R, opt={}){
  const msg = opt.msg !== false;
  return `<form class="cform" action="https://formsubmit.co/${esc(c.email)}" method="POST" data-mail="${esc(c.email)}"${c.formApi?` data-api="${esc(c.formApi)}"`:''}>
    <input type="hidden" name="_subject" value="[${esc(c.name)}] 홈페이지 상담 문의">
    <input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false">
    <input type="text" name="_honey" style="display:none">
    ${c.formChoice ? `<div class="fch" role="radiogroup" aria-label="신청 구분">${String(c.formChoice).split(',').map((x,i)=>`<label><input type="radio" name="신청구분" value="${esc(x.trim())}"${i?'':' checked'} required><span>${esc(x.trim())}</span></label>`).join('')}</div>` : ''}
    <input name="이름" placeholder="이름" required>
    <input name="연락처" placeholder="연락처 (010-0000-0000)" required>
    ${opt.select ? `<select name="상담분야"><option>상담분야 선택</option><option>임플란트</option><option>치아교정</option><option>라미네이트</option><option>치아미백</option><option>일반진료</option></select>`:''}
    ${msg ? `<textarea name="문의내용" placeholder="문의 내용을 남겨주세요" rows="3"></textarea>`:''}
    <label class="agree"><input type="checkbox" required> 개인정보 수집·이용에 동의합니다 <a href="#privacy" class="pv-open">[보기]</a></label>
    <button type="submit">${R.t('form_btn')}</button>
  </form>`;
}

function baBlock(R, b, a, cls='', lb=''){
  lb = String(lb||'').replace(/\s+/g,' ').trim(); const pre = lb ? lb + ' ' : '';
  return `<div class="ba ${cls}" style="--p:50%">${R.i(a,'ba-a',pre+'치료 후')}<div class="ba-b">${R.i(b,'',pre+'치료 전')}</div><span class="ba-l">BEFORE</span><span class="ba-r">AFTER</span><input type="range" min="0" max="100" value="50" aria-label="전후 비교"><i class="ba-h"></i><span class="ba-tip">좌우로 밀어서 전후 비교</span></div>`;
}

const COMMON_CSS = `
*{box-sizing:border-box;margin:0;padding:0}x-t{display:inline}section[id]:not(.fp){scroll-margin-top:72px}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{font-family:Pretendard,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;color:var(--ink);background:var(--bg);line-height:1.6;word-break:keep-all;overflow-x:hidden}
img{display:block;max-width:100%}a{color:inherit;text-decoration:none}button{font:inherit;cursor:pointer}
.wrap{width:min(1200px,100% - 40px);margin:0 auto}
.ic{width:1.2em;height:1.2em;flex:none}
.rv{opacity:0;transform:translateY(24px);transition:opacity .8s,transform .8s}.rv.in{opacity:1;transform:none}
.ba{position:relative;overflow:hidden;aspect-ratio:3/2;background:#ddd;user-select:none}
.ba img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ba-b{position:absolute;inset:0;clip-path:inset(0 calc(100% - var(--p)) 0 0)}
.ba input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;z-index:3}
.ba-h{position:absolute;top:0;bottom:0;left:var(--p);width:2px;background:#fff;z-index:2;pointer-events:none;box-shadow:0 0 8px rgba(0,0,0,.3)}
.ba-h:after{content:'';position:absolute;top:50%;left:50%;width:46px;height:46px;transform:translate(-50%,-50%);border-radius:50%;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 46 46' fill='none' stroke='%232e2622' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M18 16l-7 7 7 7M28 16l7 7-7 7'/%3E%3C/svg%3E") center/46px no-repeat;box-shadow:0 4px 16px rgba(0,0,0,.3)}.ba-h:before{content:'';position:absolute;top:50%;left:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;border:2px solid #fff;opacity:0;animation:bapulse 2.2s ease-out infinite}.ba.used .ba-h:before{animation:none}@keyframes bapulse{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.7);opacity:0}}.ba-tip{position:absolute;top:calc(50% + 34px);left:var(--p);transform:translateX(-50%);z-index:2;pointer-events:none;white-space:nowrap;font-size:12px;font-weight:600;letter-spacing:-.01em;color:#fff;background:rgba(20,16,14,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);padding:6px 12px;border-radius:20px;transition:opacity .4s}.ba.used .ba-tip{opacity:0}.ba input:focus-visible~.ba-h:after{outline:3px solid #fff;outline-offset:3px}@media (prefers-reduced-motion:reduce){.ba-h:before{animation:none}}
.ba-l,.ba-r{position:absolute;top:14px;z-index:2;font-size:12px;letter-spacing:.15em;color:#fff;background:rgba(0,0,0,.45);padding:4px 10px;pointer-events:none}.ba-l{left:14px}.ba-r{right:14px}
.mapbox{width:100%;aspect-ratio:16/10;background:#e9ecef;overflow:hidden}.mapbox iframe{width:100%;height:100%;border:0}
.mapbox.ill{aspect-ratio:auto!important;height:auto;position:relative;background:#f4eee5}.mapbox.ill img{display:block;width:100%;height:auto;object-fit:contain}.mapbox.ill .mapgo{position:absolute;right:12px;top:12px;background:rgba(46,38,34,.88);color:#f1e4cc;font-size:13px;font-weight:600;padding:8px 14px;border-radius:999px;text-decoration:none}.mapbox.ill .mapgo:hover{background:#2e2622}
.mapbox.ph{display:grid;place-items:center;text-align:center;color:#888}.mapbox.ph div{display:grid;gap:6px;justify-items:center}.mapbox.ph .ic{width:34px;height:34px}
.cform{display:grid;gap:10px}.cform input,.cform select,.cform textarea{width:100%;padding:13px 14px;border:1px solid var(--line);background:var(--field);color:inherit;font:inherit;border-radius:var(--r)}
.cform .agree{display:flex;gap:8px;align-items:center;font-size:13px;opacity:.85}.cform .agree input{width:auto}.cform .agree a{text-decoration:underline}
.cform button{padding:15px;border:0;background:var(--pc);color:#fff;font-weight:700;border-radius:var(--r)}
.pv{position:fixed;inset:0;background:rgba(0,0,0,.55);display:none;place-items:center;z-index:999;padding:20px}.pv.on{display:grid}
.pv>div{background:#fff;color:#222;max-width:560px;width:100%;max-height:80vh;overflow:auto;padding:28px;border-radius:12px;font-size:14px}.pv h4{margin-bottom:10px}.pv button{margin-top:16px;padding:10px 20px;border:0;background:#222;color:#fff;border-radius:6px}
.slides{position:relative}.slide{position:absolute;inset:0;opacity:0;transition:opacity 1s;pointer-events:none}.slide.on{opacity:1;pointer-events:auto;z-index:1}
.dots{display:flex;gap:8px}.dots button{width:9px;height:9px;border-radius:9px;border:0;background:currentColor;opacity:.35;padding:0;transition:.3s}.dots button.on{opacity:1;width:26px}
.nav-tg{display:none;background:none;border:0;color:inherit;font-size:26px;line-height:1}
@media(max-width:900px){.nav-tg{display:block}.hd nav{display:none!important}body.nav-open .hd nav{display:flex!important;position:fixed;top:64px;left:0;right:0;flex-direction:column;background:var(--bg);color:var(--ink);padding:20px;gap:16px;box-shadow:0 10px 30px rgba(0,0,0,.15);z-index:99}}
`;

const COMMON_JS = `
(function(){var E=window.__EDIT;
document.querySelectorAll('.ba').forEach(function(b){var r=b.querySelector('input');if(E){r.style.pointerEvents='none';return}r.addEventListener('input',function(){b.style.setProperty('--p',r.value+'%')})});
document.querySelectorAll('[data-slides]').forEach(function(w){var s=w.querySelectorAll('.slide'),d=w.querySelector('.dots'),i=0,t;if(!s.length)return;
 function go(n){s[i].classList.remove('on');d&&d.children[i]&&d.children[i].classList.remove('on');i=(n+s.length)%s.length;s[i].classList.add('on');d&&d.children[i]&&d.children[i].classList.add('on')}
 if(d){s.forEach(function(_,n){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',(n+1)+'번 슬라이드');b.onclick=function(){go(n);rs()};d.appendChild(b)});d.children[0].classList.add('on')}
 s[0].classList.add('on');var p=w.querySelector('.prev'),nx=w.querySelector('.next');p&&(p.onclick=function(){go(i-1);rs()});nx&&(nx.onclick=function(){go(i+1);rs()});
 function rs(){clearInterval(t);if(!E)t=setInterval(function(){go(i+1)},+w.dataset.slides||5000)}rs()});
var io='IntersectionObserver'in window&&!E?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12}):null;
document.querySelectorAll('.rv').forEach(function(el){io?io.observe(el):el.classList.add('in')});
(function(){var B=document.body,tg=document.querySelector('.nav-tg'),TOP=!E&&window.top===window;
function on(){return B.classList.contains('nav-open')}
function hs(){return TOP&&history.state&&history.state.hpnav}
function openNav(){B.classList.add('nav-open');if(TOP){try{history.pushState({hpnav:1},'')}catch(x){}}}
function closeNav(cb){if(!on()){cb&&cb();return}B.classList.remove('nav-open');if(hs()){var f=function(){removeEventListener('popstate',f);cb&&setTimeout(cb,30)};addEventListener('popstate',f);history.back()}else{cb&&cb()}}
tg&&tg.addEventListener('click',function(){on()?closeNav():openNav()});
addEventListener('popstate',function(){if(on())B.classList.remove('nav-open')});
document.querySelectorAll('.hd nav a, .hd a.logo').forEach(function(a){a.addEventListener('click',function(e){if(!on())return;var h=a.getAttribute('href')||'';if(a.target==='_blank'||/^(tel|mailto|sms):/i.test(h))return;
 if(h.charAt(0)==='#'){if(h.indexOf('#pg=')===0){B.classList.remove('nav-open');return}e.preventDefault();closeNav(function(){if(h==='#'||h==='#top'){scrollTo({top:0,behavior:'smooth'});return}var t=null;try{t=document.querySelector(h)}catch(x){}t&&t.scrollIntoView({behavior:'smooth',block:'start'})});return}
 if(hs()){e.preventDefault();B.classList.remove('nav-open');location.replace(a.href)}else{B.classList.remove('nav-open')}})});
})();
var pv=document.querySelector('.pv');document.querySelectorAll('.pv-open').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();pv&&pv.classList.add('on')})});
pv&&pv.querySelector('button').addEventListener('click',function(){pv.classList.remove('on')});
document.querySelectorAll('.cform').forEach(function(f){f.addEventListener('submit',function(e){if(E){e.preventDefault();return}if(f.dataset.api){e.preventDefault();var o={};new FormData(f).forEach(function(v,k){if(k.charAt(0)!=='_'&&String(v).trim()&&!/선택$/.test(v))o[k]=String(v)});var hp=f.querySelector('[name=_honey]');var b=f.querySelector('button[type=submit],button:not([type])');if(b){b.disabled=true;b.dataset.t=b.textContent;b.textContent='보내는 중…'}fetch(f.dataset.api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:o,_honey:hp?hp.value:''})}).then(function(r){if(!r.ok)throw 0;alert('신청이 접수되었습니다. 담당자가 빠르게 연락드리겠습니다.');f.reset()}).catch(function(){alert('전송에 실패했습니다. 잠시 후 다시 시도하시거나 전화로 문의해 주세요.')}).then(function(){if(b){b.disabled=false;b.textContent=b.dataset.t}});return}if(!f.dataset.mail){e.preventDefault();alert('문의 수신 이메일이 아직 설정되지 않았습니다.')}})});
var hd=document.querySelector('.hd');if(hd){var fn=function(){hd.classList.toggle('scrolled',(window.scrollY||document.documentElement.scrollTop)>40)};addEventListener('scroll',fn,{passive:true});fn()}
document.querySelectorAll('.totop').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();scrollTo({top:0,behavior:'smooth'})})});
document.querySelectorAll('[data-modal]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();var m=document.getElementById(b.dataset.modal);m&&m.classList.add('on')})});
document.querySelectorAll('.modal .x').forEach(function(x){x.addEventListener('click',function(){x.closest('.modal').classList.remove('on')})});
})();`;

function privacyHTML(c){
  return `<div class="pv" id="privacy"><div><h4>개인정보 수집·이용 안내</h4>
  <p>${esc(c.name)}은(는) 상담 신청을 위해 아래와 같이 개인정보를 수집·이용합니다.</p><br>
  <p>· 수집 항목: 이름, 연락처, 문의내용<br>· 수집 목적: 진료 상담 및 예약 안내<br>· 보유 기간: 상담 완료 후 1년 (관계 법령에 따라 보존이 필요한 경우 해당 기간)</p><br>
  <p>개인정보 수집·이용에 동의하지 않을 권리가 있으며, 동의하지 않으실 경우 온라인 상담 신청이 제한됩니다.</p>${c.baLock ? `<br><p><b>홈페이지 회원 (치료 전후 사진 열람)</b><br>· 카카오톡 채널 친구 추가로 회원 확인을 하며, 홈페이지는 이름·연락처 등 별도의 개인정보를 수집하지 않습니다.<br>· 회원 확인 여부는 이용자의 기기(브라우저)에만 저장되며, 채널 친구 정보는 카카오톡 채널에서 관리됩니다.</p>` : ''}
  <button type="button">닫기</button></div></div>`;
}

function pageShell(c, mode, theme, files){
  const R = makeR(c, mode, files);
  const th = THEMES[theme];
  const body = th.body(c, R);
  const ogImg = R.src(th.ogKey || 'img_hero');
  return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(c.name)} | ${esc(c.metaTitle||'')}</title>
<meta name="description" content="${esc(c.metaDesc)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(c.name)}">
<meta property="og:description" content="${esc(c.metaDesc)}"><meta property="og:image" content="${ogImg}">
<meta name="theme-color" content="${esc(c.color)}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
${th.fonts||''}
<style>:root{--pc:${esc(c.color)};--pc2:${esc(c.color2||c.color)}}${COMMON_CSS}${th.css}</style>
</head><body class="t-${theme}">
${body}
${privacyHTML(c)}
<script>${COMMON_JS}${th.js||''}</script>
</body></html>`;
}

/* ---------------------------------------------------------------
   1. GRAND — 대형병원형 (참고: 미니쉬치과병원 스타일)
---------------------------------------------------------------- */
const T_GRAND = {
  label:'대형병원형', ref:'미니쉬치과병원 스타일', ogKey:'img_hero',
  css:`
:root{--ink:#1b1b1d;--bg:#fff;--line:#d9d9d9;--field:#fff;--r:2px}
.hd{position:fixed;top:0;left:0;right:0;z-index:50;color:#fff;transition:.35s}
.hd.scrolled{background:#fff;color:#111;box-shadow:0 1px 0 #eee}
.hd .wrap{display:flex;align-items:center;justify-content:space-between;height:76px}
.logo{font-weight:800;font-size:22px;letter-spacing:-.02em}.logo small{display:block;font-size:10px;letter-spacing:.3em;font-weight:500;opacity:.7}
.hd nav{display:flex;gap:38px;font-size:15px;font-weight:500}.hd nav a:hover{color:var(--pc)}
.hd .cta{border:1px solid currentColor;padding:9px 20px;font-size:14px}
.hero{position:relative;height:100vh;min-height:620px;color:#fff;overflow:hidden}
.hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.04);animation:zoom 14s ease-out forwards}
@keyframes zoom{to{transform:scale(1)}}
.hero:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.62),rgba(0,0,0,.15) 70%)}
.hero .in{position:relative;z-index:2;height:100%;display:flex;flex-direction:column;justify-content:center}
.hero .k{font-size:14px;letter-spacing:.4em;color:var(--pc);font-weight:600;margin-bottom:22px}
.hero h1{font-size:clamp(40px,6vw,78px);line-height:1.15;font-weight:800;letter-spacing:-.03em}
.hero p{margin-top:24px;font-size:18px;opacity:.88;max-width:520px}
.notice{position:absolute;z-index:3;bottom:0;right:0;display:flex}
.notice a{display:block;width:250px;padding:26px 28px;background:rgba(255,255,255,.94);color:#222;border-left:1px solid #eee}
.notice a b{display:block;font-size:12px;letter-spacing:.2em;color:var(--pc);margin-bottom:6px}
.sec{padding:130px 0}.tit{text-align:center;margin-bottom:60px}.tit small{display:block;letter-spacing:.35em;color:var(--pc);font-size:13px;font-weight:700;margin-bottom:14px}
.tit h2{font-size:clamp(28px,3.4vw,44px);letter-spacing:-.03em;line-height:1.3}.tit p{margin-top:14px;color:#777}
.ba-sec{background:#f6f6f4}
.ba-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.ba-card .cap{padding:18px 4px 0}.ba-card .cap b{display:block;font-size:17px}.ba-card .cap span{color:#888;font-size:14px}
.ba-note{text-align:center;color:#999;font-size:13px;margin-top:36px}
.why .row{display:grid;grid-template-columns:1.15fr 1fr;align-items:center;gap:80px;margin-bottom:110px}
.why .row:nth-child(even){grid-template-columns:1fr 1.15fr}.why .row:nth-child(even) .ph{order:2}
.why .ph img{width:100%;aspect-ratio:4/3;object-fit:cover}
.why .tx .tag{display:inline-block;border:1px solid var(--pc);color:var(--pc);padding:4px 14px;font-size:13px;font-weight:700;margin-bottom:22px}
.why .tx h3{font-size:clamp(24px,2.6vw,34px);line-height:1.35;letter-spacing:-.02em;margin-bottom:18px}.why .tx p{color:#666;font-size:16px}
.rev{background:#111;color:#fff}.rev .tit p{color:#aaa}
.rev-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.rev-card{border:1px solid #333;padding:40px 34px}.rev-card .st{color:var(--pc);letter-spacing:4px;margin-bottom:18px}.rev-card p{font-size:16px;color:#ddd;min-height:110px}.rev-card span{display:block;margin-top:24px;color:#888;font-size:14px}
.ct{display:grid;grid-template-columns:1fr 1fr}
.ct .a{background:var(--pc);color:#fff;padding:90px 8%}.ct .b{background:#f3f3f1;padding:90px 8%}
.ct h3{font-size:14px;letter-spacing:.35em;margin-bottom:30px;opacity:.8}
.ct .tel{font-size:clamp(34px,4vw,52px);font-weight:800;letter-spacing:-.02em;display:block;margin-bottom:28px}
.ct .hours{font-size:16px;line-height:2;opacity:.95}
.ct .btn{display:inline-block;margin-top:34px;background:#fff;color:#111;padding:15px 40px;font-weight:700}
.ct .addr{font-size:19px;font-weight:700;margin-bottom:8px}.ct .trf{color:#777;font-size:14px;margin-bottom:24px}
.ft{background:#0d0d0d;color:#888;padding:50px 0 110px;font-size:13px}.ft b{color:#fff;font-size:17px;display:block;margin-bottom:12px}
.mbar{display:none}
@media(max-width:900px){.hd .cta{display:none}.notice{display:none}.ba-grid,.rev-grid{grid-template-columns:1fr}.why .row,.why .row:nth-child(even){grid-template-columns:1fr;gap:28px;margin-bottom:70px}.why .row:nth-child(even) .ph{order:0}.ct{grid-template-columns:1fr}.sec{padding:80px 0}
.mbar{display:grid;grid-template-columns:repeat(4,1fr);position:fixed;bottom:0;left:0;right:0;z-index:60;background:#111;color:#fff;text-align:center;font-size:12px}.mbar a{padding:10px 0 12px;display:grid;justify-items:center;gap:3px}.mbar a:first-child{background:var(--pc)}}
`,
  body:(c,R)=>`
<header class="hd"><div class="wrap"><a href="#top" class="logo">${R.t('name')}<small>${R.t('nameEn')}</small></a>
<nav><a href="#ba">전후사진</a><a href="#why">병원소개</a><a href="#rev">치료후기</a><a href="#ct">오시는길</a></nav>
<a href="#ct" class="cta">${R.t('g_cta')}</a><button class="nav-tg" aria-label="메뉴">☰</button></div></header>
<section class="hero" id="top">${R.i('img_hero')}<div class="wrap in">
<div class="k">${R.t('g_kicker')}</div><h1>${R.t('g_h1')}</h1><p>${R.t('g_sub')}</p></div>
<div class="notice"><a href="#ct"><b>NOTICE</b>${R.t('g_n1')}</a><a href="#ct"><b>EVENT</b>${R.t('g_n2')}</a></div></section>
<section class="sec ba-sec" id="ba"><div class="wrap"><div class="tit rv"><small>BEFORE &amp; AFTER</small><h2>${R.t('g_ba_t')}</h2><p>${R.t('g_ba_s')}</p></div>
<div class="ba-grid">${[1,2,3].map(n=>`<div class="ba-card rv">${baBlock(R,'ba'+n+'_b','ba'+n+'_a')}<div class="cap"><b>${R.t('ba'+n+'_t')}</b><span>${R.t('ba'+n+'_d')}</span></div></div>`).join('')}</div></div></section>
<section class="sec why" id="why"><div class="wrap"><div class="tit rv"><small>WHY ${R.t('nameEn')}</small><h2>${R.t('g_why_t')}</h2></div>
${[1,2,3,4].map(n=>`<div class="row rv"><div class="ph">${R.i('img_w'+n)}</div><div class="tx"><span class="tag">${R.t('w'+n+'_tag')}</span><h3>${R.t('w'+n+'_t')}</h3><p>${R.t('w'+n+'_d')}</p></div></div>`).join('')}
</div></section>
<section class="sec rev" id="rev"><div class="wrap"><div class="tit rv"><small>REAL REVIEW</small><h2>${R.t('g_rev_t')}</h2><p>${R.t('g_rev_s')}</p></div>
<div class="rev-grid">${[1,2,3].map(n=>`<div class="rev-card rv"><div class="st">★★★★★</div><p>${R.t('r'+n)}</p><span>${R.t('r'+n+'_n')}</span></div>`).join('')}</div></div></section>
<section class="ct" id="ct"><div class="a"><h3>CONTACT</h3><a class="tel" href="tel:${R.v('phone')}">${R.t('phone')}</a><div class="hours">${R.t('hours')}</div><a href="#" class="btn" data-modal="mform">${R.t('g_cta')}</a></div>
<div class="b"><h3>LOCATION</h3><p class="addr">${R.t('address')}</p><p class="trf">${R.t('traffic')}</p>${mapBox(c)}</div></section>
<div class="modal" id="mform"><div><button class="x" type="button">×</button><h3>${R.t('g_cta')}</h3>${formHTML(c,R,{select:true})}</div></div>
<footer class="ft"><div class="wrap"><b>${R.t('name')}</b>${R.t('biz')}${copyHTML(R)}</div></footer>
<div class="mbar"><a href="tel:${R.v('phone')}">${ic('phone')}전화하기</a><a href="${R.v('kakao')||'#'}">${ic('chat')}카톡상담</a><a href="#ba">${ic('sparkle')}전후사진</a><a href="#" class="totop">${ic('up')}TOP</a></div>
<style>.modal{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:200;display:none;place-items:center;padding:20px}.modal.on{display:grid}.modal>div{background:#fff;padding:40px;max-width:460px;width:100%;position:relative}.modal h3{margin-bottom:20px;font-size:22px}.modal .x{position:absolute;top:10px;right:14px;background:none;border:0;font-size:28px}</style>`
};

/* ---------------------------------------------------------------
   2. PREMIUM — 프리미엄 심미형 (참고: 티유치과 스타일)
---------------------------------------------------------------- */
const T_PREMIUM = {
  label:'프리미엄 심미형', ref:'티유치과 스타일', ogKey:'img_hero',
  fonts:`<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Noto+Serif+KR:wght@300;500&display=swap" rel="stylesheet">`,
  css:`
:root{--ink:#2b2622;--bg:#f6f2ec;--line:#d8cfc3;--field:#fffdf9;--r:0}
.serif{font-family:'Cormorant Garamond','Noto Serif KR',serif}.krs{font-family:'Noto Serif KR',serif}
.hd{position:fixed;top:0;left:0;right:0;z-index:50;transition:.35s}.hd.scrolled{background:rgba(246,242,236,.94);backdrop-filter:blur(8px)}
.hd .wrap{display:flex;align-items:center;justify-content:space-between;height:80px}
.logo{font-family:'Cormorant Garamond',serif;font-size:26px;letter-spacing:.12em;font-weight:600}
.hd nav{display:flex;gap:36px;font-size:13px;letter-spacing:.12em;text-transform:uppercase}
.hero{min-height:100vh;display:grid;grid-template-columns:1fr 1fr;align-items:stretch}
.hero .l{display:flex;flex-direction:column;justify-content:center;padding:140px 6% 80px 8%}
.hero .en{font-family:'Cormorant Garamond',serif;font-size:clamp(52px,7.4vw,112px);line-height:.95;font-weight:500;letter-spacing:.01em}
.hero .q{margin-top:42px;font-family:'Noto Serif KR',serif;font-weight:300;font-size:17px;line-height:2;color:#5c544c;max-width:440px}
.hero .r{position:relative;overflow:hidden}.hero .r img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sec{padding:150px 0}
.phil{text-align:center}.phil h2{font-family:'Noto Serif KR',serif;font-weight:300;font-size:clamp(26px,3.2vw,42px);letter-spacing:-.02em;line-height:1.5}
.phil p{margin:30px auto 0;max-width:620px;color:#6b6259;line-height:2}
.lab{font-size:12px;letter-spacing:.35em;color:var(--pc);text-transform:uppercase;margin-bottom:22px;display:block}
.diff{border-top:1px solid var(--line)}.diff .head{display:flex;justify-content:space-between;align-items:end;margin-bottom:70px;gap:30px;flex-wrap:wrap}
.diff .head h2{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:clamp(44px,5vw,74px);line-height:1}
.cols3{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--ink)}
.cols3>div{padding:40px 36px 10px 0}.cols3>div+div{padding-left:36px;border-left:1px solid var(--line)}
.cols3 .no{font-family:'Cormorant Garamond',serif;font-size:20px;color:var(--pc)}.cols3 h3{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:500;margin:10px 0 16px;line-height:1.1}
.cols3 p{color:#6b6259;font-size:15px}
.sig{background:#221d19;color:#efe7dc;display:grid;grid-template-columns:1fr 1fr}
.sig .tx{padding:130px 10%;display:flex;flex-direction:column;justify-content:center}
.sig h2{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:clamp(46px,5.5vw,84px);letter-spacing:.06em;line-height:1}
.sig h3{font-family:'Noto Serif KR',serif;font-weight:300;font-size:22px;margin:26px 0 20px}.sig p{color:#b9ae9f;line-height:2}
.sig .btn{margin-top:40px;align-self:flex-start;border:1px solid #efe7dc;padding:14px 38px;font-size:13px;letter-spacing:.2em}
.sig .ph{position:relative;min-height:520px}.sig .ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.space .gal{display:grid;grid-template-columns:2fr 1fr 1fr;gap:16px;margin-top:60px}.space .gal img{width:100%;height:440px;object-fit:cover}
.space .gal figcaption{font-size:13px;color:#857a6e;margin-top:12px;letter-spacing:.05em}
.staff{background:#efe8df}.staff .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:34px;margin-top:60px}
.staff img{width:100%;aspect-ratio:3/4;object-fit:cover;filter:grayscale(.15)}
.staff .nm{font-family:'Noto Serif KR',serif;font-size:21px;margin-top:22px}.staff .po{color:var(--pc);font-size:13px;letter-spacing:.1em;margin:4px 0 12px}.staff .cr{font-size:14px;color:#6b6259;line-height:1.9}
.svc .grid{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--ink);margin-top:60px}
.svc .grid>div{padding:36px 28px 40px 0}.svc .grid>div+div{padding-left:28px;border-left:1px solid var(--line)}
.svc h3{font-family:'Noto Serif KR',serif;font-weight:500;font-size:21px;margin-bottom:16px}.svc p{font-size:14px;color:#6b6259;line-height:1.9}
.story .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;margin-top:60px}.story img{width:100%;aspect-ratio:4/3;object-fit:cover}
.story .ty{font-size:11px;letter-spacing:.25em;color:var(--pc);margin:20px 0 8px;display:block}.story h4{font-family:'Noto Serif KR',serif;font-weight:500;font-size:18px;line-height:1.6}
.loc{background:#221d19;color:#efe7dc}.loc .grid{display:grid;grid-template-columns:1fr 1.2fr;gap:70px;align-items:start}
.loc h2{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:54px;margin-bottom:30px}.loc .addr{font-size:18px;margin-bottom:6px}.loc .trf{color:#b9ae9f;font-size:14px;margin-bottom:30px}
.loc .hrs{border-top:1px solid #4a423a;padding-top:24px;line-height:2.1;color:#d8cdbf}.loc .tel{font-family:'Cormorant Garamond',serif;font-size:40px;display:block;margin-top:24px}
.ft{background:#1a1612;color:#857a6e;font-size:12px;padding:36px 0;letter-spacing:.03em}
.fab{position:fixed;right:24px;bottom:24px;z-index:60;background:var(--pc);color:#fff;border:0;width:74px;height:74px;border-radius:50%;font-size:13px;line-height:1.3;box-shadow:0 10px 30px rgba(0,0,0,.25)}
.modal{position:fixed;inset:0;background:rgba(30,25,20,.6);z-index:200;display:none;place-items:center;padding:20px}.modal.on{display:grid}
.modal>div{background:var(--bg);padding:46px;max-width:480px;width:100%;position:relative}.modal h3{font-family:'Noto Serif KR',serif;font-weight:500;margin-bottom:22px;font-size:22px}.modal .x{position:absolute;top:12px;right:16px;background:none;border:0;font-size:28px}
@media(max-width:900px){.hero,.sig,.loc .grid{grid-template-columns:1fr}.hero .r{min-height:360px}.hero .l{padding:120px 24px 60px}.cols3,.svc .grid,.staff .grid,.story .grid{grid-template-columns:1fr}.cols3>div+div,.svc .grid>div+div{padding-left:0;border-left:0;border-top:1px solid var(--line)}.space .gal{grid-template-columns:1fr}.space .gal img{height:260px}.sec{padding:90px 0}.sig .tx{padding:80px 24px}.sig .ph{min-height:320px}}
`,
  body:(c,R)=>`
<header class="hd"><div class="wrap"><a href="#top" class="logo">${R.t('nameEn')}</a>
<nav><a href="#about">About</a><a href="#sig">Signature</a><a href="#staff">Doctors</a><a href="#svc">Services</a><a href="#loc">Location</a></nav><button class="nav-tg" aria-label="메뉴">☰</button></div></header>
<section class="hero" id="top"><div class="l"><div class="en rv">${R.t('p_en')}</div><p class="q rv">${R.t('p_quote')}</p></div><div class="r">${R.i('img_hero')}</div></section>
<section class="sec phil" id="about"><div class="wrap rv"><span class="lab">Our Philosophy</span><h2>${R.t('p_phil_t')}</h2><p>${R.t('p_phil_d')}</p></div></section>
<section class="sec diff"><div class="wrap"><div class="head rv"><h2>What Makes<br>${R.t('name')} Different</h2></div>
<div class="cols3">${[1,2,3].map(n=>`<div class="rv"><span class="no">0${n}</span><h3>${R.t('p'+n+'_en')}</h3><p>${R.t('p'+n+'_d')}</p></div>`).join('')}</div></div></section>
<section class="sig" id="sig"><div class="tx rv"><span class="lab">Signature</span><h2>${R.t('sig_name')}</h2><h3>${R.t('sig_t')}</h3><p>${R.t('sig_d')}</p><a href="#" class="btn" data-modal="mform">VIEW MORE</a></div><div class="ph">${R.i('img_sig')}</div></section>
<section class="sec space"><div class="wrap"><span class="lab rv">Space</span><div class="phil" style="text-align:left"><h2 class="rv">${R.t('sp_t')}</h2></div>
<div class="gal">${[1,2,3].map(n=>`<figure class="rv">${R.i('img_sp'+n)}<figcaption>${R.t('sp'+n+'_c')}</figcaption></figure>`).join('')}</div></div></section>
<section class="sec staff" id="staff"><div class="wrap"><span class="lab rv">Medical Staff</span><div class="phil" style="text-align:left"><h2 class="rv">${R.t('st_t')}</h2></div>
<div class="grid">${[1,2,3].map(n=>`<div class="rv">${R.i('img_d'+n)}<div class="nm">${R.t('d'+n+'_n')}</div><div class="po">${R.t('d'+n+'_p')}</div><div class="cr">${R.t('d'+n+'_c')}</div></div>`).join('')}</div></div></section>
<section class="sec svc" id="svc"><div class="wrap"><span class="lab rv">Dental Services</span><div class="phil" style="text-align:left"><h2 class="rv">${R.t('sv_t')}</h2></div>
<div class="grid">${[1,2,3,4].map(n=>`<div class="rv"><h3>${R.t('s'+n+'_t')}</h3><p>${R.t('s'+n+'_d')}</p></div>`).join('')}</div></div></section>
<section class="sec story" style="padding-top:0"><div class="wrap"><span class="lab rv">Stories</span>
<div class="grid">${[1,2,3].map(n=>`<article class="rv">${R.i('img_st'+n)}<span class="ty">${R.t('st'+n+'_ty')}</span><h4>${R.t('st'+n+'_t')}</h4></article>`).join('')}</div></div></section>
<section class="sec loc" id="loc"><div class="wrap grid"><div class="rv"><h2>Location</h2><p class="addr">${R.t('address')}</p><p class="trf">${R.t('traffic')}</p><div class="hrs">${R.t('hours')}</div><a class="tel" href="tel:${R.v('phone')}">${R.t('phone')}</a></div><div class="rv">${mapBox(c)}</div></div></section>
<footer class="ft"><div class="wrap">${R.t('name')} · ${R.t('biz')}${copyHTML(R)}</div></footer>
<button class="fab" data-modal="mform" type="button">상담<br>신청</button>
<div class="modal" id="mform"><div><button class="x" type="button">×</button><h3>${R.t('p_form_t')}</h3>${formHTML(c,R,{select:true})}</div></div>`
};

/* ---------------------------------------------------------------
   3. D2 — 풀페이지 브랜드형 (참고: 디투덴탈 홈페이지)
---------------------------------------------------------------- */
const T_D2 = {
  label:'풀페이지 브랜드형', ref:'디투덴탈 홈페이지 스타일', ogKey:'img_s1',
  fonts:`<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&display=swap" rel="stylesheet">`,
  css:`
:root{--ink:#f3ece3;--bg:#2f2621;--line:#5a4c42;--field:#3a302a;--r:4px}
@media(min-width:1024px){html:not(.sub){scroll-snap-type:y mandatory}.fp{scroll-snap-align:start}}
.fp{min-height:100vh;position:relative;display:flex;align-items:center;overflow:hidden}
.hd{position:fixed;top:0;left:0;right:0;z-index:50;transition:.35s}.hd.scrolled{background:rgba(47,38,33,.92);backdrop-filter:blur(8px)}
.hd .wrap{display:flex;justify-content:space-between;align-items:center;height:78px}
.logo{display:flex;align-items:center;gap:12px}.logo .mk{font-family:'Cormorant Garamond',serif;font-size:30px;font-weight:600;color:var(--pc2);letter-spacing:.02em}.logo .nm{font-size:13px;letter-spacing:.2em;border-left:1px solid #776;padding-left:12px}
.hd nav{display:flex;gap:34px;font-size:14px}.hd nav a:hover{color:var(--pc2)}
.s1 .slides{position:absolute;inset:0}.s1 .slide img{width:100%;height:100%;object-fit:cover}
.s1:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(30,22,18,.55),rgba(30,22,18,.25) 40%,rgba(30,22,18,.75));z-index:1;pointer-events:none}
.s1 .tx{position:relative;z-index:2}.s1 .k{color:var(--pc2);letter-spacing:.4em;font-size:13px;margin-bottom:20px}
.s1 h1{font-size:clamp(38px,5.6vw,76px);line-height:1.18;letter-spacing:-.03em;font-weight:800}
.s1 p{margin-top:22px;font-size:18px;opacity:.85;max-width:560px}
.s1 .dots{position:absolute;z-index:3;bottom:50px;left:50%;transform:translateX(-50%);color:#fff}
.lab{font-family:'Cormorant Garamond',serif;font-size:20px;letter-spacing:.25em;color:var(--pc2);margin-bottom:14px;display:block}
.h2{font-size:clamp(28px,3.4vw,46px);line-height:1.3;letter-spacing:-.03em}
.s2{background:#f3ece3;color:#2f2621}.s2 .grid{display:grid;grid-template-columns:.85fr 1.15fr;gap:70px;align-items:center}
.s2 .desc{margin-top:22px;color:#6f6157;font-size:16px}
.roll{position:relative;height:520px}.roll .slide{display:grid;grid-template-rows:1fr auto;background:#fff;box-shadow:0 30px 60px rgba(47,38,33,.18)}
.roll .slide img{width:100%;height:100%;object-fit:cover;min-height:0}.roll .slide div{padding:26px 30px}.roll .slide b{font-size:19px;display:block;margin-bottom:6px}.roll .slide span{color:#7d6e63;font-size:14px}
.roll .dots{position:absolute;bottom:-40px;left:0;color:#2f2621}
.s3 .grid{display:grid;grid-template-columns:1.25fr .75fr;gap:70px;align-items:center}
.s3 .ba{aspect-ratio:16/10;border-radius:6px}.s3 .tabs{display:flex;gap:10px;margin-top:30px;flex-wrap:wrap}
.s3 .note{font-size:12px;opacity:.55;margin-top:20px}.s3 p.d{margin-top:20px;opacity:.75}
.s4{background:var(--pc);color:#fff}.s4 .nums{display:grid;grid-template-columns:repeat(4,1fr);margin-top:70px;border-top:1px solid rgba(255,255,255,.3)}
.s4 .nums>div{padding:46px 20px 0 0}.s4 .nums b{font-family:'Cormorant Garamond',serif;font-size:clamp(56px,6vw,92px);font-weight:600;line-height:1;display:block}
.s4 .nums span{font-size:15px;opacity:.85;display:block;margin-top:14px}
.s5 .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:56px}
.s5 .it{border:1px solid var(--line);padding:34px 30px;border-radius:6px;transition:.3s}.s5 .it:hover{background:#3a302a;border-color:var(--pc2)}
.s5 .it .ic{width:38px;height:38px;color:var(--pc2);margin-bottom:22px}.s5 .it b{font-size:19px;display:block;margin-bottom:8px}.s5 .it span{font-size:14px;opacity:.7}
.s6{background:#f3ece3;color:#2f2621;--field:#fff;--line:#d5c8bb}.s6 .grid{display:grid;grid-template-columns:1fr 1fr;gap:70px}
.s6 .info{display:grid;gap:22px;margin-top:34px}.s6 .info div{display:flex;gap:14px}.s6 .info .ic{color:var(--pc);width:22px;height:22px;margin-top:3px}
.s6 .tel{font-size:30px;font-weight:800}
.s6 .ft{margin-top:50px;font-size:12px;color:#8a7b70}
.side{position:fixed;right:28px;top:50%;transform:translateY(-50%);z-index:40;display:grid;gap:14px}
.side a{width:10px;height:10px;border-radius:50%;border:1px solid var(--pc2);display:block}.side a:hover{background:var(--pc2)}
@media(max-width:1023px){.s2 .grid,.s3 .grid,.s6 .grid{grid-template-columns:1fr;gap:40px}.fp{padding:110px 0}.s1{padding:0}.roll{height:380px}.s4 .nums{grid-template-columns:1fr 1fr}.s5 .grid{grid-template-columns:1fr}.side{display:none}}
`,
  body:(c,R)=>`
<header class="hd"><div class="wrap"><a href="#top" class="logo"><span class="mk">${R.t('d_mark')}</span><span class="nm">${R.t('name')}</span></a>
<nav><a href="#s2">철학</a><a href="#s3">전후사진</a><a href="#s5">진료과목</a><a href="#s6">상담·오시는길</a></nav><button class="nav-tg" aria-label="메뉴">☰</button></div></header>
<nav class="side"><a href="#top"></a><a href="#s2"></a><a href="#s3"></a><a href="#s4"></a><a href="#s5"></a><a href="#s6"></a></nav>
<section class="fp s1" id="top"><div class="slides" data-slides="5500">${[1,2,3].map(n=>`<div class="slide">${R.i('img_s'+n)}</div>`).join('')}<div class="dots"></div></div>
<div class="wrap tx"><div class="k">${R.t('d_kicker')}</div><h1>${R.t('d_h1')}</h1><p>${R.t('d_sub')}</p></div></section>
<section class="fp s2" id="s2"><div class="wrap grid"><div class="rv"><span class="lab">PHILOSOPHY</span><h2 class="h2">${R.t('d_ph_t')}</h2><p class="desc">${R.t('d_ph_d')}</p></div>
<div class="roll" data-slides="3800">${[1,2,3].map(n=>`<div class="slide">${R.i('img_r'+n)}<div><b>${R.t('r'+n+'_t')}</b><span>${R.t('r'+n+'_d')}</span></div></div>`).join('')}<div class="dots"></div></div></div></section>
<section class="fp s3" id="s3"><div class="wrap grid"><div class="rv">${baBlock(R,'ba1_b','ba1_a')}</div>
<div class="rv"><span class="lab">BEFORE &amp; AFTER</span><h2 class="h2">${R.t('d_ba_t')}</h2><p class="d">${R.t('d_ba_d')}</p></div></div></section>
<section class="fp s4" id="s4"><div class="wrap"><span class="lab" style="color:#fff;opacity:.8">STRENGTH IN NUMBERS</span><h2 class="h2 rv">${R.t('d_num_t')}</h2>
<div class="nums">${[1,2,3,4].map(n=>`<div class="rv"><b>${R.t('n'+n)}</b><span>${R.t('n'+n+'_l')}</span></div>`).join('')}</div></div></section>
<section class="fp s5" id="s5"><div class="wrap"><span class="lab">TREATMENT</span><h2 class="h2 rv">${R.t('d_sv_t')}</h2>
<div class="grid">${[['tooth',1],['implant',2],['ortho',3],['sparkle',4],['shield',5],['child',6]].map(([i,n])=>`<div class="it rv">${ic(i)}<b>${R.t('s'+n+'_t')}</b><span>${R.t('s'+n+'_d')}</span></div>`).join('')}</div></div></section>
<section class="fp s6" id="s6"><div class="wrap grid"><div class="rv"><span class="lab" style="color:var(--pc)">CONTACT</span><h2 class="h2">${R.t('d_ct_t')}</h2>
<div class="info"><div>${ic('phone')}<a class="tel" href="tel:${R.v('phone')}">${R.t('phone')}</a></div><div>${ic('pin')}<div>${R.t('address')}<br><small>${R.t('traffic')}</small></div></div><div>${ic('clock')}<div>${R.t('hours')}</div></div></div>
<p class="ft">${R.t('biz')}</p></div><div class="rv">${formHTML(c,R,{select:true})}<div style="margin-top:18px">${mapBox(c)}</div></div></div></section>`
};

/* ---------------------------------------------------------------
   4. NETWORK — 진료과 중심 네트워크형 (참고: 아이디치과 스타일)
---------------------------------------------------------------- */
const T_NETWORK = {
  label:'진료과 중심형', ref:'아이디치과 스타일', ogKey:'img_b1',
  css:`
:root{--ink:#1d2433;--bg:#fff;--line:#d7dce5;--field:#fff;--r:6px}
.util{background:#0f1b33;color:#cfd6e4;font-size:13px}.util .wrap{display:flex;justify-content:space-between;height:38px;align-items:center}.util a{margin-left:18px}.util b{color:#fff}
.hd{position:sticky;top:0;z-index:50;background:#fff;border-bottom:1px solid #e8ebf0}.hd .wrap{display:flex;align-items:center;justify-content:space-between;height:74px}
.logo{display:flex;align-items:center;gap:10px;font-weight:800;font-size:22px;color:var(--pc)}.logo i{width:34px;height:34px;border-radius:9px;background:var(--pc);color:#fff;display:grid;place-items:center;font-style:normal;font-size:16px}
.hd nav{display:flex;gap:32px;font-weight:600;font-size:15px}.hd nav a:hover{color:var(--pc)}
.hd .call{background:var(--pc);color:#fff;padding:10px 18px;border-radius:30px;font-weight:700;font-size:14px;display:flex;gap:6px;align-items:center}
.vis{position:relative;height:620px;background:#0f1b33}.vis .slide img{width:100%;height:100%;object-fit:cover}
.vis .slide:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(10,20,45,.78),rgba(10,20,45,.1) 65%)}
.vis .cap{position:absolute;z-index:2;inset:0;display:flex;align-items:center}.vis .cap .wrap{color:#fff}
.vis .k{display:inline-block;background:var(--pc);padding:5px 14px;border-radius:30px;font-size:13px;font-weight:700;margin-bottom:22px}
.vis h1,.vis h2{font-size:clamp(34px,4.6vw,60px);line-height:1.2;letter-spacing:-.03em;font-weight:800}.vis p{margin-top:18px;font-size:18px;opacity:.9}
.vis .ctl{position:absolute;z-index:3;bottom:34px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:16px;color:#fff}
.vis .prev,.vis .next{background:rgba(255,255,255,.18);border:0;color:#fff;width:36px;height:36px;border-radius:50%}
.clinic{margin-top:-70px;position:relative;z-index:5}.clinic .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.clinic a{background:#fff;border-radius:14px;box-shadow:0 18px 40px rgba(15,27,51,.12);overflow:hidden;display:grid;grid-template-columns:1fr 120px;align-items:stretch;min-height:140px}
.clinic a div{padding:26px 24px}.clinic small{color:var(--pc);font-weight:700;font-size:13px}.clinic b{display:block;font-size:20px;margin:6px 0 4px}.clinic span{font-size:13px;color:#7a8394}
.clinic img{width:100%;height:100%;object-fit:cover}
.sec{padding:110px 0}.tit{display:flex;justify-content:space-between;align-items:end;margin-bottom:40px;gap:20px;flex-wrap:wrap}.tit small{color:var(--pc);font-weight:800;font-size:14px;letter-spacing:.08em}
.tit h2{font-size:clamp(26px,3vw,38px);letter-spacing:-.03em;line-height:1.3}
.sig .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.sig a{position:relative;border-radius:14px;overflow:hidden;height:380px;color:#fff;display:block}
.sig a img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s}.sig a:hover img{transform:scale(1.06)}
.sig a:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,rgba(10,20,45,.85))}
.sig a div{position:absolute;z-index:2;left:24px;right:24px;bottom:26px}.sig small{opacity:.8;font-size:13px}.sig b{display:block;font-size:21px;margin:6px 0 14px;line-height:1.35}.sig em{font-style:normal;font-size:13px;border-bottom:1px solid #fff}
.doc{background:#f3f6fb}.doc .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.doc .card{background:#fff;border-radius:14px;overflow:hidden;display:grid;grid-template-columns:150px 1fr}.doc img{width:100%;height:100%;object-fit:cover}
.doc .card div{padding:24px}.doc .sp{color:var(--pc);font-size:13px;font-weight:700}.doc b{display:block;font-size:19px;margin:4px 0 10px}.doc p{font-size:13px;color:#667085;line-height:1.8}
.tv .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}.tv a{display:block}.tv .th{position:relative;border-radius:10px;overflow:hidden;aspect-ratio:16/9}
.tv .th img{width:100%;height:100%;object-fit:cover}.tv .th .ic{position:absolute;inset:0;margin:auto;width:52px;height:52px;padding:14px;background:rgba(255,0,0,.88);color:#fff;border-radius:50%;fill:#fff}
.tv p{margin-top:12px;font-weight:600;font-size:15px}
.qk{background:#0f1b33;color:#fff;--field:#16264a;--line:#2b3e66}.qk .grid{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:24px}
.qk .box{background:#16264a;border-radius:14px;padding:34px}.qk h3{font-size:20px;margin-bottom:18px;display:flex;gap:8px;align-items:center}
.qk .tel{font-size:32px;font-weight:800;display:block;color:#7fb2ff;margin-bottom:12px}.qk .hrs{line-height:2;color:#c9d3e6;font-size:15px}
.qk .addr{margin-bottom:6px}.qk .trf{color:#9aa8c2;font-size:13px;margin-bottom:16px}
.ft{background:#0a1326;color:#7d8aa3;font-size:13px;padding:40px 0}.ft b{color:#fff;display:block;margin-bottom:8px;font-size:16px}
.quick{position:fixed;right:18px;top:50%;transform:translateY(-50%);z-index:60;background:#fff;border-radius:14px;box-shadow:0 10px 30px rgba(15,27,51,.18);overflow:hidden;display:grid;width:84px}
.quick a{display:grid;justify-items:center;gap:4px;padding:13px 4px;font-size:12px;font-weight:600;border-bottom:1px solid #eef1f6}.quick a:first-child{background:var(--pc);color:#fff}.quick .ic{width:22px;height:22px}
@media(max-width:1000px){.util{display:none}.hd .call{display:none}.clinic .grid,.sig .grid,.doc .grid,.qk .grid{grid-template-columns:1fr}.tv .grid{grid-template-columns:1fr 1fr}.vis{height:520px}.quick{top:auto;bottom:0;right:0;left:0;transform:none;border-radius:0;grid-template-columns:repeat(5,1fr);width:auto}.quick a{border-bottom:0}.ft{padding-bottom:100px}.sig a{height:300px}.sec{padding:80px 0}}
`,
  body:(c,R)=>`
<div class="util"><div class="wrap"><span>${R.t('n_util')}</span><div><a href="#qk">빠른예약</a><a href="${R.v('kakao')||'#'}">카톡상담</a><a href="#qk">비용상담</a><b style="margin-left:18px">${R.t('phone')}</b></div></div></div>
<header class="hd"><div class="wrap"><a href="#top" class="logo"><i>D2</i>${R.t('name')}</a>
<nav><a href="#clinic">집중클리닉</a><a href="#sig">시그니처</a><a href="#doc">의료진</a><a href="#tv">${R.t('n_tv_menu')}</a><a href="#qk">상담·예약</a></nav>
<a class="call" href="tel:${R.v('phone')}">${ic('phone')}${R.t('phone')}</a><button class="nav-tg" aria-label="메뉴">☰</button></div></header>
<section class="vis slides" id="top" data-slides="5000">${[1,2].map(n=>`<div class="slide">${R.i('img_b'+n)}<div class="cap"><div class="wrap"><span class="k">${R.t('b'+n+'_k')}</span>${n===1?'<h1>':'<h2>'}${R.t('b'+n+'_t')}${n===1?'</h1>':'</h2>'}<p>${R.t('b'+n+'_s')}</p></div></div></div>`).join('')}
<div class="ctl"><button class="prev" type="button" aria-label="이전">‹</button><div class="dots"></div><button class="next" type="button" aria-label="다음">›</button></div></section>
<section class="clinic" id="clinic"><div class="wrap grid">${[1,2,3].map(n=>`<a href="#qk" class="rv"><div><small>${R.t('c'+n+'_k')}</small><b>${R.t('c'+n+'_t')}</b><span>${R.t('c'+n+'_s')}</span></div>${R.i('img_c'+n)}</a>`).join('')}</div></section>
<section class="sec sig" id="sig"><div class="wrap"><div class="tit rv"><div><small>SIGNATURE</small><h2>${R.t('n_sig_t')}</h2></div></div>
<div class="grid">${[1,2,3,4].map(n=>`<a href="#qk" class="rv">${R.i('img_g'+n)}<div><small>${R.t('g'+n+'_k')}</small><b>${R.t('g'+n+'_t')}</b><em>자세히 보기 →</em></div></a>`).join('')}</div></div></section>
<section class="sec doc" id="doc"><div class="wrap"><div class="tit rv"><div><small>DOCTORS</small><h2>${R.t('n_doc_t')}</h2></div></div>
<div class="grid">${[1,2,3].map(n=>`<div class="card rv">${R.i('img_d'+n)}<div><span class="sp">${R.t('d'+n+'_p')}</span><b>${R.t('d'+n+'_n')}</b><p>${R.t('d'+n+'_c')}</p></div></div>`).join('')}</div></div></section>
<section class="sec tv" id="tv"><div class="wrap"><div class="tit rv"><div><small>${R.t('n_tv_k')}</small><h2>${R.t('n_tv_t')}</h2></div><a href="${R.v('youtube')||'#'}" style="color:var(--pc);font-weight:700">채널 바로가기 →</a></div>
<div class="grid">${[1,2,3,4].map(n=>`<a href="${R.v('youtube')||'#'}" class="rv"><div class="th">${R.i('img_v'+n)}${ic('play')}</div><p>${R.t('v'+n+'_t')}</p></a>`).join('')}</div></div></section>
<section class="sec qk" id="qk"><div class="wrap grid"><div class="box rv"><h3>${ic('cal')}${R.t('n_form_t')}</h3>${formHTML(c,R,{select:true,msg:false})}</div>
<div class="box rv"><h3>${ic('clock')}진료시간</h3><a class="tel" href="tel:${R.v('phone')}">${R.t('phone')}</a><div class="hrs">${R.t('hours')}</div></div>
<div class="box rv"><h3>${ic('pin')}오시는 길</h3><p class="addr">${R.t('address')}</p><p class="trf">${R.t('traffic')}</p>${mapBox(c)}</div></div></section>
<footer class="ft"><div class="wrap"><b>${R.t('name')}</b>${R.t('biz')}${copyHTML(R)}</div></footer>
<div class="quick"><a href="#qk">${ic('cal')}빠른예약</a><a href="${R.v('kakao')||'#'}">${ic('chat')}카톡상담</a><a href="#qk">${ic('won')}비용상담</a><a href="#qk">${ic('pin')}오시는길</a><a href="#" class="totop">${ic('up')}TOP</a></div>`
};

/* ---------------------------------------------------------------
   5. LOCAL — 동네 친근형 (참고: 강북다인치과 스타일)
---------------------------------------------------------------- */
const T_LOCAL = {
  label:'동네 친근형', ref:'강북다인치과 스타일', ogKey:'img_h1',
  css:`
:root{--ink:#26332f;--bg:#fff;--line:#cfe3df;--field:#fff;--r:10px}
.hd{position:sticky;top:0;z-index:50;background:#fff;box-shadow:0 2px 12px rgba(0,0,0,.05)}.hd .wrap{display:flex;align-items:center;justify-content:space-between;height:72px}
.logo{font-size:23px;font-weight:800;color:var(--pc);display:flex;align-items:center;gap:8px}.logo .ic{width:28px;height:28px}
.hd nav{display:flex;gap:30px;font-weight:600}.hd nav a:hover{color:var(--pc)}
.hd .tel{background:#fff4e5;color:#c76b00;padding:9px 16px;border-radius:30px;font-weight:800;display:flex;gap:6px;align-items:center}
.vis{position:relative;height:clamp(460px,72vh,680px)}.vis .slide img{width:100%;height:100%;object-fit:cover}
.vis .slide:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(255,255,255,.92) 0%,rgba(255,255,255,.65) 38%,rgba(255,255,255,0) 66%)}
.vis .cap{position:absolute;inset:0;z-index:2;display:flex;align-items:center}
.vis .k{color:var(--pc);font-weight:800;margin-bottom:14px;font-size:18px}.vis h1,.vis h2{font-size:clamp(30px,4.2vw,54px);line-height:1.3;letter-spacing:-.03em}
.vis p{margin-top:16px;font-size:18px;color:#4d5b57}.vis .dots{position:absolute;z-index:3;bottom:28px;left:50%;transform:translateX(-50%);color:var(--pc)}
.easy{background:var(--pc);color:#fff;--field:#fff;--line:transparent}.easy .wrap{display:grid;grid-template-columns:240px 1fr;gap:30px;align-items:center;padding:34px 0}
.easy h3{font-size:24px}.easy small{display:block;opacity:.85;font-weight:400;font-size:14px;margin-top:4px}
.easy .cform{grid-template-columns:1fr 1fr 2fr auto;align-items:center;color:#222}.easy .cform .agree{grid-column:1/-1;color:#fff;order:9}.easy .cform button{background:#1f2b28;padding:13px 26px}
.sec{padding:100px 0}.tit{text-align:center;margin-bottom:50px}.tit small{color:var(--pc);font-weight:800;letter-spacing:.1em}.tit h2{font-size:clamp(26px,3vw,36px);letter-spacing:-.03em;margin-top:6px}
.svc .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.svc .it{background:#f3faf8;border-radius:20px;padding:36px 30px;display:flex;gap:20px;align-items:flex-start;transition:.3s}.svc .it:hover{transform:translateY(-4px);box-shadow:0 14px 30px rgba(43,179,163,.15)}
.svc .it .ic{width:54px;height:54px;padding:13px;background:#fff;border-radius:16px;color:var(--pc)}.svc b{font-size:19px;display:block;margin-bottom:6px}.svc span{font-size:14px;color:#62706c}
.doc{background:#f7faf9}.doc .grid{display:grid;grid-template-columns:380px 1fr;gap:60px;align-items:center}
.doc img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:24px}.doc .k{color:var(--pc);font-weight:800}.doc h3{font-size:34px;margin:6px 0 20px;letter-spacing:-.02em}
.doc .msg{font-size:18px;line-height:1.9;color:#3f4c48;padding:24px 0;border-top:2px solid var(--pc);border-bottom:1px solid var(--line);margin-bottom:22px}.doc .cr{line-height:2;color:#62706c}
.gal .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.gal img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:16px}
.info{background:#f3faf8}.info .grid{display:grid;grid-template-columns:1fr 1fr;gap:30px}
.info .box{background:#fff;border-radius:20px;padding:40px}.info h3{display:flex;gap:10px;align-items:center;font-size:22px;margin-bottom:20px;color:var(--pc)}.info h3 .ic{width:26px;height:26px}
.info .hrs{font-size:17px;line-height:2.2}.info .tel{display:block;font-size:30px;font-weight:800;margin-top:16px;color:#c76b00}
.info .addr{font-size:17px;font-weight:700}.info .trf{color:#62706c;margin:6px 0 18px}.info .mapbox{border-radius:14px}
.ft{background:#1f2b28;color:#9fb0ab;font-size:13px;padding:40px 0}.ft b{color:#fff;font-size:17px;display:block;margin-bottom:8px}
@media(max-width:900px){.hd .tel span{display:none}.easy .wrap,.doc .grid,.info .grid{grid-template-columns:1fr}.easy .cform{grid-template-columns:1fr}.svc .grid{grid-template-columns:1fr}.gal .grid{grid-template-columns:1fr 1fr}.vis .slide:after{background:rgba(255,255,255,.72)}.sec{padding:70px 0}}
`,
  body:(c,R)=>`
<header class="hd"><div class="wrap"><a href="#top" class="logo">${ic('tooth')}${R.t('name')}</a>
<nav><a href="#svc">진료과목</a><a href="#doc">의료진</a><a href="#gal">둘러보기</a><a href="#info">진료시간·오시는길</a></nav>
<a class="tel" href="tel:${R.v('phone')}">${ic('phone')}<span>${R.t('phone')}</span></a><button class="nav-tg" aria-label="메뉴">☰</button></div></header>
<section class="vis slides" id="top" data-slides="5000">${[1,2,3].map(n=>`<div class="slide">${R.i('img_h'+n)}<div class="cap"><div class="wrap"><div class="k">${R.t('name')}</div>${n===1?'<h1>':'<h2>'}${R.t('h'+n+'_t')}${n===1?'</h1>':'</h2>'}<p>${R.t('h'+n+'_s')}</p></div></div></div>`).join('')}<div class="dots"></div></section>
<section class="easy"><div class="wrap"><h3>${R.t('l_easy_t')}<small>${R.t('l_easy_s')}</small></h3>${formHTML(c,R,{msg:true})}</div></section>
<section class="sec svc" id="svc"><div class="wrap"><div class="tit rv"><small>TREATMENT</small><h2>${R.t('l_sv_t')}</h2></div>
<div class="grid">${[['implant',1],['ortho',2],['sparkle',3],['tooth',4],['shield',5],['child',6]].map(([i,n])=>`<div class="it rv">${ic(i)}<div><b>${R.t('s'+n+'_t')}</b><span>${R.t('s'+n+'_d')}</span></div></div>`).join('')}</div></div></section>
<section class="sec doc" id="doc"><div class="wrap grid"><div class="rv">${R.i('img_doc')}</div><div class="rv"><span class="k">${R.t('l_doc_k')}</span><h3>${R.t('l_doc_n')}</h3><p class="msg">${R.t('l_doc_msg')}</p><p class="cr">${R.t('l_doc_cr')}</p></div></div></section>
<section class="sec gal" id="gal"><div class="wrap"><div class="tit rv"><small>CLINIC TOUR</small><h2>${R.t('l_gal_t')}</h2></div>
<div class="grid">${[1,2,3,4].map(n=>`<div class="rv">${R.i('img_t'+n)}</div>`).join('')}</div></div></section>
<section class="sec info" id="info"><div class="wrap grid"><div class="box rv"><h3>${ic('clock')}진료시간 안내</h3><div class="hrs">${R.t('hours')}</div><a class="tel" href="tel:${R.v('phone')}">${R.t('phone')}</a></div>
<div class="box rv"><h3>${ic('pin')}찾아오시는 길</h3><p class="addr">${R.t('address')}</p><p class="trf">${R.t('traffic')}</p>${mapBox(c)}</div></div></section>
<footer class="ft"><div class="wrap"><b>${R.t('name')}</b>${R.t('biz')}${copyHTML(R)}</div></footer>`
};

const THEMES = { grand:T_GRAND, premium:T_PREMIUM, d2:T_D2, network:T_NETWORK, local:T_LOCAL };

/* ---------------- 기본 샘플 내용 ---------------- */
function baseContent(){
  return {
    name:'디투치과', nameEn:'D2 DENTAL CLINIC', color:'#b08d57', color2:'#d9b98a',
    phone:'00-0000-0000', address:'서울시 00구 0000로 0000', traffic:'00역 0번 출구 도보 0분 · 건물 내 주차 가능',
    hours:'평일  09:30 ~ 18:30\n야간(월·금)  09:30 ~ 21:00\n토요일  09:30 ~ 14:00\n점심시간  13:00 ~ 14:00 · 일요일/공휴일 휴진',
    email:'', kakao:'', youtube:'', metaTitle:'임플란트 · 치아교정 · 라미네이트',
    metaDesc:'디투치과 — 정밀한 진단과 꼼꼼한 사후관리로 건강한 미소를 지켜드립니다.',
    biz:'상호 디투치과 · 대표자 000 · 사업자등록번호 000-00-00000 · 주소 서울시 00구 0000로 0000 · 대표전화 00-0000-0000',
    form_btn:'상담 신청하기',
    ba1_b:'asset:baBefore', ba1_a:'asset:baAfter', ba2_b:'asset:baBefore', ba2_a:'asset:baAfter', ba3_b:'asset:baBefore', ba3_a:'asset:baAfter'
  };
}
const DEFAULTS = {
  grand:()=>({...baseContent(), color:'#b08d57',
    img_hero:'asset:lobby', g_kicker:'MAKE YOUR SMILE', g_h1:'치아를 지키다,\n디투하다', g_sub:'정밀한 진단과 보존 중심의 치료로\n건강하게 아름다워지는 미소를 완성합니다.',
    g_n1:'11월 진료일정 안내', g_n2:'첫 방문 정밀검진 이벤트', g_cta:'상담 예약',
    g_ba_t:'증상별 치료 사례', g_ba_s:'디투치과에서 미소를 되찾은 실제 사례를 확인하세요',
    ba1_t:'변색치 · 치간 벌어짐 개선', ba1_d:'지르코니아 라미네이트 · 상악 10치', ba2_t:'스마일라인 재설계', ba2_d:'상악 10치 · 하악 8치 심미 보철', ba3_t:'오래된 보철 재치료', ba3_d:'최소 삭제 · 자연스러운 투명도',
    g_why_t:'많은 분들이 디투치과를\n선택하는 이유',
    img_w1:'asset:lounge', w1_tag:'규모', w1_t:'편안한 대기 공간과\n체계적인 진료 동선', w1_d:'넓고 쾌적한 공간에서 대기부터 진료, 상담까지 한 번에 이어지도록 설계했습니다.',
    img_w2:'asset:team', w2_tag:'신뢰', w2_t:'분야별 의료진의\n협진 시스템', w2_d:'보철·교정·구강외과 의료진이 함께 진단하고 치료 계획을 세웁니다.',
    img_w3:'asset:xray', w3_tag:'정밀', w3_t:'디지털 3D 진단으로\n오차 없는 치료 계획', w3_d:'3D CT와 디지털 스캔으로 눈에 보이지 않는 부분까지 정확하게 확인합니다.',
    img_w4:'asset:implant', w4_tag:'안전', w4_t:'철저한 멸균 소독\n1인 1기구 원칙', w4_d:'모든 기구는 환자별로 멸균 포장하여 사용하며 감염 관리 기준을 지킵니다.',
    g_rev_t:'예쁜 미소를 찾은 분들의 이야기', g_rev_s:'실제 내원 환자분들이 남겨주신 후기입니다',
    r1:'상담 때 치료 과정을 사진으로 하나하나 설명해 주셔서 믿음이 갔어요. 결과도 자연스러워 만족합니다.', r1_n:'김**님 · 라미네이트',
    r2:'치과 공포증이 심했는데 마취부터 정말 세심하게 해주셨어요. 통증 없이 끝났습니다.', r2_n:'이**님 · 임플란트',
    r3:'야간 진료가 있어서 퇴근 후에도 다닐 수 있었어요. 사후관리 연락까지 챙겨주셔서 감동이었습니다.', r3_n:'박**님 · 치아교정'
  }),
  premium:()=>({...baseContent(), color:'#8a6f4e',
    img_hero:'asset:desk', p_en:'D2 DENTAL\nCLINIC', p_quote:'고민의 순간부터, 미소의 완성까지.\n디투치과는 당신의 모든 여정을\n건강과 아름다움으로 완성합니다.',
    p_phil_t:'진료를 넘어, 경험을 설계하다', p_phil_d:'장인정신과 첨단 기술을 바탕으로 진정성 있는 진료와\n지속 가능한 고객 경험을 디테일하게 설계합니다.',
    p1_en:'Beyond\nTreatment', p1_d:'진료를 넘어 상담부터 사후관리까지 모든 여정을 세심하게 설계합니다.',
    p2_en:'Designed\nExperience', p2_d:'공간, 동선, 소리와 향까지 고객 중심으로 디자인해 편안함을 드립니다.',
    p3_en:'Authentic\nCare', p3_d:'자연치아를 최대한 보존하는 진정성 있는 치료로 건강과 아름다움의 균형을 지킵니다.',
    sig_name:'D2 NATE', sig_t:'자연치아를 지키는 이상적인 아름다움', sig_d:'얇고 정밀한 맞춤 제작으로 치아 삭제를 최소화하고,\n자연스러운 색감과 투명감을 구현하는 디투치과의 시그니처 심미 솔루션입니다.', img_sig:'asset:prosth',
    sp_t:'고객의 여정을 기준으로 설계한 공간', img_sp1:'asset:lobby', sp1_c:'LOUNGE — 라운지', img_sp2:'asset:floorWait', sp2_c:'WAITING — 대기 공간', img_sp3:'asset:xray', sp3_c:'CONSULTING — 상담실',
    st_t:'진정성 있는 사람, 공감으로 완성하는 진료',
    img_d1:'asset:doc2', d1_n:'대표원장 홍길동', d1_p:'REPRESENTATIVE DIRECTOR', d1_c:'치과보철과 전문의\n00대학교 치의학대학원 졸업\n대한치과보철학회 정회원',
    img_d2:'asset:doc1', d2_n:'원장 김철수', d2_p:'DIRECTOR', d2_c:'치과교정과 전문의\n00대학교 치과병원 수련\n대한치과교정학회 정회원',
    img_d3:'asset:doc3', d3_n:'원장 이영희', d3_p:'DIRECTOR', d3_c:'통합치의학과 전문의\n00대학교 치의학대학원 졸업\n대한심미치과학회 정회원',
    sv_t:'건강과 아름다움의 조화',
    s1_t:'심미치료', s1_d:'색조·형태의 불균형을 정밀하게 분석해 자연치아 본연의 아름다움을 구현합니다.',
    s2_t:'임플란트', s2_d:'상실로 무너진 구강 균형을 회복하고, 장기적인 설계로 안정적인 결과를 완성합니다.',
    s3_t:'치아교정', s3_d:'치아 배열뿐 아니라 교합과 얼굴의 균형까지 고려해 스마일라인을 설계합니다.',
    s4_t:'통합진료', s4_d:'여러 분야의 전문 진료를 하나의 시스템으로 협력해 복합적인 문제까지 관리합니다.',
    img_st1:'asset:xray', st1_ty:'D2 BLOG', st1_t:'라미네이트, 시술 전에 꼭 확인해야 할 5가지',
    img_st2:'asset:implant', st2_ty:'D2 BLOG', st2_t:'임플란트 수명을 늘리는 사후관리 방법',
    img_st3:'asset:treatDoc', st3_ty:'D2 MAGAZINE', st3_t:'정밀 진단이 치료 결과를 바꾸는 이유',
    p_form_t:'1:1 상담 신청'
  }),
  d2:()=>({...baseContent(), color:'#8c6a4f', color2:'#d9b98a',
    d_mark:'D2', img_s1:'asset:lobby', img_s2:'asset:floor', img_s3:'asset:treat',
    d_kicker:'D2 DENTAL CLINIC', d_h1:'자연치아를 지키는\n정밀한 아름다움', d_sub:'25년 기공 노하우와 디지털 진단이 만나 가장 나다운 미소를 설계합니다.',
    d_ph_t:'치료보다 먼저,\n당신의 치아를 생각합니다', d_ph_d:'꼭 필요한 만큼만 치료하고, 오래 유지되는 결과를 만듭니다.\n그것이 디투치과가 지켜온 진료 원칙입니다.',
    img_r1:'asset:xray', r1_t:'정밀 디지털 진단', r1_d:'3D CT와 구강스캐너로 치아 상태를 입체적으로 분석합니다.',
    img_r2:'asset:prosth', r2_t:'원내 맞춤 보철 제작', r2_d:'환자 한 분 한 분의 치아에 맞춰 정밀하게 제작합니다.',
    img_r3:'asset:treatDoc', r3_t:'전문의 직접 진료', r3_d:'상담부터 마무리까지 같은 원장이 책임지고 진료합니다.',
    d_ba_t:'달라진 미소를\n직접 비교해 보세요', d_ba_d:'변색과 벌어진 틈, 오래된 보철로 고민하던 미소가\n지르코니아 라미네이트로 자연스럽게 달라졌습니다.\n가운데 손잡이를 좌우로 움직여 비교해 보세요.',
    d_num_t:'숫자로 증명하는 디투치과', n1:'25+', n1_l:'년 진료·기공 경력', n2:'12,000', n2_l:'누적 심미 보철 케이스', n3:'98%', n3_l:'치료 만족도', n4:'365', n4_l:'일 사후관리 시스템',
    d_sv_t:'진료 과목',
    s1_t:'라미네이트', s1_d:'최소 삭제 · 자연스러운 색감', s2_t:'임플란트', s2_d:'정밀 식립 · 장기 안정성', s3_t:'치아교정', s3_d:'투명교정 · 부분교정',
    s4_t:'치아미백', s4_d:'전문가 미백 · 홈미백', s5_t:'잇몸치료', s5_d:'스케일링 · 치주관리', s6_t:'소아치과', s6_d:'불소 · 실란트 · 성장기 관리',
    d_ct_t:'편하게 상담을\n신청하세요'
  }),
  network:()=>({...baseContent(), color:'#1f5fd1',
    n_util:'디투치과는 점심시간 없이 진료합니다', n_tv_menu:'디투 TV',
    img_b1:'asset:floor', b1_k:'디투 임플란트 집중 클리닉', b1_t:'재수술 없는\n성공적인 임플란트', b1_s:'분야별 전문의 협진으로 처음부터 정확하게',
    img_b2:'asset:team', b2_k:'분야별 전문의 상주', b2_t:'치과의 해답을\n제시하다', b2_s:'교정·보철·구강외과·통합치의학과 협진 시스템',
    img_c1:'asset:implant', c1_k:'IMPLANT', c1_t:'임플란트 집중 클리닉', c1_s:'정밀 네비게이션 임플란트',
    img_c2:'asset:treatDoc', c2_k:'ORTHODONTICS', c2_t:'치아교정 집중 클리닉', c2_s:'투명교정 · 돌출입 교정',
    img_c3:'asset:prosth', c3_k:'LAMINATE', c3_t:'라미네이트 클리닉', c3_s:'최소 삭제 맞춤 라미네이트',
    n_sig_t:'디투치과 시그니처 진료',
    img_g1:'asset:implant', g1_k:'임플란트', g1_t:'1:1 맞춤\n임플란트 클리닉',
    img_g2:'asset:treat', g2_k:'투명교정', g2_t:'27년 교정 경험\n투명교정 중점 클리닉',
    img_g3:'asset:prosth', g3_k:'라미네이트', g3_t:'삭제 없는\n마이크로핏 라미네이트',
    img_g4:'asset:xray', g4_k:'치아교정', g4_t:'수술 없이 예뻐지는\n돌출입 교정',
    n_doc_t:'분야별 전문의가 함께 진료합니다',
    img_d1:'asset:doc2', d1_p:'치과보철과 전문의', d1_n:'대표원장 홍길동', d1_c:'00대학교 치의학대학원 졸업\n대한치과보철학회 정회원',
    img_d2:'asset:doc1', d2_p:'치과교정과 전문의', d2_n:'원장 김철수', d2_c:'00대학교 치과병원 수련\n인비절라인 인증의',
    img_d3:'asset:doc3', d3_p:'통합치의학과 전문의', d3_n:'원장 이영희', d3_c:'00대학교 치의학대학원 졸업\n대한구강악안면임플란트학회 정회원',
    n_tv_k:'D2 YOUTUBE', n_tv_t:'디투치과 TV 인기 영상',
    img_v1:'asset:treatDoc', v1_t:'임플란트, 언제 해야 할까?', img_v2:'asset:xray', v2_t:'파노라마 사진 읽는 법', img_v3:'asset:prosth', v3_t:'라미네이트 제작 과정 공개', img_v4:'asset:floorDoc', v4_t:'투명교정 Q&A',
    n_form_t:'빠른 상담 신청', form_btn:'무료 상담 신청'
  }),
  local:()=>({...baseContent(), color:'#2bb3a3',
    hours:'월·금  AM 09:30 ~ PM 09:00 (야간)\n화·수·목  AM 09:30 ~ PM 06:30\n토요일  AM 09:30 ~ PM 02:00\n점심시간  PM 01:00 ~ 02:00 · 일요일/공휴일 휴진',
    img_h1:'asset:floorDoc', h1_t:'환자와 직원과 의사\n모두가 행복한 치과', h1_s:'우리 동네 주치의, 디투치과가 함께합니다.',
    img_h2:'asset:treat', h2_t:'교정의 특별함', h2_s:'풍부한 임상 경험으로 만족스러운 변화를 만들어 드립니다.',
    img_h3:'asset:implant', h3_t:'임플란트의 특별함', h3_s:'꼼꼼한 진단과 정밀한 식립으로 오래 쓰는 임플란트.',
    l_easy_t:'간편문의', l_easy_s:'남겨주시면 빠르게 연락드립니다', form_btn:'문의하기',
    l_sv_t:'진료 과목 안내',
    s1_t:'임플란트', s1_d:'정밀 진단 후 안전한 식립', s2_t:'치아교정', s2_d:'일반·투명·부분교정', s3_t:'심미치료', s3_d:'라미네이트 · 미백',
    s4_t:'보존치료', s4_d:'충치 · 신경치료', s5_t:'잇몸치료', s5_d:'스케일링 · 치주관리', s6_t:'어린이치과', s6_d:'불소 · 실란트 · 검진',
    img_doc:'asset:doc2', l_doc_k:'대표원장 인사말', l_doc_n:'대표원장 홍길동', l_doc_msg:'"내 가족을 치료한다는 마음으로\n한 분 한 분 정성껏 진료하겠습니다."',
    l_doc_cr:'· 00대학교 치의학대학원 졸업\n· 00대학교 치과병원 인턴·레지던트 수료\n· 대한치과보철학회 정회원\n· 前 00치과 원장',
    l_gal_t:'디투치과 둘러보기', img_t1:'asset:desk', img_t2:'asset:lounge', img_t3:'asset:floorWait', img_t4:'asset:xray'
  })
};

const SEED = [
  {theme:'grand',   title:'01 대형병원형 (미니쉬 스타일)'},
  {theme:'premium', title:'02 프리미엄 심미형 (티유 스타일)'},
  {theme:'d2',      title:'03 풀페이지 브랜드형 (디투덴탈 스타일)'},
  {theme:'network', title:'04 진료과 중심형 (아이디 스타일)'},
  {theme:'local',   title:'05 동네 친근형 (다인 스타일)'}
];
