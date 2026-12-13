/**
 * CHAPCHITRA V3 post-build admission: all 3 owner-artwork sources pinned,
 * FPS and duration fixed, output derivative SHA exact, fallback pixels exact.
 * No original master modification.
 */
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {V3_LOSSLESS} from './lottie-v3-lossless-build.mjs';
import {V2_APPROVED_LOSSLESS} from './lottie-v2-lossless-build.mjs';
const root=resolve(import.meta.dirname,'..');
const sha=b=>createHash('sha256').update(b).digest('hex');
const results=[];
for(const spec of V3_LOSSLESS){
 const [original,candidate]=await Promise.all([
  readFile(resolve(root,'src/assets',spec.asset)),
  readFile(resolve(root,'dist/assets',spec.asset))]);
 assert.equal(sha(original),spec.source,'Original V3 source drift: '+spec.asset);
 assert.equal(sha(candidate),spec.result,'Built V3 derivative drift: '+spec.asset);
 const before=JSON.parse(original),after=JSON.parse(candidate);
 for(const k of ['w','h','fr','ip','op','nm'])assert.deepStrictEqual(after[k],before[k],spec.asset+' metadata '+k);
 assert.equal(after.layers.length,before.layers.length);
 assert.equal(after.assets?.length,before.assets?.length);
 results.push({asset:spec.asset,originalSHA256:spec.source,candidateSHA256:spec.result,
  originalRawBytes:original.length,candidateRawBytes:candidate.length,
  savedRawBytes:original.length-candidate.length,fps:spec.fps,durationSeconds:spec.frames/spec.fps});
}
for(const spec of V2_APPROVED_LOSSLESS){
 const bytes=await readFile(resolve(root,'dist/assets',spec.asset));
 assert.equal(sha(bytes),spec.candidate,'V2 derivative must remain unchanged: '+spec.asset);
}
const png=await readFile(resolve(root,'src/assets/about/section4/stories-final.png'));
const distPNG=await readFile(resolve(root,'dist/assets/about/section4/stories-final.png'));
const webp=await readFile(resolve(root,'dist/assets/about/section4/stories-final.webp'));
assert.equal(sha(png),'3aac55d3319a28723f2a2e50337faf11b58f65b22535213e6a3aeb70973a9cbb');
assert.equal(sha(distPNG),sha(png),'Original Stories PNG must remain in dist for error fallback');
assert.equal(sha(webp),'5aebc653e0d82b38a6fd4ad726a97aab2a32582fb44b133be9cf79498cc6f6d9');
assert.deepStrictEqual(await sharp(png).ensureAlpha().raw().toBuffer(),
 await sharp(webp).ensureAlpha().raw().toBuffer());
const report={V3count:results.length,V2unchanged:true,storiesRGBAExact:true,
 storiesSourceSHA256:sha(png),storiesDerivativeSHA256:sha(webp),
 storiesOriginalBytes:png.length,storiesWebPBytes:webp.length,results};
console.log(JSON.stringify(report,null,2));
