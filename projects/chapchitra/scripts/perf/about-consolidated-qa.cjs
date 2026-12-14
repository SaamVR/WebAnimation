// Portable pre-merge and exact-live About Us regression gate.
// No Windows paths, hosting mutations, test-only application hooks or animation overrides.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const origin=(process.env.CC_ABOUT_QA_ROOT||'http://127.0.0.1:4272').replace(/\/$/,'');
const out=path.resolve(process.env.CC_ABOUT_QA_OUT||'perf-results/shared-stage-about');
const sha=process.env.CC_ABOUT_QA_SHA||require('node:child_process').execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
fs.mkdirSync(out,{recursive:true});
const report={origin,sha,profiles:[],motion:[],routes:[],status:'FAIL'},save=()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
const names=['People','Places','Prints'],slot='#street-story',dot=n=>'.ccab-dots button[aria-label="'+n+'"]';
// Failure forensic evidence stays in reports if the real page or WebKit dies.
// Never mask a browser crash as a successful carousel assertion.
function browserResources(){
 const read=p=>{try{return fs.readFileSync(p,'utf8').trim()}catch{return null}};
 let shm=null;try{const st=fs.statfsSync('/dev/shm');shm={totalBytes:st.bsize*st.blocks,freeBytes:st.bsize*st.bavail}}catch{}
 return {nodeRssBytes:process.memoryUsage().rss,shm,
  cgroupMemoryCurrent:read('/sys/fs/cgroup/memory.current'),
  cgroupMemoryEvents:read('/sys/fs/cgroup/memory.events')};
}
const word=p=>p.locator('#word').textContent(),state=p=>p.locator(slot).getAttribute('data-ppp-autoplay'),progress=async p=>Number(await p.locator(slot).getAttribute('data-ppp-progress'));
const waitWord=(p,n,timeout=40000)=>p.waitForFunction(n=>document.querySelector('#word')?.textContent===n,n,{timeout});
const waitState=(p,s,timeout=12000)=>p.waitForFunction(s=>document.querySelector('#street-story')?.dataset.pppAutoplay===s,s,{timeout});
async function scroll(p,selector){await p.evaluate(s=>{const e=document.querySelector(s);scrollTo({top:scrollY+e.getBoundingClientRect().top,behavior:'instant'})},selector)}
async function load(p){const r=await p.goto(origin+'/about/',{waitUntil:'domcontentloaded',timeout:60000});assert.equal(r.status(),200);await p.locator(slot+'[data-ppp-autoplay]').waitFor();await p.evaluate(()=>document.fonts.ready)}
function observe(p){const errors=[],missing=[],known=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource.*404/.test(m.text()))errors.push(m.text())});p.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400){const u=new URL(r.url());if(u.pathname==='/favicon.ico'&&r.status()===404)known.push(r.url());else missing.push([r.status(),r.url()])}});return{errors,missing,known}}
async function verify(p,n){
 await waitWord(p,n);
 const expected=n==='People'?{'#round':'ppp-people-portraits.png'}:n==='Places'?{'#big':'ppp-places-storefront-final.webp'}:{'#big':'ppp-prints-tee-final.webp','#round':'ppp-prints-frog-updated.webp'};
 await p.waitForFunction(files=>Object.entries(files).every(([s,f])=>{const i=document.querySelector(s+' img');return i?.complete&&i.naturalWidth>0&&i.src.endsWith('/'+f)}),expected);
 if(n==='People'){await p.locator('#big').scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('.ccab-people-worker')?.dataset.workerState==='rest'&&document.querySelector('.ccab-people-worker svg'))}
 if(n==='Places'){await p.locator('#round').scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('.ccab-places-cng')?.dataset.cngState==='rest'&&document.querySelector('.ccab-places-cng svg'))}
 await p.waitForFunction(()=>[...document.querySelectorAll('.ccab-dot-art')].every(s=>[...s.querySelectorAll('use')].some(u=>getComputedStyle(u).display!=='none'&&u.getBBox().width>10)));
 const r=await p.evaluate(()=>{const s=document.querySelector('#street-story'),nav=s.querySelector('.ccab-ppp-nav'),rect=e=>{const b=e.getBoundingClientRect();return [b.width,b.height,b.left,b.right]};return{colors:['#big','#round'].map(k=>getComputedStyle(s.querySelector(k)).backgroundColor),shape:['#big','#round'].map(k=>rect(s.querySelector(k)).slice(0,2)),ring:s.querySelectorAll('.ccab-ring').length,buttons:[...nav.querySelectorAll('button:not([data-ppp-play])')].map(rect),pause:rect(nav.querySelector('[data-ppp-play]')),overlays:s.querySelectorAll('.ccab-dot-progress').length,active:[...s.querySelectorAll('.ccab-dots button')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.getAttribute('aria-label')),art:[...s.querySelectorAll('.ccab-dot-art')].map(v=>({box:rect(v),uses:[...v.querySelectorAll('use')].filter(u=>getComputedStyle(u).display!=='none').map(u=>u.getAttribute('href'))})),overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,theme:document.documentElement.dataset.theme}});
 assert.deepEqual(r.colors,{People:['rgb(99, 117, 101)','rgb(41, 61, 45)'],Places:['rgb(138, 80, 59)','rgb(216, 206, 194)'],Prints:['rgb(23, 36, 25)','rgb(166, 162, 155)']}[n]);assert.deepEqual(r.active,[n]);assert.equal(r.ring,1);assert.equal(r.overlays,0);assert.equal(r.buttons.length,5);assert.equal(r.pause[0],1);assert.equal(r.overflow,0);
 for(const b of r.buttons)assert.ok(b[0]>=44&&b[1]>=44);
 r.art.forEach((a,i)=>{assert.ok(Math.abs(a.box[0]-32)<.2&&Math.abs(a.box[1]-32)<.2);assert.equal(a.uses.length,1);assert.ok(a.uses[0].endsWith(names[i]===n?'#ppp-active':'#ppp-inactive'))});
 return r;
}
(async()=>{
 const marker=await fetch(origin+'/releases/'+sha+'/release.json',{signal:AbortSignal.timeout(15000)});assert.ok(marker.ok,'exact release marker');assert.equal((await marker.json()).sourceSHA,sha);
 for(const [name,expected] of [['ppp-prints-frog-updated.webp','2b899fda0fd5c6d3f33810a79aef2d635a578d8dda6bdcf2425e7b29e3d26492'],['CHAPCHITRA_CNG_RUNNING.json','2e3ee5d115ffeff2306ac764eb264f91e6706013111de067953296f6f2879987'],['ppp-buttons.svg','93d2a942a782225e76962e0794e65b24e45ff04d0e7d6ea1c7b83418c3904451']]){const r=await fetch(origin+'/assets/about/'+name);assert.ok(r.ok,name);assert.equal(crypto.createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex'),expected,name)}
 for(const r of ['/','/shop/','/artists-edit/','/journal/','/about/','/bag/','/favorites/','/account/','/checkout/','/order-confirmation/']){const response=await fetch(origin+r,{signal:AbortSignal.timeout(15000)});report.routes.push({route:r,status:response.status});assert.equal(response.status,200,r)}
 for(const [name,engine,w,h,touch,theme] of [['desktop-light',chromium,1536,900,false,'light'],['desktop-dark',chromium,1536,900,false,'dark'],['tablet-webkit',webkit,834,1194,true,'light'],['mobile-webkit',webkit,390,844,true,'dark'],['mobile-chromium',chromium,320,640,true,'light']]){
  const b=await engine.launch({headless:true}),rec={name,status:'FAIL',states:[]};try{
   const p=await b.newPage({viewport:{width:w,height:h},hasTouch:touch,colorScheme:theme,reducedMotion:'reduce'}),events=observe(p);
   await p.addInitScript(t=>{localStorage.setItem('chapchitra-color-theme-v1',t)},theme);await load(p);
   await p.waitForFunction(()=>[...document.querySelectorAll('.ccab-hero .ccab-worker')].length===2&&[...document.querySelectorAll('.ccab-hero .ccab-worker')].every(e=>e.dataset.workerState==='rest'&&e.querySelector('svg')));
   await p.waitForFunction(()=>[...document.querySelectorAll('.ccab-hero img')].length>=3&&[...document.querySelectorAll('.ccab-hero img')].every(i=>i.complete&&i.naturalWidth>0));
   const hero=await p.evaluate(()=>{const s=document.querySelector('[data-about-art="art-04"]'),i=s.querySelector('img');return{width:i.style.width||getComputedStyle(i).width,height:getComputedStyle(i).height,ratio:[i.offsetWidth/s.clientWidth,i.offsetHeight/s.clientHeight],asset:i.src,workers:[...document.querySelectorAll('.ccab-hero .ccab-worker')].map(e=>e.dataset.worker)}});assert.ok(hero.asset.endsWith('/art-03-updated.png'));assert.ok(Math.abs(hero.ratio[0]-.744)<.025&&Math.abs(hero.ratio[1]-.84)<.025);assert.deepEqual(hero.workers,['art-01','art-05']);rec.hero=hero;
   await p.locator('.ccab-hero').screenshot({path:path.join(out,name+'-hero.png')});await scroll(p,slot);assert.equal(await state(p),'reduced');
   for(const [s,n] of [[dot('People'),'People'],['[data-ppp-step="1"]','Places'],['[data-ppp-step="1"]','Prints'],['[data-ppp-step="-1"]','Places'],['[data-ppp-heading="Prints"]','Prints'],[dot('People'),'People'],['[data-ppp-step="-1"]','Prints']]){
    const control=p.locator(s);if(touch)await control.tap();else await control.click();const result=await verify(p,n);assert.equal(result.theme,theme);rec.states.push({n,...result});if(rec.states.length<=3){await scroll(p,slot);await p.locator(slot).screenshot({path:path.join(out,name+'-'+n+'.png')})}
   }
   rec.events=events;assert.deepEqual(events.errors,[]);assert.deepEqual(events.missing,[]);rec.status='PASS';await p.close()
  }catch(e){rec.error=String(e.stack||e);throw e}finally{await b.close();report.profiles.push(rec);save();console.log('ABOUT_PROFILE',name,rec.status)}
 }
 for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
  // Each browser process gets one full, strict pass; unexpected closure is a hard failure.
  const b=await engine.launch({headless:true}),rec={name,status:'FAIL',resourcesAtStart:browserResources()};
  let intentionalClose=false;
  b.on('disconnected',()=>{if(!intentionalClose)rec.browserDisconnectedUnexpectedly=true});
  try{const p=await b.newPage({viewport:{width:1536,height:900},reducedMotion:'no-preference'}),events=observe(p);
   p.on('crash',()=>{rec.pageCrashed=true});
   p.on('close',()=>{if(!intentionalClose)rec.pageClosedUnexpectedly=true});
   await p.mouse.move(2,2);await load(p);
   await p.waitForFunction(()=>[...document.querySelectorAll('.ccab-hero .ccab-worker')].length===2&&[...document.querySelectorAll('.ccab-hero .ccab-worker')].every(e=>e.dataset.workerCycles==='3'&&e.dataset.workerState==='rest'),null,{timeout:40000});rec.heroCycles=3;
   await scroll(p,slot);await waitState(p,'playing');const started=Date.now();await waitWord(p,'Places');rec.peopleMs=Date.now()-started;assert.equal(await p.locator('.ccab-people-worker').getAttribute('data-worker-cycles'),'3');
   let t=Date.now();await waitWord(p,'Prints',35000);rec.placesMs=Date.now()-t;rec.cngLoops=Number(await p.locator('.ccab-places-cng').getAttribute('data-cng-loops'));assert.ok(rec.cngLoops>=3);
   t=Date.now();await waitWord(p,'People',30000);rec.printsMs=Date.now()-t;assert.ok(rec.printsMs>=10500);rec.autoCycle=true;
   // Observe the actual control before interacting; distinguish missing UI from a process crash.
   rec.preClick={resources:browserResources(),dom:await p.evaluate(()=>{
    const button=document.querySelector('.ccab-dots button[aria-label="Prints"]');
    const rect=button?.getBoundingClientRect();
    return {url:location.href,word:document.querySelector('#word')?.textContent,
     currentState:document.querySelector('#street-story')?.dataset.pppAutoplay,
     dots:document.querySelectorAll('.ccab-dots button').length,
     buttonVisible:!!button&&getComputedStyle(button).visibility!=='hidden',
     buttonSize:rect?[rect.width,rect.height]:null,
     registeredAnimations:window.lottie?.getRegisteredAnimations?.().length??null};
   })};
   const prints=p.locator(dot('Prints'));
   assert.equal(await prints.count(),1,'Exactly one Prints carousel control must exist');
   assert.ok(await prints.isVisible(),'Prints carousel control must be visible');
   await prints.click({timeout:15000});await waitWord(p,'Prints');await waitState(p,'paused');assert.equal(await progress(p),0);await p.mouse.move(2,2);await p.waitForTimeout(4000);await p.locator(dot('Prints')).click();await p.mouse.move(2,2);t=Date.now();await p.waitForTimeout(6500);assert.equal(await state(p),'paused');assert.equal(await progress(p),0);await waitState(p,'playing',3500);rec.idleMs=Date.now()-t;assert.ok(rec.idleMs>=7700&&rec.idleMs<10000);assert.ok(await progress(p)<=5);t=Date.now();await waitWord(p,'People',16000);rec.freshDwellMs=Date.now()-t;assert.ok(rec.freshDwellMs>=10500);rec.manualReset=true;
   await p.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await waitState(p,'paused');const v=await progress(p);await p.waitForTimeout(600);assert.equal(await progress(p),v);rec.offscreen=true;
   await p.emulateMedia({reducedMotion:'reduce'});await waitState(p,'reduced');rec.events=events;assert.deepEqual(events.errors,[]);assert.deepEqual(events.missing,[]);rec.status='PASS';intentionalClose=true;await p.close()
  }catch(e){
   rec.error=String(e.stack||e);rec.resourcesAtError=browserResources();throw e;
  }finally{intentionalClose=true;await b.close();report.motion.push(rec);save();console.log('ABOUT_MOTION',JSON.stringify(rec))}
 }
 report.status='PASS';save();console.log('CHAPCHITRA_ABOUT_QA_PASS',sha,origin);
})().catch(e=>{console.error(e.stack||e);save();process.exitCode=1});
