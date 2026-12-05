// Approved C07 export, played verbatim by the site's existing self-hosted Lottie runtime.
// This module is imported only on a non-empty checkout or a valid confirmation.
export const C07_ASSET='/assets/c07/chapchitra-c07.json';
const POSTER='/assets/c07/completed-package.png';
const RUNTIME='/motion/c01/vendor/lottie.min.js';
const SHA='75059b1acb217101d3f28735aed2e21e4eb19d1917034b518940b8718961c61d';
const CACHE='chapchitra-c07-prefetch-'+SHA.slice(0,16);
const BYTES=345157;
let preloadPromise,runtimePromise;
const mounted=new WeakSet();
const now=()=>performance.now();

async function verified(text){
 const bytes=new TextEncoder().encode(text);
 if(bytes.byteLength!==BYTES)throw Error('C07 source length mismatch');
 if(!globalThis.crypto?.subtle)throw Error('C07 integrity verification unavailable');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 if(hash!==SHA)throw Error('C07 source digest mismatch');
 const data=JSON.parse(text);
 if(data.w!==512||data.h!==512||data.fr!==30||data.ip!==0||data.op!==132)throw Error('C07 source metadata mismatch');
 return data;
}
function cached(view,consume=false){
 try{const value=view.sessionStorage.getItem(CACHE);if(consume)view.sessionStorage.removeItem(CACHE);return value}catch{return null}
}
async function fetchApproved(view){
 const started=now(), controller=new AbortController();
 const timer=view.setTimeout(()=>controller.abort(),7000);
 try{
  const response=await view.fetch(C07_ASSET,{signal:controller.signal,credentials:'same-origin',priority:'low'});
  if(!response.ok)throw Error('C07 HTTP '+response.status);
  const text=await response.text(),data=await verified(text);
  return {text,data,source:'network',bytes:BYTES,loadMs:Math.round(now()-started)};
 }finally{view.clearTimeout(timer)}
}
async function getApproved(view){
 const started=now(),text=cached(view,true);
 if(text){try{return {data:await verified(text),source:'checkout-prefetch',bytes:BYTES,loadMs:Math.round(now()-started)}}catch{}}
 return fetchApproved(view);
}
export function scheduleC07Preload(view=window){
 if(view.matchMedia('(prefers-reduced-motion: reduce)').matches||preloadPromise)return;
 const preload=()=>{
  if(view.matchMedia('(prefers-reduced-motion: reduce)').matches||cached(view))return;
  preloadPromise=fetchApproved(view).then(({text})=>{
   try{view.sessionStorage.setItem(CACHE,text)}catch{}
  }).catch(()=>{});
 };
 if(typeof view.requestIdleCallback==='function')view.requestIdleCallback(preload,{timeout:900});
 else view.setTimeout(preload,200);
}
function loadRuntime(view){
 if(view.lottie?.loadAnimation)return Promise.resolve(view.lottie);
 if(runtimePromise)return runtimePromise;
 runtimePromise=new Promise((resolve,reject)=>{
  const doc=view.document;
  let script=doc.querySelector('script[src="'+RUNTIME+'"]');
  const existing=!!script;
  if(!script){script=doc.createElement('script');script.src=RUNTIME;script.async=true}
  const cleanup=()=>{view.clearTimeout(timer);script.removeEventListener('load',loaded);script.removeEventListener('error',failed)};
  const loaded=()=>{cleanup();view.lottie?.loadAnimation?resolve(view.lottie):reject(Error('Lottie unavailable'))};
  const failed=()=>{cleanup();reject(Error('Lottie failed to load'))};
  const timer=view.setTimeout(failed,7000);
  script.addEventListener('load',loaded,{once:true});
  script.addEventListener('error',failed,{once:true});
  if(!existing)doc.head.append(script);
 });
 return runtimePromise;
}
export async function mountC07(slot,panel,view=window){
 if(!slot||!panel||!slot.isConnected||mounted.has(slot))return;
 mounted.add(slot);
 const stage=slot.querySelector('.cc-c07-stage');
 if(!stage)return;
 const fresh=slot.dataset.c07Fresh==='true', media=view.matchMedia('(prefers-reduced-motion: reduce)');
 let actor,initTimer,playTimer,poster,active=true,started=false,terminal=false;
 const heading=slot.closest('.cc-buy-success-heading');
 const setState=value=>{slot.dataset.c07State=value;if(heading)heading.dataset.c07Layout=value==='complete'?'settled':value==='check'?'compact':'active'};
 const cleanupActor=()=>{
  view.clearTimeout(initTimer);view.clearTimeout(playTimer);
  if(actor){const old=actor;actor=null;try{old.destroy()}catch{}}
  stage.replaceChildren();
 };
 const check=()=>{if(!active)return;slot.dataset.c07Fresh='false';setState('check')};
 const showPoster=reason=>{
  if(!active||terminal)return;
  terminal=true;cleanupActor();slot.dataset.c07Fallback=reason;
  const img=view.document.createElement('img');
  poster=img;img.width=512;img.height=512;img.alt='';img.decoding='async';
  img.onload=()=>{if(active&&poster===img)setState('fallback')};
  img.onerror=()=>{if(active&&poster===img){stage.replaceChildren();check()}};
  stage.append(img);img.src=POSTER;
 };
 const dispose=()=>{
  if(!active)return;active=false;terminal=true;cleanupActor();poster=null;
  media.removeEventListener?.('change',onMotionChange);slot.dataset.c07Fresh='false';setState('check');
 };
 const onMotionChange=event=>{if(event.matches&&!terminal)showPoster('reduced-motion')};
 view.addEventListener('pagehide',dispose,{once:true});
 media.addEventListener?.('change',onMotionChange);
 if(media.matches){cached(view,true);showPoster('reduced-motion');return}
 if(!fresh){cached(view,true);check();return}
 setState('loading');
 const t0=now();
 try{
  const [loaded,lottie]=await Promise.all([getApproved(view),loadRuntime(view)]);
  if(!active||terminal||!slot.isConnected)return;
  if(media.matches){showPoster('reduced-motion');return}
  slot.dataset.c07AssetBytes=String(loaded.bytes);slot.dataset.c07AssetSource=loaded.source;
  slot.dataset.c07AssetLoadMs=String(loaded.loadMs);
  actor=lottie.loadAnimation({container:stage,renderer:'svg',loop:false,autoplay:false,
   animationData:loaded.data,rendererSettings:{preserveAspectRatio:'xMidYMid meet',progressiveLoad:false,hideOnTransparent:true}});
  let playStart=0,previous=0,ticks=0,maxGap=0;
  const fail=()=>{if(!terminal)showPoster('animation-load-failed')};
  const begin=()=>{
   if(!active||terminal||started||!actor||!slot.isConnected)return;
   if(media.matches){showPoster('reduced-motion');return}
   if(actor.totalFrames!==132||actor.frameRate!==30){fail();return}
   view.clearTimeout(initTimer);
   slot.dataset.c07InitMs=String(Math.round(now()-t0));
   slot.dataset.c07Frames='132';slot.dataset.c07Fps='30';slot.dataset.c07Plays='1';
   actor.goToAndStop(0,true);setState('playing');playStart=now();previous=playStart;started=true;
   actor.play();playTimer=view.setTimeout(fail,15000);
  };
  actor.addEventListener('DOMLoaded',begin);
  actor.addEventListener('data_failed',fail);
  actor.addEventListener('error',fail);
  actor.addEventListener('enterFrame',()=>{
   if(!started||terminal||!active)return;
   const time=now();maxGap=Math.max(maxGap,time-previous);previous=time;ticks++;
  });
  actor.addEventListener('complete',()=>{
   if(!active||terminal||!started)return;
   terminal=true;view.clearTimeout(playTimer);
   slot.dataset.c07PlaybackMs=String(Math.round(now()-playStart));
   slot.dataset.c07FrameEvents=String(ticks);slot.dataset.c07MaxFrameGapMs=String(Math.round(maxGap));
   // Let the export's transparent last frame paint before the reserved area collapses.
   view.requestAnimationFrame(()=>{
    if(!active)return;cleanupActor();setState('complete');slot.setAttribute('aria-hidden','true');
    panel.dataset.c07Finished='true';
   });
  });
  initTimer=view.setTimeout(fail,8000);
  if(actor.isLoaded)view.requestAnimationFrame(begin);
 }catch{showPoster('animation-load-failed')}
}
