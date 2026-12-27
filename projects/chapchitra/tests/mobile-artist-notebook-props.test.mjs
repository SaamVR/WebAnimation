import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const root=new URL('../',import.meta.url);
const read=name=>readFile(new URL(name,root),'utf8');
test('mobile artist module remains syntactically valid',()=>{
 execFileSync(process.execPath,['--check',new URL('src/worktable-mobile.mjs',root).pathname],{stdio:'pipe'});
});
test('artwork popup is notebook-first, with accessible existing controls behind a disclosure',async()=>{
 const src=await read('src/worktable-mobile.mjs');
 const css=await read('src/worktable-studio.css');
 assert.match(src,/more\.append\(artworkZone\);art\.append\(toggle,more\)/);
 assert.match(src,/more\.hidden=true/);
 assert.match(src,/aria-expanded/);
 assert.match(src,/ccMobileArtworkControls/);
 assert.match(css,/\.cc-mobile-popup-artwork-controls\[hidden\]\{display:none!important\}/);
 assert.match(css,/\.cc-mobile-popup\[data-group="upload"\] \.cc-mobile-popup-art\{\s*display:block/);
 assert.match(css,/\.cc-mobile-artwork-tools-toggle/);
});
test('mobile props use isolated approved source or new artwork, workers 110% only on phone',async()=>{
 const src=await read('src/worktable-mobile.mjs');
 const css=await read('src/worktable-studio.css');
 const scissors=await read('src/assets/worktable-mobile-scissors.svg');
 assert.match(src,/worktable-desktop-ruler\.webp/);
 assert.match(src,/worktable-mobile-scissors\.svg/);
 assert.match(src,/id:'ink'.*top:43/);
 assert.match(css,/@media\(max-width:600px\)\{[\s\S]*?\.cc-worktable-stage > \.cc-worktable-worker\{\s*transform:scale\(1\.1\)/);
 assert.match(scissors,/<svg[^>]+viewBox="0 0 420 240"/);
 assert.match(src,/cleanArtZone\(\)/);
});
