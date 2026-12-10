/* Persona 3D studio. Binary avatar files stay in a separate local IndexedDB store. */
const MAX=80*1024*1024;
const EXPRESSIONS=["happy","angry","sad","relaxed","surprised","blink","aa","ih","ou","ee","oh"];
export function inspectGLB(buffer){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<20||buffer.byteLength>MAX)throw Error("Choose a binary VRM or GLB file under 80 MB.");
 const v=new DataView(buffer);if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==buffer.byteLength)throw Error("Invalid glTF 2.0 binary header.");
 const len=v.getUint32(12,true);if(v.getUint32(16,true)!==0x4e4f534a||len<2||20+len>buffer.byteLength)throw Error("Invalid GLB JSON chunk.");
 const json=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,len)));
 if(!json.asset||json.asset.version!=="2.0")throw Error("Only glTF 2.0 / VRM binaries are supported.");
 for(const item of [...(json.buffers||[]),...(json.images||[])])if(item.uri&&!/^data:/i.test(item.uri))throw Error("External model resources are blocked. Export a self-contained VRM or GLB.");
 if((json.extensionsRequired||[]).some(x=>["KHR_draco_mesh_compression","EXT_meshopt_compression","KHR_texture_basisu"].includes(x)))throw Error("Export without Draco, Meshopt or KTX2 compression for this release.");
 return json;
}
let dbPromise;
function db(){return dbPromise||=new Promise((resolve,reject)=>{const req=indexedDB.open("persona-models",1);req.onupgradeneeded=()=>req.result.createObjectStore("models");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function record(mode,operation){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction("models",mode),req=operation(tx.objectStore("models"));tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("Model storage aborted"));});}
const get=id=>record("readonly",s=>s.get(id));
const put=(id,data)=>record("readwrite",s=>s.put(data,id));
const make=(tag,label)=>{const n=document.createElement(tag);if(label!==undefined)n.textContent=label;return n;};
const button=(label,fn)=>{const b=make("button",label);b.type="button";b.onclick=fn;return b;};
const msg=e=>e instanceof Error?e.message:String(e);
export class AvatarStudio{
 constructor(host,status,fields,onSave){Object.assign(this,{host,status,fields,onSave});this.serial=0;this.model=null;this.vrm=null;this.character=null;this.loaded=null;this.loading=null;this.running=false;this.view="front";this.controlsList=[];}
 async init(){
  if(this.initialized)return;
  if(this.initPromise)return this.initPromise;
  this.initPromise=(async()=>{
   const [T,{GLTFLoader},{OrbitControls},V]=await Promise.all([import("three"),import("three/addons/loaders/GLTFLoader.js"),import("three/addons/controls/OrbitControls.js"),import("@pixiv/three-vrm")]);
   this.T=T;this.GLTFLoader=GLTFLoader;this.V=V;this.scene=new T.Scene();this.scene.background=new T.Color("#eee8f1");
   this.renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.NoToneMapping;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;
   this.host.replaceChildren(this.renderer.domElement);
   this.camera=new T.OrthographicCamera(-1,1,1,-1,.01,100);this.camera.position.set(0,1.1,4);
   this.orbit=new OrbitControls(this.camera,this.renderer.domElement);this.orbit.enableDamping=true;this.orbit.enablePan=true;this.orbit.minZoom=.35;this.orbit.maxZoom=8;this.orbit.target.set(0,1,0);this.orbit.update();
   this.scene.add(new T.HemisphereLight("#ffffff","#a09ab8",2.0));const key=new T.DirectionalLight("#fff5e9",2.0);key.position.set(3,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-3;key.shadow.camera.right=3;key.shadow.camera.top=3;key.shadow.camera.bottom=-3;this.scene.add(key);
   const fill=new T.DirectionalLight("#ccd8ff",.85);fill.position.set(-4,3,-2);this.scene.add(fill);
   this.floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.16}));this.floor.rotation.x=-Math.PI/2;this.floor.receiveShadow=true;this.scene.add(this.floor);
   this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(this.host);this.initialized=true;this.resize();
  })().catch(e=>{this.initPromise=null;throw e;});
  return this.initPromise;
 }
 resize(){if(!this.initialized)return;const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;this.renderer.setSize(w,h,false);const aspect=w/h,span=this.span||1.1;this.camera.left=-span*aspect;this.camera.right=span*aspect;this.camera.top=span;this.camera.bottom=-span;this.camera.updateProjectionMatrix();}
 show(){if(!this.visible||!this.initialized)return;this.running=true;this.resize();if(!this.frame)this.loop();}
 hide(){this.running=false;if(this.frame)cancelAnimationFrame(this.frame);this.frame=null;}
 loop(){if(!this.running||!this.initialized)return;const now=performance.now(),dt=Math.min(.05,(now-(this.last||now))/1000);this.last=now;this.vrm?.update(dt);this.orbit.update();this.renderer.render(this.scene,this.camera);this.frame=requestAnimationFrame(()=>this.loop());}
 clear(){if(this.model){this.scene.remove(this.model);this.V.VRMUtils.deepDispose(this.model);}this.model=null;this.vrm=null;this.loaded=null;this.controlsList=[];}
 async decode(buffer){
  inspectGLB(buffer);
  const manager=new this.T.LoadingManager();manager.setURLModifier(url=>{if(/^(blob:|data:)/i.test(url))return url;throw Error("External model resources are blocked.");});
  const loader=new this.GLTFLoader(manager);loader.register(parser=>new this.V.VRMLoaderPlugin(parser));
  const gltf=await loader.parseAsync(buffer,"");
  const vrm=gltf.userData.vrm||null;if(vrm)this.V.VRMUtils.rotateVRM0(vrm);
  return {model:vrm?.scene||gltf.scene,vrm};
 }
 install(decoded,key){this.clear();this.model=decoded.model;this.vrm=decoded.vrm;this.originalColors=new Map();this.loaded=key;this.scene.add(this.model);this.model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  this.model.updateMatrixWorld(true);const box=new this.T.Box3().setFromObject(this.model),size=box.getSize(new this.T.Vector3()),center=box.getCenter(new this.T.Vector3());
  if(!Number.isFinite(size.y)||size.y<=.001){this.clear();throw Error("No usable character geometry in file.");}
  this.model.position.sub(new this.T.Vector3(center.x,box.min.y,center.z));this.floor.position.y=-.002;this.height=size.y;this.span=Math.max(size.y*.58,size.x*.60);this.camera.zoom=1;this.resize();this.setView("front");this.configure();
 }
 async select(character){
  this.character=character;const seq=++this.serial,key=character?.avatar3d?.id;
  if(!key){if(this.initialized)this.clear();this.fields.replaceChildren();this.status.textContent="Set character parameters and generate a model, or optionally import a VRM/GLB.";return;}
  if(this.loaded===key&&this.initialized){this.configure();this.show();return;}
  this.status.textContent="Loading saved avatar…";this.fields.replaceChildren();
  try{await this.init();if(seq!==this.serial)return;this.show();const data=await get(key);if(seq!==this.serial)return;if(!data)throw Error("Model binary missing in this browser. Import the original file again.");const decoded=await this.decode(data.buffer);if(seq!==this.serial){this.V.VRMUtils.deepDispose(decoded.model);return;}this.install(decoded,key);this.status.textContent=data.name+" · "+(this.vrm?"VRM avatar":"GLB model");}
  catch(e){if(seq===this.serial){if(this.initialized)this.clear();this.status.textContent="Model unavailable: "+msg(e);}}
 }
 async importFile(file){
  const character=this.character;if(!character)throw Error("Select a character first.");
  if(!/\.(vrm|glb)$/i.test(file.name)||file.size>MAX)throw Error("Choose a .vrm or .glb under 80 MB.");
  const seq=++this.serial;this.status.textContent="Opening local model…";const buffer=await file.arrayBuffer();inspectGLB(buffer);await this.init();
  const decoded=await this.decode(buffer);if(seq!==this.serial||this.character!==character){this.V.VRMUtils.deepDispose(decoded.model);return;}
  const key=globalThis.crypto.randomUUID();try{await put(key,{name:file.name,buffer});}catch(e){this.V.VRMUtils.deepDispose(decoded.model);throw e;}
  if(seq!==this.serial||this.character!==character){this.V.VRMUtils.deepDispose(decoded.model);return;}
  character.avatar3d={id:key,name:file.name,expressions:{},colors:{}};this.install(decoded,key);this.status.textContent=file.name+" · "+(this.vrm?"VRM avatar":"GLB model");this.onSave();this.show();
 }
 setView(view){if(!this.initialized||!this.model)return;this.view=view;const h=this.height||2,d=Math.max(3,h*3),y=h*.51;this.orbit.target.set(0,y,0);const positions={front:[0,y,d],left:[d,y,0],right:[-d,y,0],back:[0,y,-d],portrait:[0,h*.88,d]};if(view==="portrait"){this.orbit.target.y=h*.86;this.camera.zoom=2.8;}else this.camera.zoom=1;this.camera.position.set(...(positions[view]||positions.front));this.camera.updateProjectionMatrix();this.orbit.update();}
 configure(){
  this.fields.replaceChildren();if(!this.model||!this.character?.avatar3d)return;
  const cfg=this.character.avatar3d;cfg.expressions||={};cfg.colors||={};
  const slider=(name,value,fn)=>{const label=make("label",name);label.className="field";const input=make("input");input.type="range";input.min=0;input.max=1;input.step=.01;input.value=value;input.oninput=()=>fn(Number(input.value));label.append(input);this.fields.append(label);};
  const manager=this.vrm?.expressionManager;
  this.fields.append(make("h3","Facial expressions"));
  let count=0;if(manager)for(const name of EXPRESSIONS){if(!manager.getExpression(name))continue;count++;const value=cfg.expressions[name]||0;manager.setValue(name,value);slider(name,value,v=>{manager.setValue(name,v);cfg.expressions[name]=v;this.onSave();});}
  if(!count)this.fields.append(make("p","No supported VRM expressions in this model."));
  this.fields.append(make("h3","Material colours"));
  const materials=[],seen=new Set();this.model.traverse(o=>{if(o.isMesh)for(const mat of Array.isArray(o.material)?o.material:[o.material])if(mat?.color&&!seen.has(mat)){seen.add(mat);materials.push(mat);}});
  materials.slice(0,100).forEach((mat,i)=>{const key=String(i),label=make("label",mat.name||"Material "+(i+1));label.className="field";if(!this.originalColors.has(mat))this.originalColors.set(mat,mat.color.clone());if(cfg.colors[key])mat.color.set(cfg.colors[key]);else mat.color.copy(this.originalColors.get(mat));const input=make("input");input.type="color";input.value="#"+mat.color.getHexString();input.oninput=()=>{mat.color.set(input.value);cfg.colors[key]=input.value;this.onSave();};label.append(input);this.fields.append(label);});
  this.fields.append(make("p","Controls depend on the imported avatar. Original hair, outfits, textures and mesh are retained."));
 }
 async exportModel(){const key=this.character?.avatar3d?.id;if(!key)throw Error("No model selected.");const data=await get(key);if(!data)throw Error("Model file not found.");return {name:data.name,blob:new Blob([data.buffer],{type:"model/gltf-binary"})};}
 async screenshot(){if(!this.model)throw Error("Load a model first.");this.renderer.render(this.scene,this.camera);return new Promise((resolve,reject)=>this.renderer.domElement.toBlob(b=>b?resolve(b):reject(Error("PNG export failed")),"image/png"));}
}
