// Focused Section 4 native playback, replay, viewport pause, spacing and responsive verification.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
const origin=process.env.CC_QA_ROOT||'http://127.0.0.1:4272',out=process.env.CC_QA_OUT||'perf-results/shared-stage-section4';
await mkdir(out,{recursive:true});
const ids=['value-01','value-02','value-04'],report=[];
const sel=id=>'#values [data-about-art="'+id+'"]';
const scroll=(page,id)=>page.locator(sel(id)).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
const waitState=(page,id,state)=>page.waitForFunction(({s,state})=>document.querySelector(s)?.dataset.valueMotion===state,{s:sel(id),state},{timeout:30000});
const waitCycles=(page,id,n)=>page.waitForFunction(({s,n})=>Number(document.querySelector(s)?.dataset.valueCycles)>=n,{s:sel(id),n},{timeout:35000});
async function snapshot(page,id){
 return page.locator(sel(id)).evaluate(el=>{
  const host=el.querySelector('.ccab-value-lottie'),a=window.lottie?.getRegisteredAnimations?.().find(x=>x.wrapper===host),img=el.querySelector('.ccab-value-final');
  return {state:el.dataset.valueMotion,cycles:Number(el.dataset.valueCycles),frame:a?.currentFrame,frames:a?.totalFrames,direction:a?.playDirection,paused:a?.isPaused,loop:a?.loop,
   initMs:Number(el.dataset.initMs),hold:el.dataset.finalFrame,native:!!host?.querySelector('svg'),fallback:img?.complete&&img.naturalWidth>0,visible:getComputedStyle(host).opacity,background:getComputedStyle(el).backgroundColor};
 });
}
async function normal(browser,engine,profile,theme){
 const key=engine+'-'+profile.name+'-'+theme,context=await browser.newContext({viewport:profile.viewport,deviceScaleFactor:profile.dpr,hasTouch:profile.touch,colorScheme:theme,...(profile.name==='desktop'&&theme==='light'?{recordVideo:{dir:path.join(out,key+'-video'),size:{width:1280,height:800}}}:{})});
 const page=await context.newPage(),errors=[],requests={},bad=[];page.on('pageerror',e=>errors.push(String(e)));
 page.on('request',r=>{const p=new URL(r.url()).pathname;if(p.includes('/assets/about/section4/'))requests[p]=(requests[p]||0)+1});
 page.on('response',r=>{if(r.url().includes('/assets/about/section4/')&&r.status()>=400)bad.push(r.url())});
 try{
  await page.goto(origin+'/about/',{waitUntil:'domcontentloaded'});
  await page.locator('#values [data-value-motion]').first().waitFor({state:'attached'});
  const geometry=await page.locator('#values').evaluate(el=>{
   const slots=[...el.querySelectorAll('[data-about-art]')],ring=el.querySelector('.ccab-ring'),a=getComputedStyle(el,'::before'),b=getComputedStyle(el.nextElementSibling,'::before');
   return {count:slots.length,unchanged:!slots[2].hasAttribute('data-value-motion'),ring:getComputedStyle(ring).animationName,gap:getComputedStyle(el).marginTop,
    white:[a.backgroundColor,b.backgroundColor],strips:[a.height,b.height],overflow:document.documentElement.scrollWidth>innerWidth+1,theme:document.documentElement.dataset.theme,dimensions:slots.map(s=>[s.offsetWidth,s.offsetHeight]),seal:el.querySelector('.ccab-seal').offsetWidth};
  });
  assert.equal(geometry.count,4,key);assert.equal(geometry.unchanged,true,key);assert.equal(geometry.ring,'ccab-spin',key);assert.equal(geometry.gap,'20px',key);assert.equal(geometry.overflow,false,key);assert.equal(geometry.theme,theme,key);
  assert.deepEqual(geometry.white,['rgb(246, 247, 245)','rgb(246, 247, 245)'],key);assert.deepEqual(geometry.strips,['20px','25px'],key);
  assert.ok(Math.abs(geometry.dimensions[0][0]/geometry.seal-380/420)<.02,key);
  const results=[];
  for(const id of ids){
   await scroll(page,id);await waitState(page,id,'playing');
   const first=await snapshot(page,id);assert.equal(first.native,true,key+id);assert.equal(first.frames,150,key+id);assert.equal(first.loop,false,key+id);
   const dir=id==='value-04'?-1:1;assert.equal(first.direction,dir,key+id);
   await page.waitForTimeout(350);const second=await snapshot(page,id);
   assert.ok((second.frame-first.frame)*dir>0||second.cycles>first.cycles,key+id+' advances');
   if(profile.name==='desktop'&&id==='value-01'){
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await waitState(page,id,'paused');
    const paused=await snapshot(page,id);await page.waitForTimeout(300);assert.equal((await snapshot(page,id)).frame,paused.frame,key+' offscreen pause');
    await scroll(page,id);await waitState(page,id,'playing');
   }
   await waitCycles(page,id,1);const ending=await snapshot(page,id);assert.equal(ending.hold,id==='value-04'?'0':'149',key+id);
   await waitState(page,id,'playing');await waitCycles(page,id,2);
   const final=await snapshot(page,id);assert.equal(final.background,id==='value-01'?'rgb(138, 80, 59)':id==='value-02'?'rgb(166, 162, 155)':'rgb(110, 82, 63)',key+id);assert.ok(Number.isFinite(final.initMs),key+id);
   await page.locator(sel(id)).screenshot({path:path.join(out,key+'-'+id+'-replay.png')});results.push({id,first,ending,final});
   // Desktop slots play concurrently. Leave and return after completion to start a fresh visit for the next slot.
   await waitState(page,id,'complete');await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(250);
  }
  await scroll(page,ids[0]);await waitState(page,ids[0],'playing');assert.equal((await snapshot(page,ids[0])).cycles,0,key+' re-entry replays');
  await page.locator('#values').screenshot({path:path.join(out,key+'-section.png')});
  for(const name of ['stories.json','bengal.json','packaging.json','stories-final.png','bengal-final.png','packaging-final.png'])assert.equal(requests['/assets/about/section4/'+name],1,key+' '+name+' fetched once');
  assert.equal(await page.locator('script[src="/motion/c01/vendor/lottie.min.js"]').count(),1,key+' shared runtime');assert.deepEqual(errors,[],key);assert.deepEqual(bad,[],key);
  report.push({key,geometry,results,requests,pass:true});console.log(key+' PASS '+JSON.stringify(results.map(x=>({id:x.id,initMs:x.final.initMs,hold:x.ending.hold,cycles:x.final.cycles}))));
 }finally{await context.close()}
}
async function fallback(browser,engine,reduced){
 const key=engine+(reduced?'-reduced':'-failed-json'),context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:reduced?'reduce':'no-preference'}),page=await context.newPage();let loads=0;
 page.on('request',r=>{if(r.url().includes('/assets/about/section4/')&&r.url().endsWith('.json'))loads++});
 if(!reduced)await page.route('**/assets/about/section4/packaging.json',r=>r.abort());
 try{
  await page.goto(origin+'/about/',{waitUntil:'domcontentloaded'});await page.locator('#values [data-value-motion]').first().waitFor({state:'attached'});
  for(const id of reduced?ids:['value-04']){
   await scroll(page,id);await waitState(page,id,reduced?'reduced':'failed');
   await page.waitForFunction(s=>{const img=document.querySelector(s+' .ccab-value-final');return img?.complete&&img.naturalWidth>0},sel(id));
   const a=await snapshot(page,id);assert.equal(a.fallback,true,key);assert.equal(a.native,false,key);
  }
  if(reduced)assert.equal(loads,0,key);report.push({key,loads,pass:true});console.log(key+' PASS');
 }finally{await context.close()}
}
const profiles=[{name:'desktop',viewport:{width:1440,height:1000},dpr:1.25,touch:false},{name:'tablet',viewport:{width:834,height:1112},dpr:1,touch:true},{name:'mobile',viewport:{width:390,height:844},dpr:1,touch:true}];
try{
 for(const [engine,launcher] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await launcher.launch({headless:true});try{
   for(const profile of profiles)for(const theme of ['light','dark'])await normal(browser,engine,profile,theme);
   await fallback(browser,engine,true);await fallback(browser,engine,false);
  }finally{await browser.close()}
 }
}finally{await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2))}
