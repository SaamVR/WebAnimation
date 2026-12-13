/**
 * CHAPCHITRA V2: Build-only, SHA-pinned constant-segment keyframe pruning.
 * Writes only materialized dist outputs. The owner-authored source packages
 * (including C05 shards and Art 7 V21) remain unchanged and recoverable.
 *
 * Approval scope: exact-pixel lossless candidates only. No coordinate rounding,
 * temporal resampling, path geometry change, FPS adjustment or mask edits.
 */
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,relative,sep} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {gzipSync,brotliCompressSync,constants} from 'node:zlib';

export const V2_APPROVED_LOSSLESS=Object.freeze([
 Object.freeze({
  asset:'about/worker4-people.json',
  original:'27245746e7bac45b8c130cbe78b7fa148b8a610cc85d8c8af9b5cbe2bfdc1e2f',
  candidate:'5d31ddcbf38f4053d27d062156e0b45ebc9a5af32b1732f5d882700fd7fd8d0e',
  removed:2645,frames:288,fr:60,layers:9
 }),
 Object.freeze({
  asset:'c05/icon01-final.json',
  original:'221856b3a58bfd493622b40d2149d0c43fb76a85f73e3704f30695f9aee57838',
  candidate:'2e439628de9a578e74da61550959296aedb4abe58a6e3c8cdffc1c609dbc9fec',
  removed:236,frames:151,fr:30,layers:14
 }),
 Object.freeze({
  asset:'about/section5/art7-worker5.json',
  original:'5eece06927efcd98486e83903a620fd14e6d00aac667ee854aec702c38c7aa91',
  candidate:'4da99c0acc619f252bfcce7b16603269320949e654b6d6d1cd8e7ee61a3ec66c',
  removed:841,frames:300,fr:60,layers:21
 })
]);
const sha=x=>createHash('sha256').update(x).digest('hex');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const gz=x=>gzipSync(x,{level:9}).length;
const br=x=>brotliCompressSync(x,{params:{[constants.BROTLI_PARAM_QUALITY]:6}}).length;
const allowed=new Set(['t','s','e','i','o','h']);
export function pruneStaticKeyframes(animation){
 const stats={removed:0,segments:0,unchangedArrays:0,changedArrays:0};
 function visit(x){
  if(!x||typeof x!=='object')return;
  if(Array.isArray(x.k)&&x.k.length>2&&x.k.every(k=>
   k&&typeof k==='object'&&typeof k.t==='number'&&k.s!==undefined&&
   Object.keys(k).every(key=>allowed.has(key)))){
   const before=x.k,keep=[before[0]];
   for(let i=1;i<before.length-1;i++){
    const previous=keep.at(-1),current=before[i],next=before[i+1];
    // A removed keyframe may only belong to a mathematical constant-value
    // span. For nonhold spans BOTH outgoing and incoming values are equal.
    // This preserves all nonconstant endpoints, masks, path correspondences,
    // easing and animation boundaries without moving any timestamp.
    const same=eq(previous.s,current.s)&&eq(current.s,next.s);
    const isHold=previous.h===1&&current.h===1;
    const isConstantTween=!previous.h&&!current.h&&previous.i&&previous.o&&current.i&&current.o&&
      (!('e' in previous)||eq(previous.e,current.s))&&
      (!('e' in current)||eq(current.e,next.s));
    if(same&&(isHold||isConstantTween)){stats.removed++;continue;}
    keep.push(current);
   }
   keep.push(before.at(-1));
   if(keep.length!==before.length){x.k=keep;stats.changedArrays++;stats.segments++;}
   else stats.unchangedArrays++;
  }
  for(const v of Object.values(x))visit(v);
 }
 visit(animation);
 return stats;
}
export async function applyLosslessV2({root,logger=console.log}){
 const dist=resolve(root,'dist/assets'),report=[];
 for(const spec of V2_APPROVED_LOSSLESS){
  const filepath=resolve(dist,spec.asset);
  if(!filepath.startsWith(dist+sep))throw Error('V2 unsafe dist path: '+spec.asset);
  const original=await readFile(filepath);
  assert.equal(sha(original),spec.original,'Original master changed: '+spec.asset);
  const data=JSON.parse(original),t0={
   fr:data.fr,ip:data.ip,op:data.op,w:data.w,h:data.h,nm:data.nm,
   layers:data.layers.length,assets:data.assets?.length??0
  };
  assert.equal(t0.fr,spec.fr);assert.equal(t0.layers,spec.layers);
  assert.equal(t0.op-t0.ip,spec.frames);
  const stats=pruneStaticKeyframes(data);
  assert.equal(stats.removed,spec.removed,'V2 pruning changed: '+spec.asset);
  assert.deepStrictEqual({
   fr:data.fr,ip:data.ip,op:data.op,w:data.w,h:data.h,nm:data.nm,
   layers:data.layers.length,assets:data.assets?.length??0
  },t0,'Metadata changed: '+spec.asset);
  const candidate=Buffer.from(JSON.stringify(data),'utf8');
  assert.equal(sha(candidate),spec.candidate,'Candidate identity drift: '+spec.asset);
  assert(candidate.length<original.length);
  // Only serialized dist asset is overwritten; external source and shards
  // are not touched, and the build begins from source every time.
  await writeFile(filepath,candidate);
  const row={asset:spec.asset,sourceSHA256:spec.original,buildSHA256:spec.candidate,
   removedKeyframes:stats.removed,changedArrays:stats.changedArrays,
   originalRawBytes:original.length,buildRawBytes:candidate.length,
   originalBrotliQ6Bytes:br(original),buildBrotliQ6Bytes:br(candidate),
   originalGzip9Bytes:gz(original),buildGzip9Bytes:gz(candidate),
   originalFPS:spec.fr,buildFPS:spec.fr,durationSeconds:(t0.op-t0.ip)/t0.fr,
   originalMorphTopologyPreserved:true,originalTimingPreserved:true,
   transform:'static constant-span keyframe pruning, no geometry, precision, timing or FPS alteration'};
  report.push(row);logger('V2 validated build derivative',row);
 }
 return report;
}
