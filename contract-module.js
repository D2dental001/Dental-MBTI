/* =====================================================================
   근로계약서 메뉴 (표준 양식 · PDF 양식과 동일)
   - 직원을 선택하면 직원 정보·근로조건으로 계약서를 자동 작성합니다.
   - 왼쪽 입력칸을 고치면 계약서가 다시 만들어지고, 계약서 본문은 직접 눌러서 고칠 수도 있습니다.
   ===================================================================== */
let CTR_ITEMS = [];          // [{name, hrs, amount}]
let CTR_EMP_ID = '';

const ctrEl = id => document.getElementById(id);
const ctrVal = id => { const e = ctrEl(id); return e ? e.value : ''; };
const ctrChk = id => { const e = ctrEl(id); return !!(e && e.checked); };
const ctrNum = v => Number(String(v == null ? '' : v).replace(/,/g, '')) || 0;

/* "09:00" / "9시 00분" → { h, m } */
function ctrParseTime(s){
  const m = String(s || '').match(/(\d{1,2})\s*(?:[:시])\s*(\d{1,2})?/);
  return m ? { h: Number(m[1]), m: Number(m[2] || 0) } : null;
}
function ctrTimeInput(s){ const t = ctrParseTime(s); return t ? `${String(t.h).padStart(2,'0')}:${String(t.m).padStart(2,'0')}` : ''; }
function ctrTimeKo(s){ const t = ctrParseTime(s); return t ? `${t.h}시 ${String(t.m).padStart(2,'0')}분` : ''; }

/* 근무요일 문자열 → 주 근무일수 ("월-금"=5, "월,화,수"=3) */
function ctrDayCount(str){
  const names = ['월','화','수','목','금','토','일'];
  const s = String(str || '').replace(/\s/g, '');
  const range = s.match(/^([월화수목금토일])\s*[-~]\s*([월화수목금토일])$/);
  if(range){ const a = names.indexOf(range[1]), b = names.indexOf(range[2]); return b >= a ? b - a + 1 : 5; }
  const c = [...s].filter(ch => names.includes(ch)).length;
  return c || 5;
}
/* 월 소정근로시간 (주휴 포함) — 주 40시간 이상이면 209 */
function ctrBaseHours(days, start, end, brk){
  const a = ctrParseTime(start), b = ctrParseTime(end);
  if(!a || !b) return 209;
  let daily = (b.h * 60 + b.m - a.h * 60 - a.m) / 60;
  const bm = String(brk || '').match(/(\d{1,2}):?(\d{2})?\s*[~\-]\s*(\d{1,2}):?(\d{2})?/);
  if(bm){ daily -= ((Number(bm[3]) * 60 + Number(bm[4] || 0)) - (Number(bm[1]) * 60 + Number(bm[2] || 0))) / 60; }
  const weekly = Math.max(0, daily) * ctrDayCount(days);
  if(weekly >= 40) return 209;
  const hol = weekly >= 15 ? weekly / 40 * 8 : 0;
  return Math.round((weekly + hol) * 4.345 * 100) / 100;
}
const ctrH2 = n => (Math.round(n * 100) / 100).toFixed(2);

/* 임금 항목별 시간 표기 */
function ctrItemHours(emp, it, base){
  const fo = emp.fixed_ot || {}, n = String(it.name || '');
  const items = (Array.isArray(emp.pay_items) ? emp.pay_items : []);
  if(n === '기본급') return `(월 ${ctrH2(base)} 시간)`;
  if(/^고정연장/.test(n) && fo.ext) return `(월 ${ctrH2(fo.ext)} 시간)`;
  if(/^고정야간/.test(n) && fo.night) return `(월 ${ctrH2(fo.night)} 시간)`;
  if(/^고정휴일연장/.test(n) && fo.holext) return `(월 ${ctrH2(fo.holext)} 시간)`;
  if(/^고정휴일근로/.test(n) && fo.hol) return `(월 ${ctrH2(fo.hol)} 시간)`;
  if(/연차수당/.test(n)){
    const fixedSum = items.reduce((s, x) => s + ctrNum(x.amount), 0) || ctrNum(emp.monthly_pay);
    const otSum = items.filter(x => typeof plIsOtItem === 'function' && plIsOtItem(x.name)).reduce((s, x) => s + ctrNum(x.amount), 0);
    const h0 = (fixedSum - otSum) / base;
    const lh = h0 > 0 && ctrNum(it.amount) > 0 ? Math.round(ctrNum(it.amount) / h0 * 2) / 2 : 0;
    return lh ? `(월 ${ctrH2(lh)} 시간)` : '';
  }
  return (typeof PAY_ITEM_DESC !== 'undefined' && PAY_ITEM_DESC[n]) || '';
}

/* ---------------------- 탭 / 입력 영역 ---------------------- */
function ctrInit(){
  const sel = ctrEl('ctrEmpSelect');
  const prev = sel.value || CTR_EMP_ID;
  sel.innerHTML = '';
  const list = [...EMPLOYEES].sort((a, b) => (a.retire_date || a.is_retired ? 1 : 0) - (b.retire_date || b.is_retired ? 1 : 0));
  list.forEach(emp => {
    const o = document.createElement('option');
    o.value = emp.id; o.textContent = emp.name + (emp.retire_date || emp.is_retired ? ' (퇴사)' : '');
    sel.appendChild(o);
  });
  if(prev && EMPLOYEES.some(e => e.id === prev)) sel.value = prev;
  ctrFill();
}
function gotoCtrFor(id){
  CTR_EMP_ID = id;
  document.querySelector('.navitem[data-tab="ctr"]').click();
}

/* 직원 정보로 입력칸을 새로 채웁니다 */
function ctrFill(){
  const emp = EMPLOYEES.find(e => e.id === ctrEl('ctrEmpSelect').value);
  const box = ctrEl('ctrForm');
  if(!emp){ box.innerHTML = ''; ctrEl('ctrPreview').innerHTML = '직원 관리에서 직원을 먼저 등록해 주세요.'; return; }
  CTR_EMP_ID = emp.id;
  const C = COMPANY || {};
  const type = emp.emp_type === '기간제' ? '기간제' : (emp.emp_type === '연봉제' ? '연봉제' : '정규직');
  const items = (Array.isArray(emp.pay_items) ? emp.pay_items : []).filter(x => x && x.name);
  const base = ctrBaseHours(emp.work_days || '월-금', emp.work_start, emp.work_end, emp.break_time || '13:00~14:00');
  CTR_ITEMS = items.map(x => ({ name: x.name, hrs: ctrItemHours(emp, x, base), amount: Number(x.amount || 0) }));
  const hasLeave = items.some(x => /연차수당/.test(x.name));
  const fo = emp.fixed_ot || {};
  const hasFixedOT = ['ext', 'night', 'hol', 'holext'].some(k => Number(fo[k]) > 0);
  const v = {
    cType: type, cStart: emp.hire_date || '', cEnd: emp.contract_end || '',
    cDept: emp.department || '', cPos: emp.position || '',
    cPlace: C.name ? C.name + ' 사업장' : '', cJob: emp.job_desc || '',
    cDays: emp.work_days || '월-금', cS: ctrTimeInput(emp.work_start), cE: ctrTimeInput(emp.work_end),
    cBreak: emp.break_time || '13:00~14:00',
    cProbM: '', cProbP: '',
    cAnnual: emp.annual_salary || '', cMonthly: emp.monthly_pay || '',
    cHolDay: emp.weekly_holiday || '', cPay: '익월 10', cDate: ''
  };
  const HANDLER = { cAnnual:'ctrOnAnnual()', cMonthly:'ctrOnMonthly()', cDays:'ctrOnSchedule()', cS:'ctrOnSchedule()', cE:'ctrOnSchedule()', cBreak:'ctrOnSchedule()' };
  const t = (id, label, type_ = 'text', extra = '') =>
    `<div><label class="field">${label}</label><input type="${type_}" id="ctr_${id}" value="${dE(v[id] ?? '')}" oninput="${HANDLER[id] || 'renderCtr()'}" ${extra}></div>`;
  const chk = (id, label, on) =>
    `<label style="display:flex;gap:8px;align-items:flex-start;margin:6px 0;font-size:13.5px;"><input type="checkbox" id="ctr_${id}" ${on ? 'checked' : ''} onchange="renderCtr()" style="width:auto;margin-top:3px;"> <span>${label}</span></label>`;
  box.innerHTML = `
    <div class="grid3">
      <div><label class="field">계약 유형</label><select id="ctr_cType" onchange="renderCtr()">
        ${['정규직', '연봉제', '기간제'].map(o => `<option ${o === type ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
      ${t('cStart', '근로 시작일', 'date')}
      ${t('cEnd', '계약 종료일 (기간제만)', 'date')}
    </div>
    <div class="grid3">${t('cDept', '부서')}${t('cPos', '직책')}${t('cJob', '업무내용')}</div>
    <div class="grid2">${t('cPlace', '근무장소')}${t('cBreak', '휴게시간')}</div>
    <div class="grid3">${t('cDays', '근무요일 (예: 월-금)')}${t('cS', '출근 시각', 'time')}${t('cE', '퇴근 시각', 'time')}</div>
    <div class="grid2">${t('cAnnual', '연봉 총액(원) — 입력하면 월 급여액·구성항목 자동 계산', 'number')}${t('cMonthly', '월 급여액(원) — 입력하면 연봉·구성항목 자동 계산', 'number')}</div>
    <div class="grid3">${t('cHolDay', '유급주휴일 요일 (예: 일)')}${t('cPay', '임금 지급일 (예: 익월 10)')}${t('cDate', '계약서 작성일', 'date')}</div>
    <div style="margin:8px 0 2px;font-weight:700;">임금 구성항목 <span class="small-note">(항목명 · 시간 표기 · 금액을 고칠 수 있습니다)</span></div>
    <div id="ctrItems"></div>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0;">
      <button class="btn ghost sm" onclick="ctrAddItem()">+ 항목 추가</button>
      <button class="btn ghost sm" onclick="ctrSyncFromItems()">구성항목 합계로 월급여·연봉 맞추기</button>
      <button class="btn ghost sm" onclick="ctrRedesign()">월 급여액 기준으로 구성항목 다시 계산</button>
      <span class="small-note" id="ctrSum"></span>
    </div>
    <div style="margin-top:8px;">
      ${chk('Prob', '제2조 수습기간 조항 넣기 (수습 개월·% 는 계약서에서 직접 입력)', true)}
      ${chk('FixedOT', '제3조 고정 시간외근로 조항 넣기', hasFixedOT || true)}
      ${chk('Adv', '제5조 연차수당 선지급 동의 조항 넣기', hasLeave || true)}
      ${chk('Bonus', '제6조 상여금 조항 넣기', true)}
      ${chk('Privacy', '개인정보 수집·이용 동의란 넣기', true)}
    </div>`;
  ctrRenderItems();
  renderCtr();
}

function ctrRenderItems(){
  const box = ctrEl('ctrItems');
  box.innerHTML = CTR_ITEMS.map((x, i) => `
    <div style="display:grid;grid-template-columns:1.4fr 1.2fr 1fr auto;gap:6px;margin-bottom:4px;">
      <input type="text" value="${dE(x.name)}" placeholder="항목명" oninput="CTR_ITEMS[${i}].name=this.value;renderCtr()">
      <input type="text" value="${dE(x.hrs)}" placeholder="(월 0.00 시간)" oninput="CTR_ITEMS[${i}].hrs=this.value;renderCtr()">
      <input type="number" value="${x.amount || ''}" placeholder="금액" oninput="CTR_ITEMS[${i}].amount=Number(this.value||0);renderCtr()">
      <button class="btn danger sm" onclick="CTR_ITEMS.splice(${i},1);ctrRenderItems();renderCtr()">삭제</button>
    </div>`).join('') || '<div class="small-note">임금 구성항목이 없습니다. “+ 항목 추가”로 입력하세요.</div>';
}
function ctrAddItem(){ CTR_ITEMS.push({ name: '', hrs: '', amount: 0 }); ctrRenderItems(); renderCtr(); }

/* ---------------------- 계약서 본문 ---------------------- */
function ctrBuild(){
  const emp = EMPLOYEES.find(e => e.id === ctrEl('ctrEmpSelect').value);
  if(!emp) return '';
  const C = COMPANY || {};
  const g = id => ctrVal('ctr_' + id);
  const type = g('cType') || '정규직', isTerm = type === '기간제';
  const u = (s, w) => `<span class="cu"${w ? ` style="min-width:${w}mm"` : ''}>${s ? dE(s) : '&nbsp;'}</span>`;
  const it = arr => arr.map((t, i) => `<div class="ci"><span>${i + 1}.</span><div>${t}</div></div>`).join('');
  const sum = CTR_ITEMS.reduce((s, x) => s + Number(x.amount || 0), 0);
  const sumEl = ctrEl('ctrSum');
  if(sumEl){
    const m = ctrNum(g('cMonthly'));
    sumEl.textContent = `구성항목 합계 ${dN(sum)}원` + (m && sum && m !== sum ? ` · 월 급여액(${dN(m)}원)과 ${dN(Math.abs(m - sum))}원 차이가 있습니다` : '');
    sumEl.style.color = m && sum && m !== sum ? '#c0392b' : '';
  }

  /* 임금 표 */
  let pay = '<table class="cp">';
  for(let i = 0; i < Math.max(CTR_ITEMS.length, 1); i += 2){
    const cell = x => x
      ? `<td class="cl">${dE(x.name)}${x.hrs ? `<br>${dE(x.hrs)}` : ''}</td><td class="ca">${x.amount ? dN(x.amount) : ''}</td><td class="cw">원</td>`
      : '<td class="cl"></td><td class="ca"></td><td class="cw">원</td>';
    pay += `<tr>${cell(CTR_ITEMS[i])}${cell(CTR_ITEMS[i + 1])}</tr>`;
  }
  pay += '</table>';
  const annual = ctrNum(g('cAnnual')), monthly = ctrNum(g('cMonthly'));
  const wageNotes = [
    '임금항목은 기본급, 고정연장수당, 고정휴일근로수당, 고정휴일연장근로수당, 연차수당 등으로 구성한다.',
    '연장, 야간 및 휴일근로에 대한 법정가산수당은 근로기준법에 정한 바에 따라 지급한다.',
    '임금은 임금지급기일에 4대보험료, 근로소득세 등을 공제한 뒤 乙이 정한 예금통장에 입금(또는 현금지급)한다.',
    `<u>임금산정기간은 당월 1일부터 당월 말일까지로 하며 ${dE(g('cPay') || '익월 10')}일에 지급 한다.</u>`,
    '결근, 휴직 등 乙의 귀책사유로 인하여 근로를 제공하지 못할 경우, 그 기간만큼 임금을 일할 계산하여 지급하지 아니한다.'
  ];
  if(ctrChk('ctr_Adv')) wageNotes.push('乙은 월급여에 연차수당을 선지급함에 동의하며, 甲은 乙의 자유로운 연차사용을 제한하지 아니한다.');
  const wage = `
    <table class="cp cw2"><tr><td class="cl ch">○ 연봉 총액</td><td class="ca"><b>${annual ? dN(annual) : ''}</b></td><td class="cw">원</td>
      <td class="cl ch">○ 월 급여액</td><td class="ca"><b>${monthly ? dN(monthly) : ''}</b></td><td class="cw">원</td></tr></table>
    <table class="cp"><tr><td class="cl ch" style="text-align:center;" colspan="6">□ 월 급여액 및 연봉 구성항목</td></tr></table>
    ${pay}
    <div class="cn">${it(wageNotes)}${ctrChk('ctr_Adv') ? '<div style="text-align:right;font-weight:700;">동의자 성명: ' + u('', 22) + ' (인)</div>' : ''}</div>`;

  /* 조항 */
  let n = 0;
  const rowsA = [], rowsB = [];
  const art = (target, title, body, pad = true) => {
    n++; target.push(`<tr><td class="lb">(제${n}조)<br>${title}</td><td class="bd" colspan="4"${pad ? '' : ' style="padding:0"'}>${body}</td></tr>`);
  };
  art(rowsA, '근무장소 및<br>업무내용', it([
    `乙의 근무장소는 ${u(g('cPlace'), 44)} 내로 하며, 업무내용은 ${u(g('cJob'), 38)} 로 한다.`,
    '위 1항에도 불구하고 甲이 필요하다고 인정할 경우 乙의 의견을 들어 근무장소 및 업무내용을 변경할 수 있다.'
  ]));
  if(ctrChk('ctr_Prob')) art(rowsA, '수습기간', it([
    `<b>근로계약일로부터 ${u('', 10)}개월은 수습(시용)기간으로 하며, 동 기간 중의 월 급여는 제5조 임금의 ${u('', 10)}%을 지급한다.</b>`,
    '甲은 수습기간 중 乙의 업무능력, 성실도, 적격성, 인품 등을 평가하여 본채용여부를 결정할 수 있다.'
  ]) + `<div style="text-align:right;font-weight:700;margin-top:1.5mm;">수습기간 적용여부 &nbsp;□적용 ※ 동의자 성명: ${u('', 20)}(인) , &nbsp;□비적용</div>`);
  const h3 = [
    `乙의 소정근로시간은 <b>${dE(g('cDays'))}</b> ${u(ctrTimeKo(g('cS')), 22)} 부터 ${u(ctrTimeKo(g('cE')), 22)} 까지로 한다.`,
    '제1항에도 불구하고, 회사의 사정에 따라 특정 주의 소정근로일을 변경할 수 있으며 乙은 이에 동의한다.'
  ];
  if(ctrChk('ctr_FixedOT')) h3.push('乙은 제1항의 소정근로시간 외에 업무 특성상 연장, 야간 및 휴일 근로가 발생할 경우 연장, 야간, 휴일 근로함에 동의하며,<div style="padding-left:3mm;">아래의 고정 시간외근로를 수행한다.</div>');
  h3.push('乙은 업무상 필요에 의해 연장, 야간, 휴일 근로는 반드시 甲의 승인을 요하며, 승인을 득한 근로에 대하여만 수당을 지급한다.');
  art(rowsA, '근로시간', it(h3));
  art(rowsA, '휴게시간', `<div>乙의 휴게시간은 ${u(g('cBreak'), 60)} 을 부여한다.<br>다만, 상기의 휴게시간은 업무의 진행상황 등을 고려하여 변경될 수 있다.</div>`);
  art(rowsA, '임 금', wage, false);
  if(ctrChk('ctr_Bonus')) art(rowsA, '상 여 금', '甲은 경영성과에 따라 지급일 현재 재직 중인 자에 한하여 상여금을 지급할 수 있다.');
  art(rowsA, '휴 일', `乙이 만근할 경우 ${g('cHolDay') ? `<b>${dE(g('cHolDay'))}</b>` : '<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>'}요일을 유급주휴일로 부여한다.<br>제3조 2항에 따라 주의 소정근로일이 변경될경우 유급주휴일도 변동될수 있다.`);
  art(rowsA, '연차휴가', '甲은 乙에게 근로기준법에 따른 연차휴가를 부여하되, 근로자대표와의 서면합의로 특정일을 연차로 대체할 수 있다.');

  art(rowsB, '복무규정', it(['乙은 甲의 복무수칙을 준수 하여야 한다.', '乙은 최선을 다하여 甲의 업무지시에 응해야 하며, 이 계약에 의하여 부과된 업무를 성실히 수행하여야 한다.']));
  art(rowsB, '근로계약<br>해지사유', it([
    '근로 성적 또는 능률이 불량한 자로서 취업이 부당하다고 인정되며, 개선의 가망이 전혀 없을 때',
    '출근 상황이 불량하여 월 3회 이상 징계 처분을 받았거나 연이어 5일 이상 무단결근한 때',
    '신체 또는 정신상 병으로 직무를 감당할 수 없다고 인정될 때',
    '고의 또는 중대한 사유로 회사에 손해를 끼쳤거나 명예를 손상시켰을 때',
    '업무의 축소, 폐쇄 및 영업부진 등 경영상 이유에 의하여 감원이 필요하다고 인정된 때',
    '정기 또는 임시 건강진단 결과 취업 부적격자로 판정된 때',
    '채용결격사유가 발견되었을 때 혹은 학력, 경력을 이력서에 누락시키거나 허위기재 등 부정한 방법으로 채용되었을 때',
    '형사상의 유죄 판결이 확정 되었을 때',
    '규칙을 위반하여 직장 내 질서를 문란케 할 때',
    '회사의 승낙 없이 타 직업에 종사할 때',
    '정당한 사유 없이 지시에 불복종하거나 노무 제공 불이행 등 기타 전 각 호에 준하는 부득이한 사유가 있을 때'
  ]));
  art(rowsB, '손해배상', '乙은 본인의 귀책사유로 인하여 甲의 재산상의 손해를 끼쳤을 경우에는 그 손해액을 배상하여야 한다.');
  art(rowsB, '비밀유지', '乙은 계약기간 중은 물론 계약 종료 후에도 甲의 영업 및 기술과 관련된 비밀, 고객에 대한 개인정보 등 본 계약과 관련하여 취득한 일체의 정보를 타인 및 타 영업장에 누설하거나 영업활동의 자료로 삼아서는 아니되며, 이를 위반하여 甲 또는 제3자에게 재산상 손해가 발생한 경우 이를 배상하여야 하며, 모든 민사·형사상의 책임을 진다.');
  art(rowsB, '분쟁 해결', '이 계약으로 인한 법적 분쟁의 관할은 甲의 관할 지방법원 소재지로 한다.');
  art(rowsB, '법령과의<br>관계', '이 계약에서 정하지 않은 사항에 대해서는 취업규칙 등 사규 및 기타 노동관계법에 정하는 바에 따른다.');
  if(ctrChk('ctr_Privacy')) rowsB.push(`<tr><td class="lb">개인정보<br>수집·이용에<br>대한 동의</td><td class="bd" colspan="4" style="padding:0;">
    <table class="cp cpv"><tr><td class="cl" style="width:34mm;">정보의 수집·이용 목적</td><td style="text-align:left;">당사의 인적자원관리</td></tr>
    <tr><td class="cl">개인정보의 항목</td><td style="text-align:left;">1. 성명, 주민번호, 가족사항<br>2. 주소, 이메일, 휴대전화번호 등 연락처<br>3. 학력, 근무경력<br>4. 기타 근로와 관련된 개인정보</td></tr>
    <tr><td class="cl">보유 및 이용기간</td><td style="text-align:left;">근로관계가 유지되는 기간 및 근로기준법 42조에 따라 필요한 기간</td></tr></table>
    <div style="text-align:center;padding:2mm 2mm;border-top:1px solid #222;">◇ 甲은 개인정보를 다른 목적으로 이용하거나 제3자에게 제공하지 않습니다.<br>◇ 乙은 개인정보의 수집 또는 이용에 동의하지 않을 권리가 있습니다.<br>다만, 개인정보의 수집 및 이용 동의를 거부한 때에는 불이익이 있을 수 있습니다.<br>위 내용을 충분히 숙지하고 개인정보의 수집 및 이용에 대하여 동의합니다.<br><b>□ 동의 &nbsp; □ 동의하지 않음</b></div></td></tr>`);

  const startTxt = g('cStart') ? dKD(g('cStart')) : '';
  const endTxt = g('cEnd') ? dKD(g('cEnd')) : '';
  const periodHtml = isTerm
    ? `<b><u>${dE(startTxt)}</u></b> 부터 <b><u>${dE(endTxt)}</u></b> 까지`
    : `<b><u>${dE(startTxt)}</u></b> 부터 &nbsp;<b><u>기간의 정함이 없는</u></b>`;
  const dateTxt = g('cDate') ? dKD(g('cDate')) : '년 &nbsp;&nbsp;&nbsp;&nbsp; 월 &nbsp;&nbsp;&nbsp;&nbsp; 일';
  const cols = '<colgroup><col style="width:22mm"><col style="width:24mm"><col><col style="width:24mm"><col></colgroup>';

  return `
  <table class="ctp">${cols}
    <tr><td colspan="5" class="tt">근로계약서<br><span>〈${dE(type)}〉</span></td></tr>
    <tr><td class="lb" rowspan="2">(甲)<br>사용자</td><td class="cl">상 호</td><td>${dE(C.name || '')}</td><td class="cl">대 표</td><td>${dE(C.ceo_name || '')}</td></tr>
    <tr><td class="cl">주 소</td><td colspan="3">${dE(C.address || '')}</td></tr>
    <tr><td class="lb" rowspan="2">(乙)<br>근로자</td><td class="cl">성 명</td><td>${dE(emp.name)}</td><td class="cl">생년월일</td><td>${dE(dKD(emp.birth))}</td></tr>
    <tr><td class="cl">주 소</td><td>${dE(emp.address || '')}</td><td class="cl">전화번호</td><td>${dE(emp.phone || '')}</td></tr>
    <tr><td colspan="5" style="text-align:center;padding:3mm 2mm;line-height:1.9;"><b>甲과 乙은 &nbsp;${periodHtml}&nbsp; 근로계약을 체결하고,<br>이에 따라 아래의 근로조건을 성실히 이행할 것을 약정한다.</b><br><span style="font-weight:400;">- 아 &nbsp; 래 -</span></td></tr>
    <tr><td class="lb">부 서</td><td class="cl" colspan="2">${dE(g('cDept'))}</td><td class="lb">직 책</td><td class="cl">${dE(g('cPos'))}</td></tr>
    ${rowsA.join('')}
  </table>
  <table class="ctp ctp2" style="break-before:page;page-break-before:always;">${cols}
    ${rowsB.join('')}
  </table>
  <table class="ctp cs" style="margin-top:-1px;">
    <colgroup><col style="width:24mm"><col><col style="width:16mm"><col style="width:24mm"><col><col style="width:16mm"></colgroup>
    <tr><td colspan="6" style="text-align:center;font-weight:700;padding:3mm 2mm;"><span class="cdt">${dateTxt}</span></td></tr>
    <tr><td colspan="3" style="text-align:center;font-weight:700;">甲 (사용자)</td><td colspan="3" style="text-align:center;font-weight:700;">乙 (근로자)</td></tr>
    <tr><td class="lb">대 표</td><td style="text-align:center;position:relative;">${dE(C.ceo_name || '')}${typeof dStampImg === 'function' ? dStampImg() : ''}</td><td style="text-align:center;">(인)</td>
        <td class="lb">성 명</td><td style="text-align:center;">${dE(emp.name)}</td><td style="text-align:center;">(인)</td></tr>
    <tr><td colspan="6" style="text-align:right;font-weight:700;border-top:2px solid #222;">* 근로계약서를 교부받았음을 확인합니다. ${u('', 28)}(인)</td></tr>
  </table>`;
}

function renderCtr(){
  const box = ctrEl('ctrPreview');
  try{ box.innerHTML = `<div class="ctr-sheet" contenteditable="true" spellcheck="false">${ctrBuild()}</div>`; }
  catch(e){ console.error(e); box.textContent = '근로계약서 생성 중 오류가 발생했습니다: ' + e.message; }
}
function printCtr(){
  const emp = EMPLOYEES.find(e => e.id === ctrEl('ctrEmpSelect').value);
  const old = document.title;
  document.title = '근로계약서' + (emp ? '_' + emp.name : '');
  window.print();
  setTimeout(() => { document.title = old; }, 500);
}


/* ---------------------- 월급여 ↔ 연봉 ↔ 구성항목 자동 계산 ---------------------- */
function ctrSetVal(id, v){ const e = ctrEl('ctr_' + id); if(e) e.value = (v === 0 || v) ? v : ''; }
function ctrOnMonthly(){
  const m = ctrNum(ctrVal('ctr_cMonthly'));
  ctrSetVal('cAnnual', m ? m * 12 : '');
  ctrRedesign();
}
function ctrOnAnnual(){
  const a = ctrNum(ctrVal('ctr_cAnnual'));
  ctrSetVal('cMonthly', a ? Math.round(a / 12) : '');
  ctrRedesign();
}
function ctrOnSchedule(){
  const base = ctrBaseHours(ctrVal('ctr_cDays'), ctrVal('ctr_cS'), ctrVal('ctr_cE'), ctrVal('ctr_cBreak'));
  const b = CTR_ITEMS.find(x => x.name === '기본급');
  if(b){ b.hrs = `(월 ${ctrH2(base)} 시간)`; ctrRenderItems(); }
  renderCtr();
}
function ctrSyncFromItems(){
  const sum = CTR_ITEMS.reduce((s, x) => s + Number(x.amount || 0), 0);
  if(!sum){ alert('구성항목 금액이 없습니다.'); return; }
  ctrSetVal('cMonthly', sum); ctrSetVal('cAnnual', sum * 12);
  renderCtr();
}
/* 현재 구성항목의 "(월 N 시간)" 표기에서 시간 읽기 */
function ctrHoursOf(nameRe){
  const it = CTR_ITEMS.find(x => nameRe.test(String(x.name || '')));
  if(!it) return null;
  const m = String(it.hrs || '').match(/([\d.]+)\s*시간/);
  return m ? Number(m[1]) : null;
}
/* 월 급여액 → 기본급 + 고정수당 + 식대 로 나누기 (급여 설계와 같은 방식: 통상시급 ≥ 최저임금) */
function ctrRedesign(){
  const emp = EMPLOYEES.find(e => e.id === ctrEl('ctrEmpSelect').value);
  const M = ctrNum(ctrVal('ctr_cMonthly'));
  if(!M){ renderCtr(); return; }
  const R = (typeof PAYROLL_RATES !== 'undefined') ? PAYROLL_RATES : { minWageHourly: 10320, designWageHourly: 10700, multi: { ext: 1.5, night: 0.5, hol: 1.5, holext: 2 } };
  const fo = (emp && emp.fixed_ot) || {};
  const std = /^(기본급|고정연장|고정야간|고정휴일|연차수당|식대)/;
  const extras = CTR_ITEMS.filter(x => x.name && !std.test(String(x.name)));
  const extraSum = extras.reduce((s, x) => s + Number(x.amount || 0), 0);
  const base = ctrBaseHours(ctrVal('ctr_cDays'), ctrVal('ctr_cS'), ctrVal('ctr_cE'), ctrVal('ctr_cBreak'));
  const hasItems = CTR_ITEMS.length > 0;
  const mealItem = CTR_ITEMS.find(x => /^식대/.test(String(x.name || '')));
  const meal = mealItem ? Number(mealItem.amount || 0) : (hasItems ? 0 : 200000);
  const pick = (re, key, dflt) => { const h = ctrHoursOf(re); return h != null ? h : (fo[key] != null && fo[key] !== '' ? Number(fo[key]) : dflt); };
  const hasLeave = CTR_ITEMS.some(x => /^연차수당/.test(String(x.name || '')));
  const H = {
    ext: pick(/^고정연장/, 'ext', 43.45), night: pick(/^고정야간/, 'night', 0),
    hol: pick(/^고정휴일근로|^고정휴일(?!연장)/, 'hol', 0), holext: pick(/^고정휴일연장/, 'holext', 0),
    leaveH: hasLeave ? (ctrHoursOf(/^연차수당/) || 10) : (hasItems ? 0 : 10)
  };
  const net = M - extraSum - meal;
  if(net <= 0){ alert('월 급여액이 식대·기타 항목 합계보다 작아 구성항목을 계산할 수 없습니다.'); return; }
  const fixedMul = k => base + R.multi.night * k.night + R.multi.hol * k.hol + R.multi.holext * k.holext + k.leaveH;
  let hourly = net / (fixedMul(H) + R.multi.ext * H.ext);
  const floorWage = R.designWageHourly || R.minWageHourly;
  if(hourly < floorWage){
    hourly = floorWage;
    H.ext = Math.max((net / hourly - fixedMul(H)) / R.multi.ext, 0);   // 기준시급에 맞춰 고정연장 시간을 줄임
  }
  hourly = Math.ceil(hourly - 1e-9);
  const r10 = x => Math.round(x / 10) * 10;
  const ot = [
    ['고정연장근로수당', H.ext, r10(H.ext * hourly * R.multi.ext)],
    ['고정야간근로수당', H.night, r10(H.night * hourly * R.multi.night)],
    ['고정휴일근로수당', H.hol, r10(H.hol * hourly * R.multi.hol)],
    ['고정휴일연장근로수당', H.holext, r10(H.holext * hourly * R.multi.holext)],
    ['연차수당', H.leaveH, r10(H.leaveH * hourly)]
  ].filter(x => x[2] > 0);
  const otSum = ot.reduce((s, x) => s + x[2], 0);
  const out = [{ name: '기본급', hrs: `(월 ${ctrH2(base)} 시간)`, amount: Math.round(net - otSum) }];
  ot.forEach(([name, h, amt]) => out.push({ name, hrs: `(월 ${ctrH2(h)} 시간)`, amount: amt }));
  if(meal > 0) out.push({ name: '식대', hrs: '(복리후생)', amount: meal });
  extras.forEach(x => out.push(x));
  CTR_ITEMS = out;
  ctrRenderItems(); renderCtr();
}


/* =====================================================================
   엑셀(.xlsx) 내려받기 — 양식 그대로, 내용은 셀에서 직접 수정 가능
   (ExcelJS 를 처음 누를 때 한 번만 불러옵니다)
   ===================================================================== */
function ctrLoadExcelJS(){
  return new Promise((resolve, reject) => {
    if(window.ExcelJS) return resolve(window.ExcelJS);
    const sc = document.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';
    sc.onload = () => window.ExcelJS ? resolve(window.ExcelJS) : reject(new Error('ExcelJS 로드 실패'));
    sc.onerror = () => reject(new Error('엑셀 라이브러리를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.'));
    document.head.appendChild(sc);
  });
}
async function ctrDownloadExcel(){
  const emp = EMPLOYEES.find(e => e.id === ctrEl('ctrEmpSelect').value);
  if(!emp){ alert('직원을 선택해 주세요.'); return; }
  try{
    const ExcelJS = await ctrLoadExcelJS();
    const wb = ctrBuildWorkbook(ExcelJS, emp);
    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], { type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `근로계약서_${emp.name}.xlsx`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }catch(e){ console.error(e); alert('엑셀 생성 중 오류가 발생했습니다: ' + e.message); }
}

function ctrBuildWorkbook(ExcelJS, emp){
  const C = COMPANY || {};
  const g = id => ctrVal('ctr_' + id);
  const type = g('cType') || '정규직', isTerm = type === '기간제';
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('근로계약서', { pageSetup:{ paperSize:9, orientation:'portrait', fitToPage:true, fitToWidth:1, fitToHeight:2, margins:{ left:.5, right:.5, top:.6, bottom:.6, header:.3, footer:.3 } },
    views:[{ showGridLines:false }] });
  const W = [13, 14, 17, 8, 14, 17, 8];   // A..G
  W.forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  const thin = { style:'thin', color:{ argb:'FF222222' } };
  const BORDER = { top:thin, left:thin, bottom:thin, right:thin };
  const FONT = { name:'맑은 고딕', size:10 };
  const GRAY = { type:'pattern', pattern:'solid', fgColor:{ argb:'FFF3F4F6' } };
  let r = 1;

  /* 글자 폭(한글=2) 기준으로 줄 수를 어림해 행 높이를 정합니다 */
  const wlen = t => [...String(t)].reduce((s, ch) => s + (ch.charCodeAt(0) > 255 ? 2 : 1.05), 0);
  const heightFor = (text, widthUnits) => Math.max(1, String(text).split('\n').reduce((s, ln) => s + Math.max(1, Math.ceil(wlen(ln) / Math.max(widthUnits - 2, 8))), 0)) * 14.5 + 4;
  const colW = (c1, c2) => W.slice(c1 - 1, c2).reduce((a, b) => a + b, 0);

  /* 셀 쓰기: from~to 열을 병합해서 값·서식을 넣는다 */
  const cell = (row, c1, c2, value, o = {}) => {
    const r2 = o.rowEnd || row;
    if(c2 > c1 || r2 > row) ws.mergeCells(row, c1, r2, c2);
    const c = ws.getCell(row, c1);
    c.value = value;
    c.font = { ...FONT, bold: !!o.bold, size: o.size || 10, underline: o.underline ? true : undefined };
    c.alignment = { horizontal:o.h || 'left', vertical:'middle', wrapText:true, indent: o.indent || 0 };
    if(o.fill) c.fill = o.fill;
    if(o.numFmt) c.numFmt = o.numFmt;
    for(let rr = row; rr <= r2; rr++) for(let cc = c1; cc <= c2; cc++){ const x = ws.getCell(rr, cc); x.border = BORDER; if(o.fill) x.fill = o.fill; }
    return c;
  };
  const setH = (row, h) => { ws.getRow(row).height = h; };
  const label = (row, c1, c2, text, o = {}) => cell(row, c1, c2, text, { bold:true, h:'center', fill:GRAY, ...o });

  /* 제목 */
  cell(r, 1, 7, `근로계약서\n〈${type}〉`, { bold:true, h:'center', size:18 }); setH(r, 58); r++;
  /* 사용자 / 근로자 */
  label(r, 1, 1, '(甲)\n사용자', { rowEnd:r + 1 }); label(r, 2, 2, '상 호'); cell(r, 3, 4, C.name || ''); label(r, 5, 5, '대 표'); cell(r, 6, 7, C.ceo_name || ''); setH(r, 22); r++;
  label(r, 2, 2, '주 소'); cell(r, 3, 7, C.address || ''); setH(r, heightFor(C.address || '', colW(3, 7))); r++;
  label(r, 1, 1, '(乙)\n근로자', { rowEnd:r + 1 }); label(r, 2, 2, '성 명'); cell(r, 3, 4, emp.name); label(r, 5, 5, '생년월일'); cell(r, 6, 7, dKD(emp.birth)); setH(r, 22); r++;
  label(r, 2, 2, '주 소'); cell(r, 3, 4, emp.address || ''); label(r, 5, 5, '전화번호'); cell(r, 6, 7, emp.phone || ''); setH(r, Math.max(22, heightFor(emp.address || '', colW(3, 4)))); r++;
  /* 서문 */
  const st = g('cStart') ? dKD(g('cStart')) : '          년    월    일', en = g('cEnd') ? dKD(g('cEnd')) : '          년    월    일';
  const period = isTerm ? `${st} 부터 ${en} 까지` : `${st} 부터 기간의 정함이 없는`;
  cell(r, 1, 7, `甲과 乙은 ${period} 근로계약을 체결하고,\n이에 따라 아래의 근로조건을 성실히 이행할 것을 약정한다.\n- 아   래 -`, { bold:true, h:'center' }); setH(r, 62); r++;
  /* 부서 / 직책 */
  label(r, 1, 1, '부 서'); label(r, 2, 4, g('cDept'), { fill:GRAY }); label(r, 5, 5, '직 책'); label(r, 6, 7, g('cPos')); setH(r, 22); r++;

  let n = 0;
  const lines = (arr) => arr.map((t, i) => `${i + 1}. ${t}`);
  /* 조항: 제목 + 본문 줄들(각각 한 행, 번호 포함) */
  const article = (title, arr, opt = {}) => {
    n++;
    const rows = arr.length;
    label(r, 1, 1, `(제${n}조)\n${title}`, { rowEnd:r + rows - 1 });
    arr.forEach((t, i) => {
      const o = typeof t === 'object' ? t : { text:t };
      cell(r + i, 2, 7, o.text, { h:o.h || 'left', bold:o.bold, indent:o.indent });
      setH(r + i, heightFor(o.text, colW(2, 7)));
    });
    r += rows;
  };

  article('근무장소 및\n업무내용', lines([
    `乙의 근무장소는 [ ${g('cPlace')} ] 내로 하며, 업무내용은 [ ${g('cJob')} ] 로 한다.`,
    '위 1항에도 불구하고 甲이 필요하다고 인정할 경우 乙의 의견을 들어 근무장소 및 업무내용을 변경할 수 있다.'
  ]));
  if(ctrChk('ctr_Prob')) article('수습기간', [
    ...lines(['근로계약일로부터 (    )개월은 수습(시용)기간으로 하며, 동 기간 중의 월 급여는 제5조 임금의 (    )%을 지급한다.',
      '甲은 수습기간 중 乙의 업무능력, 성실도, 적격성, 인품 등을 평가하여 본채용여부를 결정할 수 있다.']),
    { text:'수습기간 적용여부   □적용 ※ 동의자 성명:               (인) ,   □비적용', h:'right', bold:true }
  ]);
  const h3 = [
    `乙의 소정근로시간은 ${g('cDays')} ${ctrTimeKo(g('cS'))} 부터 ${ctrTimeKo(g('cE'))} 까지로 한다.`,
    '제1항에도 불구하고, 회사의 사정에 따라 특정 주의 소정근로일을 변경할 수 있으며 乙은 이에 동의한다.'
  ];
  if(ctrChk('ctr_FixedOT')) h3.push('乙은 제1항의 소정근로시간 외에 업무 특성상 연장, 야간 및 휴일 근로가 발생할 경우 연장, 야간, 휴일 근로함에 동의하며,\n    아래의 고정 시간외근로를 수행한다.');
  h3.push('乙은 업무상 필요에 의해 연장, 야간, 휴일 근로는 반드시 甲의 승인을 요하며, 승인을 득한 근로에 대하여만 수당을 지급한다.');
  article('근로시간', lines(h3));
  article('휴게시간', [`乙의 휴게시간은 ${g('cBreak')} 을 부여한다.\n다만, 상기의 휴게시간은 업무의 진행상황 등을 고려하여 변경될 수 있다.`]);

  /* 제5조 임금 — 표 + 안내 */
  n++;
  const wageStart = r;
  const items = CTR_ITEMS.length ? CTR_ITEMS : [];
  const itemRows = Math.max(1, Math.ceil(items.length / 2));
  const notes = lines([
    '임금항목은 기본급, 고정연장수당, 고정휴일근로수당, 고정휴일연장근로수당, 연차수당 등으로 구성한다.',
    '연장, 야간 및 휴일근로에 대한 법정가산수당은 근로기준법에 정한 바에 따라 지급한다.',
    '임금은 임금지급기일에 4대보험료, 근로소득세 등을 공제한 뒤 乙이 정한 예금통장에 입금(또는 현금지급)한다.',
    `임금산정기간은 당월 1일부터 당월 말일까지로 하며 ${g('cPay') || '익월 10'}일에 지급 한다.`,
    '결근, 휴직 등 乙의 귀책사유로 인하여 근로를 제공하지 못할 경우, 그 기간만큼 임금을 일할 계산하여 지급하지 아니한다.',
    ...(ctrChk('ctr_Adv') ? ['乙은 월급여에 연차수당을 선지급함에 동의하며, 甲은 乙의 자유로운 연차사용을 제한하지 아니한다.'] : [])
  ]);
  const totalRows = 2 + itemRows + notes.length + (ctrChk('ctr_Adv') ? 1 : 0);
  label(wageStart, 1, 1, `(제${n}조)\n임 금`, { rowEnd:wageStart + totalRows - 1 });
  const annual = ctrNum(g('cAnnual')), monthly = ctrNum(g('cMonthly'));
  label(r, 2, 2, '○ 연봉 총액', { h:'left' }); cell(r, 3, 3, annual || '', { bold:true, h:'right', numFmt:'#,##0' }); cell(r, 4, 4, '원', { h:'center' });
  label(r, 5, 5, '○ 월 급여액', { h:'left' }); cell(r, 6, 6, monthly || '', { bold:true, h:'right', numFmt:'#,##0' }); cell(r, 7, 7, '원', { h:'center' }); setH(r, 22); r++;
  label(r, 2, 7, '□ 월 급여액 및 연봉 구성항목'); setH(r, 22); r++;
  for(let i = 0; i < itemRows * 2; i += 2){
    [[items[i], 2], [items[i + 1], 5]].forEach(([x, c]) => {
      label(r, c, c, x ? `${x.name}${x.hrs ? '\n' + x.hrs : ''}` : '');
      cell(r, c + 1, c + 1, x && x.amount ? Number(x.amount) : '', { h:'right', numFmt:'#,##0' });
      cell(r, c + 2, c + 2, '원', { h:'center' });
    });
    setH(r, 32); r++;
  }
  notes.forEach(t => { cell(r, 2, 7, t, {}); setH(r, heightFor(t, colW(2, 7))); r++; });
  if(ctrChk('ctr_Adv')){ cell(r, 2, 7, '동의자 성명:                    (인)', { h:'right', bold:true }); setH(r, 22); r++; }

  if(ctrChk('ctr_Bonus')) article('상 여 금', ['甲은 경영성과에 따라 지급일 현재 재직 중인 자에 한하여 상여금을 지급할 수 있다.']);
  article('휴 일', [`乙이 만근할 경우 ${g('cHolDay') || '______'}요일을 유급주휴일로 부여한다.\n제3조 2항에 따라 주의 소정근로일이 변경될경우 유급주휴일도 변동될수 있다.`]);
  article('연차휴가', ['甲은 乙에게 근로기준법에 따른 연차휴가를 부여하되, 근로자대표와의 서면합의로 특정일을 연차로 대체할 수 있다.']);
  ws.getRow(r - 1).addPageBreak();   // 1쪽 끝

  article('복무규정', lines(['乙은 甲의 복무수칙을 준수 하여야 한다.', '乙은 최선을 다하여 甲의 업무지시에 응해야 하며, 이 계약에 의하여 부과된 업무를 성실히 수행하여야 한다.']));
  article('근로계약\n해지사유', lines([
    '근로 성적 또는 능률이 불량한 자로서 취업이 부당하다고 인정되며, 개선의 가망이 전혀 없을 때',
    '출근 상황이 불량하여 월 3회 이상 징계 처분을 받았거나 연이어 5일 이상 무단결근한 때',
    '신체 또는 정신상 병으로 직무를 감당할 수 없다고 인정될 때',
    '고의 또는 중대한 사유로 회사에 손해를 끼쳤거나 명예를 손상시켰을 때',
    '업무의 축소, 폐쇄 및 영업부진 등 경영상 이유에 의하여 감원이 필요하다고 인정된 때',
    '정기 또는 임시 건강진단 결과 취업 부적격자로 판정된 때',
    '채용결격사유가 발견되었을 때 혹은 학력, 경력을 이력서에 누락시키거나 허위기재 등 부정한 방법으로 채용되었을 때',
    '형사상의 유죄 판결이 확정 되었을 때',
    '규칙을 위반하여 직장 내 질서를 문란케 할 때',
    '회사의 승낙 없이 타 직업에 종사할 때',
    '정당한 사유 없이 지시에 불복종하거나 노무 제공 불이행 등 기타 전 각 호에 준하는 부득이한 사유가 있을 때'
  ]));
  article('손해배상', ['乙은 본인의 귀책사유로 인하여 甲의 재산상의 손해를 끼쳤을 경우에는 그 손해액을 배상하여야 한다.']);
  article('비밀유지', ['乙은 계약기간 중은 물론 계약 종료 후에도 甲의 영업 및 기술과 관련된 비밀, 고객에 대한 개인정보 등 본 계약과 관련하여 취득한 일체의 정보를 타인 및 타 영업장에 누설하거나 영업활동의 자료로 삼아서는 아니되며, 이를 위반하여 甲 또는 제3자에게 재산상 손해가 발생한 경우 이를 배상하여야 하며, 모든 민사·형사상의 책임을 진다.']);
  article('분쟁 해결', ['이 계약으로 인한 법적 분쟁의 관할은 甲의 관할 지방법원 소재지로 한다.']);
  article('법령과의\n관계', ['이 계약에서 정하지 않은 사항에 대해서는 취업규칙 등 사규 및 기타 노동관계법에 정하는 바에 따른다.']);
  if(ctrChk('ctr_Privacy')){
    const pv = r;
    label(r, 1, 1, '개인정보\n수집·이용에\n대한 동의', { rowEnd:r + 3 });
    label(r, 2, 3, '정보의 수집·이용 목적'); cell(r, 4, 7, '당사의 인적자원관리'); setH(r, 22); r++;
    label(r, 2, 3, '개인정보의 항목'); cell(r, 4, 7, '1. 성명, 주민번호, 가족사항\n2. 주소, 이메일, 휴대전화번호 등 연락처\n3. 학력, 근무경력\n4. 기타 근로와 관련된 개인정보'); setH(r, 62); r++;
    label(r, 2, 3, '보유 및 이용기간'); cell(r, 4, 7, '근로관계가 유지되는 기간 및 근로기준법 42조에 따라 필요한 기간'); setH(r, 32); r++;
    cell(r, 2, 7, '◇ 甲은 개인정보를 다른 목적으로 이용하거나 제3자에게 제공하지 않습니다.\n◇ 乙은 개인정보의 수집 또는 이용에 동의하지 않을 권리가 있습니다.\n다만, 개인정보의 수집 및 이용 동의를 거부한 때에는 불이익이 있을 수 있습니다.\n위 내용을 충분히 숙지하고 개인정보의 수집 및 이용에 대하여 동의합니다.\n□ 동의    □ 동의하지 않음', { h:'center' }); setH(r, 82); r++;
  }
  /* 날짜 / 서명 */
  cell(r, 1, 7, g('cDate') ? dKD(g('cDate')) : '년        월        일', { bold:true, h:'center' }); setH(r, 26); r++;
  cell(r, 1, 3, '甲 (사용자)', { bold:true, h:'center' }); cell(r, 4, 7, '乙 (근로자)', { bold:true, h:'center' }); setH(r, 22); r++;
  label(r, 1, 1, '대 표'); cell(r, 2, 2, C.ceo_name || '', { h:'center' }); cell(r, 3, 3, '(인)', { h:'center' });
  label(r, 4, 4, '성 명'); cell(r, 5, 6, emp.name, { h:'center' }); cell(r, 7, 7, '(인)', { h:'center' }); setH(r, 26); r++;
  cell(r, 1, 7, '* 근로계약서를 교부받았음을 확인합니다.                    (인)', { bold:true, h:'right' }); setH(r, 24);
  ws.printOptions = { horizontalCentered:true };
  return wb;
}
