/* =====================================================================
   팝업 — 병원 관리자가 /admin 에서 올린 이벤트·진료일정 팝업
   · 공개 화면(메인 페이지)만: /_popups.json(서버 60초 캐시) → 이미지 /_popimg/<id>-<ver>.webp(1년 캐시)
   · PC: 왼쪽 위에 나란히 / 모바일: 아래에서 올라오는 카드 한 장씩(넘기기)
   · '오늘 하루 보지 않기'는 브라우저에 날짜만 저장
   · 관리자 화면(admin.html)은 게시할 때 병원 폴더에 함께 올라감 (검색 제외)
===================================================================== */
const POPUP_JS = `
(function(){
if(window.__EDIT||window.__PAGE!=='home'||!/^https?:$/.test(location.protocol))return;
function today(){var d=new Date(Date.now()+9*3600e3);return d.toISOString().slice(0,10)}
function hidden(p){try{return localStorage.getItem('hpPop_'+p.id+'_'+p.v)===today()}catch(e){return false}}
function hide(p){try{localStorage.setItem('hpPop_'+p.id+'_'+p.v,today())}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function okLink(l){return /^(https?:\\/\\/|\\/)/i.test(l||'')}
function run(){
 fetch('_popups.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():[]}).then(function(list){
  if(!Array.isArray(list)||!list.length)return;
  var mo=matchMedia('(max-width:900px)').matches;
  list=list.filter(function(p){return (p.d==='all'||p.d===(mo?'mo':'pc'))&&!hidden(p)});
  if(!list.length)return;
  var st=document.createElement('style');
  st.textContent='.hpop{position:fixed;z-index:3000;font-family:Pretendard,sans-serif}.hpop .pi{display:block;line-height:0;background:#fff}.hpop .pi img{display:block;width:100%;height:auto}'+
  '.hpop .pf{display:flex;background:#1f1f1f;color:#fff;font-size:13px}.hpop .pf button{flex:1;background:none;border:0;color:inherit;padding:11px 8px;cursor:pointer;font:inherit}.hpop .pf button+button{border-left:1px solid rgba(255,255,255,.18)}.hpop .pf button:focus-visible{outline:2px solid #fff;outline-offset:-3px}'+
  '.hpop-pc{top:110px;left:24px;display:flex;gap:12px;align-items:flex-start;max-width:calc(100vw - 48px)}.hpop-pc .pw{width:min(380px,calc((100vw - 72px)/3));box-shadow:0 10px 30px rgba(0,0,0,.28);background:#fff}'+
  '.hpop-mo{inset:0;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}.hpop-mo .pw{width:min(420px,100%);background:#fff;border-radius:14px 14px 0 0;overflow:hidden;padding-bottom:env(safe-area-inset-bottom);background:#1f1f1f}'+
  '.hpop-mo .trk{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.hpop-mo .trk::-webkit-scrollbar{display:none}.hpop-mo .sl{flex:0 0 100%;scroll-snap-align:start;background:#fff}.hpop-mo .sl img{max-height:48vh;object-fit:contain;margin:0 auto;width:auto;max-width:100%}'+
  '.hpop-mo .dots{display:flex;justify-content:center;gap:6px;padding:8px 0 0;background:#fff}.hpop-mo .dots i{width:6px;height:6px;border-radius:50%;background:#ccc}.hpop-mo .dots i.on{background:#333}';
  document.head.appendChild(st);
  function img(p){var w=p.w&&p.h?' width="'+p.w+'" height="'+p.h+'"':'';var im='<img src="_popimg/'+esc(p.id)+'-'+esc(p.v)+'.webp" alt="'+esc(p.t||'병원 안내')+'"'+w+'>';
   return okLink(p.l)?'<a class="pi" href="'+esc(p.l)+'"'+(p.nt?' target="_blank" rel="noopener"':'')+'>'+im+'</a>':'<span class="pi">'+im+'</span>'}
  var box=document.createElement('div');
  if(!mo){
   box.className='hpop hpop-pc';box.setAttribute('role','region');box.setAttribute('aria-label','병원 안내 팝업');
   box.innerHTML=list.slice(0,3).map(function(p,i){return '<div class="pw" data-i="'+i+'">'+img(p)+'<div class="pf"><button type="button" data-a="day">오늘 하루 보지 않기</button><button type="button" data-a="x">닫기</button></div></div>'}).join('');
   box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var w=b.closest('.pw');if(b.dataset.a==='day')hide(list[+w.dataset.i]);w.remove();if(!box.querySelector('.pw'))box.remove()});
  }else{
   box.className='hpop hpop-mo';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','병원 안내');
   box.innerHTML='<div class="pw"><div class="trk">'+list.map(function(p){return '<div class="sl">'+img(p)+'</div>'}).join('')+'</div>'+(list.length>1?'<div class="dots">'+list.map(function(_,i){return '<i'+(i?'':' class="on"')+'></i>'}).join('')+'</div>':'')+'<div class="pf"><button type="button" data-a="day">오늘 하루 보지 않기</button><button type="button" data-a="x">닫기</button></div></div>';
   var trk=box.querySelector('.trk');trk.addEventListener('scroll',function(){var n=Math.round(trk.scrollLeft/trk.clientWidth);box.querySelectorAll('.dots i').forEach(function(d,i){d.className=i===n?'on':''})},{passive:true});
   box.addEventListener('click',function(e){if(e.target===box){box.remove();return}var b=e.target.closest('button');if(!b)return;if(b.dataset.a==='day')list.forEach(hide);box.remove()});
  }
  document.body.appendChild(box);
 }).catch(function(){});
}
if(document.readyState==='complete')setTimeout(run,600);else addEventListener('load',function(){setTimeout(run,600)});
})();
`;

/* 병원 관리자 화면 (게시할 때 <폴더>/admin.html 로 올라감) */
function popupAdminHTML(site, key){
  const nm = esc(site.name || ''), pc = esc(site.color || '#24408e');
  return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${nm} 팝업 관리</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<style>
:root{--pc:${pc}}*{box-sizing:border-box}body{margin:0;font-family:Pretendard,sans-serif;background:#f3f4f6;color:#222;font-size:15px}
.top{background:#fff;border-bottom:1px solid #e5e7eb;padding:14px 20px;display:flex;align-items:center;gap:12px}.top b{font-size:17px}.top .sp{flex:1}
.wrap{max-width:980px;margin:0 auto;padding:22px 16px 60px}
button,.btn{font:inherit;text-decoration:none;color:inherit;display:inline-block;border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:9px 14px;cursor:pointer}button.pri{background:var(--pc);border-color:var(--pc);color:#fff}button.del{color:#b91c1c}
button:disabled{opacity:.5;cursor:default}
.card{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:20px}
.login{max-width:360px;margin:80px auto}.login h1{font-size:20px;margin:0 0 6px}.login p{color:#666;margin:0 0 18px;font-size:14px}
label{display:block;font-size:13px;color:#555;margin:12px 0 5px}input[type=text],input[type=password],input[type=date],input[type=url],input[type=number],select{width:100%;font:inherit;padding:9px 10px;border:1px solid #d1d5db;border-radius:8px;background:#fff}
.err{color:#b91c1c;font-size:14px;min-height:20px;margin-top:10px}
.list{display:grid;gap:14px;margin-top:16px}.it{display:grid;grid-template-columns:150px 1fr auto;gap:16px;align-items:center}.it img{width:150px;border-radius:6px;border:1px solid #eee;display:block}
.it h3{margin:0 0 6px;font-size:16px}.meta{font-size:13px;color:#666;line-height:1.7}.tag{display:inline-block;font-size:12px;padding:2px 8px;border-radius:20px;background:#e5f6ed;color:#166534;margin-right:4px}.tag.off{background:#f3f4f6;color:#666}.tag.wait{background:#fef3c7;color:#92400e}
.acts{display:flex;flex-direction:column;gap:6px}
.head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.head h2{margin:0;font-size:19px;flex:1}
.note{font-size:13px;color:#666;line-height:1.7;margin-top:14px}
dialog{border:0;border-radius:14px;padding:0;width:min(560px,94vw)}dialog::backdrop{background:rgba(0,0,0,.4)}
.dlg{padding:22px}.dlg h3{margin:0 0 4px}.row{display:grid;grid-template-columns:1fr 1fr;gap:12px}.chk{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:14px}.chk input{width:18px;height:18px}
.pv{margin-top:10px;text-align:center;background:#f9fafb;border:1px dashed #d1d5db;border-radius:8px;padding:10px;font-size:13px;color:#666}.pv img{max-width:100%;max-height:260px;display:block;margin:0 auto 6px}
.foot{display:flex;justify-content:flex-end;gap:8px;margin-top:18px}
.empty{text-align:center;color:#666;padding:40px 10px}
@media(max-width:640px){.it{grid-template-columns:96px 1fr}.it img{width:96px}.acts{grid-column:1/-1;flex-direction:row}.row{grid-template-columns:1fr}}
</style></head><body>
<div id="app"></div>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"><\/script>
<script>
(function(){
var SITE=${JSON.stringify(key)},NAME=${JSON.stringify(String(site.name || ''))};
var sb=supabase.createClient('https://fpkncnlslyojvbscsatl.supabase.co','sb_publishable_esByF7c4c3dR2VU9cKS8fg_xu1ROIZo',{auth:{persistSession:false}});
var TK=null;try{TK=sessionStorage.getItem('hpPopTok_'+SITE)}catch(e){}
var app=document.getElementById('app'),LIST=[];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function msg(e){var m=(e&&e.message)||String(e);return /LOGIN_FAIL/.test(m)?'아이디 또는 비밀번호가 맞지 않습니다.':/LOCKED/.test(m)?'여러 번 틀려서 15분 동안 로그인할 수 없습니다.':/SESSION/.test(m)?'로그인이 만료되었습니다. 다시 로그인해 주세요.':/BAD_LINK/.test(m)?'연결 주소는 https:// 로 시작하거나 / 로 시작해야 합니다.':/BAD_IMG/.test(m)?'이미지를 읽지 못했습니다. JPG·PNG·WEBP 파일을 올려 주세요.':/NO_IMG/.test(m)?'팝업 이미지를 올려 주세요.':/TOO_MANY/.test(m)?'팝업은 12개까지 등록할 수 있습니다. 지난 팝업을 지워 주세요.':'처리하지 못했습니다: '+m}
function kst(){return new Date(Date.now()+9*3600e3).toISOString().slice(0,10)}
function setTok(t){TK=t;try{t?sessionStorage.setItem('hpPopTok_'+SITE,t):sessionStorage.removeItem('hpPopTok_'+SITE)}catch(e){}}
function login(){
 app.innerHTML='<div class="wrap"><form class="card login" id="lf"><h1>'+esc(NAME)+' 팝업 관리</h1><p>홈페이지 첫 화면에 띄울 이벤트·진료일정 팝업을 관리합니다.</p>'+
 '<label for="lid">아이디</label><input type="text" id="lid" autocomplete="username" required><label for="lpw">비밀번호</label><input type="password" id="lpw" autocomplete="current-password" required>'+
 '<div class="err" id="le" role="alert"></div><button class="pri" style="width:100%;margin-top:6px">로그인</button></form></div>';
 document.getElementById('lf').onsubmit=function(e){e.preventDefault();var b=this.querySelector('button');b.disabled=true;document.getElementById('le').textContent='';
  sb.rpc('hp_padmin_login',{p_site:SITE,p_id:document.getElementById('lid').value,p_pw:document.getElementById('lpw').value}).then(function(r){b.disabled=false;if(r.error){document.getElementById('le').textContent=msg(r.error);return}setTok(r.data);load()})};
}
function state(p){var t=kst();if(!p.active)return '<span class="tag off">숨김</span>';if(p.start_on&&p.start_on>t)return '<span class="tag wait">'+p.start_on+' 부터 노출</span>';if(p.end_on&&p.end_on<t)return '<span class="tag off">기간 끝남</span>';return '<span class="tag">지금 노출 중</span>'}
function load(){
 sb.rpc('hp_popup_admin_list',{p_token:TK}).then(function(r){
  if(r.error){if(/SESSION/.test(r.error.message)){setTok(null);login();return}app.innerHTML='<div class="wrap"><div class="card">'+esc(msg(r.error))+'</div></div>';return}
  LIST=r.data||[];
  var dev={all:'PC·모바일',pc:'PC만',mo:'모바일만'};
  app.innerHTML='<div class="top"><b>'+esc(NAME)+' 팝업 관리</b><span class="sp"></span><a class="btn" href="/" target="_blank" rel="noopener">홈페이지 보기</a><button id="lo">로그아웃</button></div>'+
  '<div class="wrap"><div class="head"><h2>팝업 '+LIST.length+'개</h2><button class="pri" id="add">+ 새 팝업 올리기</button></div>'+
  (LIST.length?'<div class="list">'+LIST.map(function(p,i){return '<div class="card it"><img src="'+p.img+'" alt=""><div><h3>'+esc(p.title||'(제목 없음)')+'</h3><div class="meta">'+state(p)+'<br>기간: '+(p.start_on||'바로')+' ~ '+(p.end_on||'계속')+' · '+dev[p.device]+' · 순서 '+p.sort+(p.link?'<br>클릭하면: '+esc(p.link):'')+'</div></div><div class="acts"><button data-e="'+i+'">수정</button><button class="del" data-d="'+i+'">삭제</button></div></div>'}).join('')+'</div>'
  :'<div class="card empty">등록된 팝업이 없습니다.<br>[+ 새 팝업 올리기]를 눌러 이벤트나 진료일정 안내 이미지를 올려 주세요.</div>')+
  '<p class="note">· 저장하면 1분 안에 홈페이지 첫 화면에 반영됩니다. 종료일이 지나면 자동으로 내려갑니다.<br>· PC는 최대 3개가 나란히, 모바일은 한 장씩 넘겨 보는 카드로 보입니다.<br>· 이미지는 세로형(가로 400~800px) 권장, 올릴 때 자동으로 압축됩니다.<br>· 가격·할인 이벤트는 의료광고 기준(할인 기간·조건 표시, 과장 표현 금지)을 꼭 확인해 주세요.</p></div>';
  document.getElementById('lo').onclick=function(){sb.rpc('hp_padmin_logout',{p_token:TK});setTok(null);login()};
  document.getElementById('add').onclick=function(){edit(null)};
  app.querySelectorAll('[data-e]').forEach(function(b){b.onclick=function(){edit(LIST[+b.dataset.e])}});
  app.querySelectorAll('[data-d]').forEach(function(b){b.onclick=function(){var p=LIST[+b.dataset.d];if(!confirm('「'+(p.title||'팝업')+'」을(를) 삭제할까요? 되돌릴 수 없습니다.'))return;sb.rpc('hp_popup_delete',{p_token:TK,p_id:p.id}).then(function(r){if(r.error)alert(msg(r.error));load()})}});
 });
}
function shrink(file){return new Promise(function(ok,no){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var W=Math.min(800,im.naturalWidth),H=Math.round(im.naturalHeight*W/im.naturalWidth);var c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(im,0,0,W,H);
  var q=.85,d=c.toDataURL('image/webp',q);if(!/^data:image\\/webp/.test(d))d=c.toDataURL('image/jpeg',q);while(d.length>900000&&q>.4){q-=.1;d=c.toDataURL(/webp/.test(d)?'image/webp':'image/jpeg',q)}ok({d:d,w:W,h:H})};im.onerror=no;im.src=fr.result};fr.onerror=no;fr.readAsDataURL(file)})}
function edit(p){
 var n=!p;p=p||{title:'',link:'',new_tab:false,device:'all',start_on:kst(),end_on:'',sort:(LIST.length+1),active:true};var IMG=null;
 var dl=document.createElement('dialog');dl.innerHTML='<form class="dlg" method="dialog"><h3>'+(n?'새 팝업 올리기':'팝업 수정')+'</h3>'+
 '<label for="pf">팝업 이미지'+(n?'':' (바꿀 때만 선택)')+'</label><input type="file" id="pf" accept="image/jpeg,image/png,image/webp"'+(n?' required':'')+'><div class="pv" id="pv">'+(p.img?'<img src="'+p.img+'" alt="">현재 이미지':'이미지를 고르면 미리 보여 드립니다')+'</div>'+
 '<label for="pt">제목 (관리용, 이미지 설명으로도 쓰임)</label><input type="text" id="pt" maxlength="100" value="'+esc(p.title)+'" placeholder="예) 12월 진료일정 안내">'+
 '<div class="row"><div><label for="ps">시작일</label><input type="date" id="ps" value="'+esc(p.start_on||'')+'"></div><div><label for="pe">종료일 (비우면 계속)</label><input type="date" id="pe" value="'+esc(p.end_on||'')+'"></div></div>'+
 '<label for="pl">클릭하면 이동할 주소 (선택)</label><input type="text" id="pl" value="'+esc(p.link)+'" placeholder="예) /whitening.html 또는 https://…">'+
 '<label class="chk"><input type="checkbox" id="pn"'+(p.new_tab?' checked':'')+'> 새 창으로 열기</label>'+
 '<div class="row"><div><label for="pd">보일 기기</label><select id="pd"><option value="all">PC·모바일 모두</option><option value="pc">PC만</option><option value="mo">모바일만</option></select></div><div><label for="po">순서 (작을수록 앞)</label><input type="number" id="po" value="'+esc(p.sort)+'"></div></div>'+
 '<label class="chk"><input type="checkbox" id="pa"'+(p.active?' checked':'')+'> 홈페이지에 보이기</label>'+
 '<div class="err" id="pe2" role="alert"></div><div class="foot"><button value="cancel" type="button" id="pc">취소</button><button class="pri" id="psv" type="button">저장</button></div></form>';
 document.body.appendChild(dl);dl.querySelector('#pd').value=p.device;dl.showModal();
 var $=function(s){return dl.querySelector(s)};
 $('#pc').onclick=function(){dl.close();dl.remove()};
 $('#pf').onchange=function(){var f=this.files[0];if(!f)return;$('#pv').textContent='압축하는 중…';shrink(f).then(function(r){IMG=r;$('#pv').innerHTML='<img src="'+r.d+'" alt="">'+r.w+'×'+r.h+' · '+Math.round(r.d.length*.75/1024)+'KB'}).catch(function(){$('#pv').textContent='이미지를 읽지 못했습니다.'})};
 $('#psv').onclick=function(){
  if(n&&!IMG){$('#pe2').textContent='팝업 이미지를 올려 주세요.';return}
  var s=$('#ps').value,e=$('#pe').value;if(s&&e&&e<s){$('#pe2').textContent='종료일이 시작일보다 빠릅니다.';return}
  var b=this;b.disabled=true;
  var o={id:p.id||'',title:$('#pt').value.trim(),link:$('#pl').value.trim(),new_tab:$('#pn').checked,device:$('#pd').value,start_on:s,end_on:e,sort:+$('#po').value||0,active:$('#pa').checked};
  if(IMG){o.img=IMG.d;o.img_w=IMG.w;o.img_h=IMG.h}
  sb.rpc('hp_popup_save',{p_token:TK,p:o}).then(function(r){b.disabled=false;if(r.error){if(/SESSION/.test(r.error.message)){dl.close();dl.remove();setTok(null);login();return}$('#pe2').textContent=msg(r.error);return}dl.close();dl.remove();load()});
 };
}
TK?load():login();
})();
<\/script></body></html>`;
}
