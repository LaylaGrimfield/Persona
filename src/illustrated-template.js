/* Illustrated template support: trusted raster-only packs, local storage, material recoloring. */
(function(){
"use strict";
const REGION_KEYS=["hair","skin","eyes","top","bottom","shoes"],MAX_BYTES=12*1024*1024;
const hex=x=>typeof x==="string"&&/^#[0-9a-f]{6}$/i.test(x);
const rgb=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
function validate(p){
 if(!p||p.schemaVersion!==1||p.kind!=="persona-illustrated-template")throw Error("Unsupported illustration pack.");
 if(typeof p.id!=="string"||!/^[a-z0-9_-]{1,60}$/.test(p.id)||typeof p.title!=="string"||p.title.length>100)throw Error("Invalid pack identity.");
 if(!Number.isInteger(p.width)||!Number.isInteger(p.height)||p.width<64||p.height<64||p.width>2048||p.height>2048)throw Error("Invalid artwork dimensions.");
 if(!Array.isArray(p.regions)||p.regions.join(",")!==REGION_KEYS.join(","))throw Error("Unexpected material regions.");
 for(const key of REGION_KEYS)if(!hex(p.palette?.[key]))throw Error("Missing reference colour for "+key);
 if(![p.source,p.mask].every(x=>typeof x==="string"&&x.length<=MAX_BYTES&&/^data:image\/(?:png|webp);base64,[A-Za-z0-9+/=]+$/.test(x)))throw Error("Only embedded PNG or WebP images are allowed.");
 if(!Array.isArray(p.portrait)||p.portrait.length!==4||!p.portrait.every(Number.isInteger))throw Error("Invalid portrait crop.");
 const [x,y,w,h]=p.portrait;if(x<0||y<0||w<32||h<32||x+w>p.width||y+h>p.height)throw Error("Portrait is outside artwork.");
 return p;
}
function recolor(base,mask,reference,colors){
 const out=new Uint8ClampedArray(base);
 const mapping=[null,...REGION_KEYS.map(k=>({from:rgb(reference[k]),to:rgb(hex(colors[k])?colors[k]:reference[k])}))];
 // Preserve luminance-dependent highlights, deep ink, texture and alpha; use the reference swatch as the neutral point.
 for(let i=0;i<base.length;i+=4){
  const m=mapping[mask[i]];if(!m||!base[i+3])continue;
  for(let k=0;k<3;k++){
   const v=base[i+k],s=m.from[k],t=m.to[k];
   out[i+k]=v<s?(s>0?v*t/s:0):t+(255-t)*(v-s)/Math.max(1,255-s);
  }
 }
 return out;
}
let current=null,raw=null,mask=null,chosen=true,cache=null,cacheKey="";
function storage(){return new Promise((resolve,reject)=>{const q=indexedDB.open("persona-art-packs",1);q.onupgradeneeded=()=>q.result.createObjectStore("packs");q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}
async function io(mode,fn){const db=await storage();try{return await new Promise((resolve,reject)=>{const tx=db.transaction("packs",mode),req=fn(tx.objectStore("packs"));tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("Pack storage aborted."));});}finally{db.close();}}
async function pixels(uri,w,h){const img=new Image();img.src=uri;await img.decode();if(img.naturalWidth!==w||img.naturalHeight!==h)throw Error("Image dimensions do not match manifest.");const cv=document.createElement("canvas");cv.width=w;cv.height=h;const ctx=cv.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0);return ctx.getImageData(0,0,w,h).data;}
async function prepare(p){validate(p);const [source,labels]=await Promise.all([pixels(p.source,p.width,p.height),pixels(p.mask,p.width,p.height)]);for(let i=0;i<labels.length;i+=4){if(labels[i]>6||labels[i]!==labels[i+1]||labels[i]!==labels[i+2]||labels[i+3]!==255)throw Error("Invalid material mask.");}return {p,source,labels};}
function apply({p,source,labels}){current=p;raw=source;mask=labels;cache=null;cacheKey="";}
async function load(){const saved=await io("readonly",s=>s.get("active"));if(!saved)return false;apply(await prepare(saved));chosen=true;return true;}
async function install(file){if(!file||file.size>MAX_BYTES)throw Error("Pack exceeds the 12 MB limit.");const ready=await prepare(JSON.parse(await file.text()));await io("readwrite",s=>s.put(ready.p,"active"));apply(ready);chosen=true;return current.title;}
function active(){return !!current&&chosen;}
function toggle(){if(!current)return false;chosen=!chosen;return chosen;}
function hasPack(){return !!current;}
function title(){return current?.title||"";}
function colors(c){return Object.fromEntries(REGION_KEYS.map(k=>[k,hex(c?.[k])?c[k]:current.palette[k]]));}
function canvas(c,view="front",reference=false){
 if(!current)throw Error("Install an illustration pack first.");
 const material=reference?current.palette:colors(c),key=JSON.stringify(material);
 if(!cache||cacheKey!==key){const cv=document.createElement("canvas");cv.width=current.width;cv.height=current.height;const ctx=cv.getContext("2d");const im=ctx.createImageData(cv.width,cv.height);im.data.set(recolor(raw,mask,current.palette,material));ctx.putImageData(im,0,0);cache=cv;cacheKey=key;}
 const out=document.createElement("canvas"),box=view==="portrait"?current.portrait:[0,0,current.width,current.height];
 out.width=box[2];out.height=box[3];out.getContext("2d").drawImage(cache,...box,0,0,out.width,out.height);out.setAttribute("role","img");out.setAttribute("aria-label",(c?.name||"Character")+" illustrated "+view);return out;
}
function referencePalette(){return current?{...current.palette}:null;}
globalThis.PersonaArt={validate,recolor,load,install,active,toggle,hasPack,title,canvas,referencePalette};
})();