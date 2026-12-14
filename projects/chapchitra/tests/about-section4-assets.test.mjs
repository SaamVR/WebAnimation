import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {VALUE_ART} from '../src/about-values-lottie.mjs';

const expected={
 'stories.json':[1724129,'505254c3d63924bde8854d1137ee56dca6f923b10c6be90737cfc9985291f07f'],
 'bengal.json':[1221445,'5ff47e1ed9c590b7bee8ff106747c1488c64f794a524613f8e5e59db9792259c'],
 'stories-final.png':[131387,'3aac55d3319a28723f2a2e50337faf11b58f65b22535213e6a3aeb70973a9cbb'],
 'bengal-final.png':[132203,'d0ec3440a01cfbb2d721f5f6029ef48baacfbab5f235962bfb52c9a7fc0295a7'],
 'ordinary.json':[2097139,'da3db99affd11cab3749852653c08de518ec0d3490ef8df2e1f165c871bf3d2b'],
 'unpacking.json':[1826693,'ed976562506212d4a934ad97520998201326e4c9e5bdcc6b4e1160c625dd8f41']
};
test('Section 4 exact owner vector and fallback bytes, no other slots',()=>{
 assert.deepEqual(VALUE_ART.map(x=>x.id),['value-01','value-02','value-03','value-04']);
 for(const [name,[bytes,sha]] of Object.entries(expected)){
  const data=readFileSync(new URL('../src/assets/about/section4/'+name,import.meta.url));
  assert.equal(data.length,bytes,name);
  assert.equal(createHash('sha256').update(data).digest('hex'),sha,name);
  if(name.endsWith('.json')){
   const j=JSON.parse(data);
   assert.equal(j.fr,30);assert.equal(j.ip,0);assert.equal(j.op,150);
   assert.equal(j.w,name==='stories.json'?512:420);assert.equal(j.h,j.w);
   assert.ok(!j.assets?.some(a=>a.p&&(name!=='unpacking.json'||a.e!==1||a.u!==''||!a.p.startsWith('data:image/png;base64,'))));
  }
 }
});

test('Icon 3/4 exact forward authored timelines and rest/hanging fallbacks',()=>{
 for(const [id,filename,markers] of [
 ['value-03','ordinary',['Reach and grip','Load wrist / grip','Break contact','Weighted lift','Reveal print','Controlled lowering','Edge contact / lay flat','Release and return','Rest']],
 ['value-04','unpacking',['Remove tape only','Open long then short flaps','Three shirts rise','Empty box exits concurrently','Cream shirt hangs','Tan shirt hangs','Brown shirt hangs','Final hold']]]){
 const a=VALUE_ART.find(x=>x.id===id);assert.equal(a.file,filename);assert.equal(a.direction,1);assert.equal(a.final,149);
 const j=JSON.parse(readFileSync(new URL('../src/assets/about/section4/'+a.file+'.json',import.meta.url)));
 assert.deepEqual(j.markers.map(m=>m.cm),markers);
 const fallback=readFileSync(new URL('../src/assets/about/section4/'+a.fallback,import.meta.url),'utf8');
 assert.match(fallback,/viewBox="0 0 420 420"/);assert.doesNotMatch(fallback,/<script|https?:\/\/(?!www\.w3\.org)/i);
 }
});
