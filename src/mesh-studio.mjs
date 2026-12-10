/* Original clothed character prototype. No avatar assets, imports or server.
   Reference: British adult anthropometric estimates (AmesWeb/Bodyspace).
   Ratios are design starting points, not a population-fitted anatomical model. */
const clamp=(v,a,b,d)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):d;
const unit=(c,k,d=50)=>clamp(c[k],0,100,d)/100;
export const reference=Object.freeze({stature:1610,shoulderHeight:1310,hipHeight:810,kneeHeight:500,shoulderBreadth:355,hipBreadth:370,headBreadth:145,headLength:180,handLength:175,footLength:235});
export function proportions(c={}){
 const h=clamp(c.height,140,210,165)/100,build=.85+.3*unit(c,"build"),leg=unit(c,"legLength")-.5,anime=unit(c,"animeIntensity",75);
 const hip=h*(reference.hipHeight/reference.stature+.055+leg*.07),shoulder=h*(reference.shoulderHeight/reference.stature-.02);
 return {h,hip,shoulder,knee:hip*.52,headH:h*(.135+.023*anime),headW:h*(reference.headBreadth/reference.stature)*(.96+.22*anime)*(.83+.34*unit(c,"faceWidth")),shoulderW:h*(reference.shoulderBreadth/reference.stature)*(.85+.30*unit(c,"shoulders",42))*build,hipW:h*(reference.hipBreadth/reference.stature)*(.83+.34*unit(c,"hips",55))*build,waistW:h*.166*(.8+.4*unit(c,"waist"))*build,build,arm: .30+.12*unit(c,"armLength"),eye:.80+.40*unit(c,"eyeSize"),jaw:.80+.35*unit(c,"jawWidth"),volume:.85+.30*unit(c,"hairVolume",55)};
}
// Closed elliptical loft. Rings: [height, x radius, z radius, x center, z center].
// Smoothly interpolate widths and centers; keep mesh winding outward.
export function loft(rings,segments=40,subdivisions=5){
 const rows=[];
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<subdivisions;i++){
  const t=i/subdivisions,s=t*t*(3-2*t),a=rings[j],b=rings[j+1];
  rows.push(a.map((x,k)=>x+(b[k]-x)*(k===0?t:s)));
 }
 rows.push(rings.at(-1));const positions=[],indices=[];
 for(const [y,rx,rz,x,z] of rows)for(let i=0;i<segments;i++){const t=2*Math.PI*i/segments;positions.push(x+rx*Math.cos(t),y,z+rz*Math.sin(t));}
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<segments;i++){const a=j*segments+i,b=j*segments+(i+1)%segments,c=a+segments,d=b+segments;indices.push(a,c,b,b,c,d);}
 const first=positions.length/3;positions.push(rows[0][3],rows[0][0],rows[0][4]);const last=positions.length/3;positions.push(rows.at(-1)[3],rows.at(-1)[0],rows.at(-1)[4]);
 for(let i=0;i<segments;i++){const j=(i+1)%segments,b=(rows.length-1)*segments;indices.push(first,i,j,last,b+j,b+i);}
 return {positions,indices};
}
const ring=(y,x,z,cx=0,cz=0)=>[y,x,z,cx,cz];
export function geometryPlan(c={}){
 const p=proportions(c),{h,hip,shoulder,knee,headH,headW,shoulderW,hipW,waistW,build}=p;
 const neckY=h-headH-.025*h,waistY=hip+(shoulder-hip)*.36,hem=hip-.035*h;
 const rx=hipW/2,sz=h*.052*build,parts=[];
 const add=(name,material,rings)=>parts.push({name,material,...loft(rings)});
 // The torso is an opaque tailored garment, not exposed anatomical geometry.
 add("tailored top","top",[ring(hem,rx*.97,sz*.95),ring(hip+.02*h,rx*.93,sz*.92),ring(waistY,waistW/2,sz*.84),ring(waistY+(shoulder-waistY)*.48,shoulderW*.42,sz),ring(shoulder-.018*h,shoulderW*.47,sz*.76),ring(shoulder+.008*h,shoulderW*.32,sz*.57),ring(neckY,.045*h,.043*h)]);
 add("waistband","bottom",[ring(hem-.025*h,rx*.98,sz),ring(hem+.012*h,rx*.98,sz)]);
 for(const q of [-1,1]){
  const cx=q*rx*.49,footX=q*rx*.48,ankle=.065*h;
  add("trouser "+q,"bottom",[ring(ankle,.028*h,.030*h,footX),ring(ankle+.05*h,.032*h,.033*h,footX),ring(knee*.68,.040*h*build,.046*h*build,cx),ring(knee,.037*h*build,.042*h*build,cx),ring(hip*.76,rx*.48,sz*.88,cx),ring(hem+.012*h,rx*.51,sz*.90,cx)]);
  const ax=q*(shoulderW/2+.012*h),elbowY=shoulder-h*.17,handY=shoulder-h*p.arm,ex=ax+q*.018*h,wx=ax+q*.042*h;
  add("sleeve "+q,"top",[ring(shoulder-.11*h,.043*h*build,.041*h*build,ax+q*.012*h),ring(shoulder-.06*h,.046*h*build,.045*h*build,ax),ring(shoulder-.015*h,.044*h*build,.045*h*build,ax-q*.018*h),ring(shoulder+.004*h,.024*h,.027*h,ax-q*.02*h)]);
  add("arm "+q,"skin",[ring(handY,.018*h,.019*h,wx),ring(handY+.06*h,.027*h*build,.027*h*build,wx-q*.01*h),ring(elbowY,.028*h*build,.029*h*build,ex),ring(shoulder-.075*h,.036*h*build,.034*h*build,ax+q*.008*h)]);
 }
 add("neck","skin",[ring(neckY-.025*h,.039*h,.039*h),ring(h-headH+.025*h,.035*h,.036*h)]);
 const bottom=h-headH,hw=headW/2,hd=headW*.57;
 add("head","skin",[ring(bottom,hw*.18,hd*.38,0,hd*.24),ring(bottom+headH*.12,hw*.61*p.jaw,hd*.70,0,hd*.12),ring(bottom+headH*.32,hw*.87,hd*.89),ring(bottom+headH*.54,hw,hd),ring(bottom+headH*.76,hw*.95,hd*.97),ring(bottom+headH*.94,hw*.55,hd*.60),ring(h,hw*.02,hd*.02)]);
 return {p,parts,face:{bottom,hw,hd,headH}};
}
export class MeshStudio{
 constructor(host,status){this.host=host;this.status=status;this.visible=false;this.seq=0;}
 async init(){
  if(this.ready)return;
  if(this.pending)return this.pending;
  this.pending=(async()=>{const [T,{OrbitControls}]=await Promise.all([import("three"),import("three/addons/controls/OrbitControls.js")]);this.T=T;
   this.scene=new T.Scene();this.scene.background=new T.Color("#ede7f0");
   this.renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));this.renderer.outputColorSpace=T.SRGBColorSpace;
   this.host.replaceChildren(this.renderer.domElement);this.camera=new T.OrthographicCamera(-1,1,1,-1,.01,100);this.camera.position.set(0,.9,4);
   this.orbit=new OrbitControls(this.camera,this.renderer.domElement);this.orbit.enableDamping=true;this.orbit.minZoom=.4;this.orbit.maxZoom=8;
   this.scene.add(new T.HemisphereLight("#ffffff","#aaa0bf",2));const light=new T.DirectionalLight("#fff1df",2.4);light.position.set(3,5,4);this.scene.add(light);const rim=new T.DirectionalLight("#c6d5ff",1.3);rim.position.set(-3,2,-4);this.scene.add(rim);
   this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(this.host);this.ready=true;this.resize();
  })().catch(e=>{this.pending=null;throw e;});return this.pending;
 }
 resize(){if(!this.ready)return;const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;this.renderer.setSize(w,h,false);const span=this.span||1;this.camera.left=-span*w/h;this.camera.right=span*w/h;this.camera.top=span;this.camera.bottom=-span;this.camera.updateProjectionMatrix();}
 show(){this.visible=true;if(!this.frame&&this.ready)this.loop();}
 hide(){this.visible=false;if(this.frame)cancelAnimationFrame(this.frame);this.frame=null;}
 loop(){if(!this.visible||!this.ready){this.frame=null;return;}this.orbit.update();this.renderer.render(this.scene,this.camera);this.frame=requestAnimationFrame(()=>this.loop());}
 clear(){if(this.model){this.scene.remove(this.model);this.model.traverse(o=>{if(o.isMesh){o.geometry.dispose();}});for(const mat of this.materials||[])mat.dispose();}this.model=null;}
 async select(c){const seq=++this.seq;try{await this.init();if(seq!==this.seq||!this.visible)return;if(!c||Number(c.age)<18){this.clear();this.status.textContent="Select an adult character to preview this prototype.";return;}const first=this.characterId!==c.id;this.characterId=c.id;this.build(c);if(first)this.view("front");this.show();this.status.textContent="Generated locally · "+Math.round(this.height*100)+" cm · original mesh prototype";}catch(e){this.status.textContent="3D unavailable: "+e.message;}}
 build(c){
  this.clear();const T=this.T,plan=geometryPlan(c),p=plan.p,{bottom,hw,hd,headH}=plan.face;this.height=p.h;this.span=p.h*.59;this.resize();
  const mat=(color)=>new T.MeshStandardMaterial({color:/^#[0-9a-f]{6}$/i.test(color||"")?color:"#8c799d",roughness:.8});
  const m={skin:mat(c.skin),hair:mat(c.hair),eyes:mat(c.eyes),top:mat(c.top),bottom:mat(c.bottom),shoes:mat(c.shoes),white:mat("#fff5ef"),ink:mat("#241d2d"),lip:mat("#a06570")};this.materials=Object.values(m);
  const model=new T.Group();this.model=model;this.scene.add(model);
  const mesh=(g,material)=>{const a=new T.Mesh(g,m[material]);model.add(a);return a;};
  for(const part of plan.parts){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(part.positions,3));g.setIndex(part.indices);g.computeVertexNormals();mesh(g,part.material).name=part.name;}
  const ell=(name,material,x,y,z,rx,ry,rz)=>{const o=mesh(new T.SphereGeometry(1,32,20),material);o.name=name;o.position.set(x,y,z);o.scale.set(rx,ry,rz);return o;};
  for(const q of [-1,1]){
   const x=q*hw*.48,y=bottom+headH*.53,z=hd*.82;
   const eye=ell("eye","white",x,y,z,hw*.35*p.eye,headH*.115*p.eye,hd*.17);eye.rotation.y=q*.35;
   const iris=ell("iris","eyes",x,y,z+hd*.145,hw*.18*p.eye,headH*.103*p.eye,hd*.055);iris.rotation.y=q*.3;
   ell("pupil","ink",x,y,z+hd*.19,hw*.075*p.eye,headH*.072*p.eye,hd*.028);
   ell("catchlight","white",x-hw*.04,y+headH*.034,z+hd*.22,hw*.035,headH*.025,hd*.015);
   ell("brow","hair",x,y+headH*.16,z-hd*.025,hw*.29,headH*.025,hd*.04).rotation.z=q*.10;
   ell("ear","skin",q*hw*.97,bottom+headH*.40,0,hw*.15,headH*.11,hd*.24);
   const ax=q*(p.shoulderW/2+.012*p.h)+q*.042*p.h,ay=p.shoulder-p.h*p.arm;
   ell("hand","skin",ax,ay-.028*p.h,0,.019*p.h,.044*p.h,.020*p.h);
   ell("shoe","shoes",q*p.hipW*.24,.039*p.h,.033*p.h,.036*p.h,.039*p.h,.071*p.h);
  }
  ell("nose","skin",0,bottom+headH*.35,hd*.93,hw*.10,headH*.065,hd*.14);
  ell("mouth","lip",0,bottom+headH*.20,hd*.78,hw*.18,headH*.018,hd*.04);
  if(c.hairStyle!=="bald"){
   const vol=p.volume,cap=mesh(new T.SphereGeometry(1,48,32,0,Math.PI*2,0,Math.PI*.52),"hair");cap.position.set(0,bottom+headH*.57,-hd*.07);cap.scale.set(hw*1.08*vol,headH*.48,hd*1.08);
   const long=["long","wavy","hime","braid","ponytail","twin-tails"].includes(c.hairStyle),len=long?headH*1.0:c.hairStyle==="bob"?headH*.56:headH*.29;
   for(const q of [-1,1]){ell("side hair","hair",q*hw*.90,bottom+headH*.45-len*.28,-hd*.08,hw*.25*vol,len*.71,hd*.56).rotation.z=q*.10;}
   ell("rear hair","hair",0,bottom+headH*.40-len*.25,-hd*.66,hw*.98*vol,len*.79,hd*.57);
   for(let j=0;j<5;j++){const q=(j-2)/2;ell("fringe","hair",q*hw*.68,bottom+headH*(.78-Math.abs(q)*.04),hd*.62,hw*.28,headH*.21,hd*.33).rotation.z=-.42+q*.30;}
   if(c.hairStyle==="bun")ell("bun","hair",0,bottom+headH*.92,-hd*.77,hw*.64,headH*.25,hd*.7);
  }
 }
 view(v){if(!this.ready||!this.height)return;const h=this.height,y=h*.50,d=h*3;this.orbit.target.set(0,v==="portrait"?h*.88:y,0);this.camera.position.set(...({front:[0,y,d],left:[d,y,0],right:[-d,y,0],back:[0,y,-d],portrait:[0,h*.88,d]}[v]||[0,y,d]));this.camera.zoom=v==="portrait"?3.2:1;this.camera.updateProjectionMatrix();this.orbit.update();}
 async png(){if(!this.model)throw Error("Generate a character first.");this.renderer.render(this.scene,this.camera);return new Promise((resolve,reject)=>this.renderer.domElement.toBlob(b=>b?resolve(b):reject(Error("PNG export failed")),"image/png"));}
}
