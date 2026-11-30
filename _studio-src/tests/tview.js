// usage: node tview.js <pageSlug|home> <w>x<h> <out.png> [menu] [full] [scrollSel]
const { chromium } = require('playwright');const {setup}=require('./t2.js');
(async()=>{const [,,slug,wh,out,...fl]=process.argv;const [w,h]=wh.split('x').map(Number);
const b=await chromium.launch();const ctx=await setup(b);const p=await ctx.newPage({viewport:{width:1400,height:900}});p.on('dialog',d=>d.accept());
const errs=[];
await p.goto('http://hp.local/hp-studio.html');await p.waitForSelector('.card .thumb');await p.waitForTimeout(800);
const html=await p.evaluate((slug)=>{const d=JSON.parse(localStorage.getItem('__mockdb'));const e=d.find(x=>x.content.site._seed==='estar'&&x.theme==='luxe');
 const c=migrateContent(e.theme,JSON.parse(JSON.stringify(e.content)));const pg=slug==='home'?c.pages[0]:c.pages.find(x=>x.slug===slug);
 return renderSite(c,e.theme,'view',{},{page:pg.id});},slug);
const q=await ctx.newPage();await q.setViewportSize({width:w,height:h});q.on('pageerror',e=>errs.push(e.message));
await q.route('http://hp.local/__v',r=>r.fulfill({body:html,contentType:'text/html'}));
await q.goto('http://hp.local/__v');await q.addStyleTag({content:'.rv{opacity:1!important;transform:none!important;transition:none!important}'});await q.waitForTimeout(1500);
const sel=fl.find(f=>f.startsWith('sel='));if(sel){await q.evaluate(s=>{const e=document.querySelector(s);if(e)window.scrollTo(0,e.getBoundingClientRect().top+scrollY-80)},sel.slice(4));await q.waitForTimeout(1200);}
if(fl.includes('menu')){await q.evaluate(()=>{const t=document.querySelector('.hd .burger,.hd .mb,.hd button[aria-label*="메뉴"],.hd .menu-btn,.nav-tg');if(t)t.click();else document.body.classList.add('nav-open')});await q.waitForTimeout(700);}
await q.screenshot({path:out,fullPage:fl.includes('full')});
console.log('errors',errs);await b.close()})();
