import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pruneStaticKeyframes,V2_APPROVED_LOSSLESS} from '../scripts/lottie-v2-lossless-build.mjs';

const sha=b=>createHash('sha256').update(b).digest('hex');
const worker=V2_APPROVED_LOSSLESS[0];
test('V2 owner-authored Worker 4 source immutable and candidate deterministic',()=>{
 const original=readFileSync(new URL('../src/assets/about/worker4-people.json',import.meta.url));
 assert.equal(sha(original),worker.original);
 const data=JSON.parse(original);
 const sourceMetadata=[data.w,data.h,data.fr,data.ip,data.op,data.layers.length,data.nm];
 const stats=pruneStaticKeyframes(data);
 assert.equal(stats.removed,2645);
 assert.equal(sha(Buffer.from(JSON.stringify(data),'utf8')),worker.candidate);
 assert.deepStrictEqual([data.w,data.h,data.fr,data.ip,data.op,data.layers.length,data.nm],sourceMetadata);
 assert.equal(sha(readFileSync(new URL('../src/assets/about/worker4-people.json',import.meta.url))),worker.original);
});
test('V2 release scope is only three hash-pinned build derivatives',()=>{
 assert.deepStrictEqual(V2_APPROVED_LOSSLESS.map(a=>a.asset),[
  'about/worker4-people.json','c05/icon01-final.json','about/section5/art7-worker5.json'
 ]);
 for(const x of V2_APPROVED_LOSSLESS){
  assert.match(x.original,/^[a-f0-9]{64}$/);
  assert.match(x.candidate,/^[a-f0-9]{64}$/);
  assert.equal(typeof x.removed,'number');
 }
});
test('V2 removes only demonstrably constant intermediate tweens',()=>{
 const constant={k:[
  {t:0,s:[7],e:[7],i:{x:[.667],y:[.667]},o:{x:[.333],y:[.333]}},
  {t:1,s:[7],e:[7],i:{x:[.2],y:[.2]},o:{x:[.9],y:[.9]}},
  {t:2,s:[7],e:[8],i:{x:[.667],y:[.667]},o:{x:[.333],y:[.333]}},
  {t:3,s:[8]}
 ]};
 const copy=structuredClone(constant);
 const stats=pruneStaticKeyframes(copy);
 assert.equal(stats.removed,1);
 assert.deepStrictEqual(copy.k.map(x=>x.t),[0,2,3]);
 assert.deepStrictEqual(copy.k[0].i,constant.k[0].i);
 assert.deepStrictEqual(copy.k[1].e,constant.k[2].e);
});
test('V2 preserves morphing endpoints, nonconstant interpolation, and unknown schema',()=>{
 const fixtures=[
  {k:[{t:0,s:[0],e:[5],i:{},o:{}},{t:1,s:[5],e:[10],i:{},o:{}},{t:2,s:[10]}]},
  {k:[{t:0,s:[0],e:[3],i:{},o:{}},{t:1,s:[0],e:[3],i:{},o:{}},{t:2,s:[0]}]},
  {k:[{t:0,s:[4],e:[4],i:{},o:{}},{t:1,s:[4],e:[4],i:{},o:{},custom:true},{t:2,s:[4]}]},
  {k:[{t:0,s:[{v:[[0,0]],i:[[0,0]],o:[[0,0]],c:false}],e:[{v:[[1,0]],i:[[0,0]],o:[[0,0]],c:false}],i:{},o:{}},
      {t:1,s:[{v:[[1,0]],i:[[0,0]],o:[[0,0]],c:false}],e:[{v:[[2,0]],i:[[0,0]],o:[[0,0]],c:false}],i:{},o:{}},
      {t:2,s:[{v:[[2,0]],i:[[0,0]],o:[[0,0]],c:false}]}]}
 ];
 for(const fixture of fixtures){
  const original=structuredClone(fixture);
  assert.equal(pruneStaticKeyframes(fixture).removed,0);
  assert.deepStrictEqual(fixture,original);
 }
});
