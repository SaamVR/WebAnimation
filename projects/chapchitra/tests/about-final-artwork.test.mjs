import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {artworkManifest} from '../src/about-content.mjs';
const read=n=>readFileSync(new URL('../src/assets/about/'+n,import.meta.url));
test('final supplied artwork bytes remain exact',()=>{for(const [name,h] of [["ppp-places-storefront-final.webp","2ab44ca53213d199b81ecdb604b498c5c78a779be88916df9005ee22602b78ee"],["ppp-prints-tee-final.webp","50eb00ccd673a82b501c0e4dc4b9062ecaabcc1ba65e5406e143ba16dc2c7486"],["ppp-prints-frog-final.webp","98ecf73011b6d6774af0b851e69a99e01ade3a8de3e4aed3b7fab86bfbb2e743"],["ppp-prints-frog-updated.webp","2b899fda0fd5c6d3f33810a79aef2d635a578d8dda6bdcf2425e7b29e3d26492"],["CHAPCHITRA_CNG_RUNNING.json","2e3ee5d115ffeff2306ac764eb264f91e6706013111de067953296f6f2879987"]])assert.equal(createHash('sha256').update(read(name)).digest('hex'),h)});
test('CNG preserves original 60 fps embedded animation and independent manifest',()=>{const c=JSON.parse(read('CHAPCHITRA_CNG_RUNNING.json'));assert.deepEqual([c.w,c.h,c.fr,c.ip,c.op],[900,900,60,0,180]);assert.ok(c.assets.every(a=>a.e===1&&a.p.startsWith('data:image/png;base64,')));assert.equal(artworkManifest['people-places-prints-round'].variants.Places,null);assert.equal(artworkManifest['people-places-prints-round'].animations.Places,'/assets/about/CHAPCHITRA_CNG_RUNNING.json')});
test('values placeholders retain exact scoped palette and calibrated sizes',()=>{const css=readFileSync(new URL('../src/about-content.css',import.meta.url),'utf8');assert.ok(css.includes('--c:#172419;width:min(70.5%,192px)'));assert.ok(css.includes('--c:#d8cec2;width:min(70.5%,192px)'));assert.ok(css.includes('--c:#8a503b;width:min(76.5%,208px);aspect-ratio:13/16'))});
