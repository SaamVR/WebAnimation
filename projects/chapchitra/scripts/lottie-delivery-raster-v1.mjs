/**
 * CHAPCHITRA C01 delivery: replace ONE embedded PNG data URI with lossless WebP.
 * Original JSON in src/assets is immutable. No geometry/timing/crop changes.
 * --input=... --output=... (required); --report=... optional.
 * The rest of the JSON is changed at the token level only by replacing the URI.
 * Browser QA (Chromium + WebKit) MUST gate any build delivery integration.
 */
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync,brotliCompressSync,constants} from 'node:zlib';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const sha=x=>createHash('sha256').update(x).digest('hex');
const opt=n=>{const a=process.argv.find(x=>x.startsWith('--'+n+'='));return a?.slice(n.length+3);};
export async function optimizeDelivery(input,output,{report}={}){
 if(!input||!output)throw Error('Both input and output paths required');
 const raw=await readFile(input),text=raw.toString('utf8'),data=JSON.parse(text);
 assert.equal(data.fr,60);assert.equal(data.layers.length,6);
 const asset=data.assets.find(a=>a.id==='truck-logo-original');
 assert(asset&&asset.e===1&&asset.u===''&&asset.w===1366&&asset.h===1188);
 assert(asset.p.startsWith('data:image/png;base64,'));
 const originalPNG=Buffer.from(asset.p.split(',')[1],'base64');
 assert.equal(sha(originalPNG),'52e9d5fed4360a4d4d4d66f25e57b8562883c005b8fb7e92d146259ed5bfce17');
 const webp=await sharp(originalPNG).webp({lossless:true,exact:true,effort:6}).toBuffer();
 const [a,b]=await Promise.all([
  sharp(originalPNG).ensureAlpha().raw().toBuffer({resolveWithObject:true}),
  sharp(webp).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 ]);
 assert.equal(a.info.width,1366);assert.equal(a.info.height,1188);
 assert.equal(b.info.width,a.info.width);assert.equal(b.info.height,a.info.height);
 let hiddenOnly=0, visibleMismatch=0, alphaMismatch=0;
 for(let i=0;i<a.data.length;i+=4){
  if(a.data[i+3]!==b.data[i+3])alphaMismatch++;
  const rgbSame=a.data[i]===b.data[i]&&a.data[i+1]===b.data[i+1]&&a.data[i+2]===b.data[i+2];
  if(!rgbSame){if(a.data[i+3]===0&&b.data[i+3]===0)hiddenOnly++;else visibleMismatch++;}
 }
 assert.equal(alphaMismatch,0,'Alpha was modified');assert.equal(visibleMismatch,0,'Visible pixels were modified');
 const before=asset.p,after='data:image/webp;base64,'+webp.toString('base64');
 assert.equal(text.split(before).length,2,'Original PNG must occur once only');
 const optimized=Buffer.from(text.replace(before,after),'utf8');
 const structural=JSON.parse(optimized.toString('utf8'));
 assert.equal(structural.assets.find(a=>a.id==='truck-logo-original').p,after);
 structural.assets.find(a=>a.id==='truck-logo-original').p=before;
 assert.deepStrictEqual(structural,data,'Only embedded image bytes can change');
 const zip=x=>gzipSync(x,{level:9}).length;
 const br=x=>brotliCompressSync(x,{params:{[constants.BROTLI_PARAM_QUALITY]:6}}).length;
 const evidence={
  sourceSha256:sha(raw),candidateSha256:sha(optimized),
  originalJsonBytes:raw.length,candidateJsonBytes:optimized.length,
  originalJsonBrotliQ6Bytes:br(raw),candidateJsonBrotliQ6Bytes:br(optimized),
  originalJsonGzipBytes:zip(raw),candidateJsonGzipBytes:zip(optimized),
  pngBytes:originalPNG.length,webpBytes:webp.length,
  sourcePngSha256:sha(originalPNG),candidateWebpSha256:sha(webp),
  width:1366,height:1188,fpsUnchanged:data.fr,layerCountUnchanged:data.layers.length,
  alphaMismatch,visibleMismatch,hiddenTransparentRgbMismatch:hiddenOnly,
  visualQAVerdict:'PENDING_BROWSER_FRAMES',
  method:'lossless WebP embedded data URI; all non-image JSON tokens unchanged',
  note:'All RGBA visible pixels and alpha identical; transparent RGB is compositing-invisible'
 };
 await mkdir(dirname(output),{recursive:true});await writeFile(output,optimized);
 if(report){await mkdir(dirname(report),{recursive:true});await writeFile(report,JSON.stringify(evidence,null,2)+'\n');}
 return evidence;
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname)){
 const input=opt('input'),output=opt('output');
 console.log(JSON.stringify(await optimizeDelivery(input,output,{report:opt('report')}),null,2));
}
