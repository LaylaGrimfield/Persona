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
// Calibrated front-view deformation, independent of the material palette.
// Other packs require their own landmarks. The original artwork remains the source.
const rigDefaults={height:165,build:50,shoulders:42,waist:50,hips:55,bust:27,legLength:50,faceWidth:50,jawWidth:50,eyeSize:50};
function supportsRig(p=current){return !!p&&p.id==="atelier-01"&&p.width===489&&p.height===1521;}
function parameters(c={}){return Object.fromEntries(Object.entries(rigDefaults).map(([k,d])=>{const v=Number(c[k]??d);return [k,Number.isFinite(v)?Math.max(k==="height"?60:0,Math.min(k==="height"?300:100,v)):d];}));}
const smooth=x=>{const a=Math.max(0,Math.min(1,x));return a*a*(3-2*a);};
const bump=(x,center,radius)=>smooth(1-Math.abs(x-center)/radius);
function rigGeometry(w,h,c={}){
 const p=parameters(c),delta=k=>(p[k]-rigDefaults[k])/Math.max(rigDefaults[k],100-rigDefaults[k]);
 const px=Math.ceil(w*.22),py=Math.ceil(h*.12),width=w+2*px,height=h+2*py;
 const size=1+Math.max(-1,Math.min(1,(p.height-165)/65))*.085,leg=delta("legLength")*.045;
 const yi=[0,.21,.36,.66,.90,1],yo=[0,.21-leg*.24,.36-leg,.66-leg*.45,.90,1];
 const interp=(v,from,to)=>{let i=0;while(i<from.length-2&&v>from[i+1])i++;return to[i]+(v-from[i])*(to[i+1]-to[i])/(from[i+1]-from[i]);};
 const mapY=y=>py+h*(1-size+size*interp(y/h,yi,yo)),inverseY=y=>h*interp(((y-py)/h-1+size)/size,yo,yi);
 const rowScale=y=>{const z=y/h;return 1+delta("build")*.085*bump(z,.53,.31)+delta("shoulders")*.12*bump(z,.19,.075)+delta("bust")*.12*bump(z,.263,.065)+delta("waist")*.13*bump(z,.335,.068)+delta("hips")*.13*bump(z,.435,.115)+delta("faceWidth")*.075*bump(z,.105,.065)+delta("jawWidth")*.075*bump(z,.146,.034);};
 return {width,height,px,py,parameters:p,rowScale,mapY,inverseY,eyeAmount:delta("eyeSize")*.35,eyes:[[211.1*w/489,154.4*h/1521],[279.2*w/489,149.9*h/1521]],eyeRx:w*.070,eyeRy:h*.020};
}
function deform(base,w,h,c={}){
 if(base.length!==w*h*4)throw Error("Artwork buffer dimensions do not match.");
 const g=rigGeometry(w,h,c),out=new Uint8ClampedArray(g.width*g.height*4),cx=(w-1)/2;
 if(Object.keys(rigDefaults).every(k=>g.parameters[k]===rigDefaults[k])){for(let y=0;y<h;y++)out.set(base.subarray(y*w*4,(y+1)*w*4),((y+g.py)*g.width+g.px)*4);return {pixels:out,geometry:g};}
 for(let y=0;y<g.height;y++){
  const sy0=g.inverseY(y);if(sy0<-1||sy0>h)continue;
  const scale=g.rowScale(sy0),left=Math.max(0,Math.floor(g.px+cx-cx*scale)-2),right=Math.min(g.width-1,Math.ceil(g.px+cx+cx*scale)+2);
  for(let x=left;x<=right;x++){
   let sx=cx+(x-g.px-cx)/scale,sy=sy0;
   if(g.eyeAmount&&sy0/h>.075&&sy0/h<.13){for(const [ex,ey] of g.eyes){const dx=sx-ex,dy=sy-ey,q=(dx/g.eyeRx)**2+(dy/g.eyeRy)**2;if(q<1){const f=g.eyeAmount*(1-q)**2;sx-=dx*f;sy-=dy*f;break;}}}
   if(sx<0||sy<0||sx>w-1||sy>h-1)continue;
   const ix=Math.floor(sx),iy=Math.floor(sy),fx=sx-ix,fy=sy-iy,i00=(iy*w+ix)*4,i01=(iy*w+Math.min(w-1,ix+1))*4,i10=(Math.min(h-1,iy+1)*w+ix)*4,i11=(Math.min(h-1,iy+1)*w+Math.min(w-1,ix+1))*4;
   const a=(1-fx)*(1-fy)*base[i00+3],b=fx*(1-fy)*base[i01+3],e=(1-fx)*fy*base[i10+3],f=fx*fy*base[i11+3],alpha=a+b+e+f;if(alpha<=0)continue;
   const o=(y*g.width+x)*4;out[o+3]=alpha;
   for(let k=0;k<3;k++)out[o+k]=(base[i00+k]*a+base[i01+k]*b+base[i10+k]*e+base[i11+k]*f)/alpha;
  }
 }
 return {pixels:out,geometry:g};
}
function cropFor(p,g,view){
 if(!g)return view==="portrait"?p.portrait:[0,0,p.width,p.height];
 if(view!=="portrait")return [0,0,g.width,g.height];
 const [x,y,w,h]=p.portrait,pad=Math.ceil(p.width*.055);
 const left=Math.max(0,x+g.px-pad),right=Math.min(g.width,x+g.px+w+pad),top=Math.max(0,Math.floor(g.mapY(y))-pad),bottom=Math.min(g.height,Math.ceil(g.mapY(y+h))+pad);
 return [left,top,right-left,bottom-top];
}

let current=null,raw=null,mask=null,chosen=true,cache=null,cacheKey="",tintCache=null,tintKey="",geometry=null;
function storage(){return new Promise((resolve,reject)=>{const q=indexedDB.open("persona-art-packs",1);q.onupgradeneeded=()=>q.result.createObjectStore("packs");q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}
async function io(mode,fn){const db=await storage();try{return await new Promise((resolve,reject)=>{const tx=db.transaction("packs",mode),req=fn(tx.objectStore("packs"));tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("Pack storage aborted."));});}finally{db.close();}}
async function pixels(uri,w,h){const img=new Image();img.src=uri;await img.decode();if(img.naturalWidth!==w||img.naturalHeight!==h)throw Error("Image dimensions do not match manifest.");const cv=document.createElement("canvas");cv.width=w;cv.height=h;const ctx=cv.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0);return ctx.getImageData(0,0,w,h).data;}
// PNG masks are integer labels, not visual colours. Never read them through Canvas:
// colour conversion and anti-fingerprinting features can alter low-valued RGB samples.
async function decodeMask(uri,w,h){
 if(!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(uri))throw Error("Material mask must be a lossless PNG.");
 const bytes=Uint8Array.from(atob(uri.split(",")[1]),c=>c.charCodeAt(0));
 const v=new DataView(bytes.buffer);
 const fail=reason=>{throw Error("Invalid material mask: "+reason);};
 if(bytes.length<45||v.getUint32(0)!==0x89504e47||v.getUint32(4)!==0x0d0a1a0a)fail("PNG header");
 let pos=8,bpp=0,ended=false,total=0;const chunks=[];
 while(pos+12<=bytes.length){
  const len=v.getUint32(pos),type=String.fromCharCode(...bytes.subarray(pos+4,pos+8)),start=pos+8,end=start+len;
  if(end+4>bytes.length)fail("truncated chunk");
  if(type==="IHDR"){
   if(pos!==8||len!==13||v.getUint32(start)!==w||v.getUint32(start+4)!==h)fail("dimensions");
   const kind=bytes[start+9];bpp=({0:1,2:3,4:2,6:4})[kind]||0;
   if(bytes[start+8]!==8||!bpp||bytes[start+10]||bytes[start+11]||bytes[start+12])fail("use non-interlaced 8-bit grayscale, RGB or RGBA PNG");
  }else if(type==="IDAT"){if(!bpp)fail("missing header");chunks.push(bytes.subarray(start,end));total+=len;}
  else if(type==="IEND"){ended=true;break;}
  pos=end+4;
 }
 if(!ended||!bpp||!total)fail("missing image data");
 if(typeof DecompressionStream!=="function")throw Error("This browser cannot decode PNG material labels. Update the browser.");
 const compressed=new Uint8Array(total);let offset=0;for(const chunk of chunks){compressed.set(chunk,offset);offset+=chunk.length;}
 const stride=w*bpp,expected=h*(stride+1),data=new Uint8Array(expected);
 const reader=new Blob([compressed]).stream().pipeThrough(new DecompressionStream("deflate")).getReader();offset=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;if(offset+value.length>expected){await reader.cancel();fail("excess decoded data");}data.set(value,offset);offset+=value.length;}}finally{reader.releaseLock();}
 if(offset!==expected)fail("incomplete decoded data");
 const output=new Uint8Array(w*h*4);let previous=new Uint8Array(stride),row=new Uint8Array(stride);
 const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;};
 for(let y=0;y<h;y++){
  const start=y*(stride+1),filter=data[start];if(filter>4)fail("unknown PNG filter");
  for(let i=0;i<stride;i++){const a=i>=bpp?row[i-bpp]:0,b=previous[i],c=i>=bpp?previous[i-bpp]:0;row[i]=(data[start+1+i]+(filter===0?0:filter===1?a:filter===2?b:filter===3?Math.floor((a+b)/2):paeth(a,b,c)))&255;}
  for(let x=0;x<w;x++){
   const k=x*bpp,label=row[k],i=(y*w+x)*4;
   if(label>6||(bpp>=3&&(row[k+1]!==label||row[k+2]!==label))||(bpp===2&&row[k+1]!==255)||(bpp===4&&row[k+3]!==255))fail("label outside 0–6 at "+x+","+y);
   output[i]=output[i+1]=output[i+2]=label;output[i+3]=255;
  }
  [previous,row]=[row,previous];
 }
 return output;
}
async function prepare(p){validate(p);const [source,labels]=await Promise.all([pixels(p.source,p.width,p.height),decodeMask(p.mask,p.width,p.height)]);for(let i=0;i<labels.length;i+=4){if(labels[i]>6||labels[i]!==labels[i+1]||labels[i]!==labels[i+2]||labels[i+3]!==255)throw Error("Invalid material mask.");}return {p,source,labels};}
function apply({p,source,labels}){current=p;raw=source;mask=labels;cache=null;cacheKey="";tintCache=null;tintKey="";geometry=null;}
async function load(){const saved=await io("readonly",s=>s.get("active"));if(!saved)return false;apply(await prepare(saved));chosen=true;return true;}
async function install(file){if(!file||file.size>MAX_BYTES)throw Error("Pack exceeds the 12 MB limit.");const ready=await prepare(JSON.parse(await file.text()));await io("readwrite",s=>s.put(ready.p,"active"));apply(ready);chosen=true;return current.title;}
function active(){return !!current&&chosen;}
function toggle(){if(!current)return false;chosen=!chosen;return chosen;}
function hasPack(){return !!current;}
function title(){return current?.title||"";}
function colors(c){return Object.fromEntries(REGION_KEYS.map(k=>[k,hex(c?.[k])?c[k]:current.palette[k]]));}
function canvas(c,view="front",reference=false,thumbnail=false){
 if(!current)throw Error("Install an illustration pack first.");
 const material=reference?current.palette:colors(c),colorKey=JSON.stringify(material),rigged=supportsRig(),params=rigged?parameters(reference?{}:c):null,key=JSON.stringify([colorKey,params]);
 if(!tintCache||colorKey!==tintKey){tintCache=recolor(raw,mask,current.palette,material);tintKey=colorKey;}
 if(!cache||cacheKey!==key){
  const cv=document.createElement("canvas"),result=rigged?deform(tintCache,current.width,current.height,params):null;geometry=result?.geometry||null;
  cv.width=geometry?.width||current.width;cv.height=geometry?.height||current.height;
  const ctx=cv.getContext("2d"),im=ctx.createImageData(cv.width,cv.height);im.data.set(result?.pixels||tintCache);ctx.putImageData(im,0,0);cache=cv;cacheKey=key;
 }
 const out=document.createElement("canvas"),box=cropFor(current,geometry,view),ratio=thumbnail?Math.min(1,96/Math.max(box[2],box[3])):1;
 out.width=Math.max(1,Math.round(box[2]*ratio));out.height=Math.max(1,Math.round(box[3]*ratio));out.getContext("2d").drawImage(cache,...box,0,0,out.width,out.height);out.setAttribute("role","img");out.setAttribute("aria-label",(c?.name||"Character")+" illustrated "+view);return out;
}
function referencePalette(){return current?{...current.palette}:null;}
globalThis.PersonaArt={validate,recolor,decodeMask,supportsRig,parameters,rigGeometry,deform,cropFor,rigDefaults,load,install,active,toggle,hasPack,title,canvas,referencePalette};
})();