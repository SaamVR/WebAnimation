import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile,realpath,stat} from 'node:fs/promises';
import path from 'node:path';
import {randomBytes} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.mp4':'video/mp4','.webm':'video/webm','.mp3':'audio/mpeg','.wav':'audio/wav','.wasm':'application/wasm','.avif':'image/avif','.lottie':'application/zip'};
const shaPattern=/^[a-f0-9]{40}$/;
export const within=(root,target)=>{const relative=path.relative(root,target);return relative===''||(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative))};
export async function verifiedSnapshot(root,sha){
 if(!shaPattern.test(sha))throw Error('Invalid source SHA');
 const rootReal=await realpath(root), snapshot=await realpath(path.join(root,sha));
 if(!within(rootReal,snapshot)||snapshot===rootReal)throw Error('Snapshot escaped F-drive root');
 const release=JSON.parse(await readFile(path.join(snapshot,'releases',sha,'release.json'),'utf8'));
 if(release.sourceSHA!==sha)throw Error('Release SHA mismatch');
 return snapshot;
}
export async function startReview({root,sha,port=4173,evidenceRoot,token=randomBytes(24).toString('hex')}){
 const snapshot=await verifiedSnapshot(root,sha);
 const evidence=evidenceRoot?await realpath(evidenceRoot):null;
 const server=createServer(async(req,res)=>{
  const headers={'cache-control':'no-store','x-content-type-options':'nosniff'};
  const fail=(code,message)=>res.writeHead(code,{...headers,'content-type':'text/plain; charset=utf-8'}).end(req.method==='HEAD'?undefined:message);
  if(!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host||''))return fail(403,'Loopback host required');
  if(!['GET','HEAD'].includes(req.method))return fail(405,'GET or HEAD only');
  try{
   const raw=decodeURIComponent((req.url||'/').split('?')[0]);
   if(!raw.startsWith('/')||raw.includes('\\')||raw.includes(':')||raw.includes('\0')||raw.split('/').some(x=>x==='..'||x==='.'||x.startsWith('.')))return fail(403,'Invalid path');
   if(raw==='/_cc_local_health'){
    const body=JSON.stringify({service:'chapchitra-local',sha,pid:process.pid,token,storage:'F-drive'});
    return res.writeHead(200,{...headers,'content-type':'application/json; charset=utf-8','content-length':Buffer.byteLength(body)}).end(req.method==='HEAD'?undefined:body);
   }
   let boundary=snapshot,file;
   try{file=await realpath(path.resolve(snapshot,'.'+raw))}catch(e){
    if(!evidence||!raw.startsWith('/qa/')||!['.png','.jpg','.jpeg','.webp','.json','.mp4','.webm'].includes(path.extname(raw).toLowerCase()))throw e;
    boundary=evidence;file=await realpath(path.resolve(evidence,'.'+raw.slice(3)));
   }
   if(!within(boundary,file))return fail(403,'Invalid path');
   if((await stat(file)).isDirectory())file=await realpath(path.join(file,'index.html'));
   if(!within(boundary,file))return fail(403,'Invalid path');
   const info=await stat(file);
   if(!info.isFile())return fail(404,'Not found');
   const h={...headers,'content-type':types[path.extname(file).toLowerCase()]||'application/octet-stream','accept-ranges':'bytes'};
   let start=0,end=info.size-1,status=200;
   if(req.headers.range){
    const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if(!m||(!m[1]&&!m[2])||!info.size)return res.writeHead(416,{...h,'content-range':'bytes */'+info.size}).end();
    if(!m[1]){const n=Number(m[2]);start=Math.max(0,info.size-n)}else{start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]))}
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>end||start>=info.size)return res.writeHead(416,{...h,'content-range':'bytes */'+info.size}).end();
    status=206;h['content-range']='bytes '+start+'-'+end+'/'+info.size;
   }
   h['content-length']=info.size?end-start+1:0;
   res.writeHead(status,h);
   if(req.method==='HEAD'||!info.size)return res.end();
   const stream=createReadStream(file,{start,end});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
  }catch(e){if(!res.headersSent)fail(e instanceof URIError?400:404,'Not found');else res.destroy()}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve)});
 return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [root,sha,port='4173']=process.argv.slice(2);
 if(process.platform!=='win32'||!/^F:\\CHAPCHITRA-Local\\snapshots$/i.test(root||''))throw Error('F-drive snapshot root required');
 if(!['4173','4174'].includes(port))throw Error('Local review port required');
 await startReview({root,sha,port:Number(port),evidenceRoot:path.join(path.dirname(root),'qa')});
 console.log('CHAPCHITRA localhost '+port+' '+sha);
}
