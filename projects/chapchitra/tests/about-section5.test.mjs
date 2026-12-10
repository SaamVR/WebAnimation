import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {aboutMarkup,artworkManifest} from '../src/about-content.mjs';
test('Section 5 owner artwork targets and single editorial caption remain isolated',()=>{
 const h=aboutMarkup().split("<!-- 05 ARTIST'S EDIT -->")[1].split('<!-- 06 CLOSING -->')[0];
 assert.equal((h.match(/Every creation begins with an idea\./g)||[]).length,1);
 assert.match(h,/class="ccab-worktable-caption"/);
 assert.match(h,/href="\/artists-edit\/"/);
 assert.match(h,/Explore Artist’s Edit · Make it yours/);
 assert.equal(artworkManifest['art-06'].asset,null);
 assert.equal(artworkManifest['art-07'].asset,null);
 assert.match(artworkManifest['art-06'].label,/790 × 400/);
 assert.match(artworkManifest['art-07'].label,/700 × 700/);
 const css=readFileSync(new URL('../src/about-content.css',import.meta.url),'utf8');
 assert.match(css,/width:min\(100%,632px\);aspect-ratio:79\/40/);
 assert.match(css,/\.ccab-edit \.ccab-portal\{width:min\(100%,560px\)\}/);
});
