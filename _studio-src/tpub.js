const { chromium } = require('playwright');const {setup}=require('./t2.js');const fs=require('fs');
(async()=>{const b=await chromium.launch();const ctx=await setup(b);const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto('http://hp.local/hp-studio.html');await p.waitForSelector('.card .thumb');await p.waitForTimeout(1200);
const out=await p.evaluate(async(q)=>{const d=JSON.parse(localStorage.getItem('__mockdb'));const e=d.find(x=>x.title.startsWith(q))||d.find(x=>x.content.site._seed==='estar');
  const r=await pubBuild(e);return {key:pubKey(e),hosts:pubHosts(r.site),files:r.files.map(f=>({name:f.name,body:typeof f.body==='string'?f.body:btoa(String.fromCharCode(...f.body.slice(0,0)))+'#bin'+f.body.length}))}},process.argv[2]||'07');
const dir='pub/'+out.key;fs.rmSync('pub',{recursive:true,force:true});fs.mkdirSync(dir+'/images',{recursive:true});
for(const f of out.files){ fs.mkdirSync(require('path').dirname(dir+'/'+f.name),{recursive:true}); if(!f.body.includes('#bin')) fs.writeFileSync(dir+'/'+f.name,f.body); else fs.writeFileSync(dir+'/'+f.name,''); }
console.log(out.key,out.hosts,out.files.length,'files','errors',errs);await b.close()})();
