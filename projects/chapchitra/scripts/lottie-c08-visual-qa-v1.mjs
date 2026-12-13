/** C08 exact owner PNG source vs WebP dist derivatives, both themes,
 * Chromium/WebKit desktop/mobile, frame-aligned SVG visual regression.
 */
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,extname} from 'node:path';
import sharp from 'sharp';
import {chromium,webkit} from 'playwright';
const root=resolve(import.meta.dirname,'..'),dist=resolve(root,'dist');
const names={
 light:'CHAPCHITRA_C08_WORDMARK_REPRINT_NEG90_WITH_CLOTHING_PATCH.json',
 dark:'CHAPCHITRA_C08_INVERTED_WORDMARK_REPRINT.json'
};
const template=`<!doctype html><html><head><style>html,body{margin:0;padding:0;background:white}body{display:flex;gap:14px}.c08-slot{width:320px;height:320px;flex:none}</style></head><body>
<div class="c08-slot" id="original"></div><div class="c08-slot" id="optimized"></div>
<script src="/motion/c01/vendor/lottie.min.js"></script></body></html>`;
const server=createServer(async(req,res)=>{
 try{
  const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(p==='/__compare'){res.setHeader('Content-Type','text/html');res.end(template);return;}
  let file;
  if(p.startsWith('/__source-c08/')){
   const target=p.slice('/__source-c08/'.length);
   if(!Object.values(names).includes(target)){res.writeHead(403).end();return;}
   file=resolve(root,'src/assets/c08-final',target);
  }else{
   file=resolve(dist,'.'+p);
   if(!file.startsWith(dist+'/')){res.writeHead(403).end();return;}
  }
  const body=await readFile(file);
  const mime={'.js':'application/javascript','.json':'application/json','.html':'text/html','.svg':'image/svg+xml'};
  res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');
  res.setHeader('Cache-Control','no-store');
  res.end(body);
 }catch(e){res.writeHead(404).end(String(e.code||e.message));}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const profiles=[
 {engine:'chromium',name:'desktop',slot:320,dpr:1},
 {engine:'chromium',name:'mobile',slot:220,dpr:2},
 {engine:'webkit',name:'desktop-webkit',slot:320,dpr:1},
 {engine:'webkit',name:'mobile-webkit',slot:220,dpr:2}
];
const reports=[],evidenceDir=resolve(root,'docs/optimization/evidence');
let failure=null;
try{
 for(const [theme,filename] of Object.entries(names))for(const prof of profiles){
  const engine=prof.engine==='webkit'?webkit:chromium;
  const browser=await engine.launch({headless:true,...prof.engine==='chromium'?{executablePath:'/snap/bin/chromium',args:['--no-sandbox','--disable-gpu-sandbox']}:{}});
  try{
   const context=await browser.newContext({viewport:{width:prof.slot*2+24,height:prof.slot+80},deviceScaleFactor:prof.dpr});
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/__compare',{waitUntil:'load'});
   await page.addStyleTag({content:`.c08-slot{width:${prof.slot}px;height:${prof.slot}px} html,body{background:${theme==='dark'?'#1c241d':'white'}}`});
   const data=await page.evaluate(async(filename)=>{
    const fetchJSON=async(path)=>{const res=await fetch(path);if(!res.ok)throw Error('HTTP '+res.status+' '+path);return res.json();};
    const [original,optimized]=await Promise.all([
     fetchJSON('/__source-c08/'+filename),
     fetchJSON('/assets/c08-final/'+filename)
    ]);
    const load=(node,data)=>new Promise((resolve,reject)=>{
     const player=window.lottie.loadAnimation({container:document.getElementById(node),renderer:'svg',
       loop:false,autoplay:false,animationData:data,
       rendererSettings:{preserveAspectRatio:'xMidYMid meet',progressiveLoad:false}});
     player.addEventListener('DOMLoaded',()=>resolve(player));
     player.addEventListener('data_failed',()=>reject(Error(node+' renderer failed')));
     if(player.isLoaded)resolve(player);
    });
    window.__players=await Promise.all([load('original',original),load('optimized',optimized)]);
    const originalImage=[...document.querySelectorAll('#original svg image')].find(e=>(e.getAttribute('href')||e.getAttribute('xlink:href')||'').startsWith('data:image/png'));
    const derivedImage=[...document.querySelectorAll('#optimized svg image')].find(e=>(e.getAttribute('href')||e.getAttribute('xlink:href')||'').startsWith('data:image/webp'));
    if(!originalImage||!derivedImage)throw Error('C08 source and optimized embedded image missing or incorrect');
    if(original.fr!==60||optimized.fr!==60||original.op!==240||optimized.op!==240)throw Error('C08 timing changes');
    return {fps:original.fr,frames:original.op-original.ip,width:original.w,height:original.h,
      originalLayers:original.layers.length,optimizedLayers:optimized.layers.length};
   },filename);
   await page.waitForTimeout(200);
   const frames=[0,30,60,120,180,239];
   for(const frame of frames){
    await page.evaluate(f=>window.__players.forEach(a=>a.goToAndStop(f,true)),frame);
    await page.waitForTimeout(45);
    const a=await page.locator('#original').screenshot({animations:'disabled'});
    const b=await page.locator('#optimized').screenshot({animations:'disabled'});
    const [aa,bb]=await Promise.all([sharp(a).ensureAlpha().raw().toBuffer(),sharp(b).ensureAlpha().raw().toBuffer()]);
    if(aa.length!==bb.length)throw Error('C08 frames differ in dimensions');
    let pixels=0,maxDelta=0;
    for(let i=0;i<aa.length;i+=4){
     const v=Math.max(...[0,1,2,3].map(c=>Math.abs(aa[i+c]-bb[i+c])));
     if(v)pixels++;if(v>maxDelta)maxDelta=v;
    }
    const differencePct=+(pixels/(aa.length/4)*100).toFixed(3);
    const row={theme,engine:prof.engine,profile:prof.name,frame,differencePct,maxDelta,...data};
    reports.push(row);
    if(prof.name==='desktop'&&(frame===0||frame===239)){
     await mkdir(evidenceDir,{recursive:true});
     await writeFile(resolve(evidenceDir,`c08-v1-${theme}-source-f${frame}.png`),a);
     await writeFile(resolve(evidenceDir,`c08-v1-${theme}-optimized-f${frame}.png`),b);
    }
    if(maxDelta>1||differencePct>5)throw Error('C08 '+theme+' '+prof.name+' frame '+frame+' changed '+pixels+' pixels maxDelta '+maxDelta);
   }
   if(errors.length)throw Error(errors.join(';'));
   console.log('PASS',theme,prof.name);
   await context.close();
  }finally{await browser.close();}
 }
}catch(e){failure=String(e.stack||e)}
finally{server.close();}
const output={baseline:'3825c8d5e22d5489a4dd1d32d8b86a68f7701634',method:'source original vs dist pixel-equivalent raster, frame-aligned',verdict:failure?'REJECTED_OR_BLOCKED':'PASS_DESKTOP_MOBILE_CHROMIUM_WEBKIT_MAX_DELTA_1',error:failure,results:reports};
await mkdir(resolve(root,'docs/optimization'),{recursive:true});
await writeFile(resolve(root,'docs/optimization/lottie-c08-visual-qa-v1.json'),JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({verdict:output.verdict,samples:reports.length,error:failure}));
if(failure)process.exitCode=1;
