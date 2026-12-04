// Section 3 navigation. Artwork playback remains owned by its existing players.
export const PPP_NAMES=['People','Places','Prints'];
export const PPP_DWELL_MS=11000;
const sprite='/assets/about/ppp-buttons.svg';
const icon=(path)=>'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export function pppNavigationMarkup(){
 const dots=PPP_NAMES.map((name,i)=>'<button type="button" data-ppp-index="'+i+'" aria-pressed="'+(i===0)+'" aria-label="'+name+'"><svg class="ccab-dot-art" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="'+sprite+'#ppp-'+(i===0?'active':'inactive')+'"/></svg><svg class="ccab-dot-progress" viewBox="0 0 44 44" aria-hidden="true" focusable="false"><circle cx="22" cy="22" r="20" pathLength="100" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="100" stroke-dashoffset="100"/></svg></button>').join('');
 return '<div class="ccab-ppp-nav" role="group" aria-label="Slideshow controls"><button class="ccab-ppp-arrow" type="button" data-ppp-step="-1" aria-label="Previous slide">'+icon('M15 5l-7 7 7 7')+'</button><div class="ccab-dots" role="group" aria-label="Choose a theme">'+dots+'</div><button class="ccab-ppp-arrow" type="button" data-ppp-step="1" aria-label="Next slide">'+icon('M9 5l7 7-7 7')+'</button><button class="ccab-ppp-play" type="button" aria-label="Pause slideshow" data-ppp-play><span class="ccab-pause-icon">'+icon('M9 5v14M15 5v14')+'</span><span class="ccab-play-icon">'+icon('M9 5l11 7-11 7z')+'</span></button></div>';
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
export function mountPppCarousel(section,applySlide){
 const dots=[...section.querySelectorAll('.ccab-dots button')],headings=[...section.querySelectorAll('[data-ppp-heading]')],play=section.querySelector('[data-ppp-play]'),desc=section.querySelector('#desc'),motion=matchMedia('(prefers-reduced-motion: reduce)'),abort=new AbortController(),{signal}=abort;
 const clock=createPppClock();let index=0,visible=false,hover=false,keyboard=false,paused=false,away=false,frame=0,last=0,painted=-1,touch=null;
 const on=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal});
 const running=()=>visible&&!hover&&!keyboard&&!paused&&!motion.matches&&!document.hidden&&!away;
 function paint(force=false){
  const value=Math.round(clock.progress*100);
  if(force||painted!==value){painted=value;dots[index].querySelector('.ccab-dot-progress circle').setAttribute('stroke-dashoffset',String(100-value));section.dataset.pppProgress=String(value)}
 }
 function sync(){
  const disabled=motion.matches;
  play.disabled=disabled;play.dataset.paused=String(paused||disabled);
  play.setAttribute('aria-label',disabled?'Autoplay disabled by reduced motion':paused?'Play slideshow':'Pause slideshow');
  section.dataset.pppAutoplay=disabled?'reduced':running()?'playing':'paused';
  desc.setAttribute('aria-live',running()?'off':'polite');
  if(running()){if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
  else if(frame){cancelAnimationFrame(frame);frame=0}
 }
 function tick(now){
  frame=0;if(!running()){sync();return}
  const worker=section.querySelector('.ccab-people-worker'),cng=section.querySelector('.ccab-places-cng');
  const done=worker?.dataset.workerState==='rest'&&worker.dataset.workerCycles==='3';
  const loops=cng?.dataset.cngState==='playing'?Number(cng.dataset.cngLoops||0):null;
  const advance=clock.tick(Math.min(250,now-last),index,done,loops);last=now;paint();
  if(advance){choose(index+1,false);return}
  frame=requestAnimationFrame(tick);
 }
 function choose(i,manual=true){
  const next=(i+PPP_NAMES.length)%PPP_NAMES.length;
  if(frame){cancelAnimationFrame(frame);frame=0}
  if(manual)desc.setAttribute('aria-live','polite');
  if(next!==index){index=next;applySlide(index)}
  clock.reset();painted=-1;
  dots.forEach((dot,n)=>{const active=n===index;dot.setAttribute('aria-pressed',String(active));dot.querySelector('use').setAttribute('href',sprite+'#ppp-'+(active?'active':'inactive'));dot.querySelector('.ccab-dot-progress circle').setAttribute('stroke-dashoffset','100')});
  headings.forEach((h,n)=>{if(n===index)h.setAttribute('aria-current','true');else h.removeAttribute('aria-current')});
  paint(true);sync();
 }
 dots.forEach((dot,i)=>on(dot,'click',()=>choose(i)));
 headings.forEach((h,i)=>on(h,'click',()=>choose(i)));
 section.querySelectorAll('[data-ppp-step]').forEach(b=>on(b,'click',()=>choose(index+Number(b.dataset.pppStep))));
 on(play,'click',()=>{paused=!paused;sync()});
 on(section,'pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;sync()}});
 on(section,'pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;sync()}});
 on(section,'focusin',e=>{if(e.target.matches(':focus-visible')){keyboard=true;sync()}});
 on(section,'focusout',e=>{if(!section.contains(e.relatedTarget)){keyboard=false;sync()}});
 on(section,'keydown',e=>{keyboard=true;sync();if(e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();choose(index+(e.key==='ArrowRight'?1:-1));dots[index].focus()}});
 on(section,'touchstart',e=>{if(e.touches.length===1&&!e.target.closest('button'))touch={x:e.touches[0].clientX,y:e.touches[0].clientY};else touch=null},{passive:true});
 on(section,'touchcancel',()=>{touch=null},{passive:true});
 on(section,'touchend',e=>{if(!touch)return;const t=e.changedTouches[0],dx=t.clientX-touch.x,dy=t.clientY-touch.y;touch=null;if(Math.abs(dx)>=55&&Math.abs(dx)>Math.abs(dy)*1.4)choose(index+(dx<0?1:-1))},{passive:true});
 const io=new IntersectionObserver(entries=>{for(const e of entries){visible=e.isIntersecting&&e.intersectionRect.height>0;sync()}},{threshold:0});io.observe(section);
 on(document,'visibilitychange',sync);on(motion,'change',sync);on(window,'pagehide',e=>{away=true;sync();if(!e.persisted){io.disconnect();abort.abort()}});on(window,'pageshow',()=>{away=false;sync()});
 choose(0,false);
}
