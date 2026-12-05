import fs from 'node:fs';
import path from 'node:path';
const root='F:\\CHAPCHITRA-Local', exe='F:\\CHAPCHITRA-tooling-20261128\\node-v22.23.2-win-x64\\node.exe';
const tool=path.join(root,'tools','recovery.mjs');
const prefix='@echo off\r\nsetlocal\r\ncd /d F:\\CHAPCHITRA-Local\r\nset "TEMP=F:\\CHAPCHITRA-Local\\tmp"\r\nset "TMP=%TEMP%"\r\n';
const backup=path.join(root,'tools','original-start-20261205.cmd');
if(!fs.existsSync(backup))fs.copyFileSync(path.join(root,'start.cmd'),backup);
for(const [file,action,tail] of [['start.cmd','ensure','if errorlevel 1 (echo Localhost not healthy. See logs\\recovery.log & pause & exit /b 1)\r\nstart "" "http://localhost:4173/"\r\n'],['restart.cmd','restart','if errorlevel 1 (echo Recovery failed. See logs\\recovery.log & pause & exit /b 1)\r\nstart "" "http://localhost:4173/"\r\n'],['health.cmd','status','if errorlevel 1 (echo Localhost not healthy. See logs\\recovery.log & pause & exit /b 1)\r\npause\r\n']])fs.writeFileSync(path.join(root,file),prefix+'"'+exe+'" "'+tool+'" '+action+'\r\n'+tail);
const manager=path.join(root,'tools','manager.mjs'), original=manager+'.pre-recovery-20261205';
if(!fs.existsSync(original))fs.copyFileSync(manager,original);
let s=fs.readFileSync(manager,'utf8');
const needle="const [action,sha,portArg]=process.argv.slice(2);";
if(!s.includes(needle))throw Error('manager structure changed');
if(!s.includes("recovery.mjs'),'ensure'")){
 s=s.replace(needle,needle+"\nif(action==='status'){execFileSync(exe,[path.join(tools,'recovery.mjs'),'status'],{stdio:'inherit'});process.exit(0)}\nif(action==='start'&&(!portArg||portArg==='4173')){const wanted=sha==='active'?JSON.parse(await readFile(active,'utf8')).sha:sha;const current=JSON.parse(await readFile(active,'utf8')).sha;if(wanted!==current)throw Error('Activate requested SHA before starting port 4173');execFileSync(exe,[path.join(tools,'recovery.mjs'),'ensure'],{stdio:'inherit'});process.exit(0)}");
 s=s.replace("fetch('http://127.0.0.1:'+port+'/_cc_local_health')","fetch('http://127.0.0.1:'+port+'/_cc_local_health',{signal:AbortSignal.timeout(2500)})").replace("fetch('http://127.0.0.1:4173/_cc_local_health')","fetch('http://127.0.0.1:4173/_cc_local_health',{signal:AbortSignal.timeout(2500)})");
 fs.writeFileSync(manager,s);
}
console.log('Launchers and bounded legacy manager installed; originals preserved');
