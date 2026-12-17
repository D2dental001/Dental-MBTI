/* =====================================================================
 * 급여 계산 엔진 (임직원 관리 OS · 급여명세서)
 *  - 화면(hr-dashboard.html)과 시험(node) 양쪽에서 쓰도록 별도 파일로 분리했습니다.
 *  - 2026년 기준 요율. 요율이 바뀌면 PAYROLL_RATES 만 고치면 됩니다.
 *  - 소득세는 국세청 근로소득 간이세액표(tax-table.js)가 있으면 자동 조회하고,
 *    없으면 null 을 돌려주어 화면에서 직접 입력하게 합니다.
 * ===================================================================== */
const PAYROLL_RATES = {
  year: 2026,
  minWageHourly: 10320,      // 2026년 최저임금(시급) — 법정 최저임금 경고 기준
  designWageHourly: 10700,   // 급여·근로계약 설계 기준시급(2027년 인상 예상분 반영, 2026-12 대표 지정)
  monthlyHours: 209,         // 월 소정근로시간(주 40시간 + 주휴 포함)
  pension: 0.0475,           // 국민연금 근로자 부담 (기준소득월액 천원 미만 절사)
  health: 0.03595,           // 건강보험 근로자 부담
  longterm: 0.1314,          // 장기요양: 건강보험료의 13.14%
  employment: 0.009,         // 고용보험 근로자 부담
  mealFreeLimit: 200000,     // 식대 비과세 한도(월)
  otherFreeLimit: 200000,    // 연구활동비·보육수당 비과세 한도(월)
  multi: { ext: 1.5, night: 0.5, hol: 1.5, holext: 2.0 }  // 가산 배율 (야간은 가산분 0.5)
};
// 시급 계산에서 "고정수당(통상임금 제외 항목)"으로 보는 이름
const PAYROLL_OT_NAMES = ['고정연장','고정야간','고정휴일연장','고정휴일','연차수당'];
function plIsOtItem(name){ return PAYROLL_OT_NAMES.some(k=>String(name||'').replace(/\s/g,'').includes(k)); }
function plFloor10(x){ return Math.floor((x + 0.02) / 10) * 10; }   // 원 단위 반올림 오차(0.02원)는 무시
function plRound10(x){ return Math.round(x / 10) * 10; }
function plPad2(n){ return String(n).padStart(2,'0'); }

// 해당 월의 산정일수(입·퇴사 일할). ym = 'YYYY-MM'
function plDaysInfo(emp, ym){
  const [y,m] = ym.split('-').map(Number);
  const total = new Date(y, m, 0).getDate();
  const first = `${ym}-01`, last = `${ym}-${plPad2(total)}`;
  let s = 1, e = total;
  if(emp.hire_date && emp.hire_date > first && emp.hire_date <= last) s = Number(emp.hire_date.slice(8,10));
  if(emp.retire_date && emp.retire_date >= first && emp.retire_date < last) e = Number(emp.retire_date.slice(8,10));
  let days = e - s + 1;
  if(emp.hire_date && emp.hire_date > last) days = 0;
  if(emp.retire_date && emp.retire_date < first) days = 0;
  return { total, days: Math.max(days,0) };
}
function plAge(birth, ym){
  if(!birth) return null;
  const [y,m] = ym.split('-').map(Number), [by,bm,bd] = birth.split('-').map(Number);
  let a = y - by; if(m < bm) a--; return a;
}
function plFreeLimit(name){
  const n = String(name||'');
  if(n.includes('식대')) return PAYROLL_RATES.mealFreeLimit;
  if(/연구|육아|보육/.test(n)) return PAYROLL_RATES.otherFreeLimit;
  return 0;
}

/* 한 직원의 한 달 급여 계산
 *   emp : hr_employees 행 (pay_items, fixed_ot, monthly_pay, hire_date, retire_date, birth …)
 *   inp : 이번 달 입력값 { vExt, vNight, vHol, vHolext, unusedLeaveDays, absentDays, bonus, incentive, otherPay,
 *                         otherDed, advance, overpay, deps, children, ovTax, ovLocal, ovPension, ovHealth, ovLong, ovEmp }
 *   taxFn(taxable, deps, children) -> 원 단위 소득세 또는 null(표 없음)
 */
function calcPayroll(emp, ym, inp, taxFn){
  inp = inp || {};
  const R = PAYROLL_RATES, n = v => Number(v) || 0;
  const items = (Array.isArray(emp.pay_items) ? emp.pay_items : []).filter(x=>x && x.name);
  const fixedSum = items.reduce((s,x)=>s+n(x.amount),0) || n(emp.monthly_pay);
  const otSum = items.filter(x=>plIsOtItem(x.name)).reduce((s,x)=>s+n(x.amount),0);
  const baseHours = n(inp.baseHours) > 0 ? n(inp.baseHours) : R.monthlyHours;   // 월 소정근로시간(단시간 근로자는 209보다 작음)
  // 통상시급: 설계 시 고정시간이 저장돼 있으면 "월급여 ÷ (소정시간 + 가산 환산시간)"을 반올림(노무사 계산과 동일),
  // 없으면 (월급여 − 고정수당·연차수당) ÷ 소정시간을 올림합니다.
  let hourly = 0;
  const fo = emp.fixed_ot;
  if(fixedSum > 0 && fo && fo.ext !== undefined){
    const h0 = (fixedSum - otSum) / baseHours;
    const leaveAmt = items.filter(x=>/연차수당/.test(String(x.name))).reduce((sum,x)=>sum+n(x.amount),0);
    const leaveH = leaveAmt > 0 && h0 > 0 ? Math.round(leaveAmt / h0 * 2) / 2 : 0;
    const mult = baseHours + R.multi.ext*n(fo.ext) + R.multi.night*n(fo.night) + R.multi.hol*n(fo.hol) + R.multi.holext*n(fo.holext) + leaveH;
    hourly = Math.round(fixedSum / mult);
  } else if(fixedSum > 0){
    hourly = Math.ceil((fixedSum - otSum) / baseHours - 1e-9);
  }
  const di = plDaysInfo(emp, ym), factor = di.total ? di.days / di.total : 0;

  const pays = [];   // {name, amount, free}
  items.forEach(x=>{
    const amt = Math.round(n(x.amount) * factor);
    pays.push({ name: String(x.name), amount: amt, free: Math.min(amt, plFreeLimit(x.name)) });
  });
  const vh = { ext:n(inp.vExt), night:n(inp.vNight), hol:n(inp.vHol), holext:n(inp.vHolext) };
  const vLabel = { ext:'연장근로수당', night:'야간근로수당', hol:'휴일근로수당', holext:'휴일연장근로수당' };
  Object.keys(vh).forEach(k=>{ if(vh[k]>0) pays.push({ name:vLabel[k], amount: plRound10(vh[k]*hourly*R.multi[k]), free:0 }); });
  if(n(inp.unusedLeaveDays)>0) pays.push({ name:'미사용연차수당', amount: plRound10(n(inp.unusedLeaveDays)*8*hourly), free:0 });
  if(n(inp.bonus)) pays.push({ name:'상여금', amount: Math.round(n(inp.bonus)), free:0 });
  if(n(inp.incentive)) pays.push({ name:'인센티브', amount: Math.round(n(inp.incentive)), free:0 });
  if(n(inp.otherPay)) pays.push({ name:'기타조정수당', amount: Math.round(n(inp.otherPay)), free:0 });
  // 근태공제: 월 급여 계 / 당월 총일수 × 근태일수
  const baseForAbsent = pays.reduce((s,p)=>s+p.amount,0);
  if(n(inp.absentDays)>0) pays.push({ name:'근태공제', amount: -Math.round(baseForAbsent / di.total * n(inp.absentDays)), free:0 });

  const grossTotal = pays.reduce((s,p)=>s+p.amount,0);
  const nonTax = pays.reduce((s,p)=>s+Math.max(p.free,0),0);
  const taxable = grossTotal - nonTax;

  // 4대보험 (과세급액 기준) — 직접 입력(override)이 있으면 그 값을 우선
  const age = plAge(emp.birth, ym);
  const pensionSuggest = (age !== null && age >= 60) ? 0 : plFloor10(Math.floor(Math.max(taxable,0)/1000)*1000 * R.pension);
  const healthAuto = plFloor10(Math.max(taxable,0) * R.health);
  const ov = v => (v === '' || v === null || v === undefined) ? null : Number(v);
  // 같은 달에 입사·퇴사한 경우(1개월 미만 근무) 건강보험·장기요양은 부과하지 않는 것으로 처리
  const sameMonth = emp.hire_date && emp.retire_date && emp.hire_date.slice(0,7) === ym && emp.retire_date.slice(0,7) === ym;
  const health = ov(inp.ovHealth) ?? (sameMonth ? 0 : healthAuto);
  const longterm = ov(inp.ovLong) ?? plFloor10(health * R.longterm);
  const employment = ov(inp.ovEmp) ?? plFloor10(Math.max(taxable,0) * R.employment);
  const pension = ov(inp.ovPension) ?? pensionSuggest;

  const deps = n(inp.deps) || 1, children = n(inp.children);
  let taxAuto = taxFn ? taxFn(Math.max(taxable,0), deps, children) : null;
  const taxOv = ov(inp.ovTax);
  const incomeTax = taxOv ?? taxAuto;               // null 이면 표가 없어 직접 입력 필요
  const localTax = ov(inp.ovLocal) ?? (incomeTax === null ? null : plFloor10(incomeTax * 0.1));

  const deds = [];
  const push = (name, v) => { if(v !== null && v !== 0) deds.push({ name, amount: v }); };
  push('소득세', incomeTax); push('지방소득세', localTax);
  push('국민연금', pension); push('건강보험', health); push('장기요양', longterm); push('고용보험', employment);
  push('선대금', Math.round(n(inp.advance))); push('과지급금', Math.round(n(inp.overpay))); push('기타공제', Math.round(n(inp.otherDed)));
  const dedTotal = deds.reduce((s,d)=>s+d.amount,0);

  const warnings = [];
  if(incomeTax === null) warnings.push('소득세: 간이세액표가 없어 직접 입력이 필요합니다.');
  if(hourly > 0 && hourly < R.minWageHourly) warnings.push(`통상시급 ${hourly.toLocaleString()}원이 ${R.year}년 최저임금(${R.minWageHourly.toLocaleString()}원)보다 낮습니다.`);
  if(pays.some(p=>p.name.includes('식대') && n((items.find(x=>x.name===p.name)||{}).amount) > R.mealFreeLimit)) warnings.push('식대가 비과세 한도(월 20만원)를 넘어 초과분은 과세됩니다.');
  if(sameMonth) warnings.push('같은 달 입사·퇴사: 건강보험·장기요양 0원, 국민연금은 근로일수 8일 미만이면 제외 — 확인 후 필요하면 직접 입력하세요.');
  if(age !== null && age >= 60) warnings.push('만 60세 이상: 국민연금이 0원으로 계산됩니다(확인 필요).');
  if(!items.length && !n(emp.monthly_pay)) warnings.push('직원 관리에 급여 구성항목(설계명부)이 없습니다.');

  return { ym, hourly, days: di.days, totalDays: di.total, pays, grossTotal, nonTax, taxable,
           deds, dedTotal, net: grossTotal - dedTotal, pensionSuggest, taxAuto, warnings,
           ot: vh, fixedSum, otSum, baseHours };
}


/* NET(실수령) 기준 급여 설계: 목표 실수령 → 세전 월급여, 통상시급, 기본급, 고정연장 시간
 *  - 통상시급이 최저임금보다 낮아지면 고정연장 시간을 줄여 최저임금에 맞춥니다(기존 노무사 설계와 같은 방식).
 *  - hours: { ext, night, hol, holext, leaveH }  식대: meal
 *  반환: { monthly, hourly, items[], hours, result } 또는 null(소득세 표가 없어 계산 불가)
 */
function plDesignFromNet(targetNet, opt, taxFn){
  const R = PAYROLL_RATES, o = opt || {};
  const meal = Number(o.meal ?? 200000), base = Number(o.baseHours) || R.monthlyHours;
  const H = { ext:Number(o.ext ?? 43.45), night:Number(o.night||0), hol:Number(o.hol||0), holext:Number(o.holext||0), leaveH:Number(o.leaveH ?? 10) };
  const build = M => {
    const h = { ...H };
    const fixedMul = k => base + 0.5*k.night + 1.5*k.hol + 2*k.holext + k.leaveH;
    let hourly = M / (fixedMul(h) + 1.5*h.ext);
    const floorWage = R.designWageHourly || R.minWageHourly;
    if(hourly < floorWage){
      hourly = floorWage;
      h.ext = Math.max((M / hourly - fixedMul(h)) / 1.5, 0);       // 고정연장 시간을 줄여 시급을 최저임금에 맞춤
    }
    hourly = Math.ceil(hourly - 1e-9);
    const items = [];
    const ot = { '고정연장근로수당': plRound10(h.ext*hourly*1.5), '고정야간근로수당': plRound10(h.night*hourly*0.5),
                 '고정휴일근로수당': plRound10(h.hol*hourly*1.5), '고정휴일연장근로수당': plRound10(h.holext*hourly*2), '연차수당': plRound10(h.leaveH*hourly) };
    const otSum = Object.values(ot).reduce((s,v)=>s+v,0);
    items.push({ name:'기본급', amount: Math.round(M - otSum - meal) });
    Object.entries(ot).forEach(([k,v])=>{ if(v>0) items.push({ name:k, amount:v }); });
    if(meal>0) items.push({ name:'식대', amount: meal });
    return { items, hours:h, hourly };
  };
  const run = M => {
    const b = build(M);
    const res = calcPayroll({ pay_items:b.items, monthly_pay:M }, o.ym || '2026-12', { deps:o.deps, children:o.children, baseHours:base, ovPension:o.pension }, taxFn);
    return { b, res };
  };
  if(!taxFn) return null;
  const probe = run(targetNet).res;
  if(probe.deds.every(d=>d.name!=='소득세') && probe.taxAuto === null) return null;
  let lo = targetNet, hi = targetNet * 1.6;
  for(let i=0;i<60;i++){
    const mid = (lo+hi)/2, r = run(mid).res;
    if(r.net < targetNet) lo = mid; else hi = mid;
  }
  const M = Math.ceil(hi / 10) * 10, out = run(M);
  return { monthly: M, hourly: out.b.hourly, items: out.b.items, hours: out.b.hours, result: out.res };
}

/* 간이세액표 조회기 — tax-table.js 가 HR_TAX_TABLE 을 정의했을 때만 값을 돌려줍니다 */
function plTaxFromTable(taxable, deps, children){
  const T = (typeof HR_TAX_TABLE !== 'undefined') ? HR_TAX_TABLE : null;
  if(!T || !T.rows) return null;
  return T.lookup(taxable, deps, children);
}
if(typeof module !== 'undefined') module.exports = { PAYROLL_RATES, calcPayroll, plDaysInfo, plFloor10, plTaxFromTable, plDesignFromNet };
