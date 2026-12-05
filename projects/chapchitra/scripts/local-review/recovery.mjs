import {spawn,spawnSync} from 'node:child_process';
import {get as httpGet} from 'node:http';
import {appendFileSync,existsSync,statSync,renameSync,rmSync,readFileSync,writeFileSync} from 'node:fs';
import {cp,mkdir,readFile,rename,realpath,stat} from 'node:fs/promises';
import {randomBytes,createHash} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startReview,verifiedSnapshot} from './server.mjs';
const root='F:\\CHAPCHITRA-Local', snapshots=path.join(root,'snapshots'), state=path.join(root,'state'), active=path.join(state,'active.json'), request=path.join(state,'recovery-request.json'), logPath=path.join(root,'logs','recovery.log'), task='CHAPCHITRA-Local-Review', self=fileURLToPath(import.meta.url);
const url='http://127.0.0.1:4173/_cc_local_health', shaRE=/^[a-f0-9]{40}$/;
const exe='F:\\CHAPCHITRA-tooling-20261128\\node-v22.23.2-win-x64\\node.exe';
const [action,arg,source]=process.argv.slice(2);
function log(message){try{if(existsSync(logPath)&&statSync(logPath).size>1024*1024){rmSync(logPath+'.1',{force:true});renameSync(logPath,logPath+'.1')}appendFileSync(logPath,new Date().toISOString()+' '+String(message).slice(0,4096)+'\n')}catch(e){console.error('log error',e.message)}}
function expected(){const sha=JSON.parse(readFileSync(active,'utf8')).sha;if(!shaRE.test(sha))throw Error('Invalid active SHA');return sha}
async function health(sha, pid, token){const h=await new Promise((resolve,reject)=>{const req=httpGet(url,{agent:false,headers:{Connection:'close','Cache-Control':'no-cache'}},res=>{let body='';res.setEncoding('utf8');res.on('data',c=>{body+=c;if(body.length>8192)req.destroy(Error('Health response too large'))});res.on('end',()=>{try{if(res.statusCode!==200)throw Error('HTTP '+res.statusCode);resolve(JSON.parse(body))}catch(e){reject(e)}});res.on('error',reject)});const timer=setTimeout(()=>req.destroy(Error('HTTP health deadline 8000ms')),8000);req.on('error',reject);req.on('close',()=>clearTimeout(timer))});if(h.service!=='chapchitra-local'||h.storage!=='F-drive'||h.sha!==sha||!Number.isSafeInteger(h.pid)||(pid&&h.pid!==pid)||(token&&h.token!==token))throw Error('Unexpected service/source/process');return h}
function taskCall(args){const r=spawnSync('schtasks.exe',args,{encoding:'utf8',windowsHide:true,timeout:15000});if(r.error||r.status!==0)throw Error(r.error?.message||r.stderr||r.stdout);return r.stdout}
function requestRestart(){const tmp=request+'.'+process.pid;writeFileSync(tmp,JSON.stringify({id:randomBytes(12).toString('hex'),at:Date.now()}));renameSync(tmp,request)}
async function waitHealth(old){for(let i=0;i<35;i++){try{const h=await health(expected());if(!old||h.pid!==old)return h}catch{}await delay(1000)}throw Error('Timed out waiting for owned HTTP health; see recovery.log')}
if(process.platform!=='win32'||path.resolve(self)!==path.join(root,'tools','recovery.mjs'))throw Error('Only installed F-drive recovery tool supported');
if(action==='serve'){const sha=arg,token=source;const s=await startReview({root:snapshots,sha,port:4173,evidenceRoot:path.join(root,'qa'),token});console.log('server ready '+process.pid+' '+sha);s.on('error',e=>{console.error(e);process.exitCode=1;s.close()});}
else if(action==='watch'){
 let child=null, sha=null,token=null,failures=0,attempts=[],lastRequest='',lastHealthy=false,healthySince=0,holdLogged=false;
 const stop=async reason=>{if(!child)return;const c=child;log('stop owned pid='+c.pid+' reason='+reason);if(c.exitCode===null&&c.signalCode===null){const done=new Promise(resolve=>c.once('exit',resolve));c.kill();await Promise.race([done,delay(5000)]);if(c.exitCode===null&&c.signalCode===null)throw Error('Owned child did not exit; refusing duplicate')}child=null;lastHealthy=false;healthySince=0;failures=0;};
 process.on('SIGINT',()=>{stop('SIGINT').finally(()=>process.exit(0))});process.on('SIGTERM',()=>{stop('SIGTERM').finally(()=>process.exit(0))});
 log('watch start pid='+process.pid);
 while(true){
  try{
   const wanted=expected();let manual=false;
   try{const q=JSON.parse(readFileSync(request,'utf8'));if(q.id!==lastRequest){lastRequest=q.id;if(Date.now()-q.at<120000){manual=true;attempts=[];holdLogged=false;log('manual restart requested')}}}catch{}
   if(child&&(manual||sha!==wanted)){attempts=[];await stop(manual?'manual restart':'active source changed')}
   if(child&&(!child.pid||child.exitCode!==null||child.signalCode!==null)){log('owned child exited pid='+child.pid);child=null;lastHealthy=false;healthySince=0;failures=0;}
   if(child){
    try{await health(sha,child.pid,token);failures=0;if(!lastHealthy){log('HTTP healthy pid='+child.pid+' sha='+sha);lastHealthy=true;healthySince=Date.now();}if(attempts.length&&Date.now()-healthySince>=60000){attempts=[];holdLogged=false;log('stable 60s; recovery retry budget reset')} }
    catch(e){healthySince=Date.now();failures++;log('health failure '+failures+'/3 pid='+child.pid+' '+e.message);if(failures>=3){await stop('three HTTP failures');await delay(3000)}}
   }
   if(!child){
    attempts=attempts.filter(t=>Date.now()-t<600000);
    if(attempts.length>=3){if(!holdLogged){log('circuit open: 3 starts in 10 min; hold until cooldown or manual restart');holdLogged=true;}await delay(5000);continue}
    await verifiedSnapshot(snapshots,wanted);
    // Never kill a port occupant that was not spawned by this supervisor.
    try{const r=await fetch(url,{signal:AbortSignal.timeout(2000)});log('port conflict: HTTP '+r.status+' from unowned process; no termination');await delay(10000);continue}catch{}
    attempts.push(Date.now());holdLogged=false;sha=wanted;token=randomBytes(24).toString('hex');
    child=spawn(exe,[self,'serve',sha,token],{cwd:root,windowsHide:true,stdio:['ignore','pipe','pipe'],env:{...process.env,TEMP:path.join(root,'tmp'),TMP:path.join(root,'tmp')}});
    child.stdout.on('data',b=>log('server stdout '+b.toString().trim()));child.stderr.on('data',b=>log('server stderr '+b.toString().trim()));
    child.on('error',e=>log('spawn error '+e.message));child.on('exit',(code,sig)=>log('server exit '+code+' '+sig));
    log('spawn owned pid='+child.pid+' sha='+sha+' attempt='+attempts.length);await delay(5000*attempts.length);
   }
  }catch(e){log('watch error '+e.message)}
  await delay(5000);
 }
}
else if(action==='status'){const h=await health(expected());console.log(JSON.stringify({service:h.service,sha:h.sha,pid:h.pid,storage:h.storage}));}
else if(action==='ensure'||action==='restart'){
 let old=null;try{old=await health(expected())}catch{}
 if(action==='ensure'&&old){console.log(JSON.stringify({sha:old.sha,pid:old.pid,healthy:true}));}
 else{if(action==='restart')requestRestart();try{taskCall(['/Run','/TN',task])}catch(e){log('task start response '+e.message)}const h=await waitHealth(action==='restart'?old?.pid:null);console.log(JSON.stringify({sha:h.sha,pid:h.pid,previousPid:old?.pid??null,healthy:true}));}
}
else if(action==='install'){
 const command=exe+' '+self+' watch';
 console.log(taskCall(['/Create','/TN',task,'/TR',command,'/SC','MINUTE','/MO','1','/IT','/F']));
 console.log(taskCall(['/Query','/TN',task,'/FO','LIST','/V']));
}
else if(action==='stage'){
 if(!shaRE.test(arg||''))throw Error('Invalid SHA');const src=await realpath(source);const incoming=await realpath(path.join(root,'incoming'));if(!src.startsWith(incoming+path.sep)||path.basename(src)!=='dist')throw Error('Isolated incoming dist required');
 const rel=JSON.parse(await readFile(path.join(src,'releases',arg,'release.json'),'utf8'));if(rel.sourceSHA!==arg)throw Error('Source marker mismatch');
 const dest=path.join(snapshots,arg);if(existsSync(dest)){await verifiedSnapshot(snapshots,arg);throw Error('Snapshot exists; never overwrite')}
 const temp=path.join(snapshots,'.stage-'+randomBytes(8).toString('hex'));await cp(src,temp,{recursive:true,errorOnExist:true,force:false,dereference:false});
 const hash=async f=>createHash('sha256').update(await readFile(f)).digest('hex');
 for(const f of ['index.html','about/index.html','app.mjs','about-content.mjs','about-content.css','assets/about/worker4-people.json','artists-edit/index.html','releases/'+arg+'/release.json'])if(await hash(path.join(src,f))!==await hash(path.join(temp,f)))throw Error('Copy mismatch '+f);
 await rename(temp,dest);await verifiedSnapshot(snapshots,arg);console.log('Staged '+arg);
}
else throw Error('install | watch | status | ensure | restart | stage SHA DIST');
