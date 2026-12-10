/* Persona workspace controller. */
(function(){
"use strict";
const M=globalThis.PersonaModel,$=id=>document.getElementById(id),renderer=new PersonaRenderer($("vector-sheet"));
let state,tab="identity",assetEdit=null,saveChain=Promise.resolve(),revision=0;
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
function updatePreview(){const c=active();$("preview-name").textContent=c?.name||"No character selected";renderer.set(c,state.assets);const b=$("mannequin");b.disabled=!c||c.age<18;b.textContent=renderer.mannequin?"Clothed view":"Form study";b.setAttribute("aria-pressed",String(renderer.mannequin));}
function list(){const chars=$("characters"),assets=$("assets"),q=$("search").value.toLowerCase();chars.replaceChildren();assets.replaceChildren();
 for(const c of state.characters.filter(x=>[x.name,x.world,x.species,x.ethnicity].join(" ").toLowerCase().includes(q))){
 const b=btn("",()=>{state.active=c.id;assetEdit=null;persist();render();},"entry"+(state.active===c.id&&!assetEdit?" active":""));const sw=e("span",undefined,"swatch");sw.style.background="linear-gradient(145deg,"+c.hair+" 30%,"+c.skin+" 30% 64%,"+c.top+" 64%)";const t=e("span");t.append(e("strong",c.name||"Unnamed"),e("small",[c.age+" yrs",c.world||c.species].join(" · ")));b.append(sw,t);chars.append(b);}
 if(!chars.children.length)chars.append(e("p","No matching characters","empty"));
 for(const a of state.assets){const b=btn("",()=>{assetEdit=a.id;render();},"entry"+(assetEdit===a.id?" active":""));const sw=e("span",undefined,"swatch");sw.style.background=a.color;const t=e("span");t.append(e("strong",a.name||"Unnamed asset"),e("small",a.type+" · "+a.design));b.append(sw,t);assets.append(b);}
}
function renderEditor(){const parent=$("fields"),c=active(),a=state.assets.find(x=>x.id===assetEdit);parent.replaceChildren();$("tabs").hidden=!!a||!c;$("character-actions").hidden=!!a||!c;$("editor-title").textContent=a?"Asset editor":"Character editor";
 for(const b of $("tabs").querySelectorAll("button"))b.classList.toggle("active",b.dataset.tab===tab);
 if(a){assetEditor(parent,a);return;}if(!c){parent.append(e("p","Create a character to begin.","empty"));return;}
 const f=(label,key,opts)=>field(parent,label,c,key,opts,()=>{persist();updatePreview();if(["name","world","age","species","ethnicity","skin","hair","top"].includes(key))list();});
 const n=(label,key,min,max)=>f(label,key,{type:"number",min,max,step:1});
 const r=(label,key)=>f(label,key,{type:"range",min:0,max:100,step:1});
 if(tab==="identity"){f("Name","name");n("Age","age",0,10000);f("Pronouns","pronouns");f("Gender","gender");f("Ethnicity / heritage","ethnicity");f("Species","species");f("World / setting","world");f("Occupation","occupation");}
 if(tab==="appearance"){f("Body frame","frame",{options:[{value:"feminine",label:"Feminine"},{value:"neutral",label:"Neutral"},{value:"masculine",label:"Masculine"}]});n("Height (cm)","height",60,300);n("Weight (kg)","weight",10,500);r("Build","build");r("Muscle tone","muscleTone");r("Leg length","legLength");r("Arm length","armLength");r("Shoulder width","shoulders");r("Hip width","hips");r("Waist width","waist");if(c.age>=18){
 const sizing=e("div",undefined,"asset-box");sizing.append(e("strong","Bust & EU bra size"));
 const measurement=e("p",undefined,"small");const updateFit=()=>{const m=M.bustMeasurements(c);measurement.textContent=c.band+m.cup+" · Approx. "+m.underbust+" cm underbust / "+m.bust+" cm bust";persist();updatePreview();};
 field(sizing,"EU band size",c,"band",{options:M.bands},updateFit);
 const cup={value:M.bustToCup(c.bust)};
 const cupSelect=field(sizing,"EU cup size",cup,"value",{options:M.cups},()=>{c.bust=M.cupToBust(cup.value);updateFit();renderEditor();});
 field(sizing,"Bust size",c,"bust",{type:"range",min:0,max:100,step:1},()=>{cupSelect.value=M.bustToCup(c.bust);updateFit();});
 field(sizing,"Garment support (relaxed to firm)",c,"support",{type:"range",min:0,max:100,step:1},()=>{persist();updatePreview();});
 const m=M.bustMeasurements(c);measurement.textContent=c.band+m.cup+" · Approx. "+m.underbust+" cm underbust / "+m.bust+" cm bust";sizing.append(measurement,e("p","Band and cup affect fitted clothing width and profile. Lower support gives a lower, softer silhouette; higher support raises the fitted contour. Estimates are illustrative, not a measured bra fit.","muted small"));parent.append(sizing);
 }r("Face width","faceWidth");r("Jaw width","jawWidth");r("Lip shape","lipShape");r("Nose size","noseSize");r("Eye size","eyeSize");for(const [label,key] of [["Skin tone","skin"],["Hair colour","hair"],["Eye colour","eyes"]])f(label,key,{type:"color"});f("Hairstyle","hairStyle",{options:M.styles});
 parent.append(e("h3","Anime style"));
 const presetBox=e("div",undefined,"asset-box"),presetPick={value:"Classic"};
 field(presetBox,"Illustration preset",presetPick,"value",{options:Object.keys(M.animePresets)},()=>{});
 presetBox.append(btn("Apply illustration preset",()=>{Object.assign(c,M.animePresets[presetPick.value]);persist();updatePreview();renderEditor();}));
 parent.append(presetBox);
 r("Anime intensity","animeIntensity");f("Eye shape","eyeStyle",{options:M.eyeStyles});r("Eye tilt","eyeTilt");r("Iris size","irisSize");r("Lash intensity","lashIntensity");r("Eye shine","shine");r("Chin sharpness","chinSharpness");r("Hair volume","hairVolume");f("Expression","expression",{options:M.expressions});}
 if(tab==="wardrobe"){f("Outfit preset","outfit",{options:M.outfits});for(const [label,key] of [["Top","top"],["Trousers","bottom"],["Shoes","shoes"]])f(label,key,{type:"color"});parent.append(e("p","Outfit presets remain clothed at every camera angle.","muted small"));}
 if(tab==="lore"){for(const [label,key] of [["Biography","bio"],["Personality","personality"],["Relationships","relationships"],["Notes","notes"]])f(label,key,{type:"textarea"});parent.append(e("h3","Custom attributes"));for(const attr of c.custom){const box=e("div",undefined,"asset-box");field(box,"Field name",attr,"key");field(box,"Value",attr,"value",{type:"textarea"});box.append(btn("Remove field",()=>{c.custom=c.custom.filter(x=>x!==attr);persist();renderEditor();},"danger"));parent.append(box);}parent.append(btn("+ Custom field",()=>{c.custom.push({key:"",value:""});persist();renderEditor();}));}
 if(tab==="attachments"){const picker=e("select");picker.setAttribute("aria-label","Choose reusable asset");for(const x of state.assets){const o=e("option",x.name+" ("+x.type+")");o.value=x.id;picker.append(o);}const add=btn("Attach selected asset",()=>{const x=state.assets.find(a=>a.id===picker.value);if(!x)return;c.attachments.push({id:M.uid(),assetId:x.id,slot:x.type==="piercing"?"left-ear":"left-forearm",scale:1,rotation:0,surfaceAngle:M.defaultSurfaceAngle(x.type==="piercing"?"left-ear":"left-forearm"),verticalOffset:0,opacity:1});persist();updatePreview();renderEditor();},"primary");add.disabled=!state.assets.length;parent.append(picker,add);
 for(const att of c.attachments){const x=state.assets.find(a=>a.id===att.assetId);if(!x)continue;const box=e("div",undefined,"asset-box");box.append(e("strong",x.name));field(box,"Placement",att,"slot",{options:M.slots},()=>{att.surfaceAngle=M.defaultSurfaceAngle(att.slot);att.verticalOffset=0;persist();updatePreview();renderEditor();});if(x.type==="tattoo"){if(att.surfaceAngle===undefined)att.surfaceAngle=M.defaultSurfaceAngle(att.slot);if(att.verticalOffset===undefined)att.verticalOffset=0;field(box,"Surface angle (front / outer / back)",att,"surfaceAngle",{type:"range",min:-180,max:180,step:1});field(box,"Position along body part",att,"verticalOffset",{type:"range",min:-30,max:30,step:1});box.append(e("p","0° front · 90° outer side · ±180° back · −90° inner side. The design is foreshortened or hidden in other views.","small muted"));}field(box,"Scale",att,"scale",{type:"range",min:.3,max:2,step:.05});field(box,"Rotation",att,"rotation",{type:"range",min:-180,max:180,step:1});field(box,"Opacity",att,"opacity",{type:"range",min:0,max:1,step:.05});box.append(btn("Detach",()=>{c.attachments=c.attachments.filter(y=>y!==att);persist();updatePreview();renderEditor();},"danger"));parent.append(box);}}
}
function assetEditor(parent,a){const refresh=()=>{persist();list();updatePreview();};field(parent,"Asset name",a,"name",{},refresh);field(parent,"Type",a,"type",{options:["tattoo","piercing"]},()=>{a.design=a.type==="tattoo"?"star":"stud";refresh();renderEditor();});field(parent,"Design",a,"design",{options:a.type==="tattoo"?["star","diamond","lines","image"]:["stud","ring"]},()=>{refresh();renderEditor();});field(parent,"Colour",a,"color",{type:"color"},refresh);
 if(a.type==="tattoo"&&a.design==="image"){const box=e("div",undefined,"asset-box");if(a.image){const img=e("img");img.src=a.image;img.alt="Tattoo design";box.append(img);}const upload=e("input");upload.type="file";upload.accept="image/png,image/jpeg,image/webp";upload.setAttribute("aria-label","Import tattoo image");upload.addEventListener("change",()=>{const f=upload.files[0];if(!f)return;if(!["image/png","image/jpeg","image/webp"].includes(f.type)||f.size>1400000){alert("Use PNG, JPEG or WebP under 1.4 MB.");return;}const reader=new FileReader();reader.onload=()=>{a.image=reader.result;refresh();renderEditor();};reader.onerror=()=>alert("Unable to read image.");reader.readAsDataURL(f);});box.append(upload,e("p","Transparent PNG or WebP works best.","small muted"));parent.append(box);}
 const count=state.characters.filter(c=>c.attachments.some(x=>x.assetId===a.id)).length;parent.append(e("p","Used by "+count+" character(s). Changes apply to all linked characters.","muted small"),btn("Return to character",()=>{assetEdit=null;render();}),btn("Delete asset",()=>{if(!confirm("Delete this asset and remove all of its attachments?"))return;state.assets=state.assets.filter(x=>x.id!==a.id);for(const c of state.characters)c.attachments=c.attachments.filter(x=>x.assetId!==a.id);assetEdit=null;persist();render();},"danger"));
}
function render(){list();renderEditor();updatePreview();}
function init(){
 const picker=$("generation-preset");for(const p of ["Random",...Object.keys(M.presets)]){const o=e("option",p);o.value=p;picker.append(o);}
 $("generate").onclick=()=>{const c=M.generate(picker.value);state.characters.push(c);state.active=c.id;assetEdit=null;tab="appearance";persist();render();};
 $("mannequin").onclick=()=>{renderer.setMannequin(!renderer.mannequin);updatePreview();};
 $("new").onclick=()=>{const c=M.character();state.characters.push(c);state.active=c.id;assetEdit=null;tab="identity";persist();render();};
 $("new-asset").onclick=()=>{const a=M.asset();state.assets.push(a);assetEdit=a.id;persist();render();};
 $("duplicate").onclick=()=>{const c=active();if(!c)return;const d=M.character({...structuredClone(c),id:M.uid(),name:c.name+" (copy)",attachments:c.attachments.map(x=>({...x,id:M.uid()}))});state.characters.push(d);state.active=d.id;persist();render();};
 $("remove").onclick=()=>{const c=active();if(!c||!confirm("Delete "+c.name+"?"))return;state.characters=state.characters.filter(x=>x.id!==c.id);state.active=state.characters[0]?.id||null;persist();render();};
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
 render();}
M.load().then(s=>{state=s;init();persist();}).catch(err=>{$("status").textContent="Library unavailable: "+err.message;document.querySelectorAll("button").forEach(b=>b.disabled=true);});
})();