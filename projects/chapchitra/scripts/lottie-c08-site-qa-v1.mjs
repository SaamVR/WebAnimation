/** Browser integration gate for complete C08 logo: initial light/dark,
 * source URLs, cold decode, theme swaps, reduced motion, single runtime.
 * Local dist only; no hosted review generated.
 */
import {createServer} from 'node:http';
import {stat,readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join,dirname,extname} from 'node:path';
import {chromium,webkit} from 'playwright';
const root=resolve(import.meta.dirname,'..'),dist=resolve(root,'dist');
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
const srv=createServer(async(req,res)=>{
 try{
  const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let file=resolve(dist,'.'+p);
  if(file!==dist&&!file.startsWith(dist+'/')){res.writeHead(403).end();return;}
  if((await stat(file)).isDirectory())file=join(file,'index.html');
  res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');
  res.setHeader('Cache-Control','no-store');
  res.end(await readFile(file));
 }catch(e){res.writeHead(404).end(String(e.code||e.message));}
});
await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+srv.address().port;
const configs=[
 {engine:'chromium',profile:'desktop',reduced:false},
 {engine:'webkit',profile:'desktop',reduced:false},
 {engine:'chromium',profile:'mobile',reduced:true},
 {engine:'webkit',profile:'mobile',reduced:true}
];
const outcomes=[];
try{
 for(const cfg of configs){
  const browser=await (cfg.engine==='webkit'?webkit:chromium).launch({headless:true,...(cfg.engine==='chromium'?{executablePath:'/snap/bin/chromium',args:['--no-sandbox','--disable-gpu-sandbox']}: {})});
  try{
   const ctx=await browser.newContext({
    viewport:cfg.profile==='desktop'?{width:1440,height:900}:{width:390,height:844},
    reducedMotion:cfg.reduced?'reduce':'no-preference'
   });
   const page=await ctx.newPage(),errors=[],reqs=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('request',r=>{
    const u=r.url();if(u.includes('/assets/c08-final/')&&u.endsWith('.json'))reqs.push(u);
   });
   await page.goto(base+'/',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>!!window.__chapchitraC08?.hero,{timeout:20000});
   if(!cfg.reduced){
    await page.waitForFunction(()=>window.__chapchitraC08.hero.ready||window.__chapchitraC08.hero.failed,{timeout:35000});
   }else await page.waitForTimeout(550);
   const initial=await page.evaluate(()=>window.__chapchitraC08.hero);
   if(initial.failed)throw Error('C08 native logo failed: '+JSON.stringify(initial));
   if(!cfg.reduced&&!initial.ready)throw Error('C08 initial logo not ready');
   if(cfg.reduced&&reqs.length>0)throw Error('Reduced motion unnecessarily fetched C08 native JSON');
   await page.evaluate(()=>{document.documentElement.dataset.theme='dark';window.dispatchEvent(new Event('chapchitra:themechange'))});
   await page.waitForFunction(()=>window.__chapchitraC08?.hero?.theme==='dark',{timeout:10000});
   if(!cfg.reduced)await page.waitForFunction(()=>window.__chapchitraC08.hero.ready||window.__chapchitraC08.hero.failed,{timeout:30000});
   const dark=await page.evaluate(()=>window.__chapchitraC08.hero);
   if(dark.failed)throw Error('C08 dark logo decode failed: '+JSON.stringify(dark));
   await page.evaluate(()=>{document.documentElement.dataset.theme='light';window.dispatchEvent(new Event('chapchitra:themechange'))});
   await page.waitForFunction(()=>window.__chapchitraC08?.hero?.theme==='light',{timeout:10000});
   const again=await page.evaluate(()=>window.__chapchitraC08.hero);
   const runtimeScripts=await page.evaluate(()=>[...document.scripts].filter(s=>(s.src||'').includes('/motion/c01/vendor/lottie.min.js')).length);
   const duplicateJSON=reqs.filter((url,i)=>reqs.indexOf(url)!==i);
   const result={engine:cfg.engine,profile:cfg.profile,reduced:cfg.reduced,
    lightReady:initial.ready,darkReady:dark.ready,returnedTheme:again.theme,
    nativeJSONRequestCount:reqs.length,uniqueNativeJSONs:new Set(reqs).size,
    runtimeScripts,errors,duplicateJSON,variants:dark.variants,
    pass:!errors.length&&!duplicateJSON.length&&runtimeScripts<=1&&again.theme==='light'&&(!cfg.reduced?dark.ready:!reqs.length)};
   outcomes.push(result);console.log(JSON.stringify(result));
   await ctx.close();
  }catch(e){
   outcomes.push({engine:cfg.engine,profile:cfg.profile,reduced:cfg.reduced,pass:false,error:String(e.stack||e)});
   console.error('FAILED',cfg.engine,cfg.profile,String(e.message||e));
  }finally{await browser.close();}
 }
}finally{srv.close();}
const output=resolve(root,'docs/optimization/lottie-c08-site-qa-v1.json');
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify({sourceSHA:'3825c8d5e22d5489a4dd1d32d8b86a68f7701634',outcomes,pass:outcomes.every(x=>x.pass)},null,2)+'\n');
if(outcomes.some(x=>!x.pass))process.exitCode=1;
