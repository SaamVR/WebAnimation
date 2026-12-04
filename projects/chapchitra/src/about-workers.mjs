import {normalizeWorker1Leaf,createWorker1RestingLeaf} from './worktable-worker1-leaf.mjs';

// The independent hero compositions retain the approved shape dimensions.
// Character registration is measured against the owner-supplied individual PNGs.
export const ABOUT_WORKERS=Object.freeze([
 Object.freeze({id:'art-01',file:'worker1-about.json',frames:120,reference:[285,620],canvas:[-122,115,1.005],stagger:0}),
 Object.freeze({id:'art-05',file:'worker2-about.json',frames:102,reference:[345,795],canvas:[-211,82,1.325],stagger:240})
]);
export const ABOUT_WORKER_CYCLES=3;
let runtimePending;
const runtime='/motion/c01/vendor/lottie.min.js';
function loadRuntime(){
 if(window.lottie?.loadAnimation)return Promise.resolve(window.lottie);
 if(!runtimePending)runtimePending=new Promise((resolve,reject)=>{
  const existing=[...document.scripts].find(s=>s.getAttribute('src')===runtime);
  const script=existing||document.createElement('script');
  const done=()=>window.lottie?.loadAnimation?resolve(window.lottie):reject(Error('About Lottie runtime unavailable'));
  script.addEventListener('load',done,{once:true});
  script.addEventListener('error',()=>{if(!existing)script.remove();reject(Error('About Lottie runtime failed'))},{once:true});
  if(!existing){script.src=runtime;script.async=true;document.head.append(script)}
  if(window.lottie?.loadAnimation)done();
 }).catch(e=>{runtimePending=null;throw e});
 return runtimePending;
}
// At desktop reference scale the painted paper and roller extend outside their
// background shapes. On touch/narrow layouts register them within the column.
export function aboutWorkerPlacement(spec,width,height,desktop){
 const [rw,rh]=spec.reference,[x,y,rate]=spec.canvas;
 const extra=desktop?0:spec.id==='art-01'?18:68;
 const scale=Math.max(0,Math.min(width/(rw+extra),height/rh));
 const pad=width-(rw+extra)*scale;
 const left=spec.id==='art-01'?pad/2:pad+extra*scale;
 return {x:left+x*scale,y:height-rh*scale+y*scale,size:512*rate*scale};
}
export function mountAboutWorkers(root){
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const desktop=window.matchMedia('(min-width:1001px) and (min-height:560px) and (hover:hover) and (pointer:fine)');
 const controller=new AbortController(),{signal}=controller;
 let disposed=false,frame=0,initialized=false;
 const entries=ABOUT_WORKERS.map(spec=>{
  const slot=root.querySelector('[data-about-art="'+spec.id+'"]');
  const el=document.createElement('div');el.className='ccab-worker';el.setAttribute('aria-hidden','true');
  el.dataset.worker=spec.id;el.dataset.workerState='loading';el.dataset.workerCycles='0';
  slot.dataset.aboutWorker='true';slot.append(el);
  return {spec,slot,el,actor:null,idle:null,visible:false,eligible:true,timer:0,ready:false};
 });
 const place=()=>{frame=0;for(const e of entries){const box=aboutWorkerPlacement(e.spec,e.slot.clientWidth,e.slot.clientHeight,desktop.matches);Object.assign(e.el.style,{left:box.x+'px',top:box.y+'px',width:box.size+'px',height:box.size+'px'})}};
 const schedule=()=>{if(!frame&&!disposed)frame=requestAnimationFrame(place)};
 const resize=new ResizeObserver(schedule);for(const e of entries)resize.observe(e.slot);place();
 const clear=e=>{if(e.timer)clearTimeout(e.timer);e.timer=0};
 const rest=e=>{clear(e);if(e.el.dataset.workerState!=='rest')e.actor?.stop();e.idle?.show();e.el.dataset.workerState='rest'};
 const pause=e=>{clear(e);if(e.el.dataset.workerState==='playing'){e.actor.pause();e.el.dataset.workerState='paused'}};
 const active=e=>!disposed&&initialized&&e.ready&&e.visible&&!document.hidden&&!motion.matches;
 const start=e=>{
  if(!active(e)||e.timer)return;
  if(e.el.dataset.workerState==='paused'){e.actor.play();e.el.dataset.workerState='playing';return}
  if(!e.eligible)return;
  e.timer=setTimeout(()=>{e.timer=0;if(!active(e))return;e.eligible=false;e.idle?.hide();e.el.dataset.workerCycles='0';e.el.dataset.workerState='playing';e.actor.play()},e.spec.stagger);
 };
 const sync=e=>{if(!e.ready)return;if(motion.matches){rest(e);e.eligible=true}else if(active(e))start(e);else pause(e)};
 const observer=new IntersectionObserver(list=>{for(const item of list){const e=entries.find(x=>x.slot===item.target);if(!e)continue;const visible=item.isIntersecting&&item.intersectionRatio>=.05;if(!visible&&e.visible&&e.el.dataset.workerState==='rest')e.eligible=true;e.visible=visible;sync(e)}},{threshold:[0,.05]});
 for(const e of entries)observer.observe(e.slot);
 motion.addEventListener('change',()=>entries.forEach(sync),{signal});
 document.addEventListener('visibilitychange',()=>entries.forEach(sync),{signal});
 desktop.addEventListener('change',schedule,{signal});window.addEventListener('resize',schedule,{passive:true,signal});
 async function init(e){
  const [lottie,data]=await Promise.all([loadRuntime(),fetch('/assets/about/'+e.spec.file,{signal}).then(r=>{if(!r.ok)throw Error('About worker unavailable');return r.json()})]);
  if(disposed)return;
  if(data.w!==512||data.h!==512||data.fr!==30||data.ip!==0||data.op!==e.spec.frames||data.assets?.some(a=>a.p))throw Error('About worker source contract failed');
  const actor=lottie.loadAnimation({container:e.el,renderer:'svg',autoplay:false,loop:ABOUT_WORKER_CYCLES-1,animationData:e.spec.id==='art-01'?normalizeWorker1Leaf(data):data,rendererSettings:{preserveAspectRatio:'xMidYMid meet',progressiveLoad:false}});e.actor=actor;actor.setSpeed(1);
  await new Promise((resolve,reject)=>{if(actor.isLoaded)return resolve();actor.addEventListener('DOMLoaded',resolve);actor.addEventListener('data_failed',()=>reject(Error('About worker SVG failed')));signal.addEventListener('abort',()=>reject(Error('Disposed')),{once:true})});
  if(disposed)return;
  actor.stop();
  if(e.spec.id==='art-01')e.idle=createWorker1RestingLeaf(actor);
  actor.addEventListener('loopComplete',()=>{e.el.dataset.workerCycles=String(Number(e.el.dataset.workerCycles)+1)});
  actor.addEventListener('complete',()=>{e.el.dataset.workerCycles=String(ABOUT_WORKER_CYCLES);rest(e);if(!e.visible)e.eligible=true});
  e.ready=true;e.slot.dataset.artComplete='true';e.el.dataset.workerState='rest';e.idle?.show();
 }
 Promise.all(entries.map(e=>init(e).catch(error=>{if(!disposed){e.el.dataset.workerState='failed';e.actor?.destroy();console.error('About worker initialization failed',error)}}))).then(()=>{if(!disposed){initialized=true;entries.forEach(sync)}});
 const destroy=()=>{if(disposed)return;disposed=true;controller.abort();observer.disconnect();resize.disconnect();if(frame)cancelAnimationFrame(frame);for(const e of entries){clear(e);e.idle?.destroy();e.actor?.destroy();e.el.remove()}};
 window.addEventListener('pagehide',event=>{if(!event.persisted)destroy();else entries.forEach(pause)},{signal});
 window.addEventListener('pageshow',()=>entries.forEach(sync),{signal});
 return destroy;
}
