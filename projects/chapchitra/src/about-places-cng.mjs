// Original CNG export, independent of the rotating typography ring.
export const CNG_URL='/assets/about/CHAPCHITRA_CNG_RUNNING.json';
export function mountPlacesCng(root){
 const slot=root.querySelector('#street-story #round'),el=document.createElement('div');
 el.className='ccab-places-cng';el.hidden=true;el.setAttribute('role','img');el.setAttribute('aria-label','Animated illustrated CNG auto-rickshaw');el.dataset.cngState='idle';el.dataset.cngLoops='0';slot.append(el);
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),abort=new AbortController(),{signal}=abort;
 let selected='People',visible=false,actor=null,ready=false,loading=false,disposed=false;
 const sync=()=>{
  el.hidden=selected!=='Places';
  if(!ready)return;
  if(selected==='Places')slot.dataset.artComplete='true';
  if(motion.matches){actor.goToAndStop(0,true);el.dataset.cngState='rest'}
  else if(selected==='Places'&&visible&&!document.hidden){actor.play();el.dataset.cngState='playing'}
  else{actor.pause();el.dataset.cngState='paused'}
 };
 const runtime=()=>new Promise((resolve,reject)=>{
  if(window.lottie?.loadAnimation)return resolve(window.lottie);
  const script=[...document.scripts].find(s=>s.getAttribute('src')==='/motion/c01/vendor/lottie.min.js');
  if(!script)return reject(Error('Shared Lottie runtime missing'));
  script.addEventListener('load',()=>window.lottie?.loadAnimation?resolve(window.lottie):reject(Error('Shared Lottie runtime unavailable')),{once:true,signal});
  script.addEventListener('error',()=>reject(Error('Shared Lottie runtime failed')),{once:true,signal});
 });
 const init=async()=>{
  if(loading||ready||disposed)return;loading=true;el.dataset.cngState='loading';
  try{
   const [lottie,data]=await Promise.all([runtime(),fetch(CNG_URL,{signal}).then(r=>{if(!r.ok)throw Error('CNG asset unavailable');return r.json()})]);
   if(disposed)return;
   if(data.w!==900||data.h!==900||data.fr!==60||data.ip!==0||data.op!==180)throw Error('Original CNG timeline mismatch');
   actor=lottie.loadAnimation({container:el,renderer:'svg',loop:true,autoplay:false,animationData:data});
   actor.setSpeed(1);
   actor.addEventListener('loopComplete',()=>{el.dataset.cngLoops=String(Number(el.dataset.cngLoops)+1)});
   const loaded=()=>{if(ready||disposed)return;ready=true;sync()};
   actor.addEventListener('DOMLoaded',loaded);
   actor.addEventListener('data_failed',()=>{el.dataset.cngState='failed';console.error('CNG render failed')});
   if(actor.isLoaded)loaded();
  }catch(e){if(!disposed){el.dataset.cngState='failed';console.error('CNG initialization failed',e)}}
 };
 const observer=new IntersectionObserver(entries=>{for(const e of entries){visible=e.isIntersecting&&e.intersectionRatio>=.08;if(visible&&selected==='Places')init();sync()}},{threshold:[0,.08]});
 observer.observe(slot);document.addEventListener('visibilitychange',sync,{signal});motion.addEventListener('change',sync,{signal});
 window.addEventListener('pagehide',e=>{if(e.persisted){actor?.pause()}else{disposed=true;abort.abort();observer.disconnect();actor?.destroy();el.remove()}},{signal});
 window.addEventListener('pageshow',sync,{signal});
 return {select(name){selected=name;if(name==='Places'&&visible)init();sync()}};
}
