// Browser-local artwork store; no uploaded artwork or payment information is transmitted.
const DB='chapchitra-demo-artwork-v1',STORE='artwork',TTL=24*60*60*1000;
const FORMAT='cc-artwork-bytes-v1';
const failure=(error,fallback)=>error?new Error(fallback+': '+(error.name||'Error')+': '+(error.message||String(error)),{cause:error}):new Error(fallback);
let pending;
function open(){
 return pending||=(new Promise((resolve,reject)=>{
  const r=indexedDB.open(DB,1);
  r.onupgradeneeded=()=>r.result.createObjectStore(STORE);
  r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>{db.close();pending=null};resolve(db)};
  r.onerror=()=>reject(failure(r.error,'Local artwork storage unavailable'));
  r.onblocked=()=>reject(Error('Local artwork storage unavailable: database blocked'));
 }).catch(e=>{pending=null;throw e}));
}
async function tx(mode,fn){
 const db=await open();
 return new Promise((resolve,reject)=>{
  const t=db.transaction(STORE,mode);let value,error;
  t.oncomplete=()=>resolve(value);
  t.onerror=e=>{error=e.target?.error||t.error||error};
  t.onabort=()=>reject(failure(t.error||error,'Local artwork storage failed: transaction aborted'));
  try{const r=fn(t.objectStore(STORE));if(r){r.onsuccess=()=>{value=r.result};r.onerror=()=>{error=r.error}}}
  catch(e){error=e;try{t.abort()}catch{reject(failure(e,'Local artwork storage failed'))}}
 });
}
const valid=id=>/^custom_[A-Za-z0-9_-]{8,100}$/.test(id);
// Encode before opening the transaction: WebKit can reject Blob/File records
// with UnknownError. ArrayBuffer uses the same bytes without that code path.
async function encode(blob){
 if(blob==null)return null;
 if(!(blob instanceof Blob))throw Error('Invalid artwork image');
 return {bytes:await blob.arrayBuffer(),type:blob.type};
}
function decode(image){
 if(image==null)return null;
 if(!(image.bytes instanceof ArrayBuffer)||typeof image.type!=='string')throw Error('Invalid saved artwork bytes');
 return new Blob([image.bytes],{type:image.type});
}
async function pack(data){
 const entries=await Promise.all(['front','back'].map(async side=>{
  const a=data[side];if(!a)return [side,a];
  return [side,{...a,original:await encode(a.original),preview:await encode(a.preview)}];
 }));
 return {...data,...Object.fromEntries(entries),format:FORMAT,expires:Date.now()+TTL};
}
function unpack(data){
 if(data.format===undefined)return data; // Preserve existing Blob records.
 if(data.format!==FORMAT)throw Error('Unknown saved artwork format');
 const {format,...record}=data;
 for(const side of ['front','back'])if(record[side]){
  const a=record[side];record[side]={...a,original:decode(a.original),preview:decode(a.preview)};
 }
 return record;
}
export async function saveArtwork(id,data){
 if(!valid(id))throw Error('Invalid customization ID');
 const packed=await pack(data);
 await tx('readwrite',s=>s.put(packed,id));
}
export async function readArtwork(id){
 if(!valid(id))return null;
 const data=await tx('readonly',s=>s.get(id));
 if(!data||data.expires<Date.now()){if(data)await removeArtwork(id);return null}
 return unpack(data);
}
export async function removeArtwork(id){if(valid(id))await tx('readwrite',s=>s.delete(id))}
export async function pruneArtwork(){
 const db=await open();
 await new Promise((resolve,reject)=>{
  const t=db.transaction(STORE,'readwrite'),r=t.objectStore(STORE).openCursor();
  r.onsuccess=()=>{const c=r.result;if(c){if(c.value.expires<Date.now())c.delete();c.continue()}};
  t.oncomplete=resolve;t.onabort=()=>reject(failure(t.error,'Local artwork cleanup failed'));
 });
}
