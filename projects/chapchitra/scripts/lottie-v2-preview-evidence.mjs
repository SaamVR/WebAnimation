/**
 * V2 side-by-side first/mid/final source-vs-build visual evidence.
 * Uses approved masters retained on SAMVR; never modifies owner source.
 */
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,extname} from 'node:path';
import sharp from 'sharp';
import {chromium} from 'playwright';
const app=resolve(import.meta.dirname,'..'),dist=resolve(app,'dist');
const originalDir=resolve(process.env.CHAPCHITRA_V2_EVIDENCE_DIR||'/mnt/samvr-boot/tmp/chapchitra-lottie-v2-evidence-20261213','original');
const pairs=[
 {name:'worker4-people',asset:'about/worker4-people.json'},
 {name:'monochrome-book',asset:'c05/icon01-final.json'},
 {name:'art7-worker5-v21',asset:'about/section5/art7-worker5.json'}
];
const html='<html><head><style>body{margin:0;display:flex;gap:20px;background:white}.slot{width:380px;height:380px;overflow:visible}</style></head><body><div class="slot" id="master"></div><div class="slot" id="v2"></div><script src="/motion/c01/vendor/lottie.min.js"></script></body></html>';
const mime={'.js':'text/javascript','.json':'application/json'};
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/compare'){res.setHeader('Content-Type','text/html');res.end(html);return;}
  let target;
  if(url.pathname.startsWith('/original/'))target=resolve(originalDir,'.'+url.pathname.slice('/original'.length));
  else target=resolve(dist,'.'+url.pathname);
  if(!target.startsWith(dist+'/')&&!target.startsWith(originalDir+'/')){res.writeHead(403).end();return;}
  res.setHeader('Content-Type',mime[extname(target)]||'application/octet-stream');
  res.end(await readFile(target));
 }catch(e){res.writeHead(404).end(String(e));}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port,out=resolve(app,'docs/optimization/evidence/v2');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});const report=[];
try{
 for(const pair of pairs){
  const context=await browser.newContext({viewport:{width:800,height:420},deviceScaleFactor:1});
  const page=await context.newPage();await page.goto(base+'/compare');
  const frames=await page.evaluate(async asset=>{
   const [original,candidate]=await Promise.all(['/original/'+asset,'/assets/'+asset].map(async p=>(await fetch(p)).json()));
   const load=(id,animationData)=>new Promise((yes,no)=>{
    const x=lottie.loadAnimation({container:document.getElementById(id),renderer:'svg',
     autoplay:false,loop:false,animationData,rendererSettings:{preserveAspectRatio:'xMidYMid meet',progressiveLoad:false}});
    x.addEventListener('DOMLoaded',()=>yes(x));x.addEventListener('data_failed',()=>no(Error('Lottie asset failed '+id)));if(x.isLoaded)yes(x);
   });
   window.__v2Pair=await Promise.all([load('master',original),load('v2',candidate)]);
   if(original.fr!==candidate.fr||original.ip!==candidate.ip||original.op!==candidate.op)throw Error('Timing not identical');
   return original.op-original.ip;
  },pair.asset);
  for(const frame of [...new Set([0,Math.floor((frames-1)/2),frames-1])]){
   await page.evaluate(f=>window.__v2Pair.forEach(a=>a.goToAndStop(f,true)),frame);
   const [left,right]=await Promise.all(['master','v2'].map(id=>page.locator('#'+id).screenshot({animations:'disabled'})));
   const [aa,bb]=await Promise.all([sharp(left).ensureAlpha().raw().toBuffer(),sharp(right).ensureAlpha().raw().toBuffer()]);
   if(!aa.equals(bb))throw Error(pair.name+' frame '+frame+' is NOT pixel-identical');
   const label='<svg xmlns="http://www.w3.org/2000/svg" width="780" height="26"><rect width="780" height="26" fill="#fff"/><text x="8" y="19" font-family="Arial,sans-serif" font-size="16" fill="#222">Approved original</text><text x="410" y="19" font-family="Arial,sans-serif" font-size="16" fill="#222">V2 lossless derivative — exact pixels</text></svg>';
   const image=await sharp({create:{width:780,height:418,channels:4,background:'#fff'}})
    .composite([{input:Buffer.from(label),top:0,left:0},{input:left,top:28,left:0},{input:right,top:28,left:400}]).png().toBuffer();
   const p=resolve(out,pair.name+'-frame-'+frame+'.png');await writeFile(p,image);
   report.push({asset:pair.name,frame,pixelsEqual:true,path:'docs/optimization/evidence/v2/'+pair.name+'-frame-'+frame+'.png'});
   console.log(pair.name,'frame',frame,'pixel exact',image.length,'bytes');
  }
  await context.close();
 }
}finally{await browser.close();server.close();}
await writeFile(resolve(app,'docs/optimization/v2-preview-register.json'),JSON.stringify(report,null,2)+'\n');
