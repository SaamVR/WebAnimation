/**
 * Real homepage C01 playback with original inlined lossless WebP versus
 * experimental separate WebP, including forced 0 / 800 / 2500 ms image delay.
 * Does NOT change src, dist or integrate external asset.
 */
import {createServer} from 'node:http';
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join,extname,dirname} from 'node:path';
import {chromium,webkit} from 'playwright';
const project=resolve(import.meta.dirname,'..'),dist=resolve(project,'dist');
const json=await readFile(resolve(dist,'qa/v2/delivery-external.json'));
const webp=await readFile(resolve(dist,'assets/c01/delivery-truck-logo.webp'));
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
 try{const url=new URL(req.url,'http://127.0.0.1');
  let p=resolve(dist,'.'+decodeURIComponent(url.pathname));
  if(p!==dist&&!p.startsWith(dist+'/')){res.writeHead(403).end();return;}
  if((await stat(p)).isDirectory())p=join(p,'index.html');
  res.setHeader('Content-Type',mime[extname(p)]||'application/octet-stream');
  res.setHeader('Cache-Control','no-store');res.end(await readFile(p));
 }catch(e){res.writeHead(404).end(String(e));}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const site='http://127.0.0.1:'+server.address().port;
const cases=[
 {name:'original',external:false,delay:0},
 {name:'external-fast',external:true,delay:0},
 {name:'external-800ms',external:true,delay:800},
 {name:'external-2500ms',external:true,delay:2500}
];
const casesToRun=process.env.V2_DELIVERY_ONLY?cases.filter(c=>c.name===process.env.V2_DELIVERY_ONLY):cases;
const results=[];
try{
 for(const [engine,driver] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await driver.launch({headless:true});
  try{
   for(const test of casesToRun){
    const ctx=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'no-preference'});
    const page=await ctx.newPage();
    let imageRequested=0,imageFulfilled=0,interceptedJSON=0;const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    if(test.external){
     await page.route('**/assets/c01/icon-03-delivery-v2.json',route=>{
      interceptedJSON++;return route.fulfill({status:200,contentType:'application/json',body:json});
     });
     await page.route('**/assets/c01/delivery-truck-logo.webp',async route=>{
      imageRequested++;await new Promise(r=>setTimeout(r,test.delay));
      await route.fulfill({status:200,contentType:'image/webp',body:webp,headers:{'cache-control':'public, max-age=3600'}});imageFulfilled++;
     });
    }
    try{
     await page.goto(site+'/',{waitUntil:'domcontentloaded',timeout:40000});
     await page.locator('#benefits .c01-stage').waitFor({timeout:20000});
     await page.locator('#benefits .c01-stage').scrollIntoViewIfNeeded();
     await page.waitForTimeout(350);
     const early=await page.evaluate(()=>{
      const s=document.querySelector('#benefits .c01-stage');
      return {mode:s.dataset.c01Mode||null,ready:s.dataset.c01Ready||null,
       posters:[...s.querySelectorAll('.c01-poster')].map(e=>e.style.visibility)};
     });
     await page.waitForFunction(()=>{
      const s=document.querySelector('#benefits .c01-stage');
      return s?.dataset.c01Ready==='true'||s?.dataset.c01Mode==='static'&&s?.dataset.c01Loading===undefined;
     },null,{timeout:50000});
     const ready=await page.evaluate(()=>{
      const s=document.querySelector('#benefits .c01-stage');
      const canvas=s.querySelectorAll('.c01-lottie');
      return {mode:s.dataset.c01Mode,ready:s.dataset.c01Ready,loading:s.dataset.c01Loading,
       posterVisibility:[...s.querySelectorAll('.c01-poster')].map(e=>e.style.visibility),
       canvases:[...canvas].map(e=>({svg:e.querySelectorAll('svg').length,visible:e.style.visibility,paths:e.querySelectorAll('path').length,
        images:e.querySelectorAll('svg image').length})),
       imageHref:[...canvas[2].querySelectorAll('svg image')].map(e=>e.getAttribute('href')||e.getAttribute('xlink:href')||'').map(x=>x.slice(0,50))};
     });
     await page.waitForTimeout(500);
     const replay=await page.evaluate(()=>({mode:document.querySelector('#benefits .c01-stage')?.dataset.c01Mode,
      posterHidden:[...document.querySelectorAll('#benefits .c01-poster')].every(e=>e.style.visibility==='hidden')}));
     const pass=ready.ready==='true'&&ready.mode!=='static'&&ready.canvases.length===4&&ready.canvases.every(c=>c.svg===1&&c.visible==='visible')&&
      (test.external?imageRequested===1&&imageFulfilled===1&&interceptedJSON===1:true)&&
      (test.delay<700||early.ready!=='true')&&
      (early.ready==='true'||early.posters.every(v=>v!=='hidden'))&&replay.posterHidden&&!errors.length;
     const row={engine,...test,pass,early,ready,replay,imageRequested,imageFulfilled,interceptedJSON,errors};
     results.push(row);console.log(JSON.stringify({engine,name:test.name,pass,early:early.mode,ready:ready.mode,imageRequested,images:ready.canvases.map(c=>c.images),errors}));
    }catch(e){const debug=await page.evaluate(()=>{const s=document.querySelector('#benefits .c01-stage');return {exists:!!s,mode:s?.dataset.c01Mode,ready:s?.dataset.c01Ready,loading:s?.dataset.c01Loading,svg:s?.querySelectorAll('.c01-lottie svg').length,viewport:innerHeight,rect:s?.getBoundingClientRect().toJSON(),scrollY:scrollY}}).catch(()=>null);const row={engine,...test,pass:false,error:String(e),imageRequested,imageFulfilled,interceptedJSON,errors,debug};results.push(row);console.log('FAILED',JSON.stringify(row));}
    await ctx.close();
   }
  }finally{await browser.close();}
 }
}finally{server.close();}
const output=resolve(project,'docs/optimization/v2-delivery-delay-qa.json');
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify({evidence:'Real CHAPCHITRA homepage C01 mounted animation with browser route intercept, static poster must remain until all 4 actors ready',allPassed:results.every(r=>r.pass),results},null,2)+'\n');
if(!results.every(r=>r.pass))process.exitCode=1;
