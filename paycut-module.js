/* =====================================================================
   급여삭감동의서 메뉴
   - 직원을 선택하면 직원 관리의 "실수령급여 + 기타수당" 합계가 '기존 월 실수령액'으로 자동 입력됩니다.
   - 삭감률(5~30%)을 고르면 월 감액금액과 변경 월 고정 실수령액이 자동 계산됩니다.
   - 양식(급여삭감동의서.xlsx)과 같은 A4 한 장 문서를 만들어 인쇄 / PDF 저장합니다.
   ===================================================================== */
const PC_RATE_MIN = 5, PC_RATE_MAX = 30;
const PC_COMPANY = '㈜디투덴탈';

const pcEl = id => document.getElementById(id);
const pcNum = v => Number(String(v == null ? '' : v).replace(/[,\s원]/g, '')) || 0;
const pcWon = n => Number(n || 0).toLocaleString('ko-KR') + '원';
const pcEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* '2027-01-05' → '2027년 1월 5일' */
function pcKD(s){
  const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${Number(m[1])}년 ${Number(m[2])}월 ${Number(m[3])}일` : '';
}

/* 삭감 계산 — 원 단위 반올림 (엑셀 양식의 ROUND(기존×삭감률,0)과 같음) */
function pcCalc(base, ratePct, cutMonths, instMonths){
  const b = Math.max(0, Math.round(Number(base) || 0)), r = Number(ratePct) || 0;
  const cut = Math.round(b * r / 100);
  const cm = Math.max(1, Math.round(Number(cutMonths) || 6)), im = Math.max(1, Math.round(Number(instMonths) || 6));
  const total = cut * cm;                       // 삭감 총액 = 월 감액금액 × 삭감 개월수
  const inst = Math.round(total / im);          // 월 분할지급액 (원 단위 반올림)
  const lastInst = total - inst * (im - 1);     // 마지막 달 = 단수 조정
  return { base: b, rate: r, cut, after: b - cut, cutMonths: cm, instMonths: im, total, inst, lastInst, instAfter: b + inst };
}
/* 날짜 계산 (YYYY-MM-DD 문자열) */
function pcAddMonths(ymd, n){
  const m = String(ymd || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if(!m) return '';
  const d = new Date(Date.UTC(+m[1], +m[2] - 1 + n, +m[3]));
  if(d.getUTCDate() !== +m[3]) d.setUTCDate(0);   // 말일 보정
  return d.toISOString().slice(0, 10);
}
function pcAddDays(ymd, n){
  const m = String(ymd || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if(!m) return '';
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + n)).toISOString().slice(0, 10);
}
/* 시작일 + 개월수 → 종료일 (예: 2027-01-01 + 6개월 → 2027-06-30) */
function pcEndFromStart(start, months){ const x = pcAddMonths(start, months); return x ? pcAddDays(x, -1) : ''; }
/* 적용 종료일 다음 날이 1일이면 그 달부터, 아니면 다음 달부터 M개월 → {from:'2027년 7월', to:'2027년 12월'} */
function pcInstRange(end, M){
  const m = String(end || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if(!m) return null;
  const nx = pcAddDays(end, 1);
  const first = nx.slice(8, 10) === '01' ? nx.slice(0, 8) + '01' : pcAddMonths(nx.slice(0, 8) + '01', 1);
  const last = pcAddMonths(first, M - 1);
  const f = s => `${Number(s.slice(0, 4))}년 ${Number(s.slice(5, 7))}월`;
  const sameYear = first.slice(0, 4) === last.slice(0, 4);
  // 표 칸용 줄바꿈 표기: 같은 해면 "2027년 7월 ~ 12월", 해가 바뀌면 두 줄로 나눔
  const cell = sameYear ? `${f(first)} ~ ${Number(last.slice(5, 7))}월<br>(${M}개월)` : `${f(first)} ~<br>${f(last)} (${M}개월)`;
  return { from: f(first), to: f(last), cell };
}

/* ---------------------------- 화면·인쇄 스타일 ---------------------------- */
function pcInjectCss(){
  if(typeof document === 'undefined' || document.getElementById('pcStyle')) return;
  const st = document.createElement('style');
  st.id = 'pcStyle';
  st.textContent = `
  .pc-info{background:#f6f8fc;border:1px solid var(--border,#e3e8f2);border-radius:10px;padding:10px 14px;margin:10px 0 4px;font-size:13px;line-height:1.7;}
  .pc-info b{font-weight:800;}
  .pc-result{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:10px 0 4px;}
  .pc-result .rb{border:1px solid var(--border,#e3e8f2);border-radius:12px;padding:12px 16px;background:#fbfcfe;}
  .pc-result .rb .lbl{font-size:12px;color:var(--muted,#6b7280);margin-bottom:4px;font-weight:600;}
  .pc-result .rb .val{font-size:22px;font-weight:800;letter-spacing:-.3px;}
  .pc-result .rb.cut .val{color:#c0392b;} .pc-result .rb.after .val{color:#1f7a4d;}
  .pc-warn{color:#b45309;font-size:12.5px;margin:6px 0 0;}
  @media (max-width:640px){ .pc-result{grid-template-columns:1fr;} }
  .pc-wrap{overflow-x:auto;}
  .pc-sheet{width:210mm;height:297mm;box-sizing:border-box;margin:0 auto;padding:12mm 19mm 8mm;background:#fff;border:1px solid var(--border,#e3e8f2);
    box-shadow:0 2px 14px rgba(20,27,51,.06);color:#111;font-family:'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif;font-size:10.3pt;line-height:1.6;outline:none;overflow:hidden;}
  .pc-sheet:focus{outline:2px dashed #7aa2ff;outline-offset:4px;}
  .pc-sheet h1{margin:0 0 2.5mm;text-align:center;font-size:22pt;font-weight:800;letter-spacing:.5mm;line-height:1.3;}
  .pc-sheet .pc-sub{text-align:center;font-size:11pt;margin:0 0 6mm;}
  .pc-sheet table{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;}
  .pc-sheet td{height:10.5mm;padding:0 2mm;text-align:center;vertical-align:middle;border:1.2px solid #fff;font-size:10.5pt;line-height:1.3;
    -webkit-print-color-adjust:exact;print-color-adjust:exact;word-break:keep-all;}
  .pc-sheet td.l{background:#e9edf2;font-weight:700;} .pc-sheet td.v{background:#eaf4ff;} .pc-sheet td.g{background:#e8f0e9;font-weight:700;}
  .pc-sheet td.v.big,.pc-sheet td.g.big{font-size:11pt;}
  .pc-sheet .pc-h{margin:5mm 0 1.5mm;font-weight:700;font-size:10.5pt;}
  .pc-sheet .pc-art{margin:4.5mm 0 0;text-align:left;word-break:keep-all;}
  .pc-sheet table.pc-per{margin-top:4mm;} .pc-sheet table.pc-per td.pl{text-align:left;padding-left:5mm;}
  .pc-sheet .pc-date{margin:8mm 0 0;text-align:center;}
  .pc-sheet .pc-sign{margin:5mm 0 0;text-align:center;}
  @media print{
    #tab-cut.tab-panel{margin:0;padding:0;}
    #tab-cut .card{margin:0 !important;border:none !important;box-shadow:none !important;padding:0 !important;}
    #tab-cut .pc-wrap{overflow:visible;}
    #tab-cut .pc-sheet{border:none;box-shadow:none;margin:0;width:210mm;height:296mm;page-break-after:avoid;break-after:avoid;outline:none;}
  }`;
  document.head.appendChild(st);
}

/* ---------------------------- 양식 본문 ---------------------------- */
const PC_ARTICLES = [
  '제1조 (목적) 회사의 지속적인 적자, 매출 감소 및 추가 대출에도 불구한 자금 부족으로 인한 경영위기를 극복하고, 해고를 회피하며 고용을 최대한 유지하기 위하여 회사와 근로자는 급여 조정에 합의한다.',
  '제2조 (급여 조정) 위 표의 실수령액을 기준으로 급여 조정에 합의한다. 실제 세전 임금 및 구성항목은 별도 서면으로 확정하며, 세금·사회보험료 및 법정수당은 관계 법령에 따라 산정한다.',
  '제3조 (적용 기간) 아래 기간에 적용하며 서명일 이전 발생 임금에는 소급 적용하지 않는다. 종료 후 기존 급여로 복원하며 연장은 별도 서면 합의한다. 경영상황 개선 시 조기 복원을 검토한다.'
];
const PC_ARTICLES_2 = [
  '제4조 (근로조건 및 법정 권리) 변경한 임금 외 근로조건은 종전과 동일하게 유지한다. 최저임금 및 법정수당 등 법정 권리를 보장하며 이미 발생한 임금·퇴직급여 청구권을 포기하는 것으로 해석하지 않는다.',
  '제5조 (자발적 합의) 근로자는 경영상황 및 급여 조정 내용을 설명받고 충분히 검토한 후 자유로운 의사로 동의한다. 동의 거부 자체를 이유로 불이익을 주지 않는다. 회사와 근로자는 각 1부를 보관한다.'
];

/* 제3조의2 (삭감액의 분할 지급) 본문 */
function pcInstText(d){
  const rg = pcInstRange(d.end, d.instMonths);
  const when = rg ? `종료 후 ${d.instMonths}개월간(${rg.from} ~ ${rg.to})` : `종료 후 ${d.instMonths}개월간`;
  return `제3조의2 (삭감액의 분할 지급) 적용 기간 중 삭감된 급여의 총액(월 감액금액 ${d.base ? pcWon(d.cut) : '__________원'} × ${d.cutMonths}개월 = ${d.base ? pcWon(d.total) : '__________원'})은 적용 기간 ${when} 매월 급여에 포함하여 월 ${d.base ? pcWon(d.inst) : '__________원'}씩 분할 지급한다. (세후 실수령액 기준${d.base && d.lastInst !== d.inst ? ', 단수는 마지막 달에 조정' : ''})`;
}
function pcBuild(d){
  const blank = '&nbsp;';
  const per = `<tr>
      <td class="l" style="width:25%">적용 기간</td>
      <td class="v pl" colspan="3" style="text-align:left;padding-left:6mm;">시작일: ${d.start ? pcEsc(pcKD(d.start)) : '&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;'}
        <span style="display:inline-block;width:16mm"></span>종료일: ${d.end ? pcEsc(pcKD(d.end)) : '&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;'}</td></tr>`;
  const rg = pcInstRange(d.end, d.instMonths);
  const instRange = rg ? rg.cell : `종료 후 ${d.instMonths}개월간`;
  const signDate = d.signDate ? pcEsc(pcKD(d.signDate)) : '20&emsp;&emsp;&emsp;년&emsp;&emsp;&emsp;월&emsp;&emsp;&emsp;일';
  return `
    <h1>급여 삭감 동의서</h1>
    <div class="pc-sub">경영위기 극복 및 고용유지를 위한 근로계약 변경 합의</div>
    <table>
      <tr><td class="l" style="width:25%">성명</td><td class="v" style="width:25%">${d.name ? pcEsc(d.name) : blank}</td>
          <td class="l" style="width:25%">소속</td><td class="v" style="width:25%">${PC_COMPANY}</td></tr>
      <tr><td class="l">직급</td><td class="v">${d.position ? pcEsc(d.position) : blank}</td>
          <td class="l">생년월일</td><td class="v">${d.birth ? pcEsc(pcKD(d.birth)) : blank}</td></tr>
    </table>
    <div class="pc-h">급여 조정 내역 (세후 실수령액 기준)</div>
    <table>
      <tr><td class="l" style="width:25%">기존 월 실수령액</td><td class="v big" style="width:25%">${d.base ? pcWon(d.base) : blank}</td>
          <td class="l" style="width:25%">삭감률</td><td class="v big" style="width:25%">${d.rate}%</td></tr>
      <tr><td class="l">월 감액금액</td><td class="g big">${d.base ? pcWon(d.cut) : blank}</td>
          <td class="l">변경 월 고정 실수령액</td><td class="g big">${d.base ? pcWon(d.after) : blank}</td></tr>
    </table>
    <div class="pc-h">삭감액 분할지급 내역 (적용 기간 종료 후)</div>
    <table>
      <tr><td class="l" style="width:25%">삭감 총액 (${d.cutMonths}개월)</td><td class="g big" style="width:25%">${d.base ? pcWon(d.total) : blank}</td>
          <td class="l" style="width:25%">분할지급 기간</td><td class="v" style="width:25%">${instRange}</td></tr>
      <tr><td class="l">월 분할지급액</td><td class="g big">${d.base ? pcWon(d.inst) : blank}</td>
          <td class="l">분할지급 기간 월 실수령액</td><td class="g big">${d.base ? pcWon(d.instAfter) : blank}</td></tr>
    </table>
    ${PC_ARTICLES.map(t => `<p class="pc-art">${pcEsc(t)}</p>`).join('')}
    <table class="pc-per">${per}</table>
    <p class="pc-art">${pcEsc(pcInstText(d))}</p>
    ${PC_ARTICLES_2.map(t => `<p class="pc-art">${pcEsc(t)}</p>`).join('')}
    <div class="pc-date">${signDate}</div>
    <div class="pc-sign" style="margin-top:7mm;">근로자 성명: ____________________ (서명 또는 인)</div>
    <div class="pc-sign">주식회사 디투덴탈&emsp;&emsp;대표이사: ____________________ (인)</div>`;
}

/* ---------------------------- 화면 동작 ---------------------------- */
let PC_EMP_ID = '';

function pcEmps(){ return (typeof EMPLOYEES !== 'undefined' && Array.isArray(EMPLOYEES)) ? EMPLOYEES : []; }
function pcRetired(e){ return !!(e.is_retired || (e.retire_date && e.retire_date < new Date().toISOString().slice(0, 10))); }

function pcInit(){
  pcInjectCss();
  const sel = pcEl('pcEmp'), rate = pcEl('pcRate');
  if(!rate.options.length){
    for(let r = PC_RATE_MIN; r <= PC_RATE_MAX; r++){
      const o = document.createElement('option'); o.value = r; o.textContent = r + '%'; rate.appendChild(o);
    }
    rate.value = 15;
  }
  ['pcCutM', 'pcInstM'].forEach(id => {
    const el = pcEl(id);
    if(!el.options.length){
      for(let n = 1; n <= 12; n++){ const o = document.createElement('option'); o.value = n; o.textContent = n + '개월'; el.appendChild(o); }
      el.value = 6;
    }
  });
  const prev = sel.value || PC_EMP_ID;
  sel.innerHTML = '<option value="">— 직원을 선택하세요 —</option>';
  [...pcEmps()].sort((a, b) => pcRetired(a) - pcRetired(b)).forEach(e => {
    const o = document.createElement('option');
    o.value = e.id; o.textContent = e.name + (pcRetired(e) ? ' (퇴사)' : (e.retire_date ? ' (퇴사예정)' : ''));
    sel.appendChild(o);
  });
  if(prev && pcEmps().some(e => e.id === prev)) sel.value = prev;
  pcOnEmp();
}

/* 직원을 바꾸면 기존 월 실수령액을 직원 관리 값으로 다시 채웁니다 */
function pcOnEmp(){
  const emp = pcEmps().find(e => e.id === pcEl('pcEmp').value);
  PC_EMP_ID = emp ? emp.id : '';
  const base = emp ? (Number(emp.salary || 0) + Number(emp.allowance || 0)) : 0;
  pcEl('pcBase').value = base || '';
  pcRender();
}

function pcData(){
  const emp = pcEmps().find(e => e.id === pcEl('pcEmp').value);
  const c = pcCalc(pcNum(pcEl('pcBase').value), pcEl('pcRate').value, pcEl('pcCutM').value, pcEl('pcInstM').value);
  return { emp, ...c, name: emp ? emp.name : '', position: emp ? (emp.position || '') : '', birth: emp ? (emp.birth || '') : '',
           start: pcEl('pcStart').value, end: pcEl('pcEnd').value, signDate: pcEl('pcSign').value };
}

/* 시작일·삭감 개월수가 바뀌면 종료일을 자동으로 채웁니다 (종료일을 직접 고치면 그 값을 유지) */
let PC_END_AUTO = true;
function pcOnStartOrMonths(){
  const st = pcEl('pcStart').value, n = Number(pcEl('pcCutM').value) || 6;
  if(st && (PC_END_AUTO || !pcEl('pcEnd').value)){ pcEl('pcEnd').value = pcEndFromStart(st, n); PC_END_AUTO = true; }
  pcRender();
}
function pcOnEnd(){ PC_END_AUTO = false; pcRender(); }

function pcRender(){
  const d = pcData();
  // 직원 관리 기준 안내
  const info = pcEl('pcInfo');
  if(d.emp){
    const s = Number(d.emp.salary || 0), a = Number(d.emp.allowance || 0);
    info.innerHTML = `직원 관리 기준 &nbsp;<b>실수령급여 ${pcWon(s)}</b> + <b>기타수당 ${pcWon(a)}</b> = <b>${pcWon(s + a)}</b>`
      + (d.base !== s + a ? ` <span style="color:#b45309;">(아래 칸에서 직접 수정한 금액 ${pcWon(d.base)} 적용 중)</span>` : '');
  } else info.textContent = '직원을 선택하면 직원 관리에 입력된 실수령급여와 기타수당 합계가 자동으로 들어갑니다.';
  pcEl('pcCutAmt').textContent = d.base ? pcWon(d.cut) : '-';
  pcEl('pcNewAmt').textContent = d.base ? pcWon(d.after) : '-';
  pcEl('pcTotalAmt').textContent = d.base ? pcWon(d.total) : '-';
  pcEl('pcInstAmt').textContent = d.base ? pcWon(d.inst) : '-';
  pcEl('pcInstAfter').textContent = d.base ? pcWon(d.instAfter) : '-';
  const rg = pcInstRange(d.end, d.instMonths);
  pcEl('pcInstPeriod').textContent = rg ? `${rg.from} ~ ${rg.to} (${d.instMonths}개월)` : `적용 기간 종료 후 ${d.instMonths}개월 (종료일을 입력하면 기간이 표시됩니다)`;
  const w = [];
  if(d.emp && !d.base) w.push('직원 관리에 실수령급여가 입력되어 있지 않습니다. 위 칸에 금액을 직접 입력해 주세요.');
  if(d.start && d.end && d.end < d.start) w.push('종료일이 시작일보다 앞입니다. 날짜를 확인해 주세요.');
  pcEl('pcWarn').innerHTML = w.map(x => `<div class="pc-warn">⚠ ${pcEsc(x)}</div>`).join('');
  const box = pcEl('pcPreview');
  try{ box.innerHTML = `<div class="pc-sheet" contenteditable="true" spellcheck="false">${pcBuild(d)}</div>`; }
  catch(e){ console.error(e); box.textContent = '급여삭감동의서 생성 중 오류가 발생했습니다: ' + e.message; }
}

function pcPrint(){
  const d = pcData();
  if(!d.emp){ alert('먼저 직원을 선택해 주세요.'); return; }
  if(!d.base){ alert('기존 월 실수령액을 입력해 주세요.'); return; }
  const old = document.title;
  document.title = '급여삭감동의서_' + d.name;
  window.print();
  setTimeout(() => { document.title = old; }, 500);
}

if(typeof module !== 'undefined') module.exports = { pcCalc, pcBuild, pcKD, pcEndFromStart, pcInstRange, pcInstText, PC_RATE_MIN, PC_RATE_MAX };
