import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {ABOUT_WORKERS,ABOUT_WORKER_CYCLES,aboutWorkerPlacement} from '../src/about-workers.mjs';
import {artworkManifest} from '../src/about-content.mjs';
const read=p=>readFileSync(new URL('../src/'+p,import.meta.url));
const json=p=>JSON.parse(read(p));
const sha=p=>createHash('sha256').update(read(p)).digest('hex');
const originals=['Worker1_Brush_Presentation_VECTOR.json','worker2-roller.json'];
const hashes=['422f794a894b34d176a2f72a0b09fa389855da4a08549e75a632a50e6bb4239e','367b3f5d10a1f8dce6af0e1ce7f34a86d6b538d62614b97cd62d222ffe8620a0'];
function neutralize(value){if(!value||typeof value!=='object')return;if(['fl','st'].includes(value.ty)&&value.c){delete value.c}for(const x of Object.values(value))neutralize(x)}
test('About variants preserve exact vector geometry, masks, timing and original Artist Edit bytes',()=>{for(let i=0;i<2;i++){const source='assets/worktable-workers/'+originals[i],target='assets/about/'+ABOUT_WORKERS[i].file;assert.equal(sha(source),hashes[i]);const a=json(source),b=json(target);assert.equal(b.fr,30);assert.equal(b.op,ABOUT_WORKERS[i].frames);assert.equal(b.assets.length,0);assert.ok(b.layers.every(l=>l.ty!==2));delete a.nm;delete b.nm;neutralize(a);neutralize(b);assert.equal(JSON.stringify(a),JSON.stringify(b))}});
test('Hero artwork is registered with independent transparent files and exact reference placement',()=>{for(const [id,name] of [['art-02','botanical'],['art-03','architecture'],['art-04','art-03-updated']]){assert.equal(artworkManifest[id].asset,'/assets/about/'+name+'.png');assert.equal(read('assets/about/'+name+'.png').subarray(1,4).toString(),'PNG')}assert.equal(ABOUT_WORKER_CYCLES,3);const one=aboutWorkerPlacement(ABOUT_WORKERS[0],285,620,true),two=aboutWorkerPlacement(ABOUT_WORKERS[1],345,795,true);assert.deepEqual([one.x,one.y,two.x,two.y],[-122,115,-211,82]);assert.ok(ABOUT_WORKERS[1].stagger>0)});

test('Art 3 restores the original architecture and Art 4 uses the exact lossless owner replacement PNG',()=>{assert.equal(sha('assets/about/architecture.png'),'bc2d28c85cdb31ce1e47cd52ba09d750e5aecdcd13c1c1efcec0d84255d39f51');assert.equal(sha('assets/about/art-03-updated.png'),'d12d14abc71a360a644c54029335cf71d929ccc9d99f7c0b80829b7dbc3eefc1')});
