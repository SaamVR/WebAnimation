import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {aboutMarkup,artworkManifest} from '../src/about-content.mjs';
const section=aboutMarkup().split("<!-- 05 ARTIST'S EDIT -->")[1].split('<!-- 06 CLOSING -->')[0];
test('Section 5 exact revised target labels and unchanged placeholders',()=>{
 assert.equal(artworkManifest['art-06'].label,'Art 6\\nLarge bowl · 790 × 400'.replace('\\n','\n'));
 assert.equal(artworkManifest['art-07'].label,'Art 7\\nOriginal composition · 700 × 735'.replace('\\n','\n'));
 assert.equal(artworkManifest['art-06'].asset,'/assets/about/section5/art6-worktable.svg');
 assert.match(artworkManifest['art-06'].alt,/worktable/);
 assert.equal(artworkManifest['art-07'].asset,null);
 assert.match(section,/Large bowl · 790 × 400/);
 assert.match(section,/Original composition · 700 × 735/);
 assert.match(section,/Your imagination/);
 assert.match(section,/Your canvas/);
 assert.match(section,/Creativity shouldn’t belong only to artists/);
 assert.ok(section.includes('href="/artists-edit/"'));
 assert.match(section,/Explore Artist’s Edit/);
 assert.doesNotMatch(section,/ccab-worktable-caption|Every creation begins with an idea|ADD SOME TEXT FOR THE TABLE/i);
});
test('Section 5 responsive geometry only, no color overrides',()=>{
 const css=readFileSync(new URL('../src/about-content.css',import.meta.url),'utf8');
 assert.match(css,/\[data-about-art="art-06"\]\{[\s\S]*?width:min\(100%,632px\)/);
 assert.match(css,/aspect-ratio:79\/40/);
 assert.match(css,/\.ccab-edit \.ccab-portal\{width:min\(100%,560px\)\}/);
 assert.doesNotMatch(css.slice(css.lastIndexOf('Section 5 owner annotated'),css.indexOf('/* Section 4 artwork swap')), /--c:|\.ccab-worktable-caption/);
});

// The final Illustrator artwork must be preserved byte-for-byte, including CRLF.
test('Art 6 exact original owner Illustrator SVG and intrinsic geometry',()=>{
 const svg=readFileSync(new URL('../src/assets/about/section5/art6-worktable.svg',import.meta.url));
 assert.equal(svg.length,171828);
 assert.equal(createHash('sha256').update(svg).digest('hex'),'42979cee60f48e31e60b117856b5b4b2acbe0dd790e87357f7b69320c754bb15');
 const text=svg.toString('utf8');
 assert.match(text,/viewBox="0 0 790 400"/);
 assert.match(text,/fill:#293D2D/);
 assert.doesNotMatch(text,/<script\b|<foreignObject\b|(?:href|xlink:href)="/i);
});

test('Art 7 native V21, full transparent fallback and no synthetic circular mask',()=>{
 const mod=readFileSync(new URL('../src/about-art7.mjs',import.meta.url),'utf8');
 const css=readFileSync(new URL('../src/about-content.css',import.meta.url),'utf8');
 assert.match(mod,/art7-v21-complete-final\.png/);
 assert.match(mod,/data\.layers\?\.length!==21/);
 assert.match(mod,/slot\.dataset\.art7Backdrop='native'/);
 assert.doesNotMatch(mod,/backdrop\.baseElement\.style\.visibility='hidden'/);
 assert.doesNotMatch(css,/position:absolute;left:11%;top:9%;width:78%;height:82%/);
 assert.match(css,/aspect-ratio:700\/735/);
 assert.match(css,/clip-path:none/);
 assert.match(css,/\.ccab-edit \.ccab-go\{background:transparent\}/);
});
