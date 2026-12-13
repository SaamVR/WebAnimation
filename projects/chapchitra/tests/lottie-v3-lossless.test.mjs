import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pruneStaticKeyframes} from '../scripts/lottie-v2-lossless-build.mjs';
import {V3_LOSSLESS} from '../scripts/lottie-v3-lossless-build.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
test('V3 source-to-build derivatives are deterministic and originals immutable',()=>{
 for(const spec of V3_LOSSLESS){
  const source=readFileSync(new URL('../src/assets/'+spec.asset,import.meta.url));
  assert.equal(sha(source),spec.source,spec.asset+' original source SHA');
  const j=JSON.parse(source),snapshot={
   w:j.w,h:j.h,fr:j.fr,ip:j.ip,op:j.op,layers:j.layers.length,assets:j.assets?.length??0};
  const stats=pruneStaticKeyframes(j);
  assert.equal(stats.removed,spec.removed,spec.asset+' exact removed count');
  assert.equal(sha(Buffer.from(JSON.stringify(j))),spec.result,spec.asset+' derivative SHA');
  assert.deepStrictEqual({
   w:j.w,h:j.h,fr:j.fr,ip:j.ip,op:j.op,layers:j.layers.length,assets:j.assets?.length??0},snapshot);
  assert.equal(spec.fps,30);
  assert.equal(spec.frames,spec.asset.includes('unpacking')?150:102);
  assert.equal(sha(readFileSync(new URL('../src/assets/'+spec.asset,import.meta.url))),spec.source);
 }
});
test('V3 scope excludes all potentially lossy methods and V2 masters',()=>{
 assert.deepStrictEqual(V3_LOSSLESS.map(x=>x.asset),
  ['worktable-workers/worker2-roller.json','about/worker2-about.json','about/section4/unpacking.json']);
 const source=readFileSync(new URL('../scripts/lottie-v3-lossless-build.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(source,/Math\.round\(|\.toFixed\(|frameRate\s*=/);
 const build=readFileSync(new URL('../scripts/build.mjs',import.meta.url),'utf8');
 assert.ok(build.indexOf('await applyLosslessV2({root});')<build.indexOf('await applyLosslessV3({root});'));
});
