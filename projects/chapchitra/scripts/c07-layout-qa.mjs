import {chromium,webkit} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const origin='http://localhost:4173', mode=process.env.CC_LAYOUT_MODE||'verify', sha=process.env.CC_C07_SHA;
const out=resolve(process.env.CC_C07_OUT), baseline=process.env.CC_LAYOUT_BASELINE;
const s='#packing-animation-slot',stage=s+' .cc-c07-stage';
await mkdir(out,{recursive:true});
const health=await (await fetch(origin+'/_cc_local_health')).json();assert.equal(health.sha,sha);
const layout=()=>{const selectors=['.cc-buy-success-heading .eyebrow','.cc-buy-success-heading h1','.cc-buy-success-copy p:not(.eyebrow):not(.cc-buy-muted):not(.cc-buy-reference)','#packing-animation-slot','.cc-buy-success-heading .cc-buy-muted','.cc-buy-success-heading .cc-buy-reference','.cc-buy-confirm .cc-buy-grid','.cc-buy-confirm .cc-buy-grid>div','.cc-buy-confirm .cc-buy-summary'];return {width:innerWidth,scroll:document.documentElement.scrollWidth,rects:selectors.map(q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(n=>Math.round(n*100)/100)}),theme:document.documentElement.dataset.theme}};
const report={mode,sha,profiles:[]};
async function run(browser,name,width,height,theme){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<900,isMobile:width<600,colorScheme:theme,reducedMotion:'no-preference',serviceWorkers:'block'});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto(origin+'/product/?id=study-001',{waitUntil:'domcontentloaded'});
  await p.locator('[data-add-to-bag="study-001"]').first().click({timeout:60000});
  await p.waitForFunction(()=>JSON.parse(sessionStorage.getItem('chapchitra-session-demo-bag-v1')||'[]').length>0);
  await p.goto(origin+'/bag/');await p.getByRole('link',{name:'Proceed to checkout',exact:true}).click({timeout:60000});
  await p.waitForURL('**/checkout/');const form=p.locator('#purchaseCheckout');
  // Baseline capture may run against the older approved form; both versions
  // place the same name and empty postcode in the confirmation fixture.
  await form.waitFor({timeout:60000});
  const legacy=mode==='baseline'&&await form.locator('[name="first"]').count()===1;
  const fields={...(legacy?{first:'Demo',last:'Customer'}:{fullName:'Demo Customer'}),phone:'01712345678',email:'demo@example.test',area:'Demo area',address:'Fictional demo address'};
  for(const [n,v] of Object.entries(fields))await form.locator('[name="'+n+'"]').fill(v);
  await form.locator('[name="district"]').selectOption('Dhaka');if(legacy)await form.locator('[name="terms"]').check();
  await p.waitForFunction(()=>sessionStorage.getItem('chapchitra-c07-prefetch-75059b1acb217101')?.length===345157,null,{timeout:30000});
  await form.locator('button[type=submit]').click();await p.waitForURL('**/order-confirmation/');
  await p.locator(s+'[data-c07-state="playing"]').waitFor({timeout:30000});
  await p.evaluate(async()=>{const stage=document.querySelector('#packing-animation-slot .cc-c07-stage');const a=window.lottie.getRegisteredAnimations().find(x=>x.wrapper===stage||x.renderer?.svgElement?.parentNode===stage);a.pause();a.goToAndStop(111,true);await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
  const geometry=await p.evaluate(layout);
  assert.equal(geometry.theme,theme);assert.ok(geometry.scroll<=width+1);const [label,h1,thanks,slot,notice,ref,grid,delivery,summary]=geometry.rects;
  assert.ok(Math.abs(slot[2]-slot[3])<1,'square canvas');assert.ok(Math.abs(slot[0]+slot[2]/2-width/2)<1,'centered on page');
  if(width>760){
   assert.ok([label,notice,ref].every(r=>r[2]===0&&r[3]===0),'demo text must not appear in desktop hero');
   const ordered=[h1,thanks,slot,grid];for(let i=1;i<ordered.length;i++)assert.ok(ordered[i][1]>=ordered[i-1][1]+ordered[i-1][3]-.5,'desktop vertical sequence '+i);
   const prior=Math.max(280,Math.min(width*.36,height*.45,400));assert.ok(Math.abs(slot[2]-prior*1.2)<.1,'desktop animation is 120% of prior size');
   assert.ok(summary[0]>delivery[0]+delivery[2]-1&&Math.abs(delivery[1]-summary[1])<2,'two-column order details');
   const disclosure=p.locator('.cc-buy-demo-disclosure');assert.ok(await disclosure.isVisible());const b=await disclosure.boundingBox();assert.ok(b.y>=grid[1]+grid[3]-.5,'demo disclosure below order details');
  }
  else{assert.equal(await p.locator('.cc-buy-demo-disclosure').isVisible(),false);assert.ok(slot[1]>=ref[1]+ref[3]-.5,'approved mobile order');assert.ok(summary[1]>=delivery[1]+delivery[3]-.5,'mobile details stacked')}
  await p.screenshot({path:join(out,name+'-frame111.png'),mask:[p.locator('.cc-buy-reference')],animations:'disabled'});
  const item={name,status:'PASS',geometry};
  if(width<=760&&mode==='verify'){
   const old=JSON.parse(await readFile(join(baseline,'layout-report.json'),'utf8')).profiles.find(x=>x.name===name);
   assert.deepEqual(geometry,old.geometry,'mobile geometry changed');
   const oldPixels=await sharp(join(baseline,name+'-frame111.png')).ensureAlpha().raw().toBuffer();const newPixels=await sharp(join(out,name+'-frame111.png')).ensureAlpha().raw().toBuffer();assert.equal(oldPixels.length,newPixels.length);
   let different=0;for(let i=0;i<oldPixels.length;i+=4)if(oldPixels[i]!==newPixels[i]||oldPixels[i+1]!==newPixels[i+1]||oldPixels[i+2]!==newPixels[i+2]||oldPixels[i+3]!==newPixels[i+3])different++;
   item.differentPixels=different;item.totalPixels=width*height;
   assert.ok(different/(width*height)<.001,'mobile screenshot differs by >=0.1%');
  }
  assert.deepEqual(errors,[]);report.profiles.push(item);console.log(name,'PASS',JSON.stringify(item));
 }catch(e){report.profiles.push({name,status:'FAIL',error:String(e.stack||e)});console.error(name,e);await p.screenshot({path:join(out,name+'-failure.png')}).catch(()=>{})}
 finally{await ctx.close();await writeFile(join(out,'layout-report.json'),JSON.stringify(report,null,2))}
}
let c,w;
try{c=await chromium.launch();if(mode==='verify'){w=await webkit.launch();await run(c,'desktop-light',1440,900,'light');await run(c,'desktop-dark',1280,800,'dark');await run(w,'tablet-dark',834,1194,'dark');}await run(c,'mobile-dark',390,844,'dark');await run(c,'mobile-light',390,844,'light');if(report.profiles.some(p=>p.status!=='PASS'))process.exitCode=1}finally{await c?.close();await w?.close()}
