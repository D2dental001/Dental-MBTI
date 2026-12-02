const { chromium } = require('playwright');const fs=require('fs'),path=require('path'),zlib=require('zlib');
(async()=>{const [,,page,wh,out,pinMode]=process.argv;const [w,h]=wh.split('x').map(Number);
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:w,height:h}});
const R='/home/claude/dental-mbti';
await ctx.route('**/*',async r=>{const u=new URL(r.request().url());
 if(u.hostname.endsWith('supabase.co')){const body=JSON.parse(r.request().postData()||'{}');
   if(pinMode&&body.p_pin!=='1234') return r.fulfill({contentType:'application/json',body:JSON.stringify({error:body.p_pin?'BAD_PIN':'PIN_REQUIRED'})});
   const f='/tmp/snap_'+(body.p_page||'__home')+'.html';const html=fs.readFileSync(fs.existsSync(f)?f:'/tmp/snap___home.html');
   return r.fulfill({contentType:'application/json',body:JSON.stringify({html:zlib.gzipSync(html).toString('base64'),expires:'2026-12-16T00:00:00Z',recipient:'e-스타치과 김소연 원장님'})});}
 if(u.hostname!=='pv.local')return r.abort();
 let p=u.pathname; if(p.startsWith('/v/'))p='/v.html'; if(p.startsWith('/a/'))p='/assets/hp-studio/'+p.slice(3);
 const fp=path.join(R,decodeURIComponent(p)); fs.existsSync(fp)?r.fulfill({path:fp}):r.fulfill({status:404,body:''});});
const q=await ctx.newPage();const errs=[];q.on('pageerror',e=>errs.push(e.message));
await q.goto('http://pv.local/v/'+'A'.repeat(32)+(page?'?&pg='+page:''));await q.waitForTimeout(2500);
if(pinMode){await q.screenshot({path:out.replace('.png','_pin.png')});await q.fill('input','1234');await q.click('button');await q.waitForTimeout(2500);}
const cm=await q.evaluate(()=>{const e=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});return document.body.dispatchEvent(e)});
const f=await q.evaluate(()=>{const fm=document.querySelector('form');if(!fm)return 'noform';const e=new Event('submit',{bubbles:true,cancelable:true});fm.dispatchEvent(e);return e.defaultPrevented});
await q.waitForTimeout(400);await q.screenshot({path:out});
console.log('contextmenu allowed:',cm,'form blocked:',f,'title:',await q.title(),'errs',errs);await b.close()})();
