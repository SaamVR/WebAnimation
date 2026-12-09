// Section 3 navigation. Artwork playback remains owned by its existing players.
export const PPP_NAMES=['People','Places','Prints'];
export const PPP_DWELL_MS=11000;
export const PPP_IDLE_MS=8000;
const sprite='/assets/about/ppp-buttons.svg';
const icon=(path)=>'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export function pppNavigationMarkup(){
 const dots=PPP_NAMES.map((name,i)=>'<button type="button" data-ppp-index="'+i+'" aria-pressed="'+(i===0)+'" aria-label="'+name+'"><svg class="ccab-dot-art" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use class="ccab-art-active" href="'+sprite+'#ppp-active"/><use class="ccab-art-inactive" href="'+sprite+'#ppp-inactive"/></svg></button>').join('');
 return '<div class="ccab-ppp-nav" role="group" aria-label="Slideshow controls"><button class="ccab-ppp-arrow" type="button" data-ppp-step="-1" aria-label="Previous slide">'+icon('M15 5l-7 7 7 7')+'</button><div class="ccab-dots" role="group" aria-label="Choose a theme">'+dots+'</div><button class="ccab-ppp-arrow" type="button" data-ppp-step="1" aria-label="Next slide">'+icon('M9 5l7 7-7 7')+'</button><button class="ccab-ppp-play" type="button" aria-label="Pause slideshow" data-ppp-play>Pause slideshow</button></div>';
}
// Pure dwell clock. A completed People drawing and CNG loop boundary are gates,
// not changes to the animations' original timing.
export function createPppClock(dwell=PPP_DWELL_MS){
 let elapsed=0, boundary=null;
 return {
  reset(){elapsed=0;boundary=null},
  tick(delta,index,workerDone,cngLoops){
   elapsed=Math.min(dwell,elapsed+Math.max(0,delta));
   if(elapsed<dwell)return false;
   if(index===0)return workerDone;
   if(index===1){if(cngLoops===null)return false;if(boundary===null){boundary=cngLoops;return false}return cngLoops>boundary}
   return true;
  },
  get progress(){return elapsed/dwell}
 };
}
// One scheduler owns both the inactivity deadline and the slide countdown.
export function createPppInactivity(delay=PPP_IDLE_MS){
 let until=0;
 return {mark(now){until=now+delay},remaining(now){return Math.max(0,until-now)}};
}
export function mountPppCarousel(section,applySlide){
 const dots=[...section.querySelectorAll('.ccab-dots button')],headings=[...section.querySelectorAll('[data-ppp-heading]')],play=section.querySelector('[data-ppp-play]'),desc=section.querySelector('#desc'),motion=matchMedia('(prefers-reduced-motion: reduce)'),abort=new AbortController(),{signal}=abort;
 const clock=createPppClock(),idle=createPppInactivity(),pointers=new Set(),keys=new Set();
 let index=0,visible=false,paused=false,away=false,frame=0,wake=0,last=0,painted=-1,touch=null;
 const on=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal});
 const eligible=()=>visible&&!paused&&!motion.matches&&!document.hidden&&!away&&!pointers.size&&!keys.size;
 const control=e=>e instanceof Element&&!!e.closest('.ccab-ppp-nav,[data-ppp-heading]');
 function paint(force=false){const value=Math.round(clock.progress*100);if(force||painted!==value){painted=value;section.dataset.pppProgress=String(value)}}
 function cancel(){if(frame){cancelAnimationFrame(frame);frame=0}if(wake){clearTimeout(wake);wake=0}}
 function sync(){
  const disabled=motion.matches,remaining=idle.remaining(performance.now()),running=eligible()&&remaining===0;
  play.disabled=disabled;play.dataset.paused=String(paused||disabled);
  const label=disabled?'Autoplay disabled by reduced motion':paused?'Play slideshow':'Pause slideshow';
  play.setAttribute('aria-label',label);play.textContent=label;
  section.dataset.pppAutoplay=disabled?'reduced':running?'playing':'paused';
  desc.setAttribute('aria-live',running?'off':'polite');
  if(running){if(wake){clearTimeout(wake);wake=0}if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
  else{cancel();if(eligible()&&remaining>0)wake=setTimeout(()=>{wake=0;sync()},Math.ceil(remaining))}
 }
 function activity(){idle.mark(performance.now());clock.reset();paint(true);sync()}
 function tick(now){
  frame=0;if(!eligible()||idle.remaining(now)>0){sync();return}
  const worker=section.querySelector('.ccab-people-worker'),cng=section.querySelector('.ccab-places-cng');
  const done=worker?.dataset.workerState==='rest'&&worker.dataset.workerCycles==='3';
  const loops=cng?.dataset.cngState==='playing'?Number(cng.dataset.cngLoops||0):null;
  const advance=clock.tick(Math.min(250,now-last),index,done,loops);last=now;paint();
  if(advance){choose(index+1,false);return}frame=requestAnimationFrame(tick);
 }
 function choose(i,manual=true){
  cancel();const next=(i+PPP_NAMES.length)%PPP_NAMES.length;
  if(manual){idle.mark(performance.now());desc.setAttribute('aria-live','polite')}
  if(next!==index){index=next;applySlide(index)}
  clock.reset();painted=-1;
  dots.forEach((dot,n)=>dot.setAttribute('aria-pressed',String(n===index)));
  headings.forEach((h,n)=>{if(n===index)h.setAttribute('aria-current','true');else h.removeAttribute('aria-current')});
  paint(true);sync();
 }
 dots.forEach((dot,i)=>on(dot,'click',()=>choose(i)));
 headings.forEach((h,i)=>on(h,'click',()=>choose(i)));
 section.querySelectorAll('[data-ppp-step]').forEach(b=>on(b,'click',()=>choose(index+Number(b.dataset.pppStep))));
 on(play,'click',()=>{paused=!paused;activity()});
 // Actual pointer activity (not a stationary hover) restarts the eight-second grace.
 on(section,'pointerover',e=>{if(e.pointerType==='mouse'&&control(e.target)&&!control(e.relatedTarget))activity()});
 on(section,'pointermove',e=>{if(e.pointerType==='mouse'&&control(e.target))activity()});
 on(section,'pointerdown',e=>{if(control(e.target)||e.pointerType==='touch'){pointers.add(e.pointerId);activity()}});
 const release=e=>{if(pointers.delete(e.pointerId))activity()};
 on(window,'pointerup',release);on(window,'pointercancel',release);
 on(section,'focusin',e=>{if(control(e.target))activity()});
 on(section,'keydown',e=>{if(!control(e.target))return;keys.add(e.code||e.key);activity();if(e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();choose(index+(e.key==='ArrowRight'?1:-1));dots[index].focus()}});
 on(window,'keyup',e=>{if(keys.delete(e.code||e.key))activity()});
 on(window,'blur',()=>{if(keys.size||pointers.size){keys.clear();pointers.clear();activity()}});
 on(section,'touchstart',e=>{if(e.touches.length===1&&!e.target.closest('button')){touch={x:e.touches[0].clientX,y:e.touches[0].clientY};activity()}else touch=null},{passive:true});
 on(section,'touchcancel',()=>{touch=null;activity()},{passive:true});
 on(section,'touchend',e=>{if(!touch)return;const t=e.changedTouches[0],dx=t.clientX-touch.x,dy=t.clientY-touch.y;touch=null;activity();if(Math.abs(dx)>=55&&Math.abs(dx)>Math.abs(dy)*1.4)choose(index+(dx<0?1:-1))},{passive:true});
 const io=new IntersectionObserver(entries=>{for(const e of entries){visible=e.isIntersecting&&e.intersectionRect.height>0;sync()}},{threshold:0});io.observe(section);
 on(document,'visibilitychange',()=>{if(document.hidden){keys.clear();pointers.clear();touch=null}sync()});on(motion,'change',sync);
 on(window,'pagehide',e=>{away=true;sync();if(!e.persisted){io.disconnect();abort.abort()}});on(window,'pageshow',()=>{away=false;sync()});
 choose(0,false);
}
