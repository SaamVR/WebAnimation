// Exact Section 5 desktop/tablet/mobile geometry and actual Artist's Edit navigation.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
const root=process.env.CC_QA_ROOT||'http://127.0.0.1:4272';
const out=process.env.CC_QA_OUT||'perf-results/shared-stage-section5';
const baseline=process.env.CC_QA_BASELINE;
const expectedBaseline='cc3acb6bc411965a67926f00541b28aa761b348d';
await mkdir(out,{recursive:true});
const report=[];
const profiles=[
 {name:'desktop',viewport:{width:1440,height:1000},deviceScaleFactor:1.25,hasTouch:false},
 {name:'desktop-1x',viewport:{width:1440,height:1000},deviceScaleFactor:1,hasTouch:false},
 {name:'tablet',viewport:{width:834,height:1112},deviceScaleFactor:1,hasTouch:true},
 {name:'mobile',viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true}
];
const selector='.cc-about .ccab-edit';
async function read(page){
 return page.locator(selector).evaluate(section=>{
  const box=x=>{const r=x.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
  const art6=section.querySelector('[data-about-art="art-06"]'),art7=section.querySelector('[data-about-art="art-07"]'),caption=section.querySelector('.ccab-worktable-caption'),go=section.querySelector('.ccab-go');
  return {section:box(section),bowl:box(art6),circle:box(art7),caption:caption?box(caption):null,button:box(go),bowlColor:getComputedStyle(art6).backgroundColor,circleColor:getComputedStyle(art7).backgroundColor,columns:getComputedStyle(section).gridTemplateColumns.split(' ').length,dpr:devicePixelRatio,ring:getComputedStyle(go.querySelector('.ccab-ring')).animationName,overflow:document.documentElement.scrollWidth>innerWidth+1,bowlRadius:getComputedStyle(art6).borderBottomLeftRadius,circleRadius:getComputedStyle(art7).borderTopLeftRadius,href:go.getAttribute('href'),images:art6.querySelectorAll('img').length+art7.querySelectorAll('img').length};
 });
}
async function open(page,origin){await page.goto(origin+'/about/',{waitUntil:'domcontentloaded'});await page.locator(selector).waitFor({state:'attached'});for(const target of ['.ccab-edit-title','[data-about-art="art-06"]','.ccab-portal']){await page.locator(selector+' '+target).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.waitForTimeout(150)}await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(950)}
try{
 for(const [engine,launcher] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await launcher.launch();
  try{
   for(const profile of profiles){
    const context=await browser.newContext({viewport:profile.viewport,deviceScaleFactor:profile.deviceScaleFactor,hasTouch:profile.hasTouch,colorScheme:'light'}),page=await context.newPage();
    try{
     await open(page,root);
     const a=await read(page),key=engine+'-'+profile.name;
     assert.equal(a.bowlColor,'rgb(23, 36, 25)',key);assert.equal(a.circleColor,'rgb(138, 80, 59)',key);
     assert.ok(Math.abs(a.bowl.w/a.bowl.h-79/40)<.015,key+' bowl ratio');
     assert.ok(Math.abs(a.circle.w-a.circle.h)<1.5,key+' perfect circle');
     assert.ok(a.caption.y>=a.bowl.bottom-1,key+' caption does not overlap');
     assert.ok(a.caption.right<=a.section.right+1&&a.caption.x>=a.section.x-1,key+' caption inside section');
     assert.ok(a.button.right<=a.section.right+1&&a.button.x>=a.circle.x,key+' button in upper right');
     assert.ok(a.button.y<=a.circle.y+2,key+' button anchored at top');
     assert.equal(a.href,'/artists-edit/',key);assert.equal(a.ring,'ccab-spin',key);assert.equal(a.images,0,key);assert.equal(a.overflow,false,key);
     assert.equal(a.columns,profile.name.startsWith('desktop')?2:1,key);
     if(profile.name.startsWith('desktop')){
      assert.ok(Math.abs(a.bowl.w-632)<2&&Math.abs(a.bowl.h-320)<2,key+' desktop bowl CSS dimensions');
      assert.ok(Math.abs(a.circle.w-560)<2,key+' desktop circle CSS dimensions');
     }
     const after=await page.locator(selector).screenshot({path:path.join(out,key+'-after.png'),animations:'disabled'});
     if(baseline&&profile.name==='desktop'){
      const res=await context.request.get(baseline+'/releases/'+expectedBaseline+'/release.json');assert.equal(res.status(),200,'baseline release');
      assert.equal((await res.json()).sourceSHA,expectedBaseline);
      const old=await context.newPage();await open(old,baseline);
      assert.equal(await old.locator('.ccab-worktable-caption').count(),0,'baseline not yet replaced');
      const before=await old.locator(selector).screenshot({path:path.join(out,key+'-before.png'),animations:'disabled'});
      const compare=await context.newPage();await compare.setViewportSize({width:1440,height:900});
      await compare.setContent('<body style="margin:0;background:#f6f7f5;color:#232323;font:18px sans-serif"><div style="display:flex;gap:16px;padding:16px"><div style="flex:1;min-width:0">Before — PR #196<img style="display:block;width:100%;margin-top:10px" src="data:image/png;base64,'+before.toString('base64')+'"></div><div style="flex:1;min-width:0">After — Section 5 candidate<img style="display:block;width:100%;margin-top:10px" src="data:image/png;base64,'+after.toString('base64')+'"></div></div></body>');
      await compare.locator('img').last().evaluate(img=>img.decode());await compare.screenshot({path:path.join(out,key+'-comparison.png'),fullPage:true});await compare.close();await old.close();
     }
     if(profile.name==='desktop'||profile.name==='mobile'){await page.locator(selector+' .ccab-go').click();await page.waitForURL(/\/artists-edit\/(?:[?#]|$)/,{timeout:20000})}
     report.push({key,...a,pass:true});console.log(key+' PASS '+JSON.stringify({bowl:a.bowl,circle:a.circle,caption:a.caption,columns:a.columns,dpr:a.dpr}));
    }finally{await context.close()}
   }
  }finally{await browser.close()}
 }
}finally{await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2))}
