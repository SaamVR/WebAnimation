import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as purchase from '../src/purchase-flow.mjs';
const storage=()=>{const map=new Map;return {setItem(k,v){map.set(k,String(v))},getItem(k){return map.get(k)??null},removeItem(k){map.delete(k)}}};
const ref='CC-DEMO-1234ABCD', other='CC-DEMO-ABCD1234';
test('C07 fresh confirmation token is bound to an order and consumed exactly once',()=>{
 const s=storage();assert.equal(typeof purchase.armPackingPlayback,'function');assert.equal(purchase.consumePackingPlayback(ref,s),false);
 purchase.armPackingPlayback(ref,s);assert.equal(purchase.consumePackingPlayback(other,s),false);assert.equal(purchase.consumePackingPlayback(ref,s),true);assert.equal(purchase.consumePackingPlayback(ref,s),false);
 purchase.armPackingPlayback(other,s);assert.equal(purchase.consumePackingPlayback(other,s),true);
});
test('C07 storage failures cannot block confirmation',()=>{const s={setItem(){throw Error('storage')},getItem(){throw Error('storage')},removeItem(){throw Error('storage')}};assert.doesNotThrow(()=>purchase.armPackingPlayback(ref,s));assert.equal(purchase.consumePackingPlayback(ref,s),false)});
test('C07 markup only marks valid fresh confirmation eligible and preserves immediate order details',()=>{
 const order={schema:1,reference:ref,rows:[],totals:{subtotal:0,discount:0,delivery:0,total:0},delivery:{name:'Demo',address:'Fictional',area:'Demo',district:'Dhaka'},payment:'cod'};
 const h=purchase.confirmationMarkup(order,true);assert.match(h,/data-c07-fresh="true"/);assert.match(h,/Order Placed Successfully!/);assert.match(h,/Delivery information/);assert.match(h,/No payment was processed/);
 assert.match(purchase.confirmationMarkup(order,false),/data-c07-fresh="false"/);assert.doesNotMatch(purchase.confirmationMarkup(null,true),/packing-animation-slot/);
});
test('C07 runtime asset and completed-package fallback are owner-exact',()=>{
 const bytes=readFileSync(new URL('../src/assets/c07/chapchitra-c07.json',import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'75059b1acb217101d3f28735aed2e21e4eb19d1917034b518940b8718961c61d');
 const a=JSON.parse(bytes);assert.deepEqual([a.w,a.h,a.fr,a.ip,a.op],[512,512,30,0,132]);assert.equal((a.op-a.ip)/a.fr,4.4);
 assert.equal(a.layers.find(l=>l.nm==='White shirt').ip,24);assert.equal(a.layers.find(l=>l.nm==='Press Green shirt').ip,37.5);assert.equal(a.layers.find(l=>l.nm==='Rear short flap closing').ip,51);assert.equal(a.layers.find(l=>l.nm==='Rear long flap closing').ip,63);
 assert.equal(createHash('sha256').update(readFileSync(new URL('../src/assets/c07/completed-package.png',import.meta.url))).digest('hex'),'5e84ed9abdcd16a99b81b901598359001296dc95b0aec762d39eb3dc7bf7c2ed');
});
test('C07 does not hide successful order information before animation',()=>{
 const css=readFileSync(new URL('../src/purchase-flow.css',import.meta.url),'utf8');
 assert.doesNotMatch(css,/data-confirmation-enter="pending"[^{}]*\{[^}]*visibility:\s*hidden/);
});
