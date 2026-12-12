/* Persona 5: character library, modular studio and relationship atlas. */
(function(){
"use strict";
const M=globalThis.PersonaModel,P=globalThis.PersonaParts,$=id=>document.getElementById(id);
let state,tab="appearance",saveChain=Promise.resolve(),revision=0,workspace="studio",selectedLink=null,graphFilter="all",graphScope="connected",previewSerial=0,previewCanvas=null,portraitCanvas=null;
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
 input.setAttribute("aria-label",label);input.dataset.field=key;
 input.value=obj[key]??"";if(config.type==="range"){title.append(out);out.textContent=input.value;}
 if(config.type==="text"||!config.type)input.maxLength=200; 
 input.addEventListener("input",()=>{const numeric=["range","number"].includes(config.type);if(numeric&&!Number.isFinite(input.valueAsNumber))return;let v=numeric?input.valueAsNumber:input.value;if(numeric){if(config.min!==undefined)v=Math.max(config.min,v);if(config.max!==undefined)v=Math.min(config.max,v);}obj[key]=v;out.textContent=v;changed();});
 if(config.type==="number")input.addEventListener("change",()=>input.value=obj[key]);
 wrap.append(input);parent.append(wrap);return input;
}

function characterName(id){return state.characters.find(c=>c.id===id)?.name||"Unknown";}
function design(c){
 if(!c.modular)c.modular={packId:"",view:"front",choices:{}};
 const d=c.modular;
 if(!d.breastSize)d.breastSize="original";
 if(!d.packId&&!Object.keys(d.choices||{}).length){const p=P.preferredDefaults(c.species);if(p){d.packId=p.id;d.choices={...p.defaults};}}
 // Migrate only fields introduced into an existing registration. Keep all old IDs.
 const old=P.get(d.packId);if(old&&d.choices){for(const k of ["eyeStyle","expression"])if(old.defaults[k]!==undefined&&!Object.hasOwn(d.choices,k))d.choices[k]=old.defaults[k];}
 return d;
}
function currentDesign(c,basePreview=false){const d=design(c);return P.catalogResolve(c.species,d.choices,d.view,P.list(),d.packId,basePreview);}
const REQUEST_URL="https://github.com/LaylaGrimfield/Persona/issues/new?template=artwork.yml";
function openArtworkRequests(){window.open(REQUEST_URL,"_blank","noopener,noreferrer");}
function applyDesign(c,plan,species,key){
 if(!plan)return false;const d=design(c);
 const changes=Object.entries(d.choices).filter(([k,v])=>k!==key&&plan.choices[k]!==v);
 if(changes.length&&!confirm("This option needs a compatible assembly. Also change:\n"+changes.map(([k,v])=>k+": "+v+" → "+(plan.choices[k]||"not applicable")).join("\n")))return false;
 c.species=species;d.packId=plan.pack.id;d.choices=plan.choices;d.view=plan.view;persist();render();return true;
}
function applyChoice(c,key,value){
 const d=design(c);
 if(key==="species")c.species=value;else d.choices=P.independentChoice(d.choices,key,value);
 const result=currentDesign(c);if(result.pack)d.packId=result.pack.id;
 persist();render();return true;
}
function publishedField(parent,label,value,options,changed){
 const obj={value};const opts=options.map(o=>({value:o.id,label:o.label+(o.ready===false?" (fit pending)":"")}));
 if(!opts.some(o=>o.value===value))opts.unshift({value,label:"Saved / unavailable: "+(value||"not applicable")});
 const input=field(parent,label,obj,"value",{options:opts},()=>{if(!changed(obj.value))input.value=value;});
 input.dataset.field=label;return input;
}
function list(){
 const host=$("characters"),q=$("search").value.toLowerCase();host.replaceChildren();
 for(const c of state.characters.filter(x=>[x.name,x.world,x.species,x.ethnicity].join(" ").toLowerCase().includes(q))){
  const b=btn("",()=>{state.active=c.id;setLibraryExpanded(false);persist();render();},"entry"+(state.active===c.id?" active":""));
  const sw=e("span",(c.name||"??").slice(0,2).toUpperCase(),"swatch initials");sw.style.background=c.top;
  const t=e("span");t.append(e("strong",c.name||"Unnamed"),e("small",[(c.world||c.species||"Character"),M.linked(state,c.id).length+" links"].join(" · ")));b.append(sw,t);host.append(b);
 }
 if(!host.children.length)host.append(e("p","No matching characters","empty"));
}
function renderEditor(){
 const parent=$("fields"),c=active();parent.replaceChildren();$("tabs").hidden=!c;$("character-actions").hidden=!c;
 for(const b of $("tabs").querySelectorAll("button"))b.classList.toggle("active",b.dataset.tab===tab);
 if(!c){parent.append(e("p","Create a character to begin.","empty"));return;}
 const d=design(c),change=()=>{persist();list();updatePreview();};
 const f=(label,key,opts={})=>field(parent,label,c,key,opts,change);
 if(tab==="identity"){
  for(const [label,key] of [["Name","name"],["Pronouns","pronouns"],["Gender","gender"],["Ethnicity / heritage","ethnicity"],["World / setting","world"],["Occupation","occupation"]])f(label,key);
  f("Age","age",{type:"number",min:0,max:10000,step:1});f("Height (profile cm)","height",{type:"number",min:60,max:300,step:1});f("Weight (profile kg)","weight",{type:"number",min:10,max:500,step:1});return;
 }
 if(tab==="lore"){
  for(const [label,key] of [["Biography","bio"],["Personality","personality"],["Legacy relationship notes","relationships"],["Notes","notes"]])f(label,key,{type:"textarea"});
  parent.append(e("h3","Custom attributes"));
  for(const attr of c.custom){const box=e("div",undefined,"asset-box");field(box,"Field name",attr,"key",{},()=>persist());field(box,"Value",attr,"value",{type:"textarea"},()=>persist());box.append(btn("Remove field",()=>{c.custom=c.custom.filter(x=>x!==attr);persist();renderEditor();},"danger"));parent.append(box);}
  parent.append(btn("+ Custom field",()=>{c.custom.push({key:"",value:""});persist();renderEditor();}));return;
 }
 const species=P.normalizeValue(c.species),dims=P.independentDimensions(species,d.choices,P.list(),"front",d.packId);
 parent.append(e("p","Choose appearance options. The preview updates as artwork becomes available.","muted small"));
 publishedField(parent,"Species",species,P.availableSpecies(),v=>applyChoice(c,"species",v));
 const current=currentDesign(c,!!d.basePreview),upper=current.parts.find(a=>a.slot===(d.basePreview?"base":"upper"));
 publishedField(parent,"Breast size",d.breastSize,P.chestOptions(P.list(),upper,d.view,d.breastSize),v=>{d.breastSize=v;persist();render();return true;});
 parent.append(e("p","Sizes with artwork update the preview; pending sizes retain the original.","muted small"));
 for(const dim of dims)if(!["cup","frame"].includes(dim.id))publishedField(parent,dim.label,d.choices[dim.id]||"",dim.options,v=>applyChoice(c,dim.id,v));
 for(const p of P.list().filter(p=>P.normalizeValue(p.species||"human")===species&&P.completeDesign(p)))parent.append(btn("Load "+p.title+" preset",()=>applyDesign(c,P.completeDesign(p,{},p.defaults),species,"")));
 parent.append(btn("Randomize available parts",()=>{const candidates=P.list().filter(p=>P.normalizeValue(p.species||"human")===species&&P.completeDesign(p));if(!candidates.length){alert("No complete artwork is available for this species.");return;}const p=candidates[Math.floor(Math.random()*candidates.length)],preferred=Object.fromEntries(p.dimensions.map(x=>[x.id,x.options[Math.floor(Math.random()*x.options.length)].id]));applyDesign(c,P.completeDesign(p,{},preferred),species,"");},"primary"));
 parent.append(btn("Request new artwork on GitHub",openArtworkRequests));
 if(c.attachments?.length)parent.append(e("p",c.attachments.length+" legacy reusable assets are retained in the library backup. Pack anchors and attachment rendering are not yet authored.","muted small"));
}
const coverageCache=new WeakMap();
function coverage(p){if(!coverageCache.has(p))coverageCache.set(p,P.audit(p));return coverageCache.get(p);}
async function updatePreview(){
 if(workspace!=="studio")return;
 const seq=++previewSerial,c=active(),status=$("layer-status"),full=$("layer-full"),portrait=$("layer-portrait"),views=$("views");
 previewCanvas=portraitCanvas=null;$("layer-png").disabled=$("layer-portrait-png").disabled=true;$("expand-full-body").disabled=true;if($("full-body-dialog").open)$("full-body-dialog").close();
 full.replaceChildren();portrait.replaceChildren();views.replaceChildren();$("coverage").textContent="Artwork coverage";
 $("layer-name").textContent=c?.name||"No character selected";
 if(!c){status.textContent="Create a character to begin.";return;}
 const d=design(c);
 if(Number(c.age)<18){status.textContent="Artwork is available for adult characters. Identity and relationships remain available.";return;}
 const result=currentDesign(c,!!d.basePreview),p=result.pack;
 const viewOptions=["front","side","back"];
 for(const view of viewOptions){const b=btn(view[0].toUpperCase()+view.slice(1),()=>{d.view=view;persist();render();},view===d.view?"active":"");b.setAttribute("aria-pressed",String(view===d.view));views.append(b);}
 const bare=btn("Base model",()=>{d.basePreview=!d.basePreview;persist();render();},d.basePreview?"active":"");bare.setAttribute("aria-pressed",String(!!d.basePreview));bare.title="Show the neutral covered fitting base without wardrobe; hairstyle remains selected";views.append(bare);
 if(!P.list().some(p=>p.views.includes(d.view))){status.textContent="Artwork pending: "+d.view+" view not authored.";full.append(e("p","This view has no registered artwork yet. Your selections are preserved.","empty"));return;}
 try{const counts=P.list().map(coverage);$("coverage").textContent="Shared artwork catalog · "+counts.reduce((n,a)=>n+a.available,0)+" / "+counts.reduce((n,a)=>n+a.expected,0)+" authored layer variants";}catch(err){$("coverage").textContent="Shared artwork catalog";}
 if(result.issues.length){status.textContent="Artwork pending: "+result.issues.length+" unresolved selection(s).";const box=e("div",undefined,"missing-list");box.append(e("h3","Missing artwork"));for(const issue of result.issues)box.append(e("p",issue));box.append(e("p","Your selections are preserved. Missing cross-fit artwork is a production gap, not an incompatible character choice. Load Atelier explicitly if this is an archived appearance; your saved selections remain intact until you choose to replace them.","muted small"));box.append(btn("Request new artwork",openArtworkRequests,"primary"));full.append(box);return;}
 status.textContent="Composing "+result.parts.length+" authored raster layers…";
 try{
  const canvas=await P.compose(p,result.chosen,d.view,false,d.breastSize,!!d.basePreview),closeup=d.view==="front"?await P.compose(p,result.chosen,"front",true,d.breastSize,!!d.basePreview):null;
  if(seq!==previewSerial||workspace!=="studio")return;
  full.replaceChildren(canvas);if(closeup)portrait.replaceChildren(closeup);else portrait.append(e("p","Front portrait only.","empty"));
  previewCanvas=canvas;portraitCanvas=closeup;
  $("layer-png").disabled=false;$("layer-portrait-png").disabled=!closeup;$("expand-full-body").disabled=false;
  const plan=P.renderPlan(result,d.view,d.breastSize);
  status.textContent=(d.basePreview?"Neutral fitting base · ":"Shared artwork catalog · ")+plan.layers.length+" independent image layers · "+d.view+(plan.ready?(result.parts.find(a=>a.slot==="upper")?.views[d.view]?.chestLayers?.sizes?.[d.breastSize]?.fitStatus==="provisional-front-visual"?" · Visual size preview — not calibrated":""):" · Breast size "+d.breastSize+" pending: showing original artwork");
 }catch(err){if(seq===previewSerial)status.textContent="Artwork could not load: "+err.message;}
}
function switchWorkspace(next){
 workspace=next;previewSerial++;document.querySelectorAll("[data-workspace]").forEach(b=>{b.classList.toggle("active",b.dataset.workspace===next);b.setAttribute("aria-pressed",String(b.dataset.workspace===next));});
 $("layer-workspace").hidden=next!=="studio";$("editor-workspace").hidden=next!=="studio";$("relationship-workspace").hidden=next!=="relationships";$("app-main").classList.toggle("relationship-mode",next==="relationships");render();
}
function render(){list();if(workspace==="studio"){renderEditor();updatePreview();}else renderRelationships();}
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
 for(const c of graphCharacters){const p=point.get(c.id),g=sv("g",{transform:"translate("+p[0]+" "+p[1]+")",tabindex:0,role:"button","aria-label":"Focus "+c.name});g.style.cursor="pointer";g.append(sv("circle",{r:30,fill:c.top,stroke:c.id===focus?.id?"#f1b6e5":"#a5a4cb","stroke-width":c.id===focus?.id?4:2}),sv("text",{y:5,"text-anchor":"middle",fill:"#ffffff","font-size":15,"font-weight":700},c.name.slice(0,2).toUpperCase()),sv("text",{y:48,"text-anchor":"middle",fill:"#eee9ff","font-size":12},c.name.length>22?c.name.slice(0,20)+"…":c.name));const select=()=>{state.active=c.id;persist();render();};g.onclick=select;g.onkeydown=ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();select();}};svg.append(g);}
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

function newCharacter(random=false){
 const c=M.character({name:random?"Character "+(state.characters.length+1):"Untitled character"});
 const p=P.bestComplete(c.species);if(p)c.modular={packId:p.pack.id,view:"front",choices:random?(P.completeDesign(p.pack,{},P.randomSelection(p.pack))||p).choices:p.choices};
 state.characters.push(c);state.active=c.id;tab="appearance";persist();render();
}
function exportCanvas(canvas,suffix){if(!canvas)return;canvas.toBlob(blob=>{if(blob)download(nameFile(active()?.name)+"-"+suffix+".png",blob);else alert("PNG export failed.");},"image/png");}
function setLibraryExpanded(open){const lib=document.querySelector(".library"),toggle=$("library-toggle");lib.classList.toggle("expanded",open);toggle.setAttribute("aria-expanded",String(open));toggle.textContent=open?"Hide library":"Library";}
function showFullBody(){
 if(!previewCanvas)return;
 const dialog=$("full-body-dialog"),host=$("expanded-full-body"),canvas=document.createElement("canvas");canvas.width=previewCanvas.width;canvas.height=previewCanvas.height;canvas.getContext("2d").drawImage(previewCanvas,0,0);host.replaceChildren(canvas);$("full-body-title").textContent=(active()?.name||"Character")+" · Full body";if(!dialog.open)dialog.showModal();
}
function init(){
 $("expand-full-body").onclick=showFullBody;$("close-full-body").onclick=()=>$("full-body-dialog").close();$("full-body-dialog").addEventListener("close",()=>{$("expanded-full-body").replaceChildren();if(!$("expand-full-body").disabled)$("expand-full-body").focus({preventScroll:true});});
 $("library-toggle").onclick=()=>setLibraryExpanded(!document.querySelector(".library").classList.contains("expanded"));
 $("new").onclick=()=>newCharacter(false);$("generate").onclick=()=>newCharacter(true);
 $("duplicate").onclick=()=>{const c=active();if(!c)return;const copy=M.character({...structuredClone(c),id:M.uid(),name:c.name+" (copy)",attachments:c.attachments.map(x=>({...x,id:M.uid()}))});state.characters.push(copy);state.active=copy.id;persist();render();};
 $("remove").onclick=()=>{const c=active();if(!c||!confirm("Delete "+c.name+" and associated relationships?"))return;M.removeCharacter(state,c.id);selectedLink=null;persist();render();};
 $("search").oninput=list;$("tabs").onclick=ev=>{const b=ev.target.closest("[data-tab]");if(b){tab=b.dataset.tab;renderEditor();}};
 $("backup").onclick=()=>download("persona-library-"+new Date().toISOString().slice(0,10)+".json",new Blob([JSON.stringify(state,null,2)],{type:"application/json"}));
 $("restore").onclick=()=>$("import-file").click();$("import-file").onchange=async()=>{const input=$("import-file"),f=input.files[0];input.value="";if(!f)return;try{if(f.size>100*1024*1024)throw Error("Backup exceeds 100 MB.");const next=M.normalize(JSON.parse(await f.text()));if(!confirm("Replace this browser library with "+next.characters.length+" characters? Export a backup first if needed."))return;state=next;selectedLink=null;persist();render();}catch(err){alert("Import failed: "+err.message);}};
 document.querySelectorAll("[data-workspace]").forEach(b=>b.onclick=()=>switchWorkspace(b.dataset.workspace));
 const typePicker=$("graph-type");for(const type of ["all",...M.relationshipTypes]){const o=e("option",type==="all"?"All relationship types":type);o.value=type;typePicker.append(o);}
 typePicker.onchange=()=>{graphFilter=typePicker.value;renderRelationships();};$("graph-scope").onchange=()=>{graphScope=$("graph-scope").value;renderRelationships();};$("new-link").onclick=newRelationship;
 $("layer-png").onclick=()=>exportCanvas(previewCanvas,active()?.modular?.view||"front");$("layer-portrait-png").onclick=()=>exportCanvas(portraitCanvas,"portrait");
 $("report-issue").onclick=openArtworkRequests;
 switchWorkspace("studio");
}
M.load().then(async s=>{state=s;const warnings=await P.init();if(warnings.length)$("pack-warnings").textContent=warnings.join(" · ");init();persist();}).catch(err=>{$("status").textContent="Library unavailable: "+err.message;document.querySelectorAll("button").forEach(b=>b.disabled=true);});
})();
