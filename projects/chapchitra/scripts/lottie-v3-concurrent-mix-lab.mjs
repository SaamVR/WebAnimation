/**
 * V3 controlled mobile simultaneous-playback regression replication.
 * Three approved animations together; exact original JSON vs V2 lossless
 * derivatives. Fresh browser context per A/B, repeated 8 pairs, forced V8
 * garbage collection before each heap snapshot and after destroy.
 * Real Brotli HTTP, same renderer, same CPU throttling, same rAF duration.
 */
import {createServer} from 'node:http';
import {readFile,writeFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {brotliCompressSync,gunzipSync,constants} from 'node:zlib';
import {chromium} from 'playwright';
const root=resolve(import.meta.dirname,'..'),sources={},
 files=['about/worker4-people.json','c05/icon01-final.json','about/section5/art7-worker5.json'];
sources[files[0]]=await readFile(resolve(root,'src/assets',files[0]));
const baseC05=resolve(root,'src/assets/c05/encoded');
const c05Manifest=JSON.parse(await readFile(resolve(baseC05,'manifest.json'),'utf8'));
const shards=c05Manifest.assets.find(a=>a.filename==='icon01-final.json').parts;
sources[files[1]]=gunzipSync(Buffer.from((await Promise.all(shards.map(p=>readFile(resolve(baseC05,p),'utf8')))).join(''),'base64'));
const v21=resolve(root,'artwork-source/art7-v21'),partFiles=(await readdir(v21)).filter(x=>/^\d\d\.b64$/.test(x)).sort();
sources[files[2]]=Buffer.from((await Promise.all(partFiles.map(n=>readFile(resolve(v21,n),'utf8')))).join('').replace(/\s/g,''),'base64');
const br=b=>brotliCompressSync(b,{params:{[constants.BROTLI_PARAM_QUALITY]:6}});
const bodies={};for(const file of files)for(const mode of ['original','v2'])
 bodies[mode+'/'+file]=br(mode==='original'?sources[file]:await readFile(resolve(root,'dist/assets',file)));
const runtime=await readFile(resolve(root,'dist/motion/c01/vendor/lottie.min.js'));
const html='<html><style>body{margin:0;display:flex;gap:12px}.slot{width:310px;height:310px}</style><div class="slot" id="one"></div><div class="slot" id="two"></div><div class="slot" id="three"></div><script src="/runtime.js"></script></html>';
const server=createServer((req,res)=>{
 const p=new URL(req.url,'http://local').pathname;
 if(p==='/'){res.setHeader('Content-Type','text/html');res.end(html);return;}
 if(p==='/runtime.js'){res.setHeader('Content-Type','application/javascript');res.end(runtime);return;}
 if(p.startsWith('/a/')){const body=bodies[decodeURIComponent(p.slice(3))];if(!body){res.writeHead(404).end();return;}
  res.setHeader('Content-Type','application/json');res.setHeader('Content-Encoding','br');res.setHeader('Content-Length',String(body.length));res.setHeader('Cache-Control','no-store');res.end(body);return;}
 res.writeHead(404).end();
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base='http://127.0.0.1:'+server.address().port,results=[];
try{
 const browser=await chromium.launch({headless:true,args:['--js-flags=--expose-gc','--enable-precise-memory-info']});
 try{
  for(let cycle=0;cycle<4;cycle++)for(const mode of cycle%2?['v2','art7','book','w4','original']:['original','w4','book','art7','v2']){
   const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2}),page=await context.newPage();
   const cdp=await context.newCDPSession(page);await cdp.send('Performance.enable');
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   try{
    await page.goto(base+'/',{waitUntil:'load'});
    const sample=async name=>{
     await cdp.send('HeapProfiler.collectGarbage');await cdp.send('HeapProfiler.collectGarbage');
     const m=await cdp.send('Performance.getMetrics');
     const v=await page.evaluate(()=>({registered:lottie.getRegisteredAnimations().length,
      nodes:document.querySelectorAll('.slot *').length,
      nativeReportedHeap:performance.memory?.usedJSHeapSize??null}));
     return {name,heapUsedBytes:m.metrics.find(x=>x.name==='JSHeapUsedSize')?.value??null,
      ...v,scriptDuration:m.metrics.find(x=>x.name==='ScriptDuration')?.value??null,
      taskDuration:m.metrics.find(x=>x.name==='TaskDuration')?.value??null};
    };
    const stages=[await sample('empty')];
    const t=await page.evaluate(async ({mode,files})=>{
     const start=performance.now();
     window.__v3TripleData=await Promise.all(files.map(async f=>{
      const chosen=mode==='v2'||(mode==='w4'&&f===files[0])||(mode==='book'&&f===files[1])||(mode==='art7'&&f===files[2])?'v2':'original';
      const r=await fetch('/a/'+chosen+'/'+f,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return r.json();
     }));
     return {fetchAndParseMs:performance.now()-start};
    },{mode,files});
    stages.push(await sample('parsed'));
    const init=await page.evaluate(async ()=>{
     const names=['one','two','three'],start=performance.now();
     window.__v3TripleActors=await Promise.all(window.__v3TripleData.map((data,i)=>new Promise((done,fail)=>{
      const actor=lottie.loadAnimation({container:document.getElementById(names[i]),renderer:'svg',autoplay:false,loop:false,animationData:data,rendererSettings:{progressiveLoad:false}});
      const timeout=setTimeout(()=>fail(Error('init timeout '+i)),40000);
      const yes=()=>{clearTimeout(timeout);done(actor)};
      actor.addEventListener('DOMLoaded',yes,{once:true});actor.addEventListener('data_failed',()=>fail(Error('failed '+i)),{once:true});
      if(actor.isLoaded)yes();
     })));
     window.__v3TripleData=null;
     return {initMs:performance.now()-start,registered:lottie.getRegisteredAnimations().length};
    });
    stages.push(await sample('initialized-GC'));
    const render=await page.evaluate(async ()=>{
     const actors=window.__v3TripleActors;
     const start=performance.now();
     for(let i=0;i<32;i++)actors.forEach(a=>a.goToAndStop((i/31)*(a.totalFrames-1),true));
     return {frameWorkMs:performance.now()-start};
    });
    const play=await page.evaluate(async()=>{
     const actors=window.__v3TripleActors,stamps=[],longTasks=[];
     let observer;try{observer=new PerformanceObserver(list=>{for(const e of list.getEntries())longTasks.push(e.duration)});
      observer.observe({type:'longtask',buffered:false});}catch{}
     const start=performance.now();actors.forEach(a=>a.goToAndPlay(0,true));
     await new Promise(done=>{function tick(t){stamps.push(t);if(t-start>=2000)done();else requestAnimationFrame(tick)}requestAnimationFrame(tick)});
     actors.forEach(a=>a.pause());observer?.disconnect();
     const gaps=stamps.slice(1).map((t,i)=>t-stamps[i]);
     return {durationMs:performance.now()-start,frames:stamps.length,dropped32:gaps.filter(x=>x>32).length,
      longTaskMs:longTasks.reduce((a,b)=>a+b,0),longTasks:longTasks.length};
    });
    stages.push(await sample('played-GC'));
    const destroyed=await page.evaluate(()=>{
     window.__v3TripleActors.forEach(a=>a.destroy());
     window.__v3TripleActors=null;window.__v3TripleData=null;
     document.querySelectorAll('.slot').forEach(n=>n.replaceChildren());
     return lottie.getRegisteredAnimations().length;
    });
    stages.push(await sample('destroyed-GC'));
    const row={cycle,mode,...t,...init,...render,...play,destroyedRegistered:destroyed,stages,errors};
    results.push(row);
    console.log(JSON.stringify({mode,cycle,initMs:+init.initMs.toFixed(1),frameWorkMs:+render.frameWorkMs.toFixed(1),frames:play.frames,dropped32:play.dropped32,
     heap:stages.map(x=>[x.name,x.heapUsedBytes]),afterRegistered:destroyed,errors}));
   }catch(e){results.push({cycle,mode,error:String(e.stack||e),errors});console.error('FAIL',cycle,mode,e)}
   finally{await context.close();}
  }
 }finally{await browser.close();}
}finally{server.close();}
const output=resolve(root,'docs/optimization/v3-concurrent-mix-investigation.json');
await writeFile(output,JSON.stringify({method:'4 randomized-order cycles across baseline, Worker4-only V2, Book-only V2, Art7-only V2 and all-V2; 4x-throttled mobile Chromium, 3 simultaneous native SVG actors, 2s rAF, two forced V8 GCs per memory snapshot, same asset source and renderer, independent browser contexts',results},null,2)+'\n');
if(results.length!==20||results.some(x=>x.error))process.exitCode=1;
