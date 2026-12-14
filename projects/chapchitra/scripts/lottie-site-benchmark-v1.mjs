/**
 * Repeatable CHAPCHITRA animation lab:
 * node scripts/lottie-site-benchmark-v1.mjs --mode=local --report=docs/...
 * One measured navigation per route/profile; run multiple times for confidence.
 * Local mode serves the EXACT materialized dist with no hosting or new URL.
 */
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {resolve,extname,join,dirname} from 'node:path';
import {chromium} from 'playwright';
const root=resolve(import.meta.dirname,'..'),dist=resolve(root,'dist');
const option=n=>process.argv.find(x=>x.startsWith('--'+n+'='))?.slice(n.length+3);
const mode=option('mode')||'local',reportPath=resolve(option('report')||join(root,'docs/optimization/lottie-v1-browser-lab.json'));
if(!['local','live'].includes(mode))throw Error('mode must be local or live');
const profiles=[
 {name:'desktop',viewport:{width:1440,height:900},deviceScaleFactor:1,isMobile:false,hasTouch:false},
 {name:'mobile',viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}
];
const routes=['/','/about/'];
let server=null,base='https://chapchitra-webanimation.onrender.com';
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'};
if(mode==='local'){
 server=createServer(async(req,res)=>{
  try {
   const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   let file=resolve(dist,'.'+pathname);
   if(file!==dist&&!file.startsWith(dist+'/')){res.writeHead(403).end();return;}
   let info=await stat(file);if(info.isDirectory())file=join(file,'index.html');
   const body=await readFile(file);
   res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');
   res.setHeader('Cache-Control','no-store');res.end(body);
  }catch(e){res.writeHead(404).end(String(e.code||e.message));}
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 base='http://127.0.0.1:'+server.address().port;
}
const results=[];
const browser=await chromium.launch({headless:true,executablePath:'/snap/bin/chromium',args:['--no-sandbox','--disable-gpu-sandbox']});
try{
 for(const profile of profiles)for(const pathname of routes){
  const context=await browser.newContext({viewport:profile.viewport,deviceScaleFactor:profile.deviceScaleFactor,isMobile:profile.isMobile,hasTouch:profile.hasTouch,reducedMotion:'no-preference'});
  const page=await context.newPage();
  await page.addInitScript(()=>{
   window.__animationLab={lcp:null,cls:0,longTaskMs:0,longTaskCount:0};
   try{new PerformanceObserver(entries=>{for(const x of entries.getEntries()){window.__animationLab.lcp=x.startTime}}).observe({type:'largest-contentful-paint',buffered:true});}catch{}
   try{new PerformanceObserver(entries=>{for(const x of entries.getEntries())if(!x.hadRecentInput)window.__animationLab.cls+=x.value;}).observe({type:'layout-shift',buffered:true});}catch{}
   try{new PerformanceObserver(entries=>{for(const x of entries.getEntries()){window.__animationLab.longTaskMs+=x.duration;window.__animationLab.longTaskCount++}}).observe({type:'longtask',buffered:true});}catch{}
  });
  const cdp=await context.newCDPSession(page);
  await cdp.send('Performance.enable');
  if(profile.name==='mobile'){
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   await cdp.send('Network.enable');
   await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:100,downloadThroughput:200000,uploadThroughput:100000});
  }
  let navStatus=null,failed=null;
  try{
   const resp=await page.goto(base+pathname,{waitUntil:'domcontentloaded',timeout:45000});
   navStatus=resp?.status()??null;
   await page.waitForTimeout(profile.name==='mobile'?9000:4200);
  }catch(e){failed=String(e);}
  async function snapshotOnce(){
   return await page.evaluate(()=>{
    const r=performance.getEntriesByType('resource'),n=performance.getEntriesByType('navigation')[0];
    const material=r.filter(x=>/\/assets\/.*\.json(?:\?|$)/.test(x.name));
    return {...window.__animationLab,domContentLoadedMs:n?.domContentLoadedEventEnd??null,
     fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime??null,
     lottieRequests:material.map(x=>({file:new URL(x.name).pathname,transferSize:x.transferSize,encodedBodySize:x.encodedBodySize,decodedBodySize:x.decodedBodySize,durationMs:+x.duration.toFixed(1)})),
     allResourceTransferSize:r.reduce((a,b)=>a+b.transferSize,0),allResourceCount:r.length,
     jsHeapUsedBytes:performance.memory?.usedJSHeapSize??null};
   });
  }
  async function snapshot(){
   for(let attempt=0;attempt<5;attempt++){
    try{return await snapshotOnce();}
    catch(e){if(attempt===4)return {error:String(e),lottieRequests:[],lcp:null,cls:null};await page.waitForTimeout(500);}
   }
  }
  const initial=await snapshot();
  if(!failed){
   try {
    await page.evaluate(()=>window.scrollTo(0,Math.min(document.body.scrollHeight*.55,3200)));
    await page.waitForTimeout(3000);
   }catch(e){failed=String(e);}
  }
  const afterScroll=await snapshot();
  const metrics=await cdp.send('Performance.getMetrics').catch(()=>({metrics:[]}));
  results.push({profile:profile.name,path:pathname,mode,navStatus,error:failed,initial,afterScroll,
   cdpMetrics:Object.fromEntries(metrics.metrics.filter(m=>['JSHeapUsedSize','Nodes','Documents','TaskDuration','ScriptDuration','LayoutDuration'].includes(m.name)).map(m=>[m.name,+m.value.toFixed(4)]))});
  console.log(profile.name,pathname,JSON.stringify({status:navStatus,lcp:initial.lcp,cls:initial.cls,longTasks:initial.longTaskCount,worker4Requested:initial.lottieRequests.some(x=>x.file.endsWith('worker4-people.json')),totalTransfer:initial.allResourceTransferSize}));
  await context.close();
 }
}finally{await browser.close();if(server)server.close();}
await mkdir(dirname(reportPath),{recursive:true});await writeFile(reportPath,JSON.stringify({sourceRevision:'3825c8d5e22d5489a4dd1d32d8b86a68f7701634',mode,device:'SAMAI Chromium 158, desktop native CPU, mobile 4x throttled CPU / 100ms latency / 1.6Mbps',singleRunOnly:true,results},null,2)+'\n');
console.log('SAVED',reportPath);
