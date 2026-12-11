// Native replay QA: all three supplied assets; geometry and white strips;
// verify two automatic cycles without clicking, pause, fallbacks, no requests duplicated.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
const origin=process.env.CC_QA_ROOT||'http://127.0.0.1:4272';
const out=process.env.CC_QA_OUT||'perf-results/shared-stage-section4';
await mkdir(out,{recursive:true});
const ids=['value-01','value-02','value-04'], report=[];
const selector=id=>'#values [data-about-art="'+id+'"]';
const wait=(page,fn,arg)=>page.waitForFunction(fn,arg,{timeout:25000});
async function scroll(page,id){await page.locator(selector(id)).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))}
async function state(page,id){return page.locator(selector(id)).evaluate(el=>{
 const host=el.querySelector('.ccab-value-lottie'),actor=window.lottie?.getRegisteredAnimations?.().find(a=>a.wrapper===host),img=el.querySelector('.ccab-value-final');
 return {state:el.dataset.valueMotion,cycles:Number(el.dataset.valueCycles),frame:actor?.currentFrame,frames:actor?.totalFrames,paused:actor?.isPaused,loop:actor?.loop,direction:actor?.playDirection,initMs:Number(el.dataset.initMs),hold:el.dataset.finalFrame,native:!!host?.querySelector('svg'),fallback:img?.complete&&img.naturalWidth>0&&getComputedStyle(img).visibility==='visible',background:getComputedStyle(el).backgroundColor,width:el.offsetWidth,height:el.offsetHeight};
})}
async function normal(browser,engine,profile,theme){
 const key=engine+'-'+profile.name+'-'+theme,context=await browser.newContext({viewport:profile.viewport,deviceScaleFactor:profile.dpr,hasTouch:profile.touch,colorScheme:theme,...(profile.name==='desktop'&&theme==='light'?{recordVideo:{dir:path.join(out,key+'-video'),size:{width:1280,height:800}}}:{})});
 const page=await context.newPage(),errors=[],requests={},bad=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('request',r=>{const u=new URL(r.url());if(u.pathname.includes('/assets/about/section4/'))requests[u.pathname]=(requests[u.pathname]||0)+1});
 page.on('response',r=>{if(r.url().includes('/assets/about/section4/')&&r.status()>=400)bad.push(r.url()+':'+r.status())});
 try{
  await page.goto(origin+'/about/',{waitUntil:'domcontentloaded'});
  await page.locator('#values [data-value-motion]').first().waitFor({state:'attached'});
  const geometry=await page.locator('#values').evaluate(el=>{
   const slots=[...el.querySelectorAll('[data-about-art]')],ring=el.querySelector('.ccab-ring'),top=getComputedStyle(el,'::before'),bottom=getComputedStyle(el.nextElementSibling,'::before');
   return {count:slots.length,unchanged:!slots[2].hasAttribute('data-value-motion'),ring:getComputedStyle(ring).animationName,gap:getComputedStyle(el).marginTop,overflow:document.documentElement.scrollWidth>innerWidth+1,theme:document.documentElement.dataset.theme,dimensions:slots.map(s=>[s.offsetWidth,s.offsetHeight]),seal:el.querySelector('.ccab-seal').offsetWidth,top:top.backgroundColor,bottom:bottom.backgroundColor,topHeight:top.height,bottomHeight:bottom.height};
  });
  assert.equal(geometry.count,4,key);assert.equal(geometry.unchanged,true,key);assert.equal(geometry.ring,'ccab-spin',key);assert.equal(geometry.gap,'20px',key);assert.equal(geometry.overflow,false,key);assert.equal(geometry.theme,theme,key);
  assert.equal(geometry.top,'rgb(246, 247, 245)',key);assert.equal(geometry.bottom,geometry.top,key);assert.equal(geometry.topHeight,'20px',key);assert.equal(geometry.bottomHeight,'20px',key);
  assert.ok(Math.abs(geometry.dimensions[0][0]/geometry.seal-380/420)<.02,key);
  assert.ok(Math.abs(geometry.dimensions[3][0]-geometry.dimensions[3][1])<=1,key);
  const results=[];
  for(const id of ids){
   await scroll(page,id);
   await wait(page,sel=>document.querySelector(sel)?.dataset.valueMotion==='playing',selector(id));
   let first=await state(page,id);
   assert.equal(first.native,true,key+' '+id);assert.equal(first.frames,id==='value-04'?132:150,key+' '+id);assert.equal(first.loop,false,key+' '+id);
   const reverse=false;
   assert.equal(first.direction,reverse?-1:1,key+' '+id);
   await wait(page,({sel,frame,reverse})=>{const el=document.querySelector(sel),a=window.lottie?.getRegisteredAnimations?.().find(x=>x.wrapper===el?.querySelector('.ccab-value-lottie'));return el?.dataset.valueMotion==='playing'&&a&&(reverse?a.currentFrame<frame-3:a.currentFrame>frame+3)},{sel:selector(id),frame:first.frame,reverse});
   await page.locator(selector(id)).screenshot({path:path.join(out,key+'-'+id+'-motion.png'),animations:'allow'});
   await wait(page,({sel,n})=>{const e=document.querySelector(sel);return e?.dataset.valueMotion==='complete'&&Number(e.dataset.valueCycles)>=n},{sel:selector(id),n:first.cycles+1});
   const final=await state(page,id);
   assert.equal(final.hold,id==='value-04'?'131':'149',key+' '+id);assert.equal(Math.round(final.frame),id==='value-04'?131:149,key+' '+id);assert.equal(final.paused,true,key+' '+id);
   assert.equal(final.background,id==='value-01'?'rgb(138, 80, 59)':id==='value-02'?'rgb(166, 162, 155)':'rgb(110, 82, 63)',key+' '+id);
   assert.ok(Number.isFinite(final.initMs),key+' '+id);
   await page.locator(selector(id)).screenshot({path:path.join(out,key+'-'+id+'-final.png'),animations:'allow'});
   await wait(page,({sel,n})=>{const e=document.querySelector(sel);return e?.dataset.valueMotion==='playing'&&Number(e.dataset.valueCycles)>=n},{sel:selector(id),n:final.cycles});
   await page.waitForTimeout(250);
   const replay=await state(page,id);assert.equal(replay.state,'playing',key+' '+id+' automatic replay');
   if(id==='value-04'){
    const stages=[['box',12],['shirt1',32],['shirt2',47],['shirt3',60],['flaps',84],['tape',102],['seal',115]];
    // Record three complete, uninterrupted forward cycles in both engines.
    // Capture each authored stage, observe increasing frames and the exact hold.
    if(profile.name==='desktop'&&theme==='light'){
     // Observe native enterFrame/complete events without interrupting playback with
     // serial screenshot RPCs. The existing desktop recording preserves every cycle.
     const cycles=await page.locator(selector(id)).evaluate((el,stages)=>new Promise((resolve,reject)=>{
      const actor=window.lottie.getRegisteredAnimations().find(a=>a.wrapper===el.querySelector('.ccab-value-lottie'));
      const records=[];let current=null,timer;
      const cleanup=()=>{clearTimeout(timer);actor.removeEventListener('enterFrame',onFrame);actor.removeEventListener('complete',onComplete)};
      const fail=message=>{cleanup();reject(new Error(message+'; '+JSON.stringify({records,current,state:el.dataset.valueMotion,cycle:el.dataset.valueCycles,frame:actor.currentFrame,direction:actor.playDirection})))};
      const onFrame=()=>{
       if(el.dataset.valueMotion!=='playing')return;
       const n=Number(el.dataset.valueCycles),f=actor.currentFrame;
       if(actor.playDirection!==1){fail('Unexpected reverse direction');return}
       if(!current||current.cycle!==n){
        if(f>5)return; // Ignore the partial cycle active when observation began.
        current={cycle:n,start:f,last:f,samples:[]};
       }
       if(f+0.01<current.last){fail('Frame regressed within a cycle');return}
       current.last=f;
       for(const [name,target] of stages){
        if(f>=target&&!current.samples.some(s=>s.name===name))current.samples.push({name,frame:f});
       }
      };
      const onComplete=()=>{
       if(!current)return;
       const n=Number(el.dataset.valueCycles);
       if(n!==current.cycle+1){fail('Completion count mismatch');return}
       if(el.dataset.valueMotion!=='complete'||el.dataset.finalFrame!=='131'||Math.abs(actor.currentFrame-131)>.01||!actor.isPaused){fail('Final sealed hold not observed');return}
       if(current.samples.length!==stages.length){fail('Missing authored stage');return}
       records.push({...current,end:{frame:actor.currentFrame,hold:el.dataset.finalFrame,paused:actor.isPaused,direction:actor.playDirection}});
       current=null;
       if(records.length===3){cleanup();resolve(records)}
      };
      actor.addEventListener('enterFrame',onFrame);actor.addEventListener('complete',onComplete);
      timer=setTimeout(()=>fail('Three uninterrupted forward cycles not observed'),45000);
     }),stages);
     assert.equal(cycles.length,3,key);
     for(let i=0;i<cycles.length;i++){
      const c=cycles[i];assert.equal(c.end.direction,1);assert.equal(c.end.frame,131);
      if(i)assert.equal(c.cycle,cycles[i-1].cycle+1,key+' consecutive cycles');
      for(let k=0;k<stages.length;k++){
       assert.equal(c.samples[k].name,stages[k][0]);
       assert.ok(c.samples[k].frame>=stages[k][1]&&c.samples[k].frame<(stages[k+1]?.[1]??132),key+' actual stage frame '+stages[k][0]);
      }
     }
     await page.locator(selector(id)).screenshot({path:path.join(out,key+'-art4-three-cycles-sealed.png'),animations:'allow'});
     report.push({key:key+'-art4-three-complete-forward-cycles',cycles,pass:true});
     console.log(key+' ART4 THREE FORWARD CYCLES PASS');
     await wait(page,sel=>document.querySelector(sel)?.dataset.valueMotion==='playing',selector(id));
    }
   }
   // Pause at an arbitrary point and prove the same native frame is retained.
   await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
   await wait(page,sel=>document.querySelector(sel)?.dataset.valueMotion==='paused',selector(id));
   const paused=await state(page,id);await page.waitForTimeout(350);const still=await state(page,id);
   assert.equal(still.paused,true,key+' '+id);assert.equal(still.frame,paused.frame,key+' '+id);assert.equal(still.cycles,paused.cycles,key+' '+id);
   results.push({id,first,final,replay,paused});
  }
  await page.locator('#values').screenshot({path:path.join(out,key+'-section.png'),animations:'allow'});
  for(const name of ['stories.json','bengal.json','packaging-forward.json','stories-final.png','bengal-final.png','packaging-forward-final.svg'])assert.equal(requests['/assets/about/section4/'+name],1,key+' '+name+' fetched exactly once');
  assert.equal(await page.locator('script[src="/motion/c01/vendor/lottie.min.js"]').count(),1,key+' shared runtime');
  assert.deepEqual(errors,[],key);assert.deepEqual(bad,[],key);
  report.push({key,geometry,results,requests,pass:true});console.log(key+' PASS '+JSON.stringify(results.map(x=>({id:x.id,initMs:x.final.initMs,hold:x.final.frame,replayed:x.replay.cycles,paused:x.paused.frame}))));
 }finally{await context.close()}
}
async function fallback(browser,engine,reduced){
 const key=engine+(reduced?'-reduced':'-failed-json'),context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:reduced?'reduce':'no-preference'}),page=await context.newPage();let loads=0;
 page.on('request',r=>{if(r.url().includes('/assets/about/section4/')&&r.url().endsWith('.json'))loads++});
 if(!reduced)await page.route('**/assets/about/section4/*.json',route=>route.abort());
 try{
  await page.goto(origin+'/about/',{waitUntil:'domcontentloaded'});
  await page.locator('#values [data-value-motion]').first().waitFor({state:'attached'});
  for(const id of ids){await scroll(page,id);await wait(page,({sel,state})=>document.querySelector(sel)?.dataset.valueMotion===state,{sel:selector(id),state:reduced?'reduced':'failed'});await wait(page,sel=>{const img=document.querySelector(sel+' .ccab-value-final');return img?.complete&&img.naturalWidth>0},selector(id));let s=await state(page,id);assert.equal(s.fallback,true,key+' '+id);assert.equal(s.native,false,key+' '+id)}
  if(reduced)assert.equal(loads,0,key);
  await page.locator('#values').screenshot({path:path.join(out,key+'-section.png')});
  report.push({key,loads,pass:true});console.log(key+' PASS');
 }finally{await context.close()}
}
const profiles=[{name:'desktop',viewport:{width:1440,height:1000},dpr:1.25,touch:false},{name:'tablet',viewport:{width:834,height:1112},dpr:1,touch:true},{name:'mobile',viewport:{width:390,height:844},dpr:1,touch:true}];
try{
 for(const [engine,launcher] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await launcher.launch({headless:true});
  try{
   for(const profile of (process.env.CC_QA_LIVE==='1'?[profiles[0]]:profiles))for(const theme of (process.env.CC_QA_LIVE==='1'?['light']:['light','dark']))await normal(browser,engine,profile,theme);
   if(process.env.CC_QA_LIVE!=='1'){await fallback(browser,engine,true);await fallback(browser,engine,false)}
  }finally{await browser.close()}
 }
}finally{await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2))}
