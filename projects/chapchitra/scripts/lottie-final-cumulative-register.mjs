/**
 * CHAPCHITRA: final cumulative inventory across identical 22 animation paths.
 * Before = frozen V1 baseline of approved ORIGINAL, pre-reencode 22 JSONs.
 * After = V3 built derivatives (V1, V2 and V3 combined). Both Brotli Q6
 * calculations are deterministic LAB estimates, NOT HTTP live transfers.
 * No edits to any artwork, generated site, typography or motion runtime.
 */
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const root=resolve(import.meta.dirname,'..','docs/optimization');
const v1=JSON.parse(await readFile(resolve(root,'lottie-v1-inventory.json'),'utf8'));
const final=JSON.parse(await readFile(resolve(root,'lottie-v3-register.json'),'utf8'));
assert.equal(v1.animations.length,22);assert.equal(final.animations.length,22);
const originals=new Map(v1.animations.map(x=>[x.asset,x]));
const latest=new Map(final.animations.map(x=>[x.animation,x]));
assert.equal(originals.size,22);assert.equal(latest.size,22);
const rows=[];
for(const [asset,x] of originals){
 const y=latest.get(asset);assert(y,'missing same artwork '+asset);
 assert.equal(x.fps,y.fps,'FPS drift '+asset);
 assert.ok(Math.abs(x.durationSeconds-y.durationSeconds)<0.02,'duration drift '+asset);
 const row={asset, originalRawBytes:x.rawBytes, finalRawBytes:y.optimizedRawBytes,
  rawSavedBytes:x.rawBytes-y.optimizedRawBytes,
  originalBrotliQ6Bytes:x.rawBrotliQ6Bytes, finalBrotliQ6Bytes:y.optimizedBrotliQ6Bytes,
  BrotliQ6SavedBytes:x.rawBrotliQ6Bytes-y.optimizedBrotliQ6Bytes,
  originalSHA256:x.sourceSha256,finalSHA256:y.candidateSHA256,fps:x.fps,
  durationSeconds:y.durationSeconds,stage:y.status};
 assert(row.rawSavedBytes>=0&&row.BrotliQ6SavedBytes>=0,'regression in network/raw size '+asset);
 rows.push(row);
}
const sum=name=>rows.reduce((v,x)=>v+x[name],0);
const total={count:rows.length,originalRawBytes:sum('originalRawBytes'),finalRawBytes:sum('finalRawBytes'),
 rawSavedBytes:sum('rawSavedBytes'),rawSavedPercent:+(100*sum('rawSavedBytes')/sum('originalRawBytes')).toFixed(3),
 originalBrotliQ6Bytes:sum('originalBrotliQ6Bytes'),finalBrotliQ6Bytes:sum('finalBrotliQ6Bytes'),
 BrotliQ6SavedBytes:sum('BrotliQ6SavedBytes'),BrotliQ6SavedPercent:+(100*sum('BrotliQ6SavedBytes')/sum('originalBrotliQ6Bytes')).toFixed(3)};
assert.equal(total.originalRawBytes,v1.aggregate.rawBytes);
assert.equal(total.originalBrotliQ6Bytes,v1.aggregate.rawBrotliQ6Bytes);
assert.equal(total.finalRawBytes,final.aggregated.rawOptimizedBytes);
assert.equal(total.finalBrotliQ6Bytes,final.aggregated.BrotliQ6OptimizedBytes);
const notes={basis:'original V1 inventory approved 22 animation materialized JSONs, versus V3 build with V1+V2+V3 exact source-preserving optimizations',network:'Brotli Q6 models; cannot be described as simultaneously loaded or verified Render live HTTP. Compare postdeployment separately.',
 extraStaticFallback:{name:'Homepage Stories final static PNG lossless WebP',originalBytes:131387,webpBytes:74816,sourceMasterUnchanged:true},
 evidence:'1,410 V3 and 2,950 V2 whole and half frame Chromium/WebKit pixel-exact comparisons, V1 separate PNG/WebP identical rendered sampling',
 liveRender:'Only V1 is deployed until protected PR #211 and dependent PR #212 are serially admitted; never assert V2/V3 live.'};
const csv=x=>'"'+String(x??'').replaceAll('"','""')+'"';
const keys=Object.keys(rows[0]);
await writeFile(resolve(root,'lottie-22-final-cumulative.csv'),keys.map(csv).join(',')+'\n'+rows.map(x=>keys.map(k=>csv(x[k])).join(',')).join('\n')+'\n');
await writeFile(resolve(root,'lottie-22-final-cumulative.json'),JSON.stringify({total,notes,rows},null,2)+'\n');
console.log(JSON.stringify(total,null,2));
for(const x of rows.slice().sort((a,b)=>b.BrotliQ6SavedBytes-a.BrotliQ6SavedBytes).slice(0,8))
 console.log(x.asset, 'savings',x.rawSavedBytes,'raw,',x.BrotliQ6SavedBytes,'Brotli');
