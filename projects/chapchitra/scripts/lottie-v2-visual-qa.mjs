// Native SVG frame equivalence for isolated V2 candidates, no source mutations.
import {createServer} from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium,webkit} from 'playwright';
import sharp from 'sharp';
const root=path.resolve(import.meta.dirname,'../dist'), out=path.join(root,'qa/v2');
const server=createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/compare'){res.setHeader('Content-Type','text/html');res.end('<style>body{margin:0;display:flex;background:#fff}.slot{width:320px;height:320px;flex:none}</style><div class="slot" id="a"></div><div class="slot" id="b"></div><script src="/motion/c01/vendor/lottie.min.js"></script>');return;}
 const p=path.resolve(root,'.'+url.pathname);
 if(!p.startsWith(root+'/')){res.writeHead(403).end();return;}
 res.setHeader('Content-Type',p.endsWith('.js')?'text/javascript':p.endsWith('.json')?'application/json':'application/octet-stream');res.end(await fs.readFile(p));
 }catch(e){res.writeHead(404).end(String(e));}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const files=(process.env.V2_EXTRA?.split(',')?.filter(Boolean)||['about/worker4-people.json','c05/icon01-final.json','about/section5/art7-worker5.json','c01/icon-03-delivery-v2.json']);
const results=[];
try{
 for(const [engine,launcher] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await launcher.launch({headless:true});
 try{for(const file of files.filter(f=>!process.env.V2_FILE||f.includes(process.env.V2_FILE)))for(const mode of (process.env.V2_MODES||'flat').split(',')){
  const context=await browser.newContext({viewport:{width:680,height:340},deviceScaleFactor:1});
  const page=await context.newPage();const result={engine,file,mode,samples:[],pass:false};
  try{
   await page.goto(base+'/compare');
   const frames=await page.evaluate(async({file,mode})=>{
    const data=await Promise.all(['/assets/'+file,'/qa/v2/'+mode+'/'+file].map(async p=>(await fetch(p)).json()));
    const load=(id,animationData)=>new Promise((resolve,reject)=>{
     const actor=lottie.loadAnimation({container:document.getElementById(id),renderer:'svg',autoplay:false,loop:false,animationData,rendererSettings:{progressiveLoad:false}});
     actor.addEventListener('DOMLoaded',()=>resolve(actor));actor.addEventListener('data_failed',()=>reject(Error(id)));if(actor.isLoaded)resolve(actor);
    });
    window.actors=await Promise.all([load('a',data[0]),load('b',data[1])]);return data[0].op-data[0].ip;
   },{file,mode});
   const selected=process.env.V2_ALL==='1'?Array.from({length:2*frames-1},(_,i)=>i/2):Array.from({length:21},(_,i)=>Math.min(frames-1,i*(frames-1)/20));
   for(const frame of selected){
    await page.evaluate(f=>actors.forEach(a=>a.goToAndStop(f,true)),frame);
    const [a,b]=await Promise.all(['a','b'].map(async id=>sharp(await page.locator('#'+id).screenshot()).ensureAlpha().raw().toBuffer()));
    let changed=0,max=0,sum=0,sq=0,edge=0;let sa=0,sb=0,saa=0,sbb=0,sab=0;for(let i=0;i<a.length;i+=4){let d=0;for(let k=0;k<4;k++)d=Math.max(d,Math.abs(a[i+k]-b[i+k]));if(d)changed++;max=Math.max(max,d);sum+=d;sq+=d*d;const la=(a[i]+a[i+1]+a[i+2])/3,lb=(b[i]+b[i+1]+b[i+2])/3;sa+=la;sb+=lb;saa+=la*la;sbb+=lb*lb;sab+=la*lb;if(i>=4&&i%1280!==0){const pa=(a[i-4]+a[i-3]+a[i-2])/3,pb=(b[i-4]+b[i-3]+b[i-2])/3;edge+=Math.abs(Math.abs(la-pa)-Math.abs(lb-pb));}}
    const n=a.length/4,ma=sa/n,mb=sb/n,va=saa/n-ma*ma,vb=sbb/n-mb*mb,cov=sab/n-ma*mb;const globalSSIM=((2*ma*mb+6.5025)*(2*cov+58.5225))/((ma*ma+mb*mb+6.5025)*(va+vb+58.5225));result.samples.push({frame,changed,max,mean:sum/n,rmse:Math.sqrt(sq/n),affectedPct:100*changed/n,globalSSIM,edgeMean:edge/n});
   }
   result.pass=result.samples.every(x=>x.max===0);
  }catch(e){result.error=String(e);}
  finally{await context.close();}
  results.push(result);await fs.writeFile(path.join(out,process.env.V2_REPORT||'visual-report-extended.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify({engine,file,mode,pass:result.pass,samples:result.samples.length,max:Math.max(0,...result.samples.map(x=>x.max)),changed:Math.max(0,...result.samples.map(x=>x.changed)),error:result.error}));
 }}finally{await browser.close();}
 }
}finally{server.close();}
