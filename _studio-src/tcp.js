const { chromium } = require('playwright');const {setup}=require('./t2.js');const fs=require('fs'),zlib=require('zlib');
(async()=>{const b=await chromium.launch();const ctx=await setup(b);const p=await ctx.newPage();p.on('dialog',d=>d.accept());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://hp.local/hp-studio.html');await p.waitForSelector('.card .thumb');await p.waitForTimeout(800);await p.goto('http://hp.local/hp-studio.html');await p.waitForSelector('.card .thumb');await p.waitForTimeout(1500);
const id=await p.evaluate(()=>JSON.parse(localStorage.getItem('__mockdb')).find(x=>x.content.site._seed==='estar'&&x.theme==='luxe').id);
await p.click(`.acts [data-edit="${id}"]`);await p.waitForTimeout(1500);
await p.click('#btnCPrev');await p.waitForTimeout(500);await p.screenshot({path:'shots/cpm.png'});
const r=await p.evaluate(async()=>{const t='T'.repeat(32);const o=await cpBuild(t);return o});
const keys=Object.keys(r.pages);let tot=0,raw=0;const bad={};
for(const k of keys){const buf=Buffer.from(r.pages[k],'base64');tot+=buf.length;const h=zlib.gunzipSync(buf).toString();raw+=h.length;
 for(const w of ['data-img','star-dental.kr','ld+json','og:image','BLOCKDEFS','esFix','ES_TX','renderSite','migrateContent','T_LUXE','T_BAL','hp-view.html','hp-studio','supabase','sb_publishable','x-t','data-k=','__mockdb']) if(h.includes(w)) bad[w]=(bad[w]||0)+1;
 if(k==='laminate'||k===r.home) fs.writeFileSync('/tmp/snap_'+k+'.html',h);}
console.log('pages',keys.length,'home',r.home,'gz KB',Math.round(tot/1024),'raw KB',Math.round(raw/1024),'leaks',JSON.stringify(bad),'errs',errs);
await b.close()})();
