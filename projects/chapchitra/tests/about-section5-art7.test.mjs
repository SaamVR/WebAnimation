import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {aboutMarkup,artworkManifest} from '../src/about-content.mjs';

const json=readFileSync(new URL('../src/assets/about/section5/art7-worker5.json',import.meta.url));
const png=readFileSync(new URL('../src/assets/about/section5/art7-worker5-final.png',import.meta.url));
const moduleSource=readFileSync(new URL('../src/about-art7.mjs',import.meta.url),'utf8');
const hash=buf=>createHash('sha256').update(buf).digest('hex');

test('Art 7 is exactly the provided V11 source, without timelines or paint editing',()=>{
 assert.equal(hash(json),'810af3f0559763828c1d1ef00be93ebac4b23356aaa6627214c01303cb5ddb66');
 const data=JSON.parse(json);
 assert.equal(data.w,700);assert.equal(data.h,735);assert.equal(data.fr,60);
 assert.equal(data.ip,0);assert.equal(data.op,300);assert.equal(data.layers.length,14);
 assert.equal(data.assets.length,0);
 assert.ok(data.markers.some(m=>/Paint becomes original design/.test(m.cm)));
 assert.ok(data.markers.some(m=>/Completed hold/.test(m.cm)));
});

test('Static still is byte-exact original final frame and will never replace Art 6',()=>{
 assert.equal(hash(png),'f962f9991d7b21d6990e75d8f446179a1287363a5dc562ed99cca00c8e4bf6cc');
 assert.equal(png.subarray(1,4).toString(),'PNG');
 assert.equal(png.readUInt32BE(16),560);
 assert.equal(png.readUInt32BE(20),588);
 assert.equal(artworkManifest['art-06'].asset,'/assets/about/section5/art6-worktable.svg');
 assert.equal(artworkManifest['art-07'].asset,null);
 assert.match(aboutMarkup(),/data-about-art="art-07"/);
 const markup=aboutMarkup();
 assert.ok(markup.includes('href=\\"/artists-edit/\\"')||markup.includes('href="/artists-edit/"'));
});

test('Art 7 uses existing Lottie runtime, authored forward frames, lifecycle and fallback',()=>{
 assert.match(moduleSource,/motion\/c01\/vendor\/lottie\.min\.js/);
 assert.match(moduleSource,/setSpeed\(1\)/);
 assert.match(moduleSource,/setDirection\(1\)/);
 assert.match(moduleSource,/goToAndStop\(299,true\)/);
 assert.match(moduleSource,/prefers-reduced-motion: reduce/);
 assert.match(moduleSource,/IntersectionObserver/);
 assert.match(moduleSource,/Original circular background/);
 assert.match(moduleSource,/art7-worker5-foreground-final.png/);
 assert.match(moduleSource,/showStill\(\);state\('failed'\)/);
 const css=readFileSync(new URL('../src/about-content.css',import.meta.url),'utf8');
 assert.match(css,/\.ccab-edit \[data-about-art="art-07"\][\s\S]*?border-radius:50%/);
 assert.match(css,/ccab-art7-lottie/);
 const entry=readFileSync(new URL('../src/about-content.mjs',import.meta.url),'utf8');
 assert.match(entry,/mountArt7\(root\)/);
});

test('Composition-only transparent still is derived from original static pose without a second brown backdrop',()=>{
 const foreground=readFileSync(new URL('../src/assets/about/section5/art7-worker5-foreground-final.png',import.meta.url));
 assert.equal(hash(foreground),'bd93fdc56e1b4f0ba44dab6c2b77ede53e375df36e475dcab64218c7fa79999a');
 const jsonSource=JSON.parse(json);
 assert.equal(jsonSource.layers.at(-1).nm,'Original circular background');
});
