/* Persona data model and local persistence. */
(function(){
"use strict";
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const clamp=(v,min,max,d)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):d;
const str=(v,d="",max=20000)=>typeof v==="string"?v.slice(0,max):d;
const color=(v,d)=>/^#[0-9a-f]{6}$/i.test(v||"")?v:d;
const choice=(v,options,d)=>options.includes(v)?v:d;
const id=v=>str(v,uid(),100)||uid();
const slots=["left-ear","right-ear","nose","left-brow","right-brow","left-forearm","right-forearm","left-hand","right-hand","neck","left-cheek","right-cheek"];
const defaultSurfaceAngle=slot=>slot.includes("forearm")||slot.includes("hand")?45:slot.includes("ear")?90:slot.includes("cheek")?35:slot.includes("brow")?20:0;
const styles=["long","bob","short","bun","ponytail","braid","wavy","bald","hime","twin-tails","messy","side-part"];
const eyeStyles=["soft","sharp","round","relaxed"];
const expressions=["neutral","smile","confident","surprised","thoughtful","annoyed"];
const animePresets={Classic:{animeIntensity:75,eyeStyle:"soft",eyeTilt:50,irisSize:65,lashIntensity:65,shine:70,hairVolume:55,chinSharpness:60},Adventure:{animeIntensity:85,eyeStyle:"sharp",eyeTilt:65,irisSize:55,lashIntensity:45,shine:65,hairVolume:65,chinSharpness:65},Gentle:{animeIntensity:65,eyeStyle:"round",eyeTilt:40,irisSize:70,lashIntensity:60,shine:80,hairVolume:60,chinSharpness:35},Graphic:{animeIntensity:90,eyeStyle:"relaxed",eyeTilt:60,irisSize:50,lashIntensity:80,shine:45,hairVolume:75,chinSharpness:75}};
const frames=["feminine","neutral","masculine"];
const cups=["AA","A","B","C","D","E","F","G","H","I","J","K"];
const bands=Array.from({length:13},(_,i)=>String(60+i*5));
const cupToBust=c=>Math.round(Math.max(0,cups.indexOf(c))*100/(cups.length-1));
const bustToCup=v=>cups[Math.round(clamp(v,0,100,27)*(cups.length-1)/100)];
// EU-style sizing midpoints, not a medical or brand-specific fit prediction.
function bustMeasurements(c){
 const band=Number(choice(String(c.band??"75"),bands,"75")), index=clamp(c.bust,0,100,27)*(cups.length-1)/100;
 const difference=11+2*index;
 return {underbust:band,bust:Math.round((band+difference)*10)/10,difference:Math.round(difference*10)/10,cup:bustToCup(c.bust)};
}
const presets={
 "Balanced":{height:165,weight:62,build:50,shoulders:42,hips:55,waist:50,bust:27,band:"75"},
 "Petite":{height:153,weight:48,build:35,shoulders:32,hips:35,waist:35,bust:18,band:"65"},
 "Tall":{height:182,weight:72,build:50,shoulders:50,hips:50,waist:48,bust:27,band:"80"},
 "Athletic":{height:172,weight:68,build:74,shoulders:65,hips:48,waist:45,bust:18,band:"75"},
 "Curvy":{height:168,weight:78,build:53,shoulders:48,hips:76,waist:53,bust:45,band:"85"},
 "Full figure":{height:166,weight:100,build:65,shoulders:65,hips:85,waist:77,bust:55,band:"95"}
};
function generate(preset="Random"){
 const pick=a=>a[Math.floor(Math.random()*a.length)],rand=(a,b)=>Math.round(a+Math.random()*(b-a));
 const p=presets[preset]||pick(Object.values(presets));
 return character({...p,name:pick(["Avery","Mira","Nora","Sofia","Leah","Amara","Iris","Jade","Elena","Maya","Rina","Tessa","Noor","Freya","Zara","Lena"])+" "+pick(["Vale","Reed","Quinn","Stone","Hart","Wren","River","Lane","West","Rowan"]),age:rand(21,55),height:p.height+rand(-4,4),weight:p.weight+rand(-4,4),skin:pick(["#f3d4c3","#dcb099","#bd886e","#a06a4b","#774a37","#503227"]),hair:pick(["#29201d","#513325","#b38a51","#aa533b","#e0c799","#33252f"]),eyes:pick(["#586c78","#614838","#667d5a","#37302b","#8b7b51"]),hairStyle:pick(styles.filter(x=>x!=="bald")),outfit:pick(outfits),faceWidth:rand(25,75),jawWidth:rand(25,75),eyeSize:rand(30,75),noseSize:rand(30,75),lipShape:rand(30,75),top:pick(["#445d57","#74445c","#435b85","#786451","#363941"]),bottom:pick(["#252d39","#423b37","#414b4a"])});
}
const outfits=["casual","formal","athletic","adventure"];
const defaults={name:"Untitled character",age:25,pronouns:"she/her",gender:"Female",ethnicity:"",species:"Human",world:"",occupation:"",height:165,weight:62,build:50,shoulders:42,hips:55,waist:50,bust:27,band:"75",support:50,legLength:50,muscleTone:50,armLength:50,frame:"feminine",faceWidth:50,jawWidth:50,noseSize:50,eyeSize:50,animeIntensity:75,eyeStyle:"soft",eyeTilt:50,irisSize:65,lashIntensity:65,shine:70,hairVolume:55,chinSharpness:60,expression:"neutral",lipShape:50,skin:"#bd886e",hair:"#39271f",eyes:"#586c78",hairStyle:"long",outfit:"casual",top:"#445d57",bottom:"#252d39",shoes:"#252525",bio:"",personality:"",relationships:"",notes:""};
function character(raw={}){
 const c={id:id(raw.id),...defaults};
 for(const k of ["name","pronouns","gender","ethnicity","species","world","occupation","bio","personality","relationships","notes"])c[k]=str(raw[k],defaults[k]);
 for(const [k,min,max] of [["age",0,10000],["height",60,300],["weight",10,500],["build",0,100],["shoulders",0,100],["hips",0,100],["waist",0,100],["bust",0,100],["support",0,100],["legLength",0,100],["muscleTone",0,100],["armLength",0,100],["faceWidth",0,100],["jawWidth",0,100],["lipShape",0,100],["noseSize",0,100],["eyeSize",0,100],["animeIntensity",0,100],["eyeTilt",0,100],["irisSize",0,100],["lashIntensity",0,100],["shine",0,100],["hairVolume",0,100],["chinSharpness",0,100]])c[k]=clamp(raw[k],min,max,defaults[k]);
 for(const k of ["skin","hair","eyes","top","bottom","shoes"])c[k]=color(raw[k],defaults[k]);
 c.band=choice(String(raw.band??defaults.band),bands,defaults.band);
 if(raw.bust===undefined&&cups.includes(raw.cup))c.bust=cupToBust(raw.cup);
 if(Number(raw.bust)>100||Number(raw.previousCustomBust)>100)c.previousCustomBust=clamp(raw.previousCustomBust??raw.bust,101,10000,101);
 c.frame=choice(raw.frame,frames,raw.id?"neutral":defaults.frame);
 c.eyeStyle=choice(raw.eyeStyle,eyeStyles,defaults.eyeStyle);c.expression=choice(raw.expression,expressions,defaults.expression);
 c.hairStyle=choice(raw.hairStyle,styles,defaults.hairStyle);c.outfit=choice(raw.outfit,outfits,defaults.outfit);
 c.custom=Array.isArray(raw.custom)?raw.custom.slice(0,200).filter(x=>x&&typeof x==="object").map(x=>({key:str(x.key,"",200),value:str(x.value)})):[];
 c.attachments=Array.isArray(raw.attachments)?raw.attachments.slice(0,100).filter(x=>x&&typeof x==="object").map(x=>({id:id(x.id),assetId:str(x.assetId,"",100),slot:choice(x.slot,slots,"left-forearm"),scale:clamp(x.scale,.3,2,1),rotation:clamp(x.rotation,-180,180,0),surfaceAngle:clamp(x.surfaceAngle,-180,180,defaultSurfaceAngle(typeof x.slot==="string"?x.slot:"left-forearm")),verticalOffset:clamp(x.verticalOffset,-30,30,0),opacity:clamp(x.opacity,0,1,1)})):[];
 if(raw.avatar3d&&typeof raw.avatar3d==="object"&&typeof raw.avatar3d.id==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(raw.avatar3d.id)){
  const input=raw.avatar3d,expressions={},colors={};
  for(const name of ["happy","angry","sad","relaxed","surprised","blink","aa","ih","ou","ee","oh"])if(input.expressions?.[name]!==undefined)expressions[name]=clamp(input.expressions[name],0,1,0);
  for(const [key,value] of Object.entries(input.colors||{}))if(/^(0|[1-9][0-9]?)$/.test(key)&&/^#[0-9a-f]{6}$/i.test(value))colors[key]=value;
  c.avatar3d={id:input.id,name:str(input.name,"Avatar",200),expressions,colors};
 }
 return c;
}
function asset(raw={}){
 return {id:id(raw.id),name:str(raw.name,"New asset",200),type:choice(raw.type,["tattoo","piercing"],"tattoo"),design:choice(raw.design,["star","diamond","lines","image","stud","ring"],"star"),color:color(raw.color,"#323232"),image:typeof raw.image==="string"&&raw.image.length<=2000000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(raw.image)?raw.image:""};
}
// Relationships are independent, directed records; character IDs never depend on display names.
const relationshipTypes=["friend","family","partner","rival","mentor","colleague","ally","enemy","acquaintance","custom"];
const relationshipStatuses=["active","strained","distant","ended","unknown"];
function relationship(raw={}){
 return {id:id(raw.id),from:str(raw.from,"",100),to:str(raw.to,"",100),type:choice(raw.type,relationshipTypes,"acquaintance"),label:str(raw.label,"",200),reverseLabel:str(raw.reverseLabel,"",200),status:choice(raw.status,relationshipStatuses,"active"),closeness:clamp(raw.closeness,0,100,50),trust:clamp(raw.trust,-100,100,0),notes:str(raw.notes),events:Array.isArray(raw.events)?raw.events.slice(0,500).filter(x=>x&&typeof x==="object").map(x=>({id:id(x.id),date:str(x.date,"",100),title:str(x.title,"",200),notes:str(x.notes)})):[]};
}
function linked(state,characterId){return (state.links||[]).filter(r=>r.from===characterId||r.to===characterId);}
function addRelationship(state,raw){
 const r=relationship(raw),ids=new Set(state.characters.map(x=>x.id));
 if(r.from===r.to||!ids.has(r.from)||!ids.has(r.to))throw Error("Choose two different existing characters.");
 if((state.links||[]).some(x=>x.id===r.id))throw Error("Duplicate relationship identifier.");
 (state.links||=[]).push(r);return r;
}
function removeCharacter(state,characterId){
 state.characters=state.characters.filter(x=>x.id!==characterId);
 state.links=(state.links||[]).filter(x=>x.from!==characterId&&x.to!==characterId);
 if(state.active===characterId)state.active=state.characters[0]?.id||null;
}
function normalize(raw){
 if(!raw||raw.version!==1||!Array.isArray(raw.characters)||!Array.isArray(raw.assets))throw Error("Unsupported Persona library format.");
 const chars=raw.characters.slice(0,5000).filter(x=>x&&typeof x==="object").map(character), assets=raw.assets.slice(0,1000).filter(x=>x&&typeof x==="object").map(asset);
 if(new Set(chars.map(x=>x.id)).size!==chars.length||new Set(assets.map(x=>x.id)).size!==assets.length)throw Error("Duplicate identifiers in library.");
 const ids=new Set(assets.map(x=>x.id));for(const c of chars)c.attachments=c.attachments.filter(a=>ids.has(a.assetId));
 const charIds=new Set(chars.map(x=>x.id)),seen=new Set();
 const links=(Array.isArray(raw.links)?raw.links:[]).slice(0,20000).filter(x=>x&&typeof x==="object").map(relationship).filter(r=>{if(r.from===r.to||!charIds.has(r.from)||!charIds.has(r.to)||seen.has(r.id))return false;seen.add(r.id);return true;});
 return {version:1,characters:chars,assets,links,active:chars.some(c=>c.id===raw.active)?raw.active:chars[0]?.id||null};
}
function initial(){const c=character({name:"New character"});return {version:1,characters:[c],links:[],assets:[asset({name:"Geometric star",type:"tattoo",design:"star"}),asset({name:"Silver ring",type:"piercing",design:"ring",color:"#c1c6cd"})],active:c.id};}
let dbPromise;
function db(){return dbPromise||=new Promise((resolve,reject)=>{const req=indexedDB.open("persona-studio",1);req.onupgradeneeded=()=>req.result.createObjectStore("library");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function load(){const d=await db();return new Promise((resolve,reject)=>{const req=d.transaction("library").objectStore("library").get("state");req.onsuccess=()=>{try{resolve(req.result?normalize(req.result):initial());}catch(e){reject(e);}};req.onerror=()=>reject(req.error);});}
async function save(state){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction("library","readwrite");tx.objectStore("library").put(state,"state");tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("Save aborted"));});}
globalThis.PersonaModel={uid,character,asset,normalize,initial,load,save,slots,defaultSurfaceAngle,styles,eyeStyles,expressions,animePresets,relationshipTypes,relationshipStatuses,relationship,linked,addRelationship,removeCharacter,outfits,frames,cups,bands,cupToBust,bustToCup,bustMeasurements,presets,generate};
})();