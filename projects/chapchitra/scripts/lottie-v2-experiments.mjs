// Isolated V2 experiments; never writes the input or changes authored timing.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
const root=path.resolve(import.meta.dirname,'..'), dest=path.join(root,'dist/qa/v2');
const files=['about/worker4-people.json','c05/icon01-final.json','about/section5/art7-worker5.json','c01/icon-03-delivery-v2.json'];
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const br=b=>zlib.brotliCompressSync(b,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:6}}).length;
const safe=k=>Object.keys(k).every(p=>['t','s','e','i','o','h'].includes(p));
function compact(x,stats){
 if(!x||typeof x!=='object')return;
 if(Array.isArray(x.k)&&x.k.length>2&&x.k.every(k=>k&&typeof k.t==='number'&&safe(k)&&k.s!==undefined)){
  const a=x.k, keep=[a[0]];
  for(let i=1;i<a.length-1;i++){
   const p=keep.at(-1),c=a[i],n=a[i+1];
   const equal=eq(p.s,c.s)&&eq(c.s,n.s);
   const hold=p.h===1&&c.h===1;
   const flat=!p.h&&!c.h&&p.i&&p.o&&c.i&&c.o&&(!('e'in p)||eq(p.e,c.s))&&(!('e'in c)||eq(c.e,n.s));
   if(equal&&(hold||flat)){stats.removed++;continue;}
   keep.push(c);
  }
  keep.push(a.at(-1));x.k=keep;
 }
 Object.values(x).forEach(v=>compact(v,stats));
}
function roundPaths(x,stats){
 if(!x||typeof x!=='object')return;
 if(Array.isArray(x.v)&&Array.isArray(x.i)&&Array.isArray(x.o)&&typeof x.c==='boolean'){
  for(const key of ['v','i','o'])for(const point of x[key])for(let i=0;i<point.length;i++){
   const n=point[i],r=Math.round(n*100)/100;if(n!==r){point[i]=r;stats.rounded++;}
  }
 }
 Object.values(x).forEach(v=>roundPaths(v,stats));
}
const report=[];
for(const file of files){
 const raw=fs.readFileSync(path.join(root,'dist/assets',file)), original=JSON.parse(raw);
 for(const mode of ['flat','precision2']){
  const data=JSON.parse(raw),stats={removed:0,rounded:0};
  if(mode==='flat')compact(data,stats);else roundPaths(data,stats);
  assert.deepEqual([data.fr,data.ip,data.op,data.w,data.h,data.layers.length],[original.fr,original.ip,original.op,original.w,original.h,original.layers.length]);
  const bytes=Buffer.from(JSON.stringify(data));
  const times=[];for(let n=0;n<5;n++){const t=performance.now();JSON.parse(bytes);times.push(performance.now()-t);}
  const name=mode+'/'+file;const output=path.join(dest,name);fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,bytes);
  const row={file,mode,...stats,original:raw.length,candidate:bytes.length,originalBr:br(raw),candidateBr:br(bytes),parseMedianMs:times.sort((a,b)=>a-b)[2]};report.push(row);console.log(JSON.stringify(row));
 }
}
fs.writeFileSync(path.join(dest,'experiments.json'),JSON.stringify(report,null,2));
