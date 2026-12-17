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
    const carry = { deps:p.deps, children:p.children, baseHours:p.baseHours, ovPension:p.ovPension, biz:p.biz, bizBasis:p.bizBasis, bizAmount:p.bizAmount };
    PS.rows[emp.id] = { emp, saved: !!s, inputs: s ? (s.inputs || {}) : carry, payDate: s ? s.pay_date : null };
  });
  PS.payDate = (Object.values(PS.rows).find(r=>r.payDate)||{}).payDate || psDefaultPayDate(ym);
  document.getElementById('psPayDate').value = PS.payDate;
  psRenderTable();
}
/* ----- 사업소득자(3.3% 원천징수) 계산 ----- */
const PS_BIZ_TAX = 0.03;          // 소득세 3%
const PS_BIZ_LOCAL = 0.1;         // 지방소득세 = 소득세의 10% (합계 3.3%)
function psBizTaxes(gross){ const tax = plFloor10(gross * PS_BIZ_TAX); return { tax, local: plFloor10(tax * PS_BIZ_LOCAL) }; }
function psIsBiz(inp){ return Number((inp||{}).biz) === 1; }
function psCalcBiz(emp, ym, inp){
  inp = inp || {};
  const amount = Math.max(0, Math.round(psNum(inp.bizAmount)));
  let gross = amount;
  if(Number(inp.bizBasis) !== 2 && amount > 0){           // 실수령액 기준 → 세전 지급액 역산(10원 단위)
    gross = Math.max(0, Math.floor(amount / 0.967 / 10) * 10 - 50);
    while(true){ const t = psBizTaxes(gross); if(gross - t.tax - t.local >= amount) break; gross += 10; }
  }
  const t = psBizTaxes(gross);
  const tax = inp.ovTax !== undefined && inp.ovTax !== '' ? Math.round(psNum(inp.ovTax)) : t.tax;
  const local = inp.ovLocal !== undefined && inp.ovLocal !== '' ? Math.round(psNum(inp.ovLocal)) : t.local;
  const warnings = [];
  if(!amount) warnings.push('사업소득 금액을 입력해 주세요.');
  const deds = [{ name:'소득세', amount:tax }, { name:'지방소득세', amount:local }];
  const dedTotal = tax + local;
  return { ym, biz:true, hourly:0, days:0, totalDays:0, pays:[{ name:'기본급', amount:gross }], grossTotal:gross, nonTax:0, taxable:gross,
           deds, dedTotal, net:gross - dedTotal, pensionSuggest:0, taxAuto:t.tax, warnings,
           ot:{ ext:0, night:0, hol:0, holext:0 }, fixedSum:0, otSum:0, baseHours:0 };
}
function psCalc(id){ const r = PS.rows[id]; if(psIsBiz(r.inputs)) return psCalcBiz(r.emp, PS.ym, r.inputs); return calcPayroll(r.emp, PS.ym, r.inputs, psTax); }
function psRenderTable(){
  const ids = Object.keys(PS.rows), box = document.getElementById('psBody');
  if(ids.length===0){ box.innerHTML = '<tr><td colspan="8" class="small-note">이 달에 재직한 직원이 없습니다. (직원 관리에 입사일과 급여 구성항목이 저장되어 있어야 합니다)</td></tr>'; psRenderSummary([]); return; }
  const results = [];
  box.innerHTML = ids.map(id=>{
    const r = PS.rows[id], res = psCalc(id); results.push(res);
    const needSetup = !psIsBiz(r.inputs) && psNeedsSetup(r.emp);
    const warn = needSetup ? '<span class="ps-warn">급여구성 없음</span>' : res.warnings.length ? `<span class="ps-warn" title="${psE(res.warnings.join('\n'))}">⚠ ${res.warnings.length}</span>` : '<span class="small-note">-</span>';
    return `<tr>
      <td><b>${psE(r.emp.name)}</b> <span class="small-note">${psE(r.emp.position||'')}</span>${res.biz ? ' <span class="pill review">사업소득 3.3%</span>' : ''}</td>
      <td>${res.biz ? '-' : res.days+'/'+res.totalDays+'일'}</td>
      <td>${res.biz ? '-' : psW(res.hourly)}</td>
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
  psRenderFields(inp);
  document.getElementById('psModal').classList.remove('hidden');
  psPreview();
}
// 급여 유형(근로소득 / 사업소득 3.3%) 선택 + 유형별 입력칸
function psRenderFields(inp){
  const biz = psIsBiz(inp), r = PS.rows[PS.editId];
  const sel = `<div class="ps-type" style="grid-column:1/-1;margin-bottom:6px;"><div style="font-weight:700;margin-bottom:4px;">급여 유형</div>
    <label style="display:inline-block;margin-right:14px;font-weight:400;"><input type="radio" style="width:auto;display:inline-block;margin:0 5px 0 0;vertical-align:middle" name="psType" data-k="biz" value="0" ${biz?'':'checked'} onchange="psTypeChanged()"> 근로소득 (4대보험·간이세액)</label>
    <label style="display:inline-block;font-weight:400;"><input type="radio" style="width:auto;display:inline-block;margin:0 5px 0 0;vertical-align:middle" name="psType" data-k="biz" value="1" ${biz?'checked':''} onchange="psTypeChanged()"> 사업소득 (3.3% 공제)</label></div>`;
  if(biz){
    const basis = Number(inp.bizBasis) === 2 ? 2 : 1;
    const hint = r && r.emp && Number(r.emp.salary) > 0 ? `직원 정보 실수령 ${psW(r.emp.salary)}원` : '';
    document.getElementById('psFields').innerHTML = sel +
      `<div style="grid-column:1/-1;"><div style="font-weight:700;margin-bottom:4px;">금액 입력 기준</div>
        <label style="display:inline-block;margin-right:14px;font-weight:400;"><input type="radio" style="width:auto;display:inline-block;margin:0 5px 0 0;vertical-align:middle" name="psBasis" data-k="bizBasis" value="1" ${basis===1?'checked':''} onchange="psPreview()"> 실수령액 기준 (세전 자동 계산)</label>
        <label style="display:inline-block;font-weight:400;"><input type="radio" style="width:auto;display:inline-block;margin:0 5px 0 0;vertical-align:middle" name="psBasis" data-k="bizBasis" value="2" ${basis===2?'checked':''} onchange="psPreview()"> 세전 지급액 기준</label></div>
      <label class="field" style="grid-column:1/-1;">금액(원)<input type="number" step="any" data-k="bizAmount" value="${inp.bizAmount ?? ''}" placeholder="${hint}" oninput="psPreview()"></label>
      <div class="small-note" style="grid-column:1/-1;">소득세 3%(10원 미만 절사) + 지방소득세 0.3%(소득세의 10%, 10원 미만 절사)를 공제합니다. 4대보험은 공제하지 않습니다.</div>`;
    document.getElementById('psOverrides').innerHTML = [['ovTax','소득세(직접 입력)'],['ovLocal','지방소득세(직접 입력)']].map(([k,label])=>
      `<label class="field">${label}<input type="number" step="any" data-k="${k}" value="${inp[k] ?? ''}" placeholder="비우면 자동" oninput="psPreview()"></label>`).join('');
    document.getElementById('psSetup').innerHTML = ''; PS_SETUP = null;
  } else {
    document.getElementById('psFields').innerHTML = sel + PS_FIELDS.map(([k,label,ph])=>
      `<label class="field">${label}<input type="number" step="any" data-k="${k}" value="${inp[k] ?? ''}" placeholder="${ph}" oninput="psPreview()"></label>`).join('');
    document.getElementById('psOverrides').innerHTML = PS_OVERRIDES.map(([k,label])=>
      `<label class="field">${label}<input type="number" step="any" data-k="${k}" value="${inp[k] ?? ''}" placeholder="비우면 자동" oninput="psPreview()"></label>`).join('');
    psRenderSetup();
  }
}
function psTypeChanged(){
  const r = PS.rows[PS.editId]; if(!r) return;
  const cur = psReadInputs(), keep = { ovTax:cur.ovTax, ovLocal:cur.ovLocal };
  const next = psIsBiz(cur) ? { biz:1, bizBasis:cur.bizBasis || r.inputs.bizBasis || 1, bizAmount:cur.bizAmount ?? r.inputs.bizAmount }
                            : { deps:cur.deps, children:cur.children, baseHours:cur.baseHours };
  Object.keys(next).forEach(k=>{ if(next[k] === undefined) delete next[k]; });
  r.inputs = next;
  psRenderFields(r.inputs); psPreview();
}
/* ----- 급여 구성(설계명부)이 없는 직원: 실수령액으로 역산해 직원 정보에 저장 ----- */
function psNeedsSetup(emp){
  const items = Array.isArray(emp.pay_items) ? emp.pay_items.filter(x=>x && Number(x.amount)>0) : [];
  return items.length === 0 && !(Number(emp.monthly_pay) > 0);
}
let PS_SETUP = null;
// 급여 구성 변경: 실수령액·근로시간을 고르면 현재 계산 방식 그대로 세전 급여와 구성항목을 자동 계산해 직원 정보에 저장
function psRenderSetup(){
  const box = document.getElementById('psSetup'); PS_SETUP = null;
  const r = PS.rows[PS.editId], emp = r.emp, inp = r.inputs || {};
  const need = psNeedsSetup(emp);
  const o = emp.fixed_ot || {};
  const items = Array.isArray(emp.pay_items) ? emp.pay_items : [];
  const meal = (items.find(x=>String(x.name).includes('식대')) || {}).amount;
  const leaveAmt = items.filter(x=>/연차수당/.test(String(x.name)) && !String(x.name).includes('미사용')).reduce((sum,x)=>sum+Number(x.amount||0),0);
  const res0 = need ? null : calcPayroll(emp, PS.ym, { baseHours: inp.baseHours }, psTax);
  const leaveH = res0 && res0.hourly && leaveAmt ? Math.round(leaveAmt/res0.hourly*2)/2 : 10;
  const has = (typeof HR_TAX_TABLE !== 'undefined' && HR_TAX_TABLE);
  const head = need
    ? '<b>이 직원은 급여 구성(기본급·고정수당)이 저장되어 있지 않아 명세서가 0원으로 나옵니다.</b><br>실수령액과 근로시간을 고르면 급여 구성을 자동 계산해 직원 정보에 저장합니다.'
    : '<b>급여가 바뀌었나요?</b> 실수령액과 고정 근로시간을 고르면 현재 계산 방식 그대로 세전 급여·기본급·고정수당을 다시 계산합니다.';
  const form = `<div class="ps-fields" style="margin-top:8px;">
      <label class="field">실수령액(원)<input type="number" id="pssNet" value="${Number(emp.salary)||''}"></label>
      <label class="field">식대(비과세, 원)<input type="number" id="pssMeal" value="${meal ?? 200000}"></label>
      <label class="field">월 소정근로시간<input type="number" step="any" id="pssBase" value="${inp.baseHours || 209}"></label>
      <label class="field">연차수당(시간)<input type="number" step="any" id="pssLeave" value="${leaveH}"></label>
      <label class="field">고정연장(시간)<input type="number" step="any" id="pssExt" value="${o.ext ?? 43.45}"></label>
      <label class="field">고정휴일(시간)<input type="number" step="any" id="pssHol" value="${o.hol ?? 8}"></label>
      <label class="field">고정야간(시간)<input type="number" step="any" id="pssNight" value="${o.night ?? 0}"></label>
      <label class="field">고정휴일연장(시간)<input type="number" step="any" id="pssHolext" value="${o.holext ?? 0}"></label>
    </div>
    <button class="btn primary sm" style="margin-top:8px;" onclick="psSetupRun()" ${has?'':'disabled'}>계산하기</button>
    <div id="pssResult" style="margin-top:8px;"></div>`;
  box.innerHTML = need
    ? `<div class="notice info" style="margin-bottom:10px;">${head}${form}</div>`
    : `<details class="lc-rule" style="margin-bottom:10px;"><summary>급여 구성 변경 (실수령액·근로시간 선택 → 자동 계산)</summary><div class="notice info" style="margin-top:6px;">${head}${form}</div></details>`;
}
function psSetupRun(){
  const g = id => psNum(document.getElementById(id).value);
  const r = PS.rows[PS.editId], inp = r.inputs || {};
  const net = g('pssNet'); if(!net){ alert('실수령액을 입력해 주세요.'); return; }
  const base = g('pssBase') || 209;
  const d = plDesignFromNet(net, { ext:g('pssExt'), hol:g('pssHol'), night:g('pssNight'), holext:g('pssHolext'), leaveH:g('pssLeave'), meal:g('pssMeal'),
    baseHours: base, deps: inp.deps || 1, children: inp.children || 0, pension: inp.ovPension, ym: PS.ym }, psTax);
  const out = document.getElementById('pssResult');
  if(!d){ out.innerHTML = '<div class="small-note">계산하지 못했습니다.</div>'; return; }
  d.net = net; d.baseHours = base; PS_SETUP = d;
  const cut = d.hours.ext + 0.005 < g('pssExt') ? `<div class="small-note">통상시급이 기준시급(${psW(PAYROLL_RATES.designWageHourly||PAYROLL_RATES.minWageHourly)}원)에 맞춰져 고정연장이 ${d.hours.ext.toFixed(2)}시간으로 조정되었습니다.</div>` : '';
  out.innerHTML = `세전 월급여 <b>${psW(d.monthly)}원</b> (연봉 ${psW(d.monthly*12)}원) · 통상시급 <b>${psW(d.hourly)}원</b> · 공제 ${psW(d.result.dedTotal)}원 → 실수령 <b>${psW(d.result.net)}원</b><br>
    ${d.items.map(x=>psE(x.name)+' '+psW(x.amount)+'원').join(' · ')}${cut}
    <div class="small-note">국민연금은 아래 "공단 고지액"을 입력했으면 그 값, 아니면 추정값으로 계산됩니다. 공제대상 가족 수는 위 입력값을 씁니다.</div>
    <button class="btn green sm" style="margin-top:6px;" onclick="psSetupSave()">이 구성을 직원 정보에 저장</button>`;
}
async function psSetupSave(){
  if(!PS_SETUP) return;
  const id = PS.editId, r = PS.rows[id], d = PS_SETUP, h = d.hours;
  if(!confirm('직원 정보의 급여 구성과 실수령액을 이 값으로 바꿀까요? (이미 저장한 달의 기록은 "저장"을 다시 눌러야 바뀝니다)')) return;
  try{
    const saved = await hrSaveEmployee({ id, salary:d.net, monthly_pay:d.monthly, annual_salary:d.monthly*12,
      fixed_ot:{ ext:Math.round(h.ext*10000)/10000, night:h.night, hol:h.hol, holext:h.holext }, pay_items:d.items });
    r.emp = { ...r.emp, ...saved };
    const i = EMPLOYEES.findIndex(e=>e.id===id); if(i>=0) EMPLOYEES[i] = { ...EMPLOYEES[i], ...saved };
    const bi = document.querySelector('#psModal [data-k="baseHours"]'); if(bi) bi.value = d.baseHours;
    r.inputs = psReadInputs();
    psRenderSetup(); psPreview(); psRenderTable();
    document.getElementById('psSetup').insertAdjacentHTML('afterbegin', '<div class="notice info" style="margin-bottom:8px;">직원 정보에 저장했습니다. 이 달 명세서에 반영하려면 아래 "저장"을 눌러 주세요.</div>');
  } catch(e){ alert('직원 정보 저장 실패: '+e.message); console.error(e); }
}
function psClose(){ document.getElementById('psModal').classList.add('hidden'); PS.editId = null; }
function psReadInputs(){
  const out = {};
  document.querySelectorAll('#psModal [data-k]').forEach(el=>{ if(el.type === 'radio' && !el.checked) return; const v = el.value.trim(); if(v !== '') out[el.dataset.k] = psNum(v); });
  return out;
}
function psPreview(){
  if(!PS.editId) return;
  const r = PS.rows[PS.editId]; r.inputs = psReadInputs();
  const res = psCalc(PS.editId);
  const placeholderTax = res.taxAuto === null ? '직접 입력 필요' : psW(res.taxAuto);
  const tx = document.querySelector('#psModal [data-k="ovTax"]'); if(tx) tx.placeholder = '비우면 자동 · ' + placeholderTax;
  const lc = document.querySelector('#psModal [data-k="ovLocal"]'); if(lc && res.biz) lc.placeholder = '비우면 자동 · ' + psW(psBizTaxes(res.grossTotal).local);
  const pn = document.querySelector('#psModal [data-k="ovPension"]'); if(pn) pn.placeholder = '비우면 자동 · 추정 ' + psW(res.pensionSuggest);
  const prorateInfo = (!res.biz && res.days < res.totalDays) ? `<div class="notice info" style="margin-bottom:8px;">📅 입사·퇴사월 일할 계산: 이 달 ${res.days}/${res.totalDays}일만 지급합니다. 직원 정보의 월 기준 실수령은 <b>${psW(r.emp.salary)}원</b>(세전 ${psW(r.emp.monthly_pay)}원)이고, 이 달 명세서는 일할 적용되어 <b>${psW(res.net)}원</b>입니다.</div>` : '';
  document.getElementById('psWarn').innerHTML = prorateInfo + res.warnings.map(w=>`<div class="ps-warnline">⚠ ${psE(w)}</div>`).join('');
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
    body += `<tr><td>${p ? psE(p.name) : '&nbsp;'}</td><td class="n">${p ? psW(p.amount) : '&nbsp;'}</td><td>${d ? psE(d.name) : '&nbsp;'}</td><td class="n">${d ? psW(d.amount) : '&nbsp;'}</td></tr>`;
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
      <tr><th>직급</th><td>${psE(emp.position||emp.job_desc||'')}</td><th>입사일</th><td>${res.biz ? '' : psE(emp.hire_date||'')}</td></tr></table>
    <div class="ps-sub">임금 지급 세부내역 및 공제내역</div>
    <table class="ps-t"><thead><tr><th>지급</th><th>지급 금액(원)</th><th>공제</th><th>공제 금액(원)</th></tr></thead><tbody>${body}
      <tr class="tot"><td>지급액 계</td><td class="n">${psW(res.grossTotal)}</td><td>공제액 계</td><td class="n">${psW(res.dedTotal)}</td></tr>
      <tr class="net"><td colspan="3">실수령 액</td><td class="n">${psW(res.net)}</td></tr></tbody></table>
    ${res.biz ? `<table class="ps-t ps-how"><thead><tr><th>공제항목</th><th>산출방법</th></tr></thead><tbody>
      <tr><td>소득세</td><td>지급액 × 3% (10원 미만 절사)</td></tr>
      <tr><td>지방소득세</td><td>소득세 × 10% (10원 미만 절사)</td></tr>
      <tr><td>비고</td><td>사업소득 원천징수(3.3%) — 4대보험 공제 없음</td></tr></tbody></table>` : `<table class="ps-t ps-hours"><thead><tr><th>통상시급</th><th>연장시간<br>(고정+변동)</th><th>야간근무시수<br>(고정+변동)</th><th>휴일근무시수<br>(고정+변동)</th><th>휴일연장근무시수<br>(고정+변동)</th><th>연차수당시간<br>(고정)</th><th>근태공제<br>(일수)</th></tr></thead>
      <tbody><tr><td class="n">${psW(res.hourly)}</td><td>${hh(o.ext, res.ot.ext)}</td><td>${hh(o.night, res.ot.night)}</td><td>${hh(o.hol, res.ot.hol)}</td><td>${hh(o.holext, res.ot.holext)}</td><td>${leaveHours}</td><td>${Number((inp||{}).absentDays||0)}</td></tr></tbody></table>
    <table class="ps-t ps-how"><thead><tr><th>공제항목</th><th>산출방법</th></tr></thead><tbody>
      <tr><td>연장수당</td><td>연장근무시간수 × 통상시급 × 1.5</td></tr>
      <tr><td>야간근무수당</td><td>야간근무시수 × 통상시급 × 0.5</td></tr>
      <tr><td>고정휴일수당</td><td>휴일근무시간수 × 통상시급 × 1.5</td></tr>
      <tr><td>고정휴일연장수당</td><td>휴일연장근무시간수 × 통상시급 × 2.0</td></tr>
      <tr><td>연차수당</td><td>연차수당시간수 × 통상시급</td></tr>
      <tr><td>근태공제</td><td>월 급여 계 / 당월 총일수 × 근태공제일수</td></tr>
      <tr><td>4대보험</td><td>건강보험·장기요양·고용보험은 과세급액 기준 요율, 국민연금은 공단 고지액</td></tr></tbody></table>`}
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
    aoa.push([i+1, emp.name, res.biz ? '' : (emp.hire_date||''), res.biz ? '' : (emp.retire_date||''), emp.department||'', emp.position||'', `${res.days}/${res.totalDays}`, res.hourly,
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
  const minNote = r.hourly <= (PAYROLL_RATES.designWageHourly||PAYROLL_RATES.minWageHourly) ? `<div class="small-note">통상시급이 기준시급(${psW(PAYROLL_RATES.designWageHourly||PAYROLL_RATES.minWageHourly)}원)에 맞춰져 고정연장 시간이 ${r.hours.ext.toFixed(2)}시간으로 조정되었습니다.</div>` : '';
  box.innerHTML = `<div class="result-box">세전 월급여 <b class="big">${psW(r.monthly)}원</b> (연봉 ${psW(r.monthly*12)}원) · 통상시급 <b>${psW(r.hourly)}원</b>
    <div style="margin-top:6px;">${r.items.map(x=>`${psE(x.name)} ${psW(x.amount)}원`).join(' · ')}</div>
    <div style="margin-top:6px;">공제 합계 ${psW(r.result.dedTotal)}원 → 실수령 <b>${psW(r.result.net)}원</b></div>${minNote}
    <div class="small-note" style="margin-top:6px;">이 항목들을 직원 관리의 "근로조건·급여 구성항목"에 입력하면 매월 자동 반영됩니다.</div></div>`;
}

/* =====================================================================
 * 급여대장 엑셀(노무사 양식 "대장" 시트)에서 직원별 급여 구성 가져오기
 *  - 급여 구성(기본급·고정수당), 고정 연장/야간/휴일 시간, 소정근로시간,
 *    소득세 공제 가족수·자녀수, 국민연금 고지액을 읽어 직원 정보에 반영합니다.
 *  - 반영하면 그 달 급여도 같이 저장되어, 다음 달에 가족수·국민연금이 이어집니다.
 * ===================================================================== */
let PS_IMP = null;
function psColLetters(from, to){
  const toN = s => s.split('').reduce((n,c)=>n*26+c.charCodeAt(0)-64, 0);
  const toS = n => { let s=''; while(n>0){ const m=(n-1)%26; s=String.fromCharCode(65+m)+s; n=Math.floor((n-1)/26); } return s; };
  const out = []; for(let i=toN(from); i<=toN(to); i++) out.push(toS(i)); return out;
}
function psSerialToYmd(v){
  if(v === null || v === undefined || v === '') return null;
  if(typeof v === 'number' && v > 20000){ const d = XLSX.SSF.parse_date_code(v); return `${d.y}-${String(d.m).padStart(2,'0')}-${String(d.d).padStart(2,'0')}`; }
  if(typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0,10);
  return null;
}
async function psImportFile(input){
  const f = input.files && input.files[0]; if(!f) return;
  const box = document.getElementById('psImpResult');
  try{
    const wb = XLSX.read(await f.arrayBuffer(), { type:'array' });
    const ws = wb.Sheets['대장'] || wb.Sheets[wb.SheetNames[0]];
    const v = a => { const c = ws[a]; return c ? c.v : null; };
    const num = a => Number(v(a)) || 0;
    if(!String(v('B4')||'').includes('이름')) throw new Error('노무사 급여대장 양식("대장" 시트, B4 = 이름)이 아닙니다.');
    const ym = (psSerialToYmd(v('X1')) || psSerialToYmd(v('E2')) || '').slice(0,7);
    if(!ym) throw new Error('급여 귀속월(X1 칸)을 읽지 못했습니다.');
    const itemCols = [...psColLetters('X','AJ'), ...psColLetters('AX','AZ')]
      .map(c=>[c, String(v(c+'5')||'').replace(/\s+/g,'')]).filter(([c,n])=>n && !n.includes('지급합계'));
    const rows = [];
    for(let r=6; r<=60; r++){
      const name = String(v('B'+r)||'').trim();
      if(!name || /^총|명$/.test(name)) { if(/^총/.test(name)) break; if(!name) continue; }
      if(!v('D'+r)) continue;
      const items = itemCols.map(([c,n])=>({ name:n, amount: Math.round(num(c+r)) })).filter(x=>x.amount > 0);
      const prorated = String(v('V'+r)||'').toLowerCase() === 'y';
      rows.push({
        name, prorated, days: num('W'+r),
        hire: psSerialToYmd(v('D'+r)), retire: (typeof v('E'+r)==='number' && v('E'+r) > 20000) ? psSerialToYmd(v('E'+r)) : null,
        items, monthly: Math.round(num('T'+r)), annual: Math.round(num('S'+r)),
        ot: { ext:num('I'+r), night:num('J'+r), hol:num('K'+r), holext:num('L'+r) },
        baseHours: num('H'+r) || 209, deps: num('CB'+r) || 1, children: num('CC'+r), pension: num('BE'+r),
        led: { gross:num('BA'+r), tax:num('BC'+r), local:num('BD'+r), pen:num('BE'+r), health:num('BF'+r), long:num('BG'+r), emp:num('BH'+r), ded:num('BY'+r), net:num('BZ'+r), hourly:num('U'+r) }
      });
    }
    // 직원 이름으로 연결
    const [y,m] = ym.split('-').map(Number), totalDays = new Date(y, m, 0).getDate();
    rows.forEach(r=>{
      r.emp = EMPLOYEES.find(e=>e.name === r.name) || null;
      if(r.prorated && r.days > 0){ // 일할 계산된 달이면 한 달 치로 환산
        r.items = r.items.map(x=>({ ...x, amount: Math.round(x.amount * totalDays / r.days) }));
        r.monthly = Math.round(r.monthly * totalDays / r.days); r.annual = r.monthly * 12;
      }
      r.skip = !r.emp ? '직원 관리에 없음' : (r.items.length===0 ? '급여 항목 없음' : '');
    });
    PS_IMP = { ym, rows };
    psRenderImport();
  } catch(e){ box.innerHTML = `<div class="notice info">읽지 못했습니다: ${psE(e.message)}</div>`; console.error(e); }
  input.value = '';
}
function psRenderImport(){
  const { ym, rows } = PS_IMP, box = document.getElementById('psImpResult');
  const ok = rows.filter(r=>!r.skip);
  box.innerHTML = `<div class="small-note" style="margin:8px 0;">${ym.replace('-','년 ')}월 급여대장 · 반영 가능 ${ok.length}명 / 건너뜀 ${rows.length-ok.length}명</div>
    <div style="overflow-x:auto;"><table class="wide-table"><thead><tr><th>이름</th><th>월 급여(세전)</th><th>급여 구성</th><th>고정 연장/야간/휴일/휴일연장</th><th>소정시간</th><th>가족·자녀</th><th>국민연금</th><th>상태</th></tr></thead><tbody>${
    rows.map(r=>`<tr><td>${psE(r.name)}</td><td style="text-align:right;">${psW(r.monthly)}</td>
      <td style="font-size:12px;">${r.items.map(x=>psE(x.name)+' '+psW(x.amount)).join('<br>')}</td>
      <td>${r.ot.ext}/${r.ot.night}/${r.ot.hol}/${r.ot.holext}</td><td>${r.baseHours}</td><td>${r.deps}·${r.children}</td><td style="text-align:right;">${psW(r.pension)}</td>
      <td>${r.skip ? `<span class="pill caution">${psE(r.skip)}</span>` : '<span class="pill pass">반영</span>'}</td></tr>`).join('')}</tbody></table></div>
    <button class="btn primary" style="margin-top:10px;" onclick="psImportApply()" ${ok.length?'':'disabled'}>직원 정보에 반영하고 ${ym.replace('-','년 ')}월 급여 저장</button>
    <div class="small-note" style="margin-top:6px;">반영하면 직원 관리의 급여 구성·고정시간이 위 값으로 바뀝니다(실수령액 등 다른 정보는 그대로). 입·퇴사로 일할 계산된 직원은 한 달 치로 환산해 저장하고, 그 달 세금·보험은 급여대장 금액을 그대로 옮깁니다.</div>`;
}
async function psImportApply(){
  if(!PS_IMP) return;
  const { ym, rows } = PS_IMP, ok = rows.filter(r=>!r.skip);
  if(!confirm(`${ok.length}명의 급여 구성을 직원 정보에 반영할까요? (기존 급여 구성은 덮어씁니다)`)) return;
  try{
    const payRows = [];
    for(const r of ok){
      const saved = await hrSaveEmployee({ id:r.emp.id, monthly_pay:r.monthly, annual_salary:r.annual || r.monthly*12, fixed_ot:r.ot, pay_items:r.items });
      Object.assign(r.emp, saved);
      const inputs = { deps:r.deps, children:r.children, baseHours:r.baseHours, ovPension:r.pension };   // 공단 고지액(0원 포함)을 그대로 사용
      const di = plDaysInfo(r.emp, ym);
      if(r.prorated || di.days < di.totalDays){   // 입·퇴사 일할 달: 세금·보험은 급여대장 금액 그대로
        Object.assign(inputs, { ovTax:r.led.tax, ovLocal:r.led.local, ovPension:r.led.pen, ovHealth:r.led.health, ovLong:r.led.long, ovEmp:r.led.emp });
      }
      let res = calcPayroll(r.emp, ym, inputs, psTax);
      const dPay = Math.round(r.led.gross - res.grossTotal);       // 변동수당·정산 등 급여대장과의 차이는 기타 항목으로 맞춤
      if(Math.abs(dPay) > 11) inputs.otherPay = dPay;
      res = calcPayroll(r.emp, ym, inputs, psTax);
      const dDed = Math.round(r.led.ded - res.dedTotal);
      if(Math.abs(dDed) > 11) inputs.otherDed = dDed;
      res = calcPayroll(r.emp, ym, inputs, psTax);
      payRows.push({ employee_id:r.emp.id, ym, pay_date: psDefaultPayDate(ym), inputs, result:{ ...res, savedAt:new Date().toISOString() } });
    }
    await hrUpsertPayroll(payRows);
    document.getElementById('psImpResult').innerHTML = `<div class="notice info">${ok.length}명 반영 완료. 아래 목록에서 ${ym.replace('-','년 ')}월 명세서를 확인하세요.</div>`;
    PS_IMP = null;
    if(document.getElementById('psMonth').value !== ym) document.getElementById('psMonth').value = ym;
    await psLoad();
  } catch(e){ alert('반영 실패: '+e.message); console.error(e); }
}
