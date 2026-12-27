const {chromium,webkit}=require('playwright'),sharp=require('sharp'),fs=require('fs'),path=require('path');
const base=process.env.CC_QA_ROOT||'http://127.0.0.1:4485';
const dir=path.resolve(process.env.CC_QA_OUT||'perf-results/artist-pricing');
fs.mkdirSync(dir,{recursive:true});
const checks=[],errors=[],http=[];
const record=(name,ok,detail)=>{checks.push({name,pass:!!ok,detail});if(!ok)console.error('FAILED',name,JSON.stringify(detail))};
const png=sharp({create:{width:400,height:550,channels:4,background:{r:243,g:70,b:26,alpha:1}}}).png().toBuffer();
const backPng=sharp({create:{width:400,height:550,channels:4,background:{r:26,g:70,b:243,alpha:1}}}).png().toBuffer();
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
// The approved phone UI hides the legacy below-stage choice rail: exercise the
// same reducer through its actual illustrated five-category popup instead.
const mobile=p=>p.evaluate(()=>matchMedia('(max-width:600px)').matches);
const sel=async(p,k,v)=>{
 if(await mobile(p)){
  const item=p.locator('.cc-mobile-category-button[data-mobile-group="'+k+'"]');
  await item.click();
  await p.locator('.cc-mobile-popup-option[data-group="'+k+'"][data-value="'+v+'"]').click();
  await p.keyboard.press('Escape');
 }else{
  await p.locator('.cc-worktable-choice[data-group="'+k+'"][data-value="'+v+'"]').click();
 }
};
const removeArtwork=async p=>{
 if(await mobile(p)){
  await p.locator('.cc-mobile-category-button[data-mobile-group="upload"]').click();
  const notebook=p.locator('.cc-mobile-popup[data-group="upload"]');
  const tools=notebook.locator('.cc-mobile-artwork-tools-toggle');
  assert.equal(await tools.isVisible(),true,'Notebook edit-tools toggle must be accessible');
  await tools.click();
  assert.equal(await tools.getAttribute('aria-expanded'),'true');
  assert.equal(await notebook.locator('#ccMobileArtworkControls').isVisible(),true);
 }
 await p.locator('#worktableRemoveArt').click();
};
const total=async(p,w)=>{await p.waitForFunction(t=>document.querySelector('#worktablePriceTotal')?.textContent.trim()===t,w,{timeout:15000});record('Total '+w,(await p.locator('#worktablePriceTotal').textContent()).trim()===w)};
const upload=async(p,name)=>p.locator('#worktableFile').setInputFiles({name,mimeType:'image/png',buffer:await (name.startsWith('back')?backPng:png)});
const turn=async(p,target)=>{await p.getByRole('button',{name:target==='back'?'View back':'View front'}).click();await p.waitForFunction(side=>document.querySelector('.cc-worktable-garment-surface')?.dataset.side===side,target,{timeout:25000})};
// Use actual IndexedDB transactions and preserve the old record on abort.
async function exerciseStorage(page,id){
 const result=await page.evaluate(async()=>{
  const m=await import('/purchase-artwork.mjs');
  const key='custom_fixture_storage_test',fresh='custom_fixture_storage_new';
  const make=(v,t)=>new Blob([new Uint8Array(v)],{type:t});
  const data={front:{original:make([1,2,3,4],'image/png'),preview:make([9,8,7],'image/webp'),editor:{x:1},preset:'A4'},back:{original:make([4,3,2,1],'image/jpeg'),preview:make([7,8,9],'image/png'),editor:{x:2},preset:'A3'}};
  const snapshot=async key=>{const d=await m.readArtwork(key);if(!d)return null;const describe=async side=>({preset:side.preset,editor:side.editor,original:{type:side.original.type,bytes:Array.from(new Uint8Array(await side.original.arrayBuffer()))},preview:{type:side.preview.type,bytes:Array.from(new Uint8Array(await side.preview.arrayBuffer()))}});return {front:await describe(d.front),back:await describe(d.back)}};
  await m.saveArtwork(key,data);
  const original=await snapshot(key),orig=IDBObjectStore.prototype.put;
  let failedEdit='',failedNew='';
  try{
   IDBObjectStore.prototype.put=function(...args){const request=orig.apply(this,args);if(this.name==='artwork')this.transaction.abort();return request};
   try{await m.saveArtwork(key,{...data,front:{...data.front,original:make([99],'image/png')}})}catch(e){failedEdit=e.message}
   try{await m.saveArtwork(fresh,data)}catch(e){failedNew=e.message}
  }finally{IDBObjectStore.prototype.put=orig}
  const after=await snapshot(key),absent=await snapshot(fresh);
  await m.saveArtwork(key,{...data,front:{...data.front,original:make([99,42],'image/png')}});
  const edited=await snapshot(key);
  await m.removeArtwork(key);const removed=await snapshot(key);
  return {original,after,absent,edited,removed,failedEdit,failedNew};
 });
 assert.deepEqual(result.original.front.original,{type:'image/png',bytes:[1,2,3,4]});
 assert.deepEqual(result.original.back.original,{type:'image/jpeg',bytes:[4,3,2,1]});
 assert.deepEqual(result.original.front.preview,{type:'image/webp',bytes:[9,8,7]});
 assert.deepEqual(result.original.back.preview,{type:'image/png',bytes:[7,8,9]});
 assert.deepEqual(result.original.front.editor,{x:1});assert.equal(result.original.back.preset,'A3');
 assert.match(result.failedEdit,/transaction aborted/);assert.match(result.failedNew,/transaction aborted/);
 assert.deepEqual(result.after,result.original);assert.equal(result.absent,null);
 assert.deepEqual(result.edited.front.original.bytes,[99,42]);assert.deepEqual(result.edited.back,result.original.back);
 assert.equal(result.removed,null);
 record(id+' exact original/preview bytes, MIME and independent sides; abort preserves old record; retry/removal',true);
}
async function inspectStored(page,id){
 return page.evaluate(async id=>{const {readArtwork}=await import('/purchase-artwork.mjs');const x=await readArtwork(id);if(!x)return null;const describe=async s=>({preset:s.preset,type:s.original?.type,bytes:s.original?Array.from(new Uint8Array(await s.original.arrayBuffer())):null,preview:s.preview instanceof Blob&&s.preview.size>0});return {front:await describe(x.front),back:await describe(x.back)}},id);
}
async function open(p){
 p.on('pageerror',e=>{errors.push(e.message);console.error('BROWSER_ERROR',p.__ccProfile||'unknown',p.url(),e.message)});p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))http.push([r.status(),r.url()])});
 await p.goto(base+'/artists-edit/',{waitUntil:'load',timeout:60000});
 await p.locator('.cc-worktable-stage:not([aria-busy="true"])').waitFor({timeout:80000});
}
(async()=>{
 const chrome=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const webkitBrowser=await webkit.launch({headless:true});
 try{
  for(const [browser,id,w,h] of [[chrome,'desktop',1440,900],[webkitBrowser,'ipad-webkit',834,1112],[chrome,'mobile',390,844]]){
   const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:id!=='desktop',isMobile:id==='mobile'});
   await ctx.addInitScript(()=>{
    const Native=window.ResizeObserver;if(!Native)return;
    const recent=[];let seq=0;
    window.ResizeObserver=class extends Native{
     constructor(callback){const id=++seq,created=new Error().stack;
      super((entries,observer)=>{recent.push({id,created,targets:entries.map(e=>({tag:e.target.tagName,id:e.target.id,className:String(e.target.className?.baseVal??e.target.className),width:e.contentRect.width,height:e.contentRect.height})),time:performance.now()});if(recent.length>12)recent.shift();callback(entries,observer)});
     }
    };
    addEventListener('error',e=>{if(/ResizeObserver loop/.test(e.message))console.error('CC_RESIZE_DIAGNOSTIC '+JSON.stringify({url:location.href,ready:document.readyState,active:document.activeElement?.id||document.activeElement?.className,recent}))});
   });
   const tagPage=p=>{p.__ccProfile=id;p.on('console',m=>{if(m.text().startsWith('CC_RESIZE_DIAGNOSTIC '))console.error(id,m.text())});return p};
   let p=tagPage(await ctx.newPage());await open(p); await exerciseStorage(p,id);
   record(id+' price below wooden stage',await p.evaluate(()=>{const a=document.querySelector('.cc-worktable-price');return !document.querySelector('.cc-worktable-stage').contains(a)}));
   const overflow=await p.evaluate(()=>{const width=innerWidth,scrollWidth=document.documentElement.scrollWidth;const offenders=[...document.querySelectorAll('body *')].map(e=>({e,r:e.getBoundingClientRect()})).filter(({r})=>r.width>0&&(r.right>width+2||r.left< -2)).sort((a,b)=>Math.max(b.r.right-width,-b.r.left)-Math.max(a.r.right-width,-a.r.left)).slice(0,15).map(({e,r})=>({tag:e.tagName,id:e.id,className:String(e.className?.baseVal??e.className),owner:e.closest("button,a")?.outerHTML.slice(0,350),transform:getComputedStyle(e).transform,left:r.left,right:r.right,width:r.width,position:getComputedStyle(e).position,overflow:getComputedStyle(e).overflow}));return {width,scrollWidth,clientWidth:document.documentElement.clientWidth,visualViewport:visualViewport?.width,fonts:document.fonts.status,offenders}}); 
   record(id+' no horizontal overflow',overflow.scrollWidth<=overflow.width+2,overflow);
   const labelPlanes=await p.evaluate(()=>[...document.querySelectorAll('.cc-worktable-upload-row .cc-manual-art-button,.cc-worktable-price-action .cc-manual-art-button')].filter(b=>b.getBoundingClientRect().width>0&&b.getBoundingClientRect().height>0).map(b=>{const r=b.getBoundingClientRect(),t=b.querySelector('.cc-sketch-copy').getBoundingClientRect();return{id:b.id,button:[r.left,r.right],label:[t.left,t.right],centerDelta:Math.abs((r.left+r.right-t.left-t.right)/2)}}));
   record(id+' visible manual-art button label planes remain centered and inside face bounds',labelPlanes.every(x=>x.centerDelta<=2&&x.label[0]>=x.button[0]-1&&x.label[1]<=x.button[1]+1),labelPlanes);
   if(overflow.scrollWidth>overflow.width+2)await p.screenshot({path:path.join(dir,id+'-overflow.png'),fullPage:true});
   await total(p,'৳450');await sel(p,'printSize','A3');await total(p,'৳450');
   await upload(p,'front.png');await total(p,'৳650');await sel(p,'printSize','A4');await total(p,'৳550');
   await turn(p,'back');await total(p,'৳550');await sel(p,'printSize','A3');
   await upload(p,'back.png');await total(p,'৳750');
   await sel(p,'garment','fullSleeve');await total(p,'৳950');
   await turn(p,'front');await total(p,'৳950');
   await sel(p,'size','XL');await sel(p,'color','green');await total(p,'৳950');
   await p.locator('#worktablePriceBreakdown').waitFor();
   const txt=await p.locator('#worktablePriceBreakdown').innerText();
   record(id+' correct breakdown',txt.includes('Full Sleeve')&&txt.includes('Front print · A4')&&txt.includes('Back print · A3')&&txt.includes('৳950'),txt);
   record(id+' invoice always visible',await p.locator('.cc-worktable-invoice').isVisible());
   record(id+' both tag totals match invoice',await p.evaluate(()=>{
      const expected=document.querySelector('#worktablePriceTotal').textContent.trim();
      return [...document.querySelectorAll('.cc-worktable-tag-total')].every(el=>el.textContent.trim()===expected)
   }));
   await p.locator('.cc-worktable-price').screenshot({path:path.join(dir,id+'-pricing.png')});
   await p.locator('#worktableAddDemoBag').click();
   try{await p.locator('#worktableBagStatus a').waitFor({timeout:15000});}catch(e){console.error('BAG_SAVE_DIAGNOSTIC',id,p.url(),await p.locator('#worktableBagStatus').innerText());await p.screenshot({path:path.join(dir,id+'-save-failure.png')});throw e}
   const raw=await p.evaluate(()=>sessionStorage.getItem('chapchitra-artist-customizations-v1'));
   const rows=raw?JSON.parse(raw):[];
   record(id+' storage without image bytes',rows.length===1&&rows[0].selection.displayTotalBDT===950&&!raw.includes('blob:')&&!raw.includes('data:image'));
   assert.equal(rows.length,1); const customId=rows[0].id; const stored=await inspectStored(p,customId); assert.equal(digest(Buffer.from(stored.front.bytes)),digest(await png)); assert.equal(digest(Buffer.from(stored.back.bytes)),digest(await backPng)); assert.equal(stored.front.preset,'A4');assert.equal(stored.back.preset,'A3');assert.ok(stored.front.preview&&stored.back.preview);record(id+' actual saved independent originals and previews',true); await p.locator('#worktableBagStatus a').click();await p.waitForURL(/\/bag\//);
   await p.locator('[data-artist-bag-row] .cc-buy-print').waitFor({state:'visible'});
   const bag=await p.locator('#bagItems').innerText();
   record(id+' bag dimensions and price',bag.includes('৳950')&&bag.includes('210 × 297')&&bag.includes('297 × 420')&&bag.toLowerCase().includes('green')&&bag.includes('XL'),bag);
   const row=p.locator('[data-artist-bag-row]');
   await row.locator('[data-purchase-art] img').nth(1).waitFor();record(id+' two actual preview images',await row.locator('[data-purchase-art] img').count()===2);
   await row.getByRole('link',{name:'Edit customization'}).click();
   await p.getByText('Saved customization restored. Artwork stays on this browser.',{exact:true}).waitFor({state:'attached'});
   await total(p,'\u09f3950');
   await sel(p,'size','L');
   await p.evaluate(()=>{window.ccOriginalPut=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args){const r=window.ccOriginalPut.apply(this,args);if(this.name==='artwork')this.transaction.abort();return r}});
   await p.locator('#worktableAddDemoBag').click();await p.getByText(/Not saved: Local artwork storage failed/).waitFor();
   const afterAbort=await p.evaluate(()=>sessionStorage.getItem('chapchitra-artist-customizations-v1'));
   assert.equal(afterAbort,raw);assert.deepEqual(await inspectStored(p,customId),stored);
   await p.evaluate(()=>{IDBObjectStore.prototype.put=window.ccOriginalPut;delete window.ccOriginalPut});
   await p.locator('#worktableAddDemoBag').click();try{await p.locator('#worktableBagStatus a').waitFor({timeout:15000});}catch(e){console.error('BAG_SAVE_DIAGNOSTIC',id,p.url(),await p.locator('#worktableBagStatus').innerText());await p.screenshot({path:path.join(dir,id+'-save-failure.png')});throw e}
   const afterEdit=JSON.parse(await p.evaluate(()=>sessionStorage.getItem('chapchitra-artist-customizations-v1')));
   assert.equal(afterEdit.length,1);assert.equal(afterEdit[0].id,customId);assert.equal(afterEdit[0].selection.size,'L');
   assert.deepEqual(await inspectStored(p,customId),stored);record(id+' edit failure preserves metadata and originals; retry saves size',true);
   await p.locator('#worktableBagStatus a').click();await p.waitForURL(/\/bag\//);await row.waitFor();record(id+' edited size visible',(await row.innerText()).includes('Size L'));
   await row.getByRole('button',{name:'Increase quantity'}).click(); record(id+' custom quantity two',await row.locator('output').innerText()==='2'&&(await row.locator('.cc-buy-line strong').innerText()).replace(/,/g,'')==='৳1900'); await p.reload(); await row.waitFor(); record(id+' quantity survives reload',await row.locator('output').innerText()==='2'); await row.getByRole('button',{name:'Decrease quantity'}).click(); record(id+' custom quantity restored',await row.locator('output').innerText()==='1'); await p.getByRole('link',{name:'Proceed to checkout',exact:true}).click(); await p.locator('#purchaseCheckout').waitFor(); record(id+' custom checkout retains print dimensions and price', (await p.locator('.cc-buy-summary-items').innerText()).includes('210 × 297')&&(await p.locator('.cc-buy-summary-items').innerText()).includes('297 × 420')&&(await p.locator('.cc-buy-summary-items').innerText()).includes('৳950')); await p.getByRole('link',{name:'Edit shopping bag'}).click(); await row.waitFor(); await p.locator('[data-remove-artist-bag]').click();
   record(id+' removal',await p.locator('[data-artist-bag-row]').count()===0); await p.waitForFunction(async id=>(await (await import('/purchase-artwork.mjs')).readArtwork(id))===null,customId);record(id+' removed artwork record',true);
   await p.close();
   p=tagPage(await ctx.newPage());await open(p);await turn(p,'back');await upload(p,'back-only.png');
   await total(p,'৳550');await removeArtwork(p);await total(p,'৳450');
   await turn(p,'front');await total(p,'৳450');await p.close();await ctx.close();
  }
 }finally{await chrome.close();await webkitBrowser.close()}
 const result={base,checks,passed:checks.filter(x=>x.pass).length,failed:checks.filter(x=>!x.pass).length,errors,http,physicalIPad:'NOT TESTED'};
 fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify({passed:result.passed,failed:result.failed,errors,http,failedCases:checks.filter(x=>!x.pass)},null,2));
 if(result.failed||errors.length||http.length)process.exitCode=2;
})().catch(e=>{console.error(e.stack||e);process.exitCode=3});