import {cp,mkdir,readFile,writeFile,rename,stat,realpath} from 'node:fs/promises';
import {createHash,randomBytes} from 'node:crypto';
import {spawn,execFileSync} from 'node:child_process';
import {openSync,closeSync} from 'node:fs';
import path from 'node:path';
import {verifiedSnapshot,within} from './server.mjs';
const root='F:\\CHAPCHITRA-Local';
const app='F:\\CHAPCHITRA-FinalLocal-20261128\\projects\\chapchitra';
const snapshots=path.join(root,'snapshots'),state=path.join(root,'state'),active=path.join(state,'active.json');
const exe='F:\\CHAPCHITRA-tooling-20261128\\node-v22.23.2-win-x64\\node.exe';
const tools=path.join(root,'tools');
const [action,sha,portArg]=process.argv.slice(2);
if(action==='status'){execFileSync(exe,[path.join(tools,'recovery.mjs'),'status'],{stdio:'inherit'});process.exit(0)}
if(action==='start'&&(!portArg||portArg==='4173')){const wanted=sha==='active'?JSON.parse(await readFile(active,'utf8')).sha:sha;const current=JSON.parse(await readFile(active,'utf8')).sha;if(wanted!==current)throw Error('Activate requested SHA before starting port 4173');execFileSync(exe,[path.join(tools,'recovery.mjs'),'ensure'],{stdio:'inherit'});process.exit(0)}
const checkSha=s=>{if(!/^[a-f0-9]{40}$/.test(s||''))throw Error('Invalid SHA');return s};
const hash=async file=>createHash('sha256').update(await readFile(file)).digest('hex');
async function ensureF(p){const real=await realpath(p);if(!/^F:\\/i.test(real))throw Error('Non-F-drive path');return real}
for(const n of ['snapshots','state','qa','logs','incoming','tmp','cache','tools'])await mkdir(path.join(root,n),{recursive:true});
await ensureF(root);await ensureF(app);await ensureF(exe);
if(action==='stage'){
 checkSha(sha);
 const source=path.join(app,'dist');
 const rel=JSON.parse(await readFile(path.join(source,'releases',sha,'release.json'),'utf8'));
 if(rel.sourceSHA!==sha)throw Error('Build is not stamped with requested SHA');
 const destination=path.join(snapshots,sha);
 try{await stat(destination);throw Error('Snapshot exists: never overwrite')}catch(e){if(e.code!=='ENOENT')throw e}
 const tmp=path.join(snapshots,'.stage-'+randomBytes(8).toString('hex'));
 await cp(source,tmp,{recursive:true,errorOnExist:true,force:false,dereference:false});
 for(const f of ['index.html','about/index.html','app.mjs','about-content.mjs','about-content.css','assets/about/worker4-people.json','artists-edit/index.html','releases/'+sha+'/release.json']){
  if(await hash(path.join(source,f))!==await hash(path.join(tmp,f)))throw Error('Copy mismatch '+f);
 }
 await rename(tmp,destination);
 await verifiedSnapshot(snapshots,sha);
 console.log(JSON.stringify({staged:sha,destination}));
}else if(action==='activate'){
 checkSha(sha);await verifiedSnapshot(snapshots,sha);
 let previous=null;try{previous=JSON.parse(await readFile(active,'utf8')).sha}catch(e){if(e.code!=='ENOENT')throw e}
 const tmp=active+'.'+randomBytes(8).toString('hex');
 await writeFile(tmp,JSON.stringify({sha,previous,updated:new Date().toISOString()},null,2));
 await rename(tmp,active);console.log(JSON.stringify({active:sha,previous}));
}else if(action==='start'){
 const wanted=sha==='active'?JSON.parse(await readFile(active,'utf8')).sha:checkSha(sha);
 const port=Number(portArg||4173);if(![4173,4174].includes(port))throw Error('Only localhost ports 4173 and 4174 allowed');
 await verifiedSnapshot(snapshots,wanted);
 const log=openSync(path.join(root,'logs','server-'+port+'-'+Date.now()+'.log'),'a');
 const child=spawn(exe,[path.join(tools,'server.mjs'),snapshots,wanted,String(port)],{cwd:root,detached:true,windowsHide:true,stdio:['ignore',log,log],env:{...process.env,TEMP:path.join(root,'tmp'),TMP:path.join(root,'tmp')}});
 child.unref();closeSync(log);
 for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,100));try{const h=await(await fetch('http://127.0.0.1:'+port+'/_cc_local_health',{signal:AbortSignal.timeout(2500)})).json();if(h.pid===child.pid&&h.sha===wanted&&h.storage==='F-drive'){console.log(JSON.stringify({started:h.pid,sha:wanted,port}));process.exit(0)}}catch{}}
 throw Error('New owned server failed readiness; inspect F-drive logs');
}else if(action==='status'){
 const h=await(await fetch('http://127.0.0.1:4173/_cc_local_health',{signal:AbortSignal.timeout(2500)})).json();
 const expected=JSON.parse(await readFile(active,'utf8')).sha;
 if(h.service!=='chapchitra-local'||h.storage!=='F-drive'||h.sha!==expected)throw Error('Port 4173 is not the active F-drive review');
 console.log(JSON.stringify({service:h.service,sha:h.sha,pid:h.pid,storage:h.storage}));
}else throw Error('Usage: stage SHA | activate SHA | start SHA|active PORT | status');
