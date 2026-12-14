/**
 * Lossless Stories static fallback derivative; original PNG remains in src
 * and dist for safe fallback. The authored native JSON is never altered.
 */
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const originalSHA='3aac55d3319a28723f2a2e50337faf11b58f65b22535213e6a3aeb70973a9cbb';
const outputSHA='5aebc653e0d82b38a6fd4ad726a97aab2a32582fb44b133be9cf79498cc6f6d9';
const sha=x=>createHash('sha256').update(x).digest('hex');
export async function buildStoriesFallbackV3({root}){
 const source=resolve(root,'src/assets/about/section4/stories-final.png');
 const target=resolve(root,'dist/assets/about/section4/stories-final.webp');
 const png=await readFile(source);
 assert.equal(sha(png),originalSHA,'CHAPCHITRA owner artwork source changed');
 const webp=await sharp(png).webp({lossless:true,exact:true,effort:6}).toBuffer();
 assert.equal(sha(webp),outputSHA,'CHAPCHITRA lossless static fallback derivative drift');
 const [rgbaBefore,rgbaAfter]=await Promise.all([
  sharp(png).ensureAlpha().raw().toBuffer(),
  sharp(webp).ensureAlpha().raw().toBuffer()
 ]);
 assert.deepStrictEqual(rgbaAfter,rgbaBefore,'CHAPCHITRA fallback RGBA changed');
 assert.equal((await readFile(resolve(root,'dist/assets/about/section4/stories-final.png'))).length,png.length,'PNG rollback missing');
 await writeFile(target,webp);
 return {masterPNG:originalSHA,derivativeWebP:outputSHA,originalBytes:png.length,
  derivativeBytes:webp.length,rgbaExact:true,originalPreserved:true};
}
