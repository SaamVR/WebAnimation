import {readFileSync,writeFileSync,renameSync,appendFileSync,statSync,existsSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {get} from 'node:http';
import {spawnSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
const root='F:\\CHAPCHITRA-Local',state=join(root,'state'), log=join(root,'logs','launcher.log'),task='CHAPCHITRA-Local-Review';
function writeLog(message){try{if(existsSync(log)&&statSync(log).size>=512*1024){rmSync(log+'.1',{force:true});renameSync(log,log+'.1')}appendFileSync(log,new Date().toISOString()+' '+String(message).slice(0,1000)+'\n')}catch{}}
const expected=()=>{const s=JSON.parse(readFileSync(join(state,'active.json'),'utf8')).sha;if(!/^[a-f0-9]{40}$/.test(s))throw Error('Invalid active snapshot SHA');return s};
function http(path,max=65536){return new Promise((resolve,reject)=>{const r=get('http://localhost:4173'+path,{agent:false,headers:{Connection:'close','Cache-Control':'no-cache'}},res=>{let b='';res.setEncoding('utf8');res.on('data',d=>{b+=d;if(b.length>max)r.destroy(Error('Response too large'))});res.on('error',reject);res.on('end',()=>res.statusCode===200?resolve(b):reject(Error(path+' HTTP '+res.statusCode)))});const timer=setTimeout(()=>r.destroy(Error(path+' HTTP timeout')),3500);r.on('error',reject);r.on('close',()=>clearTimeout(timer))})}
async function verified(){const sha=expected();const h=JSON.parse(await http('/_cc_local_health',8192));if(h.service!=='chapchitra-local'||h.storage!=='F-drive'||h.sha!==sha||!Number.isSafeInteger(h.pid))throw Error('Wrong service or published source');const release=JSON.parse(await http('/releases/'+sha+'/release.json'));if(release.sourceSHA!==sha)throw Error('Release marker mismatch');const home=await http('/',262144);if(!/<html[\s>]/i.test(home)||!/chapchitra/i.test(home))throw Error('Homepage HTML missing');if(expected()!==sha)throw Error('Active snapshot changed during check');return {sha,pid:h.pid}}
function startTask(){const r=spawnSync('schtasks.exe',['/Run','/TN',task],{encoding:'utf8',windowsHide:true,timeout:10000});writeLog('scheduler start: '+(r.error?.message||r.stdout||r.stderr||'').trim());}
function requestRecovery(){const q=join(state,'recovery-request.json'),tmp=q+'.launcher-'+randomBytes(6).toString('hex');writeFileSync(tmp,JSON.stringify({id:randomBytes(12).toString('hex'),at:Date.now()}));try{renameSync(tmp,q)}finally{if(existsSync(tmp))rmSync(tmp,{force:true})}}
try{
 let h,last;try{h=await verified()}catch(e){last=e;writeLog('initial health failed: '+e.message)}
 if(!h){startTask();let failures=0,requested=false;const deadline=Date.now()+80000;while(Date.now()<deadline){try{h=await verified();break}catch(e){last=e;failures++;if(failures>=2&&!requested){requestRecovery();requested=true;writeLog('requested supervisor recovery: '+e.message)}await delay(1500)}}}
 if(!h)throw Error('Localhost recovery failed: '+(last?.message||'no response'));
 writeLog('HTTP verified sha='+h.sha+' pid='+h.pid);console.log('CHAPCHITRA is healthy: '+h.sha+' (PID '+h.pid+')');
}catch(e){writeLog('FAIL '+e.message);console.error(e.message);process.exitCode=1}
