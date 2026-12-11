// Focused Section 5 geometry + visual comparison. Uses an isolated Actions preview,
// never a developer's Windows localhost. Baseline is the previous live Render release.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
const origin=process.env.CC_QA_ROOT||'http://127.0.0.1:4272';
const baseline=process.env.CC_QA_BASELINE||'https://chapchitra-webanimation.onrender.com';
const out=process.env.CC_QA_OUT||'perf-results/shared-stage-section5';
await mkdir(out,{recursive:true});
const reports=[],route='.cc-about .ccab-edit',profiles=[
 {name:'desktop',viewport:{width:1440,height:1000},deviceScaleFactor:1.25,hasTouch:false},
 {name:'wide',viewport:{width:1600,height:1000},deviceScaleFactor:1,hasTouch:false},
 {name:'tablet',viewport:{width:834,height:1112},deviceScaleFactor:1,hasTouch:true},
 {name:'mobile',viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true}
];
const box=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
async function open(page,url){
 await page.goto(url+'/about/',{waitUntil:'domcontentloaded'});
 await page.locator(route+' [data-about-art="art-06"]').waitFor();
 await page.evaluate(()=>document.fonts.ready);
 // Wait for the actual About entrance reveal in each engine, including WebKit.
 // A rectangle measured while CSS scale(.82) animates is not its final design size.
 for(const target of ['[data-about-art="art-06"]','.ccab-portal']){
  const locator=page.locator(route+' '+target);
  await locator.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForFunction(sel=>{
   const el=document.querySelector(sel),root=document.querySelector('.cc-about');
   return !!el&&(!root.classList.contains('cc-about-js')||el.classList.contains('ccab-seen'));
  },route+' '+target,{timeout:20000});
  await page.waitForFunction(sel=>{
   const el=document.querySelector(sel);if(!el)return false;
   const value=getComputedStyle(el).scale;
   return value==='none'||Math.abs(parseFloat(value)-1)<.004;
  },route+' '+target,{timeout:20000});
 }
 await page.waitForTimeout(100);
}
async function layout(page){return page.locator(route).evaluate(el=>{
 const getBox=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
 const art6=el.querySelector('[data-about-art="art-06"]'),art7=el.querySelector('[data-about-art="art-07"]'),go=el.querySelector('.ccab-go'),top=el.querySelector('.ccab-edit-title'),wrap=el.querySelector('.ccab-bowl-wrap');
 return {section:getBox(el),art6:getBox(art6),art7:getBox(art7),button:getBox(go),title:getBox(top),wrap:getBox(wrap),
 color6:getComputedStyle(art6).backgroundColor,color7:getComputedStyle(art7).backgroundColor,shape6:getComputedStyle(art6).borderBottomLeftRadius,
 circle:getComputedStyle(art7).borderRadius,columns:getComputedStyle(el).gridTemplateColumns.split(' ').length,buttonHref:go.getAttribute('href'),
 heading:top.querySelector('h2').textContent.replace(/\\s+/g,' ').trim(),description:top.querySelector('p').textContent.trim(),
 label6:art6.dataset.label,label7:art7.dataset.label,
 ring:getComputedStyle(go.querySelector('.ccab-ring')).animationName,
 sectionBackground:getComputedStyle(el).backgroundColor,
 bodyOverflow:document.documentElement.scrollWidth>innerWidth+1,
 placeholderImages:art6.querySelectorAll('img').length+art7.querySelectorAll('img').length,
 caption:el.querySelectorAll('.ccab-worktable-caption').length
 };
})}
async function compareScreenshot(context,before,after,key){
 const compare=await context.newPage();
 await compare.setViewportSize({width:1400,height:950});
 await compare.setContent('<div style="display:flex;gap:14px;background:#f6f7f5;padding:14px;font:16px Arial"><div style="flex:1;min-width:0">BEFORE — deployed PR #202<img style="display:block;width:100%;margin-top:10px" src="data:image/png;base64,'+before.toString('base64')+'"></div><div style="flex:1;min-width:0">AFTER — corrected Section 5<img style="display:block;width:100%;margin-top:10px" src="data:image/png;base64,'+after.toString('base64')+'"></div></div>');
 await compare.locator('img').last().evaluate(x=>x.decode());
 await compare.screenshot({path:path.join(out,key+'-comparison.png'),fullPage:true});
 await compare.close();
}
for(const [engine,launcher] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await launcher.launch({headless:true});
 try{
  for(const profile of profiles){
   const key=engine+'-'+profile.name,context=await browser.newContext({viewport:profile.viewport,deviceScaleFactor:profile.deviceScaleFactor,hasTouch:profile.hasTouch}),page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   try{
    await open(page,origin);const now=await layout(page);console.log(key+' MEASURE '+JSON.stringify({bowl:now.art6,circle:now.art7,button:now.button,section:now.section}));
    assert.match(now.label6,/790 × 400/);assert.match(now.label7,/700 × 700/);
    assert.equal(now.placeholderImages,0,key);assert.equal(now.caption,0,key);
    assert.equal(now.buttonHref,'/artists-edit/',key);assert.equal(now.ring,'ccab-spin',key);
    assert.equal(now.bodyOverflow,false,key);
    assert.ok(Math.abs(now.art6.w/now.art6.h-790/400)<.012,key+' bowl shape');
    assert.ok(Math.abs(now.art7.w-now.art7.h)<1.25,key+' circle shape');
    assert.equal(now.columns,profile.name==='desktop'||profile.name==='wide'?2:1,key);
    assert.ok(now.button.x>=now.art7.x+now.art7.w*.48,key+' button upper right');
    assert.ok(now.button.y<now.art7.y+now.art7.h*.12,key+' button upper edge');
    assert.ok(now.art6.right<=now.section.right+1&&now.art6.x>=now.section.x-1,key+' bowl contained');
    assert.ok(now.art7.right<=now.section.right+1&&now.art7.x>=now.section.x-1,key+' circle contained');
    if(profile.name==='desktop'||profile.name==='wide'){
     assert.ok(Math.abs(now.art6.w-632)<1.5,key+' 790px design width at 1.25 calibration');
     assert.ok(Math.abs(now.art6.h-320)<1.5,key+' 400px design height');
     assert.ok(Math.abs(now.art7.w-560)<1.5,key+' 700px design circle');
    }
    const after=await page.locator(route).screenshot({path:path.join(out,key+'-after.png'),animations:'disabled'});
    if(profile.name==='desktop'){
     const old=await context.newPage();
     await open(old,baseline);
     const beforeLayout=await layout(old);
     assert.equal(now.heading,beforeLayout.heading,key+' heading retained');
     assert.equal(now.description,beforeLayout.description,key+' description retained');
     assert.equal(now.color6,beforeLayout.color6,key+' green retained');
     assert.equal(now.color7,beforeLayout.color7,key+' terracotta retained');
     assert.equal(now.sectionBackground,beforeLayout.sectionBackground,key+' section background retained');
     assert.ok(now.art6.w>beforeLayout.art6.w*1.05,key+' bowl enlarged');
     assert.ok(now.art7.w>beforeLayout.art7.w*1.17,key+' circle enlarged');
     assert.ok(now.art6.x<beforeLayout.art6.x-20,key+' bowl expands left');
     assert.ok(now.art7.x<beforeLayout.art7.x,key+' circle expands left');
     assert.ok(Math.abs((now.art6.y-now.section.y)-(beforeLayout.art6.y-beforeLayout.section.y))<2.5,key+' top edge stays fixed within Section 5');
     const before=await old.locator(route).screenshot({path:path.join(out,key+'-before.png'),animations:'disabled'});
     await compareScreenshot(context,before,after,key);
     await old.close();
    }
    if(profile.name==='desktop'||profile.name==='mobile'){
     await page.locator(route+' .ccab-go').click();
     await page.waitForURL(/\/artists-edit\/(?:[?#]|$)/,{timeout:20000});
    }
    assert.deepEqual(errors,[],key+' page errors');
    reports.push({key,...now,pass:true});console.log(key+' PASS '+JSON.stringify({bowl:now.art6,circle:now.art7,button:now.button,columns:now.columns}));
   }finally{await context.close()}
  }
 }finally{await browser.close()}
}
await writeFile(path.join(out,'report.json'),JSON.stringify(reports,null,2));
