/**
 * CHAPCHITRA V3: repeatable HTTP Brotli/JSON parse/Lottie SVG initialization/
 * frame-work performance comparison for Worker2 About/Edit and Unpacking.
 * Fresh isolated browser contexts, alternating A/B order; chromium desktop
 * and throttled mobile + WebKit desktop. Raw samples and medians saved.
 */
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {brotliCompressSync,constants} from 'node:zlib';
import {chromium,webkit} from 'playwright';
const root=resolve(import.meta.dirname,'..'),allFiles=[
 'worktable-workers/worker2-roller.json','about/worker2-about.json','about/section4/unpacking.json'];
const files=allFiles.filter(x=>!process.env.V3_PERF_ASSETS||process.env.V3_PERF_ASSETS.split(',').includes(x));
const cache={};const br=b=>brotliCompressSync(b,{params:{[constants.BROTLI_PARAM_QUALITY]:6}});
for(const f of files)for(const mode of ['baseline','v3']){
 cache[mode+'/'+f]=br(await readFile(resolve(root,mode==='baseline'?'src/assets':'dist/assets',f)));
}
const runtime=await readFile(resolve(root,'dist/motion/c01/vendor/lottie.min.js'));
const server=createServer((req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname;
 if(p==='/'){res.setHeader('Content-Type','text/html');res.end('<html><div id="animation" style="width:340px;height:340px"></div><script src="/runtime.js"></script></html>');return;}
 if(p==='/runtime.js'){res.setHeader('Content-Type','application/javascript');res.end(runtime);return;}
 if(p.startsWith('/a/')){
  const key=decodeURIComponent(p.slice(3)),body=cache[key];if(!body){res.writeHead(404).end();return;}
  res.setHeader('Content-Type','application/json');res.setHeader('Content-Encoding','br');
  res.setHeader('Content-Length',String(body.length));res.setHeader('Cache-Control','no-store');res.end(body);return;
 }
 res.writeHead(404).end();
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const profiles=[
 {name:'chromium-mobile-4x',browser:chromium,rate:4,reps:6,viewport:{width:390,height:844}},
 {name:'chromium-desktop',browser:chromium,rate:1,reps:5,viewport:{width:1440,height:900}},
 {name:'webkit-desktop',browser:webkit,rate:1,reps:4,viewport:{width:1440,height:900}}
];
const selectedProfiles=profiles.filter(x=>!process.env.V3_PERF_PROFILE||x.name===process.env.V3_PERF_PROFILE).map(x=>({...x,reps:process.env.V3_PERF_REPS?Number(process.env.V3_PERF_REPS):x.reps}));
const rows=[],mid=a=>{const s=a.slice().sort((a,b)=>a-b);return s[Math.floor(s.length/2)]};
try{
 for(const profile of selectedProfiles){
  const browser=await profile.browser.launch({headless:true});
  try{for(const file of files)for(let cycle=0;cycle<profile.reps;cycle++){
   for(const mode of cycle%2?['v3','baseline']:['baseline','v3']){
    const context=await browser.newContext({viewport:profile.viewport,deviceScaleFactor:profile.rate>1?2:1});
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    try{
     let cdp;if(profile.browser===chromium){
      cdp=await context.newCDPSession(page);await cdp.send('Performance.enable');
      if(profile.rate>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:profile.rate});
     }
     await page.goto(base+'/',{waitUntil:'load'});
     const r=await page.evaluate(async target=>{
      const res=await fetch(target,{cache:'no-store'});if(!res.ok)throw Error('asset fetch '+res.status);
      const txt=await res.text();const start=performance.now();const data=JSON.parse(txt);const parseMs=performance.now()-start;
      const actorStart=performance.now();
      const el=document.querySelector('#animation');
      const actor=lottie.loadAnimation({container:el,renderer:'svg',autoplay:false,loop:false,animationData:data,rendererSettings:{progressiveLoad:false}});
      await new Promise((resolve,reject)=>{
       const timeout=setTimeout(()=>reject(Error('DOMLoaded timeout')),30000);
       const yes=()=>{clearTimeout(timeout);resolve()};
       actor.addEventListener('DOMLoaded',yes,{once:true});
       actor.addEventListener('data_failed',()=>reject(Error('SVG error')),{once:true});
       if(actor.isLoaded)yes();
      });
      const initializeMs=performance.now()-actorStart;
      const durations=[];
      for(let i=0;i<45;i++){
       const t=performance.now();
       actor.goToAndStop((i/44)*(actor.totalFrames-1),true);
       durations.push(performance.now()-t);
      }
      const frameWorkTotalMs=durations.reduce((a,b)=>a+b,0);
      durations.sort((a,b)=>a-b);
      const transfer=performance.getEntriesByName(new URL(target,location.href).href).at(-1);
      const row={parseMs,initializeMs,frameWorkTotalMs,frameWorkMedianMs:durations[22],frameWorkP95Ms:durations[42],
       encodedBodyBytes:transfer?.encodedBodySize??null,svgNodes:el.querySelectorAll('*').length,
       fps:data.fr,durationSeconds:(data.op-data.ip)/data.fr};
      actor.destroy();return row;
     },'/a/'+mode+'/'+file);
     if(cdp){
      await cdp.send('HeapProfiler.collectGarbage');
      const metrics=await cdp.send('Performance.getMetrics');
      r.heapAfterDestroyBytes=metrics.metrics.find(m=>m.name==='JSHeapUsedSize')?.value??null;
     }
     const row={profile:profile.name,file,cycle,mode,errors,...r};
     rows.push(row);
     console.log(JSON.stringify({profile:profile.name,file,mode,cycle,
      parseMs:+r.parseMs.toFixed(1),initMs:+r.initializeMs.toFixed(1),
      frame45Ms:+r.frameWorkTotalMs.toFixed(1),bytes:r.encodedBodyBytes,errors}));
    }catch(e){rows.push({profile:profile.name,file,cycle,mode,error:String(e),errors});
     console.log('FAIL',JSON.stringify({profile:profile.name,file,mode,cycle,error:String(e)}));}
    finally{await context.close();}
   }
  }}finally{await browser.close();}
 }
}finally{server.close();}
const summary=[];
for(const profile of selectedProfiles)for(const file of files){
 const a=rows.filter(x=>x.profile===profile.name&&x.file===file);
 const o=a.filter(x=>x.mode==='baseline'&&!x.error),c=a.filter(x=>x.mode==='v3'&&!x.error);
 const fields=['parseMs','initializeMs','frameWorkTotalMs','frameWorkMedianMs','frameWorkP95Ms','heapAfterDestroyBytes'];
 const data={profile:profile.name,file,originalSamples:o.length,candidateSamples:c.length,
  originalTransfer:o[0]?.encodedBodyBytes,candidateTransfer:c[0]?.encodedBodyBytes};
 for(const field of fields)if(o.every(x=>typeof x[field]==='number')&&c.every(x=>typeof x[field]==='number'))
  data[field]={originalMedian:mid(o.map(x=>x[field])),candidateMedian:mid(c.map(x=>x[field]))};
 summary.push(data);
}
await mkdir(resolve(root,'docs/optimization'),{recursive:true});
await writeFile(resolve(root,'docs/optimization/'+(process.env.V3_PERF_REPORT||'v3-performance-comparison.json')),
 JSON.stringify({environment:'SAMAI local real Brotli transfer; fresh contexts; alternated A/B; mobile Chrome 4x CPU; original master source compared with V3 SHA-pinned build',profiles:selectedProfiles.map(x=>({name:x.name,reps:x.reps})),summary,rows},null,2)+'\n');
if(rows.some(x=>x.error))process.exitCode=1;
