// Windows-only local review launcher. The desktop link targets this file directly.
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {createInterface} from 'node:readline/promises';
const root='F:\\CHAPCHITRA-Local',chrome='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
process.env.TEMP=join(root,'tmp');process.env.TMP=process.env.TEMP;
const message='CHAPCHITRA could not open. See F:\\CHAPCHITRA-Local\\logs\\launcher.log and recovery.log.';
try{
 console.log('Checking CHAPCHITRA and recovering its server if necessary...');
 await import('./launch-check.mjs');
 if(process.exitCode)throw Error('HTTP health verification failed');
 if(!existsSync(chrome))throw Error('Google Chrome executable unavailable');
 const child=spawn(chrome,['--new-window','http://localhost:4173/'],{cwd:root,detached:true,stdio:'ignore',windowsHide:false});
 await once(child,'spawn');child.unref();
 console.log('Opening verified local website in Chrome.');
}catch(e){
 process.exitCode=1;console.error(e.message);console.error(message);
 if(process.stdin.isTTY){const rl=createInterface({input:process.stdin,output:process.stdout});try{await rl.question('Press Enter to close this window.')}finally{rl.close()}}
 else{spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command', "Add-Type -AssemblyName System.Windows.Forms; [void][System.Windows.Forms.MessageBox]::Show('CHAPCHITRA could not open. See F:\\CHAPCHITRA-Local\\logs\\launcher.log and recovery.log.','CHAPCHITRA Local Website')"],{windowsHide:true,timeout:60000})}
}
