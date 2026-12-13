// Independent About/People player. Original vector timeline is not altered.
export const PEOPLE_WORKER_CYCLES=3;
export const PEOPLE_WORKER_REST_FRAME=250;
const runtime='/motion/c01/vendor/lottie.min.js';
function loadRuntime(){
 if(window.lottie?.loadAnimation)return Promise.resolve(window.lottie);
 return new Promise((resolve,reject)=>{
  let script=[...document.scripts].find(s=>s.getAttribute('src')===runtime);
  const existing=!!script;
  if(!script){script=document.createElement('script');script.src=runtime;script.async=true}
  const done=()=>window.lottie?.loadAnimation?resolve(window.lottie):reject(Error('Lottie runtime unavailable'));
  script.addEventListener('load',done,{once:true});script.addEventListener('error',()=>reject(Error('Lottie runtime failed')),{once:true});
  if(!existing)document.head.append(script);
  if(window.lottie?.loadAnimation)done();
 });
}
export function mountPeopleWorker(root){
 const section=root.querySelector('#street-story'),slot=section.querySelector('#big'),el=document.createElement('div');
 el.className='ccab-people-worker';el.setAttribute('aria-hidden','true');el.dataset.workerState='deferred';el.dataset.workerCycles='0';slot.append(el);
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),abort=new AbortController(),{signal}=abort;
 let actor=null,ready=false,visible=false,selected='People',disposed=false,eligible=true,completed=false,near=false,initializing=false;
 const active=()=>ready&&!disposed&&selected==='People'&&visible&&!document.hidden&&!motion.matches;
 const setState=s=>{el.dataset.workerState=s};
 const pause=()=>{if(ready&&el.dataset.workerState==='playing'){actor.pause();setState('paused')}};
 const rest=()=>{actor.goToAndStop(PEOPLE_WORKER_REST_FRAME,true);setState('rest')};
 const sync=()=>{
  el.hidden=selected!=='People';
  if(selected==='People'&&ready)slot.dataset.artComplete='true';
  if(!ready)return;
  if(motion.matches){if(el.dataset.workerState!=='rest')rest();eligible=true;completed=false;return}
  if(!active()){pause();return}
  if(el.dataset.workerState==='paused'){actor.play();setState('playing');return}
  if(eligible){eligible=false;completed=false;el.dataset.workerCycles='0';actor.stop();setState('playing');actor.play()}
 };
 const select=name=>{if(name!==selected&&completed)eligible=true;selected=name;if(near)start();sync()};
 const observer=new IntersectionObserver(list=>{for(const e of list){const next=e.isIntersecting&&e.intersectionRatio>=.08;if(!next&&visible&&completed)eligible=true;visible=next;sync()}},{threshold:[0,.08]});
 observer.observe(slot);
 document.addEventListener('visibilitychange',sync,{signal});
 motion.addEventListener('change',sync,{signal});
 // P0: 5.75 MB vector source is not parsed or initialized on an unrelated
 // first screen. Warm it only when the People panel approaches the viewport.
 // This changes asset scheduling, NOT the 60 FPS authored animation or cycles.
 function start(){
  if(disposed||initializing||!near||selected!=='People')return;
  initializing=true;setState('loading');
  Promise.all([loadRuntime(),fetch('/assets/about/worker4-people.json',{signal}).then(r=>{if(!r.ok)throw Error('Worker 4 source unavailable');return r.json()})]).then(([lottie,data])=>{
  if(disposed)return;
  if(data.w!==512||data.h!==512||data.fr!==60||data.ip!==0||data.op!==288||data.assets.length!==0)throw Error('Worker 4 vector contract mismatch');
  actor=lottie.loadAnimation({container:el,renderer:'svg',autoplay:false,loop:PEOPLE_WORKER_CYCLES-1,animationData:data,rendererSettings:{progressiveLoad:false}});
  actor.setSpeed(1);
  const initialized=()=>{if(disposed||ready)return;ready=true;rest();sync()};
  actor.addEventListener('DOMLoaded',initialized);
  actor.addEventListener('loopComplete',()=>{el.dataset.workerCycles=String(Number(el.dataset.workerCycles)+1)});
  actor.addEventListener('complete',()=>{el.dataset.workerCycles=String(PEOPLE_WORKER_CYCLES);completed=true;rest();if(!active())eligible=true});
  actor.addEventListener('data_failed',()=>{setState('failed');console.error('People Worker 4 vector rendering failed')});
  if(actor.isLoaded)initialized();
 }).catch(e=>{if(!disposed){setState('failed');console.error('People Worker 4 initialization failed',e)}});
 }
 const preload=new IntersectionObserver(list=>{
  for(const entry of list){if(entry.target===slot){near=entry.isIntersecting;if(near)start()}}
 },{rootMargin:'850px 0px',threshold:0});
 preload.observe(slot);
 const destroy=()=>{if(disposed)return;disposed=true;abort.abort();preload.disconnect();observer.disconnect();actor?.destroy();el.remove()};
 window.addEventListener('pagehide',e=>{if(e.persisted)pause();else destroy()},{signal});
 window.addEventListener('pageshow',sync,{signal});
 return {select,destroy};
}
