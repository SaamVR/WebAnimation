import fs from 'node:fs';
import path from 'node:path';
const root='F:\\CHAPCHITRA-Local', tools=path.join(root,'tools');
const file=path.join(tools,'recovery.mjs'), backup=file+'.v1-20261205';
if(!fs.existsSync(backup))fs.copyFileSync(file,backup);
let s=fs.readFileSync(file,'utf8');
function replace(old,next){if(!s.includes(old))throw Error('Missing patch anchor '+old.slice(0,100));s=s.replace(old,next)}
if(!s.includes('node:http')){
replace("import {spawn,spawnSync} from 'node:child_process';","import {spawn,spawnSync} from 'node:child_process';\nimport {get as httpGet} from 'node:http';");
replace("async function health(sha, pid, token){const r=await fetch(url,{signal:AbortSignal.timeout(2500),cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const h=await r.json();", "async function health(sha, pid, token){const h=await new Promise((resolve,reject)=>{const req=httpGet(url,{agent:false,headers:{Connection:'close','Cache-Control':'no-cache'}},res=>{let body='';res.setEncoding('utf8');res.on('data',c=>{body+=c;if(body.length>8192)req.destroy(Error('Health response too large'))});res.on('end',()=>{try{if(res.statusCode!==200)throw Error('HTTP '+res.statusCode);resolve(JSON.parse(body))}catch(e){reject(e)}});res.on('error',reject)});const timer=setTimeout(()=>req.destroy(Error('HTTP health deadline 8000ms')),8000);req.on('error',reject);req.on('close',()=>clearTimeout(timer))});");
replace("let child=null, sha=null,token=null,failures=0,attempts=[],lastRequest='',lastHealthy=false,holdLogged=false;","let child=null, sha=null,token=null,failures=0,attempts=[],lastRequest='',lastHealthy=false,healthySince=0,holdLogged=false;");
replace("child=null;lastHealthy=false;failures=0;};","child=null;lastHealthy=false;healthySince=0;failures=0;};");
replace("if(child&&(manual||sha!==wanted))await stop(manual?'manual restart':'active source changed');","if(child&&(manual||sha!==wanted)){attempts=[];await stop(manual?'manual restart':'active source changed')}");
replace("if(child&&(child.exitCode!==null||child.signalCode!==null))","if(child&&(!child.pid||child.exitCode!==null||child.signalCode!==null))");
replace("child=null;lastHealthy=false;failures=0;}\n   if(child)","child=null;lastHealthy=false;healthySince=0;failures=0;}\n   if(child)");
replace("failures=0;if(!lastHealthy){log('HTTP healthy pid='+child.pid+' sha='+sha);lastHealthy=true;}","failures=0;if(!lastHealthy){log('HTTP healthy pid='+child.pid+' sha='+sha);lastHealthy=true;healthySince=Date.now();}if(attempts.length&&Date.now()-healthySince>=60000){attempts=[];holdLogged=false;log('stable 60s; recovery retry budget reset')}");
replace("catch(e){failures++;log('health failure ","catch(e){healthySince=Date.now();failures++;log('health failure ");
replace("await delay(4000);","await delay(5000);");
replace("await delay(3000*attempts.length);","await delay(5000*attempts.length);");
fs.writeFileSync(file,s);
}
const cfg=path.join(tools,'configure-task.ps1');let p=fs.readFileSync(cfg,'utf8');
p=p.replace('New-ScheduledTaskTrigger -AtLogOn -User $t.Principal.UserId','New-ScheduledTaskTrigger -AtLogOn -User ([Security.Principal.WindowsIdentity]::GetCurrent().User.Value)').replace('-Action $action | Out-Null','-Action $action -ErrorAction Stop | Out-Null');
fs.writeFileSync(cfg,p);console.log('Patched fresh-connection HTTP health, 8-second deadline, stable-budget reset and qualified logon SID; preserved v1');
