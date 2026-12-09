/* =====================================================================
   8. LUXE — 프리미엄 심미형 (구성 참고: 판교밸런스치과 / 디자인: 아이보리 · 미드나잇 네이비 · 샴페인 골드)
   아치형 사진 프레임 · 세리프 타이포 · 오른쪽 플로팅 퀵바 · PC 하단 빠른상담 바 · 모바일 하단 4버튼
===================================================================== */
const LX_FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Noto+Serif+KR:wght@300;400;600&display=swap" rel="stylesheet">`;
const LX_KAKAO = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M12 3.5c-5 0-9 3.1-9 7 0 2.5 1.7 4.7 4.2 6l-.9 3.4c-.1.3.3.6.6.4l4-2.7c.4 0 .7.1 1.1.1 5 0 9-3.1 9-7s-4-7.2-9-7.2z"/></svg>`;
const LX_NAVER = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" stroke="none"/><path d="M8.5 7.5v9h2.6v-4.6l3 4.6h2.4v-9h-2.6v4.6l-3-4.6z" fill="#3a2f29" stroke="none"/></svg>`;
const T_LUXE = {
  label:'프리미엄 심미형', ref:'판교밸런스치과 구성 · 고급 심미 디자인', ogKey:'img_hero', fonts: LX_FONTS,
  css:`
:root{--ink:#2b2421;--bg:#faf7f2;--line:#e7e0d4;--field:#fff;--r:14px;--gold:#b89565;--gold2:#d8c19a;--navy:#2e2622;--ivory:#faf7f2;--muted:#6f6a62}
.t-luxe{background:var(--ivory)}.t-luxe .wrap{width:min(1240px,100% - 220px)}@media(max-width:1400px){.t-luxe .wrap{width:min(1240px,100% - 48px)}}
.sf{font-family:'Noto Serif KR',serif}.en{font-family:'Cormorant Garamond',serif}
/* header */
.hd{position:fixed;top:0;left:0;right:0;z-index:50;background:rgba(33,27,24,.9);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#f3efe8;border-bottom:1px solid rgba(216,193,154,.25)}
.hd .wrap{display:flex;align-items:center;justify-content:space-between;height:84px;width:min(1440px,100% - 48px)}
.logo{display:flex;align-items:center;gap:10px;color:var(--gold2)}.logo b{font-family:'Noto Serif KR',serif;font-weight:600;font-size:20px;color:#fff}.logo small{display:block;font-family:'Cormorant Garamond',serif;letter-spacing:.24em;font-size:11px;color:var(--gold2)}
.hd nav{display:flex;align-items:stretch;height:84px}
.hd nav>a,.hd nav .mi-a{position:relative;display:flex;align-items:center;height:84px;padding:0 22px;font-size:15px;font-weight:500;color:#efe9df;letter-spacing:-.01em}
.hd nav>a:after,.hd nav .mi>.mi-a:before{content:'';position:absolute;left:22px;right:22px;bottom:24px;height:1px;background:var(--gold2);transform:scaleX(0);transition:.3s}
.hd nav>a:hover:after,.hd nav .mi:hover>.mi-a:before,.hd nav .mi.on>.mi-a:before{transform:scaleX(1)}.hd nav .mi.has-sub>.mi-a:after{display:none}
.hd nav .sub{padding-top:0}.hd nav .sub-in{border-radius:0 0 14px 14px;border-top:2px solid var(--gold);background:#fffdf9}.hd nav .sub a:hover{color:var(--gold)!important}
.hd .rt{display:flex;align-items:center;gap:18px}.hd .tl{font-family:'Cormorant Garamond',serif;font-size:22px;letter-spacing:.04em;color:#fff}.hd .tl small{font-family:Pretendard,sans-serif;font-size:11px;color:var(--gold2);margin-right:8px;letter-spacing:.1em}
.hd .bk{border:1px solid var(--gold2);color:var(--gold2);padding:9px 20px;border-radius:30px;font-size:13px;font-weight:600;transition:.3s}.hd .bk:hover{background:var(--gold2);color:var(--navy)}
/* floating quick bar (PC) */
.qbar{position:fixed;right:20px;top:50%;transform:translateY(-50%);z-index:45;width:78px;padding:14px 0 10px;border-radius:40px;background:rgba(33,27,24,.93);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 18px 40px rgba(43,34,28,.28);text-align:center;color:#efe9df}
.qbar .qh{display:block;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:14px;color:var(--gold2);margin-bottom:4px}
.qbar a.q{position:relative;display:grid;justify-items:center;gap:4px;padding:11px 4px;font-size:11px;line-height:1.25;color:#efe9df;transition:.25s}
.qbar a.q .ic{width:22px;height:22px;color:var(--gold2)}.qbar a.q.kk .ic{color:#fee500}.qbar a.q.nv .ic{color:#03c75a}
.qbar a.q:hover{background:rgba(216,193,154,.14)}.qbar a.q+a.q{border-top:1px solid rgba(255,255,255,.07)}
.qbar a.q[data-tip]:hover:after{content:attr(data-tip);position:absolute;right:88px;top:50%;transform:translateY(-50%);white-space:nowrap;background:#fff;color:var(--navy);font-weight:700;font-size:14px;padding:9px 14px;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.15)}
.qbar .top{display:grid;place-items:center;width:44px;height:44px;margin:8px auto 0;border-radius:50%;background:var(--gold);color:#fff;font-size:11px;font-weight:700;letter-spacing:.08em}
/* hero — gallery stage */
.lh{position:relative;height:100vh;min-height:720px;max-height:1100px;background:#211b18;color:#f3ece2;overflow:hidden}
.lh .slide{display:block}
.lh .stage{position:absolute;top:84px;right:0;bottom:0;width:58%;overflow:hidden;background:#2b2421}
.lh .stage .one,.lh .stage .two>div{position:absolute;inset:0;overflow:hidden}.lh .stage .two>div:first-child{bottom:50%}.lh .stage .two>div:last-child{top:50%}
.lh .stage img{width:100%;height:100%;object-fit:cover;transform:scale(1.07);transition:transform 7.5s cubic-bezier(.2,.6,.2,1);filter:saturate(1.04) contrast(1.03)}
.lh .slide.on .stage img{transform:scale(1)}
.lh .stage .two:after{content:'';position:absolute;left:0;right:0;top:50%;height:2px;margin-top:-1px;background:#c9a876;z-index:2}
.lh .stage .lb{position:absolute;z-index:3;right:120px;bottom:22px;font-family:'Noto Serif KR',serif;font-size:14px;letter-spacing:.08em;color:#fff;background:rgba(33,27,24,.55);backdrop-filter:blur(6px);padding:7px 16px;border-radius:30px}
.lh .stage .two>div:last-child .lb{background:rgba(201,168,118,.9);color:#211b18}
.lh .stage:before{content:'';position:absolute;inset:0 auto 0 0;width:38%;z-index:2;background:linear-gradient(90deg,#211b18,rgba(33,27,24,0));pointer-events:none}
.lh .tx{position:relative;z-index:3;height:100%;display:flex;flex-direction:column;justify-content:center;padding:84px 0 0 max(56px,calc((100% - 1320px)/2));width:min(640px,44%)}
.lh .tag{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:24px;color:#c9a876}
.lh .l1{font-family:'Noto Serif KR',serif;font-weight:300;font-size:clamp(24px,2.3vw,36px);line-height:1.45;margin-top:22px;color:#e9e0d3;letter-spacing:-.02em}
.lh .l2{font-family:'Noto Serif KR',serif;font-weight:600;font-size:clamp(30px,3vw,50px);line-height:1.3;word-break:keep-all;margin-top:4px;color:#fbf6ee;letter-spacing:-.035em}
.lh .s{margin-top:24px;color:#b9ad9f;font-size:16px;line-height:1.8;max-width:440px}
.lh .acts{display:flex;gap:12px;margin-top:40px;flex-wrap:wrap}.lh .acts a{padding:15px 30px;border-radius:40px;font-size:14px;font-weight:600;transition:.3s}
.lh .acts .p{background:#c9a876;color:#211b18}.lh .acts .p:hover{background:#dcc092}.lh .acts .g{border:1px solid rgba(243,236,226,.45);color:#f3ece2}.lh .acts .g:hover{border-color:#f3ece2}
.lh .tx>*{opacity:0;transform:translateY(14px);transition:opacity .8s,transform .8s}.lh .slide.on .tx>*{opacity:1;transform:none}
.lh .slide.on .tx>*:nth-child(2){transition-delay:.12s}.lh .slide.on .tx>*:nth-child(3){transition-delay:.22s}.lh .slide.on .tx>*:nth-child(4){transition-delay:.32s}.lh .slide.on .tx>*:nth-child(5){transition-delay:.42s}
.lh .cnt{position:absolute;z-index:4;left:max(56px,calc((100% - 1320px)/2));bottom:122px;display:flex;align-items:center;gap:18px;font-family:'Cormorant Garamond',serif;font-size:20px;color:#e9e0d3}
.lh .cnt .bar{width:120px;height:1px;background:rgba(243,236,226,.25);position:relative;overflow:hidden}.lh .cnt .bar i{position:absolute;inset:0;background:#c9a876;transform:scaleX(0);transform-origin:left}
.lh .slide.on .cnt .bar i{animation:lhbar 6.5s linear forwards}@keyframes lhbar{to{transform:scaleX(1)}}
.lh .cnt small{color:#8f8275;font-size:16px}
.lh .ctl{position:absolute;z-index:5;left:calc(max(56px,calc((100% - 1320px)/2)) + 230px);bottom:110px;display:flex;align-items:center;gap:10px}
.lh .prev,.lh .next{width:46px;height:46px;border-radius:50%;border:1px solid rgba(243,236,226,.3);background:transparent;font-size:17px;color:#f3ece2;cursor:pointer;transition:.3s}.lh .prev:hover,.lh .next:hover{background:#c9a876;border-color:#c9a876;color:#211b18}
.lh .dots{display:none}
@media (prefers-reduced-motion:reduce){.lh .stage img,.lh .tx>*{transition:none;transform:none}.lh .slide.on .cnt .bar i{animation:none;transform:scaleX(1)}}
/* video hero (full-screen film) */
.lv{position:relative;height:100vh;min-height:640px;max-height:1100px;overflow:hidden;background:#211b18;color:#fbf6ee}
.lv video,.lv .pst{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.lv .vmo{display:none}@media(max-width:900px){.lv .vmo{display:block}.lv .vpc{display:none}}
.lv:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(33,27,24,.45) 0%,rgba(33,27,24,.15) 40%,rgba(33,27,24,.7) 100%)}
.lv .in{position:absolute;z-index:2;left:0;right:0;bottom:17%;text-align:center;padding:0 24px}
.lv .en{display:block;font-family:'Cormorant Garamond',serif;font-weight:500;font-size:clamp(40px,5.4vw,84px);line-height:1.05;letter-spacing:.01em;color:#fbf6ee}
.lv h1{font-family:'Noto Serif KR',serif;font-weight:400;font-size:clamp(17px,1.5vw,22px);letter-spacing:.02em;margin-top:22px;color:#efe6d8;word-break:keep-all}
.lv .more{display:inline-block;margin-top:34px;padding:13px 34px;border:1px solid rgba(251,246,238,.6);border-radius:40px;font-size:13px;letter-spacing:.12em;color:#fbf6ee;transition:.3s}.lv .more:hover{background:#c9a876;border-color:#c9a876;color:#211b18}
.lv .snd{position:absolute;z-index:3;right:max(120px,4vw);bottom:48px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(251,246,238,.5);background:transparent;color:#fbf6ee;cursor:pointer;font-size:13px}
.lv .sc{position:absolute;z-index:2;left:50%;bottom:34px;width:1px;height:46px;background:rgba(251,246,238,.35);overflow:hidden}.lv .sc:after{content:'';position:absolute;left:0;top:-46px;width:1px;height:46px;background:#c9a876;animation:lvsc 2.2s ease-in-out infinite}@keyframes lvsc{to{top:46px}}
@media(max-width:900px){.lv{height:82vh;min-height:520px}.lv .in{bottom:16%}.lv .snd{display:none}}
@media (prefers-reduced-motion:reduce){.lv .sc:after{animation:none}}
/* manifesto */
.lm{padding:150px 0 130px;text-align:center}.lm .en{display:block;font-style:italic;font-size:22px;color:var(--gold);margin-bottom:22px}
.lm h2{font-family:'Noto Serif KR',serif;font-weight:300;font-size:clamp(26px,2.6vw,40px);line-height:1.55;letter-spacing:-.02em;color:var(--navy)}.lm h2 b{font-weight:600}
.lm p{max-width:640px;margin:26px auto 0;color:var(--muted);font-size:16px;line-height:1.9}
.lm .st{display:grid;grid-template-columns:repeat(3,1fr);max-width:900px;margin:70px auto 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.lm .st>div{padding:34px 10px}.lm .st>div+div{border-left:1px solid var(--line)}.lm .st b{display:block;font-family:'Cormorant Garamond',serif;font-weight:500;font-size:56px;line-height:1;color:var(--gold)}.lm .st b small{font-family:'Noto Serif KR',serif;font-size:18px;margin-left:4px}.lm .st span{display:block;margin-top:12px;font-size:14px;color:var(--ink)}
/* signature */
.lpr{background:var(--bg,#faf7f2);padding:120px 0}.lpr .ltit{text-align:center;margin-bottom:56px}.lpr .ltit h2{white-space:pre-line}.lpr .ltit p{white-space:pre-line;word-break:keep-all}.lpr .nb{text-align:center;font-size:14px;line-height:1.7;color:#8a7f75;margin:24px auto 0;max-width:780px;word-break:keep-all}.lpr .nb span{display:inline-block}.lpr .scp p.sd span{display:inline-block}.lpr .scp p.sd{text-align:center;font-size:14px;color:#8a7f75;margin:-6px 0 26px;word-break:keep-all}.lpr .nb span.ln{display:block}@media(max-width:760px){.lpr .nb{font-size:13px}}
.lpr .cmp{display:grid;grid-template-columns:1fr 60px 1.08fr;align-items:center;gap:0;max-width:1060px;margin:0 auto}
.lpr .rc{border-radius:18px;padding:30px 32px 26px}
.lpr .rc.a{background:#efe9e1;color:#7d7268}.lpr .rc.b{background:#fff;color:#2b2421;box-shadow:0 24px 60px rgba(43,36,33,.13);border:2px solid #1eae9f;padding:36px 38px 30px}
.lpr .rh{font-size:15px;font-weight:700;letter-spacing:-.01em;padding-bottom:14px;border-bottom:1px dashed currentColor;margin-bottom:6px;opacity:.9}
.lpr .rc.b .rh{color:#1eae9f;font-size:18px;border-color:#cfe8e4}
.lpr ul{list-style:none;margin:0;padding:0}.lpr li{display:flex;justify-content:space-between;gap:14px;padding:11px 0;border-bottom:1px solid rgba(43,36,33,.07);font-size:15px}
.lpr li em{font-style:normal;font-weight:600;white-space:nowrap}
.lpr .rc.a li em{color:#a2553f}
.lpr .rc.b li.cut span{text-decoration:line-through;text-decoration-thickness:2px;text-decoration-color:#1eae9f;color:#a69c92}
.lpr .rc.b li em{color:#1eae9f}.lpr .rc.b li.cut em{color:#2b2421}
.lpr .tt{margin-top:18px;font-weight:700;font-size:18px;line-height:1.55;color:#a2553f;text-decoration:line-through;text-decoration-thickness:2px;text-decoration-color:rgba(162,85,63,.55)}.lpr .rc.b .tt{font-size:26px;color:#1eae9f;text-decoration:none;letter-spacing:-.02em}.lpr .ltit h2{white-space:pre-line}
.lpr .ar{text-align:center;font-size:30px;color:#1eae9f;font-weight:700}
.lpr .ltit .tk{display:block;font-size:20px;font-weight:600;color:#1eae9f;letter-spacing:-.01em;margin-bottom:10px}
.lpr .rc.a .lq{margin:-4px 0 16px;font-size:17px;font-weight:700;color:#c0533a;word-break:keep-all}
.lpr .rc.a.sx .cnt{top:62px}
@media(max-width:760px){.lpr .ltit .tk{font-size:17px}.lpr .rc.a .lq{font-size:16px}.lpr .rc.a.sx .cnt{top:52px;right:20px}}
.lpr .rc.a .fr{display:flex;justify-content:space-between;align-items:center;background:#e1f1ee;border-radius:10px;padding:12px 16px;margin:12px 0 8px;font-size:15px;font-weight:700;color:#2b2421}.lpr .rc.a .fr b{color:#1eae9f;font-size:17px}
.lpr .rc.a .sw{position:relative;height:340px;overflow:hidden;border-radius:8px;-webkit-mask-image:linear-gradient(#000 82%,transparent);mask-image:linear-gradient(#000 82%,transparent)}
.lpr .rc.a.sx{position:relative}.lpr .rc.a .cnt{position:absolute;right:32px;top:26px;z-index:2;background:#c0533a;color:#fff;font-size:12px;font-weight:700;padding:4px 10px;border-radius:20px}
.lpr .rc.a .sw ol{list-style:none;margin:0;padding:0;animation:lprScr var(--sd,18s) ease-in-out infinite}
.lpr .rc.a .sw:hover ol{animation-play-state:paused}
.lpr .rc.a .sw li{display:grid;grid-template-columns:1fr auto auto;align-items:end;gap:10px;padding:8px 0;border-bottom:1px solid rgba(43,36,33,.07);font-size:14.5px}
.lpr .rc.a .sw li span i{display:block;font-style:normal;font-size:11.5px;color:#c0533a;font-weight:600;margin-bottom:1px}
.lpr .rc.a .sw li small{font-size:12.5px;color:#a69c92}
@keyframes lprScr{0%,8%{transform:translateY(0)}84%,100%{transform:translateY(calc(-100% + 340px))}}
@media(prefers-reduced-motion:reduce){.lpr .rc.a .sw{overflow:auto}.lpr .rc.a .sw ol{animation:none}}
.lpr .rc.a li em.bl{filter:blur(5px);color:#a2553f;user-select:none}
.lpr .tt.rlw{font-size:40px;color:#1eae9f;text-decoration:none;letter-spacing:-.02em;display:flex;align-items:flex-end;line-height:1;margin-top:22px;font-variant-numeric:tabular-nums}
.lpr .rl{display:inline-block;height:1em;overflow:hidden;vertical-align:bottom}.lpr .rl>span{display:block;animation:lprRoll var(--rd,5s) cubic-bezier(.5,0,.3,1) infinite}.lpr .rl i{display:block;height:1em;font-style:normal;line-height:1}
@keyframes lprRoll{0%,7%{transform:translateY(-0em)}10%,17%{transform:translateY(-1em)}20%,27%{transform:translateY(-2em)}30%,37%{transform:translateY(-3em)}40%,47%{transform:translateY(-4em)}50%,57%{transform:translateY(-5em)}60%,67%{transform:translateY(-6em)}70%,77%{transform:translateY(-7em)}80%,87%{transform:translateY(-8em)}90%,97%{transform:translateY(-9em)}100%{transform:translateY(-10em)}}
.lpr .rc.b .tt.sub{font-size:17px;margin-top:10px;color:#2b2421}
.lpr .wy{text-align:center;font-size:16px;line-height:1.7;color:#2b2421;margin:30px auto 0;max-width:760px;word-break:keep-all}.lpr .wy span{display:inline-block}
.lpr .rq{max-width:760px;margin:44px auto 0;text-align:center}.lpr .rq blockquote{margin:0;font-size:21px;line-height:1.6;font-weight:600;color:#2b2421;word-break:keep-all}.lpr .rq blockquote:before{content:'“'}.lpr .rq blockquote:after{content:'”'}.lpr .rq figcaption{margin-top:12px;font-size:14px;color:#8a7f75}
.lpr .go a.g2{background:transparent;color:#2b2421;border:1.5px solid #2b2421;margin-left:12px}.lpr .go a.g2:hover{background:#2b2421;color:#fff}
@media(prefers-reduced-motion:reduce){.lpr .rl>span{animation:none;filter:blur(5px)}}
@media(max-width:760px){.lpr .tt.rlw{font-size:34px}.lpr .wy{font-size:15px}.lpr .rq blockquote{font-size:18px}.lpr .go a{display:block;max-width:340px;margin:0 auto}.lpr .go a.g2{margin:12px auto 0}}
.lpr .scp{max-width:1060px;margin:64px auto 0;text-align:center}.lpr .scp h3{font-size:22px;font-weight:700;margin-bottom:26px}
.lpr .scp ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(7,1fr);gap:10px;position:relative}
.lpr .scp ol:before{content:'';position:absolute;left:7%;right:7%;top:23px;height:2px;background:#cfe8e4}
.lpr .scp li{position:relative;display:flex;justify-content:flex-start;border:0;flex-direction:column;align-items:center;gap:12px;font-size:14px;font-weight:600;color:#2b2421;line-height:1.4}
.lpr .scp li b{width:46px;height:46px;border-radius:50%;background:#1eae9f;color:#fff;display:grid;place-items:center;font-size:14px;box-shadow:0 0 0 6px var(--bg,#faf7f2)}
.lpr .go{text-align:center;margin-top:52px}.lpr .go a{display:inline-block;padding:17px 44px;border-radius:60px;background:#2b2421;color:#fff;font-weight:700;font-size:17px}.lpr .go a:hover{background:#1eae9f}
@media(max-width:900px){.lpr{padding:80px 0}.lpr .cmp{grid-template-columns:1fr}.lpr .ar{transform:rotate(90deg);padding:10px 0}.lpr .rc{padding:24px 20px}.lpr .rc.b{padding:28px 22px}.lpr li{font-size:14px}
.lpr .scp ol{grid-template-columns:1fr;gap:0;text-align:left}.lpr .scp ol:before{left:22px;right:auto;top:10px;bottom:10px;width:2px;height:auto}.lpr .scp li{flex-direction:row;padding:6px 0;font-size:15px}}
.lpn{background:var(--navy);color:#efe9df;padding:20px 0 120px;overflow:hidden}.lpn .ltit{margin-bottom:46px}
.lpn .pr{overflow:hidden;margin-top:22px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.lpn .tr{display:flex;width:max-content;animation:lpnA var(--sec,160s) linear infinite}.lpn .tr.b{animation-name:lpnB}
.lpn .tr img{height:300px;width:auto;max-width:none;flex:none}
.lpn .pr:hover .tr{animation-play-state:paused}
@keyframes lpnA{from{transform:translateX(0)}to{transform:translateX(-50%)}}@keyframes lpnB{from{transform:translateX(-50%)}to{transform:translateX(0)}}
@media(max-width:900px){.lpn{padding:10px 0 80px}.lpn .tr img{height:170px}.lpn .pr{margin-top:14px}}
@media (prefers-reduced-motion:reduce){.lpn .tr{animation:none}}
.lsg{background:var(--navy);color:#efe9df;padding:130px 0;position:relative;overflow:hidden}.lsg:before{content:'';position:absolute;width:900px;height:900px;border-radius:50%;border:1px solid rgba(216,193,154,.12);right:-300px;top:-380px}
.ltit{margin-bottom:64px}.ltit .en{display:block;font-style:italic;font-size:20px;color:var(--gold)}.ltit h2{font-family:'Noto Serif KR',serif;font-weight:400;font-size:clamp(28px,2.6vw,42px);letter-spacing:-.02em;margin-top:8px;line-height:1.4}.ltit p{margin-top:14px;opacity:.7}
.ltit.c{text-align:center}
.lsg .grid{display:grid;grid-template-columns:1fr 1fr;gap:40px}
.lsg .card{background:rgba(255,255,255,.04);border:1px solid rgba(216,193,154,.22);border-radius:26px;padding:22px 22px 34px;transition:.4s}.lsg .card:hover{border-color:var(--gold2);transform:translateY(-6px)}
.lsg .ba{border-radius:18px;aspect-ratio:3/2}.lsg .no{display:flex;justify-content:space-between;align-items:center;margin:30px 12px 0}.lsg .no .en{font-size:15px;letter-spacing:.3em;color:var(--gold2)}
.lsg h3{font-family:'Noto Serif KR',serif;font-weight:400;font-size:30px;margin:10px 12px 0;color:#fff}.lsg p{margin:14px 12px 0;font-size:15px;line-height:1.85;opacity:.75}
.lsg .lk{display:inline-flex;gap:10px;align-items:center;margin:26px 12px 0;color:var(--gold2);font-size:14px;font-weight:600;border-bottom:1px solid currentColor;padding-bottom:4px}
/* before & after (reuse .bb) */
.t-luxe .bb{background:#fff}.t-luxe .bb .btit small{font-family:'Cormorant Garamond',serif;font-style:italic;letter-spacing:.05em;font-size:20px;color:var(--gold)}.t-luxe .btit h2{font-family:'Noto Serif KR',serif;font-weight:400;color:var(--navy)}
.t-luxe .bb .grid{gap:26px}.t-luxe .bb h3{font-family:'Noto Serif KR',serif;font-weight:600;color:var(--navy);font-size:19px}.t-luxe .bb .ba{border-radius:16px}
/* treatment cards (reuse .bt) */
.t-luxe .bt{padding:130px 0;background:var(--ivory)}.t-luxe .bt .grid{width:min(1240px,100% - 220px);margin:0 auto;gap:30px}.t-luxe .bt .ltit{color:var(--navy)}
@media(max-width:1400px){.t-luxe .bt .grid{width:min(1240px,100% - 48px)}}
.t-luxe .bt .tile{display:block;height:auto;color:var(--ink);background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 1px 0 var(--line);transition:.4s}.t-luxe .bt .tile:hover{transform:translateY(-6px);box-shadow:0 26px 50px rgba(43,34,28,.12)}
.t-luxe .bt .tile:after{display:none}.t-luxe .bt .tile>img{position:static;display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover}
.t-luxe .bt .tx{position:static;max-width:none;padding:28px 30px 32px}.t-luxe .bt .tx small{color:var(--gold);opacity:1;font-weight:600;letter-spacing:.02em}
.t-luxe .bt .tx h3{font-family:'Noto Serif KR',serif;font-weight:400;font-size:24px;color:var(--navy)}.t-luxe .bt .tile .tx h3 .hl{color:var(--navy)!important;font-weight:600}
.t-luxe .bt .tx p{color:var(--muted);opacity:1}.t-luxe .bt .tx em{border:0;padding:0;border-bottom:1px solid var(--gold);border-radius:0;color:var(--gold);font-weight:600}
.t-luxe .bt .tile.box .tx{background:none;margin:0;padding:28px 30px 32px}
/* doctor feature */
.ld{padding:140px 0;background:linear-gradient(180deg,#f4eee5,#faf7f2)}.ld .wrap{display:grid;grid-template-columns:.9fr 1.1fr;gap:90px;align-items:center}
.ld .pf{position:relative;aspect-ratio:4/5}.ld .pf .ph{position:absolute;inset:0;border-radius:999px 999px 30px 30px;overflow:hidden;background:#fff}.ld .pf .ph img{width:100%;height:100%;object-fit:cover;object-position:50% 12%}
.ld .pf:after{content:'';position:absolute;inset:-24px -24px 24px 24px;border:1px solid var(--gold);border-radius:999px 999px 30px 30px;z-index:-1}
.ld .chip{display:inline-block;background:var(--navy);color:var(--gold2);font-size:14px;font-weight:600;padding:7px 16px;border-radius:30px}
.ld .nm{font-family:'Noto Serif KR',serif;font-size:46px;font-weight:600;color:var(--navy);margin-top:20px;letter-spacing:-.02em}.ld .nm small{font-weight:300;font-size:24px;margin-left:10px;color:var(--muted)}
.ld .hl{margin-top:22px;padding-bottom:30px;border-bottom:1px solid var(--line);font-family:'Noto Serif KR',serif;font-size:20px;line-height:1.7;color:var(--gold)}
.ld ul{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:10px 30px;margin-top:30px;font-size:15px;color:#4a4740}.ld li{padding-left:16px;position:relative}.ld li:before{content:'';position:absolute;left:0;top:11px;width:6px;height:1px;background:var(--gold)}
.ld .sg{margin-top:36px;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:22px;color:var(--navy)}
/* about (reuse .ba2) */
.t-luxe .ba2{padding:0 0 130px!important}.t-luxe .ba2 .btit{display:none}.t-luxe .ba2 .box{border-radius:30px;overflow:hidden;min-height:560px}
.t-luxe .ba2 .in{border-radius:22px;background:rgba(250,247,242,.94);backdrop-filter:blur(8px);padding:54px 50px;margin-left:56px;max-width:470px}.t-luxe .ba2 .in small{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:18px;letter-spacing:.04em}
.t-luxe .ba2 h3{font-family:'Noto Serif KR',serif;color:var(--navy)}.t-luxe .ba2 .btn{background:var(--navy);border-radius:30px;padding:13px 28px}
/* info (reuse .bf) */
.t-luxe .bf{background:#fff}.t-luxe .bf .grid{border:0;gap:24px}.t-luxe .bf .col{background:var(--ivory);border-radius:24px;padding:38px 34px}.t-luxe .bf .col+.col{border-left:0}
.t-luxe .bf h3{font-family:'Noto Serif KR',serif;font-weight:600;color:var(--navy)}.t-luxe .bf li .st{background:var(--gold);border-radius:4px}.t-luxe .bf .nv,.t-luxe .bf .kk{border-radius:40px}.t-luxe .bf .mapbox{border-radius:16px;overflow:hidden}
.t-luxe .bf .tel{font-family:'Cormorant Garamond',serif;font-size:34px;color:var(--navy)}
/* sms (reuse .bs) */
.t-luxe .bs{background:var(--navy);color:#efe9df;--field:rgba(255,255,255,.06);--line:rgba(216,193,154,.3)}.t-luxe .bs h3{font-family:'Noto Serif KR',serif;color:#fff}.t-luxe .bs h3 b{color:var(--gold2)}.t-luxe .bs>.ic{color:rgba(216,193,154,.08)}
.t-luxe .bs .cform input,.t-luxe .bs .cform textarea{color:#fff;border-radius:10px}.t-luxe .bs .cform button{background:var(--gold);border-radius:10px;color:#fff}.t-luxe .bs .cform .agree{color:#d9d2c6}
/* footer */
.ft{background:#1d1815;color:#b3a798;padding:70px 0 120px;font-size:13px}.ft .wrap{display:grid;grid-template-columns:220px 1fr;gap:40px}.ft .fl img{height:42px;width:auto}.ft .fl b{display:block;color:#fff;font-family:'Noto Serif KR',serif;font-size:18px}
.ft .lk{color:#e5dccd;margin-bottom:14px;font-weight:600}.ft b{color:#e5dccd}
/* PC bottom quick consult bar */
.lbar{position:fixed;left:0;right:0;bottom:0;z-index:44;background:rgba(33,27,24,.96);backdrop-filter:blur(10px);color:#efe9df;border-top:1px solid rgba(216,193,154,.3);transition:transform .4s}
.lbar form{display:flex;align-items:center;gap:12px;height:72px;width:min(1240px,100% - 220px);margin:0 auto}
.lbar .ttl{font-family:'Noto Serif KR',serif;font-size:18px;color:#fff;white-space:nowrap;margin-right:10px}.lbar .ttl small{display:block;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:13px;color:var(--gold2)}
.lbar input:not([type=checkbox]),.lbar select{height:42px;padding:0 14px;border-radius:8px;border:1px solid rgba(216,193,154,.3);background:rgba(255,255,255,.06);color:#fff;font:inherit;font-size:14px;min-width:0;flex:1}
.lbar select option{color:#222}.lbar label{display:flex;align-items:center;gap:6px;font-size:12px;white-space:nowrap;color:#cfc8bb}.lbar label a{text-decoration:underline}
.lbar button{height:42px;padding:0 26px;border:0;border-radius:8px;background:var(--gold);color:#fff;font-weight:700;white-space:nowrap}
.lbar .x{position:absolute;right:20px;top:-34px;height:34px;padding:0 16px;border-radius:12px 12px 0 0;background:rgba(33,27,24,.96);color:var(--gold2);font-size:12px;border:1px solid rgba(216,193,154,.3);border-bottom:0}
body.lbar-off .lbar{transform:translateY(72px)}body.lbar-off .lbar .x:after{content:' 열기'}body:not(.lbar-off) .lbar .x:after{content:' 접기'}
/* mobile bottom 4 buttons */
.mb4{display:none}
/* sub pages */
.t-luxe .cb-sub{background:var(--navy);min-height:460px}.t-luxe .cb-sub>img{left:45%;width:55%;-webkit-mask-image:linear-gradient(90deg,transparent,#000 40%);mask-image:linear-gradient(90deg,transparent,#000 40%)}
.t-luxe .cb-sub:after{background:linear-gradient(90deg,var(--navy) 40%,rgba(43,34,28,.25))}.t-luxe .cb-sub .wrap{padding-top:170px}.t-luxe .cb-sub small{color:var(--gold2);font-family:'Cormorant Garamond',serif;font-style:italic;font-size:18px;letter-spacing:.05em}
.t-luxe .cb-sub h1{font-family:'Noto Serif KR',serif;font-weight:400}
.t-luxe .cb-tit small{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:19px;letter-spacing:.04em;color:var(--gold)}.t-luxe .cb-tit h2{font-family:'Noto Serif KR',serif;font-weight:400;color:var(--navy)}
.t-luxe .cb-pts{background:var(--navy);color:#efe9df}.t-luxe .cb-pts .cb-tit h2{color:#fff}.t-luxe .cb-pts .it{border-color:rgba(216,193,154,.25);background:rgba(255,255,255,.04);border-radius:20px}.t-luxe .cb-pts .ic{background:var(--gold)}
.t-luxe .cb-steps{background:#f4eee5}.t-luxe .cb-cta{background:#1d1815}.t-luxe .cb-cta a{background:var(--gold);color:#fff;border-radius:40px}.t-luxe .cb-ba .ba,.t-luxe .cb-ba .cmp,.t-luxe .cb-gal img,.t-luxe .cb-treat img{border-radius:18px}
.t-luxe .cb-treat h2,.t-luxe .cb-treat h3{font-family:'Noto Serif KR',serif;font-weight:400}
@media(min-width:901px){body.t-luxe{padding-bottom:72px}}
@media(max-width:1180px){.hd nav>a,.hd nav .mi-a{padding:0 13px;font-size:14px}.hd .tl{display:none}.lbar label{display:none}}
@media(max-width:900px){
 .hd .wrap{height:64px}.hd .rt{display:none}.qbar,.lbar{display:none}.t-luxe .wrap{width:calc(100% - 40px)}
 .lh{height:auto;min-height:0;max-height:none;padding-bottom:110px}.lh .slide{position:relative!important;display:none}.lh .slide.on{display:block}
 .lh .stage{position:relative;top:0;width:100%;margin-top:64px;height:62vh;min-height:420px;max-height:560px}.lh .stage:before{inset:auto 0 0 0;width:auto;height:40%;background:linear-gradient(0deg,#211b18,rgba(33,27,24,0))}.lh .stage .lb{left:auto;right:12px;bottom:10px;top:auto;font-size:12px;padding:5px 12px}
 .lh .tx{width:auto;height:auto;padding:0 22px;margin-top:-40px}.lh .l2{font-size:30px}.lh .s{font-size:15px}.lh .acts{margin-top:26px}.lh .acts a{padding:13px 22px}
 .lh .cnt{display:none}.lh .ctl{left:auto;right:20px;bottom:30px}
 .lm{padding:90px 0}.lm .st b{font-size:40px}.lsg{padding:90px 0}.lsg .grid,.ld .wrap{grid-template-columns:1fr}.ld{padding:90px 0}.ld .wrap{gap:50px}.ld .pf{max-width:360px;margin:0 auto;width:85%}.ld ul{grid-template-columns:1fr}.ld .nm{font-size:36px}
 .t-luxe .bt{padding:90px 0}.t-luxe .bt .grid{width:calc(100% - 40px);grid-template-columns:1fr 1fr;gap:14px}.t-luxe .bt .tx{padding:18px}.t-luxe .bt .tx h3{font-size:18px}.t-luxe .bt .tx p{display:none}
 .t-luxe .bf .grid{grid-template-columns:1fr}.t-luxe .ba2 .in{margin:20px;padding:34px 26px}.ft .wrap{grid-template-columns:1fr}.ft{padding-bottom:110px}
 .mb4{display:grid;grid-template-columns:repeat(4,1fr);position:fixed;left:0;right:0;bottom:0;z-index:60;background:#1d1815;padding-bottom:env(safe-area-inset-bottom);border-top:1px solid rgba(216,193,154,.3)}
 .mb4 a{display:grid;justify-items:center;gap:4px;padding:11px 0 10px;font-size:12px;color:#efe9df}.mb4 a+a{border-left:1px solid rgba(255,255,255,.07)}.mb4 .ic{width:24px;height:24px;color:var(--gold2)}.mb4 .kk .ic{color:#fee500}.mb4 .nv .ic{color:#03c75a}
 .t-luxe .cb-sub .wrap{padding-top:120px}
}
`
};
/* 밸런스형에서 가져온 블록(전후 사진 · 진료 타일 · 영상 · 3단 안내 · SMS)의 기본 레이아웃을 먼저 깔고, 위에서 정의한 고급 스타일로 덮어씀 */
T_LUXE.css = '.t-luxe .bs{overflow:hidden}.t-luxe .bs .cform{display:grid;grid-template-columns:1fr 1fr;gap:12px}.t-luxe .bs .cform textarea,.t-luxe .bs .cform .agree,.t-luxe .bs .cform button{grid-column:1/-1}\n' + T_BALANCE.css.split('\n').filter(l => /^\.(bt|bv|bb|bf|bs|ba2|sec|btit) /.test(l) || /^\.sec\{/.test(l) || /^\.btit/.test(l)).join('\n')
  + '\n@media(max-width:900px){.bt .grid,.bv .grid,.bf .grid{grid-template-columns:1fr}.bb .grid{grid-template-columns:1fr 1fr}.bf .col+.col{border-left:0;border-top:1px solid var(--line)}.bs .wrap{grid-template-columns:1fr}.bs .cform{grid-template-columns:1fr}.bs .cform .agree,.bs .cform button{grid-column:auto;grid-row:auto}.sec{padding:70px 0}}\n'
  + T_LUXE.css;
T_LUXE.css += '\n@keyframes rollin{from{opacity:0;transform:translateY(-100%)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.bf ul.roll li.new{animation:none}}';
T_LUXE.css += '\n.t-luxe .bs>svg.ic{display:none}html:has(body.t-luxe),body.t-luxe{overflow-x:hidden}';
THEMES.luxe = T_LUXE;
DEFAULTS.luxe = () => ({ ...baseContent(), color:'#3a2f29', color2:'#b89565', phone:'00-0000-0000', bal_phone2:'00-0000-0000',
  hours:'평일   AM 09:30 - PM 06:30\n토요일   AM 09:30 - PM 02:00\n일요일 · 공휴일   휴진', bal_blog:'', bal_book:'', bal_cta:'상담 예약', bal_cta2:'' });

const LX_SLIDES = [
  ['doc1','PREMIUM AESTHETIC','자연스러운 아름다움을','디자인하는 치과','심미치료 전문 의료진이 처음부터 끝까지 함께합니다','심미치료 상담','pg-laminate','1:1 맞춤 스마일 디자인','상담부터 완성까지 한 분의 의료진이'],
  ['prosth','LAMINATE','깎지 않고, 얇게','빛나는 미소로','0.1mm 지르코니아로 완성하는 자연스러운 라미네이트','라미네이트 보기','pg-laminate','최소 삭제 원칙','자연치아를 지키는 심미치료'],
  ['lounge','WHITENING','한 톤 밝아진','첫인상','치아 손상 없이 본래의 밝기를 되찾는 전문가 미백','치아미백 보기','pg-whitening','전문가 미백','착색 원인에 맞춘 맞춤 상담']
];
BLOCKDEFS.luxe = {
  siteFields: BLOCKDEFS.balance.siteFields,
  layout: ['lhero','manifesto','sig','ba','tiles','dfeat','about','info','sms'],
  blocks: Object.assign({}, BLOCKDEFS.balance.blocks, {
    tiles: Object.assign({}, BLOCKDEFS.balance.blocks.tiles, { label:'진료 안내 카드', desc:'사진 카드형 진료 바로가기',
      fields:[F.text('en','영문 소제목'), F.text('t','제목')].concat(BLOCKDEFS.balance.blocks.tiles.fields),
      defaults: () => Object.assign({ en:'Treatment', t:'진료 안내' }, BLOCKDEFS.balance.blocks.tiles.defaults()),
      render:(R,d,S,ctx)=>BLOCKDEFS.balance.blocks.tiles.render(R,d,S,ctx).replace('<section class="bt">',`<section class="bt"><div class="ltit c rv"><span class="en">${R.t('en')}</span><h2>${R.t('t')}</h2></div>`) }),
    lhero: { label:'메인 배너 (갤러리형 사진)', desc:'왼쪽 문구 + 오른쪽 큰 사진. 두 번째 사진을 넣으면 위(치료 전) · 아래(치료 후) 비교로 보입니다',
      fields:[F.list('slides','슬라이드','슬라이드',3,[F.img('img','사진 (치료 전 또는 단독 사진)'),F.img('img2','치료 후 사진 (비우면 단독 사진)'),F.text('tag','영문 소제목'),F.text('l1','얇은 문구'),F.text('l2','굵은 문구'),F.text('s','설명'),F.text('btn','버튼 글자'),F.link('href')],{max:8})],
      defaults: () => ({ slides: LX_SLIDES.map(([a,tag,l1,l2,s,btn,p])=>({img:'asset:'+a,img2:'',tag,l1,l2,s,btn,href:'p:'+p})) }),
      render:(R,d,S,ctx)=>{ const N=(d.slides||[]).length, z=n=>String(n).padStart(2,'0');
        return `<section class="lh slides" data-slides="6500">${(d.slides||[]).map((it,n)=>`<div class="slide"><div class="stage">${it.img2?`<div class="two"><div>${R.i(`slides/${n}/img`)}<span class="lb">치료 전</span></div><div>${R.i(`slides/${n}/img2`)}<span class="lb">치료 후</span></div></div>`:`<div class="one">${R.i(`slides/${n}/img`)}</div>`}</div>
<div class="tx"><span class="tag">${R.t(`slides/${n}/tag`)}</span><div class="l1">${R.t(`slides/${n}/l1`)}</div>${n===0?'<h1 class="l2">':'<div class="l2">'}${R.t(`slides/${n}/l2`)}${n===0?'</h1>':'</div>'}<p class="s">${R.t(`slides/${n}/s`)}</p><div class="acts"><a class="p" href="${ctx.link(it.href)}">${R.t(`slides/${n}/btn`)}</a><a class="g" href="tel:${S.v('phone')}">전화 상담</a></div></div>
<div class="cnt">${z(n+1)}<span class="bar"><i></i></span><small>${z(N)}</small></div></div>`).join('')}
<div class="ctl"><button class="prev" type="button" aria-label="이전 슬라이드">←</button><div class="dots"></div><button class="next" type="button" aria-label="다음 슬라이드">→</button></div></section>`; } },
    lvideo: { label:'메인 영상 (풀스크린)', desc:'화면 전체에 영상이 반복 재생되고 가운데 아래에 문구가 올라갑니다',
      fields:[F.text('video','영상 주소 (mp4)'), F.text('videoM','휴대폰용 영상 주소 (mp4, 비우면 위 영상 사용)'), F.img('poster','영상 첫 화면 사진'), F.text('en','영문 제목'), F.text('t','한글 문구'), F.text('btn','버튼 글자'), F.link('href'), { key:'ovl', label:'영상 위 덮개', type:'select', options:[['','기본 (어둡게)'],['lt','밝게 (글자 그림자 강화)']] }],
      defaults: () => ({ video:'', poster:'asset:lobby', en:'Aesthetic Dental Care', t:'자연스러운 미소를 오래 지켜가는 치과', btn:'VIEW MORE', href:'p:pg-greeting' }),
      render:(R,d,S,ctx)=>{ const fx = u => (u && u.startsWith('assets/') && ctx.mode === 'export') ? 'https://dentalmbti.co.kr/' + u : (u||''); let v = fx(d.video); const vm = fx(d.videoM);
        return `<section class="lv${d.ovl === 'lt' ? ' lt' : ''}">${R.i('poster','',String(R.raw('t')||'')).replace(' loading="lazy"',' fetchpriority="high"').replace('<img','<img class="pst"')}${v?`<video${vm?' class="vpc"':''} autoplay muted loop playsinline preload="metadata" poster="${esc(R.src('poster'))}" src="${esc(v)}"></video>`:''}${vm?`<video class="vmo" autoplay muted loop playsinline preload="metadata" poster="${esc(R.src('poster'))}" src="${esc(vm)}"></video>`:''}<div class="in"><span class="en">${R.t('en')}</span><h1>${R.t('t')}</h1><a class="more" href="${ctx.link(d.href)}">${R.t('btn')}</a></div><span class="sc" aria-hidden="true"></span></section>`; } },
    manifesto: { label:'철학 · 핵심 숫자', desc:'가운데 정렬 문구와 숫자 3개',
      fields:[F.text('en','영문 소제목'), F.text('t1','제목 1줄'), F.text('t2','제목 2줄 (굵게)'), F.area('d','설명',{rows:3}), F.list('st','숫자','숫자',3,[F.text('n','숫자'),F.text('u','단위'),F.text('l','설명')],{max:4})],
      defaults: () => ({ en:'Our Philosophy', t1:'가장 아름다운 미소는', t2:'가장 건강한 치아에서 시작됩니다', d:'보이는 아름다움만이 아니라 오래 지켜갈 수 있는 건강까지 함께 설계합니다.', st:[['20','년+','임상 경력'],['1',':1','전담 진료'],['100','%','정품 재료 사용']].map(([n,u,l])=>({n,u,l})) }),
      render:(R,d)=>`<section class="lm"><div class="wrap rv"><span class="en">${R.t('en')}</span><h2>${R.t('t1')}<br><b>${R.t('t2')}</b></h2><p>${R.t('d')}</p><div class="st">${(d.st||[]).map((_,n)=>`<div><b>${R.t(`st/${n}/n`)}<small>${R.t(`st/${n}/u`)}</small></b><span>${R.t(`st/${n}/l`)}</span></div>`).join('')}</div></div></section>` },
    sig: { label:'시그니처 심미 진료 (전후 비교)', desc:'남색 배경 위 대표 진료 2개 + 전후 비교 슬라이더',
      fields:[F.text('en','영문 소제목'), F.text('t','제목'), F.text('s','설명'), F.list('items','대표 진료','진료',2,[F.text('no','번호/영문'),F.text('t','진료명'),F.area('d','설명',{rows:3}),F.img('b','치료 전'),F.img('a','치료 후'),F.text('btn','링크 글자'),F.link('href')],{max:4})],
      defaults: () => ({ en:'Signature Care', t:'심미치료의 기준을 새롭게', s:'좌우로 밀어서 치료 전후를 비교해 보세요', items:[['01  LAMINATE','라미네이트','치아를 깎지 않고 0.1mm 지르코니아를 붙여 색과 모양, 배열을 함께 개선합니다.','라미네이트 자세히','pg-laminate'],['02  WHITENING','전문가 치아미백','치아 표면을 깎지 않고 착색된 색소만 분해해 본래의 밝기를 되찾습니다.','치아미백 자세히','pg-whitening']].map(([no,t,d,btn,p])=>({no,t,d,btn,href:'p:'+p,b:'asset:baBefore',a:'asset:baAfter'})) }),
      render:(R,d,S,ctx)=>`<section class="lsg"><div class="wrap"><div class="ltit rv"><span class="en">${R.t('en')}</span><h2>${R.t('t')}</h2><p>${R.t('s')}</p></div><div class="grid">${(d.items||[]).map((it,n)=>`<div class="card rv">${baBlock(R,`items/${n}/b`,`items/${n}/a`,'',R.raw(`items/${n}/t`))}<div class="no"><span class="en">${R.t(`items/${n}/no`)}</span></div><h3>${R.t(`items/${n}/t`)}</h3><p>${R.t(`items/${n}/d`)}</p>${it.btn?`<a class="lk" href="${ctx.link(it.href)}">${R.t(`items/${n}/btn`)} →</a>`:''}</div>`).join('')}</div></div></section>` },
    lprice: { label:'비용 비교 (슬림 견적)', desc:'흔히 붙는 비용과 우리 견적을 나란히 비교하고, 기본 포함 관리 범위를 보여 주는 영역',
      fields:[F.text('tk','제목 위 작은 글씨'), F.text('t','제목'), F.text('s','설명'), F.text('lq','왼쪽 견적서 위 한마디'), F.text('la','왼쪽 견적서 이름'), F.text('lb','오른쪽 견적서 이름'), F.list('items','비교 항목','항목',4,[F.text('n','항목'),F.text('a','왼쪽 표기'),F.text('b','오른쪽 표기'),F.text('k','구분 (cut=뺀 비용, in=포함)')],{max:12}), F.text('fr','왼쪽 맨 위 무료 항목 (예: 홈페이지 기본 제작|무료)'), F.area('ex','왼쪽 추가 항목 목록 (한 줄에 구분|항목|수량, 있으면 자동 스크롤 견적서로 표시)',{rows:8}), F.text('ta','왼쪽 합계 문구'), F.text('roll','오른쪽 합계를 룰렛으로 (앞자리 숫자, 비우면 끔)'), F.text('tb','오른쪽 합계 문구'), F.text('wy','가격이 가능한 이유 (|로 줄 나눔)'), F.area('rq','원장님 후기 (동의받은 실제 후기만)',{rows:2}), F.text('rn','후기 작성자 (예: 서울 E치과 대표원장 김OO)'), F.area('nb','비교 기준 안내 (작은 글씨)',{rows:2}), F.text('st','관리 범위 제목'), F.text('sd','관리 범위 안내 (작은 글씨)'), F.area('sc','관리 범위 (줄바꿈)',{rows:6}), F.text('btn','버튼 글자'), F.link('href'), F.text('pick','버튼을 누르면 고를 신청 구분'), F.text('btn2','두 번째 버튼 글자'), F.text('pick2','두 번째 버튼 신청 구분')],
      defaults: () => ({ t:'필요 없는 비용은 뺐습니다', s:'', la:'흔히 붙는 견적', lb:'슬림한 견적', items:[], ta:'', tb:'', st:'', sc:'', btn:'', href:'', pick:'' }),
      render:(R,d,S,ctx)=>{ const it = d.items||[]; const pick = d.pick ? ` onclick="var r=document.querySelector('input[name=&quot;신청구분&quot;][value=&quot;${esc(d.pick)}&quot;]');if(r)r.checked=true"` : '';
        const sc = String(d.sc||'').split('\n').map(x=>x.trim()).filter(Boolean);
        const pk = v => v ? ` onclick="var r=document.querySelector('input[name=&quot;신청구분&quot;][value=&quot;${esc(v)}&quot;]');if(r)r.checked=true"` : '';
        const ex = String(d.ex||'').split('\n').map(x=>x.trim()).filter(Boolean).map(l=>l.split('|').map(x=>x.trim()));
        const fr = String(d.fr||'').split('|').map(x=>x.trim());
        const leftEx = `${d.fr?`<div class="fr"><span>${esc(fr[0])}</span><b>${esc(fr[1]||'')}</b></div>`:''}<span class="cnt">추가 항목 ${ex.length}개</span><div class="sw"><ol style="--sd:${Math.max(10,ex.length*0.9)}s">${ex.map(([g,n,q])=>`<li><span><i>+ ${esc(g||'')}</i>${esc(n||'')}</span><small>${esc(q||'')}</small><em class="bl" aria-hidden="true">000,000원</em></li>`).join('')}</ol></div>`;
        const DUR=[9.6,7.2,11.4,8.3,10.5,6.8]; const roll=(k,o)=>Array.from({length:k},(_,i)=>`<span class="rl"><span style="--rd:${DUR[o+i]}s">${'01234567890'.split('').map(c=>`<i>${c}</i>`).join('')}</span></span>`).join('');
        return `<section class="lpr"><div class="wrap"><div class="ltit rv">${d.tk?`<span class="tk">${R.t('tk')}</span>`:''}<h2>${R.t('t')}</h2>${d.s?`<p>${R.t('s')}</p>`:''}</div>
<div class="cmp rv"><div class="rc a${ex.length?' sx':''}">${d.lq?`<p class="lq">${R.t('lq')}</p>`:''}<div class="rh">${R.t('la')}</div>${ex.length?leftEx:`<ul>${it.map((x,n)=>`<li><span>${R.t(`items/${n}/n`)}</span>${x.a==='#'?`<em class="bl" aria-label="금액 가림">000,000원</em>`:`<em>${R.t(`items/${n}/a`)}</em>`}</li>`).join('')}</ul>`}<div class="tt">${R.t('ta')}</div></div>
<div class="ar" aria-hidden="true">→</div>
<div class="rc b"><div class="rh">${R.t('lb')}</div><ul>${it.map((x,n)=>`<li class="${x.k==='cut'?'cut':'in'}"><span>${R.t(`items/${n}/n`)}</span><em>${R.t(`items/${n}/b`)}</em></li>`).join('')}</ul>${d.roll?`<div class="tt rlw" aria-label="${esc(d.roll)}로 시작하는 금액"><span class="rl0">${esc(d.roll)}</span>,${roll(3,0)},${roll(3,3)}원</div>`:''}<div class="tt${d.roll?' sub':''}">${R.t('tb')}</div></div></div>${d.wy?`<p class="wy rv">${String(d.wy).split('|').map(x=>`<span>${esc(x.trim())}</span>`).join(' ')}</p>`:''}${d.rq?`<figure class="rq rv"><blockquote>${R.t('rq')}</blockquote>${d.rn?`<figcaption>${R.t('rn')}</figcaption>`:''}</figure>`:''}${d.nb?`<p class="nb rv">${String(d.nb).split('\n').map(l=>`<span class="ln">${l.split('|').map(x=>`<span>${esc(x.trim())}</span>`).join(' ')}</span>`).join('')}</p>`:''}
${sc.length?`<div class="scp rv"><h3>${R.t('st')}</h3>${d.sd?`<p class="sd">${String(d.sd).split('|').map(x=>`<span>${esc(x.trim())}</span>`).join(' ')}</p>`:''}<ol>${sc.map((x,i)=>`<li><b>${String(i+1).padStart(2,'0')}</b><span>${esc(x)}</span></li>`).join('')}</ol></div>`:''}
${d.btn?`<div class="go rv"><a href="${ctx.link(d.href)}"${pick}>${R.t('btn')}</a>${d.btn2?`<a class="g2" href="${ctx.link(d.href)}"${pk(d.pick2)}>${R.t('btn2')}</a>`:''}</div>`:''}</div></section>`; } },
    lpano: { label:'제작 화면 파노라마', desc:'제작한 홈페이지 화면들이 두 줄로 천천히 흘러가는 띠',
      fields:[F.text('en','작은 제목'), F.text('t','제목'), F.text('s','설명'), F.img('r1','윗줄 이미지 (가로로 긴 띠)'), F.img('r2','아랫줄 이미지 (가로로 긴 띠)'), F.text('sec','한 바퀴 시간 (초)')],
      defaults: () => ({ en:'', t:'수많은 치과 홈페이지를 만들어 왔습니다', s:'', r1:'', r2:'', sec:'160' }),
      render:(R,d)=>{ const sec = Math.max(30, +d.sec || 160); const row = (k, cls) => d[k] ? `<div class="pr"><div class="tr ${cls}" style="--sec:${sec}s">${R.i(k,'','제작한 홈페이지 화면')}${R.i(k,'','')}</div></div>` : ''; return `<section class="lpn"><div class="wrap"><div class="ltit rv">${d.en?`<span class="en">${R.t('en')}</span>`:''}<h2>${R.t('t')}</h2>${d.s?`<p>${R.t('s')}</p>`:''}</div></div>${row('r1','a')}${row('r2','b')}</section>`; } },
    dfeat: { label:'대표원장 소개 (크게)', desc:'아치형 프로필 사진 + 전문의 배지 · 약력',
      fields:[F.img('img','프로필 사진'), F.text('chip','배지 (예: 치과보존과 인정의)'), F.text('n','이름'), F.text('pos','직함'), F.area('hl','강조 약력 (줄바꿈)',{rows:2}), F.area('cr','약력 목록 (줄바꿈)',{rows:6}), F.text('sg','서명 문구')],
      defaults: () => ({ img:'asset:doc1', chip:'보철과 전문의', n:'홍길동', pos:'대표원장', hl:'00대학교 치의학대학원 박사\n대한심미치과학회 정회원', cr:'00대학교 치과대학 졸업\n00대학교 치과병원 수련\n대한치과보철학회 정회원\n대한심미치과학회 정회원', sg:'With sincere care' }),
      render:(R,d)=>`<section class="ld"><div class="wrap"><div class="pf rv"><div class="ph">${R.i('img','',(String(R.raw('n')||'')+' '+String(R.raw('pos')||'')).trim())}</div></div><div class="rv"><span class="chip">${R.t('chip')}</span><div class="nm">${R.t('n')}<small>${R.t('pos')}</small></div><div class="hl">${R.t('hl')}</div>${(()=>{const cr=String(d.cr||'').split('\n').filter(Boolean);return `<ul style="--rows:${Math.ceil(cr.length/2)}">${cr.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`})()}<p class="sg">${R.t('sg')}</p></div></div></section>` }
  }),
  chrome:(S,body,ctx)=>`
<header class="hd"><div class="wrap"><a href="${ctx.home}" class="logo">${balLogo(S.v('bal_mark'))}<span><b>${S.t('name')}</b><small>${S.t('nameEn')}</small></span></a>
<nav>${navHTML(ctx)}</nav>
<div class="rt"><a class="tl" href="tel:${S.v('phone')}"><small>TEL</small>${S.t('phone')}</a><a class="bk" href="${S.v('bal_book')||ctx.go('sms')}">${S.t('bal_cta')}</a></div><button class="nav-tg" aria-label="메뉴">☰</button></div></header>
<aside class="qbar"><span class="qh">Quick</span>
<a class="q" href="tel:${S.v('phone')}" data-tip="${S.v('phone')}">${ic('phone')}전화상담</a>
${S.v('qbarHideEmpty') && !S.v('kakao') ? '' : `<a class="q kk" href="${S.v('kakao')||'#'}" target="_blank" rel="noopener">${LX_KAKAO}카카오톡</a>`}
${S.v('qbarHideEmpty') && !S.v('bal_book') ? '' : `<a class="q nv" href="${S.v('bal_book')||'#'}" target="_blank" rel="noopener">${LX_NAVER}네이버<br>예약</a>`}
${S.v('qTele') ? `<a class="q tl" href="${esc(S.v('qTele'))}" target="_blank" rel="noopener" data-tip="원장님 전화 진료 예약">${LX_TELE}비대면<br>진료</a>` : ''}
<a class="q" href="${ctx.link(S.v('qLoc')||'p:pg-location')}">${ic('pin')}${S.v('qLocLabel')||'오시는길'}</a>
${S.v('qbarHideEmpty') && !S.v('bal_blog') ? '' : `<a class="q" href="${S.v('bal_blog')||'#'}" target="_blank" rel="noopener">${ic('chat')}블로그</a>`}
<a class="q" href="${ctx.go('sms')}">${ic('cal')}빠른상담</a>
<a class="top" href="#top">TOP</a></aside>
<main id="top">${body}</main>
<footer class="ft"><div class="wrap"><div class="fl">${S.v('logo') ? S.i('logo','',S.raw('name')||'logo') : balMark(S,'')}<b>${S.t('name')}</b></div><div><p class="lk">이용약관 &nbsp;·&nbsp; <a href="#privacy" class="pv-open">개인정보처리방침</a></p><p>${S.t('biz')}</p><p style="margin-top:10px">COPYRIGHT © ${S.t('nameEn')}. ALL RIGHTS RESERVED.</p></div></div></footer>
<div class="lbar"><button type="button" class="x" onclick="document.body.classList.toggle('lbar-off')">빠른상담</button>
<form class="cform" action="https://formsubmit.co/${esc(ctx.site.email)}" method="POST" data-mail="${esc(ctx.site.email)}"${ctx.site.formApi?` data-api="${esc(ctx.site.formApi)}"`:''}><input type="hidden" name="_subject" value="[${esc(ctx.site.name)}] 빠른 상담 신청"><input type="hidden" name="_captcha" value="false">
<span class="ttl">빠른 상담 신청<small>Quick Consultation</small></span><input name="이름" placeholder="이름" required><input name="연락처" placeholder="연락처" required>
<select name="상담분야" class="dd"><option>상담 분야 선택</option>${(S.v('formTopics')||'라미네이트,치아미백,잇몸 · 심미,신경치료 · 자연치아,턱관절 · 보톡스,기타').split(',').map(x=>`<option>${esc(x.trim())}</option>`).join('')}</select>
<label><input type="checkbox" required> 개인정보 수집 동의 <a href="#privacy" class="pv-open">보기</a></label><button type="submit">상담 신청</button></form></div>
<nav class="mb4${S.v('qTele') ? ' m5' : ''}"><a href="tel:${S.v('phone')}">${ic('phone')}전화하기</a>${S.v('qbarHideEmpty') && !S.v('kakao') ? `<a href="${ctx.go('sms')}">${ic('chat')}빠른 상담</a>` : `<a class="kk" href="${S.v('kakao')||'#'}">${LX_KAKAO}카카오톡 상담</a>`}${S.v('qbarHideEmpty') && !S.v('bal_book') ? `<a href="${ctx.link(S.v('mbAlt')||'p:pg-location')}">${ic('cal')}${S.v('mbAltLabel')||'상담 예약'}</a>` : `<a class="nv" href="${S.v('bal_book')||'#'}">${LX_NAVER}네이버 예약</a>`}${S.v('qTele') ? `<a class="tl" href="${esc(S.v('qTele'))}" target="_blank" rel="noopener">${LX_TELE}비대면 진료</a>` : ''}<a href="${ctx.link(S.v('qLoc')||'p:pg-location')}">${ic('pin')}${S.v('qLoc') ? (S.v('qLocLabel')||'오시는 길') : '오시는 길'}</a></nav>`
};
Object.assign(BLOCKDEFS.luxe.blocks, COMMON_BLOCKS);

T_LUXE.css += '\n.dd-w{position:relative;flex:1;min-width:0;display:flex}.dd-w .dd-n{position:absolute;inset:0;opacity:0;pointer-events:none}'
 + '.lbar .dd-b{flex:1;height:42px;padding:0 38px 0 14px;border-radius:8px;border:1px solid rgba(216,193,154,.3);background:rgba(255,255,255,.06);color:#fff;font:inherit;font-size:14px;text-align:left;cursor:pointer;position:relative;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
 + '.lbar .dd-b.ph{color:#cfc8bb}.lbar .dd-b:after{content:"";position:absolute;right:16px;top:50%;width:7px;height:7px;border-right:1.5px solid #d8c19a;border-bottom:1.5px solid #d8c19a;transform:translateY(-70%) rotate(45deg);transition:transform .2s}'
 + '.lbar .dd-w.on .dd-b{border-color:rgba(216,193,154,.65);background:rgba(255,255,255,.1)}.lbar .dd-w.on .dd-b:after{transform:translateY(-30%) rotate(-135deg)}.lbar .dd-b:focus-visible{outline:2px solid #d8c19a;outline-offset:2px}'
 + '.dd-l{position:absolute;left:0;right:0;bottom:calc(100% + 10px);margin:0;padding:6px;list-style:none;border-radius:12px;background:rgba(33,27,24,.78);backdrop-filter:blur(16px) saturate(1.2);-webkit-backdrop-filter:blur(16px) saturate(1.2);border:1px solid rgba(216,193,154,.28);box-shadow:0 18px 40px rgba(0,0,0,.35);opacity:0;visibility:hidden;transform:translateY(6px);transition:opacity .18s,transform .18s,visibility .18s;z-index:60}'
 + '.dd-w.on .dd-l{opacity:1;visibility:visible;transform:none}'
 + '.dd-l li{padding:10px 14px;border-radius:8px;color:#efe6d6;font-size:14px;cursor:pointer;display:flex;justify-content:space-between;align-items:center}'
 + '.dd-l li:hover,.dd-l li:focus{background:rgba(201,168,118,.22);color:#fff;outline:none}.dd-l li[aria-selected=true]{color:#e3c995;font-weight:600}.dd-l li[aria-selected=true]:after{content:"";width:5px;height:10px;border-right:2px solid #e3c995;border-bottom:2px solid #e3c995;transform:rotate(45deg) translateY(-2px)}'
 + '@media (prefers-reduced-motion:reduce){.dd-l,.lbar .dd-b:after{transition:none}}';

T_LUXE.css += '\n.t-luxe .hd nav>a.on,.t-luxe .hd nav .mi.on>.mi-a{color:var(--gold2)!important}.t-luxe .hd nav>a:hover,.t-luxe .hd nav .mi:hover>.mi-a{color:#fff}'
 + '@media(min-width:901px){.t-luxe .hd nav .sub{display:block;padding-top:0;opacity:0;visibility:hidden;transform:translate(-50%,8px);transition:opacity .22s,transform .22s,visibility .22s}'
 + '.t-luxe .hd nav .mi:hover .sub,.t-luxe .hd nav .mi:focus-within .sub{opacity:1;visibility:visible;transform:translate(-50%,0)}'
 + '.t-luxe .hd nav .sub-in{min-width:210px;padding:10px;border-radius:0 0 14px 14px;background:rgba(33,27,24,.9);backdrop-filter:blur(16px) saturate(1.2);-webkit-backdrop-filter:blur(16px) saturate(1.2);border:1px solid rgba(216,193,154,.2);border-top:2px solid var(--gold);box-shadow:0 22px 44px rgba(0,0,0,.35)}'
 + '.t-luxe .hd nav .sub a{position:relative;padding:12px 16px 12px 30px;border-radius:8px;color:#e9e1d3!important;font-size:14.5px;transition:background .2s,color .2s}'
 + '.t-luxe .hd nav .sub a:before{content:"";position:absolute;left:14px;top:50%;width:4px;height:4px;margin-top:-2px;border-radius:50%;background:rgba(216,193,154,.45);transition:.2s}'
 + '.t-luxe .hd nav .sub a:hover{background:rgba(201,168,118,.14);color:#fff!important}.t-luxe .hd nav .sub a:hover:before{width:9px;border-radius:2px;background:var(--gold2)}'
 + '.t-luxe .hd nav .sub a.on{color:var(--gold2)!important;font-weight:600}.t-luxe .hd nav .sub a.on:before{width:9px;border-radius:2px;background:var(--gold2)}'
 + '.t-luxe .hd nav .sub a+a{margin-top:2px}}'
 + '@media (prefers-reduced-motion:reduce){.t-luxe .hd nav .sub{transition:none}}';

/* 2026-11-24 모바일 정리: 전후비교 겹침 줄이기 · 모바일 1열 · 소개 카드 반투명 */
T_LUXE.css += '\n.t-luxe .ba .ba-l,.t-luxe .ba .ba-r{top:10px;font-size:10.5px;letter-spacing:.12em;padding:3px 8px;border-radius:4px;background:rgba(20,16,14,.3);transition:opacity .35s}.t-luxe .ba .ba-l{left:10px}.t-luxe .ba .ba-r{right:10px}'
 + '.t-luxe .ba .ba-tip{top:auto;bottom:10px;font-size:11.5px;padding:5px 11px;background:rgba(20,16,14,.45)}'
 + '.t-luxe .ba .ba-h,.t-luxe .ba .ba-h:after{transition:opacity .35s}'
 /* 실제로 밀어서 비교하면(또는 누르고 있는 동안) 라벨·손잡이를 흐리게 해서 치아가 잘 보이게 */
 + '.t-luxe .ba.used .ba-l,.t-luxe .ba.used .ba-r,.t-luxe .ba:active .ba-l,.t-luxe .ba:active .ba-r{opacity:.2}'
 + '.t-luxe .ba.used .ba-h:after,.t-luxe .ba:active .ba-h:after{opacity:.4}.t-luxe .ba.used .ba-h,.t-luxe .ba:active .ba-h{opacity:.75}'
 + '@media(max-width:900px){'
 + '.t-luxe .bb .grid{grid-template-columns:1fr;gap:22px}.t-luxe .bb h3{font-size:19px}.t-luxe .bb .sub2{margin:2px 0 10px}.t-luxe .bb .ba{aspect-ratio:16/10}'
 + '.t-luxe .ba .ba-h:after{width:38px;height:38px;background-size:38px}.t-luxe .ba .ba-h:before{width:38px;height:38px;margin:-19px 0 0 -19px}'
 + '.t-luxe .bt .grid{grid-template-columns:1fr;gap:16px}.t-luxe .bt .tile>img{aspect-ratio:2/1}.t-luxe .bt .tx{padding:16px 20px 20px}.t-luxe .bt .tx small{margin-bottom:4px}.t-luxe .bt .tx h3{font-size:21px}.t-luxe .bt .tx em{margin-top:10px}'
 + '.t-luxe .ba2 .box{min-height:600px;align-items:flex-end}.t-luxe .ba2 .in{margin:230px 14px 14px;padding:26px 22px;background:rgba(250,247,242,.68);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}'
 + '}'
 + '.t-luxe .ba2 .in{background:rgba(250,247,242,.74);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}'
 + '@media(max-width:900px){.t-luxe .ba2 .in{background:rgba(250,247,242,.68)}}';

/* 2026-11-24 줄바꿈 정리: 제목은 줄 길이 균형, 문단은 마지막 줄 외톨이 방지, 숫자·단위·전화·버튼은 한 줄 */
T_LUXE.css += '\n.t-luxe{word-break:keep-all;overflow-wrap:break-word}'
 + '.t-luxe h1,.t-luxe h2,.t-luxe h3,.t-luxe h4,.t-luxe .l2,.t-luxe .big,.t-luxe .lead{text-wrap:balance}'
 + '.t-luxe p,.t-luxe li,.t-luxe small,.t-luxe dd,.t-luxe figcaption,.t-luxe .lm .st span{text-wrap:pretty}'
 + '.t-luxe .lm .st span{text-wrap:balance}'
 + '.t-luxe .lm .st b,.t-luxe .hd .tl,.t-luxe .hd .bk,.t-luxe .btn,.t-luxe a.bk{white-space:nowrap}'
 + '@media(max-width:1366px){.t-luxe .hd .tl{display:none}}'
 /* 대표원장 이력: 두 열 간격을 넓히고, 넓은 화면에서는 열 폭을 내용에 맞춰 한 줄로 */
 + '.t-luxe .ld ul{column-gap:56px}'
 + '@media(min-width:901px){.t-luxe .ld ul{grid-auto-flow:column;grid-template-rows:repeat(var(--rows,4),auto);grid-template-columns:auto auto;justify-content:start;column-gap:48px}}' + '@media(min-width:901px) and (max-width:1300px){.t-luxe .ld ul{font-size:14px;column-gap:36px}}'
 + '.t-luxe .bf .addr,.t-luxe .cb-loc small{text-wrap:balance}';
T_LUXE.css += '.t-luxe .seg{display:block}.t-luxe .seg-gap{height:1em}'
 + '.t-luxe .cb-pts b,.t-luxe .ld ul li,.t-luxe .cb-sub p{text-wrap:balance}.t-luxe .cb-loc small{display:inline-block;text-wrap:balance}';
/* 2026-11-24 오른쪽 빠른 메뉴(약 100px)와 본문이 겹치지 않도록: 901~1400px에서 본문 좌우 여백 확대 (헤더 제외) */
T_LUXE.css += '@media(min-width:901px) and (max-width:1400px){.t-luxe section .wrap,.t-luxe .bt .grid{width:min(1240px,100% - 220px)}}';
T_LUXE.css += '@media(min-width:901px) and (max-width:1400px){.t-luxe .ld .wrap{grid-template-columns:.7fr 1.3fr;gap:56px}}@media(min-width:901px) and (max-width:1099px){.t-luxe .ld ul{grid-auto-flow:row;grid-template-rows:none;grid-template-columns:1fr}}';
T_LUXE.css += '.t-luxe .lv .en,.t-luxe .lh .l1,.t-luxe .ltit .en{text-wrap:balance}';

/* 2026-11-24 케이스 롤링 영상 + 강조 문구 (PC 가로 영상 / 휴대폰 세로 영상, 보일 때만 재생) */
BLOCKDEFS.luxe.blocks.lroll = { label:'케이스 롤링 영상 + 설명', desc:'치료 전후 케이스가 넘어가는 영상과 강조 문구',
  fields:[F.text('en','영문 소제목'), F.text('t','제목'), F.area('d','설명',{rows:3}), F.area('pts','특징 (한 줄에 하나)',{rows:4}), F.text('btn','버튼 글자'), F.link('href'),
    F.text('vw','PC용 영상 주소 (mp4)'), F.img('pw','PC용 영상 첫 화면'), F.text('vt','휴대폰용 영상 주소 (mp4)'), F.img('pt','휴대폰용 영상 첫 화면'),
    {key:'side',label:'영상 위치',type:'select',options:[['left','왼쪽'],['right','오른쪽']]}],
  defaults: () => ({ en:'Real Cases', t:'실제 치료 사례', d:'', pts:'', btn:'자세히 보기', href:'#top', vw:'', pw:'', vt:'', pt:'', side:'left' }),
  render:(R,d,S,ctx)=>{ const fix = v => { v = v || ''; return (v.startsWith('assets/') && ctx.mode === 'export') ? 'https://dentalmbti.co.kr/' + v : v; };
    const vid = (v, p, cls) => v ? `<video class="${cls}" muted loop playsinline preload="none" data-lazyplay poster="${esc(R.src(p))}" src="${esc(fix(v))}" aria-label="${esc(String(R.raw('t')||''))} 치료 전후 사례 영상"></video>` : R.i(p, cls, String(R.raw('t')||''));
    const pts = String(d.pts || '').split('\n').filter(Boolean).map(x => `<li><span>${esc(x)}</span></li>`).join('');
    return `<section class="lrl${d.side === 'right' ? ' rt' : ''}"><div class="wrap"><div class="md rv">${vid(d.vw,'pw','vw')}${vid(d.vt,'pt','vt')}</div><div class="tx rv"><span class="en">${R.t('en')}</span><h2>${R.t('t')}</h2><p class="d">${R.t('d')}</p>${pts ? `<ul>${pts}</ul>` : ''}<a class="btn" href="${ctx.link(d.href)}">${R.t('btn')}</a></div></div></section>`; } };
T_LUXE.css += '.lrl{padding:120px 0;background:var(--ivory)}.lrl+.lrl{padding-top:0}.lrl .wrap{display:grid;grid-template-columns:1.6fr 1fr;gap:56px;align-items:center}.lrl.rt .md{order:2}'
 + '.lrl .md{position:relative;border-radius:24px;overflow:hidden;background:#231b17;box-shadow:0 30px 60px rgba(43,34,28,.18)}.lrl .md video,.lrl .md img{display:block;width:100%;height:auto}.lrl .md .vt{display:none}'
 + '.lrl .md .badge{position:absolute;right:16px;bottom:14px;font-size:11px;letter-spacing:.14em;color:#e8d2a8;background:rgba(20,16,14,.55);padding:5px 12px;border-radius:20px}'
 + '.lrl .en{font-family:"Cormorant Garamond",serif;font-style:italic;font-size:20px;color:var(--gold)}.lrl h2{font-family:"Noto Serif KR",serif;font-weight:400;font-size:clamp(28px,2.6vw,40px);line-height:1.35;color:var(--navy);margin:10px 0 18px;text-wrap:balance}'
 + '.lrl .d{color:var(--muted);font-size:16px;line-height:1.85;text-wrap:pretty}.lrl ul{list-style:none;margin:24px 0 30px;display:grid;gap:10px}.lrl li{position:relative;padding-left:30px;font-size:15.5px;color:var(--ink)}'
 + '.lrl li:before{content:"";position:absolute;left:0;top:3px;width:18px;height:18px;border-radius:50%;background:var(--navy) url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 18 18%27 fill=%27none%27 stroke=%27%23e8d2a8%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M5 9.5l2.6 2.5L13 6.5%27/%3E%3C/svg%3E") center/18px no-repeat}'
 + '.lrl .btn{display:inline-block;background:var(--navy);color:#fff;border-radius:30px;padding:14px 30px;font-size:14px;font-weight:600}'
 + '@media(max-width:900px){.lrl{padding:80px 0}.lrl .wrap{grid-template-columns:1fr;gap:30px}.lrl.rt .md{order:0}.lrl .md .vw{display:none}.lrl .md .vt{display:block}.lrl .md{border-radius:18px}}';

/* 2026-11-24 상담 고민 카드 (후기 대신: 상담에서 자주 듣는 고민과 답변) */
COMMON_BLOCKS.c_consult = { label:'상담 고민 카드', desc:'상담에서 자주 듣는 고민과 병원의 답변 카드 (후기 대신 사용)',
  fields:[F.text('lab','작은 제목'), F.text('t','제목'), F.text('s','설명'), F.list('items','고민','고민',4,[F.text('tg','진료 분야'), F.text('q','고민'), F.area('a','답변',{rows:3}), F.link('href','자세히 볼 페이지')],{max:24})],
  defaults: () => ({ lab:'CONSULTATION', t:'이런 고민으로 찾아오십니다', s:'상담에서 자주 듣는 고민과 답변입니다', items:[{ tg:'진료', q:'어디부터 상담해야 할지 모르겠어요', a:'현재 치아 상태부터 함께 확인하고, 필요한 치료만 안내해 드립니다.', href:'#top' }] }),
  render: (R, d, S, ctx) => `<style>.cb-con .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:18px}.cb-con .it{display:flex;flex-direction:column;gap:12px;padding:30px 28px;border:1px solid var(--line,#e8e1d6);border-radius:calc(var(--r,8px) + 10px);background:rgba(255,255,255,.55)}.cb-con .it.hl{border-color:rgba(201,168,118,.55);background:linear-gradient(180deg,rgba(201,168,118,.12),rgba(255,255,255,.6))}.cb-con .tg{align-self:flex-start;font-size:12px;font-weight:700;letter-spacing:.02em;color:var(--gold,#b8975a);border:1px solid currentColor;border-radius:20px;padding:3px 11px}.cb-con .q{font-size:18px;line-height:1.5;font-weight:700;text-wrap:balance}.cb-con .q:before{content:"“"}.cb-con .q:after{content:"”"}.cb-con p{font-size:15px;line-height:1.8;opacity:.78;text-wrap:pretty;flex:1}.cb-con .go{align-self:flex-start;font-size:13px;font-weight:600;color:var(--gold,#b8975a);border-bottom:1px solid currentColor;padding-bottom:2px}@media(max-width:900px){.cb-con .grid{grid-template-columns:1fr}.cb-con .it{padding:24px 22px}}</style>`
    + `<section class="cb cb-con"><div class="wrap"><div class="cb-tit"><small>${R.t('lab')}</small><h2>${R.t('t')}</h2><p>${R.t('s')}</p></div><div class="grid">${(d.items||[]).map((it,n)=>`<div class="it rv${/라미네이트/.test(it.tg||'')?' hl':''}"><span class="tg">${R.t(`items/${n}/tg`)}</span><b class="q">${R.t(`items/${n}/q`)}</b><p>${R.t(`items/${n}/a`)}</p>${it.href && it.href !== '#top' ? `<a class="go" href="${ctx.link(it.href)}">자세히 보기</a>` : ''}</div>`).join('')}</div></div></section>` };
Object.values(BLOCKDEFS).forEach(T => { T.blocks.c_consult = COMMON_BLOCKS.c_consult; });
T_LUXE.css += '.nw{white-space:nowrap}';
T_LUXE.css += '@media(max-width:900px){.cb-sub img[src*="heroKids"]{object-position:66% 50%}}';
T_LUXE.css += '@media(max-width:900px){.cb-sub img[src*="heroGum2"]{object-position:64% 50%}}';

/* 사이트별 색 톤 · 글꼴 (예: 08 모두의마케팅 = d2). 기본은 원래 에스프레소 · 골드 · 명조 */
const LUXE_TONES = {
  navy: { map: [
    ['#211b18','#121c30'],['rgba(33,27,24,','rgba(18,28,48,'],['#1d1815','#0f1829'],['#2b2421','#1d2a42'],['#2e2622','#1a2740'],['#3a2f29','#243553'],['#231b17','#111a2c'],['rgba(20,16,14,','rgba(10,16,28,'],
    ['#c9a876','#4cc2b2'],['#b89565','#2a9e90'],['#d8c19a','#8fdbd0'],['#e3c995','#9fe3d9'],['#b8975a','#2a9e90'],['rgba(216,193,154,','rgba(127,214,201,'],['rgba(201,168,118,','rgba(76,194,178,'],
    ['#faf7f2','#f6f8fb'],['#fbf6ee','#f4f7fb'],['#f3ece2','#eaf0f6'],['#efe9df','#e6edf4'],['#f4eee5','#edf2f7'],['#e9e0d3','#dde5ee'],['#e5dccd','#d9e2ec'],['#e7e0d4','#dfe6ee'],['#efe6d8','#e3eaf2'],['#e8e1d6','#e0e7ef'],['#fffdf9','#fdfeff'],['#f3efe8','#eef2f7'],['#e9e1d3','#dfe6ee'],['#efe6d6','#e3eaf2'],['#cfc8bb','#c3cdd9']
  ] },
  /* d2dental.co.kr 느낌: 에스프레소 헤더 + 밝은 크림 바탕 + 청록 포인트 + 고딕(Pretendard) */
  d2: { map: [
    ["'Noto Serif KR',serif","'Pretendard',-apple-system,sans-serif"],["'Cormorant Garamond',serif","'Pretendard',-apple-system,sans-serif"],['font-style:italic','font-style:normal'],
    ['#c9a876','#1eae9f'],['#b89565','#17968a'],['#d8c19a','#8ad8cf'],['#e3c995','#9fe3d9'],['#b8975a','#17968a'],['rgba(216,193,154,','rgba(138,216,207,'],['rgba(201,168,118,','rgba(30,174,159,']
  ], css: `@media(max-width:900px){
.t-luxe .cb-pts .grid{grid-template-columns:1fr!important;gap:10px}
.t-luxe .cb-pts .it{display:grid;grid-template-columns:38px 1fr;column-gap:14px;align-items:start;padding:16px 16px 15px;border-radius:14px}
.t-luxe .cb-pts .ic{width:38px;height:38px;padding:9px;border-radius:11px;margin:2px 0 0;grid-row:1/3}
.t-luxe .cb-pts .it b{font-size:16px;margin-bottom:3px;line-height:1.4}
.t-luxe .cb-pts .it p{font-size:13.5px;line-height:1.6;grid-column:2}
.t-luxe .cb-pts .cb-tit{margin-bottom:26px}
.t-luxe .bt .grid{grid-template-columns:1fr 1fr!important;gap:12px}
.t-luxe .bt .tx{padding:14px 14px 16px}.t-luxe .bt .tx small{font-size:11px;line-height:1.4;display:block}
.t-luxe .bt .tx h3{font-size:17px;margin-top:4px}.t-luxe .bt .tx p{font-size:12.5px;line-height:1.5;margin-top:4px}
.t-luxe .bt .tile{border-radius:14px}
.t-luxe .cb-steps ol{grid-template-columns:1fr 1fr!important;gap:10px}
.t-luxe .cb-steps li{padding:16px 4px 14px}.t-luxe .cb-steps li:before{font-size:10.5px;margin-bottom:6px}
.t-luxe .cb-steps b{font-size:15px}.t-luxe .cb-steps li p{font-size:12.5px;line-height:1.6}
.t-luxe .cb-gal .grid{grid-template-columns:1fr 1fr!important;gap:12px 10px}.t-luxe .cb-gal figcaption{font-size:12.5px;margin-top:6px}
}
@media(max-width:900px){.t-luxe .bs .cform{grid-template-columns:1fr!important}}
.t-luxe .bs .cform .fch{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:4px}
.t-luxe .bs .cform .fch label{position:relative;cursor:pointer}
.t-luxe .bs .cform .fch input{position:absolute;opacity:0;width:1px;height:1px}
.t-luxe .bs .cform .fch span{display:block;text-align:center;padding:18px 10px;border:1.5px solid rgba(255,255,255,.22);border-radius:12px;font-size:17px;font-weight:700;color:#d9d2c6;transition:.2s}
.t-luxe .bs .cform .fch input:checked+span{background:#1eae9f;border-color:#1eae9f;color:#fff;box-shadow:0 8px 24px rgba(30,174,159,.35)}
.t-luxe .bs .cform .fch input:focus-visible+span{outline:2px solid #fff;outline-offset:2px}
@media(max-width:900px){.t-luxe .bs .cform .fch span{font-size:15px;padding:15px 6px}}
.t-luxe .lv .more{position:relative;margin-top:30px;padding:19px 46px 19px 40px;border:0;border-radius:60px;background:#1eae9f;color:#fff;font-size:18px;font-weight:700;letter-spacing:-.01em;box-shadow:0 10px 30px rgba(30,174,159,.45)}
.t-luxe .lv .more:after{content:'→';display:inline-block;margin-left:12px;transition:transform .3s}
.t-luxe .lv .more:hover{background:#22c2b1;color:#fff;transform:translateY(-2px)}.t-luxe .lv .more:hover:after{transform:translateX(5px)}
.t-luxe .lv .more:before{content:'';position:absolute;inset:-6px;border-radius:66px;border:2px solid rgba(30,174,159,.55);animation:mdPulse 2.4s ease-out infinite;pointer-events:none}
@keyframes mdPulse{0%{opacity:.9;transform:scale(.96)}100%{opacity:0;transform:scale(1.12)}}
@media (prefers-reduced-motion:reduce){.t-luxe .lv .more:before{animation:none;opacity:0}}
@media(max-width:900px){.t-luxe .lv .more{font-size:16px;padding:16px 34px 16px 30px}}
.t-luxe .ft p{white-space:pre-line}
.t-luxe .hd nav,.t-luxe .hd .nav-tg{display:none!important}.t-luxe .lsg+.lpn{padding-top:0}
.t-luxe .lsg .ba img.ba-a{object-fit:cover;object-position:50% 0;animation:baScr 30s ease-in-out 1.5s infinite alternate}@keyframes baScr{0%,6%{object-position:50% 0}94%,100%{object-position:50% 100%}}@media (prefers-reduced-motion:reduce){.t-luxe .lsg .ba img.ba-a{animation:none}}
.t-luxe .lsg+.cb-pts{padding-top:0}
.t-luxe .cb-pts .it p{white-space:pre-line}@media(min-width:901px){.t-luxe .cb-pts .grid:has(>.it:nth-child(6):last-child){grid-template-columns:repeat(3,1fr)}}
.t-luxe .ft .fl img+b{display:none}
.t-luxe .lsg .no .en{letter-spacing:.04em}

.t-luxe .lh{background:#f6f3ee;color:#2b2421}.t-luxe .lh .stage{background:#efe9df}
.t-luxe .lh .tag{font-size:13px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#17968a}
.t-luxe .lh .l1{color:#3a322d;font-weight:300}.t-luxe .lh .l2{color:#1f1a17;font-weight:800;letter-spacing:-.04em}.t-luxe .lh .s{color:#6b625a}
.t-luxe .lh .acts .p{background:#1eae9f;color:#fff}.t-luxe .lh .acts .g{border-color:rgba(43,36,33,.25);color:#2b2421}
.t-luxe .lh .cnt{color:#3a322d}.t-luxe .lh .cnt small{color:#9a9086}.t-luxe .lh .cnt .bar{background:rgba(43,36,33,.15)}.t-luxe .lh .next{color:#2b2421;border-color:rgba(43,36,33,.25)}
.t-luxe h2,.t-luxe h3{letter-spacing:-.03em}
.t-luxe .lh .stage:before{background:linear-gradient(90deg,#f6f3ee,rgba(246,243,238,0))}
@media(max-width:900px){.t-luxe .lh .stage:before{background:linear-gradient(0deg,#f6f3ee,rgba(246,243,238,0))}}
` }
};
/* 아틀리에 톤 (08 모두의마케팅 v3): 흰 · 종이색 바탕, 마루부리 명조 제목, 짙은 녹색 포인트, 밝은 헤더 · 푸터 */
LUXE_TONES.atelier = { map: [
  ["'Noto Serif KR',serif","'MaruBuri','Noto Serif KR',serif"],["\"Noto Serif KR\",serif","'MaruBuri','Noto Serif KR',serif"],["'Cormorant Garamond',serif","'Pretendard',-apple-system,sans-serif"],["\"Cormorant Garamond\",serif","'Pretendard',-apple-system,sans-serif"],['font-style:italic','font-style:normal'],
  ['#c9a876','#1e5c55'],['#b89565','#174a44'],['#d8c19a','#9cc7bf'],['#e3c995','#b5d6cf'],['#b8975a','#174a44'],['rgba(216,193,154,','rgba(156,199,191,'],['rgba(201,168,118,','rgba(30,92,85,'],
  ['#faf7f2','#faf8f5'],['#fbf6ee','#fbf9f6'],['#f4eee5','#f3f0eb'],['#efe9df','#f1ede7'],['#f3ece2','#f3f0eb']
], css: `
@font-face{font-family:'MaruBuri';font-weight:300;font-display:swap;src:url(https://hangeul.pstatic.net/hangeul_static/webfont/MaruBuri/MaruBuri-Light.woff2) format('woff2')}
@font-face{font-family:'MaruBuri';font-weight:400;font-display:swap;src:url(https://hangeul.pstatic.net/hangeul_static/webfont/MaruBuri/MaruBuri-Regular.woff2) format('woff2')}
@font-face{font-family:'MaruBuri';font-weight:600;font-display:swap;src:url(https://hangeul.pstatic.net/hangeul_static/webfont/MaruBuri/MaruBuri-SemiBold.woff2) format('woff2')}
@font-face{font-family:'MaruBuri';font-weight:700;font-display:swap;src:url(https://hangeul.pstatic.net/hangeul_static/webfont/MaruBuri/MaruBuri-Bold.woff2) format('woff2')}
.t-luxe{--line:#e6e0d7}
.t-luxe .hd{background:rgba(255,255,255,.96)!important;box-shadow:0 1px 0 #ebe6de}
.t-luxe .hd .wrap a,.t-luxe .hd .wrap b,.t-luxe .hd .wrap span,.t-luxe .hd .wrap small,.t-luxe .hd .wrap em{color:#2a2420}
.t-luxe .hd nav>a:after,.t-luxe .hd nav .mi>.mi-a:before{background:#1e5c55}
.t-luxe .hd .rt a:last-child{border-color:#2a2420;color:#2a2420}
.t-luxe .hd .burger span,.t-luxe .hd .mbtn span,.t-luxe .hd button span{background:#2a2420}
.t-luxe .lh{background:#fff;color:#2a2420}.t-luxe .lh .stage{background:#f3f0eb}
.t-luxe .lh .stage:before{background:linear-gradient(90deg,#fff,rgba(255,255,255,0))}
@media(max-width:900px){.t-luxe .lh .stage:before{background:linear-gradient(0deg,#fff,rgba(255,255,255,0))}}
.t-luxe .lh .tag{font-family:'Pretendard',sans-serif;font-size:14px;font-weight:600;letter-spacing:.02em;text-transform:none;color:#1e5c55}
.t-luxe .lh .l1{font-family:'MaruBuri',serif;font-weight:300;color:#4a423b}
.t-luxe .lh .l2{font-family:'MaruBuri',serif;font-weight:600;color:#1f1c19;letter-spacing:-.03em}
.t-luxe .lh .s{color:#6e665e}
.t-luxe .lh .acts .p{background:#1e5c55;color:#fff;border-radius:2px}.t-luxe .lh .acts .g{border-color:#cfc7bc;color:#2a2420;border-radius:2px}
.t-luxe .lh .cnt{color:#2a2420}.t-luxe .lh .cnt small{color:#9a9086}.t-luxe .lh .cnt .bar{background:#e6e0d7}.t-luxe .lh .next{color:#2a2420;border-color:#cfc7bc}
.t-luxe .ltit .en,.t-luxe .lm .en{font-size:14px;font-weight:600;letter-spacing:.02em;color:#1e5c55}
.t-luxe .ltit h2,.t-luxe .lm h2{letter-spacing:-.035em}
.t-luxe .bt{padding:150px 0}.t-luxe .bt .tile{border-radius:4px;box-shadow:none;border:1px solid #ebe6de}
.t-luxe .bt .tile:hover{transform:none;box-shadow:none;border-color:#c9c0b3}
.t-luxe .bt .tx h3{font-family:'MaruBuri',serif}.t-luxe .bt .tx small{color:#1e5c55}.t-luxe .bt .tx em{color:#1e5c55;border-color:#1e5c55}
.t-luxe .cb-gal figure img,.t-luxe .cb-gal img,.t-luxe .cb-treat img{border-radius:4px}.t-luxe .cb-gal figure img{aspect-ratio:3/2}
.t-luxe .cb-gal figcaption{font-size:14px;opacity:1;color:#6e665e;margin-top:12px}
.t-luxe .cb-treat a{border-radius:2px}
.t-luxe .cb-steps li{background:none;border-top:1px solid #2a2420;border-radius:0;padding:28px 6px 24px}
.t-luxe .cb-steps li:before{content:'0' counter(st);font-family:'MaruBuri',serif;font-size:30px;font-weight:300;letter-spacing:0;color:#1e5c55;margin-bottom:14px}
.t-luxe .cb-steps b{font-family:'MaruBuri',serif;font-weight:600}
.t-luxe .cb-faq summary{font-weight:600}.t-luxe .cb-faq summary:after{color:#1e5c55}
.t-luxe .lsg:before{display:none}.t-luxe .lsg .card{border-color:rgba(255,255,255,.12);border-radius:6px;background:rgba(255,255,255,.03)}.t-luxe .lsg .ba{border-radius:4px}
.t-luxe .lsg .card:hover{transform:none}
.t-luxe .lm .st b{font-family:'MaruBuri',serif;font-weight:400;color:#1f1c19}
.t-luxe .cb-cta a{background:#fff;color:#1f1c19;border-radius:2px}
.t-luxe .ft{background:#f3f0eb;color:#6e665e}.t-luxe .ft .fl b{color:#2a2420}.t-luxe .ft .lk,.t-luxe .ft .lk a{color:#2a2420}.t-luxe .ft a{color:#6e665e}
.t-luxe .lsg .no .en{letter-spacing:.02em;font-size:14px;color:#9cc7bf}
.t-luxe .hd .nav-tg,.t-luxe .hd .nav-tg *{color:#2a2420;border-color:#2a2420;opacity:1}.t-luxe .hd .nav-tg span,.t-luxe .hd .nav-tg i,.t-luxe .hd .nav-tg:before,.t-luxe .hd .nav-tg:after{background:#2a2420}
.t-luxe .ft .fl .bmk-wrap svg,.t-luxe .ft .fl .bmk-wrap{width:54px!important;height:54px!important}
` };
function toneCss(site, css){ const t = site && LUXE_TONES[site.luxeTone]; if (!t) return css; let o = css; (t.map || []).forEach(([a,b]) => { o = o.split(a).join(b); if (a.startsWith('#')) o = o.split(a.toUpperCase()).join(b); }); return o + (t.css || ''); }

/* 전후 비교 카드가 1개일 때: 넓은 배너형 (왼쪽 큰 비교 화면 + 오른쪽 설명) */
T_LUXE.css += '\n.lsg .grid:has(>.card:only-child){grid-template-columns:1fr}.lsg .card:only-child{display:grid;grid-template-columns:1.55fr 1fr;align-items:center;column-gap:44px;padding:22px}.lsg .card:only-child .ba{grid-row:1/5;aspect-ratio:16/10}.lsg .card:only-child .no{margin-top:0}@media(max-width:900px){.lsg .card:only-child{grid-template-columns:1fr}.lsg .card:only-child .ba{grid-row:auto}.lsg .card:only-child .no{margin-top:26px}}';

T_LUXE.css += '\n@media(max-width:900px){body.nav-open .hd{z-index:2000!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:#211b18!important}body.nav-open .hd nav{background:#f8f4ee!important;height:auto!important;bottom:0!important;max-height:none!important;flex-wrap:nowrap!important;overflow-y:auto;-webkit-overflow-scrolling:touch;z-index:2001;padding-bottom:90px}body.nav-open{overflow:hidden}body.nav-open .hd nav .mi>.mi-a,body.nav-open .hd nav>a{color:#2e2622!important;font-weight:700;font-size:16px}body.nav-open .hd nav .mi.on>.mi-a{color:#a8834f!important}body.nav-open .hd nav .mi>.mi-a:after{display:none}body.nav-open .hd nav .sub-in{border:0!important;border-radius:0!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}body.nav-open .hd nav .sub a{color:#5b4d43!important;opacity:1}body.nav-open .hd nav .sub a:before{display:none}body.nav-open .hd nav .mi+.mi{border-top:1px solid #e6dccd;padding-top:14px}}'
 + '@media(max-width:600px){.hd .logo img{height:auto!important;width:min(56vw,230px)}}';

T_LUXE.css += '\n@supports(height:100svh){.lh,.lv{height:100svh}@media(max-width:900px){.lv{height:82svh}.lh .stage{height:62svh}}}html{overflow-anchor:auto}';
T_LUXE.css += '\n@media(min-width:1101px){.bt .grid:has(> :nth-child(10):last-child){grid-template-columns:repeat(5,1fr);gap:20px;width:min(1360px,100% - 160px)}.bt .grid:has(> :nth-child(10):last-child) h3{font-size:19px}}';

// 모바일 챕터 고정: 손을 떼면 가까운 섹션 시작에 맞춰 멈춤(site.mSnap). 긴 섹션 안에서는 자유롭게 스크롤. 등장 효과는 위치 이동 없이 투명도만.
T_LUXE.css += '\n@media(max-width:900px){body.msnap{overflow-x:clip!important;overflow-y:visible!important}body.msnap .rv{transform:none!important;transition:opacity .6s!important}}';

// 비대면(전화) 진료 안내 배너 — 닥터나우 등 외부 예약 링크 + QR(PC)
BLOCKDEFS.luxe.blocks.ltele = { label:'비대면 진료 안내', desc:'전화·화상 진료 예약 안내 배너 (외부 예약 링크와 QR)',
  fields:[F.text('en','영문 소제목'), F.text('t1','제목 1줄'), F.text('t2','제목 2줄 (강조)'), F.area('d','설명',{rows:2}), F.area('pts','이용 대상·안내 (한 줄에 하나)',{rows:5}), F.text('btn','버튼 글자'), F.text('href','예약 링크 주소'), F.img('qr','QR 이미지'), F.text('qrc','QR 아래 글자'), F.text('note','작은 안내 문구')],
  defaults: () => ({ en:'Telemedicine', t1:'병원 오기 힘들 땐', t2:'전화로 진료받으세요', d:'', pts:'', btn:'전화 진료 예약하기', href:'#', qr:'', qrc:'QR로 예약하기', note:'' }),
  render:(R,d)=>{ const pts = String(d.pts || '').split('\n').filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('');
    const href = esc(d.href || '#');
    return `<section class="ltl"><div class="wrap"><div class="card rv"><div class="tx"><span class="en">${R.t('en')}</span><h2>${R.t('t1')}<br><b>${R.t('t2')}</b></h2><p class="d">${R.t('d')}</p>${pts ? `<ul>${pts}</ul>` : ''}<a class="btn" href="${href}" target="_blank" rel="noopener">${R.t('btn')}</a>${d.note ? `<p class="nt">${R.t('note')}</p>` : ''}</div>${d.qr ? `<a class="qr" href="${href}" target="_blank" rel="noopener">${R.i('qr','','비대면 진료 예약 QR')}<span>${R.t('qrc')}</span></a>` : ''}</div></div></section>`; } };
T_LUXE.css += '\n.ltl{padding:110px 0;background:var(--ivory)}.ltl .card{display:grid;grid-template-columns:1fr auto;gap:56px;align-items:center;background:#fff;border:1px solid rgba(201,168,118,.35);border-radius:30px;padding:56px 60px;box-shadow:0 24px 60px rgba(43,34,28,.08)}'
 + '.ltl .en{font-family:"Cormorant Garamond",serif;font-style:italic;font-size:20px;color:var(--gold)}.ltl h2{font-family:"Noto Serif KR",serif;font-weight:400;font-size:clamp(28px,2.8vw,42px);line-height:1.35;color:var(--navy);margin:8px 0 14px}.ltl h2 b{font-weight:700;color:var(--gold)}'
 + '.ltl .d{color:var(--muted);font-size:16px;line-height:1.8;margin:0 0 16px}.ltl ul{list-style:none;margin:0 0 26px;padding:0;display:grid;gap:8px}.ltl li{position:relative;padding-left:18px;font-size:15px;line-height:1.7;color:var(--ink)}.ltl li:before{content:"";position:absolute;left:2px;top:.75em;width:6px;height:6px;border-radius:50%;background:var(--gold)}'
 + '.ltl .btn{display:inline-block;background:var(--navy);color:#fff;border-radius:40px;padding:14px 30px;font-weight:600}.ltl .nt{margin:14px 0 0;font-size:13px;color:var(--muted)}'
 + '.ltl .qr{display:grid;justify-items:center;gap:10px;background:#faf7f2;border:1px solid rgba(201,168,118,.45);border-radius:22px;padding:20px 20px 14px}.ltl .qr img{width:190px;height:190px;display:block}.ltl .qr span{font-size:14px;font-weight:600;color:var(--navy)}'
 + '@media(max-width:900px){.ltl{padding:70px 0}.ltl .card{grid-template-columns:1fr;padding:34px 24px;gap:0}.ltl .qr{display:none}.ltl .btn{display:block;text-align:center}}';

const LX_TELE = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h3l1.6 4-2 1.3a11 11 0 0 0 5.1 5.1l1.3-2 4 1.6v3a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/><path d="M15 3.5a6 6 0 0 1 5.5 5.5M15 7a2.6 2.6 0 0 1 2 2"/></svg>';
T_LUXE.css += '\n.qbar a.q.tl .ic{color:#ffb27a}.mb4 .tl .ic{color:#ffb27a}@media(max-width:900px){.mb4.m5{grid-template-columns:repeat(5,1fr)}.mb4.m5 a{font-size:11px;letter-spacing:-.02em;white-space:nowrap}}';
T_LUXE.css += '\n.hd nav>a,.hd nav .mi-a{white-space:nowrap}@media(max-width:1560px) and (min-width:901px){.hd nav>a,.hd nav .mi-a{padding:0 14px;font-size:14.5px}.hd nav>a:after,.hd nav .mi>.mi-a:before{left:14px;right:14px}}@media(max-width:1320px) and (min-width:901px){.hd nav>a,.hd nav .mi-a{padding:0 10px;font-size:14px}.hd .rt .tel{display:none}}';
/* 모바일 전체메뉴를 열어도 하단 퀵배너가 보이도록 (메뉴보다 위층) */
T_LUXE.css += '\n@media(max-width:900px){body.nav-open .mb4{z-index:2100}body.nav-open .hd nav{padding-bottom:calc(96px + env(safe-area-inset-bottom))!important}}';
/* 메인 영상 덮개 '밝게': 영상은 밝게 두고 글자는 그림자로 읽히게 */
T_LUXE.css += '\n.lv.lt:after{background:linear-gradient(180deg,rgba(33,27,24,.28) 0%,rgba(33,27,24,0) 22%,rgba(33,27,24,0) 52%,rgba(33,27,24,.5) 100%)}.lv.lt .en,.lv.lt h1{text-shadow:0 2px 18px rgba(20,14,10,.55),0 1px 3px rgba(20,14,10,.5)}';
