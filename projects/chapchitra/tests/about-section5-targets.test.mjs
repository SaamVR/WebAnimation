import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {aboutMarkup,artworkManifest} from '../src/about-content.mjs';
const section=aboutMarkup().split("<!-- 05 ARTIST'S EDIT -->")[1].split('<!-- 06 CLOSING -->')[0];
test('Section 5 exact revised target labels and unchanged placeholders',()=>{
 assert.equal(artworkManifest['art-06'].label,'Art 6\\nLarge bowl · 790 × 400'.replace('\\n','\n'));
 assert.equal(artworkManifest['art-07'].label,'Art 7\\nLarge circle · 700 × 700'.replace('\\n','\n'));
 assert.equal(artworkManifest['art-06'].asset,null);
 assert.equal(artworkManifest['art-07'].asset,null);
 assert.match(section,/Large bowl · 790 × 400/);
 assert.match(section,/Large circle · 700 × 700/);
 assert.match(section,/Your imagination/);
 assert.match(section,/Your canvas/);
 assert.match(section,/Creativity shouldn’t belong only to artists/);
 assert.match(section,/href=\\"\\/artists-edit\\/\\"/);
 assert.match(section,/Explore Artist’s Edit/);
 assert.doesNotMatch(section,/ccab-worktable-caption|Every creation begins with an idea|ADD SOME TEXT FOR THE TABLE/i);
});
test('Section 5 responsive geometry only, no color overrides',()=>{
 const css=readFileSync(new URL('../src/about-content.css',import.meta.url),'utf8');
 assert.match(css,/\[data-about-art="art-06"\]\{[\s\S]*?width:min\(100%,632px\)/);
 assert.match(css,/aspect-ratio:79\/40/);
 assert.match(css,/\.ccab-edit \.ccab-portal\{width:min\(100%,560px\)\}/);
 assert.doesNotMatch(css.slice(css.lastIndexOf('Section 5 owner annotated')),/--c:|background:|\.ccab-worktable-caption/);
});
