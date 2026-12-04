import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {startReview,verifiedSnapshot,within} from '../scripts/local-review/server.mjs';
test('local review validates release identity, limits hosts and paths, serves MIME and ranges',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'cc-local-test-'));
 const sha='a'.repeat(40),snap=path.join(root,sha);
 let server;
 try{
  await mkdir(path.join(snap,'releases',sha),{recursive:true});
  await writeFile(path.join(snap,'releases',sha,'release.json'),JSON.stringify({sourceSHA:sha}));
  await writeFile(path.join(snap,'index.html'),'<h1>local review</h1>');
  await writeFile(path.join(snap,'test.webm'),'1234567890');
  await writeFile(path.join(root,'outside.txt'),'never serve');
  assert.equal(await verifiedSnapshot(root,sha),await import('node:fs/promises').then(m=>m.realpath(snap)));
  assert.equal(within(snap,path.join(root,'outside.txt')),false);
  await assert.rejects(verifiedSnapshot(root,'../outside'));
  await assert.rejects(verifiedSnapshot(root,'b'.repeat(40)));
  const evidence=path.join(root,'evidence');await mkdir(path.join(evidence,'sample'),{recursive:true});await writeFile(path.join(evidence,'sample','proof.json'),'{}');
  server=await startReview({root,sha,port:0,token:'test',evidenceRoot:evidence});
  const address=server.address();assert.equal(address.address,'127.0.0.1');
  const request=(pathname,method='GET',headers={})=>new Promise((resolve,reject)=>{
   const r=http.request({hostname:'127.0.0.1',port:address.port,path:pathname,method,headers},res=>{
    const parts=[];res.on('data',c=>parts.push(c));res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(parts).toString()}));
   });r.on('error',reject);r.end();
  });
  const health=await request('/_cc_local_health');assert.equal(JSON.parse(health.body).sha,sha);
  const page=await request('/');assert.equal(page.status,200);assert.match(page.headers['content-type'],/^text\/html/);
  assert.equal(page.headers['cache-control'],'no-store');
  assert.equal((await request('/','HEAD')).body,'');
  const range=await request('/test.webm','GET',{Range:'bytes=2-4'});assert.equal(range.status,206);assert.equal(range.body,'345');assert.equal(range.headers['content-type'],'video/webm');
  assert.equal((await request('/test.webm','GET',{Range:'bytes=99-100'})).status,416);
  for(const url of ['/%2e%2e/outside.txt','/..%5coutside.txt','/test.webm:alternate','/.git/config'])assert.equal((await request(url)).status,403);
  assert.equal((await request('/','GET',{Host:'not-local.example'})).status,403);
  assert.equal((await request('/','POST')).status,405);
  assert.equal((await request('/missing')).status,404);
  assert.equal((await request('/qa/sample/proof.json')).status,200);
  assert.equal((await request('/qa/sample')).status,404);
 }finally{if(server)await new Promise(r=>server.close(r));await rm(root,{recursive:true,force:true})}
});
