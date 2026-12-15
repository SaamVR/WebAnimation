import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const theme=readFileSync(new URL('../src/theme.css',import.meta.url),'utf8');
const colors=readFileSync(new URL('../src/styles.css',import.meta.url),'utf8');
const section=theme.slice(theme.indexOf('/* Owner dark-only surface refinement:'));
assert.ok(section.startsWith('/* Owner dark-only surface refinement:'));

const findRule=selector=>{
  const from=section.indexOf(selector+'{');
  assert.ok(from>=0,'Missing precise dark selector '+selector);
  return section.slice(from+selector.length+1,section.indexOf('}',from));
};
test('Owner dark palette uses only scoped CSS, not light/global styles or artwork',()=>{
  assert.doesNotMatch(section,/@keyframes|@font-face|url\(|!important|prefers-reduced-motion/);
  for(const rule of section.split('}').filter(x=>x.includes('{'))){
    assert.match(rule,/:root\[data-theme="dark"\] body\[data-page="(?:home|artists-edit)"\]/);
  }
  for(const token of ['--color-mushroom-gray:#A6A29B','--color-walnut:#6E523F','--color-terracotta:#8A503B']){
    assert.ok(colors.includes(token),token);
  }
});
test('Only the dark homepage Edit promo receives Mushroom Grey and legible ink',()=>{
  assert.match(section,/#banners > \.edit-banner\{\s*--cc-printed-surface:var\(--color-mushroom-gray\)/);
  assert.match(section,/#banners > \.edit-banner[\s\S]*?color:var\(--color-graphite\)/);
  assert.doesNotMatch(section,/#banners > \.tie-banner|#featured|#story|#categories|#collection/);
});
test('Walnut editor hint and estimate preserve cream pricing, no changes to controls',()=>{
  assert.match(section,/\.cc-worktable-palette > \.cc-worktable-artwork-zone,\s*:root\[data-theme="dark"\] body\[data-page="artists-edit"\] \.cc-worktable-hint,\s*:root\[data-theme="dark"\] body\[data-page="artists-edit"\] \.cc-worktable-price\{\s*background:var\(--color-walnut\)/);
  assert.match(section,/\.cc-worktable-price \.cc-worktable-price-total\{\s*color:var\(--color-cream\)/);
  assert.doesNotMatch(section,/#worktablePrice|\.cc-worktable-stage|\.cc-worktable-garment|\.cc-worktable-rail|\.cc-worktable-upload|\.cc-mobile-popup-artwork-controls/);
});
test('Four homepage-only icon backing colors become Terracotta, illustrations unmodified',()=>{
  assert.match(section,/#values\.cc-home-rich-values \[data-about-art\]\{\s*--c:var\(--color-terracotta\);\s*background-color:var\(--color-terracotta\)/);
  assert.doesNotMatch(section,/\.cc-about|\.ccab-value-final|\.ccab-value-lottie|\.ccab-ring|\bsvg\b|\bimg\b/);
});
test('Chosen dark panel copy retains WCAG AA normal-text contrast',()=>{
  const lum=hex=>{
    const v=[1,3,5].map(i=>Number.parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=0.04045?x/12.92:((x+.055)/1.055)**2.4);
    return .2126*v[0]+.7152*v[1]+.0722*v[2];
  };
  const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
  assert.ok(ratio('#A6A29B','#232323')>=4.5,'Mushroom with Graphite');
  assert.ok(ratio('#6E523F','#F4EBE4')>=4.5,'Walnut with Cream');
  assert.ok(ratio('#6E523F','#D8CEC2')>=4.5,'Walnut with Beige helper text');
});
