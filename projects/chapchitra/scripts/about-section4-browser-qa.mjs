// Focused owner-authorized homepage/About Section 4 artwork exchange QA.
// GitHub Actions container preview supplies the candidate; Render supplies BEFORE.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const origin=process.env.CC_QA_ROOT||'http://127.0.0.1:4272';
const baseline=process.env.CC_QA_BASELINE||'https://chapchitra-webanimation.onrender.com';
const live=process.env.CC_QA_LIVE==='1';
const out=process.env.CC_QA_OUT||'perf-results/shared-stage-section4';
await mkdir(out,{recursive:true});
const homeCopy=[
 'Wear a story, not just a T-shirt.',
 'Inspired by the colours, culture and everyday creative energy of Bengal.',
 'Original prints with personality.',
 'Find your favourite fit. Add your own touch.'
];
const aboutCopy=[
 'Wear a story, not just a T-shirt. Art that feels personal, expressive, and unmistakably you.',
 'Inspired by the colours, culture, and everyday creative energy of Bengal.',
 'Original prints with personality, thoughtful details, and a style that refuses to blend in.',
 'Find your favourite fit, add your own touch, and make it entirely yours.'
];
const titles=['Stories You Can Wear','Rooted in Bengal','Anything but Ordinary','Onto What You Wear'];
const specs=[
 {engine:'chromium',name:'desktop',viewport:{width:1440,height:1000},dpr:1.25},
 {engine:'chromium',name:'tablet',viewport:{width:834,height:1112},dpr:1},
 {engine:'chromium',name:'mobile',viewport:{width:390,height:844},dpr:1},
 {engine:'webkit',name:'desktop',viewport:{width:1440,height:1000},dpr:1.25},
 {engine:'webkit',name:'tablet',viewport:{width:834,height:1112},dpr:1},
 {engine:'webkit',name:'mobile',viewport:{width:390,height:844},dpr:1}
];
const report=[];
const q=id=>'#values [data-about-art="value-'+id+'"]';
const c=id=>'#values [data-c05-icon="'+id+'"]';
const waitFor=(page,selector,attribute,predicate,timeout=35000)=>
 page.waitForFunction(({selector,attribute,predicate})=>{
  const x=document.querySelector(selector)?.dataset;
  const value=x?.[attribute];return predicate==='playing'
   ?value==='playing'||value==='complete'
   :value===predicate;
 },{selector,attribute,predicate},{timeout});
const format=i=>String(i+1).padStart(2,'0');
async function gotoSection(page,base,route){
 await page.goto(base+(route==='home'?'/':'/about/'),{waitUntil:'domcontentloaded',timeout:65000});
 const el=page.locator('#values');await el.waitFor({state:'attached',timeout:30000});
 await el.evaluate(node=>node.scrollIntoView({block:'start',behavior:'instant'}));
 await page.evaluate(()=>document.fonts.ready);
 await page.waitForTimeout(450);
 return el;
}
async function compare(before,after,name){
 const [b,a]=await Promise.all([sharp(before).metadata(),sharp(after).metadata()]);
 const w=Math.max(b.width,a.width),h=Math.max(b.height,a.height);
 const img=await sharp({create:{width:w*2+24,height:h,channels:4,background:'#f6f7f5'}})
  .composite([{input:before,top:0,left:0},{input:after,top:0,left:w+24}])
  .png().toBuffer();
 await writeFile(path.join(out,name+'-before-after.png'),img);
}
async function screenshotPair(context,page,route,key){
 const section=page.locator('#values');
 if(!live){
  const old=await context.newPage();
  try{
   await gotoSection(old,baseline,route);
   const before=await old.locator('#values').screenshot({path:path.join(out,key+'-before.png'),animations:'disabled',timeout:30000});
   const after=await section.screenshot({path:path.join(out,key+'-after.png'),animations:'disabled',timeout:30000});
   await compare(before,after,key);
  }finally{await old.close()}
 }else await section.screenshot({path:path.join(out,key+'-live.png'),animations:'disabled'});
}
async function inspect(page,route,profile,engine){
 const section=page.locator('#values');
 const data=await section.evaluate((el,route)=>{
  const box=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};
  const h=el.querySelector('h2'),hStyle=getComputedStyle(h),cards=el.querySelectorAll('.value-card,.ccab-value-list li');
  return {heading:h.textContent.trim(),headStyle:{family:hStyle.fontFamily,weight:hStyle.fontWeight,variation:hStyle.fontVariationSettings,transform:hStyle.textTransform,letter:hStyle.letterSpacing,line:hStyle.lineHeight,size:hStyle.fontSize},
   titles:[...el.querySelectorAll('.value-card h3,.ccab-value-list h3')].map(e=>e.textContent.trim()),
   copy:[...el.querySelectorAll('.value-card p,.ccab-value-list p')].map(e=>e.textContent.trim()),
   homeLotties:el.querySelectorAll('[data-value-motion]').length,
   monoPlayers:el.querySelectorAll('[data-c05-icon]').length,
   rings:el.querySelectorAll('.ccab-ring').length,
   cards:cards.length,
   columns:getComputedStyle(route==='home'?el.querySelector('.values-grid'):el.querySelector('.ccab-value-list')).gridTemplateColumns.split(' ').length,
   overflow:document.documentElement.scrollWidth>innerWidth+1,
   art:[...el.querySelectorAll('[data-about-art^="value-"]')].map(node=>({id:node.dataset.aboutArt,box:box(node),radius:getComputedStyle(node).borderRadius,clip:getComputedStyle(node).clipPath})),
   shapeBoxes:[...el.querySelectorAll('.ccab-shape')].map(node=>({width:node.offsetWidth,rect:box(node),css:getComputedStyle(node).width})),
   scrollX:window.scrollX
  };
 },route);
 assert.equal(data.cards,4,engine+' '+profile+' '+route);
 assert.deepEqual(data.titles,titles,engine+' '+profile+' '+route);
 assert.deepEqual(data.copy,route==='home'?homeCopy:aboutCopy,engine+' '+profile+' '+route+' exact copy');
 assert.equal(data.overflow,false,engine+' '+profile+' '+route+' horizontal overflow');
 assert.equal(data.columns,profile==='desktop'?4:profile==='tablet'?2:1,engine+' '+profile+' '+route+' columns');
 assert.equal(data.homeLotties,route==='home'?4:0,engine+' '+profile+' '+route);
 assert.equal(data.monoPlayers,route==='about'?4:0,engine+' '+profile+' '+route);
 assert.equal(data.rings,route==='home'?2:0,engine+' '+profile+' '+route+' text rings');
 // Source checks are insufficient: native screenshots previously showed four
 // 2px boxes despite four completed animation cycles. Fail before accepting.
 if(route==='home'){
  const small=data.art.filter(x=>x.box.width<170||x.box.height<170);
  assert.deepEqual(small,[],engine+' '+profile+' homepage ARTWORK MUST BE VISIBLE, not 2px actors: '+JSON.stringify(data.art));
  const w=data.art.map(x=>Math.round(x.box.width));
  assert.ok(w[0]<w[1]&&w[2]<w[3],engine+' '+profile+' 380:420 circle-to-arch proportions');
 }

 if(route==='home'){
  assert.match(data.headStyle.family,/Fraunces/i);
  assert.equal(data.headStyle.weight,'450');
  assert.match(data.headStyle.variation,/opsz[" ]+144/);
  assert.equal(data.headStyle.transform,'uppercase');
  const fontSize=parseFloat(data.headStyle.size),letter=parseFloat(data.headStyle.letter),line=parseFloat(data.headStyle.line);
  assert.ok(Math.abs(letter/fontSize+.02)<.012,'exact editorial letter spacing');
  assert.ok(Math.abs(line/fontSize-1.04)<.035,'exact editorial line height');
  assert.ok(profile==='desktop'?data.art[0].box.width/page.viewportSize().width<.26:data.art[0].box.width<=page.viewportSize().width-2,engine+' homepage within column');
  assert.ok(Math.abs(data.art[0].box.width-data.art[0].box.height)<1.3,'icon1 square');
  assert.ok(data.art[1].clip.startsWith('polygon('),'pointed arch clip retained');
  assert.ok(data.art[3].clip.startsWith('polygon('),'inverted arch clip retained');
  const ring=await page.locator('#values .ccab-ring').first().evaluate(el=>getComputedStyle(el).animationName);
  assert.equal(ring,'ccab-spin','original typography ring rotates');
 }
 return data;
}
async function exercise(page,route,engine,profile){
 const selector=route==='home'?q:c,attribute=route==='home'?'valueCycles':'c05Cycles',state=route==='home'?'valueMotion':'c05State',results=[];
 for(let i=0;i<4;i++){
  const id=format(i),loc=page.locator(selector(id));
  await loc.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
  const expected=profile==='desktop'&&(route==='about'?i===2:i===3)?3:2;
  await page.waitForFunction(({selector,field,n})=>Number(document.querySelector(selector)?.dataset[field]||0)>=n,
   {selector:selector(id),field:attribute,n:expected},{timeout:95000});
  let found=await loc.evaluate((el,route)=>{
   const host=el.querySelector(route==='home'?'.ccab-value-lottie':'.c05-value-player');
   const still=el.querySelector(route==='home'?'.ccab-value-final':'.c05-value-poster');
   return {cycles:Number(el.dataset[route==='home'?'valueCycles':'c05Cycles']),state:el.dataset[route==='home'?'valueMotion':'c05State'],
    native:!!host?.querySelector('svg'),fallback:!!still,failed:el.dataset.c05Error||null};
  },route);
  assert.ok(found.cycles>=expected,engine+' '+profile+' '+route+' '+id+' native autoplay and replay');
  assert.ok(found.native,engine+' '+profile+' '+route+' '+id+' actual SVG renderer');
  assert.ok(found.fallback,engine+' '+profile+' '+route+' '+id+' fallback');
  assert.equal(found.failed,null,engine+' '+profile+' '+route+' '+id+' player error');
  results.push({id,...found});
 }
 // The last actor must freeze at its exact current frame when scrolled offscreen.
 const last=page.locator(selector('04'));
 await last.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await waitFor(page,selector('04'),state,'paused',30000);
 let held=await last.evaluate((el,route)=>({cycles:Number(el.dataset[route==='home'?'valueCycles':'c05Cycles']),state:el.dataset[route==='home'?'valueMotion':'c05State']}),route);
 await page.waitForTimeout(350);
 let heldAgain=await last.evaluate((el,route)=>({cycles:Number(el.dataset[route==='home'?'valueCycles':'c05Cycles']),state:el.dataset[route==='home'?'valueMotion':'c05State']}),route);
 assert.deepEqual(heldAgain,held,engine+' '+profile+' '+route+' offscreen pause');
 return results;
}
for(const spec of (live?specs.filter(x=>x.name==='desktop'):specs)){
 const browser=await (spec.engine==='chromium'?chromium:webkit).launch({headless:true});
 const context=await browser.newContext({viewport:spec.viewport,deviceScaleFactor:spec.dpr,hasTouch:spec.name!=='desktop'});
 try{
  for(const route of ['home','about']){
   const page=await context.newPage(),errors=[],failures=[];
   page.on('pageerror',e=>errors.push(String(e)));
   page.on('response',response=>{if(response.status()>=400&&/\/assets\/(?:c05|about\/section4)\//.test(response.url()))failures.push(response.url()+':'+response.status())});
   try{
    await gotoSection(page,origin,route);
    const inspection=await inspect(page,route,spec.name,spec.engine);
    const key=spec.engine+'-'+spec.name+'-'+route;
    // Save BEFORE and AFTER real page screenshots for owner side-by-side QA.
    if(!live||spec.name==='desktop')await screenshotPair(context,page,route,key);
    const playback=await exercise(page,route,spec.engine,spec.name);
    assert.deepEqual(errors,[],key+' script errors');
    assert.deepEqual(failures,[],key+' asset HTTP failures');
    report.push({key,inspection,playback,pass:true});
    console.log('VALUE_SWAP '+key+' PASS '+JSON.stringify({columns:inspection.columns,rings:inspection.rings,playback:playback.map(x=>x.cycles)}));
   }finally{await page.close()}
  }
 }finally{await context.close();await browser.close()}
}
// Both destinations remain meaningful without motion, and no JSON is fetched.
if(!live){
 for(const [engine,launcher] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await launcher.launch({headless:true});
  try{
   const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
   for(const route of ['home','about']){
    const page=await context.newPage(),json=[];
    page.on('request',r=>{if(/\/assets\/(?:c05|about\/section4)\/.*\.json/.test(r.url()))json.push(r.url())});
    try{
     await gotoSection(page,origin,route);
     for(let i=0;i<4;i++){
      const loc=page.locator(route==='home'?q(format(i)):c(format(i)));
      await loc.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
      const ready=await loc.evaluate(el=>{
       const img=el.querySelector('.ccab-value-final,.c05-value-poster');
       return img?img.complete&&img.naturalWidth>0:false;
      });
      if(!ready)await page.waitForFunction(sel=>{const im=document.querySelector(sel+' img');return im?.complete&&im?.naturalWidth>0},route==='home'?q(format(i)):c(format(i)),{timeout:20000});
      await page.waitForFunction(({selector,attr})=>document.querySelector(selector)?.getAttribute(attr)==='reduced',
       {selector:route==='home'?q(format(i)):c(format(i)),attr:route==='home'?'data-value-motion':'data-c05-state'},{timeout:10000});
     }
     assert.deepEqual(json,[],route+' reduce avoids JSON downloads');
     await page.locator('#values').screenshot({path:path.join(out,engine+'-reduced-'+route+'.png'),animations:'disabled'});
     report.push({key:engine+'-reduced-'+route,downloads:json.length,pass:true});
    }finally{await page.close()}
   }
   await context.close();
  }finally{await browser.close()}
 }
}
await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));
console.log('VALUES SWAP QA COMPLETE',report.length,'cases');
