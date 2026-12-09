import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile,copyFile,readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
const origin=(process.env.CC_C07_ROOT||'http://localhost:4173').replace(/\/$/,'');
const sha=process.env.CC_C07_SHA;
const out=resolve(process.env.CC_C07_OUT||'c07-evidence');
const reference=process.env.CC_C07_REFERENCE;
const asset='/assets/c07/chapchitra-c07.json',poster='/assets/c07/completed-package.png',runtime='/motion/c01/vendor/lottie.min.js';
const cache='chapchitra-c07-prefetch-75059b1acb217101';
const slot='#packing-animation-slot', stage=slot+' .cc-c07-stage';
const report={origin,sha,profiles:[],routes:[],visual:null,status:'RUNNING'};
await mkdir(out,{recursive:true});
const save=()=>writeFile(join(out,'report.json'),JSON.stringify(report,null,2));
const wait=(p,fn,arg,timeout=90000)=>p.waitForFunction(fn,arg,{timeout});
const nav=(p,r)=>p.goto(origin+r,{waitUntil:'domcontentloaded',timeout:90000});
const seen=p=>p.evaluate(()=>performance.getEntriesByType('resource').filter(x=>/chapchitra-c07\.json|\/lottie\.min\.js|completed-package\.png/.test(x.name)).map(x=>({name:x.name,transferSize:x.transferSize,encodedBodySize:x.encodedBodySize,decodedBodySize:x.decodedBodySize,duration:Math.round(x.duration)})));
async function startCheckout(p,{negative=false,prefetch=false}={}){
 await nav(p,'/product/?id=study-001');const add=p.locator('[data-add-to-bag="study-001"]').first();await add.waitFor({timeout:90000});await add.click({timeout:90000});
 await wait(p,()=>JSON.parse(sessionStorage.getItem('chapchitra-session-demo-bag-v1')||'[]').length>0);
 await nav(p,'/bag/');await p.locator('#bagItems [data-bag-row]').waitFor({timeout:90000});
 await p.getByRole('link',{name:'Proceed to checkout',exact:true}).click({timeout:90000});
 await p.waitForURL('**/checkout/',{timeout:90000});
 const form=p.locator('#purchaseCheckout'),submit=form.locator('button[type="submit"]');
 await form.waitFor({timeout:90000});
 if(negative){
  await submit.click({timeout:90000});await form.locator('#checkout-error-first').waitFor({timeout:30000});
  assert.equal(new URL(p.url()).pathname,'/checkout/');
  assert.equal(await p.locator(slot).count(),0);
  assert.equal(await p.evaluate(()=>sessionStorage.getItem('chapchitra-c07-pending-order-v1')),null);
 }
 for(const [n,v] of Object.entries({first:'Demo',last:'Customer',phone:'01712345678',email:'demo@example.test',area:'Demo area',address:'Fictional demo address',postcode:'1200'}))await form.locator('[name="'+n+'"]').fill(v,{timeout:90000});
 await form.locator('[name="district"]').selectOption('Dhaka');
 await form.locator('[name="terms"]').check();
 if(prefetch)await wait(p,k=>sessionStorage.getItem(k)?.length===345157,cache,30000);
 const entries=await seen(p);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'checkout overflow');
 return {form,submit,entries};
}
async function submitOrder(p,submit){
 await submit.click({timeout:90000});await p.waitForURL('**/order-confirmation/',{timeout:90000});
 const heading=p.getByRole('heading',{name:'Order Placed Successfully!',exact:true});
 await heading.waitFor({timeout:90000});
 assert.equal(await heading.evaluate(e=>getComputedStyle(e).visibility),'visible');
 assert.ok(await p.getByRole('heading',{name:'Delivery information',exact:true}).isVisible());
 assert.ok(await p.getByRole('link',{name:'Continue shopping',exact:true}).isVisible());
 const disclosure=p.getByText('This is a demonstration order. No payment was processed and no commercial order or delivery was created.',{exact:true}).filter({visible:true});assert.equal(await disclosure.count(),1);assert.ok(await disclosure.isVisible());
 assert.equal(await p.evaluate(()=>sessionStorage.getItem('chapchitra-c07-pending-order-v1')),null);
 const o=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('chapchitra-demo-order-v1')));
 assert.ok(o.reference.startsWith('CC-DEMO-'));assert.equal(o.payment,'cod');assert.equal(await p.evaluate(()=>JSON.parse(sessionStorage.getItem('chapchitra-session-demo-bag-v1')||'[]').length),0);
 return o.reference;
}
async function profile(browser,name,{width,height,theme='light',reduced=false,failAsset=false,record=false,negative=false}){
 const r={name,width,height,theme,reduced,failAsset,engine:browser.browserType().name(),browserVersion:browser.version(),status:'FAIL',errors:[],missing:[],writes:[],requests:[],console:[],consoleDetails:[]};
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<1000,isMobile:width<600,colorScheme:theme,reducedMotion:reduced?'reduce':'no-preference',serviceWorkers:'block',...(record?{recordVideo:{dir:out,size:{width:Math.min(width,960),height:Math.round(height*Math.min(width,960)/width)}}}:{})});
 const p=await ctx.newPage(), video=p.video();
 p.on('pageerror',e=>r.errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error'){r.console.push(m.text());r.consoleDetails.push({page:p.url(),message:m.text(),source:m.location()})}});
 p.on('request',req=>{const u=new URL(req.url());if(!['GET','HEAD','OPTIONS'].includes(req.method()))r.writes.push(req.method()+' '+u.pathname);if([asset,runtime,poster].includes(u.pathname))r.requests.push({path:u.pathname,document:new URL(p.url()||origin).pathname})});
 p.on('response',res=>{if(res.url().startsWith(origin)&&res.status()>=400&&!res.url().endsWith('/favicon.ico'))r.missing.push([res.status(),res.url()])});
 if(failAsset)await ctx.route('**/assets/c07/chapchitra-c07.json',route=>route.abort('failed'));
 try{
  if(negative){
   await nav(p,'/order-confirmation/');await p.getByText('No demonstration order has been placed.',{exact:true}).waitFor({timeout:90000});assert.equal(await p.locator(slot).count(),0);assert.equal(r.requests.filter(x=>x.path===asset).length,0);
   await nav(p,'/');await p.locator('#siteHeader').waitFor({timeout:90000});assert.equal(r.requests.filter(x=>x.path===asset).length,0);r.invalidDirectAndHome=true;
  }
  const c=await startCheckout(p,{negative,prefetch:!reduced&&!failAsset});r.checkoutResources=c.entries;
  if(record)await p.screenshot({path:join(out,name+'-checkout.png')});
  r.ref=await submitOrder(p,c.submit);
  assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),theme);
  r.immediateDetails=true;
  if(reduced||failAsset){
   await p.locator(slot+'[data-c07-state="fallback"] img').waitFor({timeout:90000});
   assert.ok(await p.locator(slot+' img').evaluate(i=>i.complete&&i.naturalWidth===512&&i.src.endsWith('/completed-package.png')));
   r.fallback=await p.locator(slot).getAttribute('data-c07-fallback');
   assert.equal(r.fallback,reduced?'reduced-motion':'animation-load-failed');
   assert.equal(await p.locator(stage+' svg').count(),0);
   if(reduced)assert.equal(r.requests.filter(x=>x.path===asset||x.path===runtime).length,0);
   await p.screenshot({path:join(out,name+'-fallback.png')});
  }else{
   await p.locator(slot+'[data-c07-state="playing"]').waitFor({timeout:90000});
   await p.locator(stage+' svg').waitFor({timeout:30000});
   const info=await p.evaluate(()=>{const s=document.querySelector('#packing-animation-slot .cc-c07-stage'),a=window.lottie.getRegisteredAnimations().filter(x=>x.wrapper===s||x.renderer?.svgElement?.parentNode===s);const box=s.getBoundingClientRect();return{count:a.length,frames:a[0]?.totalFrames,fps:a[0]?.frameRate,loop:a[0]?.loop,size:[box.width,box.height],svg:s.querySelector('svg').getAttribute('viewBox'),scroll:[innerWidth,document.documentElement.scrollWidth]}});
   assert.equal(info.count,1);assert.deepEqual([info.frames,info.fps,info.loop],[132,30,false]);assert.ok(Math.abs(info.size[0]-info.size[1])<2);assert.ok(info.scroll[1]<=info.scroll[0]+2);
   r.runtime=info;
   await wait(p,()=>{const s=document.querySelector('#packing-animation-slot .cc-c07-stage');return window.lottie?.getRegisteredAnimations().some(a=>(a.wrapper===s||a.renderer?.svgElement?.parentNode===s)&&a.currentFrame>=103)},null,15000);
   await p.screenshot({path:join(out,name+'-packing.png')});
   await p.locator(slot+'[data-c07-state="complete"]').waitFor({state:'attached',timeout:30000});
   await wait(p,()=>document.querySelector('#packing-animation-slot').getBoundingClientRect().height<2,null,10000);
   r.metrics=await p.locator(slot).evaluate(e=>({...e.dataset}));
   r.confirmResources=await seen(p);
   assert.equal(r.metrics.c07Plays,'1');assert.equal(r.metrics.c07AssetBytes,'345157');assert.equal(r.metrics.c07AssetSource,'checkout-prefetch');
   assert.equal(r.requests.filter(x=>x.path===asset).length,1,'duplicate JSON network request');
   assert.equal(await p.locator(stage+' svg').count(),0);
   assert.equal(await p.evaluate(()=>window.lottie.getRegisteredAnimations().filter(a=>a.wrapper===document.querySelector('#packing-animation-slot .cc-c07-stage')).length),0);
   await p.screenshot({path:join(out,name+'-confirmation.png')});
   await p.reload({waitUntil:'domcontentloaded',timeout:90000});
   await p.locator(slot+'[data-c07-state="check"]').waitFor({timeout:90000});
   assert.equal(await p.locator(stage+' svg').count(),0);
   assert.equal(r.requests.filter(x=>x.path===asset).length,1);r.refreshNoReplay=true;
   await p.getByRole('link',{name:'Continue shopping',exact:true}).click({timeout:90000});await p.waitForURL('**/shop/',{timeout:90000});
   await p.locator('#siteHeader').waitFor({timeout:90000});await p.locator('#shopProducts .product-card').first().waitFor({timeout:90000});
   await p.goBack({waitUntil:'domcontentloaded',timeout:90000});
   await p.getByRole('heading',{name:'Order Placed Successfully!',exact:true}).waitFor({timeout:90000});
   assert.equal(await p.locator(stage+' svg').count(),0);r.backNoReplay=true;
  }
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'confirmation overflow');
  assert.deepEqual(r.writes,[]);assert.deepEqual(r.errors,[]);assert.deepEqual(r.missing,[]);
  // Failed asset scenario intentionally produces a resource error; all JS errors are still forbidden.
  r.unexpectedConsole=r.console.filter(x=>!/favicon\.ico|Failed to load resource.*404/.test(x)&&!(failAsset&&/Failed to load resource|net::ERR_FAILED/i.test(x)));
  assert.deepEqual(r.unexpectedConsole,[]);
  r.status='PASS';
 }catch(e){r.error=String(e.stack||e);await p.screenshot({path:join(out,name+'-failure.png')}).catch(()=>{})}
 finally{
  await ctx.close();
  if(video){try{const f=await video.path();await copyFile(f,join(out,name+'-checkout-c07.webm'));r.video=name+'-checkout-c07.webm'}catch(e){r.videoError=e.message}}
  report.profiles.push(r);await save();console.log('C07_PROFILE',name,r.status,r.error||JSON.stringify(r.metrics||{fallback:r.fallback}));
 }
}
function score(actual,ref){
 let pa=0,pr=0,intersection=0,union=0,error=0;
 for(let i=0;i<actual.length;i+=4){const a=actual[i+3],b=ref[i+3],ma=a>24,mb=b>24;pa+=ma;pr+=mb;intersection+=ma&&mb;union+=ma||mb;
  if(ma||mb){for(let j=0;j<3;j++)error+=Math.abs(actual[i+j]*a/255-ref[i+j]*b/255);error+=Math.abs(a-b)}}
 return{actualPixels:pa,referencePixels:pr,alphaIoU:union?Number((intersection/union).toFixed(4)):1,meanPremultipliedError:union?Number((error/(union*4)).toFixed(2)):0};
}
async function visual(browser){
 if(!reference)return {status:'NOT_RUN',reason:'Original offline reference path unavailable'};
 const ctx=await browser.newContext({viewport:{width:512,height:512},reducedMotion:'no-preference',deviceScaleFactor:1});
 const p=await ctx.newPage();
 const frames=[0,14,23,30,38,43,49,57,69,82,93,111,125,129,130,131];
 try{
  const c=await startCheckout(p,{prefetch:true});await submitOrder(p,c.submit);
  await p.locator(slot+'[data-c07-state="playing"]').waitFor({timeout:90000});
  const actual=await p.evaluate(frames=>{const s=document.querySelector('#packing-animation-slot .cc-c07-stage');const a=window.lottie.getRegisteredAnimations().find(a=>a.wrapper===s||a.renderer?.svgElement?.parentNode===s);if(!a)throw Error('Integrated Lottie actor missing');a.pause();return frames.map(f=>{a.goToAndStop(f,true);const svg=s.querySelector('svg').cloneNode(true);svg.setAttribute('width','512');svg.setAttribute('height','512');svg.removeAttribute('style');return new XMLSerializer().serializeToString(svg)})},frames);
  // Capture embedded-image frames in the live actor document, where Lottie's image resources remain valid.
  await p.evaluate(()=>{const s=document.querySelector('#packing-animation-slot .cc-c07-stage');document.body.append(s);s.style.cssText='position:fixed!important;inset:0!important;width:512px!important;height:512px!important;visibility:visible!important;display:block!important;overflow:hidden!important;background:transparent!important;z-index:999999!important';s.querySelector('svg').style.cssText='width:512px;height:512px;display:block';document.documentElement.style.setProperty('background','transparent','important');document.body.style.setProperty('background','transparent','important');for(const child of document.body.children)if(child!==s)child.style.setProperty('display','none','important')});
  const live={};for(const f of [93,111,125,130,131]){await p.evaluate(async f=>{const s=document.querySelector('.cc-c07-stage');const a=window.lottie.getRegisteredAnimations().find(a=>a.wrapper===s||a.renderer?.svgElement?.parentNode===s);a.goToAndStop(f,true);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},f);live[f]=await p.screenshot({omitBackground:true})}
  await p.close();
  const ref=await ctx.newPage({reducedMotion:'reduce'});await ref.emulateMedia({reducedMotion:'reduce'});await ref.goto(pathToFileURL(reference).href);
  const originals=await ref.evaluate(frames=>frames.map(f=>{const svg=renderFrame(f).cloneNode(true);svg.setAttribute('width','512');svg.setAttribute('height','512');return new XMLSerializer().serializeToString(svg)}),frames);await ref.close();
  const capture=await ctx.newPage();
  const png=async(svg)=>{await capture.setContent('<!doctype html><html><head><style>html,body{margin:0;padding:0;background:transparent}svg{display:block;width:512px;height:512px}</style></head><body>'+svg+'</body></html>',{waitUntil:'load'});return capture.screenshot({omitBackground:true})};
  const cells=[],scores=[],tile=170,cols=4,rowH=tile*2+28;
  for(let i=0;i<frames.length;i++){
   const f=frames[i],a=live[f]||await png(actual[i]),b=await png(originals[i]);
   const ar=await sharp(a).ensureAlpha().raw().toBuffer(),br=await sharp(b).ensureAlpha().raw().toBuffer(),s=score(ar,br);scores.push({frame:f,...s});
   await writeFile(join(out,'frame-'+String(f).padStart(3,'0')+'-integrated.png'),a);
   const x=(i%cols)*tile,y=Math.floor(i/cols)*rowH;
   cells.push({input:await sharp(a).resize(tile,tile).png().toBuffer(),left:x,top:y+24});
   cells.push({input:await sharp(b).resize(tile,tile).png().toBuffer(),left:x,top:y+24+tile});
   cells.push({input:Buffer.from('<svg width="'+tile+'" height="24"><text x="5" y="17" font-size="12" fill="#293D2D">Frame '+f+' · actual / reference</text></svg>'),left:x,top:y});
  }
  await sharp({create:{width:cols*tile,height:Math.ceil(frames.length/cols)*rowH,channels:4,background:'#F6F7F5'}}).composite(cells).png().toFile(join(out,'c07-integrated-reference-contact-sheet.png'));
  const final=scores.filter(s=>s.frame>=130);
  assert.ok(final.every(s=>s.actualPixels===0&&s.referencePixels===0),'final frame is not transparent');
  const differences=scores.filter(s=>s.frame<130&&(s.alphaIoU<.93||s.meanPremultipliedError>14));
  return {status:differences.length?'FAIL':'PASS',scores,differences,contactSheet:'c07-integrated-reference-contact-sheet.png'};
 }catch(e){return {status:'FAIL',error:String(e.stack||e)}}finally{await ctx.close()}
}
let chrome,wk;
try{
 if(!/^[a-f0-9]{40}$/.test(sha||''))throw Error('Exact CC_C07_SHA required');
 const h=await(await fetch(origin+'/_cc_local_health',{signal:AbortSignal.timeout(8000)})).json();assert.equal(h.sha,sha);assert.equal(h.service,'chapchitra-local');report.pid=h.pid;
 const rel=await(await fetch(origin+'/releases/'+sha+'/release.json')).json();assert.equal(rel.sourceSHA,sha);
 for(const route of ['/','/shop/','/product/?id=study-001','/artists-edit/','/journal/','/about/','/bag/','/favorites/','/account/','/checkout/','/order-confirmation/']){const r=await fetch(origin+route,{signal:AbortSignal.timeout(12000)});report.routes.push({route,status:r.status});assert.equal(r.status,200,route)}
 const ab=await fetch(origin+asset);const bytes=Buffer.from(await ab.arrayBuffer());assert.equal(bytes.length,345157);assert.equal(createHash('sha256').update(bytes).digest('hex'),'75059b1acb217101d3f28735aed2e21e4eb19d1917034b518940b8718961c61d');
 report.assetBytes=bytes.length;report.assetHeaderLength=ab.headers.get('content-length');
 await save();
 chrome=await chromium.launch({headless:true});wk=await webkit.launch({headless:true});
 await profile(chrome,'desktop-light',{width:1440,height:900,theme:'light',record:true,negative:true});
 await profile(wk,'tablet-webkit-dark',{width:834,height:1194,theme:'dark'});
 await profile(chrome,'mobile-dark',{width:390,height:844,theme:'dark',record:true});
 await profile(chrome,'reduced-mobile',{width:390,height:844,theme:'light',reduced:true});
 await profile(chrome,'failed-asset-desktop',{width:1440,height:900,theme:'dark',failAsset:true});
 report.visual=await visual(chrome);console.log('C07_VISUAL',JSON.stringify(report.visual));
 report.status=report.profiles.every(x=>x.status==='PASS')&&report.visual.status==='PASS'?'PASS':'FAIL';await save();
 if(report.status!=='PASS')process.exitCode=2;
}catch(e){report.status='FAIL';report.fatal=String(e.stack||e);await save();console.error(e);process.exitCode=3}
finally{await chrome?.close();await wk?.close()}
