import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {VALUE_ART} from '../src/about-values-lottie.mjs';
const src=readFileSync(new URL('../src/assets/about/section4/stories-final.png',import.meta.url));
const source=readFileSync(new URL('../src/about-values-lottie.mjs',import.meta.url),'utf8');
test('Stories exact original PNG master remains byte identical',()=>{
 assert.equal(src.length,131387);
 assert.equal(createHash('sha256').update(src).digest('hex'),
  '3aac55d3319a28723f2a2e50337faf11b58f65b22535213e6a3aeb70973a9cbb');
});
test('Stories lossless fallback has a PNG error fallback and identical animation contract',()=>{
 const art=VALUE_ART.find(x=>x.id==='value-01');
 assert.deepStrictEqual([art.size,art.final,art.direction,art.file], [512,149,1,'stories']);
 assert.equal(art.fallback,'stories-final.webp');
 assert.match(source,/fallback\.addEventListener\('error'/);
 assert.match(source,/replace\(\/\\\.webp\$\/,'\.png'\)/);
});
