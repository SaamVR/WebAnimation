// Section 4: native viewport replay on the existing About Lottie runtime.
// Icons 3/4 use exact newly supplied exports. Both authored timelines play forward.
export const VALUE_ART=Object.freeze([
 Object.freeze({id:'value-01',file:'stories',size:512,alt:'Illustration of a girl reading and printed T-shirts',direction:1,final:149,fallback:'stories-final.webp'}),
 Object.freeze({id:'value-02',file:'bengal',size:420,alt:'Artist painting a leaf design on a map of Bangladesh',direction:1,final:149,fallback:'bengal-final.png'}),
 Object.freeze({id:'value-03',file:'ordinary',size:420,alt:'One-handed woodblock printing on a T-shirt',direction:1,final:149,fallback:'ordinary-final.svg'}),
 Object.freeze({id:'value-04',file:'unpacking',size:420,alt:'Three printed T-shirts unpacked and displayed on hangers',direction:1,final:149,fallback:'unpacking-final.svg',embedded:true})
]);
const base='/assets/about/section4/';
const runtime='/motion/c01/vendor/lottie.min.js';
const HOLD=900, FADE=220;
let runtimePromise;
function sharedRuntime(){
 if(window.lottie?.loadAnimation)return Promise.resolve(window.lottie);
 if(!runtimePromise)runtimePromise=new Promise((resolve,reject)=>{
  let script=[...document.scripts].find(s=>{try{return new URL(s.src,document.baseURI).pathname===runtime}catch{return false}});
  const install=!script;
  if(!script){script=document.createElement('script');script.src=runtime;script.async=true;}
  let timer;
  const cleanup=()=>{clearTimeout(timer);script.removeEventListener('load',done);script.removeEventListener('error',fail)};
  const done=()=>{cleanup();window.lottie?.loadAnimation?resolve(window.lottie):reject(Error('Lottie runtime unavailable'))};
  const fail=()=>{cleanup();reject(Error('Lottie runtime load failed'))};
  script.addEventListener('load',done,{once:true});script.addEventListener('error',fail,{once:true});timer=setTimeout(fail,15000);
  if(window.lottie?.loadAnimation)done();else if(install)document.head.append(script);
 });
 return runtimePromise;
}
export function mountValueAnimations(root){
 const controller=new AbortController(),{signal}=controller;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let disposed=false,suspended=false;
 const entries=VALUE_ART.map(spec=>{
  const slot=root.querySelector('#values [data-about-art="'+spec.id+'"]');
  if(!slot)throw Error('Missing Section 4 slot '+spec.id);
  const fallback=document.createElement('img');fallback.className='ccab-value-final';fallback.src=base+spec.fallback;fallback.alt=spec.alt;fallback.decoding='async';fallback.loading='lazy';
  // The original approved PNG remains a safe decode/fetch fallback.
  if(spec.fallback.endsWith('.webp'))fallback.addEventListener('error',()=>{fallback.src=base+spec.fallback.replace(/\.webp$/,'.png')},{once:true});
  const host=document.createElement('div');host.className='ccab-value-lottie';host.setAttribute('aria-hidden','true');
  slot.append(fallback,host);slot.dataset.valueMotion='idle';slot.dataset.valueCycles='0';slot.dataset.artComplete='true';
  return {spec,slot,host,fallback,actor:null,near:false,visible:false,ready:false,loading:false,failed:false,initTimer:0,timer:0,phase:'start',cycles:0};
 });
 const state=(e,s)=>{e.slot.dataset.valueMotion=s};
 const hideNative=e=>{e.host.removeAttribute('data-visible');e.fallback.removeAttribute('aria-hidden')};
 const showNative=e=>{e.host.dataset.visible='true';e.fallback.setAttribute('aria-hidden','true')};
 const clear=e=>{if(e.timer)clearTimeout(e.timer);e.timer=0};
 const active=e=>!disposed&&e.ready&&e.visible&&!document.hidden&&!suspended&&!motion.matches;
 const arm=(e,delay,fn)=>{if(e.timer||!active(e))return;e.timer=setTimeout(()=>{e.timer=0;if(active(e))fn()},delay)};
 const fail=(e,error)=>{if(disposed||e.failed)return;e.failed=true;e.ready=false;clear(e);clearTimeout(e.initTimer);e.actor?.destroy();e.actor=null;hideNative(e);state(e,'failed');console.warn('Section 4 '+e.spec.id+' fallback:',error)};
 function begin(e){
  if(!active(e))return;
  e.phase='playing';e.actor.setDirection(e.spec.direction);
  e.actor.goToAndStop(0,true);
  delete e.slot.dataset.finalFrame;showNative(e);state(e,'playing');e.actor.play();
 }
 function fadeForReplay(e){
  if(!active(e))return;
  // Reveal the matching still before fading the native actor. Reset only after
  // its opacity has reached zero; never flash a blank or the wrong end pose.
  if(!e.fallback.complete||!e.fallback.naturalWidth){arm(e,HOLD,()=>fadeForReplay(e));return}
  e.phase='fade';hideNative(e);state(e,'resetting');arm(e,FADE,()=>begin(e));
 }
 function complete(e){
  if(disposed||e.failed||e.phase!=='playing')return;
  e.actor.goToAndStop(e.spec.final,true);
  e.cycles++;e.slot.dataset.valueCycles=String(e.cycles);e.slot.dataset.finalFrame=String(e.spec.final);e.phase='hold';
  if(active(e)){showNative(e);state(e,'complete');arm(e,HOLD,()=>fadeForReplay(e))}else state(e,'paused');
 }
 function sync(e){
  if(disposed||e.failed)return;
  if(motion.matches){clear(e);e.actor?.pause();hideNative(e);state(e,'reduced');return}
  if(e.near&&!e.loading&&!e.ready)void init(e);
  if(!e.ready)return;
  if(!active(e)){clear(e);e.actor.pause();state(e,'paused');return}
  if(e.phase==='start'){begin(e);return}
  if(e.phase==='hold'){showNative(e);state(e,'complete');arm(e,HOLD,()=>fadeForReplay(e));return}
  if(e.phase==='fade'){hideNative(e);state(e,'resetting');arm(e,FADE,()=>begin(e));return}
  showNative(e);
  if(e.slot.dataset.valueMotion!=='playing'){state(e,'playing');e.actor.play()}
 }
 async function init(e){
  if(disposed||e.loading||e.ready||e.failed)return;e.loading=true;state(e,'loading');const start=performance.now();
  try{
   const [lottie,data]=await Promise.all([sharedRuntime(),fetch(base+e.spec.file+'.json',{signal}).then(r=>{if(!r.ok)throw Error('Animation HTTP '+r.status);return r.json()})]);
   if(disposed)return;
   // Art 4 retains the exact supplied self-contained embedded asset.
   // Permit only the exact self-contained PNG form, never an external URL.
   if(data.w!==e.spec.size||data.h!==e.spec.size||data.fr!==30||data.ip!==0||data.op!==e.spec.final+1||data.assets?.some(a=>a.p&&(!e.spec.embedded||a.e!==1||a.u!==''||!a.p.startsWith('data:image/png;base64,'))))throw Error('Original timeline/asset contract mismatch');
   const actor=lottie.loadAnimation({container:e.host,renderer:'svg',autoplay:false,loop:false,animationData:data,rendererSettings:{preserveAspectRatio:'xMidYMid meet',progressiveLoad:false}});e.actor=actor;actor.setSpeed(1);actor.setDirection(e.spec.direction);
   const initialized=()=>{if(disposed||e.ready||e.failed)return;clearTimeout(e.initTimer);actor.goToAndStop(0,true);e.ready=true;e.slot.dataset.initMs=(performance.now()-start).toFixed(1);state(e,'ready');sync(e)};
   e.initTimer=setTimeout(()=>fail(e,Error('SVG initialization timed out')),15000);
   actor.addEventListener('DOMLoaded',initialized);actor.addEventListener('data_failed',()=>fail(e,Error('Native Lottie data failure')));actor.addEventListener('error',()=>fail(e,Error('Native Lottie rendering failure')));actor.addEventListener('complete',()=>complete(e));
   if(actor.isLoaded)initialized();
  }catch(error){fail(e,error)}
 }
 const find=target=>entries.find(e=>e.slot===target);
 const preload=new IntersectionObserver(items=>{for(const i of items){const e=find(i.target);e.near=i.isIntersecting;sync(e)}},{rootMargin:'700px 0px'});
 const playback=new IntersectionObserver(items=>{for(const i of items){const e=find(i.target);e.visible=i.isIntersecting&&i.intersectionRatio>=.15;sync(e)}},{threshold:[0,.15]});
 for(const e of entries){preload.observe(e.slot);playback.observe(e.slot)}
 const syncAll=()=>entries.forEach(sync);
 motion.addEventListener('change',syncAll,{signal});document.addEventListener('visibilitychange',syncAll,{signal});
 const destroy=()=>{if(disposed)return;disposed=true;controller.abort();preload.disconnect();playback.disconnect();for(const e of entries){clear(e);clearTimeout(e.initTimer);e.actor?.destroy();e.host.remove();e.fallback.remove();delete e.slot.dataset.valueMotion}};
 window.addEventListener('pagehide',event=>{if(event.persisted){suspended=true;syncAll()}else destroy()},{signal});window.addEventListener('pageshow',()=>{suspended=false;syncAll()},{signal});
 syncAll();return destroy;
}
