import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {aboutMarkup,artworkManifest} from '../src/about-content.mjs';

const partUrl=new URL('../artwork-source/art7-v21/',import.meta.url);
const base64=Array.from({length:24},(_,i)=>
 readFileSync(new URL(String(i).padStart(2,'0')+'.b64',partUrl),'utf8')
).join('').replace(/\s/g,'');
const json=Buffer.from(base64,'base64');
const png=readFileSync(new URL('../src/assets/about/section5/art7-v21-complete-final.png',import.meta.url));
const moduleSource=readFileSync(new URL('../src/about-art7.mjs',import.meta.url),'utf8');
const buildSource=readFileSync(new URL('../scripts/build.mjs',import.meta.url),'utf8');
const hash=buf=>createHash('sha256').update(buf).digest('hex');

test('Art 7 is the complete byte-exact owner V21 original, including native background',()=>{
 assert.equal(json.length,3405002);
 assert.equal(hash(json),'5eece06927efcd98486e83903a620fd14e6d00aac667ee854aec702c38c7aa91');
 const data=JSON.parse(json);
 assert.equal(data.w,700);assert.equal(data.h,735);assert.equal(data.fr,60);
 assert.equal(data.ip,0);assert.equal(data.op,300);assert.equal(data.layers.length,21);
 assert.equal(data.assets.length,0);
 assert.match(data.nm,/V21/);
 assert.equal(data.layers.at(-1).nm,'Original circular background');
 assert.ok(data.markers.some(m=>/Paint becomes original design/.test(m.cm)));
 assert.ok(data.markers.some(m=>/Completed hold/.test(m.cm)));
 assert.match(buildSource,/writeFile\(resolve\(output,'assets\/about\/section5\/art7-worker5\.json'\),art7Bytes\)/);
 assert.match(buildSource,/5eece06927efcd98486e83903a620fd14e6d00aac667ee854aec702c38c7aa91/);
});

test('Art 7 complete transparent original final frame and Art 6 remain independent',()=>{
 assert.equal(hash(png),'4c7935e007b90eb044e266fff1296a67428a54c198e7f398f6eae964ff727edf');
 assert.equal(png.subarray(1,4).toString(),'PNG');
 assert.equal(png.readUInt32BE(16),700);
 assert.equal(png.readUInt32BE(20),735);
 assert.equal(png.readUInt8(25),6); // Truecolor alpha, no opaque CSS rectangle.
 assert.equal(artworkManifest['art-06'].asset,'/assets/about/section5/art6-worktable.svg');
 assert.equal(artworkManifest['art-07'].asset,null);
 assert.match(aboutMarkup(),/data-about-art="art-07"/);
 const markup=aboutMarkup();
 assert.ok(markup.includes('href="/artists-edit/"'));
 assert.match(markup,/Original composition · 700 × 735/);
});

test('Art 7 preserves native V21 backdrop, forward replay, reduced motion and offscreen pause',()=>{
 assert.match(moduleSource,/motion\/c01\/vendor\/lottie\.min\.js/);
 assert.match(moduleSource,/setSpeed\(1\)/);
 assert.match(moduleSource,/setDirection\(1\)/);
 assert.match(moduleSource,/goToAndStop\(299,true\)/);
 assert.match(moduleSource,/prefers-reduced-motion: reduce/);
 assert.match(moduleSource,/IntersectionObserver/);
 assert.match(moduleSource,/Original circular background/);
 assert.match(moduleSource,/slot\.dataset\.art7Backdrop='native'/);
 assert.doesNotMatch(moduleSource,/backdrop\.baseElement\.style\.visibility='hidden'/);
 assert.match(moduleSource,/art7-v21-complete-final\.png/);
 assert.match(moduleSource,/showStill\(\);state\('failed'\)/);
 const css=readFileSync(new URL('../src/about-content.css',import.meta.url),'utf8');
 assert.match(css,/aspect-ratio:700\/735/);
 assert.match(css,/clip-path:none/);
 assert.doesNotMatch(css,/position:absolute;left:11%;top:9%;width:78%;height:82%/);
 assert.match(css,/ccab-art7-lottie/);
 const entry=readFileSync(new URL('../src/about-content.mjs',import.meta.url),'utf8');
 assert.match(entry,/mountArt7\(root\)/);
});
