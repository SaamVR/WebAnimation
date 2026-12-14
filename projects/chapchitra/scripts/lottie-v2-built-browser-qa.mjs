/**
 * Portable SHA-pinned V2 *built* animation QA: independently decode the exact
 * owner-authored master from source/shards; compare to dist at selected frames;
 * play/replay both actors through two complete authored cycles.
 * Chromium and WebKit use the existing self-hosted Lottie Web SVG runtime.
 */
import {createServer} from 'node:http';
import {readFile,readdir,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,extname} from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import sharp from 'sharp';
import {V2_APPROVED_LOSSLESS} from './lottie-v2-lossless-build.mjs';
const root=resolve(import.meta.dirname,'..'),dist=resolve(root,'dist');
const sha=b=>createHash('sha256').update(b).digest('hex');
const masters={};
const worker=V2_APPROVED_LOSSLESS[0].asset;
masters[worker]=await readFile(resolve(root,'src/assets',worker));
const encoded=resolve(root,'src/assets/c05/encoded');
const manifest=JSON.parse(await readFile(resolve(encoded,'manifest.json'),'utf8'));
const bookItem=manifest.assets.find(x=>x.filename==='icon01-final.json');
assert(bookItem&&bookItem.storage==='lossless-gzip-shards');
const bookParts=await Promise.all(bookItem.parts.map(n=>readFile(resolve(encoded,n),'utf8')));
masters[V2_APPROVED_LOSSLESS[1].asset]=gunzipSync(Buffer.from(bookParts.join(''),'base64'),{maxOutputLength:10*1024*1024});
const v21=resolve(root,'artwork-source/art7-v21');
const names=(await readdir(v21)).filter(n=>/^\d\d\.b64$/.test(n)).sort();
assert.equal(names.length,24);
masters[V2_APPROVED_LOSSLESS[2].asset]=Buffer.from((await Promise.all(names.map(n=>readFile(resolve(v21,n),'utf8')))).join('').replace(/\s/g,''),'base64');
for(const spec of V2_APPROVED_LOSSLESS)assert.equal(sha(masters[spec.asset]),spec.original,'Source identity changed '+spec.asset);
const html='<html><style>html,body{margin:0;background:white;display:flex;gap:10px}.slot{width:350px;height:350px}</style><div class="slot" id="a"></div><div class="slot" id="b"></div><script src="/motion/c01/vendor/lottie.min.js"></script></html>';
const server=createServer(async(req,res)=>{
 try{const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/__v2'){res.setHeader('Content-Type','text/html');res.end(html);return;}
  if(url.pathname.startsWith('/__original/')){
   const key=url.pathname.slice('/__original/'.length),data=masters[key];if(!data){res.writeHead(404).end();return;}
   res.setHeader('Content-Type','application/json');res.end(data);return;
  }
  const file=resolve(dist,'.'+decodeURIComponent(url.pathname));
  if(!file.startsWith(dist+'/')){res.writeHead(403).end();return;}
  res.setHeader('Content-Type',extname(file)==='.js'?'application/javascript':'application/json');res.end(await readFile(file));
 }catch(e){res.writeHead(404).end(String(e));}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base='http://127.0.0.1:'+server.address().port,reports=[];let failed=null;
try{
 for(const [engine,launcher] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await launcher.launch({headless:true});
  try{for(const spec of V2_APPROVED_LOSSLESS){
   const ctx=await browser.newContext({viewport:{width:725,height:375},reducedMotion:'no-preference'}),page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/__v2',{waitUntil:'load'});
   const durationFrames=await page.evaluate(async asset=>{
    const data=await Promise.all(['/__original/'+asset,'/assets/'+asset].map(async p=>{
     const r=await fetch(p);if(!r.ok)throw Error(p+' HTTP '+r.status);return r.json();
    }));
    if(data[0].fr!==data[1].fr||data[0].op!==data[1].op||data[0].ip!==data[1].ip)throw Error('Timing metadata changed');
    const initialize=(id,animationData)=>new Promise((yes,no)=>{
     const actor=lottie.loadAnimation({container:document.getElementById(id),renderer:'svg',
      autoplay:false,loop:false,animationData,rendererSettings:{preserveAspectRatio:'xMidYMid meet',progressiveLoad:false}});
     actor.addEventListener('DOMLoaded',()=>yes(actor));actor.addEventListener('data_failed',()=>no(Error('data failed')));
     if(actor.isLoaded)yes(actor);
    });
    window.__v2=await Promise.all([initialize('a',data[0]),initialize('b',data[1])]);
    return data[0].op-data[0].ip;
   },spec.asset);
   const sample=[0,1,.5,3.25,durationFrames*.125,durationFrames*.5,durationFrames*.75,durationFrames-1];
   const recorded=[];
   for(const f of sample){
    await page.evaluate(t=>__v2.forEach(a=>a.goToAndStop(t,true)),f);
    const [a,b]=await Promise.all(['a','b'].map(id=>page.locator('#'+id).screenshot({animations:'disabled'})));
    if(!(await sharp(a).ensureAlpha().raw().toBuffer()).equals(await sharp(b).ensureAlpha().raw().toBuffer()))throw Error('Build vs source pixel mismatch at '+f+' '+spec.asset);
    recorded.push(f);
   }
   const playing=await page.evaluate(async ()=>{
    const results=[];
    for(let cycle=0;cycle<2;cycle++){
     const elapsed=performance.now();
     const done=__v2.map(a=>new Promise((yes,no)=>{
      let timeout=setTimeout(()=>no(Error('Playback timeout')),15000);
      a.addEventListener('complete',()=>{clearTimeout(timeout);yes(a.currentFrame)},{once:true});
     }));
     __v2.forEach(a=>{a.goToAndStop(0,true);a.play()});
     results.push({cycle,finishedFrames:await Promise.all(done),elapsedMs:performance.now()-elapsed});
    }
    return results;
   });
   if(errors.length)throw Error('Browser errors '+errors.join(';'));
   const row={engine,asset:spec.asset,passed:true,framesSampled:recorded,
    playbackCycles:playing.length,playback:playing,originalSha:spec.original,candidateSha:spec.candidate};
   reports.push(row);console.log(JSON.stringify({engine,asset:spec.asset,passed:true,samples:recorded.length,playback:playing.map(x=>+x.elapsedMs.toFixed(1))}));
   await ctx.close();
  }}finally{await browser.close();}
 }
}catch(e){failed=String(e.stack||e);console.error(failed)}
finally{server.close();}
const output=resolve(root,'docs/optimization/v2-built-browser-qa.json');
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify({passed:!failed&&reports.length===6,failed,results:reports},null,2)+'\n');
if(failed||reports.length!==6)process.exitCode=1;
