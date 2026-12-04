import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createPppClock,pppNavigationMarkup,PPP_DWELL_MS,PPP_IDLE_MS,createPppInactivity} from '../src/about-ppp-carousel.mjs';
import {aboutMarkup} from '../src/about-content.mjs';
test('autoplay waits for complete original drawing and next CNG cycle, reset is exact',()=>{
 const clock=createPppClock();assert.equal(PPP_DWELL_MS,11000);
 assert.equal(clock.tick(10999,0,true,null),false);
 assert.equal(clock.tick(1,0,false,null),false);
 assert.equal(clock.progress,1);assert.equal(clock.tick(3400,0,true,null),true);
 clock.reset();assert.equal(clock.progress,0);
 assert.equal(clock.tick(11000,1,false,null),false);
 assert.equal(clock.tick(1000,1,false,4),false);
 assert.equal(clock.tick(500,1,false,4),false);
 assert.equal(clock.tick(1500,1,false,5),true);
 clock.reset();assert.equal(clock.tick(10999,2,false,null),false);
 assert.equal(clock.tick(1,2,false,null),true);
});
test('master is exact and delivery preserves shared illustrated states',()=>{
 const read=n=>readFileSync(new URL(n,import.meta.url));const hash=b=>createHash('sha256').update(b).digest('hex');
 assert.equal(hash(read('../artwork-sources/about/section-3-button-round.svg')),'f5a24e2364fd9709c3e5ab97356bb96bb57ff238d67f1cace3b02901d1ed6308');
 const delivery=read('../src/assets/about/ppp-buttons.svg');assert.equal(hash(delivery),'93d2a942a782225e76962e0794e65b24e45ff04d0e7d6ea1c7b83418c3904451');
 assert.equal((delivery.toString().match(/id="ppp-shadow"/g)||[]).length,1);
 assert.ok(delivery.length<read('../artwork-sources/about/section-3-button-round.svg').length);
 const html=pppNavigationMarkup();assert.equal((html.match(/#ppp-active/g)||[]).length,3);assert.equal((html.match(/#ppp-inactive/g)||[]).length,3);
 assert.match(html,/Previous slide/);assert.match(html,/Next slide/);assert.match(html,/Pause slideshow/);
 assert.equal((aboutMarkup().match(/data-ppp-heading=/g)||[]).length,3);
});

test('eight-second inactivity restarts from every interaction and leaves a fresh dwell',()=>{const idle=createPppInactivity();assert.equal(PPP_IDLE_MS,8000);assert.equal(idle.remaining(0),0);idle.mark(100);assert.equal(idle.remaining(8099),1);idle.mark(8000);assert.equal(idle.remaining(15999),1);assert.equal(idle.remaining(16000),0);const clock=createPppClock();assert.equal(clock.tick(10999,2,true,null),false);assert.equal(clock.tick(1,2,true,null),true)});
test('only five visible navigation controls and no progress overlay; keyboard pause remains',()=>{const html=pppNavigationMarkup();assert.doesNotMatch(html,/ccab-dot-progress|ccab-pause-icon|ccab-play-icon/);assert.equal((html.match(/data-ppp-step=/g)||[]).length,2);assert.equal((html.match(/data-ppp-index=/g)||[]).length,3);assert.match(html,/data-ppp-play>Pause slideshow/);});
