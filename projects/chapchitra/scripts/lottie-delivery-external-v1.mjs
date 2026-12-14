/** C01 Delivery experimental candidate: externalize already losslessly-encoded
 * WebP without modifying the approved artwork or Lottie animation.
 * Source is the verified lossless WebP dist derivative, not mutable src.
 * --input=dist/assets/c01/icon-03-delivery-v2.json
 * --output-json=dist/qa/lottie-v1/external-delivery.json
 * --output-image=dist/assets/c01/delivery-truck-logo.webp
 */
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {brotliCompressSync,constants} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const option=n=>process.argv.find(x=>x.startsWith('--'+n+'='))?.slice(n.length+3);
const sha=x=>createHash('sha256').update(x).digest('hex');
const br=x=>brotliCompressSync(x,{params:{[constants.BROTLI_PARAM_QUALITY]:6}}).length;
export async function externalize(input,outputJSON,outputImage){
 const raw=await readFile(input),text=raw.toString('utf8'),data=JSON.parse(text);
 const asset=data.assets.find(a=>a.id==='truck-logo-original');
 assert.equal(data.fr,60);assert.equal(data.layers.length,6);
 assert(asset&&asset.p.startsWith('data:image/webp;base64,'),'Only verified WebP input');
 assert.equal(sha(Buffer.from(asset.p.split(',')[1],'base64')),'6393e68c4ed8278f021a582ff5037222e09abe59de1a135a52396bcf401bd554');
 const webp=Buffer.from(asset.p.split(',')[1],'base64');
 const oldAsset=JSON.stringify(asset);
 assert.equal(text.split(oldAsset).length,2,'Embedded asset JSON must match once');
 const uri='/assets/c01/delivery-truck-logo.webp';
 const updated={...asset,u:'',p:uri,e:1};
 // e=1 (embedded/absolute URL) directs lottie-web to use p verbatim as an
 // absolute URL, avoiding any dataPath resolution or CORS workaround.
 const result=Buffer.from(text.replace(oldAsset,JSON.stringify(updated)),'utf8');
 const verify=JSON.parse(result.toString('utf8'));
 const outAsset=verify.assets.find(a=>a.id==='truck-logo-original');
 assert.equal(outAsset.p,uri);assert.equal(outAsset.e,1);
 outAsset.p=asset.p;
 assert.deepStrictEqual(verify,data,'Non-image data changed');
 await mkdir(dirname(outputJSON),{recursive:true});
 await mkdir(dirname(outputImage),{recursive:true});
 await writeFile(outputJSON,result);
 await writeFile(outputImage,webp);
 const evidence={kind:'lossless WebP URL externalization',originalJSONBytes:raw.length,externalJSONBytes:result.length,
  originalBrQ6Bytes:br(raw),externalBrQ6Bytes:br(result),
  externalWebpBytes:webp.length,sourceImageSha256:sha(webp),uri,
  allLottiePropertiesOtherThanImageURLPreserved:true,sourceSHA:sha(raw),outputSHA:sha(result)};
 console.log(JSON.stringify(evidence,null,2));return evidence;
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname))
 await externalize(option('input'),option('output-json'),option('output-image'));
