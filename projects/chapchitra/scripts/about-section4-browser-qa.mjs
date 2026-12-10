// Focused actual native Lottie playback, independent of unrelated browser gates.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
const origin=process.env.CC_QA_ROOT||'http://127.0.0.1:4272';
const out=process.env.CC_QA_OUT||'perf-results/shared-stage-section4';
await mkdir(out,{recursive:true});
const ids=['value-01','value-02'], report=[];
const selector=id=>'#values [data-about-art="'+id+'"]';
async function scroll(page,id){
 await page.locator(selector(id)).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
}
async function waitState(page,id,state){
 await page.waitForFunction(({sel,state})=>document.querySelector(sel)?.dataset.valueMotion===state,{sel:selector(id),state},{timeout:25000});
}
async function state(page,id){
 return page.locator(selector(id)).evaluate(el=>{
  const host=el.querySelector('.ccab-value-lottie'), actor=window.lottie?.getRegisteredAnimations?.().find(a=>a.wrapper===host);
  const s=getComputedStyle(el), img=el.querySelector('.ccab-value-final');
  return {state:el.dataset.valueMotion,frame:actor?.currentFrame,frames:actor?.totalFrames,paused:actor?.isPaused,loop:actor?.loop,
   initMs:Number(el.dataset.initMs),hold:el.dataset.finalFrame,native:!!host?.querySelector('svg'),fallback:img?.complete&&img.naturalWidth>0&&getComputedStyle(img).visibility==='visible',
   background:s.backgroundColor,width:el.offsetWidth,height:el.offsetHeight};
 });
}
async function normal(browser,engine,profile,theme){
 const key=engine+'-'+profile.name+'-'+theme, context=await browser.newContext({viewport:profile.viewport,deviceScaleFactor:profile.dpr,hasTouch:profile.touch,colorScheme:theme,...(profile.name==='desktop'&&theme==='light'?{recordVideo:{dir:path.join(out,key+'-video'),size:{width:1280,height:800}}}:{})});
 const page=await context.newPage(),errors=[],requests={},bad=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('request',r=>{const u=new URL(r.url());if(u.pathname.includes('/assets/about/section4/'))requests[u.pathname]=(requests[u.pathname]||0)+1});
 page.on('response',r=>{if(r.url().includes('/assets/about/section4/')&&r.status()>=400)bad.push(r.url()+':'+r.status())});
 try{
  await page.goto(origin+'/about/',{waitUntil:'domcontentloaded'});
  await page.locator('#values [data-value-motion]').first().waitFor({state:'attached'});
  const geometry=await page.locator('#values').evaluate(el=>{
   const slots=[...el.querySelectorAll('[data-about-art]')],ring=el.querySelector('.ccab-ring');
   return {count:slots.length,unchanged:slots.slice(2).every(s=>!s.hasAttribute('data-value-motion')),ring:getComputedStyle(ring).animationName,gap:getComputedStyle(el).marginTop,overflow:document.documentElement.scrollWidth>innerWidth+1,theme:document.documentElement.dataset.theme,
    dimensions:slots.map(s=>[s.offsetWidth,s.offsetHeight]),seal:el.querySelector('.ccab-seal').offsetWidth};
  });
  assert.equal(geometry.count,4,key);assert.equal(geometry.unchanged,true,key);assert.equal(geometry.ring,'ccab-spin',key);assert.equal(geometry.gap,'20px',key);assert.equal(geometry.overflow,false,key);assert.equal(geometry.theme,theme,key);
  assert.ok(Math.abs(geometry.dimensions[0][0]/geometry.seal-380/420)<.02,key);
  const results=[];
  for(const id of ids){
   await scroll(page,id);
   await page.waitForFunction(sel=>['playing','complete'].includes(document.querySelector(sel)?.dataset.valueMotion),selector(id),{timeout:25000});
   let first=await state(page,id);
   assert.equal(first.native,true,key+' '+id);
   assert.equal(first.frames,150,key+' '+id);
   assert.equal(first.loop,false,key+' '+id);
   if(first.state==='playing'){
    await page.waitForTimeout(600);
    const second=await state(page,id);
    assert.ok(second.frame>first.frame||second.state==='complete',key+' '+id+' native frame advances');
    await page.locator(selector(id)).screenshot({path:path.join(out,key+'-'+id+'-motion.png')});
   }
   await waitState(page,id,'complete');
   const final=await state(page,id);
   assert.equal(final.hold,'149',key+' '+id);
   assert.equal(Math.round(final.frame),149,key+' '+id);
   assert.equal(final.paused,true,key+' '+id);
   assert.equal(final.background,id==='value-01'?'rgb(138, 80, 59)':'rgb(166, 162, 155)',key+' '+id);
   assert.ok(Number.isFinite(final.initMs),key+' '+id);
   await page.locator(selector(id)).screenshot({path:path.join(out,key+'-'+id+'-final.png')});
   results.push({id,first,final});
  }
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(400);
  for(const id of ids){await scroll(page,id);await page.waitForTimeout(300);const s=await state(page,id);assert.equal(s.state,'complete',key+' '+id+' no replay');assert.equal(Math.round(s.frame),149);}
  await page.locator('#values').screenshot({path:path.join(out,key+'-section.png')});
  for(const name of ['stories.json','bengal.json','stories-final.png','bengal-final.png'])assert.equal(requests['/assets/about/section4/'+name],1,key+' '+name+' fetched exactly once');
  assert.equal(await page.locator('script[src="/motion/c01/vendor/lottie.min.js"]').count(),1,key+' shared runtime');
  assert.deepEqual(errors,[],key);assert.deepEqual(bad,[],key);
  report.push({key,geometry,results,requests,pass:true});console.log(key+' PASS '+JSON.stringify(results.map(x=>({id:x.id,initMs:x.final.initMs,hold:x.final.frame}))));
 }finally{await context.close()}
}
async function fallback(browser,engine,reduced){
 const key=engine+(reduced?'-reduced':'-failed-json'),context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:reduced?'reduce':'no-preference'}),page=await context.newPage();
 let loads=0;
 page.on('request',r=>{if(r.url().includes('/assets/about/section4/')&&r.url().endsWith('.json'))loads++});
 if(!reduced)await page.route('**/assets/about/section4/stories.json',route=>route.abort());
 try{
  await page.goto(origin+'/about/',{waitUntil:'domcontentloaded'});
  await page.locator('#values [data-value-motion]').first().waitFor({state:'attached'});
  await scroll(page,ids[0]);
  for(const id of reduced?ids:[ids[0]]){
   await waitState(page,id,reduced?'reduced':'failed');
   await page.waitForFunction(sel=>{const img=document.querySelector(sel+' .ccab-value-final');return img?.complete&&img.naturalWidth>0},selector(id));
   const s=await state(page,id);assert.equal(s.fallback,true,key);assert.equal(s.native,false,key);
  }
  if(reduced)assert.equal(loads,0,key);
  report.push({key,loads,pass:true});console.log(key+' PASS');
 }finally{await context.close()}
}
const profiles=[{name:'desktop',viewport:{width:1440,height:1000},dpr:1.25,touch:false},{name:'tablet',viewport:{width:834,height:1112},dpr:1,touch:true},{name:'mobile',viewport:{width:390,height:844},dpr:1,touch:true}];
try{
 for(const [engine,launcher] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await launcher.launch({headless:true});
  try{
   for(const profile of profiles)for(const theme of ['light','dark'])await normal(browser,engine,profile,theme);
   await fallback(browser,engine,true);await fallback(browser,engine,false);
  }finally{await browser.close()}
 }
}finally{await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2))}
