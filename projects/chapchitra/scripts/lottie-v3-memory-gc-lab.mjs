/**
 * CHAPCHITRA V3: controlled original vs V2 heap and CPU diagnosis.
 * 8 alternating pairs; fresh context per candidate; forced V8 GC at same
 * lifecycle stages; identical site Lottie Web SVG renderer and assets.
 * Baseline original JSON is reconstructed from immutable approved masters.
 * V3 file transformations excluded from this benchmark.
 */
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {brotliCompressSync,gunzipSync,constants} from 'node:zlib';
import {chromium} from 'playwright';

const app=resolve(import.meta.dirname,'..'),out=resolve(app,'docs/optimization');
const origins={};
origins['about/worker4-people.json']=await readFile(resolve(app,'src/assets/about/worker4-people.json'));
const c05=resolve(app,'src/assets/c05/encoded');
const manifest=JSON.parse(await readFile(resolve(c05,'manifest.json'),'utf8'));
const book=manifest.assets.find(x=>x.filename==='icon01-final.json');
origins['c05/icon01-final.json']=gunzipSync(Buffer.from((await Promise.all(book.parts.map(n=>readFile(resolve(c05,n),'utf8')))).join(''),'base64'));
const sourceV21=resolve(app,'artwork-source/art7-v21');
const shards=(await readdir(sourceV21)).filter(x=>/^\d\d\.b64$/.test(x)).sort();
origins['about/section5/art7-worker5.json']=Buffer.from((await Promise.all(shards.map(n=>readFile(resolve(sourceV21,n),'utf8')))).join('').replace(/\s/g,''),'base64');
const assets=['about/worker4-people.json','c05/icon01-final.json','about/section5/art7-worker5.json'];
const responses={};
for(const asset of assets)for(const mode of ['original','candidate']){
 const raw=mode==='original'?origins[asset]:await readFile(resolve(app,'dist/assets',asset));
 responses[mode+'/'+asset]=brotliCompressSync(raw,{params:{[constants.BROTLI_PARAM_QUALITY]:6}});
}
const runtime=await readFile(resolve(app,'dist/motion/c01/vendor/lottie.min.js'));
const html='<html><style>body{margin:0}#stage{width:360px;height:360px}</style><div id="stage"></div><script src="/lottie.min.js"></script></html>';
const server=createServer((req,res)=>{
 const p=new URL(req.url,'http://local').pathname;
 if(p==='/'){res.setHeader('Content-Type','text/html');res.end(html);return;}
 if(p==='/lottie.min.js'){res.setHeader('Content-Type','application/javascript');res.end(runtime);return;}
 if(p.startsWith('/a/')){
  const key=decodeURIComponent(p.slice(3)),body=responses[key];if(!body){res.writeHead(404).end();return;}
  res.setHeader('Content-Type','application/json');res.setHeader('Content-Encoding','br');
  res.setHeader('Content-Length',String(body.length));res.setHeader('Cache-Control','no-store');res.end(body);return;
 }
 res.writeHead(404).end();
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;
const rows=[],profiles=[
 {name:'chromium-mobile-4x',rate:4,viewport:{width:390,height:844},reps:8},
 {name:'chromium-desktop',rate:1,viewport:{width:1440,height:900},reps:5}
];
const numeric=(metrics,name)=>metrics.metrics.find(m=>m.name===name)?.value??null;
try{
 for(const profile of profiles){
  const browser=await chromium.launch({headless:true,args:['--js-flags=--expose-gc','--enable-precise-memory-info']});
  try{
   for(const asset of assets){
    for(let cycle=0;cycle<profile.reps;cycle++){
     const modes=cycle%2===0?['original','candidate']:['candidate','original'];
     for(const mode of modes){
      const context=await browser.newContext({viewport:profile.viewport,deviceScaleFactor:profile.rate===4?2:1});
      const page=await context.newPage();
      const cdp=await context.newCDPSession(page);
      await cdp.send('Performance.enable');
      if(profile.rate>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:profile.rate});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      let phase='opening';
      try{
       await page.goto(url+'/',{waitUntil:'load'});
       const stage=async name=>{
        await cdp.send('HeapProfiler.collectGarbage');
        await cdp.send('HeapProfiler.collectGarbage');
        const m=await cdp.send('Performance.getMetrics');
        const n=await cdp.send('Memory.getDOMCounters');
        const registration=await page.evaluate(()=>({registered:window.lottie?.getRegisteredAnimations?.().length??null,
          nativeHeap:performance.memory?.usedJSHeapSize??null,
          paths:document.querySelectorAll('#stage path').length,
          nodes:document.querySelectorAll('#stage *').length}));
        return {name,heapUsedBytes:numeric(m,'JSHeapUsedSize'),
         heapTotalBytes:numeric(m,'JSHeapTotalSize'),scriptDuration:numeric(m,'ScriptDuration'),
         taskDuration:numeric(m,'TaskDuration'),layoutDuration:numeric(m,'LayoutDuration'),
         cdpNodes:n.nodes,cdpDocuments:n.documents,...registration};
       };
       const samples=[await stage('empty')];
       phase='parse';
       const parsed=await page.evaluate(async path=>{
        const r=await fetch(path,{cache:'no-store'});if(!r.ok)throw Error('asset HTTP '+r.status);
        const text=await r.text();const t=performance.now();window.__v3Data=JSON.parse(text);
        return {parseMs:performance.now()-t,textBytes:text.length,fps:window.__v3Data.fr,duration:(window.__v3Data.op-window.__v3Data.ip)/window.__v3Data.fr};
       },'/a/'+mode+'/'+asset);
       samples.push(await stage('parsed-and-retained'));
       phase='initialize';
       const init=await page.evaluate(async()=>{
        const t=performance.now();const data=window.__v3Data;
        const actor=lottie.loadAnimation({container:document.querySelector('#stage'),renderer:'svg',
         autoplay:false,loop:false,animationData:data,rendererSettings:{progressiveLoad:false}});
        await new Promise((done,fail)=>{
         const timer=setTimeout(()=>fail(Error('SVG init timeout')),30000);
         const yes=()=>{clearTimeout(timer);done()};actor.addEventListener('DOMLoaded',yes,{once:true});
         actor.addEventListener('data_failed',()=>fail(Error('SVG data failed')),{once:true});
         if(actor.isLoaded)yes();
        });
        window.__v3Actor=actor;
        window.__v3Data=null;return {initMs:performance.now()-t};
       });
       samples.push(await stage('initialized-GC'));
       phase='frames';
       const render=await page.evaluate(async()=>{
        const actor=window.__v3Actor,frameCount=actor.totalFrames;
        let durations=[];for(let i=0;i<60;i++){
         const t=performance.now();actor.goToAndStop((i/59)*(frameCount-1),true);
         durations.push(performance.now()-t);
        }
        const renderTotal=durations.reduce((a,b)=>a+b,0);
        durations.sort((a,b)=>a-b);
        return {frame60WorkMs:renderTotal,frameWorkMedianMs:durations[30],frameWorkP95Ms:durations[57]};
       });
       samples.push(await stage('after-60-frames-GC'));
       phase='playback';
       const playback=await page.evaluate(async()=>{
        const actor=window.__v3Actor;
        const start=performance.now();const times=[],taskEntries=[];
        let observer;
        try{observer=new PerformanceObserver(l=>{for(const e of l.getEntries())taskEntries.push(e.duration)});
         observer.observe({type:'longtask',buffered:false});}catch{}
        actor.goToAndPlay(0,true);
        await new Promise(done=>{const tick=t=>{times.push(t);if(t-start>=1250)done();else requestAnimationFrame(tick)};requestAnimationFrame(tick)});
        actor.pause();observer?.disconnect();
        const gaps=times.slice(1).map((t,i)=>t-times[i]);
        return {elapsedMs:performance.now()-start,frames:times.length,over32ms:gaps.filter(x=>x>32).length,
          frameIntervalMean:gaps.reduce((a,b)=>a+b,0)/Math.max(1,gaps.length),
          taskCount:taskEntries.length,longTaskTotalMs:taskEntries.reduce((a,b)=>a+b,0)};
       });
       samples.push(await stage('after-playback-GC'));
       phase='destroy';
       const cleanup=await page.evaluate(()=>{
        window.__v3Actor.destroy();window.__v3Actor=null;window.__v3Data=null;
        document.querySelector('#stage').replaceChildren();
        return {registered:lottie.getRegisteredAnimations().length};
       });
       samples.push(await stage('destroyed-GC'));
       const row={profile:profile.name,asset,mode,cycle,parsed,init,render,playback,cleanup,samples,errors};
       rows.push(row);
       console.log(JSON.stringify({profile:profile.name,asset,mode,cycle,
        heap: samples.map(x=>[x.name,x.heapUsedBytes]),registered:cleanup.registered,
        parse:+parsed.parseMs.toFixed(1),init:+init.initMs.toFixed(1),
        frame60:+render.frame60WorkMs.toFixed(1),dropped:playback.over32ms,errors}));
      }catch(err){rows.push({profile:profile.name,asset,mode,cycle,failedAt:phase,error:String(err),errors});
       console.log('FAIL',JSON.stringify({profile:profile.name,asset,mode,cycle,phase,error:String(err)}));}
      finally{await context.close();}
     }
    }
   }
  }finally{await browser.close();}
 }
}finally{server.close();}
const report={description:'V3 controlled heap lifecycle investigation, 8 A/B pairs mobile and 5 A/B pairs desktop, original sources vs V2 immutable candidate assets, 4x CPU mobile, two forced V8 GCs before each CDP Performance/DOM snapshot, same single animation per fresh isolated browser context, frame-work and 1.25s native playback measured',rows};
await mkdir(out,{recursive:true});await writeFile(resolve(out,'v3-memory-gc-investigation.json'),JSON.stringify(report,null,2)+'\n');
if(rows.some(x=>x.error))process.exitCode=1;
