const $=id=>document.getElementById(id);
const base=new URL("../assets/base-a/",import.meta.url);
let layers=[],visible=new Set(),previous=null,manifest=null;
const controls=new Map(),images=new Map();
function render(){for(const layer of layers){const id=layer.id,show=visible.has(id);images.get(id).hidden=!show;controls.get(id).checked=show;}$("status").textContent=visible.size+" / "+layers.length+" raster layers visible";$("restore").disabled=previous===null;}
function button(text,label,action){const b=document.createElement("button");b.textContent=text;b.setAttribute("aria-label",label);b.onclick=action;return b;}
function setup(m){manifest=m;layers=m.layers;visible=new Set(layers.map(l=>l.id));previous=null;
for(const layer of layers){const id=layer.id,url=new URL(layer.file,base).href;const im=new Image();im.src=url;im.alt="";im.draggable=false;im.dataset.part=id;images.set(id,im);$("art").append(im);
const row=document.createElement("div");row.className="part";const label=document.createElement("label"),c=document.createElement("input");c.type="checkbox";c.checked=true;c.onchange=()=>{previous=null;c.checked?visible.add(id):visible.delete(id);render()};controls.set(id,c);label.append(c,document.createTextNode(layer.label));
const solo=button("Solo","Solo "+layer.label,()=>{if(previous===null)previous=new Set(visible);visible=new Set([id]);render()});
const a=document.createElement("a");a.href=url;a.download=layer.file;a.textContent="PNG";a.setAttribute("aria-label","Download "+layer.label);row.append(label,solo,a);$("parts").append(row);}
return Promise.all([...images.values()].map(im=>im.decode())).then(()=>{for(const id of ["all","none","export"])$(id).disabled=false;render();});}
$("all").onclick=()=>{visible=new Set(layers.map(l=>l.id));previous=null;render()};$("none").onclick=()=>{visible.clear();previous=null;render()};$("restore").onclick=()=>{if(previous!==null){visible=previous;previous=null;render()}};$("checker").onchange=()=>{$("canvas").classList.toggle("checker",$("checker").checked)};
$("export").onclick=()=>{const c=document.createElement("canvas");c.width=manifest.width;c.height=manifest.height;const ctx=c.getContext("2d");for(const l of layers)if(visible.has(l.id))ctx.drawImage(images.get(l.id),0,0);c.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="persona-base-a-visible.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)},"image/png")};
try{const r=await fetch(new URL("manifest.json",base));if(!r.ok)throw Error("Manifest HTTP "+r.status);const m=await r.json();if(m.schema!=="persona-raster-review-v1"||!Array.isArray(m.layers))throw Error("Unexpected manifest");await setup(m)}catch(e){$("status").textContent="Artwork could not load: "+e.message;}
