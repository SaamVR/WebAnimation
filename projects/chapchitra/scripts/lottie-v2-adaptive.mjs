// V2 controlled experiments: preserve originals, emit only separate QA candidates.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
const root=path.resolve(import.meta.dirname,'../dist'),out=path.join(root,'qa/v2');
const files=['about/worker4-people.json','c05/icon01-final.json','about/section5/art7-worker5.json'];
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const br=b=>zlib.brotliCompressSync(b,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:6}}).length;
const hash=b=>createHash('sha256').update(b).digest('hex');
function visit(x,fn){if(!x||typeof x!=='object')return;fn(x);Object.values(x).forEach(v=>visit(v,fn));}
function round(data,tol){
 let changes=0,max=0;
 visit(data,x=>{if(!Array.isArray(x.v)||!Array.isArray(x.i)||!Array.isArray(x.o)||typeof x.c!=='boolean')return;
 for(const key of ['v','i','o'])for(const p of x[key])for(let i=0;i<p.length;i++){
 const n=p[i];if(!Number.isFinite(n))continue;
 for(let decimals=0;decimals<=5;decimals++){const scale=10**decimals,r=Math.round(n*scale)/scale;
 if(Math.abs(r-n)<=tol){if(r!==n){changes++;max=Math.max(max,Math.abs(r-n));p[i]=r;}break;}}
 }});
 return {changes,maxCoordinateError:max};
}
function geometry(data){
 // Remove identical zero-length segments only when the SAME vertex indices
 // are redundant in every shape sample of a single animated path.
 let removed=0,groups=0;
 visit(data,x=>{
 if(x.a!==1||!Array.isArray(x.k)||!x.k.length)return;
 const shapes=x.k.flatMap(k=>[k.s?.[0],k.e?.[0]]).filter(s=>s&&Array.isArray(s.v)&&Array.isArray(s.i)&&Array.isArray(s.o));
 if(!shapes.length||x.k.some(k=>k.s&&!Array.isArray(k.s[0]?.v)))return;
 const n=shapes[0].v.length;if(n<4||!shapes.every(s=>s.v.length===n&&s.i.length===n&&s.o.length===n&&s.c===shapes[0].c))return;
 // Keep vertices adjacent to every nonzero segment; remove interior duplicates
 // only when their incoming AND outgoing handles and preceding outgoing are zero.
 const drop=[];
 for(let i=1;i<n-1;i++)if(shapes.every(s=>eq(s.v[i],s.v[i-1])&&s.i[i].every(v=>v===0)&&s.o[i-1].every(v=>v===0)&&s.o[i].every(v=>v===0)))drop.push(i);
 if(n-drop.length<3||!drop.length)return;
 const set=new Set(drop);for(const s of shapes)for(const k of ['v','i','o'])s[k]=s[k].filter((_,i)=>!set.has(i));
 removed+=drop.length;groups++;
 });return {removedCorrespondingVertices:removed,groups};
}
function halfTime(data){
 // Exact temporal reparameterization, including fractional keyframe times.
 // 30 FPS playback comparison; retains subframe motion, not a claim of fewer keys.
 function walk(x){if(!x||typeof x!=='object')return;
 if(Array.isArray(x.k)&&x.k.length&&x.k.every(k=>k&&typeof k.t==='number'))for(const k of x.k)k.t/=2;
 if(typeof x.ty==='number'&&typeof x.ip==='number'&&typeof x.op==='number'){
 for(const k of ['ip','op','st'])if(typeof x[k]==='number')x[k]/=2;
 }
 Object.values(x).forEach(walk);}
 walk(data);for(const k of ['fr','ip','op'])data[k]/=2;
 return {method:'time-coordinate rescale including fractional keys; no sampling reduction'};
}
const report=[];
for(const file of files){
 const raw=fs.readFileSync(path.join(root,'assets',file)),flat=fs.readFileSync(path.join(out,'flat',file));
 for(const mode of ['adaptive001','adaptive0001','flat-adaptive001','flat-adaptive0001','geometry','fps30']){
  const d=JSON.parse(mode.startsWith('flat-')?flat:raw);let info;
  if(mode==='fps30'){if(d.fr!==60)continue;info=halfTime(d);}
  else if(mode==='geometry')info=geometry(d);
  else info=round(d,mode.endsWith('0001')?.0001:.001);
  const b=Buffer.from(JSON.stringify(d));const target=path.join(out,mode,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,b);
  const times={};for(const [name,bytes] of [['original',raw],['candidate',b]]){let arr=[];for(let i=0;i<7;i++){let t=performance.now();JSON.parse(bytes.toString());arr.push(performance.now()-t);}times[name]=arr.sort((a,b)=>a-b)[3];}
  const row={file,mode,...info,raw:raw.length,candidate:b.length,originalBr:br(raw),candidateBr:br(b),parseMedianMs:times,sourceSha:hash(raw),candidateSha:hash(b),fps:d.fr,duration:(d.op-d.ip)/d.fr};report.push(row);console.log(JSON.stringify(row));
 }
}
fs.writeFileSync(path.join(out,'adaptive-report.json'),JSON.stringify(report,null,2));
