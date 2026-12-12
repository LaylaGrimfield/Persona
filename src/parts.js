/* Persona 5: exact raster part selection and native-size composition. */
(function(){
"use strict";
const ID=/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/,VER=/^\d+\.\d+\.\d+$/,VIEWS=["front","side","back","left","right"],MAX=48*1024*1024,indices=new WeakMap();
const fail=s=>{throw Error(s);},id=s=>typeof s==="string"&&ID.test(s),label=s=>typeof s==="string"&&s.length>0&&s.length<=2000;
const unique=(a,n)=>{if(new Set(a).size!==a.length)fail("Duplicate "+n);};
const rect=(r,w,h)=>r&&[r.x,r.y,r.width,r.height].every(Number.isInteger)&&r.x>=0&&r.y>=0&&r.width>0&&r.height>0&&r.x+r.width<=w&&r.y+r.height<=h;
const assetKey=(s,v,w)=>JSON.stringify([s.id,v,...s.requires.map(k=>w[k])]);
function index(p){
 if(indices.has(p))return indices.get(p);
 const slots=new Map(p.slots.map(s=>[s.id,s])),idx=new Map();
 for(const a of p.parts)for(const v of Object.keys(a.views)){const k=assetKey(slots.get(a.slot),v,a.when);if(idx.has(k))fail("Ambiguous artwork: "+a.slot+" / "+v);idx.set(k,a);}
 indices.set(p,idx);return idx;
}
const WARDROBE=new Set(["upper","upper-fixed","lower","footwear","outfit","accessory-clothing"]);
const HEX=/^#[0-9a-fA-F]{6}$/;
function rampFor(p,chosen,m){const key=m.selector==="fixed"?"default":chosen[m.selector];return p.palettes?.[m.selector]?.[key]?.[m.material];}
function validRamp(v){return Array.isArray(v)&&v.length===3&&v.every(c=>typeof c==="string"&&HEX.test(c));}
function validateRaster(r,p,local){
 const W=p.canvas.width,H=p.canvas.height;
 if(!rect(r,W,H)||typeof r.src!=="string"||r.src.length>MAX)fail("Invalid raster layer.");
   if(local?!/^data:image\/(?:png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(r.src):!(/^packs\/[a-zA-Z0-9_-]+\/assets\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(png|webp)$/.test(r.src)&&r.src.startsWith("packs/"+p.id+"/assets/")))fail("Only self-contained raster artwork is accepted.");
 if(r.alphaSrc!==undefined)validateRaster({x:r.x,y:r.y,width:r.width,height:r.height,src:r.alphaSrc},p,local);
 if(r.materials!==undefined){
  if(p.materialModel!=="palette-mask-v1"||!Array.isArray(r.materials)||!r.materials.length||r.materials.length>64)fail("Invalid palette material layers.");
  for(const m of r.materials){
   if(!id(m.selector)||!id(m.material)||typeof m.mask!=="string")fail("Invalid material binding.");
   validateRaster({x:r.x,y:r.y,width:r.width,height:r.height,src:m.mask},p,local);
   const options=m.selector==="fixed"?[{id:"default"}]:p.dimensions.find(d=>d.id===m.selector)?.options;
   if(!options?.length||options.some(o=>!validRamp(p.palettes?.[m.selector]?.[o.id]?.[m.material])))fail("Missing material palette: "+m.material);
  }
 }
}
function validate(p,{local=false}={}){
 if(!p||p.kind!=="persona-modular-pack"||p.schemaVersion!==1||!id(p.id)||!VER.test(p.version||"")||!label(p.title)||!label(p.license))fail("Invalid pack identity.");
 if(p.draft!==undefined&&typeof p.draft!=="boolean")fail("Invalid draft flag.");
 if(p.species!==undefined&&!id(p.species))fail("Invalid species identifier.");
 const W=p.canvas?.width,H=p.canvas?.height;if(![W,H].every(Number.isInteger)||W<64||H<64||W>4096||H>4096||W*H>12000000)fail("Invalid canvas.");
 if(!Array.isArray(p.views)||!p.views.includes("front")||p.views.some(x=>!VIEWS.includes(x)))fail("Invalid views.");unique(p.views,"view");
 const q=p.canvas.portrait;if(!Array.isArray(q)||q.length!==4||!rect({x:q[0],y:q[1],width:q[2],height:q[3]},W,H))fail("Invalid portrait crop.");
 if(!Array.isArray(p.dimensions)||p.dimensions.length>50||!Array.isArray(p.slots)||!p.slots.length||p.slots.length>64||!Array.isArray(p.parts)||(!p.draft&&!p.parts.length)||p.parts.length>100000)fail("Invalid manifest arrays.");
 unique(p.dimensions.map(d=>d?.id),"dimension");unique(p.slots.map(s=>s?.id),"slot");unique(p.parts.map(a=>a?.id),"part");
 const dims=new Map(),slots=new Map();
 for(const d of p.dimensions){if(!id(d.id)||!label(d.label)||!Array.isArray(d.options)||!d.options.length||d.options.length>2000)fail("Invalid dimension.");unique(d.options.map(o=>o?.id),"option");const opts=new Set();for(const o of d.options){if(!id(o.id)||!label(o.label))fail("Invalid option.");opts.add(o.id);}dims.set(d.id,opts);}
 for(const s of p.slots){if(!id(s.id)||!label(s.label)||typeof s.required!=="boolean"||!Array.isArray(s.requires)||s.requires.some(k=>!dims.has(k)))fail("Invalid slot.");unique(s.requires,"dependency");slots.set(s.id,s);}
 if(!p.defaults||typeof p.defaults!=="object"||Object.keys(p.defaults).length!==dims.size)fail("Invalid defaults.");
 for(const [k,v] of dims)if(!v.has(p.defaults[k]))fail("Invalid default "+k);
 for(const a of p.parts){const s=slots.get(a.slot);if(!id(a.id)||!s||!a.when||typeof a.when!=="object"||!a.views||typeof a.views!=="object")fail("Invalid part.");
  if(Object.keys(a.when).length!==s.requires.length||s.requires.some(k=>!Object.hasOwn(a.when,k)))fail("Part must specify exactly the slot dependencies: "+a.id);
  for(const [k,v] of Object.entries(a.when))if(!dims.get(k)?.has(v))fail("Unknown selector: "+a.id);
  if(!Object.keys(a.views).length)fail("Empty image list.");
  for(const [v,r] of Object.entries(a.views)){
   if(!p.views.includes(v)||!rect(r,W,H)||typeof r.src!=="string"||r.src.length>MAX)fail("Invalid raster layer: "+a.id);
   validateRaster(r,p,local);
   if(r.fittingBase!==undefined&&(a.slot!=="base"||r.fittingBase!==true||p.materialModel!=="palette-mask-v1"||!r.materials||!r.chestLayers))fail("Fitting preview requires a registered neutral covered base with chest layers.");
   if(r.breastFit!==undefined)fail("Geometry modifiers are prohibited: "+a.id);
   if(r.chestLayers!==undefined){
    if(!["upper","base"].includes(a.slot))fail("Chest layers belong only to upper or fitting-base artwork.");
    const c=r.chestLayers;
    if(!c||!rect(c.bounds,W,H)||!c.fixed||!c.sizes||typeof c.sizes!=="object"||Array.isArray(c.sizes)||!Object.hasOwn(c.sizes,"original"))fail("Invalid independent chest registration: "+a.id);
    validateRaster(c.fixed,p,local);
    if(c.mode!==undefined&&c.mode!=="replace-region-v1")fail("Unknown chest composition mode.");
    if(c.mode==="replace-region-v1"){const b=c.bounds;if(b.x<r.x||b.y<r.y||b.x+b.width>r.x+r.width||b.y+b.height>r.y+r.height)fail("Replacement chest region must lie inside fixed raster.");}
    if(c.fixed.x!==r.x||c.fixed.y!==r.y||c.fixed.width!==r.width||c.fixed.height!==r.height||c.fixed.src===r.src)fail("Fixed upper must preserve original placement with separately registered artwork.");
    const entries=Object.entries(c.sizes);
    if(entries.length>200||entries.some(([k,v])=>!id(k)||!label(v?.label)))fail("Invalid chest-size options: "+a.id);
    const sources=new Set([c.fixed.src,r.src]);
    for(const [key,asset] of entries){
     validateRaster(asset,p,local);
     if(c.mode==="replace-region-v1"&&["x","y","width","height"].some(k=>asset[k]!==c.bounds[k]))fail("Replacement chest asset must cover the entire authored chest region.");
     const b=c.bounds;
     if(asset.x<b.x||asset.y<b.y||asset.x+asset.width>b.x+b.width||asset.y+asset.height>b.y+b.height||(sources.has(asset.src)&&!(v==="back"&&c.invariantBack===true&&typeof c.invarianceEvidence==="string"&&c.invarianceEvidence.length>0&&asset.src!==c.fixed.src&&asset.src!==r.src)))fail("Chest layer must use unique artwork entirely inside its chest region: "+a.id+" / "+key);
     sources.add(asset.src);
    }
   }
  }
 }
 indices.delete(p);index(p);if(!p.draft&&resolve(p,p.defaults).issues.length)fail("Default combination incomplete.");return p;
}
function selection(p,raw={}){return Object.fromEntries(p.dimensions.map(d=>[d.id,Object.hasOwn(raw,d.id)?raw[d.id]:p.defaults[d.id]]));}
function resolve(p,raw={},view="front",basePreview=false){
 const chosen=selection(p,raw),issues=[],parts=[],missing=[];
 if(!p.views.includes(view))return {chosen,parts,missing,issues:["View not authored: "+view]};
 for(const d of p.dimensions)if(!d.options.some(o=>o.id===chosen[d.id]))issues.push("Unavailable "+d.label+": "+String(chosen[d.id]));
 if(issues.length)return {chosen,parts,missing,issues};
 const idx=index(p);
 for(const s of p.slots){if(basePreview&&WARDROBE.has(s.id))continue;const match=idx.get(assetKey(s,view,chosen));if(match){parts.push(match);continue;}if(s.required){issues.push("Missing artwork: "+s.label);missing.push({pack:p.id,view,slot:s.id,when:Object.fromEntries(s.requires.map(k=>[k,chosen[k]]))});}}
 if(basePreview&&!parts.some(a=>a.slot==="base"&&a.views[view].fittingBase===true))issues.push("Neutral fitting base not authored for this view.");
 return {chosen,parts,missing,issues};
}
function randomSelection(p,random=Math.random){for(let i=0;i<80;i++){const c=Object.fromEntries(p.dimensions.map(d=>[d.id,d.options[Math.floor(random()*d.options.length)].id]));if(!resolve(p,c).issues.length)return c;}return {...p.defaults};}
function audit(p,max=100000){
 const dims=new Map(p.dimensions.map(d=>[d.id,d.options.map(o=>o.id)])),idx=index(p),missing=[];let total=0;
 for(const view of p.views)for(const s of p.slots.filter(s=>s.required)){
  let combos=1;for(const k of s.requires){combos*=dims.get(k).length;if(total+combos>max)fail("Coverage audit exceeds budget");}total+=combos;
  const visit=(i,when)=>{if(i===s.requires.length){if(!idx.has(assetKey(s,view,when)))missing.push({pack:p.id,view,slot:s.id,when});return;}const k=s.requires[i];for(const value of dims.get(k))visit(i+1,{...when,[k]:value});};visit(0,{});
 }
 return {pack:p.id,expected:total,available:total-missing.length,missing};
}
const BREAST_SIZES=[{id:"original",label:"Original artwork"},...["aa","a","b","c","d","e","f","g","h","i","j","k"].map(id=>({id,label:id.toUpperCase()}))];
// Size changes select an authored chest insert, never resample pixels.
function chestOptions(packs,part,view="front",saved="original"){
 const options=new Map(BREAST_SIZES.map(o=>[o.id,o.label]));
 for(const p of packs)for(const a of p.parts)if(a.slot==="upper")for(const r of Object.values(a.views))for(const [k,v] of Object.entries(r.chestLayers?.sizes||{}))options.set(k,v.label);
 if(id(saved)&&!options.has(saved))options.set(saved,saved);
 const sizes=part?.views[view]?.chestLayers?.sizes;
 return [...options].map(([id,label])=>({id,label,ready:id==="original"||!!(sizes&&Object.hasOwn(sizes,id))}));
}
function chestPlan(r,size="original"){
 const c=r.chestLayers;
 if(!c)return {layers:[r],ready:size==="original"};
 const ready=Object.hasOwn(c.sizes,size);
 return {layers:[c.fixed,c.sizes[ready?size:"original"]],ready};
}
function renderPlan(result,view,size="original"){
 let ready=true;const layers=[],replacements=[];
 for(const a of result.parts){const r=a.views[view];if(a.slot==="upper"||(a.slot==="base"&&r.chestLayers)){const plan=chestPlan(r,size);if(r.chestLayers?.mode==="replace-region-v1")replacements.push(layers.length);layers.push(...plan.layers);ready&&=plan.ready;}else layers.push(r);}
 return {layers,ready,replacements};
}

const cache=new Map();
function decoded(r){
 let result=cache.get(r.src);if(!result){result=(async()=>{const img=new Image();img.src=r.src;await img.decode();return img;})().catch(err=>{cache.delete(r.src);throw err;});cache.set(r.src,result);if(cache.size>32)cache.delete(cache.keys().next().value);}
 return result.then(img=>{if(img.naturalWidth!==r.width||img.naturalHeight!==r.height)fail("Image dimensions differ from manifest.");return img;});
}
function palettePixel(shade,ramp){
 const x=Math.max(0,Math.min(255,shade))/127.5,i=x>=1?1:0,t=x-i;
 const rgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));
 const a=rgb(ramp[i]),b=rgb(ramp[i+1]);return a.map((v,k)=>Math.round(v+(b[k]-v)*t));
}
function imagePixels(img,w,h){const c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0);return ctx.getImageData(0,0,w,h);}
async function materialImage(p,chosen,r){
 const img=await decoded(r);if(!r.materials)return img;
 const w=r.width,h=r.height,src=imagePixels(img,w,h),a=r.alphaSrc?imagePixels(await decoded({...r,src:r.alphaSrc}),w,h).data:src.data;
 const masks=await Promise.all(r.materials.map(async m=>({ramp:rampFor(p,chosen,m),data:imagePixels(await decoded({...r,src:m.mask}),w,h).data})));
 const c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d"),out=ctx.createImageData(w,h);
 for(let i=0;i<out.data.length;i+=4){if(!a[i+3])continue;let sum=0,rr=0,g=0,b=0;for(const m of masks){const weight=m.data[i+3];if(!weight)continue;const v=palettePixel(src.data[i],m.ramp);sum+=weight;rr+=v[0]*weight;g+=v[1]*weight;b+=v[2]*weight;}if(!sum)fail("Unmapped visible material pixel: "+r.src);out.data[i]=rr/sum;out.data[i+1]=g/sum;out.data[i+2]=b/sum;out.data[i+3]=a[i+3];}
 ctx.putImageData(out,0,0);return c;
}
async function compose(p,raw,view="front",portrait=false,breastSize="original",basePreview=false){
 const result=resolve(p,raw,view,basePreview);if(result.issues.length)fail(result.issues.join("; "));
 if(portrait&&view!=="front")fail("Portrait crop is authored only for front view.");
 const box=portrait?p.canvas.portrait:[0,0,p.canvas.width,p.canvas.height],canvas=document.createElement("canvas");canvas.width=box[2];canvas.height=box[3];const ctx=canvas.getContext("2d");if(!ctx)fail("Canvas unavailable.");
 const {layers,ready,replacements}=renderPlan(result,view,breastSize);if(basePreview&&!ready)fail("Requested fitting-base size is not authored.");const images=await Promise.all(layers.map(r=>materialImage(p,result.chosen,r)));
 for(let i=0;i<images.length;i++){const fixed=layers[i];if(replacements.includes(i)){const insert=layers[i+1],garment=document.createElement("canvas");garment.width=fixed.width;garment.height=fixed.height;const gc=garment.getContext("2d");gc.drawImage(images[i],0,0);const x=insert.x-fixed.x,y=insert.y-fixed.y;gc.clearRect(x,y,insert.width,insert.height);gc.drawImage(images[i+1],x,y);ctx.drawImage(garment,fixed.x-box[0],fixed.y-box[1]);i++;}else ctx.drawImage(images[i],fixed.x-box[0],fixed.y-box[1]);}
 return canvas;
}
// A single public catalog; registration families stay internal. Never combine
// assets with incompatible canvases or anchors, or silently ignore a selector.
function normalizeValue(value,options=[]){
 const raw=String(value??"").trim();if(!raw)return "";
 const known=options.find(o=>o.id.toLowerCase()===raw.toLowerCase()||o.label.toLowerCase()===raw.toLowerCase());
 if(known)return known.id;
 return raw.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,80).replace(/-+$/,"");
}
function speciesOf(p){return normalizeValue(p.species||"human");}
function catalogDimensions(source=[...packs.values()]){
 const map=new Map();
 for(const p of source)for(const d of p.dimensions){if(!map.has(d.id))map.set(d.id,{id:d.id,label:d.label,options:[]});const dest=map.get(d.id);for(const opt of d.options)if(!dest.options.some(o=>o.id===opt.id))dest.options.push({...opt});}
 if(map.has("bottomColor"))map.get("bottomColor").label="Bottom colour";
 return [...map.values()];
}
function speciesOptions(source=[...packs.values()]){return [...new Set(source.map(speciesOf))].map(id=>({id,label:id[0].toUpperCase()+id.slice(1).replaceAll("-"," ")}));}
function preferredDefaults(species,raw={},source=[...packs.values()]){
 const candidates=source.filter(p=>speciesOf(p)===normalizeValue(species));
 return candidates.find(p=>p.dimensions.find(d=>d.id==="frame")?.options.some(o=>o.id===raw.frame))||candidates.find(p=>!p.draft)||candidates[0]||null;
}
function catalogResolve(species,raw={},view="front",source=[...packs.values()],hint="",basePreview=false){
 const kind=normalizeValue(species),dims=catalogDimensions(source),choices={};
 for(const [k,v] of Object.entries(raw)){if(!id(k))continue;const d=dims.find(x=>x.id===k),value=normalizeValue(v,d?.options);if(value)choices[k]=value;}
 const candidates=source.filter(p=>speciesOf(p)===kind&&p.views.includes(view)&&Object.entries(choices).every(([k,v])=>{if(k==="cup")return true;const d=p.dimensions.find(x=>x.id===k);return d?d.options.some(o=>o.id===v):v==="not-applicable";}));
 // Legacy cup is an internal garment registration key, not the independent breast-size control.
 // Resolve it from the exact selected garment, never by changing frame, style or colour.
 const matches=candidates.map(p=>{
  const selected=selection(p,choices),upper=p.slots.find(s=>s.id==="upper"),cupOptions=p.dimensions.find(d=>d.id==="cup")?.options;
  if(upper?.requires.includes("cup")&&cupOptions){
   const fits=p.parts.filter(a=>a.slot==="upper"&&a.views[view]&&upper.requires.every(k=>k==="cup"||a.when[k]===selected[k]));
   const fit=fits.find(a=>a.when.cup===selected.cup)||fits.find(a=>a.when.cup===p.defaults.cup)||fits[0];
   selected.cup=fit?.when.cup??(cupOptions.some(o=>o.id===selected.cup)?selected.cup:p.defaults.cup);
  }
  return {pack:p,...resolve(p,selected,view,basePreview)};
 }).sort((a,b)=>a.issues.length-b.issues.length||Number(b.pack.id===hint)-Number(a.pack.id===hint));
 if(matches.length)return matches[0];
 return {pack:null,chosen:choices,parts:[],issues:["This appearance is not registered in the active Atelier preset. Archived selections are preserved; load Atelier to switch."],missing:[{kind:"concept",pack:"catalog",view,slot:"concept",when:{species:kind||"unspecified",...choices}}]};
}

// Join authored parts, not the theoretical Cartesian product of planned choices.
const joinCache=new WeakMap();
function independentChoice(raw,key,value){return {...raw,[key]:value};}
// Every published logical option stays visible; an unfinished fit is a production gap, not a reason to overwrite choices.
function independentDimensions(species,raw={},source=[...packs.values()],view="front",hint=""){
 const published=source.filter(p=>completeDesign(p,{},p.defaults,view));
 return catalogDimensions(published).map(d=>({...d,options:d.options.filter(o=>published.some(p=>completeDesign(p,{[d.id]:o.id},p.defaults,view))).map(o=>({...o,ready:catalogResolve(species,independentChoice(raw,d.id,o.id),view,source,hint).issues.length===0}))})).filter(d=>d.options.length);
}

function completeDesign(p,forced={},preferred={},view="front",budget=30000){
 if(!p.views.includes(view))return null;
 const dims=new Map(p.dimensions.map(d=>[d.id,d])),initial={};
 for(const [k,v] of Object.entries(forced)){if(!dims.has(k)){if(v!=="not-applicable")return null;continue;}if(!dims.get(k).options.some(o=>o.id===v))return null;initial[k]=v;}
 let cache=joinCache.get(p);if(!cache){cache=new Map();joinCache.set(p,cache);}
 if(!cache.has(view))cache.set(view,p.slots.filter(s=>s.required).map(s=>p.parts.filter(a=>a.slot===s.id&&a.views[view])).sort((a,b)=>a.length-b.length));
 const groups=cache.get(view);if(groups.some(g=>!g.length))return null;
 const score=a=>Object.entries(a.when).reduce((n,[k,v])=>n+(preferred[k]===v?3:(!Object.hasOwn(preferred,k)&&p.defaults[k]===v?1:0)),0);
 const ordered=groups.map(g=>g.slice().sort((a,b)=>score(b)-score(a)));
 let steps=0;
 function visit(i,c){
  if(++steps>budget)return null;
  if(i===ordered.length){const choices={...c};for(const d of p.dimensions)if(!Object.hasOwn(choices,d.id))choices[d.id]=d.options.some(o=>o.id===preferred[d.id])?preferred[d.id]:p.defaults[d.id];return resolve(p,choices,view).issues.length?null:choices;}
  for(const a of ordered[i]){if(steps>=budget)return null;if(Object.entries(a.when).some(([k,v])=>Object.hasOwn(c,k)&&c[k]!==v))continue;const result=visit(i+1,{...c,...a.when});if(result)return result;}return null;
 }
 const choices=visit(0,initial);return choices?{pack:p,choices,view}:null;
}
function bestComplete(species,preferred={},forced={},source=[...packs.values()],view="front",hint=""){
 const matches=source.filter(p=>speciesOf(p)===normalizeValue(species)).map(p=>completeDesign(p,forced,preferred,view)).filter(Boolean);
 const score=r=>Object.entries(preferred).reduce((n,[k,v])=>n+(r.choices[k]===v?1:0),0);
 matches.sort((a,b)=>score(b)-score(a)||Number(b.pack.id===hint)-Number(a.pack.id===hint));return matches[0]||null;
}
function availableSpecies(source=[...packs.values()]){return speciesOptions(source.filter(p=>completeDesign(p)));}
function availableDimensions(species,preferred={},source=[...packs.values()],view="front",hint=""){
 const relevant=source.filter(p=>speciesOf(p)===normalizeValue(species)&&completeDesign(p,{},preferred,view));
 return catalogDimensions(relevant).map(d=>({...d,options:d.options.map(o=>({...o,plan:bestComplete(species,preferred,{[d.id]:o.id},relevant,view,hint)})).filter(o=>o.plan)})).filter(d=>d.options.length);
}

const packs=new Map();
async function init(){
 const warnings=[];
 try{const response=await fetch("packs/catalog.json",{cache:"no-cache"});if(!response.ok)fail("Catalog unavailable");const c=await response.json();if(c.schemaVersion!==1||!Array.isArray(c.packs)||c.packs.length>1000)fail("Invalid catalog");for(const item of c.packs){try{if(typeof item!=="string"||!/^packs\/[a-zA-Z0-9_-]+\/manifest\.json$/.test(item))fail("Invalid catalog path");const r=await fetch(item,{cache:"no-cache"});if(!r.ok)fail("Pack unavailable: "+item);const p=validate(await r.json());if(packs.has(p.id))fail("Duplicate pack ID");packs.set(p.id,p);}catch(e){warnings.push(e.message);}}}catch(e){warnings.push(e.message);}
 return warnings;
}
const LOG="persona-missing-artwork-v1";
function reports(){try{const data=JSON.parse(localStorage.getItem(LOG)||"[]");return Array.isArray(data)?data:[];}catch{return [];}}
function record(missing){if(!missing.length)return;try{const map=new Map(reports().map(r=>[JSON.stringify([r.pack,r.view,r.slot,r.when]),r]));for(const m of missing){const k=JSON.stringify([m.pack,m.view,m.slot,m.when]);map.set(k,{...m,count:(map.get(k)?.count||0)+1});}localStorage.setItem(LOG,JSON.stringify([...map.values()].slice(-2000)));}catch(e){console.warn("Missing artwork log unavailable",e);}}
globalThis.PersonaParts={palettePixel,breastSizes:BREAST_SIZES,chestOptions,chestPlan,renderPlan,validate,selection,resolve,randomSelection,audit,compose,init,normalizeValue,catalogDimensions,speciesOptions,preferredDefaults,catalogResolve,completeDesign,bestComplete,availableSpecies,availableDimensions,independentChoice,independentDimensions,list:()=>[...packs.values()],get:k=>packs.get(k),reports,record};
})();
