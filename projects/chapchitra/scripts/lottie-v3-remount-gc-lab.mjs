/**
 * V3 retention/cache control: repeatedly create and destroy native Lottie
 * actors on the SAME mobile Chromium page with forced full V8 GC. Isolate
 * accepted V2 originals and derivatives; assert registry and DOM cleanup.
 * This distinguishes retained actor leaks from one-time runtime allocations.
 */
import {createServer} from 'node:http';
import {readFile,readdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {brotliCompressSync,constants} from 'node:zlib';
import {chromium} from 'playwright';
const root=resolve(import.meta.dirname,'..');
const files=['about/worker4-people.json','about/section5/art7-worker5.json'];
const origins={};
origins[files[0]]=await readFile(resolve(root,'src/assets',files[0]));
const v21=resolve(root,'artwork-source/art7-v21');
const names=(await readdir(v21)).filter(n=>/^\d\d\.b64$/.test(n)).sort();
origins[files[1]]=Buffer.from((await Promise.all(names.map(n=>readFile(resolve(v21,n),'utf8')))).join('').replace(/\s/g,''),'base64');
const br=x=>brotliCompressSync(x,{params:{[constants.BROTLI_PARAM_QUALITY]:6}});
const payloads={};for(const file of files)for(const mode of ['original','v2'])
 payloads[mode+'/'+file]=br(mode==='original'?origins[file]:await readFile(resolve(root,'dist/assets',file)));
const runtime=await readFile(resolve(root,'dist/motion/c01/vendor/lottie.min.js'));
const server=createServer((req,res)=>{
 const p=new URL(req.url,'http://local').pathname;
 if(p==='/'){res.setHeader('Content-Type','text/html');res.end('<html><div id="stage" style="width:360px;height:360px"></div><script src="/runtime.js"></script></html>');return}
 if(p==='/runtime.js'){res.setHeader('Content-Type','application/javascript');res.end(runtime);return}
 if(p.startsWith('/a/')){const b=payloads[p.slice(3)];if(!b){res.writeHead(404).end();return}
  res.setHeader('Content-Type','application/json');res.setHeader('Content-Encoding','br');res.setHeader('Content-Length',String(b.length));res.end(b);return;}
 res.writeHead(404).end();
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port,rows=[];
try{
 const browser=await chromium.launch({headless:true,args:['--js-flags=--expose-gc','--enable-precise-memory-info']});
 try{
  for(const asset of files)for(const mode of ['original','v2']){
   const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   const cdp=await ctx.newCDPSession(page);
   await cdp.send('Performance.enable');await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   await page.goto(base+'/',{waitUntil:'load'});
   async function memory(){
    await cdp.send('HeapProfiler.collectGarbage');await cdp.send('HeapProfiler.collectGarbage');
    const d=await cdp.send('Performance.getMetrics');
    const dom=await page.evaluate(()=>({registered:lottie.getRegisteredAnimations().length,svgNodes:document.querySelector('#stage').querySelectorAll('*').length}));
    return {heapUsedBytes:d.metrics.find(x=>x.name==='JSHeapUsedSize')?.value??null,...dom};
   }
   const clean=[];
   for(let cycle=0;cycle<5;cycle++){
    const initialized=await page.evaluate(async target=>{
     const r=await fetch(target,{cache:'no-store'});if(!r.ok)throw Error('HTTP error');
     let source=await r.json();const start=performance.now();
     const actor=lottie.loadAnimation({container:document.querySelector('#stage'),renderer:'svg',autoplay:false,loop:false,animationData:source,rendererSettings:{progressiveLoad:false}});
     await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('SVG timeout')),30000);
      const yes=()=>{clearTimeout(timer);resolve()};
      actor.addEventListener('DOMLoaded',yes,{once:true});actor.addEventListener('data_failed',()=>reject(Error('SVG data failed')),{once:true});
      if(actor.isLoaded)yes();
     });
     window.__v3repeat=actor;source=null;
     return performance.now()-start;
    },'/a/'+mode+'/'+asset);
    const mounted=await memory();
    await page.evaluate(()=>{window.__v3repeat.destroy();window.__v3repeat=null;document.querySelector('#stage').replaceChildren()});
    const after=await memory();
    clean.push({cycle,initializationMs:initialized,mounted,after});
    if(after.registered!==0||after.svgNodes!==0)throw Error('Actor retained after destroy '+asset+' '+mode);
   }
   rows.push({asset,mode,repeats:clean,errors});
   console.log(JSON.stringify({asset,mode,mountedMB:clean.map(x=>+(x.mounted.heapUsedBytes/1e6).toFixed(2)),
    afterDestroyMB:clean.map(x=>+(x.after.heapUsedBytes/1e6).toFixed(2)),registered:clean.map(x=>x.after.registered),errors}));
   await ctx.close();
  }
 }finally{await browser.close();}
}finally{server.close();}
await writeFile(resolve(root,'docs/optimization/v3-remount-gc-investigation.json'),JSON.stringify({description:'5 consecutive native Lottie mount/destroy cycles on SAME mobile Chromium page for Worker4/Art7 original & V2 optimized, two forced V8 GCs at each lifecycle checkpoint, actors and SVG nodes absent after each destruction',rows},null,2)+'\n');
if(rows.some(r=>r.errors.length))process.exitCode=1;
