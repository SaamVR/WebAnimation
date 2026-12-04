// Runtime-only compatibility repair for the exact owner-supplied Worker 1.
// Lottie-web's data completion converts relative mask tangents only when
// hasMask is true. Null-parent opacity is not inherited by child layers.
// Compose the contiguous botanical shapes in one native vector precomp so the
// original clip and group opacity apply once, in the original stacking order.
export function normalizeWorker1Leaf(data){
 const rig=data.layers.find(l=>l.ind===1001&&l.nm==='RIG leaf');
 const leaf=data.layers.filter(l=>l.parent===1001);
 const start=data.layers.indexOf(leaf[0]);
 const mask=leaf[0]?.masksProperties;
 if(!rig||rig.parent!==1000||leaf.length!==38||start<0||
 !leaf.every((l,i)=>data.layers[start+i]===l&&l.ty===4&&JSON.stringify(l.masksProperties)===JSON.stringify(mask))||
 mask?.length!==1||mask[0].nm!=='Original leaf print top-down brush reveal')throw Error('Worker 1 source leaf contract changed');
 const id='worker1-original-leaf-vector-precomp';
 const children=leaf.map(l=>{const {parent,masksProperties,...shape}=l;return shape});
 const first=leaf[0],{shapes,...layer}=first;
 const comp={...layer,ty:0,nm:'Original botanical leaf (SVG mask compatibility)',refId:id,w:data.w,h:data.h,hasMask:true,ks:{...first.ks,o:structuredClone(rig.ks.o)}};
 data.layers.splice(start,leaf.length,comp);
 data.assets.push({id,layers:children,w:data.w,h:data.h});
 return data;
}

// Clone the original botanical SVG group at frame zero. The dedicated clip
// uses the original completed mask vertices, independent of the animated mask.
// No second actor, frame seek, body movement or edited animation keyframes.
export function createWorker1RestingLeaf(actor){
 const leaf=actor.renderer.elements.find(e=>e?.data?.refId==='worker1-original-leaf-vector-precomp');
 const base=leaf?.baseElement,mask=leaf?.maskManager?.viewData?.[0]?.elem;
 const full=leaf?.data?.masksProperties?.[0]?.pt?.k?.find(k=>k.t===21)?.s?.[0];
 if(!base||!mask||mask.parentNode?.localName!=='clipPath'||!full?.c||full.v?.length!==4)throw Error('Worker 1 resting leaf contract failed');
 const clip=mask.parentNode.cloneNode(false),id=mask.parentNode.id+'-rest';
 clip.id=id;
 const path=mask.cloneNode(false);
 path.removeAttribute('id');path.setAttribute('d','M'+full.v.map(v=>v.join(',')).join('L')+'Z');
 clip.append(path);
 const print=base.cloneNode(true);
 print.removeAttribute('id');for(const el of print.querySelectorAll('[id]'))el.removeAttribute('id');
 const layer=print.firstElementChild,reference=layer?.getAttribute('clip-path');
 if(!reference?.includes(mask.parentNode.id))throw Error('Worker 1 resting leaf clip not found');
 layer.setAttribute('clip-path',reference.replace(mask.parentNode.id,id));
 print.setAttribute('opacity','1');print.setAttribute('data-worker1-resting-leaf','');print.setAttribute('aria-hidden','true');
 print.style.display='none';print.style.pointerEvents='none';
 mask.parentNode.parentNode.append(clip);base.parentNode.insertBefore(print,base.nextSibling);
 return {show(){print.style.display='block'},hide(){print.style.display='none'},destroy(){print.remove();clip.remove()}};
}
