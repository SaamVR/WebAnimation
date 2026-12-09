import test from 'node:test';import assert from 'node:assert/strict';import {rowsFor,totals,validate,makeOrder,bagMarkup,checkoutMarkup,confirmationMarkup} from '../src/purchase-flow.mjs';import {catalog} from '../src/catalog.mjs';
const side={hasArtwork:true,preset:'A4',editor:{x:0,y:0,adjustment:0,rotation:0}},p={coupon:'DEMO10',notes:'Demo note',qty:{custom_example123:2}};
const rows=rowsFor(catalog,new Map([['study-001~M~red',2]]),[{id:'custom_example123',selection:{garment:'regular',size:'L',color:'blue',front:side,back:{...side,hasArtwork:false}}}],p);
const f={fullName:'Demo Customer',phone:'01700000000',country:'Bangladesh',district:'Dhaka',area:'Demo area',address:'Demo address',payment:'bkash'};
test('purchase rows are repriced and coupon arithmetic is deterministic',()=>{assert.equal(rows.length,2);assert.equal(rows[0].unit,450);assert.equal(rows[1].unit,550);assert.equal(rows[1].qty,2);assert.deepEqual(totals(rows,p.coupon),{subtotal:2000,discount:200,delivery:0,total:1800});assert.equal(totals(rows,'fake').discount,0)});
test('simplified purchase validation requires name, phone, delivery and payment but not removed fields',()=>{assert.equal(validate(f,rows),true);assert.throws(()=>validate({...f,fullName:' '},rows));assert.throws(()=>validate({...f,phone:'123'},rows));assert.throws(()=>validate({...f,payment:'real'},rows));assert.throws(()=>validate(f,[]))});
test('purchase pages are explicit demo; no payment credentials and packing placeholder',()=>{assert.match(bagMarkup(),/Shopping Bag/);const html=checkoutMarkup(rows,p);for(const label of ['Cash on Delivery','bKash','Online payment','Full name','Place demo order','Edit shopping bag'])assert.ok(html.includes(label));assert.doesNotMatch(html,/name="(?:card|cvv|pin|password|first|last|postcode|shipping|billing|billingAddress|notes|terms)"/);assert.doesNotMatch(html,/Shipping method|Billing address|Order notes|I agree to the demonstration terms/);assert.match(html,/cc-buy-wide">Full name \*<input name="fullName" required/);const o=makeOrder(f,rows,p,'CC-DEMO-1234');assert.equal(o.totals.total,1800);assert.equal(o.delivery.name,'Demo Customer');assert.equal(o.delivery.postcode,'');assert.equal(o.shipping,'demo');assert.equal(o.billing,'same');assert.equal(o.notes,'Demo note');assert.match(confirmationMarkup(o),/Demo Customer/);assert.match(confirmationMarkup(o),/packing-animation-slot/);assert.match(confirmationMarkup(o),/CC-DEMO-1234/);assert.doesNotMatch(confirmationMarkup(o),/01700000000/)});

test('Bangladesh phone normalizes national, international, spaced, Bengali and 00880 formats',async()=>{
 const {normalizeBangladeshPhone}=await import('../src/purchase-flow.mjs');
 for(const number of ['01712345678','+8801712345678','8801712345678','+880 1712-345678','০১৭১২৩৪৫৬৭৮','008801712345678'])assert.equal(normalizeBangladeshPhone(number),'+8801712345678',number);
 for(const number of ['', '0171234567','+88001712345678','017123456789','abc01712345678','02123456789'])assert.equal(normalizeBangladeshPhone(number),null,number);
});
test('field errors are specific and all simulated methods can create orders',async()=>{
 const {checkoutErrors}=await import('../src/purchase-flow.mjs');
 const errors=checkoutErrors({...f,fullName:' ',phone:'123',email:'bad',district:'',area:'',address:''},rows);
 for(const name of ['fullName','phone','email','district','area','address'])assert.ok(errors[name],name);
 for(const payment of ['cod','bkash','online'])for(const phone of ['01712345678','+8801712345678']){
  const fields={...f,payment,phone};assert.deepEqual(checkoutErrors(fields,rows),{});assert.equal(makeOrder(fields,rows,p,'CC-DEMO-1234').payment,payment)
 }
});
test('confirmation has owner exact copy and independently replaceable Press Green checkmark',()=>{
 const html=confirmationMarkup(makeOrder(f,rows,p,'CC-DEMO-1234'));
 for(const x of ['Order Placed Successfully!','Thank you for shopping with CHAPCHITRA.','data-animation-slot="order-confirmation"','--color-press-green,#293D2D','No payment was processed'])assert.ok(html.includes(x),x);
 assert.doesNotMatch(html,/PACKING ANIMATION|Artwork pending/);
});

test('legacy schema-one stored orders keep their original name and postcode without migration',async()=>{
 const {readOrder,ORDER}=await import('../src/purchase-flow.mjs');
 const old={schema:1,reference:'CC-DEMO-OLD',rows,totals:totals(rows,p.coupon),delivery:{name:'Legacy Customer',address:'Old demo address',area:'Demo area',district:'Dhaka',postcode:'1200'},payment:'online',notes:'Old note'};
 const original=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{getItem:key=>key===ORDER?JSON.stringify(old):null}});
 try{assert.deepEqual(readOrder(),old);assert.match(confirmationMarkup(readOrder()),/Legacy Customer/);assert.match(confirmationMarkup(readOrder()),/Dhaka 1200/)}
 finally{if(original)Object.defineProperty(globalThis,'sessionStorage',original);else delete globalThis.sessionStorage}
});
test('full name is trimmed and removed inputs cannot override fixed defaults',()=>{
 const o=makeOrder({...f,fullName:'  Demo Name  ',shipping:'express',billing:'different',postcode:'9999',notes:'injected'},rows,p,'CC-DEMO-1234');
 assert.equal(o.delivery.name,'Demo Name');assert.equal(o.shipping,'demo');assert.equal(o.billing,'same');assert.equal(o.delivery.postcode,'');assert.equal(o.notes,p.notes);
});

test('checkout header is simplified and coupon uses the original Compact component',()=>{
 const html=checkoutMarkup(rows,p);
 assert.doesNotMatch(html,/CHAPCHITRA · DEMONSTRATION|Preview only\.|Contact &amp; delivery/);
 assert.match(html,/<h1>Checkout<\/h1>/);assert.match(html,/<legend>Contact Details<\/legend>/);
 assert.match(html,/Demonstration only\. Use fictional contact details/);
 const bag=bagMarkup();assert.match(bag,/cc-compact-artwork cc-buy-coupon-button/);assert.match(bag,/compact-button-forest\.svg/);
 assert.doesNotMatch(bag,/cc-sketch--inline/);
});
test('tab draft preserves bounded visible values only and rejects unsupported payment and district',async()=>{
 const {checkoutDraftFields}=await import('../src/purchase-flow.mjs');
 const d=checkoutDraftFields({...f,phone:'123',area:'x'.repeat(110),country:'Other',card:'not stored',terms:'on'});
 assert.deepEqual(d,{fullName:'Demo Customer',phone:'123',district:'Dhaka',area:'x'.repeat(100),address:'Demo address',payment:'bkash'});
 assert.deepEqual(checkoutDraftFields({district:'wrong',payment:'real',notes:'x'}),{});
 assert.deepEqual(checkoutDraftFields(null),{});
});
