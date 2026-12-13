/**
 * Postbuild CHAPCHITRA V2 derivative admission gate.
 * Fail closed on missing/corrupted data, unexpected timing or original source
 * mutation. Run after npm run build in the isolated feature checkout.
 */
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {V2_APPROVED_LOSSLESS} from './lottie-v2-lossless-build.mjs';
const root=resolve(import.meta.dirname,'..');
const sha=b=>createHash('sha256').update(b).digest('hex');
const rows=[];
for(const spec of V2_APPROVED_LOSSLESS){
 const p=resolve(root,'dist/assets',spec.asset);
 const bytes=await readFile(p),data=JSON.parse(bytes);
 assert.equal(sha(bytes),spec.candidate,'V2 exact output SHA mismatch: '+spec.asset);
 assert.equal(data.fr,spec.fr,'FPS drift: '+spec.asset);
 assert.equal(data.op-data.ip,spec.frames,'frame length drift: '+spec.asset);
 assert.equal(data.layers.length,spec.layers,'layer count drift: '+spec.asset);
 rows.push({file:spec.asset,generatedSha256:sha(bytes),bytes:bytes.length,fps:data.fr,durationSeconds:(data.op-data.ip)/data.fr,passed:true});
}
const workerMaster=await readFile(resolve(root,'src/assets/about/worker4-people.json'));
assert.equal(sha(workerMaster),V2_APPROVED_LOSSLESS[0].original,'Worker4 approved original changed');
console.log(JSON.stringify({checked:rows.length,masterUnchanged:true,results:rows},null,2));
