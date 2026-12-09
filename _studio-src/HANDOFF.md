# 홈페이지 템플릿 스튜디오 — 작업 인수인계 (2026-11-24)

새 대화에서 이 파일을 먼저 읽고 이어서 작업한다. 답변은 항상 한국어.

## 사용자 / 사업 맥락
- 사용자: 디투덴탈(D2dental) 대표. Claude와 의료(치과) 홈페이지 제작 사업을 시작함.
- DENTAL MBTI 관리자 OS(https://dentalmbti.co.kr) 안의 **홈페이지 템플릿 스튜디오**(`hp-studio.html`)와 공개 뷰어(`hp-view.html`)를 만들고 있음.
- 포트폴리오 07 = **신촌 e-스타치과** (사용자의 마케팅 고객). 테마 `luxe`(프리미엄 심미형), 심미(라미네이트·미백) 강조.
- 규칙: 의료법상 **가격·이벤트 문구 금지**, 롤링배너에 원장 사진 금지, 파란색 대신 따뜻한 에스프레소·금색 팔레트, 로고는 **원본 e-스타치과 로고를 고화질로 재현**(eLogoW / eLogoC)만 사용.
- 작업에 필요한 도메인 접근은 묻지 말고 진행. 배포는 GitHub main에 바로 푸시하고 라이브 확인.
- 커밋 작성자 D2dental001, 커밋 메시지 끝에 사용자가 지정한 Co-Authored-By / Claude-Session 줄 유지.

## 저장소 / 배포
- 저장소: `D2dental001/Dental-MBTI` (Vercel 자동 배포 → dentalmbti.co.kr)
- 빌드 결과물: 저장소 루트 `hp-studio.html`, `hp-view.html`, 자산 `assets/hp-studio/` (e-스타 자산은 `assets/hp-studio/estar/`)
- 이 폴더(`_studio-src/`)는 소스와 테스트. `.vercelignore`로 배포 제외됨.

## 작업 환경 복원 (새 세션)
```bash
git clone https://github.com/D2dental001/Dental-MBTI.git /home/claude/dental-mbti
W=/home/claude/hpwork; mkdir -p $W/os $W/shots
cp -r /home/claude/dental-mbti/_studio-src/osb $W/osb
cp /home/claude/dental-mbti/_studio-src/tests/* $W/
ln -s /home/claude/dental-mbti/assets $W/os/assets
cd $W/osb && python3 assemble2.py          # → $W/os/hp-studio.html, hp-view.html
# 테스트: npm i playwright jszip (jszip은 $W/npm/node_modules/jszip 경로를 t2.js가 참조) 후
cd $W && node t8.js   # 회귀 테스트, 'errors []'면 정상
```
배포: `cp $W/os/hp-studio.html $W/os/hp-view.html /home/claude/dental-mbti/` → 커밋 → `git push origin main` → `curl https://dentalmbti.co.kr/hp-studio.html?nc=$RANDOM | grep -c <새 코드 표식>`으로 라이브 확인. Vercel이 배포를 놓치면 빈 커밋으로 재트리거.

## 소스 구조 (osb/)
- `themes.js` 테마 기본·`mapBox()`·`baBlock()`(전후비교) / `blocks.js` 공통 블록·공통 JS(슬라이드, 상담목록 롤링, 커스텀 드롭다운 `select.dd`, 전후비교 드래그 안내) / `pages.js` 페이지 렌더·로고/약도 이미지 치환 / `balance.js` 06 밸런스 테마 / `luxe.js` 07 프리미엄 테마(헤더·서브메뉴·빠른상담바·lvideo 영상블록) / `estar.js` 07 e-스타 시드 콘텐츠 / `app2.js` 에디터 앱 + 기존 저장본 자동 마이그레이션 플래그(_fixPrice, _video, _qs8, _v1080b, _map1 등)
- 콘텐츠 모델 v3: `{v:3, site:{...}, pages:[{id,slug,title,blocks:[{id,type,hidden,data}]}]}`, 이미지 `asset:이름` → `assets/hp-studio/이름.webp`
- 기본 정보에 `mapImg`(약도 이미지) 필드 추가됨 — 있으면 구글지도 대신 약도 + "지도 앱에서 열기" 버튼.

## 오늘 완료한 것 (모두 라이브 배포)
- 메인 영상 1080p 와이드컷 `estar_hero3.mp4` (미소 장면은 사용자가 준 사진으로 교체), 포스터 `heroPoster2.webp`
- 하단 온라인 상담 목록 실시간처럼 롤링(8개 예시 문의 — 실제 문의로 교체 권장)
- 빠른상담 '상담 분야' 반투명 커스텀 드롭다운
- 프리미엄 테마 서브메뉴: 반투명 에스프레소 패널, 현재 메뉴 금색
- 전후비교: 원형 손잡이 + "좌우로 밀어서 전후 비교" 안내 + 처음 보일 때 좌우 흔들기
- 오시는 길 약도: **2026-11-24 13:2x `mapIllust4.webp`로 교체·라이브 배포 완료** (소스 `map/nv8.py`, 거리뷰 기준 현대백화점·이스타 건물 모델링, 1번 출구 서쪽 입구, '신촌역 1번 출구 도보 1분' 배너)

## (완료) 오시는 길 약도 — 아래는 작업 기록
- 정확한 위치(네이버 지도 `map/ref/naver_map.png` 기준, 사용자 확인 사항):
  - 목적지 = **KFC 건물 3층 e-스타치과** (서울 서대문구 신촌로 79). 1층 KFC.
  - **연세로가 KFC 건물과 현대백화점 신촌점 사이**에 있음. 현대백화점 지도상 오른쪽(동쪽)은 **작은 보행로**.
  - 신촌로는 왼쪽 위에서 내려와 신촌역 부근에서 완만히 휘어 오른쪽으로 올라감. 신촌역(2호선)은 그 아래.
  - 출구: 1·2·4번 북쪽, 5·8번 남쪽. 1번 출구에서 현대백화점 앞을 지나 연세로를 건너 KFC 건물로.
- 현재 최신 시안: `map/nvm.png` (생성 스크립트 `map/nv.py`, 렌더 `tests/nvshot.js`). 출구는 지하철 출입구 일러스트, 주변 건물 파스텔.
- 사용자가 원하는 스타일: `map/ref/gpt_style_reference.png` 같은 **GPT 이미지식 자연스러운 일러스트**. (참고: 그 GPT 그림은 위치·주소 '신촌로 179'가 틀림 — 위치는 반드시 네이버 기준)
- 코드 드로잉으로는 질감 한계 → 사용자가 이미지 생성 플러그인 설치함. **다음 단계: Hyper Marketing 플러그인의 `image-generation` 스킬(images_generate, gpt-image / nano-banana 모델)로 `nvm.png`를 위치 참고(image-to-image) + GPT 스타일 참고로 넣어 일러스트 생성 → 사용자 승인 → `assets/hp-studio/estar/mapIllust4.webp`로 저장, `estar.js`의 mapImg와 `app2.js` 약도 마이그레이션을 mapIllust4로 올려 배포.**
- 상표: KFC 할아버지 얼굴 등 로고 그림은 넣지 말고 'KFC' 글자 간판만.

## 설치된 플러그인 (2026-11-24)
Skilldb(find-skills), claude-code-setup, frontend-design, Superpowers, playwright, ralph-loop, Hyper Marketing.
이전 대화에서는 Skilldb 검색 서버·Hyper 서버 도구가 대화 도중 설치라 연결되지 않았음 → 새 대화에서 도구 연결 여부부터 확인.

## 2026-11-24 오후 확인 (다음 대화 필독)
- 플러그인 설치만으로는 Hyper **서버 도구(images_generate)가 연결되지 않음** — 스킬 문서만 있고 `hyperai` CLI도 없음. 커넥터 목록·레지스트리에도 Hyper 없음.
- 사용자 결정: claude.ai 커넥터에 맞춤 커넥터 `https://backend.hyperfx.ai/mcp/` 추가·로그인 후 새 대화에서 진행. (SkillDB도 같은 이유로 미연결 → 맞춤 커넥터 `https://skilldb.dev/api/mcp/catalog`)
- 원인: 클라우드 대화에서는 플러그인의 스킬만 동기화되고, 플러그인에 선언된 원격(HTTP) MCP 서버(hyperfx, skilldb-catalog)는 로드되지 않음. 로컬 실행형(playwright)은 데스크톱 앱을 통해 정상 연결됨.
- 새 대화 첫 단계: ToolSearch로 `images_generate` 확인 → 있으면 `hyper-marketing:image-generation` 스킬 읽고 생성. 없으면 사용자에게 연결 상태 재확인 요청(대안: Chrome의 ChatGPT로 생성).
- 생성 프롬프트(위치 참고 `map/nvm.png` + 스타일 참고 `map/ref/gpt_style_reference.png`):
  > 첨부 1(위치 지도)의 도로·건물 배치를 그대로 유지하고, 첨부 2의 부드러운 아이소메트릭 일러스트 스타일(파스텔 건물, 둥근 나무, 따뜻한 햇살 톤)로 다시 그려줘.
  > - 목적지: 신촌로 북쪽 모서리의 4~5층 건물. 1층에 빨간 'KFC' 글자 간판만(인물 얼굴 로고 금지). 건물 위에 핀과 "e-스타치과 3층" 말풍선(에스프레소 브라운 + 금색 톤)
  > - KFC 건물과 현대백화점 신촌점 사이에 '연세로' 도로. 현대백화점은 그 오른쪽 큰 건물, 백화점 오른쪽은 좁은 보행로
  > - 신촌로는 왼쪽 위에서 내려와 신촌역 부근에서 완만히 휘어 오른쪽으로 올라감
  > - 신촌역(2호선, 초록 표지)은 신촌로 아래쪽. 출구 1·2·4번 도로 북쪽, 5·8번 남쪽, 지하철 출입구 모양
  > - 1번 출구 → 현대백화점 앞 → 연세로 횡단보도 → KFC 건물 점선 화살표
  > - 주소·번지수 글자 금지, 가격·이벤트 문구 금지. 16:10 가로, 고해상도
- 생성 결과는 네이버 지도(`map/ref/naver_map.png`) 기준으로 위치 대조 후 사용자 승인 → mapIllust4.webp 적용·배포.

## 줄바꿈 검사 (2026-11-24 추가 — 제작 시 필수)
- 사용자 지시: 줄바꿈이 어색하거나 열 간격 때문에 불필요하게 줄이 바뀌는 부분은 Claude가 스스로 판단해 처리할 것.
- 검사: `node twrap.js <임의번호> 1280,1180` / `node twrap.js <임의번호> 390,360` → `wrap_<번호>.json` (편집용 `x-t` 태그 안 글자까지 검사, 미리보기 iframe 폭을 직접 바꿔서 검사). `lm b`(숫자+단위 글자크기 차이)·공지 목록 날짜 줄·`단어중간`만 있는 강제줄바꿈 경계는 오탐.
- 규칙(luxe.js 끝): 제목 `text-wrap:balance`, 문단 `pretty`, `word-break:keep-all`, 숫자·전화·버튼 nowrap, 강제 `<br>`이 있는 제목·문단은 공개 화면에서 `.seg` 단위로 나눠 균형 적용(blocks.js init, 편집 화면 제외). 대표원장 이력은 위→아래 채움(`--rows`), 왼쪽 학력·자격 / 오른쪽 학회·연수.

## SEO·AEO·GEO (2026-11-24, 1~9 사용자 최종 승인·적용 완료 — 10번 이후는 도메인 준비 후 진행, 대기)
- 페이지별 `seoTitle`/`seoDesc`(페이지 관리 → 검색 노출 설정), 기본 정보에 `siteUrl`·`altNames`·`areaServed`·네이버/구글 확인 코드.
- 내보내기: canonical·og:url·절대 og:image·twitter·robots, JSON-LD(@graph: Dentist·WebSite·WebPage·BreadcrumbList·FAQPage·Service) = pages.js `seoJsonLd`, ZIP에 robots.txt·sitemap.xml·llms.txt = `seoFiles`.
- e-스타 데이터: estar.js `ES_SEO`·`ES_SITE_SEO`(siteUrl은 가정값 https://star-dental.kr — 도메인 확정 시 수정)·`esApplySeo`(저장본 플래그 `_seo1`). 진료시간 JSON-LD는 사이트 표기 기준 — 실제 시간 확정 필요(외부 플랫폼과 불일치).
- 미적용(사용자 작업): 10 도메인·https·301, 11 진료시간·건물명 통일, 12 문의 이메일, 13 서치콘솔·서치어드바이저, 14 네이버 플레이스.
- 검증: `node texport.js`(내보내기 파일 → export/), `tseomig.js`(저장본 적용).

## 그 외 참고
- 영상 제작 스크립트: `vid/make2.py`(사진→Ken Burns 1080p), `vid/up.py`(EDSR 2배 업스케일). 원본 사진은 이 저장소에 없음(필요시 사용자에게 재요청 또는 `assets/hp-studio/estar/` 자산 사용).
- 로고 재현 소스: `logo/globe.svg`, `logo/final.html`.

## 2026-11-24 치료후기 → 상담 이야기
- 지어낸 예시 후기(김**님 등)는 의료광고·허위후기 문제로 제거. `c_consult` 블록(luxe.js)으로 '이런 고민으로 찾아오십니다' 12개(무삭제 라미네이트 7) 교체. 사이트에 이미 있는 사실만 사용.
- 저장된 사이트는 app2.js 마이그레이션(`_con1`)이 예시 후기일 때만 교체. 메뉴명 '상담 이야기', SEO 제목·설명 갱신, FAQPage JSON-LD에도 포함.
- 공개 화면에서 'e-스타' 같은 하이픈 단어는 `.nw`로 묶어 줄 끝에서 안 끊김.

## 2026-11-26 08 모두의마케팅 (치과 홈페이지 제작사 자체 홈페이지)
- `osb/modoo.js` (assemble2.py에 추가). SEED once:'modoo'. luxe 디자인 + `site.luxeTone:'navy'`(LUXE_TONES/toneCss, luxe.js) 로 네이비·청록 톤.
- 사진: `assets/hp-studio/modoo/` — e-스타 실제 화면·디자인 샘플 캡처로 만든 목업(`/home/claude/hpwork/mdimg.py`로 재생성).
- 사이트 옵션 추가(모두 기본값은 기존과 동일): ldType(구조화 데이터 종류, 기본 Dentist), qbarHideEmpty·qLoc·qLocLabel·mbAlt·mbAltLabel(퀵바/모바일 하단바), formTopics(상담 분야 목록). about 블록 작은 글씨 'D2 DENTAL' → nameEn.
- c_steps 6개면 PC에서 3열 2줄.
- 남은 것: 전화·주소·이메일·사업자 정보·대표 사진·로고(사용자 제공 대기). 상호 '모두의마케팅'은 35류 상표 출원(40-2026-0178947, 주식회사 모두의마케팅) 존재 — 사용자에게 안내함.

### 2026-11-26 08 모두의마케팅 v2 (d2dental 방식)
- luxeTone 'd2': 고딕(Pretendard) + 크림 바탕 + 청록 포인트 + 밝은 메인 배너. 이미지 재생성 스크립트 mdimg2.py (e-스타 로고 흐림 처리 포함).
- 홈 순서: 메인 배너 → POINT → 개선 전후 비교 배너(sig, 1개면 넓은 배너형) → 제작 사례 8 → 숫자 → 서비스 → 과정 → FAQ → CTA. 제작 사례 페이지 12개(실제 제작: e-스타 3, D2 Dental 2).
- 개선 전 화면은 임시 이미지(baBeforePc.webp '개선 전 화면 (준비 중)'). 예전 star-dental.kr이 내려가 있고 web.archive.org는 이 환경에서 막힘 → 사용자 캡처 또는 크롬으로 보관소(20250420) 캡처 후 교체.
- c_treat 버튼에 href 지원(없으면 기존처럼 전화).

## 2026-11-30 김소연 원장님 피드백 반영
- 로고 재제작: `assets/hp-studio/estar/eLogoC2.webp`(남색 글자)·`eLogoW2.webp`(흰 글자) — 'e-스타치과의원' 전체 표기, 원본처럼 지구 엠블럼+글자 한 줄. 소스 `logo/logoC.html`·`logoW.html`(Gowun Batang 700 + Noto Serif Italic e). 헤더 logoH 38, 모바일 폭 min(56vw,230px).
- 문구: 인정의 → 전공(경력 라벨 '치과보존과 전공 임상 경력', 이력 목록에서 인정의 줄 삭제), '모든 진료실/1인 전용 진료실' → '심미 프라이빗 진료실'(통계 3실), 신경치료 설명·과정(진단/신경 제거/크라운), 보톡스 '정확하게 정량을', 충치 '작거나 얕은 충치', '비교적 작을 때', 신경치료 상단 '25년차 보존과 전공 원장이…'.
- 사진: 올세라믹 페이지·첫 화면 카드 → `crownA`(원장님 제공 크라운 사진), 충치·레진 사례: 레진 수복=`resinB/resinA`(원장님 제공), 깨진 앞니 수복=기존 레진 사진(lxRB/A, 크라운 사진 lxL7 제거), 앞니 틈 레진 수복 `diaB/diaA` 추가, 첫 화면 충치 카드 lxRA.
- 모바일 메뉴 겹침 수정(헤더 블러가 고정 메뉴를 가두던 문제, luxe.js 끝).
- 저장본 반영: estar.js `esFix1130`(ES_FIX5 부분 문자열 치환 + 사진 교체), app2.js 플래그 `_fix1130` — **관리자가 스튜디오를 한 번 열어야 공개 화면에 반영**. 검증 `node tmig.js`(이전 빌드 os/old-studio.html → 새 빌드).
- 대기: 내부 사진(1월 초 인테리어 후 교체), FAQ 보강(원장님 추가 질문 대기), 사용자가 함께 올린 '신촌 e스타치과' 전후 사진 2장(KakaoTalk_20261127_170323779) 사용처 미정.

## 2026-11-30 (2차) 원장님 추가 요청 반영
- 로고 v3 `eLogoC3`/`eLogoW3`: e가 아래로 치우친 문제 수정(원본 비율 측정 `logo/meas.py`: e·한글 세로 중심 동일, 엠블럼 대비 글자 높이 0.64·e 0.60), e는 Noto Serif Italic 500.
- 충치 · 인레이 → **충치치료**(메뉴·제목·카드). 페이지에 '충치 크기에 따른 치료 방법'(레진·인레이·크라운) 블록 추가 — 원장님 블로그 글은 이 환경에서 네이버 차단으로 못 열어 일반적인 설명으로 작성, 블로그 원문 받으면 문구 맞출 것.
- 사랑니: '안아픈 마취 & 안아픈 발치' 포인트 추가 (참고: `scanner.webp`는 실제로는 무통마취기 사진).
- 메인 진료 카드 10개 순서: 라미네이트·미백·잇몸·올세라믹·신경치료·**임플란트(implantT, 코드로 그린 일러스트)**·충치치료·사랑니·턱관절·보톡스. PC 10개일 때 5열.
- 원장 이력에 '부산대학교병원 인턴 · 레지던트 수련' 추가, 소개 문구 '심미 프라이빗 진료실을 갖추고 있습니다'.
- 치료 사례 페이지에 '앞니 사이 공간 레진 수복' 2건(spaceB/A, diaB/A).
- 모바일 화면 흔들림 대응: 메인 배너 높이 100vh → 100svh.
- 저장본 반영 함수 `esFix1130b`(플래그 `_fix1130b`).
- 대기: 임플란트 페이지 내용(기존 홈페이지 star-dental.kr/c06/c06_04.php 참고하기로 했으나 사이트가 내려가 있어 원문 필요), FAQ 보강, 내부 사진.

## 2026-11-30 (3차) 임플란트 페이지 개편
- 기존 홈페이지 star-dental.kr/c06/c06_01~06 (이미지로만 된 페이지, `ref/oldsite/`에 보관) 내용으로 임플란트 페이지 재구성: 정의·종류(최소 절개/발치 즉시/틀니/심미)·구조·장점·추천 대상·FAQ. 가격·이벤트·옛 보험 기준(70세)은 제외, 보험은 '만 65세 이상 조건부' 안내만.
- 페이지 대표 사진 implantT(그림), 추천 대상 lxCare. 저장본 반영 `esFix1130c`(esRebuildPage, 플래그 `_fix1130c`).
- 원장님 블로그(m.blog.naver.com/estarclinic/224235443460)는 이 환경에서 네이버 차단 → 충치치료 문구는 원문 받아서 다시 맞출 것.

## 2026-11-30 (4차) 충치치료 페이지 — 원장님 블로그 글 기준
- 블로그 「신촌역치과 충치치료 방법 총정리 | 레진 vs 인레이 vs 크라운」 스크린샷(`ref/blog/`)으로 재작성: 1~3단계(레진/인레이/크라운), 한눈에 비교(블로그 그림 `cavDiagram2`), 타이밍, 이런 증상이면 내원, 진료 원칙, FAQ. **비용은 전부 제외**.
- 사례에 '세라믹 인레이'(블로그 사진 crop `inlayCB/CA`) 추가. esTx에 `extraEarly` 옵션(추가 블록을 POINT 앞에). 저장본 반영 `esFix1130d`(`_fix1130d`).
- 네이버 블로그는 크롬 확장·WebFetch 모두 차단, 컴퓨터 화면 보기는 브라우저 '보기 전용'(스크롤 불가) → 사용자에게 스크린샷 요청이 가장 빠름.

## 2026-11-30 (5차) 1인 프라이빗 진료실 · 임플란트 메뉴 확장
- 첫 화면 숫자: '1인 · 프라이빗 진료실'(사용자 지시). 이전 마이그레이션이 통계 객체 키 순서 때문에 못 바꾼 것 → `esFix1130e`에서 객체 단위로 수정.
- 임플란트 메뉴: 임플란트(제목 '신촌역 치과 임플란트') + 최소 절개 / 발치 즉시 / 틀니 / 심미 임플란트 하위 페이지 신설(기존 홈페이지 c06_02~05 내용·이미지). 각 페이지 SEO 제목에 '신촌 ○○ 임플란트 | 신촌역 e-스타치과'.
- 기존 홈페이지 이미지 추출: impMinB/A, impImmB/A, impEstB/A, impDenture(과정 6컷 합성, `impl/den.html`), impParts(구조도, 파란 표시 인페인트 + `impl/parts.html`), impDenA.
- 임플란트 페이지에 LOCATION(신촌역 1번 출구 · 목 야간진료 · 18년) 블록, 사례 3건, FAQ 위치/기간 추가. 저장본 반영 `esFix1130e`(`_fix1130e`, 새 페이지·메뉴 삽입).

## 2026-11-30 (6차) 퀵배너 연결
- 카카오 채널 https://pf.kakao.com/_auFPj/chat , 네이버 예약 https://m.booking.naver.com/booking/13/bizes/417153 , 상담 메일 estarclinic@naver.com (formsubmit 첫 신청 시 확인 메일 Activate 필요). `esFix1130f`(`_fix1130f`).
- 카카오 채널 비즈니스 인증 미완료 — 병원(대표원장) 명의로 신청 필요.
- 카카오 채팅방 '이전 페이지: dentalmbti.co.kr' 카드 방지: pages.js renderSite에서 export가 아닐 때 pf.kakao.com 링크에 referrerpolicy=no-referrer. 자체 도메인 배포본은 referrer 유지(도메인 연결 후엔 e-스타 OG 카드가 뜸).

## 2026-12-01 원장님 피드백 (카카오톡)
- 첫 화면 철학 문구 '과잉진료 없이 / 소중한 자연치아를 오래 지켜갑니다', '심미 프라이빗 진료실' → '프라이빗 진료실'(전체).
- 라미네이트: 한국인 AI 모델 사진 lamiKo(상단)·lamiKoSq(ILLUMINATE)·lamiKo3(FOR WHOM 3명), 제작 갤러리 '자연스럽게 밝은 색감' → labCloseK(원장님 수정 모형 사진). 사례 H6 → lamiCaseB/A(원장님 제공 전후), H4·H6 제목 '라미네이트'. 포인트 '치아를 깎지 않고 진행합니다', '앞니 때문에', STEP4 '정밀하고 강력하게 접착 후', FAQ '보통 2회', '치아와 치조골 성장'.
- 미백: '분해해 하얗게 만들어줍니다', '수만 명' → '2만 3천여 명'('19년, 2만 3천여 명 시술의 미백 노하우'), 체크리스트 '원할 경우 자가 미백 병행'.
- 18년 → 19년 전체(통계 포함).
- 저장본 반영 `esFix1201`(`_fix1201`) — 관리자가 스튜디오를 한 번 열어야 공개 화면 반영.
- 모바일 챕터 고정(원장님: 캡처하려 하면 화면이 위아래로 움직임): site.mSnap → body.msnap. 900px 이하에서 html scroll-snap y proximity, 각 블록(main>.blk) 시작에 맞춰 멈춤(scroll-margin 64), 긴 섹션 안은 자유 스크롤, .rv 등장 효과는 이동 없이 투명도만. body overflow-x:hidden이 body를 스크롤 컨테이너로 만들어 스냅이 안 걸리던 문제 → msnap일 때 overflow-x:clip. e-스타 저장본은 `esFix1201b`(`_fix1201b`).
- (보완) 자동 스냅은 느린 스크롤/휠에서 화면이 섹션 시작으로 되끌려가는 문제 → 공개 화면에서 스냅 해제(등장 효과 투명도만 유지). 비교용 임시 페이지 snaptest-{a,b,c}-{home,lami}.html (A 스냅, B 없음, C 손 뗀 방향으로만 22% 이내 맞춤, /home/claude/snapt/magnet.js). 사용자 선택 후 반영하고 임시 페이지 삭제.
- 사용자 선택: B(스냅 없음). 임시 페이지 삭제.

## 2026-12-01 직전 상태 백업·되돌리기 (사용자 요청: 수정할 때마다 바로 직전으로 초기화 가능하게)
- 내용(저장소 데이터): 스튜디오가 열릴 때 자동 업데이트(esFix 등)로 바뀐 포트폴리오, 그리고 [저장]할 때마다 바뀌기 전 내용을 Supabase Storage `hp-images/<id>/_bak/prev.json`(+ 시각별 사본)에 보관. 편집 화면 상단 '⟲ 직전 상태로' → 불러온 뒤 [저장]. 되돌릴 때 `_fix*`·`_v*` 등 플래그는 현재 값 유지(자동 업데이트 재실행 방지). 한 번 더 누르면 원래대로(저장 시 다시 백업). 검증 `node tundo.js`.
- 코드: 수정 라운드마다 직전 커밋을 `_studio-src/BACKUPS.md`에 기록(이 환경에서는 git 태그 push가 막혀 있음).

## 2026-12-01 모바일 줄바꿈 다듬기 (site.kWrap → body.kwrap, e-스타만)
- blocks.js 실행 스크립트 끝(편집 모드 제외): 한 글자 낱말은 다음 낱말과, 의존명사(수·것·건·분·명…)·'없이/아니라/있는지/않고'는 앞 낱말과, '·'은 앞(제목은 앞뒤)과, 숫자끼리(2만 3천)는 붙임(nbsp). 제목이 여러 줄이면 첫 쉼표 뒤에서 줄바꿈 — 단, 줄 수가 늘고 쉼표 뒤가 다시 두 줄 이상이 되면 취소. 넘치면(overflow-wrap normal로 측정) 가벼운 규칙 → 원래대로. 창 크기 바뀌면 다시 계산. 템플릿 문자열 안이라 정규식 역슬래시는 두 번(\\d).
- 점검 스크립트 `tbreak.js <폭>`(모든 페이지 제목·문단 줄 나눔 출력). 360·320에서 확인.
- '치경부마모증 치료 치료 과정' 같은 제목 중복 수정(소스 + esFix1201c).

## 2026-12-01 (4차) 하단 사업자 정보 · 문구
- site.biz: '상호 이스타치과 · 대표자 김소연 · 사업자등록번호 110-20-37684 / 주소 서울시 서대문구 신촌로 79(창천동, 3층) · 전화 02-333-2028'(사업자등록 정보 그대로). 하단 정보는 ' · ' 단위로 줄 안 끊김(넘치면 풀림, blocks.js ftw).
- '셰이드 가이드' → 'shade guide', '칼 대신 레이저로' → '레이저로'. 저장본 esFix1201d(_fix1201d).

## 2026-12-01 (5차) 의료법 점검 + 전후사진 회원 열람
- site.baLock → body.balock + data-hps(사이트 이름). blocks.js 실행 스크립트: 비회원은 .ba의 시술 후 사진(.ba-a) 흐림(blur 7px)+자물쇠+로그인 버튼(슬라이더 50% 고정), .lrl 영상도 흐림. 로그인/회원가입 모달(.hpm).
- 회원은 포털(Supabase Auth/accounts)과 완전히 분리: `hp_members.sql`(저장소 루트)을 Supabase SQL Editor에서 한 번 실행해야 동작. 표 hp_members/hp_member_sessions(RLS, 직접 접근 불가), 함수 hp_member_signup/login/check/logout/delete/ready(bcrypt, 90일 토큰). 토큰은 localStorage 'hpm_<사이트이름>'. 공개 화면(view.html)이 window.__HPSB로 URL·키 전달. 내보내기본(자체 도메인)은 아직 __HPSB 없음 → 도메인 연결 시 head에 추가 필요.
- 문구 수정 ES_FIX9(100%, 안아픈, 반영구, 무료 상담, 자연치아처럼, 걱정 없는, 검증된, 전문 등), 진료 페이지 24곳에 c_caution(부작용 및 주의사항) 블록, 가상의 '온라인 상담' 목록(답변완료/날짜) → 상담 분야 안내. 개인정보 안내에 회원 항목 추가. esFix1201e(_fix1201e).

## 2026-12-01 (6차) 사용자 결정
- 전후사진 잠금 해제(baLock 0, 드래그 비교 그대로). 잠금 기능·hp_members.sql은 코드에 남겨 둠(site.baLock=1이면 다시 켜짐).
- 원래대로 되돌린 표현(근거 있음): 통증 걱정 없이/통증도 거의, 1~2회 충분한 효과, 만족도, 검증된 미백제, 엄마와 아기 모두 안전한(+안전한 마취제), 채워서 안전하게, 자연치아처럼, 잇몸 변색 걱정 없는, 안아픈 마취·발치. esFix1201f(_fix1201f).
- 유지한 수정: 100%, 반영구, 잘 깨지지 않습니다, 신경치료 전문인→주로 다루는, 잇몸 성형 전문 레이저→시술용, 무료 상담→상담, 골드 최고→우수. 부작용 안내 블록·상담 목록 정리 유지.
- (7차) 원장님 지적 사진은 '앞니 라인 · 교합 확인'(labMirror)이었음 → labCloseK를 그 자리로, '자연스럽게 밝은 색감'은 원래 labClose로 복구. esFix1201g.

## 2026-12-01 (8차) 카카오톡 채널 = 간편 회원, 비대면 진료 배너
- baLock 다시 켬. 회원 확인은 카카오톡 채널 친구 추가 버튼 → [채널 추가를 완료했어요] → localStorage 'hpm_ch_<사이트이름>'(1년). 실제 친구 여부는 검증하지 않음(자기 확인 방식). 헤더에 '로그인/회원' 버튼(.hd-mem). 비회원도 드래그 유지, 시술 후 쪽(.ba-a)만 흐림+음영+자물쇠(오버레이가 --p 따라 이동, 좁으면 컨테이너 쿼리로 글자 숨김). data-kch = site.kakao의 /chat → /friend.
- 이전 Supabase 회원(hp_members.sql) 방식은 코드에서 제거(SQL 파일만 남음, 실행 불필요).
- 진짜 친구 여부 확인이 필요하면: 자체 도메인 연결 후 카카오 로그인 + 채널 관계 확인 API(비즈앱) 필요.
- 메인 비대면 진료 배너 블록 ltele(luxe.js): 닥터나우 https://app.doctornow.co.kr/mng78bp, QR teleQR.webp(segno 생성), 대상 안내 4줄. about 블록 앞. 
- 문구: PFM 크라운은, 특수 세라믹으로, 세라믹 지르코니아, 시림이나 통증, 강한 힘에, 세균과 잔존 조직이 없어질 때까지 철저히 소독. esFix1201h(_fix1201h).
- (9차) 퀵배너(PC 오른쪽 .qbar)·모바일 하단바(.mb4 → 5칸 .m5)에 '비대면 진료' 추가: site.qTele(닥터나우 링크), 아이콘 LX_TELE. esFix1201i.
- (10차) 발치 즉시 '충분하고 뿌리 끝 염증이 없다면', FOR WHOM '신촌 치과' 삭제, '19년째 진료 중이며 향후 20년 뒤까지 사후관리', 오시는 길 '앞을 지나 연세로를 건너면' 삭제→'옆'. esFix1201j.

## 2026-12-02 고객용 시안 링크 (복제 보호)
- 스튜디오 편집 화면 [🔒 고객용 시안] → 받는 분·기간(3/7/14/30일)·PIN(선택) → 모든 페이지를 view 모드로 렌더해 '완성 화면'만 스냅샷(cpBuild). 편집 속성(data-img 등)·SEO 메타·JSON-LD 제거, 자산 경로 /assets/hp-studio/ → /a/ (vercel.json rewrite) 로 폴더명 숨김, 페이지별 gzip+base64.
- 저장: Supabase `hp_previews`(RLS 관리자만) / 고객은 RPC `hp_preview_get(token,page,pin)`으로 한 페이지씩만 받음(만료·끊김·PIN 10회 실패 15분 잠금·열람 기록 hp_preview_views). **`hp_previews.sql` 실행 필요.**
- 고객 주소: https://dentalmbti.co.kr/v/<토큰> → v.html(엔진 없는 작은 로더). 받는 분 이름 워터마크(전면 반복), '시안 · 날짜까지 열람' 배지, 우클릭·드래그·선택·복사·Ctrl+S/U/P/C·F12 차단, 인쇄 차단, 상담 신청 전송 막음, iframe 삽입 차단(X-Frame-Options), noindex.
- 남은 위험: hp-studio.html·hp-view.html 파일 자체는 공개 주소라 주소를 알면 엔진을 받을 수 있음(로그인은 화면만 막음). 기존 🔗 공유 링크는 내부 확인용으로 안내 문구 추가.
- 버그 수정: 하이픈 단어 묶기(.nw)가 <title>까지 바꿔 탭 제목이 'e-스타치과'→'타치과'로 보이던 문제(blocks.js 424, title/head/option 제외).
- 테스트: tcp.js(스냅샷 크기·유출 검사), tvl.js(로더 끝까지, Supabase 모의).

## 2026-12-02 원장님 요청 (esFix1202a)
- 메인: 진료 타일 순서 신경치료·임플란트·충치·미백·라미네이트·사랑니 → 나머지. 시그니처(sig)·치료전후(ba) 블록을 info 앞(맨 아래)으로. 메뉴: 자연치아보존을 심미치료 앞으로.
- 충치: 1단계 '법랑질에만…' 삭제, 2단계 '강도가 부족하거나 음식물이 낄 수… 인레이 치료가 추천', 소개 사진 cavResin(원장님 사진, 흐린 배경 4:3).
- 치경부: 소개 사진 cervCase(원장님 사진 위쪽), 치료 사례 c_ba 추가(cervB/A).
- 오버레이: d2dental.co.kr/overlay 이미지 — 소개 ovIntro(case-overlay1, 시술 후 없음), 사례 ovB1/A1·ovB2/A2(ov-case2 4분할, 잠금 적용).
- 토요일 2시 30분(FAQ·진료시간·구조화데이터), '부산대학교병원 치과보존과 인턴 · 레지던트 수련', 오시는 길: '연세대 · 서강대', 창천동 카드 삭제, 지도 앱 → 네이버 지도(site.mapUrl, pages.js), 보톡스 '국산 또는 수입산 정품 보톡스 50유닛 정량 사용', 특별함 맨 위 '자연치아 보존 우선'(c_treat NATURAL TOOTH FIRST).
- (12/2 2차, esFix1202b) c_treat에 ar('auto'=사진 원래 비율 틀)·imgOpen(회원 공개 원본) 필드. 잠금 사이트(balock)에서 비회원은 img(잠금본), 회원(body.mem)은 imgOpen. 클릭 시 채널 추가 창.
  - 충치 소개 cavResinP(원본 세로, ar auto). 오버레이 소개 ovIntroLk(case-overlay1의 AFTER 칸 흐림·음영·자물쇠를 그려 넣은 이미지)/ovIntro(원본).
  - 충치 '치료 사례'(제목 변경)를 신경치료·재신경치료·충치치료 하단(부작용 안내 위)에 동일하게.
  - PC 메뉴 '턱관절 · 보톡스' 세 줄 줄바꿈 → nowrap + 1560/1320px 이하 간격 축소(1320 이하 전화번호 숨김).
- (12/2 3차, esFix1202c) 오버레이 소개 사진 = d2dental.co.kr/overlay의 ov-case2(2개 케이스 전/후 4칸) 원본 ovCase2 / 오른쪽 AFTER 두 칸 흐림·음영·자물쇠 ovCase2Lk, 틀 ar auto(3:2).

- 12/2-d: 디투덴탈 ov-case2는 좌상단만 BEFORE, 나머지 3칸 AFTER(사용자 확인). e-스타 오버레이 소개=ovFixLk/ovFix, c_ba는 ovB1/ovA1 1쌍만(ovB2/ovA2 사용 금지). 이미지 생성: _studio-src/mk_ovlock.py
- 12/2-e: esFix1202e. c_ba 항목에 cmp(비교 그림, 잠금 없음) 지원. 금 간 어금니 사진(illu/crackMolar_src)은 위치 미확정으로 미사용.
- 12/2-f: esFix1202f. 삽화 원본 _studio-src/illu/*.html (node shot.js 로 렌더). 금 간 어금니 사진은 사용자 지시로 미사용.
- 12/3-a: esFix1203a(19년→18년, 사례 사진), esFix0101(2027-01-01 KST 이후 18→19년, 25→26년, "25년 넘게"는 제외).
- 12/3: samples.js (smpBuild, SMP_MAPS 디자인별 메뉴, SX 진료 원고, smpHomeSafe 의료광고 정리). 플래그 site._smp. 사진 assets/hp-studio/smp/ 19장(ChatGPT 생성, 글자 없음).

## 게시(공개) · 병원별 데이터 원칙 (2026-12-04)
- 공개 홈페이지 = 스튜디오 [🌐 게시] → 완성된 정적 HTML(페이지별 + sitemap/robots/llms) + 사진(내용 해시 이름)을 Supabase Storage `hp-sites/<사이트키>/`에 업로드, 표 `hp_sites`(site_key, domains[])에 도메인 연결. 사이트키 = site.siteKey 또는 포트폴리오 id. 도메인 = 기본 정보의 siteUrl(+ site.domains).
- 서버 = Cloudflare Worker `cf-sites/` (도메인 → 연결표 → 저장소 파일). 미리보기 `/_s/<키>/`(noindex). www → 루트 301.
- 설정: `hp_sites.sql` 1회 실행. Worker 배포는 Cloudflare 대시보드에서 이 저장소 `cf-sites` 폴더 연결.
- 게시본은 병원별 스냅샷: 공용 코드가 바뀌어도 다시 게시하기 전까지 그대로.
- **병원별 수정은 공용 코드(esFix… 마이그레이션) 금지.** 스튜디오에서 직접 편집하거나 `await HP.patch('<제목 또는 id>', c => {...}, '메모')`(백업 자동)로 그 병원 저장본만 수정 → [게시]. 기존 esFix 코드는 적용 완료 상태로 동결(새로 추가하지 않음).
- 사진은 사이트별 게시 폴더에 복사되므로 고객 간 분리. 공용 코드 변경 시 `node tpub.js <제목>`으로 각 병원 게시본 생성 점검.

## star-dental.kr 연결 완료 (2026-12-04)
- 도메인 등록: 카페24(estardental), 만료 2027-04-15 (자동연장 카드 미등록 → 원장님께 안내 필요)
- 네임서버: jasmine/jobs.ns.cloudflare.com (카페24에서 변경, 11:21 반영 확인)
- Cloudflare zone star-dental.kr: 옛 A레코드(14.63.171.244) 삭제, hp-sites Worker 맞춤도메인 star-dental.kr + www 연결, 항상 HTTPS 사용 ON
- 검증: http→https 301, www→apex 301, 사이트맵 35페이지 전부 200, 봇 UA 정적 HTML, robots/llms.txt 정상
- 옛 코리아호스팅 서버는 더 이상 연결 안 됨 → 자료 백업 후 해지 가능

## star-dental.kr 검색 등록·옛 주소 정리 (2026-12-04)
- 옛 주소 연결표: site.redirects (e-스타 데이터에만) → 게시 시 _redirects.json → worker가 404일 때 조회해 301/410 응답 (worker 버전 5b2b7a34)
- 구글 서치콘솔: 도메인 속성 sc-domain:star-dental.kr (soju0104@gmail.com, Cloudflare DNS TXT 확인), sitemap 제출, 메인 색인 요청, /board/ /sub01/ /sitemap.php 삭제 요청(타 기관 페이지)
- 네이버: site.naverVerify 태그 반영 완료 → 사용자가 서치어드바이저에서 소유확인
- sameAs: 블로그·페이스북·인스타 / 주소 (창천동) 추가
- 제목·메인 FAQ 키워드 개선안: 미리보기 /_s/estar-preview/ (승인 대기, 적용 함수는 스튜디오의 __SEOFIX 내용 참고)

## e-스타 메인 배너 영상 리뉴얼 — 일시 중지 (2026-12-08, 1/10 이후 재개)
- 사유: 1/9 인테리어 후 내부 사진 새로 촬영 예정 → 촬영본 받은 뒤 이어서 진행
- 실제 사이트 미적용. 7번 e-스타 데이터의 메인 영상도 그대로(estar_hero3). 시안은 미리보기에만 게시
- 미리보기: https://hp-sites.soju0104.workers.dev/_s/estar-preview/ (estar_hero7 / estar_hero7m, poster heroPoster6, 덮개 ovl:'lt')
- 현재 시안 구성(26초): ① 원장님 루페 진료(젠스파크 Veo3 영상, src doctor.mp4) ② 엑스레이 설명(블로그 사진 ChatGPT 재생성, 현재 정지사진 줌) ③ 밝은 복도(tourHall) ④ 루페 진료(블로그 사진 재생성, 정지사진 줌) ⑤ 실제 케이스 전/후 10초(치료 전→밀어내기→치료 후→나란히, 정중선 맞춤 dy=-3, "개인차" 문구)
- 빌드: _studio-src/vid/estar_hero6.py (make4.py) — 원본은 _studio-src/vid/estar_hero_src/ (doctor.mp4, xray.png, treat.png, before.png, after.png; 경로 S·BL을 이 폴더로 바꿔 실행). 원본 이미지는 사용자 바탕화면 estar_hero_xray.png·estar_hero_treat.png·estar_hero_doc.mp4, 전후 원본은 채팅 첨부
- 남은 일: 새 내부 사진으로 대기실/진료실 장면 교체, ②④를 영상으로(젠스파크 충전 부족으로 실패 — 충전 필요), 사용자 승인 후 7번 lvideo에 video/videoM/poster/ovl 적용 → 게시
- 스튜디오 기능 추가(배포됨): lvideo 블록 '영상 위 덮개' 옵션(ovl='lt' 밝게) — 병원별 선택
- 결정: AI 가상 모델은 사용 안 함(사용자 결정). 쓰게 되면 '가상인물' 표시 필수(공정위 지침 2026.6.1)

## 하단 저작권 문구 — 모든 홈페이지 필수 (2026-12-09 사용자 지시)
- 앞으로 제작하는 모든 홈페이지 하단에 치과명이 들어간 저작권 문구를 반드시 넣는다.
- 공통 함수 `copyHTML(R)`(themes.js): 기본은 `COPYRIGHT © 연도 병원명 (영문명). ALL RIGHTS RESERVED.` 기본정보 `copyYear`(비우면 올해), `copyright`(직접 문구)로 바꿀 수 있음.
- 새 테마·새 푸터를 만들 때도 footer 안에 `${copyHTML(S)}`를 꼭 넣을 것.

## 병원 홈페이지 팝업 관리 (2026-12-09 적용, e-스타 실제 반영)
- DB: `hp_popups.sql` 실행 완료(Supabase SQL Editor). 표 hp_padmins / hp_padmin_sessions / hp_popups (RLS, 정책 없음, 함수로만 접근). 비밀번호 bcrypt, 10회 실패 15분 잠금, 세션 12시간.
- 계정: 스튜디오 [🪧 팝업 관리] 버튼 → 아이디·비밀번호 저장(hp_padmin_set, 포털 관리자만). Claude는 비밀번호를 입력하지 않음 — 사용자가 직접 입력.
- 관리자 화면: 게시할 때 `admin.html`이 병원 폴더에 같이 올라감 → https://도메인/admin (robots Disallow, noindex).
- 표시: 메인 페이지에서만 `POPUP_JS`(popup.js)가 `/_popups.json` 읽음. PC 최대 3개 나란히, 모바일 아래 카드 1장씩, 오늘 하루 보지 않기.
- 서버(Worker hp-sites) `popRoute`: /_popups.json(60초 캐시), /_popimg/<id>-<ver>.webp(1년 캐시). 대시보드 편집기에 직접 입력해 배포(5b2b7a34 다음 버전). 되돌리려면 Cloudflare 배포 기록에서 5b2b7a34로.
- 이미지는 관리자 화면에서 가로 800px·WEBP로 압축해 DB에 저장(최대 12개/병원).
