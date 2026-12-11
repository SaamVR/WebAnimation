import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {VALUE_ART} from '../src/about-values-lottie.mjs';

const expected={
 'stories.json':[1724129,'505254c3d63924bde8854d1137ee56dca6f923b10c6be90737cfc9985291f07f'],
 'bengal.json':[1221445,'5ff47e1ed9c590b7bee8ff106747c1488c64f794a524613f8e5e59db9792259c'],
 'stories-final.png':[131387,'3aac55d3319a28723f2a2e50337faf11b58f65b22535213e6a3aeb70973a9cbb'],
 'bengal-final.png':[132203,'d0ec3440a01cfbb2d721f5f6029ef48baacfbab5f235962bfb52c9a7fc0295a7']
};
test('Section 4 exact owner vector and fallback bytes, no other slots',()=>{
 assert.deepEqual(VALUE_ART.map(x=>x.id),['value-01','value-02','value-04']);
 for(const [name,[bytes,sha]] of Object.entries(expected)){
  const data=readFileSync(new URL('../src/assets/about/section4/'+name,import.meta.url));
  assert.equal(data.length,bytes,name);
  assert.equal(createHash('sha256').update(data).digest('hex'),sha,name);
  if(name.endsWith('.json')){
   const j=JSON.parse(data);
   assert.equal(j.fr,30);assert.equal(j.ip,0);assert.equal(j.op,150);
   assert.equal(j.w,name==='stories.json'?512:420);assert.equal(j.h,j.w);
   assert.ok(!j.assets?.some(a=>a.p&&(true||a.e!==1||a.u!==''||!a.p.startsWith('data:image/png;base64,'))));
  }
 }
});

test('Icon 4 exact original forward export, frame order, hold and fallback',()=>{
 const a=VALUE_ART.find(x=>x.id==='value-04');
 assert.equal(a.direction,1);assert.equal(a.final,131);
 const bytes=readFileSync(new URL('../src/assets/about/section4/'+a.file+'.json',import.meta.url));
 assert.equal(bytes.length,891790);
 assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),'617d87b66a7315110e55c9925f6f783536945e7e');
 const j=JSON.parse(bytes);
 assert.deepEqual([j.w,j.h,j.fr,j.ip,j.op],[420,420,30,0,132]);
 assert.deepEqual(j.markers.map(m=>m.cm),['Flat','Fold walls','Printed shirt 1','Printed shirt 2','Printed shirt 3','Short flaps','Long flaps','Tape','Seal','Completed package hold']);
 assert.equal(j.layers.filter(l=>/^Printed shirt [123]/.test(l.nm)).length,3);
 assert.ok(j.layers.some(l=>l.nm==='Original CHAPCHITRA seal'&&l.ip===108&&l.op===132));
 const fallback=readFileSync(new URL('../src/assets/about/section4/'+a.fallback,import.meta.url),'utf8');
 assert.match(fallback,/viewBox="0 0 420 420"/);assert.match(fallback,/frame 131/);assert.match(fallback,/data:image\/png;base64,/);
 assert.doesNotMatch(fallback,/<script|https?:\/\/(?!www\.w3\.org)/i);
});
