/**
 * V3: admit three previously pixel-exact lossless candidates, never
 * mutating approved source masters. All transformations run after src copy
 * and V2 materialization, strictly within dist/assets.
 * No numeric rounding, path edits, FPS/duration/easing changes.
 */
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {pruneStaticKeyframes} from './lottie-v2-lossless-build.mjs';
export const V3_LOSSLESS=Object.freeze([
 Object.freeze({asset:'worktable-workers/worker2-roller.json',
  source:'367b3f5d10a1f8dce6af0e1ce7f34a86d6b538d62614b97cd62d222ffe8620a0',
  result:'1ff358b723e134eccf9e4b3d63fb7a3872482411536016e0048ef4f854ead1b4',
  fps:30,frames:102,layers:11,removed:996}),
 Object.freeze({asset:'about/worker2-about.json',
  source:'92c0647ba5596a016e6511cf59cc73e637d9e3ca5ada02c140ee8206e0d30c04',
  result:'2dfb4ba8c5ff2b33c4295219ceaae118e1b0a5dd734b26de0f1c277fab3fb67e',
  fps:30,frames:102,layers:11,removed:996}),
 Object.freeze({asset:'about/section4/unpacking.json',
  source:'ed976562506212d4a934ad97520998201326e4c9e5bdcc6b4e1160c625dd8f41',
  result:'d62bd4339d795cacfd9a8bbd0f8327a968e5788ecd3f066e58c5ae7609366f23',
  fps:30,frames:150,layers:1,removed:874})
]);
const digest=b=>createHash('sha256').update(b).digest('hex');
export async function applyLosslessV3({root,log=console.log}){
 const assets=resolve(root,'dist/assets'),report=[];
 for(const spec of V3_LOSSLESS){
  const filepath=resolve(assets,spec.asset);
  assert(filepath.startsWith(assets+sep),'Out-of-scope asset');
  const original=await readFile(filepath);
  assert.equal(digest(original),spec.source,'V3 original owner source changed: '+spec.asset);
  const animation=JSON.parse(original),snapshot={
   w:animation.w,h:animation.h,fr:animation.fr,ip:animation.ip,op:animation.op,
   layers:animation.layers.length,assets:animation.assets?.length??0
  };
  assert.equal(snapshot.fr,spec.fps);assert.equal(snapshot.op-snapshot.ip,spec.frames);
  assert.equal(snapshot.layers,spec.layers);
  const stats=pruneStaticKeyframes(animation);
  assert.equal(stats.removed,spec.removed,'Pruning changed unexpectedly: '+spec.asset);
  assert.deepStrictEqual({
   w:animation.w,h:animation.h,fr:animation.fr,ip:animation.ip,op:animation.op,
   layers:animation.layers.length,assets:animation.assets?.length??0
  },snapshot,'Metadata unexpectedly changed');
  const candidate=Buffer.from(JSON.stringify(animation));
  assert.equal(digest(candidate),spec.result,'V3 derivative SHA drift: '+spec.asset);
  assert(candidate.length<original.length);
  await writeFile(filepath,candidate);
  const row={asset:spec.asset,originalSha256:spec.source,
   optimizedSha256:spec.result,originalRawBytes:original.length,
   optimizedRawBytes:candidate.length,savedRawBytes:original.length-candidate.length,
   fps:spec.fps,durationSeconds:spec.frames/spec.fps,
   removedStaticKeyframes:stats.removed,originalMastersPreserved:true};
  report.push(row);log('V3 source-preserving build derivative',row);
 }
 return report;
}
