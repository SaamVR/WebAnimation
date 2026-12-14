/** Deterministic 22-asset V2 register, sourced from baseline V1 build and
 * verified V2 dist outputs. No source writes. Run only after npm run build. */
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {brotliCompressSync,constants} from 'node:zlib';
import assert from 'node:assert/strict';
import {V2_APPROVED_LOSSLESS} from './lottie-v2-lossless-build.mjs';
const root=resolve(import.meta.dirname,'..'),sha=b=>createHash('sha256').update(b).digest('hex');
const br=b=>brotliCompressSync(b,{params:{[constants.BROTLI_PARAM_QUALITY]:6}}).length;
const baseline=JSON.parse(await readFile(resolve(root,'docs/optimization/v2-experiments/remaining-register.json'),'utf8'));
assert.equal(baseline.length,22,'V2 baseline inventory not exactly 22');
const approved=Object.fromEntries(V2_APPROVED_LOSSLESS.map(x=>[x.asset,x]));
const research=new Set(['worktable-workers/worker2-roller.json','about/worker2-about.json','about/section4/unpacking.json']);
const live=JSON.parse(await readFile(resolve(root,'docs/optimization/lottie-v1-live-transfer.json'),'utf8'));
const liveLookup=Object.fromEntries(live.assets.map(x=>[x.asset,x]));
const rows=[];
for(const old of baseline){
 const file=old.asset,buf=await readFile(resolve(root,'dist/assets',file));
 const data=JSON.parse(buf);if(!Array.isArray(data.layers)||typeof data.fr!=='number')throw Error('Missing Lottie '+file);
 const newBr=br(buf),newSha=sha(buf),spec=approved[file];
 if(spec){
  assert.equal(old.sourceSHA256,spec.original,'V2 source drift in register');
  assert.equal(newSha,spec.candidate,'V2 candidate drift in register');
 }else assert.equal(old.sourceSHA256,newSha,'Unexpected derivative outside 3-file V2 scope: '+file);
 const row={
  animation:file,
  originalRawBytes:old.rawBytes,optimizedRawBytes:buf.length,
  rawReductionPct:+((old.rawBytes-buf.length)/old.rawBytes*100).toFixed(3),
  originalBrotliQ6Bytes:old.originalBrotliQ6,optimizedBrotliQ6Bytes:newBr,
  BrotliQ6ReductionPct:+((old.originalBrotliQ6-newBr)/old.originalBrotliQ6*100).toFixed(3),
  lastMeasuredLiveBrotliBytes:liveLookup[file]?.transferredBytes??null,
  fps:data.fr,durationSeconds:+((data.op-data.ip)/data.fr).toFixed(5),
  visualQA:spec?'PASS: all integer/half frames (Chromium+WebKit), zero pixel differences':
    research.has(file)?'PASS: sampled 21 positions per engine, DENSE QA PENDING':'Unchanged V1 materialized asset',
  status:spec?'RELEASE_CANDIDATE_BUILD_ONLY_LOSSLESS':research.has(file)?'RESEARCH_ONLY_NOT_IN_BUILD':'UNCHANGED',
  originalSHA256:old.sourceSHA256,candidateSHA256:newSha,rollbackSHA256:old.sourceSHA256
 };
 rows.push(row);
}
const outputs=resolve(root,'docs/optimization');await mkdir(outputs,{recursive:true});
await writeFile(resolve(outputs,'lottie-v2-register.json'),JSON.stringify(rows,null,2)+'\n');
const csv=x=>'"'+String(x??'').replaceAll('"','""')+'"';
const keys=Object.keys(rows[0]);
await writeFile(resolve(outputs,'lottie-v2-register.csv'),keys.map(csv).join(',')+'\n'+rows.map(r=>keys.map(k=>csv(r[k])).join(',')).join('\n')+'\n');
const aggregate={assets:rows.length,accepted:rows.filter(x=>x.status.startsWith('RELEASE')).length,
 sourceRawBytes:rows.reduce((a,x)=>a+x.originalRawBytes,0),candidateRawBytes:rows.reduce((a,x)=>a+x.optimizedRawBytes,0),
 baselineBrotliQ6Bytes:rows.reduce((a,x)=>a+x.originalBrotliQ6Bytes,0),
 candidateBrotliQ6Bytes:rows.reduce((a,x)=>a+x.optimizedBrotliQ6Bytes,0)};
console.log(JSON.stringify({aggregate,accepted:rows.filter(x=>x.status.startsWith('RELEASE'))},null,2));
