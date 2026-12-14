/* CHAPCHITRA editorial typography V1 — source-pinned browser contract.
   No site mutation/deployment; compare current Render optimization baseline with
   this isolated candidate, then check live Render on staging push. */
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {chromium,webkit} from 'playwright';
import sharp from 'sharp';

const root=(process.env.CC_TYPO_QA_ROOT||process.env.CC_QA_ROOT||'http://127.0.0.1:4483').replace(/\/$/,'');
const beforeRoot=(process.env.CC_TYPO_BEFORE_ROOT||'').replace(/\/$/,'');
const out=path.resolve(process.env.CC_TYPO_QA_OUT||'perf-results/shared-stage-typography');
const originalSHA='59fae36e9fe5982d3bb6b8d76572d90803a712d5';
const article='/journal/fashion-trends-bangladesh-2026/';
const routes=[
 {key:'home',url:'/',headings:[
  {id:'categories',s:'#categories .section-title h2',case:'none',text:'Category'},
  {id:'collection',s:'#collection .section-title h2',case:'none',text:'Our Collection'},
  {id:'featured',s:'#featured .section-title h2',case:'uppercase',text:'Featured Prints'},
  {id:'story',s:'#story .story-top h2',case:'none'}
 ]},
 {key:'shop',url:'/shop/',headings:[
  {id:'banner',s:'.shop-banner-copy h1',case:'uppercase'},
  {id:'results',s:'.shop-result-heading h2',case:'none'}
 ]},
 {key:'journal',url:'/journal/',headings:[
  {id:'masthead',s:'.je-masthead h1',case:'none'},
  {id:'featured',s:'.je-feature h2',case:'none'},
  {id:'story',s:'.je-story h3',case:'none'},
  {id:'more',s:'.je-rule-heading h2',case:'none'}
 ]},
 {key:'article',url:article,headings:[
  {id:'title',s:'.je-article-opening h1',case:'none'},
  {id:'section',s:'.je-v1-section h2',case:'none'}
 ]}
];
const profiles=[
 {name:'desktop-light',engine:'chromium',width:1440,height:900,theme:'light',shots:true},
 {name:'desktop-dark',engine:'chromium',width:1440,height:900,theme:'dark'},
 {name:'tablet-light',engine:'webkit',width:834,height:1112,theme:'light'},
 {name:'tablet-dark',engine:'webkit',width:834,height:1112,theme:'dark'},
 {name:'mobile-light',engine:'chromium',width:390,height:844,theme:'light'},
 {name:'mobile-dark',engine:'webkit',width:390,height:844,theme:'dark',shots:true},
 {name:'narrow-mobile-webkit',engine:'webkit',width:320,height:844,theme:'light'}
];
const report={candidate:root,baseline:beforeRoot||null,baselineSHA:originalSHA,profiles:[],errors:[],comparisons:[]};
const guard=(ok,message,meta={})=>{if(!ok)throw Error(message+' '+JSON.stringify(meta))};
async function createPage(browser,profile,base,route){
 const context=await browser.newContext({viewport:{width:profile.width,height:profile.height},
  reducedMotion:'reduce',colorScheme:profile.theme,deviceScaleFactor:1});
 await context.addInitScript(theme=>localStorage.setItem('chapchitra-color-theme-v1',theme),profile.theme);
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 const res=await page.goto(base+route.url,{waitUntil:'domcontentloaded',timeout:60000});
 guard(res?.status()===200,'Page status not 200',{base,url:route.url,status:res?.status()});
 await page.locator(route.headings[0].s).first().waitFor({state:'attached',timeout:30000});
 await page.evaluate(async()=>{await document.fonts.ready});
 // The Journal uses an intentional clipped entrance reveal. Compare only its
 // settled editorial text, never an intermediate frame of that animation.
 if(route.key==='journal'||route.key==='article'){
  await page.waitForFunction(()=>document.querySelector('.je-paper')?.dataset.jeEntrance==='complete',
   null,{timeout:30000});
 }
 return {page,context,errors};
}
async function inspect(page,selector){
 return await page.locator(selector).first().evaluate(el=>{
  const c=getComputedStyle(el),r=el.getBoundingClientRect(),root=document.documentElement;
  const range=document.createRange();
  range.selectNodeContents(el);
  const ink=range.getBoundingClientRect();
  const edge=2;
  let inkOutsideClipX=false;
  for(let parent=el.parentElement;parent&&parent!==document.body;parent=parent.parentElement){
   const style=getComputedStyle(parent);
   if(['hidden','clip','scroll','auto'].includes(style.overflowX)){
    const bounds=parent.getBoundingClientRect();
    if(ink.left<bounds.left-edge||ink.right>bounds.right+edge)inkOutsideClipX=true;
   }
  }
  const inkOutsideViewportX=ink.left < -edge||ink.right > root.clientWidth+edge;
  return {text:el.textContent.trim().replace(/\s+/g,' ').slice(0,120),
   fontFamily:c.fontFamily,weight:c.fontWeight,variation:c.fontVariationSettings,
   optical:c.fontOpticalSizing,fontSize:c.fontSize,letterSpacing:c.letterSpacing,
   lineHeight:c.lineHeight,textTransform:c.textTransform,fontStyle:c.fontStyle,
   width:r.width,height:r.height,
   inkLeft:ink.left,inkRight:ink.right,inkOutsideClipX,inkOutsideViewportX,
   // Fraunces optical glyphs can paint beyond their line box without being
   // cropped. scrollHeight > clientHeight is NOT clipping when overflow is
   // visible. Fail only for actual overflow clipping; continue to assert that
   // the document has no horizontal overflow and headings remain measurable.
   clippedX:(c.overflowX==='hidden'||c.overflowX==='clip')&&el.scrollWidth>el.clientWidth+2,
   clippedY:(c.overflowY==='hidden'||c.overflowY==='clip')&&el.scrollHeight>el.clientHeight+3,
   inkOverhangY:el.scrollHeight-el.clientHeight,overflowX:c.overflowX,overflowY:c.overflowY,
   pageOverflow:root.scrollWidth-root.clientWidth,
   fontLoaded:document.fonts.check('450 40px Fraunces'),
   theme:document.documentElement.dataset.theme||'light'};
 });
}
const near=(x,y,tol)=>Math.abs(x-y)<=tol;
function checkHeading(s,spec,profile,route){
 guard(s.fontFamily.includes('Fraunces'),'Wrong editorial family',{profile:profile.name,route,selector:spec.s,value:s.fontFamily});
 guard(s.fontLoaded,'Original self-hosted Fraunces did not load',{profile:profile.name,route,selector:spec.s});
 guard(near(parseFloat(s.weight),450,.8),'Wrong editorial weight',{profile:profile.name,route,selector:spec.s,value:s.weight});
 guard(/["']opsz["']\s*144/.test(s.variation),'Wrong original opsz',{profile:profile.name,route,selector:spec.s,value:s.variation});
 guard(s.optical==='none','Optical size must be source-pinned',{profile:profile.name,route,selector:spec.s,value:s.optical});
 const size=parseFloat(s.fontSize),tracking=parseFloat(s.letterSpacing);
 const relative=s.letterSpacing.endsWith('em')?tracking:tracking/size;
 guard(near(relative,-.02,.003),'Wrong tracking',{profile:profile.name,route,selector:spec.s,value:s.letterSpacing,size});
 guard(near(parseFloat(s.lineHeight)/size,1.04,.025),'Wrong editorial leading',{profile:profile.name,route,selector:spec.s,value:s.lineHeight,size});
 guard(s.textTransform===spec.case,'Wrong casing',{profile:profile.name,route,selector:spec.s,value:s.textTransform,expected:spec.case});
 if(spec.text)guard(s.text===spec.text,'Wrong exact homepage heading copy',{profile:profile.name,route,selector:spec.s,value:s.text,expected:spec.text});
 guard(s.fontStyle==='normal','Italic source used on non-italic editorial title',{profile:profile.name,route,selector:spec.s,value:s.fontStyle});
 guard(s.width>0&&s.height>0&&!s.clippedX&&!s.clippedY,'Title missing or clipped',{profile:profile.name,route,selector:spec.s,measurement:s});
 if(route==='journal'||route==='article'){
  guard(!s.inkOutsideClipX&&!s.inkOutsideViewportX,'Settled Journal glyph ink exceeds a clipped ancestor or viewport',
   {profile:profile.name,route,selector:spec.s,inkLeft:s.inkLeft,inkRight:s.inkRight});
 }
 guard(s.pageOverflow<=3,'Horizontal page overflow',{profile:profile.name,route,selector:spec.s,overflow:s.pageOverflow});
 guard(s.theme===profile.theme,'Incorrect theme',{profile:profile.name,route,selector:spec.s,value:s.theme});
}
async function compareEvidence(browser,profile,route,candidatePage){
 if(!beforeRoot||!profile.shots)return;
 const baseline=await createPage(browser,profile,beforeRoot,route);
 try{
  for(const spec of route.headings){
   const dir=path.join(out,profile.name);
   await mkdir(dir,{recursive:true});
   const before=await baseline.page.locator(spec.s).first().screenshot({animations:'disabled',timeout:30000});
   const after=await candidatePage.locator(spec.s).first().screenshot({animations:'disabled',timeout:30000});
   const p=profile.name+'-'+route.key+'-'+spec.id;
   await writeFile(path.join(dir,p+'-before.png'),before);
   await writeFile(path.join(dir,p+'-after.png'),after);
   const a=await sharp(before).metadata(),b=await sharp(after).metadata(),gap=14,labels=36;
   const width=a.width+b.width+gap, height=Math.max(a.height,b.height)+labels;
   const label=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+labels+'"><rect width="100%" height="100%" fill="#F6F7F5"/><text x="10" y="24" fill="#172419" font-family="sans-serif" font-size="15">BEFORE · Typography PR #210</text><text x="'+(a.width+gap+10)+'" y="24" fill="#172419" font-family="sans-serif" font-size="15">AFTER · Editorial refinement</text></svg>');
   await sharp({create:{width,height,channels:4,background:'#F6F7F5'}})
    .composite([{input:label,top:0,left:0},{input:before,top:labels,left:0},{input:after,top:labels,left:a.width+gap}])
    .png().toFile(path.join(dir,p+'-comparison.png'));
   report.comparisons.push(profile.name+'/'+p+'-comparison.png');
  }
 }finally{await baseline.context.close()}
 guard(baseline.errors.length===0,'Before baseline browser errors',{profile:profile.name,route:route.key,errors:baseline.errors});
}
async function run(){
 await mkdir(out,{recursive:true});
 if(beforeRoot){
  const res=await fetch(beforeRoot+'/releases/'+originalSHA+'/release.json',{signal:AbortSignal.timeout(20000),cache:'no-store'});
  guard(res.ok,'Original optimization baseline release marker unavailable',{status:res.status});
  guard((await res.json()).sourceSHA===originalSHA,'Baseline does not match exact optimization merge');
 }
 for(const profile of profiles){
  const engine=profile.engine==='webkit'?webkit:chromium;
  const browser=await engine.launch({headless:true});
  const record={profile:profile.name,engine:profile.engine,theme:profile.theme,headings:[],protected:[]};
  try{
   for(const route of routes){
    const {page,context,errors}=await createPage(browser,profile,root,route);
    try{
     for(const spec of route.headings){
      const s=await inspect(page,spec.s);
      checkHeading(s,spec,profile,route.key);
      record.headings.push({route:route.key,id:spec.id,...s});
     }
     if(route.key==='home'){
      // Match the approved Values display *computed* size at every viewport.
      const target=await inspect(page,'#values .section-title h2');
      const gallery=record.headings.find(h=>h.route==='home'&&h.id==='featured');
      guard(Math.abs(parseFloat(gallery.fontSize)-parseFloat(target.fontSize))<.02,
       'Featured Prints font-size differs from More Than a T-Shirt',
       {profile:profile.name,featured:gallery.fontSize,values:target.fontSize});
      for(const selector of ['.hero-cover h1','.hero-slide-copy h2','#values .section-title h2','.editorial-banner h2']){
       const s=await inspect(page,selector);
       guard(parseFloat(s.weight)!==450||selector==='#values .section-title h2',
        'Protected hero or italic artistic heading was changed',{profile:profile.name,selector,weight:s.weight});
       record.protected.push({selector,weight:s.weight,fontFamily:s.fontFamily,fontStyle:s.fontStyle});
      }
     }
     if(route.key==='article'){
      const functional=await inspect(page,'.je-v1-prose p');
      guard(functional.fontFamily.includes('DM Sans'),'Journal body must remain DM Sans',{profile:profile.name});
     }
     await compareEvidence(browser,profile,route,page);
     guard(!errors.length,'Browser page errors',{profile:profile.name,route:route.key,errors});
    }finally{await context.close()}
   }
   record.status='PASS';
   console.log('TYPOGRAPHY_BROWSER_PROFILE_PASS',profile.name,record.headings.length);
  }finally{await browser.close();report.profiles.push(record)}
 }
 report.status='PASS';
 await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
 console.log('CHAPCHITRA_EDITORIAL_TYPOGRAPHY_QA_PASS',report.profiles.length,report.comparisons.length,root);
}
run().catch(async error=>{report.status='FAIL';report.errors.push(String(error.stack||error));await mkdir(out,{recursive:true});await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.error('CHAPCHITRA_EDITORIAL_TYPOGRAPHY_QA_FAIL',error);process.exitCode=1});
