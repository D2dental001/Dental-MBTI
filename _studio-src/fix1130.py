import json,re
FIX=[
 [" · 1인 전용 진료실",""],
 ["치과보존과 인정의 임상 경력","치과보존과 전공 임상 경력"],
 ["\\n치과보존과 인정의\\n","\\n"],
 ["치과보존과 인정의\\n",""],
 ["\\n치과보존과 인정의",""],
 ["치과보존과 인정의 · 25년차","치과보존과 전공 · 25년차"],
 ["치과보존과 인정의 · 심미보철","치과보존과 전공 25년 · 심미보철"],
 ["보존과 인정의 원장의","25년차 보존과 전공 원장의"],
 ["치과보존과 인정의 대표원장","치과보존과 전공 25년차 대표원장"],
 ["보존과 인정의 대표원장","보존과 전공 25년차 대표원장"],
 ["치과보존과 인정의","치과보존과 전공 25년"],
 ["보존과 인정의","보존과 전공"],
 ["인정의","전공"],
 ["보존과 전공 원장이 직접 하는 자연치아 살리기","25년차 보존과 전공 원장이 직접 하는 자연치아 살리기"],
 ["모든 진료실은 독립된 1인 전용 공간이라 편안하게","독립된 심미 프라이빗 진료실에서 편안하게"],
 ["모든 진료실이 독립된 1인 전용 공간이라","독립된 심미 프라이빗 진료실에서"],
 ["모든 진료실이 1인 전용인","심미 프라이빗 진료실을 갖춘"],
 ["모든 진료실이 독립된 1인 전용 공간입니다","독립된 공간에서 편안하게 진료받으세요"],
 ["모든 진료실이 1인 전용입니다","심미 프라이빗 진료실"],
 ["독립된 1인 전용 진료실","독립된 심미 프라이빗 진료실"],
 ["1인 전용 진료실","심미 프라이빗 진료실"],
 ["1인 전용 공간","심미 프라이빗 공간"],
 ["1인 진료실","심미 프라이빗 진료실"],
 ["엑스레이로 염증 범위를 확인합니다.","문진 및 구강내 검진 후 엑스레이를 촬영하여 신경치료 필요여부를 확인합니다."],
 ["감염된 신경을 제거합니다.","염증이 생긴 신경관내 조직을 제거합니다."],
 ["깨지지 않도록 보철로 보호합니다.","치아파절을 방지하기 위해 보철로 보호합니다."],
 ["신경치료는 염증이 생긴 신경을 제거하고 소독해 자연치아를 지키는 치료입니다. 보존과를 전공한 대표원장이","신경치료는 문제가 생긴 신경관내 조직을 제거하고 소독하여 생체친화성 재료로 밀폐시키는 치료입니다. 25년차 보존과 전공 대표원장이"],
 ["필요한 부위에 정확히 시술합니다.","필요한 부위에 정확하게 정량을 시술합니다."],
 ["멈춘 충치","작거나 얕은 충치"],
 ["작을 때 발견하면","비교적 작을 때 발견하면"],
]
POST=[["25년차 치과보존과 전공 25년","25년차 치과보존과 전공"],["비교적 비교적 ","비교적 "],["25년차 25년차 ","25년차 "],["25년차 보존과 전공 25년","25년차 보존과 전공"],["전공 25년 · 25년차","전공 · 25년차"],["25년차 보존과 전공 25년차","25년차 보존과 전공"]]
src=open('estar.js').read()
lines=src.split('\n');out=[]
for ln in lines:
    if ln.startswith('const ES_COPY'): out.append(ln); continue
    for a,b in FIX+POST: ln=ln.replace(a,b)
    out.append(ln)
src='\n'.join(out)
# stats 1인 -> 3실
src=src.replace("['1','인','전용 진료실']","['3','실','심미 프라이빗 진료실']")
# BA defs
src=src.replace("L7:['깨진 앞니 수복','작게 깨진 앞니 회복','estar/lxL7B','estar/lxL7A']","L7:['깨진 앞니 수복','작게 깨진 앞니 회복','estar/lxRB','estar/lxRA'],\n  DIA:['앞니 틈 레진 수복','벌어진 앞니 사이를 레진으로 메움','estar/diaB','estar/diaA']")
src=src.replace("R:['레진 수복','깨진 앞니 모서리 회복','estar/lxRB','estar/lxRA']","R:['레진 수복','앞니 색과 형태 회복','estar/resinB','estar/resinA']")
src=src.replace("Object.assign(ES_TX.cavity, { ba:['R','L7'] });","Object.assign(ES_TX.cavity, { ba:['R','L7','DIA'] });")
src=src.replace("'esthetic-crown': { title:'올세라믹 · 지르코니아', en:'ESTHETIC CROWN', img:'gum',","'esthetic-crown': { title:'올세라믹 · 지르코니아', en:'ESTHETIC CROWN', img:'crownA',")
src=src.replace("['lxL6A','금속 없이 자연치아처럼','올세라믹 ','심미보철'","['crownA','금속 없이 자연치아처럼','올세라믹 ','심미보철'")
src=src.replace("['lxL7A','과잉진료 없는 정직한 진단','충치 '","['lxRA','과잉진료 없는 정직한 진단','충치 '")
src=src.replace("logo:'asset:estar/eLogoW', logoLight:'asset:estar/eLogoC', logoH:'56'","logo:'asset:estar/eLogoW2', logoLight:'asset:estar/eLogoC2', logoH:'44', name:'e-스타치과의원'")
src+='\n'+'const ES_FIX5 = '+json.dumps([[a.replace('\\n','\n'),b.replace('\\n','\n')] for a,b in FIX],ensure_ascii=False)+';\nconst ES_FIX5_POST = '+json.dumps(POST,ensure_ascii=False)+';\n'+r'''
// 2026-11-30 원장님 피드백: 인정의→전공, 1인 진료실→심미 프라이빗 진료실, 치료 문구, 사진 교체, 로고
function esFix1130(c){
  const q = s => JSON.stringify(s).slice(1, -1);
  let j = JSON.stringify(c);
  for (const [a, b] of ES_FIX5.concat(ES_FIX5_POST)) j = j.split(q(a)).join(q(b));
  j = j.split('{"n":"1","u":"인","l":"전용 진료실"}').join('{"n":"3","u":"실","l":"심미 프라이빗 진료실"}');
  const o = JSON.parse(j);
  const walk = (x, f) => { if (Array.isArray(x)) x.forEach(y => walk(y, f)); else if (x && typeof x === 'object'){ f(x); Object.values(x).forEach(y => walk(y, f)); } };
  walk(o, x => {
    if (x.img === 'asset:estar/lxL6A' && /esthetic-crown/.test(x.href || '')) x.img = 'asset:estar/crownA';
    if (x.img === 'asset:estar/lxL7A' && /cavity/.test(x.href || '')) x.img = 'asset:estar/lxRA';
    if (x.img === 'asset:estar/gum') x.img = 'asset:estar/crownA';
    if (Array.isArray(x.items)){
      const L7 = x.items.find(i => i && i.b === 'asset:estar/lxL7B'), R = x.items.find(i => i && i.b === 'asset:estar/lxRB');
      if (L7){ L7.b = 'asset:estar/lxRB'; L7.a = 'asset:estar/lxRA';
        if (R){ R.b = 'asset:estar/resinB'; R.a = 'asset:estar/resinA'; if (R.d === '깨진 앞니 모서리 회복') R.d = '앞니 색과 형태 회복'; if (R.s === '깨진 앞니 모서리 회복') R.s = '앞니 색과 형태 회복';
          if (!x.items.some(i => i && i.b === 'asset:estar/diaB')) x.items.push({ t:'앞니 틈 레진 수복', d:'벌어진 앞니 사이를 레진으로 메움', s:'벌어진 앞니 사이를 레진으로 메움', b:'asset:estar/diaB', a:'asset:estar/diaA' }); } }
    }
  });
  const s = o.site;
  if (/^asset:estar\/eLogoW$/.test(s.logo || '')){ s.logo = 'asset:estar/eLogoW2'; s.logoLight = 'asset:estar/eLogoC2'; s.logoH = '44'; }
  if (s.name === 'e-스타치과') s.name = 'e-스타치과의원';
  s._fix1130 = 1;
  return o;
}
'''
open('estar.js','w').write(src)
