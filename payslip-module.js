/* =====================================================================
 * 급여명세서 탭 (임직원 관리 OS)
 *  - 계산은 payroll-engine.js, 저장은 supabase-init-hr.js 의 hr*Payroll 함수를 사용합니다.
 * ===================================================================== */
const PS = { ym:'', rows:{}, loaded:false, editId:null, payDate:'' };
function psE(s){ return String(s ?? '').replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function psW(n){ return Number(n||0).toLocaleString('ko-KR'); }
function psNum(v){ const x = Number(String(v ?? '').replace(/,/g,'')); return isFinite(x) ? x : 0; }
function psDefaultYm(){ const d = new Date(); d.setMonth(d.getMonth()-1); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'); }
function psDefaultPayDate(ym){ const [y,m] = ym.split('-').map(Number); const d = new Date(y, m, 10); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-10'; }
function psTax(taxable, deps, children){ return plTaxFromTable(taxable, deps, children); }
function psCompanyName(){ const n = (typeof COMPANY !== 'undefined' && COMPANY && COMPANY.name) ? COMPANY.name : '디투덴탈'; return /^(주|㈜|\(주\))/.test(n) || /주식회사/.test(n) ? n : '㈜'+n; }
function psEmployees(ym){
  const first = ym+'-01', last = ym+'-31';
  return EMPLOYEES.filter(e=>e.hire_date && e.hire_date <= last && (!e.retire_date || e.retire_date >= first))
    .sort((a,b)=>(a.hire_date||'')<(b.hire_date||'')?-1:1);
}
async function psInit(){
  const mEl = document.getElementById('psMonth');
  if(!mEl.value) mEl.value = psDefaultYm();
  await psLoad();
  psRenderDesignHint();
}
async function psLoad(){
  const ym = document.getElementById('psMonth').value; if(!ym) return;
  PS.ym = ym;
  const box = document.getElementById('psBody');
  box.innerHTML = '<tr><td colspan="8" class="small-note">불러오는 중…</td></tr>';
  let saved = [], prev = [];
  try{ [saved, prev] = await Promise.all([hrListPayroll(ym), hrListPayrollBefore(ym)]); }
  catch(e){
    box.innerHTML = '<tr><td colspan="8" class="small-note">급여 데이터를 불러오지 못했습니다. Supabase에 급여명세서용 테이블(hr_payroll.sql)이 아직 없다면 먼저 실행해 주세요.</td></tr>';
    console.error(e); return;
  }
  const savedBy = {}; saved.forEach(r=>{ savedBy[r.employee_id] = r; });
  const prevBy = {}; prev.forEach(r=>{ if(!prevBy[r.employee_id]) prevBy[r.employee_id] = r.inputs || {}; });
  PS.rows = {};
  psEmployees(ym).forEach(emp=>{
    const s = savedBy[emp.id], p = prevBy[emp.id] || {};
    // 이월 기본값: 공제대상 가족수 / 자녀수 / 소정근로시간 / 국민연금 고지액은 지난달 값을 이어받습니다.
    const carry = { deps:p.deps, children:p.children, baseHours:p.baseHours, ovPension:p.ovPension };
    PS.rows[emp.id] = { emp, saved: !!s, inputs: s ? (s.inputs || {}) : carry, payDate: s ? s.pay_date : null };
  });
  PS.payDate = (Object.values(PS.rows).find(r=>r.payDate)||{}).payDate || psDefaultPayDate(ym);
  document.getElementById('psPayDate').value = PS.payDate;
  psRenderTable();
}
function psCalc(id){ const r = PS.rows[id]; return calcPayroll(r.emp, PS.ym, r.inputs, psTax); }
function psRenderTable(){
  const ids = Object.keys(PS.rows), box = document.getElementById('psBody');
  if(ids.length===0){ box.innerHTML = '<tr><td colspan="8" class="small-note">이 달에 재직한 직원이 없습니다. (직원 관리에 입사일과 급여 구성항목이 저장되어 있어야 합니다)</td></tr>'; psRenderSummary([]); return; }
  const results = [];
  box.innerHTML = ids.map(id=>{
    const r = PS.rows[id], res = psCalc(id); results.push(res);
    const needSetup = psNeedsSetup(r.emp);
    const warn = needSetup ? '<span class="ps-warn">급여구성 없음</span>' : res.warnings.length ? `<span class="ps-warn" title="${psE(res.warnings.join('\n'))}">⚠ ${res.warnings.length}</span>` : '<span class="small-note">-</span>';
    return `<tr>
      <td><b>${psE(r.emp.name)}</b> <span class="small-note">${psE(r.emp.position||'')}</span></td>
      <td>${res.days}/${res.totalDays}일</td>
      <td>${psW(res.hourly)}</td>
      <td style="text-align:right;">${psW(res.grossTotal)}</td>
      <td style="text-align:right;">${psW(res.dedTotal)}</td>
      <td style="text-align:right;"><b>${psW(res.net)}</b></td>
      <td>${r.saved ? '<span class="pill pass">저장됨</span>' : '<span class="pill review">미저장</span>'} ${warn}</td>
      <td style="white-space:nowrap;"><button class="btn ghost sm" onclick="psOpen('${id}')">입력·명세서</button></td>
    </tr>`;
  }).join('');
  psRenderSummary(results);
}
function psRenderSummary(results){
  const el = document.getElementById('psSummary');
  const sum = k => results.reduce((s,r)=>s+r[k],0);
  el.innerHTML = results.length ? `총 <b>${results.length}명</b> · 지급 합계 <b>${psW(sum('grossTotal'))}원</b> · 공제 합계 <b>${psW(sum('dedTotal'))}원</b> · 실수령 합계 <b>${psW(sum('net'))}원</b>` : '';
  const tbl = (typeof HR_TAX_TABLE !== 'undefined' && HR_TAX_TABLE) ? '' : '<div class="notice info" style="margin-top:10px;">소득세 간이세액표가 아직 등록되지 않았습니다. 지금은 직원별로 소득세를 직접 입력해야 합니다. (표를 등록하면 자동 계산)</div>';
  document.getElementById('psTaxNote').innerHTML = tbl;
}
function psPayDateChanged(){ PS.payDate = document.getElementById('psPayDate').value; if(PS.editId) psPreview(); }

/* ----- 직원별 입력 창 ----- */
const PS_FIELDS = [
  ['deps','공제대상 가족수(본인 포함)','1'], ['children','8~20세 자녀 수','0'], ['baseHours','월 소정근로시간','209'],
  ['vExt','변동 연장근로(시간)',''], ['vNight','변동 야간근로(시간)',''], ['vHol','변동 휴일근로(시간)',''], ['vHolext','변동 휴일연장(시간)',''],
  ['unusedLeaveDays','미사용 연차(일)',''], ['absentDays','근태 공제(일)',''],
  ['bonus','상여금(원)',''], ['incentive','인센티브(원)',''], ['otherPay','기타 조정수당(원)',''],
  ['advance','선대금 공제(원)',''], ['overpay','과지급금 공제(원)',''], ['otherDed','기타 공제(원)','']
];
const PS_OVERRIDES = [
  ['ovTax','소득세(직접 입력)'], ['ovLocal','지방소득세(직접 입력)'], ['ovPension','국민연금(공단 고지액)'],
  ['ovHealth','건강보험(직접 입력)'], ['ovLong','장기요양(직접 입력)'], ['ovEmp','고용보험(직접 입력)']
];
function psOpen(id){
  PS.editId = id; const r = PS.rows[id];
  const inp = r.inputs || {};
  document.getElementById('psModalTitle').textContent = `${r.emp.name} · ${PS.ym.replace('-','년 ')}월 급여`;
  document.getElementById('psFields').innerHTML = PS_FIELDS.map(([k,label,ph])=>
    `<label class="field">${label}<input type="number" step="any" data-k="${k}" value="${inp[k] ?? ''}" placeholder="${ph}" oninput="psPreview()"></label>`).join('');
  document.getElementById('psOverrides').innerHTML = PS_OVERRIDES.map(([k,label])=>
    `<label class="field">${label}<input type="number" step="any" data-k="${k}" value="${inp[k] ?? ''}" placeholder="비우면 자동" oninput="psPreview()"></label>`).join('');
  document.getElementById('psModal').classList.remove('hidden');
  psRenderSetup();
  psPreview();
}
/* ----- 급여 구성(설계명부)이 없는 직원: 실수령액으로 역산해 직원 정보에 저장 ----- */
function psNeedsSetup(emp){
  const items = Array.isArray(emp.pay_items) ? emp.pay_items.filter(x=>x && Number(x.amount)>0) : [];
  return items.length === 0 && !(Number(emp.monthly_pay) > 0);
}
let PS_SETUP = null;
function psRenderSetup(){
  const box = document.getElementById('psSetup'); PS_SETUP = null;
  const r = PS.rows[PS.editId], emp = r.emp;
  if(!psNeedsSetup(emp)){ box.innerHTML = ''; return; }
  const o = emp.fixed_ot || {};
  const has = (typeof HR_TAX_TABLE !== 'undefined' && HR_TAX_TABLE);
  box.innerHTML = `<div class="notice info" style="margin-bottom:10px;"><b>이 직원은 급여 구성(기본급·고정수당)이 저장되어 있지 않아 명세서가 0원으로 나옵니다.</b><br>
    직원 관리의 근로조건에서 설계명부를 올리거나, 아래에서 합의한 <b>실수령액</b>으로 급여 구성을 역산해 직원 정보에 저장하세요.
    <div class="ps-fields" style="margin-top:8px;">
      <label class="field">실수령액(원)<input type="number" id="pssNet" value="${Number(emp.salary)||''}"></label>
      <label class="field">식대(비과세, 원)<input type="number" id="pssMeal" value="200000"></label>
      <label class="field">고정연장(시간)<input type="number" step="any" id="pssExt" value="${o.ext ?? 43.45}"></label>
      <label class="field">고정휴일(시간)<input type="number" step="any" id="pssHol" value="${o.hol ?? 8}"></label>
      <label class="field">고정야간(시간)<input type="number" step="any" id="pssNight" value="${o.night ?? 0}"></label>
      <label class="field">연차수당(시간)<input type="number" step="any" id="pssLeave" value="10"></label>
    </div>
    <button class="btn primary sm" style="margin-top:8px;" onclick="psSetupRun()" ${has?'':'disabled'}>역산하기</button>
    <div id="pssResult" style="margin-top:8px;"></div></div>`;
}
function psSetupRun(){
  const g = id => psNum(document.getElementById(id).value);
  const r = PS.rows[PS.editId], inp = r.inputs || {};
  const net = g('pssNet'); if(!net){ alert('실수령액을 입력해 주세요.'); return; }
  const d = plDesignFromNet(net, { ext:g('pssExt'), hol:g('pssHol'), night:g('pssNight'), leaveH:g('pssLeave'), meal:g('pssMeal'),
    deps: inp.deps || 1, children: inp.children || 0, pension: inp.ovPension, ym: PS.ym }, psTax);
  const out = document.getElementById('pssResult');
  if(!d){ out.innerHTML = '<div class="small-note">계산하지 못했습니다.</div>'; return; }
  PS_SETUP = d;
  out.innerHTML = `세전 월급여 <b>${psW(d.monthly)}원</b> · 통상시급 ${psW(d.hourly)}원<br>${d.items.map(x=>psE(x.name)+' '+psW(x.amount)+'원').join(' · ')}
    <div class="small-note">국민연금은 추정값(공단 고지액을 입력하면 더 정확). 공제대상 가족 수는 아래 입력값을 씁니다.</div>
    <button class="btn green sm" style="margin-top:6px;" onclick="psSetupSave()">이 구성을 직원 정보에 저장</button>`;
}
async function psSetupSave(){
  if(!PS_SETUP) return;
  const id = PS.editId, r = PS.rows[id], d = PS_SETUP, h = d.hours;
  try{
    const saved = await hrSaveEmployee({ id, monthly_pay:d.monthly, annual_salary:d.monthly*12,
      fixed_ot:{ ext:Math.round(h.ext*10000)/10000, night:h.night, hol:h.hol, holext:h.holext }, pay_items:d.items });
    r.emp = { ...r.emp, ...saved };
    const i = EMPLOYEES.findIndex(e=>e.id===id); if(i>=0) EMPLOYEES[i] = { ...EMPLOYEES[i], ...saved };
    psRenderSetup(); psPreview(); psRenderTable();
  } catch(e){ alert('직원 정보 저장 실패: '+e.message); console.error(e); }
}
function psClose(){ document.getElementById('psModal').classList.add('hidden'); PS.editId = null; }
function psReadInputs(){
  const out = {};
  document.querySelectorAll('#psModal [data-k]').forEach(el=>{ const v = el.value.trim(); if(v !== '') out[el.dataset.k] = psNum(v); });
  return out;
}
function psPreview(){
  if(!PS.editId) return;
  const r = PS.rows[PS.editId]; r.inputs = psReadInputs();
  const res = psCalc(PS.editId);
  const placeholderTax = res.taxAuto === null ? '직접 입력 필요' : psW(res.taxAuto);
  const tx = document.querySelector('#psModal [data-k="ovTax"]'); if(tx) tx.placeholder = '비우면 자동 · ' + placeholderTax;
  const pn = document.querySelector('#psModal [data-k="ovPension"]'); if(pn) pn.placeholder = '비우면 자동 · 추정 ' + psW(res.pensionSuggest);
  document.getElementById('psWarn').innerHTML = res.warnings.map(w=>`<div class="ps-warnline">⚠ ${psE(w)}</div>`).join('');
  document.getElementById('psSlip').innerHTML = psSlipHtml(r.emp, res, r.inputs);
}
async function psSave(){
  const id = PS.editId; if(!id) return;
  const r = PS.rows[id]; r.inputs = psReadInputs();
  const res = psCalc(id);
  if(res.warnings.some(w=>w.startsWith('소득세:')) && !confirm('소득세가 입력되지 않았습니다(0원으로 저장됩니다). 그래도 저장할까요?')) return;
  try{
    await hrUpsertPayroll([{ employee_id:id, ym:PS.ym, pay_date: PS.payDate || null, inputs:r.inputs, result:{ ...res, savedAt:new Date().toISOString() } }]);
    r.saved = true; r.payDate = PS.payDate; psClose(); psRenderTable();
  } catch(e){ alert('저장 실패: '+e.message); console.error(e); }
}
async function psDeleteSaved(){
  const id = PS.editId; if(!id) return; const r = PS.rows[id];
  if(!r.saved){ psClose(); return; }
  if(!confirm('이 달 저장 기록을 삭제할까요? (직원 정보는 그대로입니다)')) return;
  try{ await hrDeletePayroll(id, PS.ym); r.saved = false; r.inputs = {}; psClose(); psRenderTable(); }
  catch(e){ alert('삭제 실패: '+e.message); }
}
async function psSaveAll(){
  const ids = Object.keys(PS.rows); if(ids.length===0) return;
  const noTax = ids.filter(id=>psCalc(id).warnings.some(w=>w.startsWith('소득세:')));
  if(noTax.length && !confirm(`${noTax.map(id=>PS.rows[id].emp.name).join(', ')} 님의 소득세가 입력되지 않았습니다(0원 저장). 그래도 전체 저장할까요?`)) return;
  try{
    await hrUpsertPayroll(ids.map(id=>({ employee_id:id, ym:PS.ym, pay_date:PS.payDate||null, inputs:PS.rows[id].inputs||{}, result:{ ...psCalc(id), savedAt:new Date().toISOString() } })));
    ids.forEach(id=>{ PS.rows[id].saved = true; }); psRenderTable(); alert('전체 저장했습니다.');
  } catch(e){ alert('저장 실패: '+e.message); console.error(e); }
}

/* ----- 명세서 HTML (A4 한 장) ----- */
function psSlipHtml(emp, res, inp){
  const ym = res.ym, [y,m] = ym.split('-');
  const nz = a => a.filter(x=>x.amount !== 0);
  const pays = nz(res.pays), deds = nz(res.deds);
  const rows = Math.max(pays.length, deds.length, 7);
  let body = '';
  for(let i=0;i<rows;i++){
    const p = pays[i], d = deds[i];
    body += `<tr><td>${p ? psE(p.name) : ''}</td><td class="n">${p ? psW(p.amount) : ''}</td><td>${d ? psE(d.name) : ''}</td><td class="n">${d ? psW(d.amount) : ''}</td></tr>`;
  }
  const o = emp.fixed_ot || {}, f = res.totalDays ? res.days/res.totalDays : 0;
  const hh = (fx, vr) => `${(Number(fx||0)*f).toFixed(2).replace(/\.?0+$/,'')||0}+${Number(vr||0)}`;
  const leaveH = res.pays.filter(p=>p.name.includes('연차수당') && !p.name.includes('미사용')).reduce((s,p)=>s+p.amount,0);
  const leaveHours = res.hourly ? Math.round(leaveH/res.hourly*10)/10 : 0;
  const payDate = PS.payDate || psDefaultPayDate(ym);
  return `<div class="ps-sheet">
    <div class="ps-title">${psE(psCompanyName())} ${y}년 ${Number(m)}월 급여명세서</div>
    <div class="ps-paydate">임금 지급일 ${psE(payDate)}</div>
    <table class="ps-t ps-info"><tr><th>성명</th><td>${psE(emp.name)}</td><th>생년월일</th><td>${psE(emp.birth||'')}</td></tr>
      <tr><th>직급</th><td>${psE(emp.position||emp.job_desc||'')}</td><th>입사일</th><td>${psE(emp.hire_date||'')}</td></tr></table>
    <div class="ps-sub">임금 지급 세부내역 및 공제내역</div>
    <table class="ps-t"><thead><tr><th>지급</th><th>지급 금액(원)</th><th>공제</th><th>공제 금액(원)</th></tr></thead><tbody>${body}
      <tr class="tot"><td>지급액 계</td><td class="n">${psW(res.grossTotal)}</td><td>공제액 계</td><td class="n">${psW(res.dedTotal)}</td></tr>
      <tr class="net"><td colspan="3">실수령 액</td><td class="n">${psW(res.net)}</td></tr></tbody></table>
    <table class="ps-t ps-hours"><thead><tr><th>통상시급</th><th>연장시간<br>(고정+변동)</th><th>야간근무시수<br>(고정+변동)</th><th>휴일근무시수<br>(고정+변동)</th><th>휴일연장근무시수<br>(고정+변동)</th><th>연차수당시간<br>(고정)</th><th>근태공제<br>(일수)</th></tr></thead>
      <tbody><tr><td class="n">${psW(res.hourly)}</td><td>${hh(o.ext, res.ot.ext)}</td><td>${hh(o.night, res.ot.night)}</td><td>${hh(o.hol, res.ot.hol)}</td><td>${hh(o.holext, res.ot.holext)}</td><td>${leaveHours}</td><td>${Number((inp||{}).absentDays||0)}</td></tr></tbody></table>
    <table class="ps-t ps-how"><thead><tr><th>공제항목</th><th>산출방법</th></tr></thead><tbody>
      <tr><td>연장수당</td><td>연장근무시간수 × 통상시급 × 1.5</td></tr>
      <tr><td>야간근무수당</td><td>야간근무시수 × 통상시급 × 0.5</td></tr>
      <tr><td>고정휴일수당</td><td>휴일근무시간수 × 통상시급 × 1.5</td></tr>
      <tr><td>고정휴일연장수당</td><td>휴일연장근무시간수 × 통상시급 × 2.0</td></tr>
      <tr><td>연차수당</td><td>연차수당시간수 × 통상시급</td></tr>
      <tr><td>근태공제</td><td>월 급여 계 / 당월 총일수 × 근태공제일수</td></tr>
      <tr><td>4대보험</td><td>건강보험·장기요양·고용보험은 과세급액 기준 요율, 국민연금은 공단 고지액</td></tr></tbody></table>
  </div>`;
}

/* ----- 인쇄 / 엑셀 ----- */
function psPrintOne(){
  const id = PS.editId; if(!id) return;
  const r = PS.rows[id];
  document.getElementById('psPrintArea').innerHTML = psSlipHtml(r.emp, psCalc(id), r.inputs);
  psDoPrint(`${PS.ym}_급여명세서_${r.emp.name}`);
}
function psPrintAll(){
  const ids = Object.keys(PS.rows); if(ids.length===0) return;
  document.getElementById('psPrintArea').innerHTML = ids.map(id=>psSlipHtml(PS.rows[id].emp, psCalc(id), PS.rows[id].inputs)).join('');
  psDoPrint(`${PS.ym}_급여명세서_전체`);
}
function psDoPrint(title){
  const old = document.title; document.title = title;
  document.body.classList.add('printing-slip');
  window.print();
  setTimeout(()=>{ document.title = old; }, 500);
}
window.addEventListener('afterprint', ()=>{ document.body.classList.remove('printing-slip'); });

function psExportLedger(){
  const ids = Object.keys(PS.rows); if(ids.length===0) return;
  const results = ids.map(id=>({ emp:PS.rows[id].emp, res:psCalc(id) }));
  const payNames = [], dedNames = [];
  results.forEach(({res})=>{ res.pays.forEach(p=>{ if(!payNames.includes(p.name)) payNames.push(p.name); }); res.deds.forEach(d=>{ if(!dedNames.includes(d.name)) dedNames.push(d.name); }); });
  const head = ['NO','이름','입사일','퇴사일','부서','직책','산정일수','통상시급', ...payNames, '지급합계','비과세','과세급액', ...dedNames, '공제합계','차인지급액','확인사항'];
  const aoa = [[`${psCompanyName()} ${PS.ym.replace('-','년 ')}월 급여대장`], [], head];
  results.forEach(({emp,res},i)=>{
    aoa.push([i+1, emp.name, emp.hire_date||'', emp.retire_date||'', emp.department||'', emp.position||'', `${res.days}/${res.totalDays}`, res.hourly,
      ...payNames.map(n=>(res.pays.find(p=>p.name===n)||{}).amount ?? 0), res.grossTotal, res.nonTax, res.taxable,
      ...dedNames.map(n=>(res.deds.find(d=>d.name===n)||{}).amount ?? 0), res.dedTotal, res.net, res.warnings.join(' / ')]);
  });
  const total = ['', `총 ${results.length}명`, '', '', '', '', '', ''];
  for(let c=8;c<head.length-1;c++) total.push(aoa.slice(3).reduce((s,r)=>s+(Number(r[c])||0),0));
  aoa.push(total);
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = head.map((h,i)=>({ wch: i<2?8: (i<8?12:13) }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, '급여대장');
  XLSX.writeFile(wb, `${psCompanyName().replace('㈜','')}_${PS.ym}_급여대장.xlsx`);
}

/* ----- 신규/변경 직원 NET 역산 설계 ----- */
function psRenderDesignHint(){
  const has = (typeof HR_TAX_TABLE !== 'undefined' && HR_TAX_TABLE);
  document.getElementById('psDesignNote').textContent = has ? '' : '소득세 간이세액표가 등록되면 사용할 수 있습니다.';
  document.getElementById('psDesignBtn').disabled = !has;
}
function psDesign(){
  const g = id => psNum(document.getElementById(id).value);
  const net = g('psdNet'); if(!net){ alert('목표 실수령액을 입력해 주세요.'); return; }
  const r = plDesignFromNet(net, { ext:g('psdExt'), hol:g('psdHol'), night:g('psdNight'), leaveH:g('psdLeave'), meal:g('psdMeal'), deps:g('psdDeps')||1, children:g('psdKids'), pension:document.getElementById('psdPension').value ? g('psdPension') : undefined, ym:PS.ym||undefined }, psTax);
  const box = document.getElementById('psdResult');
  if(!r){ box.innerHTML = '<div class="notice info">소득세 표가 없어 계산할 수 없습니다.</div>'; return; }
  const minNote = r.hourly <= PAYROLL_RATES.minWageHourly ? `<div class="small-note">통상시급이 최저임금(${psW(PAYROLL_RATES.minWageHourly)}원)에 맞춰져 고정연장 시간이 ${r.hours.ext.toFixed(2)}시간으로 조정되었습니다.</div>` : '';
  box.innerHTML = `<div class="result-box">세전 월급여 <b class="big">${psW(r.monthly)}원</b> (연봉 ${psW(r.monthly*12)}원) · 통상시급 <b>${psW(r.hourly)}원</b>
    <div style="margin-top:6px;">${r.items.map(x=>`${psE(x.name)} ${psW(x.amount)}원`).join(' · ')}</div>
    <div style="margin-top:6px;">공제 합계 ${psW(r.result.dedTotal)}원 → 실수령 <b>${psW(r.result.net)}원</b></div>${minNote}
    <div class="small-note" style="margin-top:6px;">이 항목들을 직원 관리의 "근로조건·급여 구성항목"에 입력하면 매월 자동 반영됩니다.</div></div>`;
}
