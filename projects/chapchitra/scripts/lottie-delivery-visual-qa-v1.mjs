/**
 * CHAPCHITRA Delivery C01 frame-aligned visual QA of deployed original vs
 * lossless-image candidate using the SAME current site-owned lottie-web runtime.
 * Does not edit original sources and does not create a hosted preview.
 */
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
import sharp from 'sharp';
import {chromium,webkit} from 'playwright';

const app=resolve(import.meta.dirname,'..');
const dist=resolve(app,'dist');
const proof=resolve(app,'docs/optimization/evidence');
const external=process.argv.includes('--external');
const candidatePath=external?'/qa/lottie-v1/external-delivery.json':'/assets/c01/icon-03-delivery-v2.json';
const mime={'.js':'application/javascript','.json':'application/json','.html':'text/html','.svg':'image/svg+xml'};
const template=`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
body{margin:0;background:#fff;display:flex;gap:12px;align-items:flex-start}
.slot{width:300px;height:300px;background:white;overflow:visible;flex-shrink:0}
</style></head><body><div class="slot" id="original"></div><div class="slot" id="candidate"></div>
<script src="/motion/c01/vendor/lottie.min.js"></script></body></html>`;
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/__compare'){res.setHeader('Content-Type','text/html');res.end(template);return;}
  if(url.pathname==='/__source-delivery.json'){
   res.setHeader('Content-Type','application/json');
   res.end(await readFile(resolve(app,'src/assets/c01/icon-03-delivery-v2.json')));return;
  }
  const filepath=resolve(dist,'.'+decodeURIComponent(url.pathname));
  if(!filepath.startsWith(dist+'/')){res.writeHead(403).end();return;}
  const bytes=await readFile(filepath);
  res.setHeader('Content-Type',mime[extname(filepath)]||'application/octet-stream');
  res.setHeader('Cache-Control','no-store');res.end(bytes);
 }catch(e){res.writeHead(404).end(String(e.code||e.message));}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base='http://127.0.0.1:'+server.address().port;
const profiles=[
 {engine:'chromium',name:'desktop',width:840,slot:300,dpr:1},
 {engine:'chromium',name:'mobile',width:390,slot:170,dpr:2},
 {engine:'webkit',name:'desktop-webkit',width:840,slot:300,dpr:1},
 {engine:'webkit',name:'mobile-webkit',width:390,slot:170,dpr:2}
];
const result=[];
let failure=null;
try{
 for(const prof of profiles){
  const engine=prof.engine==='webkit'?webkit:chromium;
  const browser=await engine.launch({headless:true,...(prof.engine==='chromium'?{executablePath:'/snap/bin/chromium',args:['--no-sandbox','--disable-gpu-sandbox']}: {})});
  try{
   const context=await browser.newContext({viewport:{width:prof.width,height:600},deviceScaleFactor:prof.dpr,reducedMotion:'no-preference'});
   const page=await context.newPage();
   const exceptions=[];page.on('pageerror',e=>exceptions.push(e.message));
   await page.goto(base+'/__compare',{waitUntil:'load'});
   await page.addStyleTag({content:`.slot{width:${prof.slot}px;height:${prof.slot}px}`});
   const frameCount=await page.evaluate(async(candidatePath)=>{
    const [o,c]=await Promise.all(['/__source-delivery.json',candidatePath].map(async p=>{
     const r=await fetch(p);if(!r.ok)throw Error(p+': '+r.status);return r.json();
    }));
    function start(target,data){
     return new Promise((yes,no)=>{
      const actor=window.lottie.loadAnimation({
       container:document.getElementById(target),renderer:'svg',
       autoplay:false,loop:false,animationData:data,
       rendererSettings:{preserveAspectRatio:'xMidYMid meet',progressiveLoad:false}
      });
      actor.addEventListener('DOMLoaded',()=>yes(actor));
      actor.addEventListener('data_failed',()=>no(Error(target+' Lottie data failure')));
     });
    }
    window.__a=await Promise.all([start('original',o),start('candidate',c)]);
    return o.op-o.ip;
   },candidatePath);
   if(external)await page.waitForTimeout(1600);
   const chosen=[0,10,30,60,90,120,180,frameCount-1].filter((v,i,a)=>v>=0&&v<frameCount&&a.indexOf(v)===i);
   await mkdir(proof,{recursive:true});
   for(const frame of chosen){
    await page.evaluate(f=>window.__a.forEach(a=>a.goToAndStop(f,true)),frame);
    await page.waitForTimeout(80);
    const left=await page.locator('#original').screenshot({animations:'disabled'});
    const right=await page.locator('#candidate').screenshot({animations:'disabled'});
    const [a,b]=await Promise.all([sharp(left).ensureAlpha().raw().toBuffer(),sharp(right).ensureAlpha().raw().toBuffer()]);
    if(a.length!==b.length)throw Error('Screenshot dimensions mismatch');
    let pixels=0,maxChannelDelta=0;
    for(let i=0;i<a.length;i+=4){
     const d=Math.max(...[0,1,2,3].map(c=>Math.abs(a[i+c]-b[i+c])));
     if(d)pixels++;maxChannelDelta=Math.max(maxChannelDelta,d);
    }
    const fraction=pixels/(a.length/4);
    result.push({profile:prof.name,engine:prof.engine,frame,pixelDifferences:pixels,pixelsCompared:a.length/4,maxChannelDelta,differencePct:+(fraction*100).toFixed(3)});
    if(frame===0||frame===frameCount-1){
     await writeFile(resolve(proof,`delivery-v1-${external?'external-':''}${prof.name}-original-f${frame}.png`),left);
     await writeFile(resolve(proof,`delivery-v1-${external?'external-':''}${prof.name}-candidate-f${frame}.png`),right);
    }
    if(maxChannelDelta>1||fraction>.05)throw Error(prof.name+' frame '+frame+': visible mismatch '+pixels+' pixels, maxDelta '+maxChannelDelta);
   }
   if(exceptions.length)throw Error(prof.name+' browser errors: '+exceptions.join(' ; '));
   await context.close();
  }finally{await browser.close();}
 }
}catch(e){failure=String(e.stack||e);}
finally{server.close();}
const verdict={baseline:'deployed source 3825c8d5e22d5489a4dd1d32d8b86a68f7701634',candidate:external?'experimental external lossless WebP URL':'generated dist lossless WebP data URI',results:result,verdict:failure?'REJECTED_OR_BLOCKED':'PASS_FRAME_ALIGNED_PERCEPTUAL_EQUIVALENCE_CHROMIUM_WEBKIT_MAX_DELTA_1',error:failure};
await writeFile(resolve(app,'docs/optimization/'+(external?'lottie-delivery-external-visual-qa-v1.json':'lottie-delivery-visual-qa-v1.json')),JSON.stringify(verdict,null,2)+'\n');
console.log(JSON.stringify(verdict,null,2));if(failure)process.exitCode=1;
