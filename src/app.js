/* Persona workspace controller. */
(function(){
"use strict";
const M=globalThis.PersonaModel,$=id=>document.getElementById(id),renderer=new PersonaRenderer($("vector-sheet"));
let state,tab="appearance",assetEdit=null,saveChain=Promise.resolve(),revision=0,workspace="layered",selectedLink=null,graphFilter="all",graphScope="connected",avatarStudio=null,avatarPromise=null,avatarRequest=0;
const e=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const btn=(text,handler,cls)=>{const n=e("button",text,cls);n.type="button";n.addEventListener("click",handler);return n;};
const active=()=>state?.characters.find(c=>c.id===state.active);
function persist(){const v=++revision,snapshot=structuredClone(state);$("status").textContent="Saving…";saveChain=saveChain.catch(()=>{}).then(()=>M.save(snapshot)).then(()=>{if(v===revision)$("status").textContent="Saved locally";}).catch(err=>{if(v===revision)$("status").textContent="Save failed: "+err.message;});}
function download(name,blob){const url=URL.createObjectURL(blob),a=e("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function nameFile(s){return (s||"character").replace(/[^a-z0-9._-]+/gi,"-").slice(0,100);}
function field(parent,label,obj,key,config={},changed=()=>{persist();updatePreview();}){
 const wrap=e("label",undefined,"field"),title=e("span",label),out=e("output");wrap.append(title);
 let input;
 if(config.options){input=e("select");for(const v of config.options){const val=typeof v==="string"?v:v.value,txt=typeof v==="string"?v:v.label;const opt=e("option",txt);opt.value=val;input.append(opt);}}
 else if(config.type==="textarea")input=e("textarea");
 else{input=e("input");input.type=config.type||"text";if(config.min!==undefined)input.min=config.min;if(config.max!==undefined)input.max=config.max;if(config.step!==undefined)input.step=config.step;}
 input.value=obj[key]??"";if(config.type==="range"){title.append(out);out.textContent=input.value;}
 if(config.type==="text"||!config.type)input.maxLength=200; 
 input.addEventListener("input",()=>{const numeric=["range","number"].includes(config.type);if(numeric&&!Number.isFinite(input.valueAsNumber))return;let v=numeric?input.valueAsNumber:input.value;if(numeric){if(config.min!==undefined)v=Math.max(config.min,v);if(config.max!==undefined)v=Math.min(config.max,v);}obj[key]=v;out.textContent=v;changed();});
 if(config.type==="number")input.addEventListener("change",()=>input.value=obj[key]);
 wrap.append(input);parent.append(wrap);return input;
}
function updatePreview(){const c=active();if(workspace==="mesh"){refreshMesh();return;}if(workspace==="layered"){renderLayered();return;}$("preview-name").textContent=c?.name||"No character selected";renderer.set(c,state.assets);const b=$("mannequin");b.disabled=!c||c.age<18;b.textContent=renderer.mannequin?"Clothed view":"Form study";b.setAttribute("aria-pressed",String(renderer.mannequin));}
function illustrated(c){return !!c&&Number(c.age)>=18&&PersonaArt.active();}
function thumb(host,c,namespace){if(illustrated(c))host.replaceChildren(PersonaArt.canvas(c,"portrait",false,true));else host.innerHTML=PersonaLayers.portrait(c,state.assets,namespace);}
function list(){const chars=$("characters"),assets=$("assets"),q=$("search").value.toLowerCase();chars.replaceChildren();assets.replaceChildren();
 for(const c of state.characters.filter(x=>[x.name,x.world,x.species,x.ethnicity].join(" ").toLowerCase().includes(q))){
 const b=btn("",()=>{state.active=c.id;assetEdit=null;persist();render();},"entry"+(state.active===c.id&&!assetEdit?" active":""));const sw=e("span",undefined,"swatch portrait");thumb(sw,c,'library-'+chars.children.length);const t=e("span");t.append(e("strong",c.name||"Unnamed"),e("small",[c.world||c.species,M.linked(state,c.id).length+" links"].join(" · ")));b.append(sw,t);chars.append(b);}
 if(!chars.children.length)chars.append(e("p","No matching characters","empty"));
 for(const a of state.assets){const b=btn("",()=>{assetEdit=a.id;render();},"entry"+(assetEdit===a.id?" active":""));const sw=e("span",undefined,"swatch");sw.style.background=a.color;const t=e("span");t.append(e("strong",a.name||"Unnamed asset"),e("small",a.type+" · "+a.design));b.append(sw,t);assets.append(b);}
}
function renderEditor(){const parent=$("fields"),c=active(),a=state.assets.find(x=>x.id===assetEdit);parent.replaceChildren();$("tabs").hidden=!!a||!c;$("character-actions").hidden=!!a||!c;$("editor-title").textContent=a?"Asset editor":"Character editor";
 for(const b of $("tabs").querySelectorAll("button"))b.classList.toggle("active",b.dataset.tab===tab);
 if(a){assetEditor(parent,a);return;}if(!c){parent.append(e("p","Create a character to begin.","empty"));return;}
 const f=(label,key,opts)=>field(parent,label,c,key,opts,()=>{persist();updatePreview();if(["name","world","age","species","ethnicity","skin","hair","top"].includes(key))list();});
 const n=(label,key,min,max)=>f(label,key,{type:"number",min,max,step:1});
 const r=(label,key)=>f(label,key,{type:"range",min:0,max:100,step:1});
 if(workspace==="layered"&&illustrated(c)&&["appearance","body","wardrobe"].includes(tab)){
  const refresh=()=>{persist();renderLayered();const selected=$("characters").querySelector(".entry.active .portrait");if(selected)thumb(selected,c,"selected-thumb");};
  const f=(label,key)=>field(parent,label,c,key,{type:"color"},refresh);
  const rig=PersonaArt.supportsRig();const range=(label,key)=>field(parent,label,c,key,{type:"range",min:0,max:100,step:1},refresh);
  parent.append(e("p","Illustrated template: "+PersonaArt.title()+". "+(rig?"Shape and colour changes preserve the source artwork.":"This pack supports colour changes only."),"muted small"));
  if(tab==="appearance"){f("Skin colour","skin");f("Hair colour","hair");f("Eye colour","eyes");if(rig){range("Face width","faceWidth");range("Jaw width","jawWidth");range("Eye size","eyeSize");}parent.append(btn("Apply original illustration palette",()=>{Object.assign(c,PersonaArt.referencePalette());persist();render();}));}
  if(tab==="body"){field(parent,rig?"Height (cm · visual scale)":"Height (profile cm)",c,"height",{type:"number",min:60,max:300,step:1},refresh);field(parent,"Weight (profile kg)",c,"weight",{type:"number",min:10,max:500,step:1},refresh);if(rig){range("Build","build");range("Shoulder width","shoulders");range("Bust size (clothing fit)","bust");range("Waist width","waist");range("Hip width","hips");range("Leg length","legLength");parent.append(btn("Reset illustration shape",()=>{Object.assign(c,PersonaArt.rigDefaults);persist();render();}));}parent.append(e("p",rig?"Bounded 2D deformation keeps clothing and body aligned. Height and bust are illustrative fit controls, not physical measurements.":"Measurements are stored as character metadata; this art pack does not deform anatomy.","muted small"));}
  if(tab==="wardrobe"){f("Blouse colour","top");f("Skirt colour","bottom");f("Footwear colour","shoes");}
  return;
 }
 if(workspace==="layered"&&["appearance","body","wardrobe"].includes(tab)){
  const refresh=()=>{persist();renderLayered();const selected=$("characters").querySelector(".entry.active .portrait");if(selected)thumb(selected,c,"selected-thumb");};
  const f=(label,key,opts)=>field(parent,label,c,key,opts,refresh);
  const range=(label,key)=>f(label,key,{type:"range",min:0,max:100,step:1});
  if(tab==="appearance"){
   parent.append(e("p","Select independently authored art parts. The front and portrait use the same character.","muted small"));
   f("Skin colour","skin",{type:"color"});f("Eye shape","eyeStyle",{options:M.eyeStyles});range("Eye size","eyeSize");f("Eye colour","eyes",{type:"color"});f("Expression","expression",{options:M.expressions});f("Hair style","hairStyle",{options:M.styles});f("Hair colour","hair",{type:"color"});
  }
  if(tab==="body"){parent.append(e("p","The starter pack has three shared body and garment width variants. Existing measurements remain in the character profile.","muted small"));range("Build","build");f("Height (profile cm)","height",{type:"number",min:60,max:300,step:1});f("Weight (profile kg)","weight",{type:"number",min:10,max:500,step:1});}
  if(tab==="wardrobe"){f("Outfit","outfit",{options:M.outfits});f("Top colour","top",{type:"color"});f("Bottom colour","bottom",{type:"color"});f("Shoe colour","shoes",{type:"color"});}
  return;
 }
 if(tab==="identity"){f("Name","name");n("Age","age",0,10000);f("Pronouns","pronouns");f("Gender","gender");f("Ethnicity / heritage","ethnicity");f("Species","species");f("World / setting","world");f("Occupation","occupation");}
 if(tab==="body"){f("Body frame","frame",{options:[{value:"feminine",label:"Feminine"},{value:"neutral",label:"Neutral"},{value:"masculine",label:"Masculine"}]});n("Height (cm)","height",60,300);n("Weight (kg)","weight",10,500);r("Build","build");r("Muscle tone","muscleTone");r("Leg length","legLength");r("Arm length","armLength");r("Shoulder width","shoulders");r("Hip width","hips");r("Waist width","waist");if(c.age>=18){
 const sizing=e("div",undefined,"asset-box");sizing.append(e("strong","Bust & EU bra size"));
 const measurement=e("p",undefined,"small");const updateFit=()=>{const m=M.bustMeasurements(c);measurement.textContent=c.band+m.cup+" · Approx. "+m.underbust+" cm underbust / "+m.bust+" cm bust";persist();updatePreview();};
 field(sizing,"EU band size",c,"band",{options:M.bands},updateFit);
 const cup={value:M.bustToCup(c.bust)};
 const cupSelect=field(sizing,"EU cup size",cup,"value",{options:M.cups},()=>{c.bust=M.cupToBust(cup.value);updateFit();renderEditor();});
 field(sizing,"Bust size",c,"bust",{type:"range",min:0,max:100,step:1},()=>{cupSelect.value=M.bustToCup(c.bust);updateFit();});
 field(sizing,"Garment support (relaxed to firm)",c,"support",{type:"range",min:0,max:100,step:1},()=>{persist();updatePreview();});
 const m=M.bustMeasurements(c);measurement.textContent=c.band+m.cup+" · Approx. "+m.underbust+" cm underbust / "+m.bust+" cm bust";sizing.append(measurement,e("p","Band and cup affect fitted clothing width and profile. Lower support gives a lower, softer silhouette; higher support raises the fitted contour. Estimates are illustrative, not a measured bra fit.","muted small"));parent.append(sizing);
 }}
 if(tab==="appearance"){parent.append(e("p","Build the illustration first, then refine the body and wardrobe.","muted small"));r("Face width","faceWidth");r("Jaw width","jawWidth");r("Lip shape","lipShape");r("Nose size","noseSize");r("Eye size","eyeSize");for(const [label,key] of [["Skin tone","skin"],["Hair colour","hair"],["Eye colour","eyes"]])f(label,key,{type:"color"});f("Hairstyle","hairStyle",{options:M.styles});
 parent.append(e("h3","Anime style"));
 const presetBox=e("div",undefined,"asset-box"),presetPick={value:"Classic"};
 field(presetBox,"Illustration preset",presetPick,"value",{options:Object.keys(M.animePresets)},()=>{});
 presetBox.append(btn("Apply illustration preset",()=>{Object.assign(c,M.animePresets[presetPick.value]);persist();updatePreview();renderEditor();}));
 parent.append(presetBox);
 r("Anime intensity","animeIntensity");f("Eye shape","eyeStyle",{options:M.eyeStyles});r("Eye tilt","eyeTilt");r("Iris size","irisSize");r("Lash intensity","lashIntensity");r("Eye shine","shine");r("Chin sharpness","chinSharpness");r("Hair volume","hairVolume");f("Expression","expression",{options:M.expressions});}
 if(tab==="wardrobe"){f("Outfit preset","outfit",{options:M.outfits});for(const [label,key] of [["Top","top"],["Trousers","bottom"],["Shoes","shoes"]])f(label,key,{type:"color"});parent.append(e("p","Outfit presets remain clothed at every camera angle.","muted small"));}
 if(tab==="lore"){for(const [label,key] of [["Biography","bio"],["Personality","personality"],["Legacy relationship notes","relationships"],["Notes","notes"]])f(label,key,{type:"textarea"});parent.append(e("h3","Custom attributes"));for(const attr of c.custom){const box=e("div",undefined,"asset-box");field(box,"Field name",attr,"key");field(box,"Value",attr,"value",{type:"textarea"});box.append(btn("Remove field",()=>{c.custom=c.custom.filter(x=>x!==attr);persist();renderEditor();},"danger"));parent.append(box);}parent.append(btn("+ Custom field",()=>{c.custom.push({key:"",value:""});persist();renderEditor();}));}
 if(tab==="attachments"){const picker=e("select");picker.setAttribute("aria-label","Choose reusable asset");for(const x of state.assets){const o=e("option",x.name+" ("+x.type+")");o.value=x.id;picker.append(o);}const add=btn("Attach selected asset",()=>{const x=state.assets.find(a=>a.id===picker.value);if(!x)return;c.attachments.push({id:M.uid(),assetId:x.id,slot:x.type==="piercing"?"left-ear":"left-forearm",scale:1,rotation:0,surfaceAngle:M.defaultSurfaceAngle(x.type==="piercing"?"left-ear":"left-forearm"),verticalOffset:0,opacity:1});persist();updatePreview();renderEditor();},"primary");add.disabled=!state.assets.length;parent.append(picker,add);
 for(const att of c.attachments){const x=state.assets.find(a=>a.id===att.assetId);if(!x)continue;const box=e("div",undefined,"asset-box");box.append(e("strong",x.name));field(box,"Placement",att,"slot",{options:M.slots},()=>{att.surfaceAngle=M.defaultSurfaceAngle(att.slot);att.verticalOffset=0;persist();updatePreview();renderEditor();});if(x.type==="tattoo"){if(att.surfaceAngle===undefined)att.surfaceAngle=M.defaultSurfaceAngle(att.slot);if(att.verticalOffset===undefined)att.verticalOffset=0;field(box,"Surface angle (front / outer / back)",att,"surfaceAngle",{type:"range",min:-180,max:180,step:1});field(box,"Position along body part",att,"verticalOffset",{type:"range",min:-30,max:30,step:1});box.append(e("p","0° front · 90° outer side · ±180° back · −90° inner side. The design is foreshortened or hidden in other views.","small muted"));}field(box,"Scale",att,"scale",{type:"range",min:.3,max:2,step:.05});field(box,"Rotation",att,"rotation",{type:"range",min:-180,max:180,step:1});field(box,"Opacity",att,"opacity",{type:"range",min:0,max:1,step:.05});box.append(btn("Detach",()=>{c.attachments=c.attachments.filter(y=>y!==att);persist();updatePreview();renderEditor();},"danger"));parent.append(box);}}
}
function assetEditor(parent,a){const refresh=()=>{persist();list();updatePreview();};field(parent,"Asset name",a,"name",{},refresh);field(parent,"Type",a,"type",{options:["tattoo","piercing"]},()=>{a.design=a.type==="tattoo"?"star":"stud";refresh();renderEditor();});field(parent,"Design",a,"design",{options:a.type==="tattoo"?["star","diamond","lines","image"]:["stud","ring"]},()=>{refresh();renderEditor();});field(parent,"Colour",a,"color",{type:"color"},refresh);
 if(a.type==="tattoo"&&a.design==="image"){const box=e("div",undefined,"asset-box");if(a.image){const img=e("img");img.src=a.image;img.alt="Tattoo design";box.append(img);}const upload=e("input");upload.type="file";upload.accept="image/png,image/jpeg,image/webp";upload.setAttribute("aria-label","Import tattoo image");upload.addEventListener("change",()=>{const f=upload.files[0];if(!f)return;if(!["image/png","image/jpeg","image/webp"].includes(f.type)||f.size>1400000){alert("Use PNG, JPEG or WebP under 1.4 MB.");return;}const reader=new FileReader();reader.onload=()=>{a.image=reader.result;refresh();renderEditor();};reader.onerror=()=>alert("Unable to read image.");reader.readAsDataURL(f);});box.append(upload,e("p","Transparent PNG or WebP works best.","small muted"));parent.append(box);}
 const count=state.characters.filter(c=>c.attachments.some(x=>x.assetId===a.id)).length;parent.append(e("p","Used by "+count+" character(s). Changes apply to all linked characters.","muted small"),btn("Return to character",()=>{assetEdit=null;render();}),btn("Delete asset",()=>{if(!confirm("Delete this asset and remove all of its attachments?"))return;state.assets=state.assets.filter(x=>x.id!==a.id);for(const c of state.characters)c.attachments=c.attachments.filter(x=>x.assetId!==a.id);assetEdit=null;persist();render();},"danger"));
}
function characterName(id){return state.characters.find(c=>c.id===id)?.name||"Unknown";}
let layeredView="front";
function renderLayered(){
 const c=active(),status=$("layer-status");$("layer-name").textContent=c?.name||"No character selected";
 if(!c){$("layer-full").replaceChildren();$("layer-portrait").replaceChildren();status.textContent="Create a character to begin.";return;}
 $("layer-toggle-pack").hidden=!PersonaArt.hasPack();$("layer-toggle-pack").textContent=PersonaArt.active()?"Use starter vector pack":"Use illustrated template";
 $("layer-svg").hidden=illustrated(c);
 if(illustrated(c)){
  $("layer-full").replaceChildren(PersonaArt.canvas(c,"front"));
  $("layer-portrait").replaceChildren(PersonaArt.canvas(c,"portrait"));
  status.textContent=PersonaArt.title()+" · "+(PersonaArt.supportsRig()?"Parametric illustration":"Illustrated template")+" · six colour regions · front and portrait";
  $("layer-pack-note").textContent=PersonaArt.supportsRig()?"Live proportion controls use the same artwork for full body, portrait and export. Hairstyle, outfit swapping, pose and decal placement still require new art layers.":"Fixed illustrated artwork; shape, hairstyle, outfit replacement and decal placement are not yet supported by this pack. Character metadata and reusable assets remain saved.";
  return;
 }
 $("layer-pack-note").textContent="Core Anime starter pack · local browser composition · separate art layers for front and portrait. Side and rear packs are not yet available.";
 const v=PersonaLayers.recipe(c);
 $("layer-full").innerHTML=PersonaLayers.compose(c,state.assets,{namespace:"main-layer"});
 $("layer-portrait").innerHTML=PersonaLayers.compose(c,state.assets,{view:"portrait",namespace:"portrait-layer"});
 status.textContent="Core Anime · "+v.bodyPreset+" build · "+c.hairStyle+" · "+c.outfit+" · Front and portrait";
}
async function exportLayer(format,view){
 const c=active();if(!c)return;
 try{
  if(illustrated(c)){if(format!=="png")throw Error("Illustrated artwork exports as PNG.");const canvas=PersonaArt.canvas(c,view);const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob)throw Error("PNG export failed.");download(nameFile(c.name)+"-"+view+".png",blob);return;}
  const svg=PersonaLayers.compose(c,state.assets,{view,transparent:true,namespace:"export"});
  const name=nameFile(c.name)+"-"+view;
  if(format==="svg"){download(name+".svg",new Blob([svg],{type:"image/svg+xml"}));return;}
  const url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));
  try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement("canvas");canvas.width=img.naturalWidth*3;canvas.height=img.naturalHeight*3;canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob)throw Error("PNG conversion failed.");download(name+".png",blob);}finally{URL.revokeObjectURL(url);}
 }catch(err){alert("Export failed: "+err.message);}
}
let generationBusy=false;
const generationKeys=["height","build","shoulders","legLength","skin","hairStyle","hair","hairVolume","eyeStyle","eyeSize","eyes","jawWidth","noseSize","lipShape","outfit","top","bottom"];
const localGenerator=()=>["127.0.0.1","localhost"].includes(location.hostname)&&location.port==="8765";
function avatarParameters(){
 const parent=$("avatar-parameters"),c=active();parent.replaceChildren();
 $("avatar-generate").disabled=!c||generationBusy||!localGenerator();
 $("generation-status").textContent=localGenerator()?"Change parameters, then generate a fresh rigged avatar.":"The generator needs the local Persona service. GitHub Pages cannot run Blender.";
 if(!c){parent.append(e("p","Create a character first.","muted"));return;}
 const changed=()=>{persist();$("generation-status").textContent="Parameters saved. Generate to update the 3D model.";};
 const f=(label,key,opts)=>field(parent,label,c,key,opts,changed);
 const range=(label,key)=>f(label,key,{type:"range",min:0,max:100,step:1});
 parent.append(e("h3","Character parameters"));
 f("Height (cm)","height",{type:"number",min:100,max:250,step:1});range("Build","build");range("Shoulder width","shoulders");range("Leg length","legLength");
 f("Skin colour","skin",{type:"color"});f("Hair style","hairStyle",{options:M.styles.filter(x=>x!=="bald")});f("Hair colour","hair",{type:"color"});range("Hair volume","hairVolume");
 f("Eye shape","eyeStyle",{options:M.eyeStyles});range("Eye size","eyeSize");f("Eye colour","eyes",{type:"color"});range("Jaw shape","jawWidth");range("Nose size","noseSize");range("Lip shape","lipShape");
 f("Outfit","outfit",{options:M.outfits});f("Top colour","top",{type:"color"});f("Bottom colour","bottom",{type:"color"});
 parent.append(e("p","The current provider approximates unsupported hairstyles and uses fitted tops and trousers. Other legacy sliders are not mapped yet.","muted small"));
}
async function generateAvatar(){
 if(generationBusy||!localGenerator())return;
 const character=active();if(!character)return;
 generationBusy=true;$("avatar-generate").disabled=true;
 $("generation-status").textContent="Generating model from saved parameters…";
 try{
  const parameters=Object.fromEntries(generationKeys.map(k=>[k,character[k]]));
  const result=await fetch("/api/avatar/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(parameters)});
  if(!result.ok){let detail;try{detail=(await result.json()).error;}catch{}throw Error(detail||"Generation service returned "+result.status);}
  const blob=await result.blob();
  if(active()!==character||workspace!=="avatar"){throw Error("Character or workspace changed. Generate again on the selected character.");}
  if(!avatarStudio)await openAvatar();
  if(!avatarStudio||active()!==character||workspace!=="avatar")throw Error("Character changed.");
  await avatarStudio.importFile(new File([blob],"persona-generated.vrm",{type:"model/gltf-binary"}));
  if(active()===character&&workspace==="avatar")$("generation-status").textContent="Generated avatar saved locally.";
 }catch(err){$("generation-status").textContent="Generation failed: "+err.message;}
 finally{generationBusy=false;$("avatar-generate").disabled=!active()||!localGenerator();}
}
async function openAvatar(){
 avatarParameters();
 const seq=++avatarRequest;
 try{
  avatarPromise||=import("./studio3d.mjs").then(({AvatarStudio})=>avatarStudio=new AvatarStudio($("avatar-stage"),$("avatar-status"),$("avatar-fields"),persist)).catch(e=>{avatarPromise=null;throw e;});
  const engine=await avatarPromise;if(seq!==avatarRequest||workspace!=="avatar")return;
  engine.visible=true;engine.setMotionEnabled($("mesh-secondary-motion").checked);await engine.select(active());if(seq===avatarRequest&&workspace==="avatar")engine.show();
 }catch(e){if(seq===avatarRequest)$("avatar-status").textContent="3D studio unavailable: "+e.message;}
}
let meshEngine=null,meshPromise=null,meshRequest=0,meshFrame=null;
async function refreshMesh(){
 const seq=++meshRequest;
 try{
  meshPromise||=import("./mesh-studio.mjs?v=4.4.0").then(({MeshStudio})=>meshEngine=new MeshStudio($("mesh-stage"),$("mesh-status"))).catch(err=>{meshPromise=null;throw err;});
  const engine=await meshPromise;if(seq!==meshRequest||workspace!=="mesh")return;
  engine.visible=true;await engine.select(active());
 }catch(err){if(seq===meshRequest)$("mesh-status").textContent="3D unavailable: "+err.message;}
}
function meshParameters(){
 const parent=$("mesh-fields"),c=active();parent.replaceChildren();
 if(!c||Number(c.age)<18){parent.append(e("p","Select an adult character.","muted"));return;}
 const change=()=>{persist();if(meshFrame)clearTimeout(meshFrame);meshFrame=setTimeout(()=>{meshFrame=null;refreshMesh();},90);};
 const range=(label,key)=>field(parent,label,c,key,{type:"range",min:0,max:100,step:1},change);
 const color=(label,key)=>field(parent,label,c,key,{type:"color"},change);
 parent.append(e("h3","Proportions"));
 field(parent,"Height (cm)",c,"height",{type:"number",min:140,max:210,step:1},change);
 for(const [label,key] of [["Build","build"],["Shoulders","shoulders"],["Bust / chest fit","bust"],["Waist","waist"],["Hips","hips"],["Leg length","legLength"],["Arm length","armLength"]])range(label,key);
 parent.append(e("h3","Head and hair"));
 for(const [label,key] of [["Anime stylization","animeIntensity"],["Face width","faceWidth"],["Jaw width","jawWidth"],["Eye size","eyeSize"],["Hair volume","hairVolume"]])range(label,key);
 field(parent,"Hair silhouette",c,"hairStyle",{options:M.styles},change);
 for(const [label,key] of [["Skin","skin"],["Hair","hair"],["Eyes","eyes"],["Top","top"],["Trousers","bottom"],["Shoes","shoes"]])color(label,key);
 parent.append(e("p","Continuous clothed shell with shared topology. Hair, head and fingers remain separate detail meshes. Proportion edits rebuild the surface locally.","muted small"));
}
function switchWorkspace(next){workspace=next;document.querySelectorAll("[data-workspace]").forEach(b=>{b.classList.toggle("active",b.dataset.workspace===next);b.setAttribute("aria-pressed",String(b.dataset.workspace===next));});$("mesh-workspace").hidden=next!=="mesh";if(next!=="mesh"){meshRequest++;if(meshEngine){meshEngine.seq++;meshEngine.hide();}}$("layer-workspace").hidden=next!=="layered";$("studio-workspace").hidden=next!=="studio";$("editor-workspace").hidden=!["studio","layered"].includes(next);$("relationship-workspace").hidden=next!=="relationships";$("avatar-workspace").hidden=next!=="avatar";$("app-main").classList.toggle("relationship-mode",!["studio","layered"].includes(next));if(next!=="avatar"){avatarRequest++;if(avatarStudio){avatarStudio.visible=false;avatarStudio.hide();}}if(next==="mesh"){meshParameters();refreshMesh();}else if(next==="relationships")renderRelationships();else if(next==="avatar")openAvatar();else{renderEditor();updatePreview();}}
function renderRelationships(){
 const host=$("relationship-graph"),details=$("relationship-details"),rows=$("relationship-list"),focus=active();
 host.replaceChildren();details.replaceChildren();rows.replaceChildren();
 $("link-count").textContent=state.links.length+" relationships · "+state.characters.length+" characters";
 const subset=state.links.filter(r=>(graphFilter==="all"||r.type===graphFilter)&&(graphScope==="all"||!focus||r.from===focus.id||r.to===focus.id));
 const names=new Set(graphScope==='all'&&graphFilter==='all'?state.characters.map(c=>c.id):subset.flatMap(r=>[r.from,r.to]));if(focus)names.add(focus.id);
 const graphCharacters=state.characters.filter(c=>names.has(c.id)).slice(0,80);
 const point=new Map(),W=900,H=Math.max(460,Math.ceil(graphCharacters.length/12)*340);
 const center=focus&&graphCharacters.find(x=>x.id===focus.id);
 if(center)point.set(center.id,[W/2,H/2]);
 const others=graphCharacters.filter(x=>x.id!==center?.id);
 others.forEach((c,i)=>{const ring=Math.floor(i/12),base=ring*12,count=Math.min(12,others.length-base),angle=(i-base)*2*Math.PI/count-Math.PI/2,rx=170+ring*75,ry=135+ring*75;point.set(c.id,[W/2+Math.cos(angle)*Math.min(rx,W/2-85),H/2+Math.sin(angle)*Math.min(ry,H/2-65)]);});
 const NS="http://www.w3.org/2000/svg",sv=(tag,attrs={},text)=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;};
 const svg=sv("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":"Character relationship network"});
 const palette={friend:"#80d9b6",family:"#b5a4ff",partner:"#f39cae",rival:"#edc275",mentor:"#78c9ee",colleague:"#a7b6d5",ally:"#89cfb0",enemy:"#ec8585",acquaintance:"#a1a1b6",custom:"#ddb4ed"};
 for(const r of subset){const p=point.get(r.from),q=point.get(r.to);if(!p||!q)continue;const line=sv("line",{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:palette[r.type], "stroke-width":selectedLink===r.id?5:1.5+r.closeness/45,"stroke-opacity":selectedLink===r.id?1:.62,"stroke-dasharray":r.status==="ended"?"7 5":"none"});line.append(sv("title",{},characterName(r.from)+" → "+characterName(r.to)+": "+(r.label||r.type)));line.style.cursor="pointer";line.onclick=()=>{selectedLink=r.id;renderRelationships();};svg.append(line);}
 for(const c of graphCharacters){const p=point.get(c.id),g=sv("g",{transform:"translate("+p[0]+" "+p[1]+")",tabindex:0,role:"button","aria-label":"Focus "+c.name});g.style.cursor="pointer";g.append(sv("circle",{r:30,fill:c.top,stroke:c.id===focus?.id?"#f1b6e5":"#a5a4cb","stroke-width":c.id===focus?.id?4:2}),sv("text",{y:5,"text-anchor":"middle",fill:"#ffffff","font-size":15,"font-weight":700},c.name.slice(0,2).toUpperCase()),sv("text",{y:48,"text-anchor":"middle",fill:"#eee9ff","font-size":12},c.name.length>22?c.name.slice(0,20)+"…":c.name));const select=()=>{state.active=c.id;assetEdit=null;persist();render();};g.onclick=select;g.onkeydown=ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();select();}};svg.append(g);}
 if(graphCharacters.length)host.append(svg);else host.append(e("p","Create characters to start your network.","empty"));
 if(names.size>80)host.append(e("p","Showing the first 80 nodes. Use filters to narrow the graph.","muted small"));
 for(const r of subset){const b=btn("",()=>{selectedLink=r.id;renderRelationships();},"relation-row"+(selectedLink===r.id?" active":""));const icon=e("span",undefined,"relation-dot");icon.style.background=palette[r.type];const label=e("span");label.append(e("strong",characterName(r.from)+" → "+characterName(r.to)),e("small",(r.label||r.type)+" · "+r.status+" · closeness "+r.closeness));b.append(icon,label);rows.append(b);}
 if(!subset.length)rows.append(e("p","No matching relationships. Add one to begin.","empty"));
 const r=state.links.find(x=>x.id===selectedLink);
 if(!r){details.append(e("h3","Relationship dossier"),e("p","Select a connection or create a new relationship.","muted"));return;}
 details.append(e("h3",characterName(r.from)+" → "+characterName(r.to)));
 const change=()=>{persist();renderRelationships();};
 // Rebuild only on committed changes; keep typing and sliders focused.
 const save=()=>persist();
 const options=state.characters.map(c=>({value:c.id,label:c.name||"Unnamed"}));
 for(const [label,key] of [["From","from"],["To","to"]]){const before=r[key];field(details,label,r,key,{options},()=>{if(r.from===r.to){r[key]=before;}change();});}
 field(details,"Relationship type",r,"type",{options:M.relationshipTypes},change);
 field(details,"Their role",r,"label",{},save);field(details,"Reciprocal role",r,"reverseLabel",{},save);
 field(details,"Status",r,"status",{options:M.relationshipStatuses},change);
 field(details,"Closeness",r,"closeness",{type:"range",min:0,max:100,step:1},save);
 field(details,"Trust / distrust",r,"trust",{type:"range",min:-100,max:100,step:1},save);
 field(details,"Shared history / notes",r,"notes",{type:"textarea"},save);
 details.append(e("h3","Relationship timeline"));
 for(const event of r.events){const box=e("div",undefined,"asset-box");field(box,"Date / story chapter",event,"date",{},save);field(box,"Milestone",event,"title",{},save);field(box,"Details",event,"notes",{type:"textarea"},save);box.append(btn("Remove milestone",()=>{r.events=r.events.filter(x=>x!==event);change();},"danger"));details.append(box);}
 details.append(btn("+ Add milestone",()=>{r.events.push({id:M.uid(),date:"",title:"New event",notes:""});change();}),btn("Refresh graph",renderRelationships),btn("Delete relationship",()=>{if(!confirm("Delete this relationship and its timeline?"))return;state.links=state.links.filter(x=>x!==r);selectedLink=null;change();},"danger"));
}
function newRelationship(){const c=active(),other=state.characters.find(x=>x.id!==c?.id);if(!c||!other){alert("Create at least two characters first.");return;}const r=M.addRelationship(state,{from:c.id,to:other.id});selectedLink=r.id;graphScope="all";$("graph-scope").value="all";persist();renderRelationships();}
function render(){list();renderEditor();if(workspace==="mesh")meshParameters();updatePreview();if(workspace==="relationships")renderRelationships();else if(workspace==="avatar")openAvatar();}
function init(){
 const picker=$("generation-preset");for(const p of ["Random",...Object.keys(M.presets)]){const o=e("option",p);o.value=p;picker.append(o);}
 $("generate").onclick=()=>{const c=M.generate(picker.value);state.characters.push(c);state.active=c.id;assetEdit=null;tab="appearance";persist();render();};
 $("mannequin").onclick=()=>{renderer.setMannequin(!renderer.mannequin);updatePreview();};
 $("new").onclick=()=>{const c=M.character();state.characters.push(c);state.active=c.id;assetEdit=null;tab="appearance";persist();render();};
 $("new-asset").onclick=()=>{const a=M.asset();state.assets.push(a);assetEdit=a.id;persist();render();};
 $("duplicate").onclick=()=>{const c=active();if(!c)return;const d=M.character({...structuredClone(c),id:M.uid(),name:c.name+" (copy)",attachments:c.attachments.map(x=>({...x,id:M.uid()}))});state.characters.push(d);state.active=d.id;persist();render();};
 $("remove").onclick=()=>{const c=active();if(!c||!confirm("Delete "+c.name+"?"))return;M.removeCharacter(state,c.id);selectedLink=null;persist();render();};
 $("search").oninput=list;$("tabs").onclick=ev=>{const t=ev.target.closest("[data-tab]");if(t){tab=t.dataset.tab;renderEditor();}};
 const updateZoom=()=>{$("zoom-readout").textContent=Math.round(renderer.zoom*100)+"%";};
 document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{renderer.setView(b.dataset.view);document.querySelectorAll("[data-view]").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b));});$("sheet-scroll").scrollTo(0,0);updateZoom();});
 $("zoom-in").onclick=()=>{renderer.setZoom(renderer.zoom*1.25);updateZoom();};
 $("zoom-out").onclick=()=>{renderer.setZoom(renderer.zoom/1.25);updateZoom();};
 $("zoom-reset").onclick=()=>{renderer.setZoom(1);$("sheet-scroll").scrollTo(0,0);updateZoom();};
 $("sheet-scroll").addEventListener("wheel",ev=>{if(!ev.ctrlKey&&!ev.metaKey)return;ev.preventDefault();renderer.setZoom(renderer.zoom*Math.exp(-ev.deltaY*.003));updateZoom();},{passive:false});
 $("guides").onchange=ev=>renderer.setGuides(ev.target.checked);
 const saveSVG=transparent=>{const c=active();if(!c)return;download(nameFile(c.name)+"-"+renderer.view+(transparent?"-transparent":"")+".svg",new Blob([renderer.exportSVG(transparent)],{type:"image/svg+xml"}));};
 $("export-svg").onclick=()=>saveSVG(false);
 $("export-transparent").onclick=()=>saveSVG(true);
 $("export-image").onclick=async()=>{const c=active();if(!c)return;const url=URL.createObjectURL(new Blob([renderer.exportSVG()],{type:"image/svg+xml"}));try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement("canvas");canvas.width=img.naturalWidth*3;canvas.height=img.naturalHeight*3;const ctx=canvas.getContext("2d");ctx.drawImage(img,0,0,canvas.width,canvas.height);const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob)throw Error("PNG conversion failed");download(nameFile(c.name)+"-"+renderer.view+".png",blob);}catch(err){alert("PNG export failed: "+err.message);}finally{URL.revokeObjectURL(url);}};
 $("backup").onclick=()=>download("persona-library-"+new Date().toISOString().slice(0,10)+".json",new Blob([JSON.stringify(state,null,2)],{type:"application/json"}));
 $("restore").onclick=()=>$("import-file").click();$("import-file").onchange=async()=>{const input=$("import-file"),f=input.files[0];input.value="";if(!f)return;try{if(f.size>100*1024*1024)throw Error("Backup exceeds 100 MB.");const next=M.normalize(JSON.parse(await f.text()));if(!confirm("Replace this browser library with "+next.characters.length+" characters and "+next.assets.length+" assets? Export your current library first if needed."))return;state=next;assetEdit=null;persist();render();}catch(err){alert("Import failed: "+err.message);}};
 document.querySelectorAll("[data-workspace]").forEach(b=>b.onclick=()=>switchWorkspace(b.dataset.workspace));
 const typePicker=$("graph-type");for(const type of ["all",...M.relationshipTypes]){const option=e("option",type==="all"?"All relationship types":type);option.value=type;typePicker.append(option);}
 typePicker.onchange=()=>{graphFilter=typePicker.value;renderRelationships();};$("graph-scope").onchange=()=>{graphScope=$("graph-scope").value;renderRelationships();};$("new-link").onclick=newRelationship;
 document.querySelectorAll("[data-mesh-view]").forEach(b=>b.onclick=()=>{meshEngine?.view(b.dataset.meshView);document.querySelectorAll("[data-mesh-view]").forEach(x=>x.classList.toggle("active",x===b));});
 $("mesh-motion").onclick=()=>meshEngine?.previewMotion();
 $("mesh-secondary-motion").onchange=ev=>meshEngine?.setMotionEnabled(ev.target.checked);
 $("mesh-png").onclick=async()=>{try{if(!meshEngine)throw Error("Open a character first.");download(nameFile(active()?.name)+"-mesh.png",await meshEngine.png());}catch(err){alert(err.message);}};
 $("avatar-generate").onclick=generateAvatar;
 $("avatar-import").onclick=()=>$("avatar-file").click();
 $("avatar-file").onchange=async()=>{const file=$("avatar-file").files[0];$("avatar-file").value="";if(!file)return;try{if(!avatarStudio)await openAvatar();if(!avatarStudio)throw Error("3D studio unavailable");await avatarStudio.importFile(file);}catch(e){$("avatar-status").textContent="Import failed: "+e.message;}};
 document.querySelectorAll("[data-avatar-view]").forEach(b=>b.onclick=()=>{avatarStudio?.setView(b.dataset.avatarView);document.querySelectorAll("[data-avatar-view]").forEach(x=>x.classList.toggle("active",x===b));});
 $("avatar-png").onclick=async()=>{try{if(!avatarStudio)throw Error("Open a model first.");download(nameFile(active()?.name)+"-3d.png",await avatarStudio.screenshot());}catch(e){alert(e.message);}};
 $("avatar-source").onclick=async()=>{try{if(!avatarStudio)throw Error("Open a model first.");const data=await avatarStudio.exportModel();download(data.name,data.blob);}catch(e){alert(e.message);}};
 $("layer-import-pack").onclick=()=>$("layer-pack-file").click();
 $("layer-pack-file").onchange=async()=>{const file=$("layer-pack-file").files[0];$("layer-pack-file").value="";if(!file)return;try{$("layer-status").textContent="Installing local illustration pack…";await PersonaArt.install(file);render();}catch(err){$("layer-status").textContent="Pack import failed: "+err.message;}};
 $("layer-toggle-pack").onclick=()=>{PersonaArt.toggle();render();};
 $("layer-png").onclick=()=>exportLayer("png","front");
 $("layer-svg").onclick=()=>exportLayer("svg","front");
 $("layer-portrait-png").onclick=()=>exportLayer("png","portrait");
 render();switchWorkspace("layered");}
M.load().then(async s=>{state=s;try{await PersonaArt.load();}catch(err){console.warn("Illustrated pack unavailable",err);}init();persist();}).catch(err=>{$("status").textContent="Library unavailable: "+err.message;document.querySelectorAll("button").forEach(b=>b.disabled=true);});
})();