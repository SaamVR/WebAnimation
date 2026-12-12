// Section 5 Art 7: exact owner-supplied native Lottie, independently mounted.
// No edits to the 700x735, 60 FPS, 300-frame authored JSON or its final PNG.
const SOURCE='/assets/about/section5/art7-worker5.json';
const STILL='/assets/about/section5/art7-worker5-foreground-final.png';
const RUNTIME='/motion/c01/vendor/lottie.min.js'; // Existing site-wide lottie-web copy.
const HOLD_MS=900, RESET_FADE_MS=220;
let runtimePromise;

function sharedLottie(){
 if(window.lottie?.loadAnimation)return Promise.resolve(window.lottie);
 if(runtimePromise)return runtimePromise;
 runtimePromise=new Promise((resolve,reject)=>{
  const script=[...document.scripts].find(s=>s.getAttribute('src')===RUNTIME);
  if(!script){reject(Error('Site Lottie runtime script missing'));return}
  let timeout;
  const cleanup=()=>{clearTimeout(timeout);script.removeEventListener('load',done);script.removeEventListener('error',fail)};
  const done=()=>{cleanup();window.lottie?.loadAnimation?resolve(window.lottie):reject(Error('Site Lottie runtime unavailable'))};
  const fail=()=>{cleanup();reject(Error('Site Lottie runtime failed to load'))};
  script.addEventListener('load',done,{once:true});script.addEventListener('error',fail,{once:true});
  timeout=setTimeout(fail,15000);
  if(window.lottie?.loadAnimation)done();
 });
 return runtimePromise;
}

export function mountArt7(root){
 const slot=root.querySelector('.ccab-edit [data-about-art="art-07"]');
 if(!slot)throw Error('Section 5 Art 7 slot missing');
 const fallback=document.createElement('img');
 fallback.className='ccab-art7-final';
 fallback.src=STILL;
 fallback.alt='Worker 5 lifts a paint bucket; the spilled paint becomes an illustrated design';
 fallback.decoding='async';
 const host=document.createElement('div');
 host.className='ccab-art7-lottie';host.setAttribute('aria-hidden','true');
 slot.append(fallback,host);
 slot.dataset.artComplete='true';slot.dataset.art7Cycles='0';
 const controller=new AbortController(),{signal}=controller;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const s={actor:null,ready:false,loading:false,failed:false,near:false,visible:false,phase:'start',cycles:0,timer:0,initTimer:0};
 let destroyed=false,suspended=false;
 const state=value=>{slot.dataset.art7State=value};
 const clear=()=>{if(s.timer)clearTimeout(s.timer);s.timer=0};
 const showStill=()=>{host.removeAttribute('data-visible');fallback.removeAttribute('aria-hidden')};
 const showActor=()=>{host.dataset.visible='true';fallback.setAttribute('aria-hidden','true')};
 const active=()=>!destroyed&&!s.failed&&s.ready&&s.visible&&!document.hidden&&!suspended&&!reduced.matches;
 const arm=(delay,fn)=>{if(s.timer||!active())return;s.timer=setTimeout(()=>{s.timer=0;if(active())fn()},delay)};
 const fail=error=>{
  if(destroyed||s.failed)return;
  s.failed=true;s.ready=false;clear();clearTimeout(s.initTimer);
  s.actor?.destroy();s.actor=null;
  showStill();state('failed');
  console.warn('CHAPCHITRA Section 5 Art 7 static fallback:',error);
 };
 function begin(){
  if(!active())return;
  s.phase='playing';
  s.actor.setDirection(1);
  s.actor.goToAndStop(0,true);
  showActor();state('playing');s.actor.play();
 }
 function revealFinalBeforeReset(){
  if(!active())return;
  // The supplied final PNG matches the last authored pose. Fade the native
  // actor out before rewinding; the reset must never flash a blank frame.
  if(!fallback.complete||!fallback.naturalWidth){arm(HOLD_MS,revealFinalBeforeReset);return}
  s.phase='fading';showStill();state('resetting');
  arm(RESET_FADE_MS,begin);
 }
 function complete(){
  if(destroyed||s.failed||s.phase!=='playing')return;
  s.actor.goToAndStop(299,true);s.cycles++;
  slot.dataset.art7Cycles=String(s.cycles);slot.dataset.art7FinalFrame='299';
  s.phase='holding';
  if(active()){showActor();state('complete');arm(HOLD_MS,revealFinalBeforeReset)}
  else state('paused');
 }
 function sync(){
  if(destroyed||s.failed)return;
  if(reduced.matches){
   clear();s.actor?.pause();showStill();state('reduced');return;
  }
  if(s.near&&!s.loading&&!s.ready)void init();
  if(!s.ready)return;
  if(!active()){clear();s.actor.pause();state('paused');return}
  if(s.phase==='start'){begin();return}
  if(s.phase==='holding'){showActor();state('complete');arm(HOLD_MS,revealFinalBeforeReset);return}
  if(s.phase==='fading'){showStill();state('resetting');arm(RESET_FADE_MS,begin);return}
  showActor();
  if(slot.dataset.art7State!=='playing'){state('playing');s.actor.play()}
 }
 async function init(){
  if(destroyed||s.loading||s.ready||s.failed)return;
  s.loading=true;state('loading');
  try{
   const [lottie,data]=await Promise.all([
    sharedLottie(),
    fetch(SOURCE,{signal}).then(r=>{if(!r.ok)throw Error('Art 7 JSON HTTP '+r.status);return r.json()})
   ]);
   if(destroyed)return;
   if(data.w!==700||data.h!==735||data.fr!==60||data.ip!==0||data.op!==300||
      data.layers?.length!==14||data.assets?.length!==0)
    throw Error('Art 7 authored export identity mismatch');
   const actor=lottie.loadAnimation({
    container:host,renderer:'svg',autoplay:false,loop:false,
    animationData:data,rendererSettings:{preserveAspectRatio:'xMidYMid meet',progressiveLoad:false}
   });
   s.actor=actor;actor.setSpeed(1);actor.setDirection(1);
   const ready=()=>{
    if(destroyed||s.ready||s.failed)return;
    clearTimeout(s.initTimer);
    // Suppress ONLY the static duplicate backdrop in the native renderer. The
    // exact user-supplied JSON remains untouched; the existing 700x700 circle
    // supplies the required single #8A503B terracotta background.
    const backdrop=actor.renderer?.elements?.find(el=>el?.data?.nm==='Original circular background');
    if(!backdrop?.baseElement){fail(Error('Art 7 source backdrop layer could not be isolated'));return}
    backdrop.baseElement.style.visibility='hidden';
    slot.dataset.art7Backdrop='site-only';
    actor.goToAndStop(0,true);
    s.ready=true;state('ready');sync();
   };
   s.initTimer=setTimeout(()=>fail(Error('Art 7 SVG initialization timeout')),15000);
   actor.addEventListener('DOMLoaded',ready);
   actor.addEventListener('data_failed',()=>fail(Error('Art 7 native data failed')));
   actor.addEventListener('error',()=>fail(Error('Art 7 native SVG rendering failed')));
   actor.addEventListener('complete',complete);
   if(actor.isLoaded)ready();
  }catch(error){if(!destroyed)fail(error)}
 }
 const nearObserver=new IntersectionObserver(items=>{
  for(const item of items){s.near=item.isIntersecting;sync()}
 },{rootMargin:'650px 0px'});
 const visibleObserver=new IntersectionObserver(items=>{
  for(const item of items){s.visible=item.isIntersecting&&item.intersectionRatio>=.15;sync()}
 },{threshold:[0,.15]});
 nearObserver.observe(slot);visibleObserver.observe(slot);
 const syncAll=()=>sync();
 reduced.addEventListener('change',syncAll,{signal});
 document.addEventListener('visibilitychange',syncAll,{signal});
 const destroy=()=>{
  if(destroyed)return;destroyed=true;controller.abort();clear();
  clearTimeout(s.initTimer);nearObserver.disconnect();visibleObserver.disconnect();
  s.actor?.destroy();host.remove();fallback.remove();delete slot.dataset.art7State;
 };
 window.addEventListener('pagehide',event=>{
  if(event.persisted){suspended=true;sync()}else destroy();
 },{signal});
 window.addEventListener('pageshow',()=>{suspended=false;sync()},{signal});
 showStill();state(reduced.matches?'reduced':'idle');sync();
 return destroy;
}
