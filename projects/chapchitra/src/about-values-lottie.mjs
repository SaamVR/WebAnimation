// Section 4: match About hero's three cycles per viewport visit.
// Original Art 1/2 data unchanged. Supplied Art 4 is unpacking; play backwards for packaging.
import {ABOUT_WORKER_CYCLES} from './about-workers.mjs';
export const VALUE_ART=Object.freeze([
 Object.freeze({id:'value-01',file:'stories',size:512,direction:1,alt:'Illustration of a girl reading and printed T-shirts'}),
 Object.freeze({id:'value-02',file:'bengal',size:420,direction:1,alt:'Artist painting a leaf design on a map of Bangladesh'}),
 Object.freeze({id:'value-04',file:'packaging',size:420,direction:-1,alt:'Sealed package beneath three empty hangers'})
]);
const base='/assets/about/section4/',runtime='/motion/c01/vendor/lottie.min.js';
const HOLD_MS=650,FADE_MS=180;
let runtimePromise;
function sharedRuntime(){
 if(window.lottie?.loadAnimation)return Promise.resolve(window.lottie);
 if(!runtimePromise)runtimePromise=new Promise((resolve,reject)=>{
  const script=[...document.scripts].find(s=>s.getAttribute('src')===runtime);
  if(!script)return reject(Error('Existing Lottie runtime script missing'));
  let timer;
  const cleanup=()=>{clearTimeout(timer);script.removeEventListener('load',done);script.removeEventListener('error',fail)};
  const done=()=>{cleanup();window.lottie?.loadAnimation?resolve(window.lottie):reject(Error('Lottie runtime unavailable'))};
  const fail=()=>{cleanup();reject(Error('Lottie runtime load failed'))};
  script.addEventListener('load',done,{once:true});script.addEventListener('error',fail,{once:true});timer=setTimeout(fail,15000);
  if(window.lottie?.loadAnimation)done();
 });
 return runtimePromise;
}
export function mountValueAnimations(root){
 const controller=new AbortController(),{signal}=controller,motion=matchMedia('(prefers-reduced-motion: reduce)');
 let disposed=false,suspended=false;
 const entries=VALUE_ART.map(spec=>{
  const slot=root.querySelector('#values [data-about-art="'+spec.id+'"]');
  if(!slot)throw Error('Missing Section 4 slot '+spec.id);
  const fallback=document.createElement('img');fallback.className='ccab-value-final';fallback.src=base+spec.file+'-final.png';fallback.alt=spec.alt;fallback.decoding='async';
  const host=document.createElement('div');host.className='ccab-value-lottie';host.setAttribute('aria-hidden','true');
  slot.append(fallback,host);slot.dataset.valueMotion='idle';slot.dataset.artComplete='true';slot.dataset.valueCycles='0';
  return {spec,slot,host,fallback,actor:null,near:false,visible:false,ready:false,loading:false,failed:false,initTimer:0,timer:0,phase:'start',cycles:0};
 });
 const state=(e,s)=>{e.slot.dataset.valueMotion=s};
 const hideNative=e=>{e.host.removeAttribute('data-visible');e.fallback.removeAttribute('aria-hidden')};
 const showNative=e=>{e.host.dataset.visible='true';e.fallback.setAttribute('aria-hidden','true')};
 const clear=e=>{clearTimeout(e.timer);e.timer=0};
 const active=e=>!disposed&&!e.failed&&e.ready&&e.visible&&!document.hidden&&!suspended&&!motion.matches;
 const startFrame=e=>e.spec.direction===-1?149:0;
 const endFrame=e=>e.spec.direction===-1?0:149;
 const fail=(e,error)=>{if(disposed||e.failed)return;e.failed=true;e.ready=false;clear(e);clearTimeout(e.initTimer);e.actor?.destroy();e.actor=null;hideNative(e);state(e,'failed');console.warn('Section 4 '+e.spec.id+' fallback:',error)};
 const play=e=>{
  if(!active(e))return;
  if(e.phase==='start'||e.phase==='fade'){e.actor.goToAndStop(startFrame(e),true);e.actor.setDirection(e.spec.direction);delete e.slot.dataset.finalFrame}
  e.phase='playing';showNative(e);state(e,'playing');e.actor.play();
 };
 const replay=e=>{
  if(!active(e)||e.timer)return;
  if(e.phase==='hold'){
   e.timer=setTimeout(()=>{e.timer=0;if(!active(e))return;e.phase='fade';hideNative(e);state(e,'restarting');replay(e)},HOLD_MS);
  }else if(e.phase==='fade'){
   e.timer=setTimeout(()=>{e.timer=0;play(e)},FADE_MS);
  }
 };
 const complete=e=>{
  if(disposed||e.failed)return;
  e.actor.goToAndStop(endFrame(e),true);e.cycles++;e.slot.dataset.valueCycles=String(e.cycles);e.slot.dataset.finalFrame=String(endFrame(e));
  e.phase=e.cycles>=ABOUT_WORKER_CYCLES?'rest':'hold';state(e,e.phase==='rest'?'complete':'holding');
  if(!motion.matches)showNative(e);replay(e);
 };
 function sync(e){
  if(disposed||e.failed)return;
  if(motion.matches){clear(e);e.actor?.pause();hideNative(e);state(e,'reduced');return}
  if(e.near&&!e.loading&&!e.ready)void init(e);
  if(!e.ready)return;
  if(!active(e)){
   clear(e);e.actor.pause();
   if(e.phase==='playing')state(e,'paused');
   return;
  }
  if(e.phase==='rest'){showNative(e);state(e,'complete');return}
  if(e.phase==='hold'){showNative(e);state(e,'holding');replay(e);return}
  if(e.phase==='fade'){hideNative(e);state(e,'restarting');replay(e);return}
  if(e.slot.dataset.valueMotion!=='playing'||e.actor.isPaused)play(e);
 }
 async function init(e){
  if(disposed||e.loading||e.ready||e.failed)return;e.loading=true;state(e,'loading');const start=performance.now();
  try{
   const [lottie,data]=await Promise.all([sharedRuntime(),fetch(base+e.spec.file+'.json',{signal}).then(r=>{if(!r.ok)throw Error('Animation HTTP '+r.status);return r.json()})]);
   if(disposed)return;
   if(data.w!==e.spec.size||data.h!==e.spec.size||data.fr!==30||data.ip!==0||data.op!==150||data.assets?.some(a=>a.p&&!(e.spec.id==='value-04'&&a.e===1&&a.p.startsWith('data:image/png;base64,'))))throw Error('Original timeline or embedded asset mismatch');
   const actor=lottie.loadAnimation({container:e.host,renderer:'svg',autoplay:false,loop:false,animationData:data,rendererSettings:{preserveAspectRatio:'xMidYMid meet',progressiveLoad:false}});e.actor=actor;actor.setSpeed(1);
   const initialized=()=>{if(disposed||e.ready||e.failed)return;clearTimeout(e.initTimer);actor.goToAndStop(startFrame(e),true);actor.setDirection(e.spec.direction);e.ready=true;e.slot.dataset.initMs=(performance.now()-start).toFixed(1);state(e,'ready');sync(e)};
   e.initTimer=setTimeout(()=>fail(e,Error('SVG initialization timed out')),15000);
   actor.addEventListener('DOMLoaded',initialized);actor.addEventListener('data_failed',()=>fail(e,Error('Native Lottie data failure')));actor.addEventListener('error',()=>fail(e,Error('Native Lottie rendering failure')));actor.addEventListener('complete',()=>complete(e));
   if(actor.isLoaded)initialized();
  }catch(error){fail(e,error)}
 }
 const find=target=>entries.find(e=>e.slot===target);
 const preload=new IntersectionObserver(items=>{for(const i of items){const e=find(i.target);e.near=i.isIntersecting;sync(e)}},{rootMargin:'700px 0px'});
 const playback=new IntersectionObserver(items=>{for(const i of items){const e=find(i.target),visible=i.isIntersecting&&i.intersectionRatio>=.05;
  if(!visible&&e.visible&&e.phase==='rest'){e.phase='fade';e.cycles=0;e.slot.dataset.valueCycles='0';hideNative(e)}
  e.visible=visible;sync(e)
 }},{threshold:[0,.05]});
 for(const e of entries){preload.observe(e.slot);playback.observe(e.slot)}
 const syncAll=()=>entries.forEach(sync);
 motion.addEventListener('change',syncAll,{signal});document.addEventListener('visibilitychange',syncAll,{signal});
 const destroy=()=>{if(disposed)return;disposed=true;controller.abort();preload.disconnect();playback.disconnect();for(const e of entries){clear(e);clearTimeout(e.initTimer);e.actor?.destroy();e.host.remove();e.fallback.remove();delete e.slot.dataset.valueMotion}};
 window.addEventListener('pagehide',event=>{if(event.persisted){suspended=true;syncAll()}else destroy()},{signal});window.addEventListener('pageshow',()=>{suspended=false;syncAll()},{signal});
 syncAll();return destroy;
}
