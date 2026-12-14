/**
 * CHAPCHITRA: exact-release, exact-byte, all-22 live optimization verifier.
 *
 * Use AFTER the designated staging owner merges/deploys:
 *   CC_LIVE_VERIFY_ROOT=https://chapchitra-webanimation.onrender.com \
 *   CC_LIVE_VERIFY_SHA=<actual merged 40-character SHA> \
 *   node scripts/lottie-final-live-verify.mjs
 *
 * Local equivalent with an isolated production build/preview:
 *   CC_LIVE_VERIFY_ROOT=http://127.0.0.1:4179 \
 *   CC_LIVE_VERIFY_SHA=<HEAD of that exact local build> \
 *   node scripts/lottie-final-live-verify.mjs
 *
 * Required: marker and ALL 22 returned decoded animation JSONs must
 * match immutable SHA-256 in cumulative register. This is stronger than
 * only observing the site's general health or one release marker.
 * Do not use response Content-Length to claim network bytes; fetch may
 * transparently decompress. Live wire transfer needs a separate
 * Accept-Encoding: br measurement.
 */
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const reportRoot=resolve(import.meta.dirname,'..');
const source=JSON.parse(await readFile(resolve(reportRoot,'docs/optimization/lottie-22-final-cumulative.json'),'utf8'));
const url=(process.env.CC_LIVE_VERIFY_ROOT||'').replace(/\/$/,'');
const sha=process.env.CC_LIVE_VERIFY_SHA||'';
if(!/^[0-9a-f]{40}$/.test(sha))throw Error('Require exact deployed 40-char CC_LIVE_VERIFY_SHA; not source feature head');
const target=new URL(url);
if(!(target.protocol==='https:'&&target.hostname==='chapchitra-webanimation.onrender.com'||
     target.protocol==='http:'&&['127.0.0.1','localhost'].includes(target.hostname))){
 throw Error('Live verifier only permits existing CHAPCHITRA Render domain or local loopback');
}
assert.equal(target.pathname,'/','Root URL required, no extra path');
assert.equal(source.rows.length,22,'Expected final 22 immutable asset paths');
const get=async path=>{
 const res=await fetch(url+path,{headers:{'Cache-Control':'no-cache','Accept-Encoding':'br'} ,signal:AbortSignal.timeout(25000)});
 const body=Buffer.from(await res.arrayBuffer());
 return {status:res.status,bytes:body,type:res.headers.get('content-type'),encoding:res.headers.get('content-encoding')};
};
const marker=await get('/releases/'+sha+'/release.json?verify='+Date.now());
assert.equal(marker.status,200,'Exact merged SHA release marker not live');
const release=JSON.parse(marker.bytes);
assert.equal(release.sourceSHA,sha,'Site not serving the exact approved merged SHA');
const entries=[],fingerprint=bytes=>createHash('sha256').update(bytes).digest('hex');
try{
 for(const r of source.rows){
  const path='/assets/'+r.asset;
  const a=await get(path+'?release='+sha);
  const actual=fingerprint(a.bytes),correct=a.status===200&&actual===r.finalSHA256;
  const result={asset:r.asset,status:a.status,decodedBytes:a.bytes.length,expectedDecodedBytes:r.finalRawBytes,
   decodedSha256:actual,expectedSha256:r.finalSHA256,correct,contentType:a.type,contentEncoding:a.encoding};
  entries.push(result);
  console.log('EXACT_LIVE',r.asset,a.status,a.bytes.length,correct?'SHA_PASS':'SHA_FAIL');
  assert.ok(correct,'Staging served incorrect optimized animation data: '+r.asset);
 }
 const originals=await get('/assets/about/section4/stories-final.png?release='+sha);
 const derived=await get('/assets/about/section4/stories-final.webp?release='+sha);
 const expectedPNG='3aac55d3319a28723f2a2e50337faf11b58f65b22535213e6a3aeb70973a9cbb';
 const expectedWebP='5aebc653e0d82b38a6fd4ad726a97aab2a32582fb44b133be9cf79498cc6f6d9';
 assert.equal(originals.status,200);assert.equal(derived.status,200);
 assert.equal(fingerprint(originals.bytes),expectedPNG,'Original PNG fallback mutated or missing in live');
 assert.equal(fingerprint(derived.bytes),expectedWebP,'Lossless WebP derivative mutated or missing in live');
 for(const path of ['/','/about/','/artists-edit/','/shop/']){
  const r=await get(path+'?release='+sha);assert.equal(r.status,200,'Required route not published: '+path);
 }
 const summary={pass:true,verifiedAt:new Date().toISOString(),url,releaseSha:sha,files:entries.length,
  totalDecodedAnimationBytes:entries.reduce((a,x)=>a+x.decodedBytes,0),
  baselineOriginalRawBytes:source.total.originalRawBytes,modeledBrotliQ6OriginalBytes:source.total.originalBrotliQ6Bytes,
  modeledBrotliQ6FinalBytes:source.total.finalBrotliQ6Bytes,
  clarification:'Content is HTTP-fetched, exact SHA verified AFTER automatic Content-Encoding decompression. Do not report decoded bytes or Brotli-Q6 model as actual HTTP wire transfer.',
  staticRGBAFallback:{originalPngStatus:originals.status,derivedWebpStatus:derived.status,
   pngSha256:expectedPNG,webpSha256:expectedWebP},
  entries};
 await mkdir(resolve(reportRoot,'perf-results'),{recursive:true});
 const filename=resolve(reportRoot,'perf-results/final-live-lottie-22-sha-proof.json');
 await writeFile(filename,JSON.stringify(summary,null,2)+'\n');
 console.log('CHAPCHITRA_22_LIVE_SHA_PASS',JSON.stringify({releaseSha:sha,files:entries.length,bytes:summary.totalDecodedAnimationBytes,report:filename}));
}catch(e){console.error('CHAPCHITRA_22_LIVE_SHA_FAILURE',String(e.stack||e));process.exitCode=1;}
