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
 if(!d.packId&&!Object.keys(d.choices||{}).length){const p=P.preferredDefaults(c.species);if(p){d.packId=p.id;d.choices={...p.defaults};}}
 // Migrate only fields introduced into an existing registration. Keep all old IDs.
 const old=P.get(d.packId);if(old&&d.choices){for(const k of ["eyeStyle","expression"])if(old.defaults[k]!==undefined&&!Object.hasOwn(d.choices,k))d.choices[k]=old.defaults[k];}
 return d;
}
function choiceField(parent,label,obj,key,options,changed){
 const wrap=e("label",undefined,"field"),title=e("span",label),input=e("input"),list=e("datalist");
 const uid="choice-"+key+"-"+M.uid();list.id=uid;input.setAttribute("list",uid);input.setAttribute("aria-label",label);input.dataset.field=key;input.maxLength=80;
 input.value=obj[key]??"";input.placeholder="Choose or type a new value";
 for(const o of options){const item=e("option");item.value=o.id;item.label=o.label;list.append(item);}
 input.addEventListener("change",()=>{const v=P.normalizeValue(input.value,options);if(v)obj[key]=v;else delete obj[key];input.value=obj[key]||"";changed();});
 wrap.append(title,input,list);parent.append(wrap);return input;
}
function currentDesign(c){const d=design(c);return P.catalogResolve(c.species,d.choices,d.view,P.list(),d.packId);}
function submitArtworkRequest(){
 const c=active();if(!c||Number(c.age)<18)return;
 const r=currentDesign(c);if(!r.missing.length){alert("This combination has no missing artwork.");return;}
 // Show the exact public payload before opening GitHub. No names, character IDs,
 // dates, profile text, relationships, or private browser logs are included.
 const request={schemaVersion:1,requests:r.missing};
 const body="Public generic artwork request. Please create 2–3 reference concepts first for any new species or unapproved design family. Await explicit owner approval before expanding.\n\n"+JSON.stringify(request,null,2);
 if(!confirm("Submit only these generic artwork selectors to public GitHub? Your character library is not included.\n\n"+JSON.stringify(request,null,2)))return;
 const url="https://github.com/LaylaGrimfield/Persona/issues/new?title="+encodeURIComponent("Artwork request: "+(P.normalizeValue(c.species)||"unspecified"))+"&body="+encodeURIComponent(body);
 if(url.length>7000){alert("Request is too large; export the missing artwork log and submit only the intended selectors.");return;}window.open(url,"_blank","noopener,noreferrer");
}
function list(){
 const host=$("characters"),q=$("search").value.toLowerCase();host.replaceChildren();
 for(const c of state.characters.filter(x=>[x.name,x.world,x.species,x.ethnicity].join(" ").toLowerCase().includes(q))){
  const b=btn("",()=>{state.active=c.id;persist();render();},"entry"+(state.active===c.id?" active":""));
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
  for(const [label,key] of [["Name","name"],["Pronouns","pronouns"],["Gender","gender"],["Ethnicity / heritage","ethnicity"],["Species","species"],["World / setting","world"],["Occupation","occupation"]])f(label,key);
  f("Age","age",{type:"number",min:0,max:10000,step:1});f("Height (profile cm)","height",{type:"number",min:60,max:300,step:1});f("Weight (profile kg)","weight",{type:"number",min:10,max:500,step:1});return;
 }
 if(tab==="lore"){
  for(const [label,key] of [["Biography","bio"],["Personality","personality"],["Legacy relationship notes","relationships"],["Notes","notes"]])f(label,key,{type:"textarea"});
  parent.append(e("h3","Custom attributes"));
  for(const attr of c.custom){const box=e("div",undefined,"asset-box");field(box,"Field name",attr,"key",{},()=>persist());field(box,"Value",attr,"value",{type:"textarea"},()=>persist());box.append(btn("Remove field",()=>{c.custom=c.custom.filter(x=>x!==attr);persist();renderEditor();},"danger"));parent.append(box);}
  parent.append(btn("+ Custom field",()=>{c.custom.push({key:"",value:""});persist();renderEditor();}));return;
 }
 const dims=P.catalogDimensions();
 parent.append(e("p","Choose an existing value or type a new one. Artwork is selected automatically from the shared catalog; incompatible registration families are never mixed.","muted small"));
 choiceField(parent,"Species",c,"species",P.speciesOptions(),change);
 for(const dim of dims)choiceField(parent,dim.label,d.choices,dim.id,dim.options,()=>{persist();updatePreview();});
 parent.append(btn("Use compatible defaults",()=>{const p=P.preferredDefaults(c.species,d.choices);if(!p){alert("No registered reference exists for this species yet.");return;}if(!confirm("Replace artwork selections with the compatible reference defaults?"))return;d.packId=p.id;d.choices={...p.defaults};d.view="front";persist();renderEditor();updatePreview();}));
 parent.append(btn("Randomize available parts",()=>{const p=P.list().find(p=>!p.draft&&P.normalizeValue(p.species||"human")===P.normalizeValue(c.species));if(!p){alert("No complete artwork family exists for this species yet.");return;}d.packId=p.id;d.choices=P.randomSelection(p);d.view="front";persist();renderEditor();updatePreview();},"primary"));
 if(c.attachments?.length)parent.append(e("p",c.attachments.length+" legacy reusable assets are retained in the library backup. Pack anchors and attachment rendering are not yet authored.","muted small"));
}
const coverageCache=new WeakMap();
function coverage(p){if(!coverageCache.has(p))coverageCache.set(p,P.audit(p));return coverageCache.get(p);}
async function updatePreview(){
 if(workspace!=="studio")return;
 const seq=++previewSerial,c=active(),status=$("layer-status"),full=$("layer-full"),portrait=$("layer-portrait"),views=$("views");
 previewCanvas=portraitCanvas=null;$("layer-png").disabled=$("layer-portrait-png").disabled=true;
 full.replaceChildren();portrait.replaceChildren();views.replaceChildren();$("coverage").textContent="Artwork coverage";
 $("layer-name").textContent=c?.name||"No character selected";
 if(!c){status.textContent="Create a character to begin.";return;}
 const d=design(c);
 if(Number(c.age)<18){status.textContent="Artwork is available for adult characters. Identity and relationships remain available.";return;}
 const result=currentDesign(c),p=result.pack;
 const viewOptions=p?.views||[...new Set(P.list().flatMap(p=>p.views))];
 for(const view of viewOptions){const b=btn(view[0].toUpperCase()+view.slice(1),()=>{d.view=view;persist();updatePreview();},view===d.view?"active":"");views.append(b);}
 try{const counts=P.list().map(coverage);$("coverage").textContent="Shared artwork catalog · "+counts.reduce((n,a)=>n+a.available,0)+" / "+counts.reduce((n,a)=>n+a.expected,0)+" authored layer variants";}catch(err){$("coverage").textContent="Shared artwork catalog";}
 if(result.issues.length){status.textContent="Artwork pending: "+result.issues.length+" unresolved selection(s).";P.record(result.missing);const box=e("div",undefined,"missing-list");box.append(e("h3","Missing artwork"));for(const issue of result.issues)box.append(e("p",issue));box.append(e("p","Your request stays local until you explicitly submit the generic selectors to GitHub. New design families require reference concept approval before expansion.","muted small"));box.append(btn("Submit artwork request",submitArtworkRequest,"primary"));full.append(box);return;}
 status.textContent="Composing "+result.parts.length+" authored raster layers…";
 try{
  const canvas=await P.compose(p,d.choices,d.view),closeup=d.view==="front"?await P.compose(p,d.choices,"front",true):null;
  if(seq!==previewSerial||workspace!=="studio")return;
  full.replaceChildren(canvas);if(closeup)portrait.replaceChildren(closeup);else portrait.append(e("p","Front portrait only.","empty"));
  previewCanvas=canvas;portraitCanvas=closeup;
  $("layer-png").disabled=false;$("layer-portrait-png").disabled=!closeup;
  status.textContent="Shared artwork catalog · "+result.parts.length+" independent image layers · "+d.view;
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
 const p=P.preferredDefaults(c.species);if(p)c.modular={packId:p.id,view:"front",choices:random?P.randomSelection(p):{...p.defaults}};
 state.characters.push(c);state.active=c.id;tab="appearance";persist();render();
}
function exportCanvas(canvas,suffix){if(!canvas)return;canvas.toBlob(blob=>{if(blob)download(nameFile(active()?.name)+"-"+suffix+".png",blob);else alert("PNG export failed.");},"image/png");}
function init(){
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
 $("missing-report").onclick=()=>download("persona-missing-artwork.json",new Blob([JSON.stringify({schemaVersion:1,requests:P.reports()},null,2)],{type:"application/json"}));
 $("report-issue").onclick=submitArtworkRequest;
 switchWorkspace("studio");
}
M.load().then(async s=>{state=s;const warnings=await P.init();if(warnings.length)$("pack-warnings").textContent=warnings.join(" · ");init();persist();}).catch(err=>{$("status").textContent="Library unavailable: "+err.message;document.querySelectorAll("button").forEach(b=>b.disabled=true);});
})();
