/* =====================================================================
 * 연차 계산 엔진 (입사일 기준) — 관리자 화면(hr-dashboard.html)과 직원 신청 페이지(leave-request.html)가 함께 씁니다.
 *
 * 규칙 (근로기준법 제60조)
 *  - 입사 1년 미만: 매월 개근 시 1일씩 (입사일 기준 1개월이 지날 때마다 +1, 최대 11일)
 *  - 입사 1년이 되는 날: 15일 (80% 이상 출근 가정)
 *  - 3년 이상 근속 시 매 2년마다 1일 가산 (최대 25일)
 *  - 사용 가능 기간: 발생한 "연차 연도"(입사일 기준 1년) 안. 기간이 지나면 소멸(미사용 수당 정산 대상)
 *  - 연차 몰아쓰기: 시작일~종료일로 신청할 수 있으며, 토·일·공휴일은 연차로 차감하지 않음
 *  - 결근 등으로 발생일수가 달라지면 관리자가 '조정(−/+)'으로 반영
 *
 * 공휴일 목록은 아래 LEAVE_HOLIDAYS 에 직접 적어 둔 값입니다(2026~2027). 해가 바뀌면 다음 해 공휴일을 추가해야 합니다.
 * ===================================================================== */
const LEAVE_HOLIDAYS = {
  // 2026
  '2026-01-01':'신정', '2026-02-16':'설날 연휴', '2026-02-17':'설날', '2026-02-18':'설날 연휴',
  '2026-03-01':'삼일절', '2026-03-02':'대체공휴일(삼일절)', '2026-05-01':'노동절', '2026-05-05':'어린이날',
  '2026-05-24':'부처님오신날', '2026-05-25':'대체공휴일(부처님오신날)', '2026-06-03':'지방선거일', '2026-06-06':'현충일',
  '2026-07-17':'제헌절', '2026-08-15':'광복절', '2026-08-17':'대체공휴일(광복절)',
  '2026-09-24':'추석 연휴', '2026-09-25':'추석', '2026-09-26':'추석 연휴', '2026-09-28':'대체공휴일(추석)',
  '2026-10-03':'개천절', '2026-10-05':'대체공휴일(개천절)', '2026-10-09':'한글날', '2026-12-25':'성탄절',
  // 2027
  '2027-01-01':'신정', '2027-02-06':'설날 연휴', '2027-02-07':'설날', '2027-02-08':'설날 연휴', '2027-02-09':'대체공휴일(설날)',
  '2027-03-01':'삼일절', '2027-05-01':'노동절', '2027-05-03':'대체공휴일(노동절)', '2027-05-05':'어린이날',
  '2027-05-13':'부처님오신날', '2027-06-06':'현충일', '2027-07-17':'제헌절', '2027-07-19':'대체공휴일(제헌절)',
  '2027-08-15':'광복절', '2027-08-16':'대체공휴일(광복절)',
  '2027-09-14':'추석 연휴', '2027-09-15':'추석', '2027-09-16':'추석 연휴',
  '2027-10-03':'개천절', '2027-10-04':'대체공휴일(개천절)', '2027-10-09':'한글날', '2027-10-11':'대체공휴일(한글날)',
  '2027-12-25':'성탄절', '2027-12-27':'대체공휴일(성탄절)'
};
// 시스템 시작일: 이 날짜 이전의 사용·조정 기록(수기 관리분)과 누적 잔여는 계산에서 제외합니다.
// 시작일의 연차는 "현재 연차 연도의 발생분"으로 새로 지급되고, 이후 발생분은 입사일 기준으로 계속 쌓입니다.
const LEAVE_SYSTEM_START = '2027-01-01';
const LEAVE_HOLIDAY_LAST = '2027-12-31';   // 이 날짜 이후는 공휴일 정보가 없어 주말만 제외됩니다

function lvP2(n){ return String(n).padStart(2,'0'); }
function lvParse(s){ const a = String(s).slice(0,10).split('-').map(Number); return new Date(a[0], a[1]-1, a[2]); }
function lvFmt(dt){ return dt.getFullYear()+'-'+lvP2(dt.getMonth()+1)+'-'+lvP2(dt.getDate()); }
function lvToday(){ return lvFmt(new Date()); }
function lvAddDays(s, n){ const d = lvParse(s); d.setDate(d.getDate()+n); return lvFmt(d); }
// 월 더하기 (말일 보정: 1/31 + 1개월 = 2/28)
function lvAddMonths(s, n){
  const d = lvParse(s), day = d.getDate();
  const t = new Date(d.getFullYear(), d.getMonth()+n, 1);
  const last = new Date(t.getFullYear(), t.getMonth()+1, 0).getDate();
  t.setDate(Math.min(day, last));
  return lvFmt(t);
}
function lvAddYears(s, n){ return lvAddMonths(s, n*12); }
function lvDow(s){ return lvParse(s).getDay(); }
const LV_DOW = ['일','월','화','수','목','금','토'];
function lvHolidayName(s){ return LEAVE_HOLIDAYS[s] || ''; }
// 연차로 차감되는 날(월~금 중 공휴일이 아닌 날)
function lvIsWorkday(s){ const w = lvDow(s); return w !== 0 && w !== 6 && !LEAVE_HOLIDAYS[s]; }
// start~end 사이의 날짜를 [{date, work:true/false, why:''}] 로 (달력에 쉬는 날 표시용)
function lvRangeDays(start, end){
  const out = [];
  if(!start || !end || end < start) return out;
  for(let d = start, n = 0; d <= end && n < 120; d = lvAddDays(d, 1), n++){
    const w = lvDow(d), h = LEAVE_HOLIDAYS[d];
    out.push({ date:d, work: lvIsWorkday(d), why: w===0 ? '일요일' : w===6 ? '토요일' : (h || '') });
  }
  return out;
}
function lvFmtDays(n){ n = Math.round(Number(n||0)*100)/100; return Number.isInteger(n) ? String(n) : String(n); }
// "12/29(화)"
function lvMD(s){ const d = lvParse(s); return (d.getMonth()+1)+'/'+d.getDate()+'('+LV_DOW[d.getDay()]+')'; }

// 연차 연도(입사일 기준 1년 구간) 정보: asOf 가 속한 구간과 그 구간의 발생 내역
function lvWindow(hire, asOf){
  if(!hire || asOf < hire) return null;
  let k = 0;
  while(lvAddYears(hire, k+1) <= asOf && k < 60) k++;
  const S = lvAddYears(hire, k), E = lvAddDays(lvAddYears(hire, k+1), -1);
  const grants = [];   // {date, days, label}
  if(k === 0){
    for(let n = 1; n <= 11; n++) grants.push({ date: lvAddMonths(hire, n), days: 1, label: `입사 ${n}개월 개근` });
  } else {
    const days = Math.min(25, 15 + Math.floor((k-1)/2));
    grants.push({ date: S, days, label: `입사 ${k}주년 연차` + (days > 15 ? ` (15일 + 근속가산 ${days-15}일)` : '') });
  }
  const done = grants.filter(g => g.date <= asOf);
  const accrued = done.reduce((s,g)=>s+g.days, 0);
  // 다음 발생
  let next = grants.find(g => g.date > asOf) || null;
  if(!next){
    const k2 = k + 1, days2 = Math.min(25, 15 + Math.floor((k2-1)/2));
    next = { date: lvAddYears(hire, k2), days: days2, label: `입사 ${k2}주년 연차` + (days2 > 15 ? ` (15일 + 근속가산 ${days2-15}일)` : '') };
  }
  return { k, S, E, grants, granted: done, accrued, next,
           note: k === 0 ? `입사 1년 미만 · 개근 ${done.length}개월 (월 1일, 최대 11일)` : (done[0] ? done[0].label : '') };
}

/* 직원 1명의 연차 현황
 *  emp: {id, hire_date}, asOf: 'YYYY-MM-DD'
 *  usageRows: [{employee_id, leave_date, days}]   adjustRows: [{employee_id, period_start, adjust_days, memo}] */
function leaveBalance(emp, asOf, usageRows, adjustRows){
  asOf = asOf || lvToday();
  const w = emp && emp.hire_date ? lvWindow(emp.hire_date, asOf) : null;
  if(!w) return { ok:false, accrued:0, adjust:0, used:0, remain:0, start:'', endIncl:'', endEx:'', year:Number(asOf.slice(0,4)), accruedNote: emp && emp.hire_date ? '입사 전' : '입사일이 없습니다', adjustMemo:'' };
  const cut = asOf >= LEAVE_SYSTEM_START ? LEAVE_SYSTEM_START : '0000-00-00';   // 2026년 이전 기준일(정산용 조회)은 기록을 그대로 사용
  const inWin = d => d >= w.S && d <= w.E;
  const mine = (usageRows||[]).filter(r => r.employee_id === emp.id && inWin(r.leave_date) && r.leave_date >= cut);
  const used = mine.reduce((s,r)=>s+Number(r.days||0), 0);
  const usedToDate = mine.filter(r => r.leave_date <= asOf).reduce((s,r)=>s+Number(r.days||0), 0);
  const adj = (adjustRows||[]).filter(x => x.employee_id === emp.id && inWin(String(x.period_start).slice(0,10)) && String(x.period_start).slice(0,10) >= cut);
  const adjust = adj.reduce((s,x)=>s+Number(x.adjust_days||0), 0);
  const adjustMemo = (adj.find(x=>x.memo) || {}).memo || '';
  return { ok:true, cut, k:w.k, start:w.S, endIncl:w.E, endEx:lvAddDays(w.E,1), year:Number(w.S.slice(0,4)),
           accrued:w.accrued, accruedNote:w.note, grants:w.grants, granted:w.granted, next:w.next,
           adjust, adjustMemo, used, usedToDate, planned: used - usedToDate, remain: w.accrued + adjust - used,
           daysToEnd: Math.round((lvParse(w.E) - lvParse(asOf))/86400000) };
}
if(typeof module !== 'undefined') module.exports = { LEAVE_SYSTEM_START, LEAVE_HOLIDAYS, lvWindow, leaveBalance, lvIsWorkday, lvRangeDays, lvAddMonths, lvAddYears, lvAddDays };
