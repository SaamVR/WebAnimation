/** Worker4 scheduling QA: only when approaching viewport, preserve native
 * timeline/reduced motion, Chromium/WebKit. Local dist; zero hosted previews.
 */
import {createServer} from 'node:http';
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join,extname,dirname} from 'node:path';
import {chromium,webkit} from 'playwright';
const root=resolve(import.meta.dirname,'..'),dist=resolve(root,'dist');
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  let path=resolve(dist,'.'+decodeURIComponent(url.pathname));
  if(path!==dist&&!path.startsWith(dist+'/')){res.writeHead(403).end();return;}
  if((await stat(path)).isDirectory())path=join(path,'index.html');
  const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
  res.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream');
  res.setHeader('Cache-Control','no-store');
  res.end(await readFile(path));
 }catch(e){res.writeHead(404).end(String(e.code||e.message));}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const cases=[
 {engine:'chromium',profile:'desktop',width:1440,height:900,motion:'no-preference'},
 {engine:'webkit',profile:'desktop-webkit',width:1440,height:900,motion:'no-preference'},
 {engine:'chromium',profile:'mobile-reduced',width:390,height:844,motion:'reduce'},
 {engine:'webkit',profile:'mobile-webkit-reduced',width:390,height:844,motion:'reduce'}
];
const report=[];
try{
 for(const x of cases){
  const browser=await (x.engine==='chromium'?chromium:webkit).launch({headless:true,...x.engine==='chromium'?{executablePath:'/snap/bin/chromium',args:['--no-sandbox','--disable-gpu-sandbox']}:{}});
  try{
   const context=await browser.newContext({viewport:{width:x.width,height:x.height},reducedMotion:x.motion});
   const page=await context.newPage();
   const requested=[];const pageErrors=[];
   page.on('request',r=>{if(r.url().endsWith('/assets/about/worker4-people.json'))requested.push(r.url());});
   page.on('pageerror',e=>pageErrors.push(e.message));
   await page.goto(base+'/about/',{waitUntil:'domcontentloaded'});
   await page.waitForTimeout(1000);
   const before=await page.evaluate(()=>{
    const el=document.querySelector('#street-story'),worker=document.querySelector('#big .ccab-people-worker');
    const r=el.getBoundingClientRect();
    return {top:r.top,bottom:r.bottom,viewportHeight:window.innerHeight,workerState:worker?.dataset.workerState??null,selected:document.querySelector('#street-story [aria-selected="true"]')?.textContent?.trim()??null};
   });
   // Only enforce zero requests when the panel is strictly outside preload
   // range. A visible/near panel should load immediately to protect art.
   const far=(before.top>x.height+850 || before.bottom < -850);
   const requestsBeforeScroll=requested.length;
   const premature=far?requestsBeforeScroll:0;
   await page.locator('#street-story').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>{
    const s=document.querySelector('#big .ccab-people-worker')?.dataset.workerState;
    return s==='playing'||s==='rest'||s==='paused'||s==='failed';
   },null,{timeout:30000});
   const after=await page.evaluate(()=>{
    const w=document.querySelector('#big .ccab-people-worker');
    return {workerState:w?.dataset.workerState??null,cycles:w?.dataset.workerCycles??null,
      childSVG:!!w?.querySelector('svg'),size:w?.querySelector('svg')?.getAttribute('viewBox')||null,
      theme:document.documentElement.dataset.theme||null};
   });
   const entry={engine:x.engine,profile:x.profile,reducedMotion:x.motion,requestedBeforeScroll:requestsBeforeScroll,initialBounds:before,farBeforeScroll:far,premature,after,errors:pageErrors};
   if(premature||requested.length!==1||after.workerState==='failed'||!after.childSVG||pageErrors.length)
    entry.failure='Worker4 failed load, requested in far viewport, duplicate request or browser exception';
   if(x.motion==='reduce'&&after.workerState!=='rest')entry.failure='Reduced-motion should hold original rest frame';
   report.push(entry);console.log(JSON.stringify(entry));
   await context.close();
  }finally{await browser.close();}
 }
}finally{server.close();}
const output=resolve(root,'docs/optimization/lottie-worker4-lazy-qa-v1.json');
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify({cases:report,pass:report.every(x=>!x.failure)},null,2)+'\n');
if(report.some(x=>x.failure))process.exitCode=1;
