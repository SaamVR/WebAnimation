/**
 * CHAPCHITRA Lottie V1 — source-preserving, deterministic, lossless candidates.
 * Run after npm run build so C05's gzip shards and Art7's 24 base64 shards are
 * counted as ONE materialized animation each. NEVER modifies src/ or source packs.
 * Default: inventory only. --candidates=DIR creates separate minified copies.
 * --report=FILE saves raw/compressed, complexity and verified transformation data.
 * Optional --promote=REL,REL rewrites ONLY listed materialized dist assets; use
 * exclusively after isolated visual QA and enforced checks.
 */
import {readdir,readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join,relative,dirname,sep} from 'node:path';
import {gzipSync,brotliCompressSync,constants} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';

const root=resolve(import.meta.dirname,'..');
const args=process.argv.slice(2);
function option(name){const a=args.find(s=>s.startsWith('--'+name+'='));return a?.slice(name.length+3);}
const base=resolve(option('root')||join(root,'dist/assets'));
const candidateDir=option('candidates')?resolve(option('candidates')):null;
const reportFile=option('report')?resolve(option('report')):null;
const promote=new Set((option('promote')||'').split(',').filter(Boolean));
function sha(b){return createHash('sha256').update(b).digest('hex');}
function br(b){return brotliCompressSync(b,{params:{[constants.BROTLI_PARAM_QUALITY]:6}}).length;}
function gz(b){return gzipSync(b,{level:9}).length;}
function whitespaceCompact(raw){
 const output=Buffer.allocUnsafe(raw.length);
 let string=false,escaped=false,j=0;
 for(const b of raw){
  if(string){
   output[j++]=b;
   if(escaped)escaped=false;
   else if(b===92)escaped=true;
   else if(b===34)string=false;
  }else if(b===34){output[j++]=b;string=true;}
  else if(b!==32&&b!==10&&b!==13&&b!==9)output[j++]=b;
 }
 if(string)throw Error('Unclosed JSON string');
 return output.subarray(0,j);
}
async function* walk(dir){
 for(const e of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
  const p=join(dir,e.name);
  if(e.isDirectory())yield* walk(p);
  else if(e.isFile()&&e.name.toLowerCase().endsWith('.json'))yield p;
 }
}
function complexity(obj){
 const c={allLayers:0,keyframeArrays:0,keyframes:0,animatedPaths:0,pathVertices:0,pathShapes:0,embeddedImages:0,embeddedImageBytes:0};
 const seen=new WeakSet();
 function visit(v){
  if(!v||typeof v!=='object'||seen.has(v))return;seen.add(v);
  if(Array.isArray(v)){for(const x of v)visit(x);return;}
  if(Array.isArray(v.layers))c.allLayers+=v.layers.length;
  if(Array.isArray(v.k)&&v.k.length>0&&v.k[0]&&typeof v.k[0]==='object'&&typeof v.k[0].t==='number'){
   c.keyframeArrays++;c.keyframes+=v.k.length;
  }
  if(v.ty==='sh'||(v.pt&&v.mode!==undefined)){c.pathShapes++;if(v.ks?.a===1||v.pt?.a===1)c.animatedPaths++;}
  if(Array.isArray(v.v)&&Array.isArray(v.i)&&Array.isArray(v.o)&&
   Array.isArray(v.v[0]))c.pathVertices+=v.v.length;
  if(typeof v.p==='string'&&v.p.startsWith('data:image/')){
   c.embeddedImages++;c.embeddedImageBytes+=Math.floor((v.p.length-v.p.indexOf(',')-1)*.75);
  }
  for(const x of Object.values(v))visit(x);
 }
 visit(obj);return c;
}
const rows=[];
for await(const file of walk(base)){
 const relativePath=relative(base,file).split(sep).join('/');
 const raw=await readFile(file), start=performance.now();
 let data;
 try {data=JSON.parse(raw.toString('utf8'));}catch{continue;}
 if(!Array.isArray(data.layers)||typeof data.fr!=='number'||typeof data.op!=='number')continue;
 const parseMs=performance.now()-start;
 const min=whitespaceCompact(raw);
 assert.deepStrictEqual(JSON.parse(min.toString('utf8')),data,relativePath+' must remain lossless');
 const stats=complexity(data);
 const row={asset:relativePath,sourceSha256:sha(raw),candidateSha256:sha(min),
  rawBytes:raw.length,minBytes:min.length,rawGzipBytes:gz(raw),
  minGzipBytes:gz(min),rawBrotliQ6Bytes:br(raw),minBrotliQ6Bytes:br(min),
  rawReductionPct:+((1-min.length/raw.length)*100).toFixed(2),
  brotliReductionPct:+((1-br(min)/br(raw))*100).toFixed(2),
  fps:data.fr,durationSeconds:+((data.op-data.ip)/data.fr).toFixed(3),
  layers:data.layers.length,width:data.w,height:data.h,
  parseMs:+parseMs.toFixed(3),...stats,
  transform:'Token-preserving removal of whitespace outside JSON strings; numeric lexemes (including -0) unchanged'};
 rows.push(row);
 if(candidateDir){
  const target=resolve(candidateDir,relativePath);await mkdir(dirname(target),{recursive:true});await writeFile(target,min);
 }
 if(promote.has(relativePath)){
  if(!file.startsWith(base+sep))throw Error('Unsafe promotion path: '+file);
  if(!candidateDir)throw Error('Promotion requires separate --candidates directory for comparison');
  await writeFile(file,min);
 }
}
for(const requested of promote)if(!rows.some(x=>x.asset===requested))throw Error('Unknown --promote asset '+requested);
rows.sort((a,b)=>b.rawBytes-a.rawBytes);
const total=key=>rows.reduce((a,x)=>a+x[key],0);
const aggregate={animations:rows.length,rawBytes:total('rawBytes'),minBytes:total('minBytes'),
 rawBrotliQ6Bytes:total('rawBrotliQ6Bytes'),minBrotliQ6Bytes:total('minBrotliQ6Bytes'),
 rawGzipBytes:total('rawGzipBytes'),minGzipBytes:total('minGzipBytes'),
 countedReconstructedAssetsOnce:true,environment:'materialized dist; Brotli Q6 estimated, NOT actual HTTP transfer or browser runtime'};
const report={schemaVersion:1,method:'token-preserving whitespace compaction, JSON structural identity verified',aggregate,animations:rows};
if(reportFile){await mkdir(dirname(reportFile),{recursive:true});await writeFile(reportFile,JSON.stringify(report,null,2)+'\n');}
console.log(JSON.stringify({aggregate,top:rows.slice(0,24).map(({asset,rawBytes,minBytes,rawBrotliQ6Bytes,minBrotliQ6Bytes,rawReductionPct,brotliReductionPct,fps,layers})=>({asset,rawBytes,minBytes,rawBrotliQ6Bytes,minBrotliQ6Bytes,rawReductionPct,brotliReductionPct,fps,layers}))},null,2));
