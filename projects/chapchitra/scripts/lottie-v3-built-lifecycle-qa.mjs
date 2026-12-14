/**
 * CHAPCHITRA V3 real-website + worktable component lifecycle tests.
 * No density/geometry revalidation: 1,410 exact-pixel comparisons already
 * passed for these unchanged SHA-pinned source/derivative candidates in V2.
 * Test native lifecycle, actual 3-cycle play/replay, visibility, reduced
 * motion, runtime asset error fallback and DOM disposal, Chromium + WebKit.
 */
import {createServer} from 'node:http';
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join,extname} from 'node:path';
import {chromium,webkit} from 'playwright';
const root=resolve(import.meta.dirname,'..'),dist=resolve(root,'dist');
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
const harness='<html><head><style>body{margin:0}#stage{width:980px;height:560px;position:relative}.cc-worktable-worker{position:absolute}</style></head><body><div id="stage"></div></body></html>';
const server=createServer(async(req,res)=>{
 try{const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/__v3-worktable'){res.setHeader('Content-Type','text/html');res.end(harness);return}
  let p=resolve(dist,'.'+decodeURIComponent(url.pathname));
  if(p!==dist&&!p.startsWith(dist+'/')){res.writeHead(403).end();return;}
  if((await stat(p)).isDirectory())p=join(p,'index.html');
  res.setHeader('Content-Type',types[extname(p)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(await readFile(p));
 }catch(e){res.writeHead(404).end(String(e));}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port,results=[];
function record(caseName,engine,pass,detail){const x={caseName,engine,pass,...detail};results.push(x);console.log(JSON.stringify(x));}
const wait=(page,fn,ms=30000)=>page.waitForFunction(fn,null,{timeout:ms});
const targets=[[180,50,425,495],[420,80,690,500],[700,80,930,500]];
async function worktable(browser,engine,reduced=false,failAsset=false){
 const context=await browser.newContext({viewport:{width:1200,height:800},reducedMotion:reduced?'reduce':'no-preference'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  if(failAsset)await page.route('**/assets/worktable-workers/worker2-roller.json',r=>r.abort('failed'));
  await page.goto(origin+'/__v3-worktable');
  const created=await page.evaluate(async targets=>{
   const m=await import('/worktable-workers.mjs');
   window.__v3Workers=m.mountWorktableWorkers(document.querySelector('#stage'),targets);
   return m.WORKER_ANIMATIONS.map(s=>({id:s.id,frames:s.frames}));
  },targets);
  await wait(page,()=>document.querySelector('#stage').dataset.workersReady==='true'||document.querySelector('#stage').dataset.workersReady==='failed',50000);
  let state=await page.evaluate(()=>({ready:document.querySelector('#stage').dataset.workersReady,
   workerState:document.querySelector('[data-worker="worker-2"]')?.dataset.workerState,
   native:!!document.querySelector('[data-worker="worker-2"] svg'),
   count:document.querySelectorAll('[data-worker] svg').length}));
  if(failAsset){
   if(state.ready!=='failed')throw Error('Expected original error fallback state');
   record('worktable-error-contract',engine,true,{state,errors});
   return;
  }
  if(state.ready!=='true'||!state.native||state.workerState!=='rest')throw Error('Worktable worker2 source did not initialize '+JSON.stringify(state));
  if(reduced){
   await page.evaluate(()=>__v3Workers.playSequence());
   await page.waitForTimeout(350);
   const run=await page.evaluate(()=>({seq:document.querySelector('#stage').dataset.workerSequence||'0',
    state:document.querySelector('[data-worker="worker-2"]').dataset.workerState}));
   if(run.seq!=='0'||run.state!=='rest')throw Error('Reduced motion restarted worker2 '+JSON.stringify(run));
   record('worktable-reduced-motion',engine,true,{state,run});
  }else{
   const durations=[];
   for(let i=0;i<2;i++){
    const began=Date.now();
    await page.evaluate(()=>__v3Workers.playSequence());
    await wait(page,()=>document.querySelector('[data-worker="worker-2"]')?.dataset.workerState==='playing',12000);
    await wait(page,()=>document.querySelector('[data-worker="worker-2"]')?.dataset.workerState==='rest',18000);
    durations.push(Date.now()-began);
   }
   if(durations.some(t=>t<9000||t>16000))throw Error('Worktable 3-cycle duration drift '+durations.join(','));
   record('worktable-three-cycle-replay',engine,true,{state,durationsMs:durations,created});
  }
  await page.evaluate(()=>__v3Workers.destroy());
  await page.waitForTimeout(100);
  const after=await page.evaluate(()=>({players:document.querySelectorAll('#stage [data-worker]').length,
   registered:window.lottie?.getRegisteredAnimations()?.length??null}));
  if(after.players!==0||after.registered!==0)throw Error('Worktable disposal retained actors '+JSON.stringify(after));
  record('worktable-destroy',engine,true,{after});
 }finally{await context.close();}
}
async function about(browser,engine,reduced=false){
 const context=await browser.newContext({viewport:{width:1440,height:940},reducedMotion:reduced?'reduce':'no-preference'});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(origin+'/about/',{waitUntil:'domcontentloaded',timeout:45000});
  const player=page.locator('[data-about-art="art-05"] .ccab-worker');
  await player.waitFor({timeout:20000});
  await player.scrollIntoViewIfNeeded();
  await wait(page,()=>['rest','playing','paused'].includes(document.querySelector('[data-worker="art-05"]')?.dataset.workerState),45000);
  const initial=await page.evaluate(()=>({
   state:document.querySelector('[data-worker="art-05"]')?.dataset.workerState,
   native:!!document.querySelector('[data-worker="art-05"] svg'),
   cycles:Number(document.querySelector('[data-worker="art-05"]')?.dataset.workerCycles||0)}));
  if(!initial.native)throw Error('About Worker2 native renderer missing');
  if(reduced){
   await page.waitForTimeout(350);
   const now=await page.evaluate(()=>document.querySelector('[data-worker="art-05"]')?.dataset.workerState);
   if(now!=='rest')throw Error('About Worker2 autoplayed in reduced-motion '+now);
   record('about-reduced-motion',engine,true,{initial,now});
  }else{
   await wait(page,()=>Number(document.querySelector('[data-worker="art-05"]')?.dataset.workerCycles)>=3,30000);
   const done=await page.evaluate(()=>({cycles:Number(document.querySelector('[data-worker="art-05"]').dataset.workerCycles),
    state:document.querySelector('[data-worker="art-05"]').dataset.workerState}));
   if(done.state!=='rest'||done.cycles!==3)throw Error('About 3-cycle finale drift '+JSON.stringify(done));
   record('about-three-cycle-rest',engine,true,{initial,done});
  }
  if(errors.length)throw Error('About errors '+errors.join(';'));
 }finally{await context.close();}
}
async function unpacking(browser,engine,reduced=false){
 const context=await browser.newContext({viewport:{width:1100,height:850},reducedMotion:reduced?'reduce':'no-preference'});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:45000});
  const slot=page.locator('#values [data-about-art="value-04"]');await slot.waitFor({timeout:20000});
  await slot.scrollIntoViewIfNeeded();
  if(reduced){
   await wait(page,()=>document.querySelector('#values [data-about-art="value-04"]')?.dataset.valueMotion==='reduced',20000);
   await page.waitForFunction(()=>{
    const e=document.querySelector('#values [data-about-art="value-04"] .ccab-value-final');
    return !!e&&e.complete&&e.naturalWidth>0;
   },null,{timeout:20000});
   const r=await slot.evaluate(e=>({state:e.dataset.valueMotion,cycles:e.dataset.valueCycles,
    fallbackLoaded:e.querySelector('.ccab-value-final').naturalWidth>0,
    native:!!e.querySelector('.ccab-value-lottie svg')}));
   if(!r.fallbackLoaded||r.state!=='reduced'||Number(r.cycles)!==0)throw Error('Unpacking reduced motion fallback failure '+JSON.stringify(r));
   record('unpacking-reduced-motion',engine,true,{result:r});
  }else{
   await wait(page,()=>Number(document.querySelector('#values [data-about-art="value-04"]')?.dataset.valueCycles)>=2,30000);
   const result=await slot.evaluate(e=>({state:e.dataset.valueMotion,cycles:Number(e.dataset.valueCycles),
    native:!!e.querySelector('.ccab-value-lottie svg'),fallback:!!e.querySelector('.ccab-value-final')}));
   if(!result.native||!result.fallback)throw Error('Unpacking original SVG/fallback absent');
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   await wait(page,()=>document.querySelector('#values [data-about-art="value-04"]')?.dataset.valueMotion==='paused',12000);
   const paused=await slot.evaluate(e=>e.dataset.valueCycles);
   await page.waitForTimeout(400);
   const pausedAgain=await slot.evaluate(e=>e.dataset.valueCycles);
   if(pausedAgain!==paused)throw Error('Unpacking keeps animating offscreen');
   record('unpacking-two-cycle-offscreen',engine,true,{result,pausedCycles:paused});
  }
  if(errors.length)throw Error('Unpacking page errors '+errors.join(';'));
 }finally{await context.close();}
}
async function storiesFallback(browser,engine,blockWebP=false){
 const context=await browser.newContext({viewport:{width:1120,height:850},reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  if(blockWebP)await page.route('**/assets/about/section4/stories-final.webp',r=>r.abort('failed'));
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  const slot=page.locator('#values [data-about-art="value-01"]');
  await slot.scrollIntoViewIfNeeded();
  await page.waitForFunction((blocked)=>{
   const e=document.querySelector('#values [data-about-art="value-01"] .ccab-value-final');
   return !!e&&e.complete&&e.naturalWidth>0&&
    e.currentSrc.endsWith(blocked?'stories-final.png':'stories-final.webp');
  },blockWebP,{timeout:20000});
  const result=await slot.evaluate(el=>({state:el.dataset.valueMotion,
   src:el.querySelector('.ccab-value-final').currentSrc,
   width:el.querySelector('.ccab-value-final').naturalWidth,
   cycles:el.dataset.valueCycles}));
  if(result.state!=='reduced'||result.width!==512||Number(result.cycles)!==0)
   throw Error('Stories reduced motion or PNG fallback failure '+JSON.stringify(result));
  record(blockWebP?'stories-webp-error-png-fallback':'stories-webp-reduced-motion',engine,true,{result,errors});
 }finally{await context.close();}
}
let fatal=null;
try{
 for(const [engine,driver] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await driver.launch({headless:true});
  try{
   await worktable(browser,engine);
   await worktable(browser,engine,true);
   await worktable(browser,engine,false,true);
   await about(browser,engine);
   await about(browser,engine,true);
   await unpacking(browser,engine);
   await unpacking(browser,engine,true);
   await storiesFallback(browser,engine);
   await storiesFallback(browser,engine,true);
  }finally{await browser.close();}
 }
}catch(e){fatal=String(e.stack||e);console.error('V3 Lifecycle fail:',fatal)}
finally{server.close();}
const passed=!fatal&&results.length===22&&results.every(r=>r.pass);
const report={passed,fatal,comparisons:results.length,source:'Actual source-preserving V3 built website and Worktable Worker2 component, native Chromium/WebKit',results};
const file=resolve(root,'docs/optimization/v3-built-lifecycle-qa.json');
await mkdir(resolve(root,'docs/optimization'),{recursive:true});await writeFile(file,JSON.stringify(report,null,2)+'\n');
if(!passed)process.exitCode=1;
