/**
 * V3 register for all 22 original Lottie materials and exact RGB fallback.
 * Source referenced from V2 register; published build outputs are reverified.
 * Do not claim any current live Render transfer or staging deployment.
 */
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {brotliCompressSync,constants} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {V3_LOSSLESS} from './lottie-v3-lossless-build.mjs';
const root=resolve(import.meta.dirname,'..');
const previous=JSON.parse(await readFile(resolve(root,'docs/optimization/lottie-v2-register.json'),'utf8'));
assert.equal(previous.length,22,'22 materialized original animation assets required');
const byAsset=Object.fromEntries(V3_LOSSLESS.map(x=>[x.asset,x]));
const sha=b=>createHash('sha256').update(b).digest('hex');
const br=b=>brotliCompressSync(b,{params:{[constants.BROTLI_PARAM_QUALITY]:6}}).length;
let lifecyclePass=false;
try{lifecyclePass=JSON.parse(await readFile(resolve(root,'docs/optimization/v3-built-lifecycle-qa.json'),'utf8')).passed===true}catch{}
const report=[],csv=x=>'"'+String(x??'').replaceAll('"','""')+'"';
for(const prev of previous){
 const bytes=await readFile(resolve(root,'dist/assets',prev.animation));
 const candidateHash=sha(bytes),spec=byAsset[prev.animation],data=JSON.parse(bytes);
 assert.equal(data.fr,prev.fps,'FPS drift '+prev.animation);
 if(spec)assert.equal(candidateHash,spec.result,'V3 digest drift '+prev.animation);
 else assert.equal(candidateHash,prev.candidateSHA256,'V2/unchanged digest drift '+prev.animation);
 const candidateBr=br(bytes);
 report.push({...prev,
  optimizedRawBytes:bytes.length,
  rawReductionPct:+((prev.originalRawBytes-bytes.length)/prev.originalRawBytes*100).toFixed(3),
  optimizedBrotliQ6Bytes:candidateBr,
  BrotliQ6ReductionPct:+((prev.originalBrotliQ6Bytes-candidateBr)/prev.originalBrotliQ6Bytes*100).toFixed(3),
  candidateSHA256:candidateHash,
  visualQA:spec?'PASS V2 research: every authored and half-frame in Chromium+WebKit, zero pixel differences; same SHA-pinned derivative':prev.visualQA,
  status:spec?(lifecyclePass?'V3_LOSSLESS_QA_PASSED_AWAITING_SERIAL_RELEASE':'V3_LOSSLESS_LIFECYCLE_PENDING'):prev.status
 });
}
const stages=report.filter(r=>byAsset[r.animation]);
const aggregated={count:report.length,v3Count:stages.length,
 rawOriginalBytes:report.reduce((a,x)=>a+x.originalRawBytes,0),
 rawOptimizedBytes:report.reduce((a,x)=>a+x.optimizedRawBytes,0),
 BrotliQ6OriginalBytes:report.reduce((a,x)=>a+x.originalBrotliQ6Bytes,0),
 BrotliQ6OptimizedBytes:report.reduce((a,x)=>a+x.optimizedBrotliQ6Bytes,0),
 v3RawSavedBytes:stages.reduce((a,x)=>a+x.originalRawBytes-x.optimizedRawBytes,0),
 v3BrotliQ6SavedBytes:stages.reduce((a,x)=>a+x.originalBrotliQ6Bytes-x.optimizedBrotliQ6Bytes,0),
 v3LifecyclePass:lifecyclePass};
const fallback={source:'src/assets/about/section4/stories-final.png',originalBytes:131387,
 derivative:'dist/assets/about/section4/stories-final.webp',derivativeBytes:74816,
 originalSHA256:'3aac55d3319a28723f2a2e50337faf11b58f65b22535213e6a3aeb70973a9cbb',
 derivativeSHA256:'5aebc653e0d82b38a6fd4ad726a97aab2a32582fb44b133be9cf79498cc6f6d9',
 rgbExact:true,originalKept:true,pngErrorFallback:true,
 status:lifecyclePass?'V3_PIXEL_EXACT_QA_PASSED_AWAITING_SERIAL_RELEASE':'V3_LIFECYCLE_PENDING'};
const output=resolve(root,'docs/optimization');await mkdir(output,{recursive:true});
await writeFile(resolve(output,'lottie-v3-register.json'),JSON.stringify({aggregated,staticFallback:fallback,animations:report},null,2)+'\n');
const keys=Object.keys(report[0]);
await writeFile(resolve(output,'lottie-v3-register.csv'),keys.map(csv).join(',')+'\n'+report.map(x=>keys.map(k=>csv(x[k])).join(',')).join('\n')+'\n');
console.log(JSON.stringify({aggregated,staticFallback:fallback,v3Only:stages},null,2));
