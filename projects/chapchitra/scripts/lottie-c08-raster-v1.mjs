/** CHAPCHITRA C08 dual-theme full logo: source-preserving lossless raster
 * derivative. Original approved PNG Lottie packages remain in src byte-exact.
 * Strict RGBA equality (including transparent RGB), SHA and metadata checks.
 */
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const sha=x=>createHash('sha256').update(x).digest('hex');
const originals={
 'CHAPCHITRA_C08_WORDMARK_REPRINT_NEG90_WITH_CLOTHING_PATCH.json':{
  jsonSHA:'a7c84e4d3368e1f1497718552e7f327ba24495cf43d4fe1e67756d30077e16f7',
  pngSHA:'13bc29422b5f557b7152c510736d1c80780173c0da37c1cbcf5528d16990cbc9',
  webpSHA:'f6c0cc57366e043f7a4cd813d627a178991953740696b342bdc3c5020689468e'},
 'CHAPCHITRA_C08_INVERTED_WORDMARK_REPRINT.json':{
  jsonSHA:'4c0152b18063022558bfc988bebbaaa3d655ce4ab266212278804b4910e356ab',
  pngSHA:'0a828bf030ca1093db106711d3885dc4db3bb83f4200ce7fa2192c0bbdf706d2',
  webpSHA:'620ec0aee29c9d6578b29e5cafe0632d9968e7bfd46a716417a7a28b00b92e66'}
};
export async function optimizeC08Asset(input,output){
 const basename=input.split('/').at(-1),expected=originals[basename];
 if(!expected)throw Error('Unapproved C08 filename');
 const raw=await readFile(input);
 assert.equal(sha(raw),expected.jsonSHA,'C08 original owner-authored source mismatch');
 const text=raw.toString('utf8'),data=JSON.parse(text);
 assert.deepStrictEqual([data.w,data.h,data.fr,data.ip,data.op,data.layers.length,data.assets.length],[2400,2400,60,0,240,2,2]);
 const asset=data.assets.find(a=>a.e===1&&a.p?.startsWith('data:image/png;base64,'));
 assert(asset&&asset.w===1416&&asset.h===1271);
 const png=Buffer.from(asset.p.split(',')[1],'base64');
 assert.equal(sha(png),expected.pngSHA);
 const webp=await sharp(png).webp({lossless:true,exact:true,effort:6}).toBuffer();
 assert.equal(sha(webp),expected.webpSHA);
 const [orig,deriv]=await Promise.all([
  sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true}),
  sharp(webp).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 ]);
 assert.deepStrictEqual([orig.info.width,orig.info.height],[1416,1271]);
 assert.deepStrictEqual([deriv.info.width,deriv.info.height],[1416,1271]);
 assert(orig.data.equals(deriv.data),'Approved logo RGBA pixels must remain EXACT');
 const old=asset.p,replacement='data:image/webp;base64,'+webp.toString('base64');
 assert.equal(text.split(old).length,2,'C08 image payload must occur exactly once');
 const generated=Buffer.from(text.replace(old,replacement),'utf8');
 const candidate=JSON.parse(generated.toString('utf8'));
 candidate.assets.find(a=>a.id===asset.id).p=old;
 assert.deepStrictEqual(candidate,data,'C08 layers, keyframes, timing, mask and all non-image properties unchanged');
 await writeFile(output,generated);
 return {asset:basename,originalBytes:raw.length,candidateBytes:generated.length,
  originalSha256:sha(raw),candidateSha256:sha(generated),pngBytes:png.length,webpBytes:webp.length,
  fullRGBAEquality:true,fps:data.fr,frames:data.op-data.ip};
}
if(process.argv[1]&&process.argv[1].endsWith('/lottie-c08-raster-v1.mjs')){
 const input=process.argv.find(x=>x.startsWith('--input='))?.slice(8),output=process.argv.find(x=>x.startsWith('--output='))?.slice(9);
 console.log(JSON.stringify(await optimizeC08Asset(input,output),null,2));
}
