import test from 'node:test';
import assert from 'node:assert/strict';
import {mountScrollNavbar,createNavScrollState} from '../src/nav-scroll.mjs';
test('top stays visible; cumulative direction thresholds resist jitter',()=>{
 const s=createNavScrollState();assert.equal(s.step(0),'pinned');
 assert.equal(s.step(10),'pinned');assert.equal(s.step(25),'visible');assert.equal(s.step(50),'hidden');
 for(const y of [49,50,48,49,47,49])assert.equal(s.step(y),'hidden');
 assert.equal(s.step(37),'visible');assert.equal(s.step(0),'pinned');
});
test('fast down, small upward reversal, pinned overlays and overscroll',()=>{
 const s=createNavScrollState();assert.equal(s.step(500),'hidden');assert.equal(s.step(493),'hidden');assert.equal(s.step(488),'visible');
 assert.equal(s.step(800),'hidden');assert.equal(s.step(1000,{pinned:true}),'pinned');
 assert.equal(s.step(1000),'visible');assert.equal(s.step(1010),'visible');assert.equal(s.step(1040),'hidden');assert.equal(s.step(-5),'pinned');
});

test('lease restore preserves previous hidden mode',()=>{const s=createNavScrollState();assert.equal(s.step(500),'hidden');assert.equal(s.restore(540,true),'hidden');assert.equal(s.step(540),'hidden');assert.equal(s.step(526),'visible');assert.equal(s.restore(0,true),'pinned')});

test('navbar reads the live scroll range after dynamic document growth without observing root or body',()=>{
 const previous=globalThis.MutationObserver;globalThis.MutationObserver=class{observe(){}disconnect(){}};
 const root={scrollHeight:1000,clientHeight:800,classList:{contains:()=>false}};
 const handlers=new Map(),frames=[];
 const view={scrollY:0,addEventListener:(n,f)=>handlers.set(n,f),requestAnimationFrame:f=>(frames.push(f),frames.length),cancelAnimationFrame(){}};
 const doc={documentElement:root,activeElement:null,addEventListener(){}};
 const header={dataset:{},hasAttribute:()=>false,querySelector:()=>({hidden:true}),contains:()=>false,addEventListener(){}};
 try{const dispose=mountScrollNavbar(header,doc,view);
  const scroll=y=>{view.scrollY=y;handlers.get('scroll')();frames.shift()()};
  scroll(180);assert.equal(header.dataset.ccScrollNav,'hidden');
  root.scrollHeight=3000;scroll(500);assert.equal(header.dataset.ccScrollNav,'hidden');
  scroll(485);assert.equal(header.dataset.ccScrollNav,'visible');
  root.scrollHeight=850;scroll(500);assert.equal(header.dataset.ccScrollNav,'visible');
  scroll(0);assert.equal(header.dataset.ccScrollNav,'pinned');dispose();
 }finally{if(previous===undefined)delete globalThis.MutationObserver;else globalThis.MutationObserver=previous}
});
