/**
 * CHAPCHITRA V2 before/after browser benchmark.
 * Real Brotli-encoded HTTP bodies, JSON.parse, lottie-web SVG actor startup,
 * repeated goToAndStop frame work and JS heap metrics where supported.
 * Loads immutable original and preverified flat candidates from SAMVR evidence,
 * NOT the mutable website assets. Local HTTP only; no production traffic.
 * Repeats each sample and alternates A/B order to reduce warm-up bias.
 */
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,extname,dirname} from 'node:path';
import {brotliCompressSync,constants} from 'node:zlib';
import {chromium,webkit} from 'playwright';

const project=resolve(import.meta.dirname,'..');
const evidence=process.env.CHAPCHITRA_V2_EVIDENCE_DIR||'/mnt/samvr-boot/tmp/chapchitra-lottie-v2-evidence-20261213';
const assets=[
 'about/worker4-people.json','c05/icon01-final.json','about/section5/art7-worker5.json'
];
const profiles=[
 {name:'chromium-desktop',engine:chromium,mobile:false},
 {name:'webkit-desktop',engine:webkit,mobile:false},
 {name:'chromium-mobile-4x',engine:chromium,mobile:true}
];
const html='<html><head></head><body><div id="actor" style="height:360px;width:360px"></div><script src="/lottie.min.js"></script></body></html>';
const originalFiles={};
for(const kind of ['original','flat'])for(const asset of assets){
 const raw=await readFile(resolve(evidence,kind,asset));
 originalFiles[kind+'/'+asset]={
  raw,br:brotliCompressSync(raw,{params:{[constants.BROTLI_PARAM_QUALITY]:6}})
 };
}
const runtime=await readFile(resolve(project,'dist/motion/c01/vendor/lottie.min.js'));
const server=createServer((req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/'){res.setHeader('Content-Type','text/html');res.end(html);return;}
  if(url.pathname==='/lottie.min.js'){res.setHeader('Content-Type','application/javascript');res.end(runtime);return;}
  if(url.pathname.startsWith('/assets/')){
   const key=decodeURIComponent(url.pathname.slice(8)),data=originalFiles[key];
   if(!data){res.writeHead(404).end('not found');return;}
   res.setHeader('Content-Type','application/json');res.setHeader('Content-Encoding','br');
   res.setHeader('Cache-Control','no-store');res.setHeader('Content-Length',String(data.br.length));res.end(data.br);return;
  }
  res.writeHead(404).end('not found');
 }catch(e){res.writeHead(500).end(String(e));}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const rows=[];
const median=xs=>{const a=[...xs].sort((a,b)=>a-b);return a[Math.floor(a.length/2)]};
try{
 for(const profile of profiles){
  const launchOptions=profile.engine===chromium?{headless:true,args:['--js-flags=--expose-gc']}:{headless:true};
  const browser=await profile.engine.launch(launchOptions);
  try{
   for(const asset of assets){
    const repeats=profile.mobile?2:4;
    for(let cycle=0;cycle<repeats;cycle++){
     for(const kind of cycle%2===0?['original','flat']:['flat','original']){
      const context=await browser.newContext({viewport:profile.mobile?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:profile.mobile?2:1});
      const page=await context.newPage(),errors=[];
      page.on('pageerror',e=>errors.push(String(e)));
      let cdp;
      if(profile.engine===chromium){
       cdp=await context.newCDPSession(page);
       await cdp.send('Performance.enable');
       if(profile.mobile)await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
      }
      await page.goto(base+'/',{waitUntil:'load'});
      const path='/assets/'+kind+'/'+asset;
      const result=await page.evaluate(async path=>{
       let parseStart,parseEnd,renderStart,renderEnd;
       const res=await fetch(path,{cache:'no-store'});if(!res.ok)throw Error('Fetch '+res.status);
       const responseText=await res.text();
       parseStart=performance.now();const data=JSON.parse(responseText);parseEnd=performance.now();
       let actor;const el=document.getElementById('actor');
       renderStart=performance.now();
       actor=window.lottie.loadAnimation({container:el,renderer:'svg',loop:false,autoplay:false,animationData:data,rendererSettings:{preserveAspectRatio:'xMidYMid meet',progressiveLoad:false}});
       await new Promise((yes,no)=>{
        const timeout=setTimeout(()=>no(Error('Renderer timeout')),45000);
        const good=()=>{clearTimeout(timeout);yes()};
        const bad=()=>{clearTimeout(timeout);no(Error('Renderer failed'))};
        actor.addEventListener('DOMLoaded',good,{once:true});actor.addEventListener('data_failed',bad,{once:true});
        if(actor.isLoaded)good();
       });
       renderEnd=performance.now();
       const sample=[];
       for(let i=0;i<40;i++){
        const f=(i/39)*(data.op-data.ip-1);
        const start=performance.now();actor.goToAndStop(f,true);
        sample.push(performance.now()-start);
       }
       const svg=el.querySelector('svg');
       const dom={svgNodes:el.querySelectorAll('*').length,paths:el.querySelectorAll('path').length,svgWidth:svg?.getAttribute('width'),svgHeight:svg?.getAttribute('height')};
       const resource=performance.getEntriesByName(new URL(path,location.href).href).at(-1);
       const transfer={transferSize:resource?.transferSize??null,encodedBodySize:resource?.encodedBodySize??null,decodedBodySize:resource?.decodedBodySize??null,durationMs:resource?.duration??null};
       const duration=(data.op-data.ip)/data.fr;
       const heap=performance.memory?.usedJSHeapSize??null;
       actor.destroy();
       return {parseMs:parseEnd-parseStart,initializeMs:renderEnd-renderStart,frameWorkMedianMs:sample.sort((a,b)=>a-b)[20],frameWorkTotalMs:sample.reduce((a,b)=>a+b,0),heapUsedBytesBeforeDestroy:heap,...dom,transfer,fps:data.fr,duration};
      },path);
      if(cdp){
       const x=await cdp.send('Performance.getMetrics');
       const selected=Object.fromEntries(x.metrics.filter(m=>['JSHeapUsedSize','Nodes','TaskDuration','ScriptDuration','LayoutDuration'].includes(m.name)).map(m=>[m.name,m.value]));
       result.cdp=selected;
      }
      rows.push({profile:profile.name,asset,kind,cycle,...result,errors});
      console.log(JSON.stringify({profile:profile.name,asset,kind,cycle,
       parseMs:+result.parseMs.toFixed(2),initializeMs:+result.initializeMs.toFixed(2),
       frameWorkTotalMs:+result.frameWorkTotalMs.toFixed(2),heap:result.cdp?.JSHeapUsedSize??result.heapUsedBytesBeforeDestroy,
       transferred:result.transfer.encodedBodySize,errors}));
      await context.close();
     }
    }
   }
  }finally{await browser.close();}
 }
}finally{server.close();}
const summary=[];
for(const profile of profiles)for(const asset of assets){
 const subset=rows.filter(r=>r.profile===profile.name&&r.asset===asset);
 if(!subset.length)continue;
 const o=subset.filter(r=>r.kind==='original'),b=subset.filter(r=>r.kind==='flat');
 const fields=['parseMs','initializeMs','frameWorkTotalMs','frameWorkMedianMs'];
 const result={profile:profile.name,asset,originalSamples:o.length,candidateSamples:b.length};
 for(const key of fields){
  result[key]={originalMedian:median(o.map(x=>x[key])),candidateMedian:median(b.map(x=>x[key]))};
 }
 result.actualCompressedBodyBytes={original:o[0]?.transfer.encodedBodySize,candidate:b[0]?.transfer.encodedBodySize};
 result.chromeHeapUsedBytes=o[0]?.cdp&&b[0]?.cdp?{originalMedian:median(o.map(x=>x.cdp.JSHeapUsedSize)),candidateMedian:median(b.map(x=>x.cdp.JSHeapUsedSize))}:null;
 result.svgDOMNodes={original:o[0]?.svgNodes,candidate:b[0]?.svgNodes};
 summary.push(result);
}
const report={environment:'Local SAMAI Playwright Chromium/WebKit; independent original/candidate HTTP paths with Brotli Q6, alternated A/B startup, desktop native CPU and mobile Chromium 4x CPU throttle',caveat:'Small repeated synthetic lab; not real-user field Core Web Vitals; CPU/heap may vary between runs',summary,raw:rows};
const output=resolve(project,'docs/optimization/v2-browser-performance.json');
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(report,null,2)+'\n');
console.log('SUMMARY',JSON.stringify(summary));
