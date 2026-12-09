import {chromium,webkit} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
const out=resolve(process.env.CC_CHECKOUT_OUT||'checkout-review-artifacts'),host=(process.env.CC_CHECKOUT_ROOT||'http://127.0.0.1:4272').replace(/\/$/,'');
await mkdir(out,{recursive:true});
const server=process.env.CC_CHECKOUT_ROOT?null:spawn(process.execPath,['scripts/preview.mjs'],{stdio:'inherit',env:{...process.env,PORT:new URL(host).port}});
let browser,wk;const report=[];
try{
 for(let i=0;i<100;i++){try{if((await fetch(host+'/bag/')).ok)break}catch{}await new Promise(r=>setTimeout(r,150))}
 assert.ok((await fetch(host+'/bag/')).ok);
 browser=await chromium.launch({headless:true});wk=await webkit.launch({headless:true});
 if(process.env.CC_CHECKOUT_SHA){const h=await (await fetch(host+'/_cc_local_health')).json();assert.equal(h.sha,process.env.CC_CHECKOUT_SHA)}
 for(const [device,width,height] of [['desktop',1440,900],['tablet-portrait',834,1194],['tablet-landscape',1194,834],['mobile',390,844]]){
  for(const payment of ['cod','bkash','online']){
   if(process.env.CC_CHECKOUT_CASES&&!process.env.CC_CHECKOUT_CASES.split(',').includes(device+'-'+payment))continue;
   const theme=payment==='bkash'?'dark':'light';
   const engine=device.startsWith('tablet')?wk:browser;
   const context=await engine.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',hasTouch:device!=='desktop',serviceWorkers:'block'});
   const page=await context.newPage(),errors=[],writes=[],missing=[];
   page.on('response',r=>{if(r.url().startsWith(host)&&r.status()>=400&&!r.url().endsWith('/favicon.ico'))missing.push(r.url())});
   page.on('pageerror',e=>errors.push(String(e)));
   page.on('request',r=>{if(!['GET','HEAD','OPTIONS'].includes(r.method()))writes.push(r.method()+' '+new URL(r.url()).pathname)});
   const name=device+'-'+payment;
   try{
    await page.goto(host+'/product/?id=study-001');
    const add=page.locator('[data-add-to-bag="study-001"]').first();
    await add.waitFor({state:'visible'});await add.click();
    await page.waitForFunction(()=>JSON.parse(sessionStorage.getItem('chapchitra-session-demo-bag-v1')||'[]').length>0);
    await page.goto(host+'/bag/');await page.locator('#bagItems [data-bag-row]').waitFor();
    assert.equal(await page.locator('#bagItems [data-bag-row]').count(),1);
    await page.reload();await page.locator('#bagItems [data-bag-row]').waitFor();
    if(payment==='cod')await page.screenshot({path:out+'/'+device+'-bag.png',fullPage:true});
    await page.getByRole('link',{name:'Proceed to checkout',exact:true}).click();
    await page.waitForURL('**/checkout/');
    const form=page.locator('#purchaseCheckout'),submit=form.locator('button[type="submit"]');
    await form.locator('[name="fullName"]').waitFor();
    assert.deepEqual(await form.locator('fieldset legend').allTextContents(),['Contact & delivery','Payment method']);
    assert.deepEqual(await form.locator('input:not([type=radio]),select,textarea').evaluateAll(es=>es.map(e=>e.name)),['fullName','country','phone','email','district','area','address']);
    assert.equal(await form.locator('[name="country"]').inputValue(),'Bangladesh');
    assert.equal(await form.locator('[name="country"]').getAttribute('readonly'),'');
    assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),theme);
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.cc-buy-fields')).display==='grid');
    await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
    const layout=await form.locator('.cc-buy-fields').evaluate(e=>{const box=n=>{const r=e.querySelector('[name="'+n+'"]').closest('label').getBoundingClientRect();return [r.x,r.y,r.width,r.height]};return {width:e.getBoundingClientRect().width,name:box('fullName'),country:box('country'),phone:box('phone'),email:box('email'),district:box('district'),area:box('area'),address:box('address')}});
    for(const n of ['name','country','address'])assert.ok(Math.abs(layout[n][2]-layout.width)<1,n+' full width');
    if(width>760){assert.ok(Math.abs(layout.phone[1]-layout.email[1])<1&&Math.abs(layout.district[1]-layout.area[1])<1,'paired fields');}else{assert.ok(layout.email[1]>layout.phone[1]&&layout.area[1]>layout.district[1],'mobile stacked fields');}
    assert.equal(await form.locator('input[name="payment"]').count(),3);
    await submit.click();
    await page.waitForFunction(()=>document.activeElement?.name==='fullName');
    assert.equal(await form.locator('[name="fullName"]').getAttribute('aria-invalid'),'true');
    assert.equal(await form.locator('#checkout-error-fullName').innerText(),'Enter your full name.');
    assert.ok(await form.locator('#checkout-error-phone').isVisible());
    for(const [n,v] of Object.entries({fullName:'Demo Customer',phone:'123',email:'demo@example.test',area:'Demo area',address:'Fictional demo address'}))await form.locator('[name="'+n+'"]').fill(v);
    await form.locator('[name="district"]').selectOption('Dhaka');
    await form.locator('[name="payment"][value="'+payment+'"]').check();
    await submit.click();
    await page.waitForFunction(()=>document.activeElement?.name==='phone');
    assert.equal(await form.locator('[name="phone"]').getAttribute('aria-invalid'),'true');
    assert.match(await form.locator('#checkout-error-phone').innerText(),/valid Bangladesh mobile/);
    await form.locator('[name="phone"]').fill(payment==='cod'?'01712345678':payment==='bkash'?'+8801712345678':'+880 1712-345678');
    assert.equal(await form.locator('[name="phone"]').getAttribute('aria-invalid'),null);
    if(payment!=='online'){await page.evaluate(()=>scrollTo(0,0));await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:out+'/'+device+'-'+theme+'-checkout.png',fullPage:true})}
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'checkout viewport overflow');
    await submit.click();await page.waitForURL('**/order-confirmation/',{timeout:20000});
    await page.getByRole('heading',{name:'Order Placed Successfully!',exact:true}).waitFor();
    assert.ok(await page.getByText('Thank you for shopping with CHAPCHITRA.',{exact:true}).isVisible());
    await page.locator('#packing-animation-slot[data-c07-state="fallback"] img').waitFor({state:'visible'});
    assert.ok(await page.locator('#packing-animation-slot img').evaluate(img=>img.complete&&img.naturalWidth===512&&img.src.endsWith('/completed-package.png')));
    const order=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('chapchitra-demo-order-v1')));
    assert.equal(order.payment,payment);assert.equal(order.delivery.name,'Demo Customer');assert.equal(order.delivery.postcode,'');assert.equal(order.shipping,'demo');assert.equal(order.billing,'same');assert.deepEqual(order.totals,{subtotal:450,discount:0,delivery:0,total:450});
    assert.ok(await page.locator('.cc-buy-confirm .cc-buy-grid>div').getByText('Demo Customer',{exact:false}).isVisible());
    assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('chapchitra-session-demo-bag-v1')||'[]').length),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'confirmation viewport overflow');
    await page.reload();await page.getByRole('heading',{name:'Order Placed Successfully!',exact:true}).waitFor();
    if(payment==='cod')await page.screenshot({path:out+'/'+device+'-confirmation.png',fullPage:true});
    assert.deepEqual(writes,[],'demo checkout must not send write requests');
    assert.deepEqual(errors,[],'unexpected JavaScript errors');assert.deepEqual(missing,[],'missing assets');
    await page.getByRole('link',{name:'Continue shopping',exact:true}).click();await page.waitForURL('**/shop/');
    report.push({device,width,height,payment,theme,result:'PASS'});console.log('PASS',name);
   }catch(error){
    await page.screenshot({path:out+'/'+name+'-failure.png',fullPage:true}).catch(()=>{});
    report.push({device,width,height,payment,result:'FAIL',error:String(error.stack||error),pageErrors:errors});console.error('FAIL',name,String(error.stack||error));
   }finally{await context.close()}
   await writeFile(out+'/report.json',JSON.stringify(report,null,2));
  }
 }
 assert.equal(report.length,process.env.CC_CHECKOUT_CASES?process.env.CC_CHECKOUT_CASES.split(',').length:12);assert.ok(report.every(x=>x.result==='PASS'),'Checkout browser gate failed');
}finally{await browser?.close();await wk?.close();server?.kill()}
