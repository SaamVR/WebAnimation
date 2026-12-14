import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const styles=readFileSync(new URL('../src/styles.css',import.meta.url),'utf8');
const journal=readFileSync(new URL('../src/journal-editorial.css',import.meta.url),'utf8');
const about=readFileSync(new URL('../src/about-content.css',import.meta.url),'utf8');
const artist=readFileSync(new URL('../src/worktable-studio.mjs',import.meta.url),'utf8');
const last=(s)=>s.slice(s.lastIndexOf('/* CHAPCHITRA editorial typography V1'));
const roles=last(styles),jr=last(journal);

test('About Us remains the untouched authoritative editorial reference',()=>{
 assert.match(about,/\.cc-about h1,\.cc-about h2,\.cc-about h3\{font-family:var\(--serif\);font-weight:450;font-variation-settings:"opsz" 144;text-transform:uppercase;letter-spacing:-\.02em;line-height:1\.04\}/);
 assert.doesNotMatch(roles,/\.cc-about(?:\s|\b)/);
});

test('Shared editorial role defines exact four axes without global heading overrides',()=>{
 for(const [token,value] of Object.entries({
  '--cc-editorial-heading-weight':'450',
  '--cc-editorial-heading-opsz':'144',
  '--cc-editorial-heading-tracking':'-.02em',
  '--cc-editorial-heading-leading':'1.04'})){
   assert.ok(roles.includes(token+':'+value+';'),token);
 }
 assert.match(roles,/font-family:var\(--font-editorial\)/);
 assert.match(roles,/font-variation-settings:"opsz" var\(--cc-editorial-heading-opsz\)/);
 assert.match(roles,/font-optical-sizing:none/);
 assert.doesNotMatch(roles,/\.hero-cover|\.hero-slide-copy|#values|\.editorial-banner|\.detail-layout|\.cc-worktable-(?!sr-only)|\.footer|\.product-meta|\.shop-sort-label/);
 assert.doesNotMatch(roles,/@font-face|@import|https?:|url\(/);
});

test('Home, Shop and hidden Artist heading opt into the reusable editorial role',()=>{
 for(const selector of ['#categories,#collection,#featured','#story .story-top h2','.shop-banner-copy h1','.shop-result-heading h2','.cc-worktable-sr-only']){
  assert.ok(roles.includes(selector),selector);
 }
 assert.match(roles,/text-transform:uppercase/);
 assert.match(roles,/text-transform:none/);
 assert.match(artist,/<h1 class="cc-worktable-sr-only">Artist's Edit<\/h1>/);
 const artistCss=readFileSync(new URL('../src/worktable-studio.css',import.meta.url),'utf8');
 assert.match(artistCss,/\.cc-worktable-sr-only\s*\{[\s\S]*?position:absolute!important/);
});

test('Journal retains mixed case, original layout and DM Sans article copy',()=>{
 for(const selector of ['.je-masthead h1','.je-feature h2','.je-story h3','.je-article-opening h1','.je-v1-section h2','.je-rule-heading h2']){
  assert.ok(jr.includes(selector),selector);
 }
 assert.match(jr,/text-transform:none/);
 assert.doesNotMatch(jr,/@font-face|@import|url\(|\.je-teaser|\.je-v1-prose|\.je-categories button/);
 assert.match(journal,/\.je-article-body p:not\(\.je-kicker\)\{font:400 17px\/1\.8 var\(--font-ui\)/);
});

test('Homepage owner-refined section copy and selective casing preserve editorial role',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const values=readFileSync(new URL('../src/motion/c05/values-rich-home.css',import.meta.url),'utf8');
 assert.match(app,/titleBlock\('01 \/ SHOP BY FIT','Category',/);
 assert.match(app,/titleBlock\('02 \/ THE COLLECTION','Our Collection',/);
 assert.match(app,/titleBlock\('03 \/ THE GALLERY','Featured Prints',/);
 assert.match(app,/<h2 id="valuesTitle">More Than a T-Shirt<\/h2>/);
 assert.match(roles,/body\[data-page="home"\] :is\(#categories,#collection\) \.section-title h2\{\s*text-transform:none;/);
 const featured=roles.match(/body\[data-page="home"\] #featured \.section-title h2\{\s*font-size:([^;]+);/);
 const reference=values.match(/#values\.cc-home-rich-values>\.section-title h2\{[\s\S]*?font-size:([^;]+);/);
 assert.ok(featured&&reference,'Both responsive heading size rules must exist');
 assert.equal(featured[1],reference[1]);
});
