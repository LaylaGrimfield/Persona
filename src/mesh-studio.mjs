/* Original clothed character prototype. No avatar assets, imports or server.
   Reference: British adult anthropometric estimates (AmesWeb/Bodyspace).
   Ratios are design starting points, not a population-fitted anatomical model. */
const clamp=(v,a,b,d)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):d;
const unit=(c,k,d=50)=>clamp(c[k],0,100,d)/100;
export const MESH_VERSION="4.4.0";
export const reference=Object.freeze({stature:1610,shoulderHeight:1310,hipHeight:810,kneeHeight:500,shoulderBreadth:355,hipBreadth:370,headBreadth:145,headLength:180,handLength:175,footLength:235});
export function proportions(c={}){
 const h=clamp(c.height,140,210,165)/100,build=.85+.3*unit(c,"build"),leg=unit(c,"legLength")-.5,anime=unit(c,"animeIntensity",75);
 const hip=h*(reference.hipHeight/reference.stature+.055+leg*.07),shoulder=h*(reference.shoulderHeight/reference.stature-.02);
 return {h,hip,shoulder,knee:hip*.52,headH:h*(.135+.023*anime),headW:h*(reference.headBreadth/reference.stature)*(.96+.22*anime)*(.83+.34*unit(c,"faceWidth")),shoulderW:h*(reference.shoulderBreadth/reference.stature)*(.85+.30*unit(c,"shoulders",42))*build,hipW:h*(reference.hipBreadth/reference.stature)*(.83+.34*unit(c,"hips",55))*build,waistW:h*.166*(.8+.4*unit(c,"waist"))*build,build,chestFit:unit(c,"bust",27),arm: .30+.12*unit(c,"armLength"),eye:.80+.40*unit(c,"eyeSize"),jaw:.80+.35*unit(c,"jawWidth"),volume:.85+.30*unit(c,"hairVolume",55)};
}
// Closed elliptical loft. Rings: [height, x radius, z radius, x center, z center].
// Smoothly interpolate widths and centers; keep mesh winding outward.
// Shape-preserving cubic interpolation avoids the pinched, segmented look of
// easing every ring independently. Adjacent spans share the same tangent.
function profile(rings,y){
 let j=0;while(j<rings.length-2&&y>rings[j+1][0])j++;
 const a=rings[j],b=rings[j+1],dy=b[0]-a[0],t=Math.max(0,Math.min(1,(y-a[0])/dy));
 const slope=(i,k)=>(rings[i+1][k]-rings[i][k])/(rings[i+1][0]-rings[i][0]);
 const tangent=(i,k)=>{if(i===0)return slope(0,k);if(i===rings.length-1)return slope(i-1,k);const l=slope(i-1,k),r=slope(i,k);return l*r<=0?0:2*l*r/(l+r);};
 return [y,...[1,2,3,4].map(k=>(2*t*t*t-3*t*t+1)*a[k]+(t*t*t-2*t*t+t)*dy*tangent(j,k)+(-2*t*t*t+3*t*t)*b[k]+(t*t*t-t*t)*dy*tangent(j+1,k))];
}
export function loft(rings,segments=40,subdivisions=5,modify=null){
 if(rings.some((r,i)=>i&&r[0]<=rings[i-1][0]))throw Error("Nonascending mesh landmarks");
 const rows=[];
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<subdivisions;i++)rows.push(profile(rings,rings[j][0]+(rings[j+1][0]-rings[j][0])*i/subdivisions));
 rows.push(rings.at(-1));const positions=[],indices=[];
 for(const [y,rx,rz,x,z] of rows)for(let i=0;i<segments;i++){const t=2*Math.PI*i/segments,point=[x+rx*Math.cos(t),y,z+rz*Math.sin(t)];positions.push(...(modify?modify(point,t):point));}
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
 const add=(name,material,rings,segments=40,modify=null,subdivisions=5)=>parts.push({name,material,rings,...loft(rings,segments,subdivisions,modify)});
 // The torso is an opaque tailored garment, not exposed anatomical geometry.
 add("tailored top","top",[ring(hem,rx*.97,sz*.95),ring(hip+.02*h,rx*.93,sz*.92),ring(waistY,waistW/2,sz*.84),ring(waistY+(shoulder-waistY)*.48,shoulderW*.42,sz),ring(shoulder-.018*h,shoulderW*.51,sz*.76),ring(shoulder+.008*h,shoulderW*.38,sz*.57),ring(neckY,.045*h,.043*h)]);
 add("trouser yoke","bottom",[ring(hem-.060*h,rx*.84,sz*.80),ring(hem-.035*h,rx*.97,sz*.93),ring(hem+.018*h,rx*.98,sz*.94)]);
 add("waistband","bottom",[ring(hem-.015*h,rx*.98,sz*.96),ring(hem+.012*h,rx*.99,sz*.96)]);
 for(const q of [-1,1]){
  const cx=q*rx*.49,footX=q*rx*.48,ankle=.065*h;
  add("trouser "+q,"bottom",[ring(ankle,.028*h,.030*h,footX),ring(ankle+.05*h,.032*h,.033*h,footX),ring(knee*.68,.040*h*build,.046*h*build,cx),ring(knee,.037*h*build,.042*h*build,cx),ring(hip*.76,rx*.48,sz*.88,cx),ring(hem-.035*h,rx*.53,sz*.89,cx),ring(hem+.012*h,rx*.51,sz*.90,cx)]);
  const ax=q*(shoulderW/2+.012*h),elbowY=shoulder-h*.17,handY=shoulder-h*p.arm,ex=ax+q*.018*h,wx=ax+q*.042*h;
  add("sleeve "+q,"top",[ring(shoulder-.11*h,.043*h*build,.041*h*build,ax+q*.012*h),ring(shoulder-.06*h,.046*h*build,.045*h*build,ax),ring(shoulder-.015*h,.044*h*build,.045*h*build,ax-q*.018*h),ring(shoulder+.004*h,.028*h,.030*h,ax-q*.035*h)]);
  add("arm "+q,"skin",[ring(handY,.015*h,.013*h,wx),ring(handY+.035*h,.020*h*build,.018*h*build,wx-q*.006*h),ring(handY+(elbowY-handY)*.63,.026*h*build,.025*h*build,ex+q*.006*h),ring(elbowY,.024*h*build,.025*h*build,ex),ring(shoulder-.12*h,.034*h*build,.033*h*build,ax+q*.012*h),ring(shoulder-.075*h,.036*h*build,.034*h*build,ax+q*.008*h)]);
  add("palm "+q,"skin",[ring(handY-.045*h,.018*h,.012*h,wx),ring(handY-.025*h,.019*h,.013*h,wx),ring(handY+.005*h,.015*h,.013*h,wx)],24);
  for(let f=0;f<4;f++){const x=wx+q*(f-1.5)*.009*h,length=[.029,.035,.033,.026][f]*h,y=handY-.041*h;add("finger "+q+"-"+f,"skin",[ring(y-length,.002*h,.002*h,x+q*.002*h,.006*h),ring(y-length*.78,.004*h,.004*h,x,.004*h),ring(y-length*.3,.0045*h,.0045*h,x,.001*h),ring(y+.004*h,.0047*h,.005*h,x)],16);}
  add("thumb "+q,"skin",[ring(handY-.041*h,.003*h,.003*h,wx-q*.023*h,.009*h),ring(handY-.027*h,.0055*h,.005*h,wx-q*.025*h,.005*h),ring(handY-.009*h,.008*h,.007*h,wx-q*.011*h)],20);
 }
 add("neck","skin",[ring(neckY-.025*h,.030*h,.029*h),ring(neckY,.033*h,.033*h),ring(h-headH+.025*h,.035*h,.036*h)]);
 const bottom=h-headH,hw=headW/2,hd=headW*.57;
 const headRings=[ring(bottom,hw*.22,hd*.23,0,hd*.28),ring(bottom+headH*.07,hw*.48*p.jaw,hd*.49,0,hd*.19),ring(bottom+headH*.16,hw*.65*p.jaw,hd*.70,0,hd*.13),ring(bottom+headH*.29,hw*.88,hd*.90,0,hd*.04),ring(bottom+headH*.45,hw*.99,hd*.98),ring(bottom+headH*.59,hw,hd),ring(bottom+headH*.75,hw*.94,hd*.97,0,-hd*.02),ring(bottom+headH*.89,hw*.74,hd*.81,0,-hd*.04),ring(bottom+headH*.97,hw*.37,hd*.40),ring(h,hw*.015,hd*.015)];
 // Sculpt shallow eye sockets, cheek planes and a continuous nose bridge into the head mesh.
 const relief=(x,y)=>{const u=x/hw,v=(y-bottom)/headH,ga=(a,b,sx,sy)=>Math.exp(-(((u-a)/sx)**2+((v-b)/sy)**2));
  return hd*(.19*ga(0,.40,.16,.075)+.09*ga(0,.48,.12,.13)-.065*(ga(.47,.55,.31,.095)+ga(-.47,.55,.31,.095))+.045*(ga(.64,.36,.25,.12)+ga(-.64,.36,.25,.12))+.025*ga(0,.20,.30,.055));};
 const faceZ=(x,y)=>{const [,rx,rz,cx,cz]=profile(headRings,y);const f=Math.sqrt(Math.max(0,1-((x-cx)/rx)**2));return cz+rz*f+f**.35*relief(x,y);};
 add("sculpted head","skin",headRings,96,([x,y,z],angle)=>[x,y,z+Math.max(0,Math.sin(angle))**.35*relief(x,y)],10);
 // Individual tapered locks have a continuous curved silhouette, not overlapping spheres.
 const style=c.hairStyle||"long",vol=1+(p.volume-.85)*.55;
 if(style!=="bald"){
  // Angle-dependent hairline; use the actual cranium rather than a floating cap.
  const crownRings=[ring(0,.01,.01),ring(.25,.01,.01),ring(.5,.01,.01),ring(.75,.01,.01),ring(1,.01,.01)];
  const cap=loft(crownRings,96,10,([_,v,_z],angle)=>{
   const front=Math.max(0,Math.sin(angle)),rear=Math.max(0,-Math.sin(angle)),base=.48+.22*front-.14*rear;
   const y=bottom+headH*(base+(1-base)*v),[,rx,rz,cx,cz]=profile(headRings,y);
   const thickness=(1-v)*.025+Math.sin(Math.PI*v)*.035;
   const x=cx+(rx*(1.025+(vol-1)*.52)+hw*thickness)*Math.cos(angle);
   const z=cz+(rz*1.035+hd*thickness)*Math.sin(angle)+front**.35*Math.max(0,relief(x,y));
   return [x,y+headH*(.008+.032*v),z];
  });
  const n=cap.positions.length;cap.positions.splice(n-6,6,0,bottom+headH*.57,0,0,bottom+headH*1.04,0);
  parts.push({name:"scalp crown",material:"hair",...cap});
  const long=["long","wavy","hime","braid","ponytail","twin-tails"].includes(style),len=headH*(long?1.38:style==="bob"?.60:.33);
  for(let i=0;i<9;i++){
   const k=(i-4)/4,x=k*hw*.85*vol,y=bottom+headH*.67,z=-hd*(.69+.20*(1-k*k)),wave=style==="wavy"?Math.sin(i*1.7)*hw*.18:0;
   add("rear lock "+i,"hair",[ring(y-len,.008*hw,.015*hd,x+wave,-hd*.67),ring(y-len*.75,hw*.19*vol,hd*.22,x+wave,z),ring(y-len*.34,hw*.22*vol,hd*.24,x-wave*.4,z),ring(y,hw*.18*vol,hd*.22,x,z),ring(y+headH*.15,hw*.09,hd*.12,x*.87,z*.85)],24);
  }
  for(const q of [-1,1]){
   const y=bottom+headH*.73,x=q*hw*.91*vol;
   add("temple lock "+q,"hair",[ring(y-len*.83,hw*.018,hd*.025,x-q*hw*.10,hd*.26),ring(y-len*.60,hw*.14,hd*.17,x+q*hw*.05,hd*.36),ring(y-len*.22,hw*.19,hd*.25,x,hd*.44),ring(y,hw*.15,hd*.23,x-q*hw*.07,hd*.45)],24);
  }
  for(let j=0;j<7;j++){
   const q=(j-3)/3,y=bottom+headH*(style==="hime"?.62:.66+Math.abs(q)*.065),x=q*hw*.78;
   add("fringe strand "+j,"hair",[ring(y,hw*.012,hd*.012,x-hw*.11,faceZ(x-hw*.11,y)+hd*.035),ring(y+headH*.045,hw*.12,hd*.09,x-hw*.06,hd*.82),ring(bottom+headH*.83,hw*.17,hd*.14,x+hw*.045,Math.max(hd*.73,faceZ(x+hw*.045,bottom+headH*.83))),ring(bottom+headH*.96,hw*.10,hd*.12,x*.77,hd*.49)],24);
  }
 }
 return {p,parts,face:{bottom,hw,hd,headH,faceZ}};

}
// Merge the main clothed figure into one indexed, watertight surface.
// Keep facial detail, hair and fingers at their original higher local resolution.
export const corePart=p=>/^(tailored top|trouser yoke|waistband|trouser [-1]+|sleeve [-1]+|arm [-1]+|palm [-1]+|neck)$/.test(p.name);
// Visible material follows garment landmarks, not a random interior voxel.
export function shellMaterial(plan,x,y,z){
 const p=plan.p,h=p.h,hem=p.hip-.035*h,neck=h-p.headH-.025*h;
 if(y>=neck)return 2;
 const q=x<0?-1:1;
 if(y<=p.shoulder-.11*h){
  for(const name of ["arm "+q,"palm "+q]){
   const rings=plan.parts.find(v=>v.name===name).rings,lo=rings[0][0],hi=rings.at(-1)[0];
   if(y<lo-.009*h||y>hi+.009*h)continue;
   const [,rx,rz,cx,cz]=profile(rings,Math.max(lo,Math.min(hi,y)));
   if(Math.hypot((x-cx)/(rx+.009*h),(z-cz)/(rz+.009*h))<=1.05&&Math.abs(x)>p.waistW*.51)return 2;
  }
 }
 return y<hem?1:0;
}

// An opaque fitted garment's upper-torso volume, not a rescaled image.
// Compact smooth weights leave the neckline, sleeves and waist untouched.
export function chestFitOffset(p,x,y,z){
 const h=p.h,center=p.shoulder-.087*h,rx=p.shoulderW*.42;
 const u=Math.abs(x)/rx,v=Math.abs(y-center)/(.078*h);
 if(u>=1||v>=1||z<=0)return 0;
 const wx=(1-u*u)**2,wy=(1-v*v)**2,front=Math.min(1,z/(.052*h));
 const depth=(p.chestFit-.27)*.053*h;
 return depth*wx*wy*front*front;
}
// Stable fixed-substep spring for ordinary pose and secondary hair motion.
export function advanceSpring(state,target,dt,stiffness=65,damping=12){
 let x=state.x,v=state.v;const elapsed=clamp(dt,0,.1,0),n=Math.max(1,Math.ceil(elapsed*120)),step=elapsed/n;
 for(let i=0;i<n;i++){v+=(stiffness*(target-x)-damping*v)*step;x+=v*step;}
 if(Math.abs(x-target)<1e-5&&Math.abs(v)<1e-5){x=target;v=0;}
 return {x,v};
}

export function unifiedShell(plan,resolution=160){
 const parts=plan.parts.filter(corePart),step=plan.p.h/Math.max(80,Math.min(200,Math.round(resolution))),blend=step*.65;
 const materials=["top","bottom","skin"];
 let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const p of parts)for(let i=0;i<p.positions.length;i+=3)for(let k=0;k<3;k++){min[k]=Math.min(min[k],p.positions[i+k]);max[k]=Math.max(max[k],p.positions[i+k]);}
 const origin=min.map(v=>v-3.137*step),dims=max.map((v,k)=>Math.ceil((v-origin[k])/step)+4);
 const [nx,ny,nz]=dims,n=nx*ny*nz;
 if(n>2000000)throw Error("Mesh grid exceeds budget");
 const f=new Float32Array(n).fill(step*4),raw=new Float32Array(n).fill(Infinity),labels=new Uint8Array(n),stride=nx*nz;
 const index=(x,y,z)=>y*stride+z*nx+x;
 const coord=id=>{const y=Math.floor(id/stride),z=Math.floor((id-y*stride)/nx),x=id%nx;return [origin[0]+x*step,origin[1]+y*step,origin[2]+z*step];};
 for(const part of parts){
  const rr=part.rings,lo=rr[0][0],hi=rr.at(-1)[0],mi=materials.indexOf(part.material);
  const y0=Math.max(0,Math.floor((lo-origin[1]-3*step)/step)),y1=Math.min(ny-1,Math.ceil((hi-origin[1]+3*step)/step));
  for(let y=y0;y<=y1;y++){
   const Y=origin[1]+y*step,cy=Math.max(lo,Math.min(hi,Y)),[,rx,rz,cx,cz]=profile(rr,cy);
   const cap=Math.max(lo-Y,Y-hi),radius=Math.min(rx,rz);
   const x0=Math.max(0,Math.floor((cx-rx-3*step-origin[0])/step)),x1=Math.min(nx-1,Math.ceil((cx+rx+3*step-origin[0])/step));
   const z0=Math.max(0,Math.floor((cz-rz-3*step-origin[2])/step)),z1=Math.min(nz-1,Math.ceil((cz+rz+3*step-origin[2])/step));
   for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
    const radial=(Math.hypot((origin[0]+x*step-cx)/rx,(origin[2]+z*step-cz)/rz)-1)*radius;
    const value=Math.hypot(Math.max(0,radial),Math.max(0,cap))+Math.min(0,Math.max(radial,cap)),id=index(x,y,z);
    if(value<raw[id]){raw[id]=value;labels[id]=mi;}
    const old=f[id],q=Math.max(0,blend-Math.abs(old-value))/blend;
    f[id]=Math.min(old,value)-q*q*blend*.25;
   }
  }
 }
 const positions=[],indices=[],triangleMaterials=[],vertices=new Map();
 // Avoid vertices lying exactly on the isosurface and degenerating tetrahedra.
 for(let i=0;i<n;i++)if(Math.abs(f[i])<step*1e-6)f[i]=step*1e-6;
 const edge=(a,b)=>{if(a>b)[a,b]=[b,a];const key=a*n+b;if(vertices.has(key))return vertices.get(key);const p=coord(a),q=coord(b),t=f[a]/(f[a]-f[b]),id=positions.length/3;positions.push(...p.map((v,k)=>v+(q[k]-v)*t));vertices.set(key,id);return id;};
 const emit=(a,b,c,inside,outside,mat)=>{
  const ax=positions[a*3],ay=positions[a*3+1],az=positions[a*3+2],ux=positions[b*3]-ax,uy=positions[b*3+1]-ay,uz=positions[b*3+2]-az,vx=positions[c*3]-ax,vy=positions[c*3+1]-ay,vz=positions[c*3+2]-az;
  const i=coord(inside),o=coord(outside);
  if((uy*vz-uz*vy)*(o[0]-i[0])+(uz*vx-ux*vz)*(o[1]-i[1])+(ux*vy-uy*vx)*(o[2]-i[2])<0)[b,c]=[c,b];
  indices.push(a,b,c);triangleMaterials.push(shellMaterial(plan,(ax+positions[b*3]+positions[c*3])/3,(ay+positions[b*3+1]+positions[c*3+1])/3,(az+positions[b*3+2]+positions[c*3+2])/3));
 };
 const tets=[[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]];
 for(let y=0;y<ny-1;y++)for(let z=0;z<nz-1;z++)for(let x=0;x<nx-1;x++){
  const i=index(x,y,z),ids=[i,i+1,i+nx,i+nx+1,i+stride,i+stride+1,i+stride+nx,i+stride+nx+1];
  let signs=0;for(const id of ids)if(f[id]<0)signs++;if(signs===0||signs===8)continue;
  for(const tet of tets){
   const ins=[],out=[];for(const j of tet){const id=ids[j];(f[id]<0?ins:out).push(id);}if(!ins.length||!out.length)continue;
   const mat=labels[ins.reduce((best,id)=>raw[id]<raw[best]?id:best,ins[0])];
   if(ins.length===1){const a=ins[0];emit(edge(a,out[0]),edge(a,out[1]),edge(a,out[2]),a,out[0],mat);}
   else if(ins.length===3){const a=out[0];emit(edge(a,ins[0]),edge(a,ins[1]),edge(a,ins[2]),ins[0],a,mat);}
   else{const [a,b]=ins,[c,d]=out,ac=edge(a,c),ad=edge(a,d),bc=edge(b,c),bd=edge(b,d);emit(ac,ad,bd,a,c,mat);emit(ac,bd,bc,a,c,mat);}
  }
 }
 // Group triangles by material while keeping shared vertex indices for smooth normals.
 const groups=[],ordered=[];
 for(let m=0;m<materials.length;m++){const start=ordered.length;for(let i=0;i<triangleMaterials.length;i++)if(triangleMaterials[i]===m)ordered.push(indices[i*3],indices[i*3+1],indices[i*3+2]);groups.push({start,count:ordered.length-start,materialIndex:m});}
 for(let i=0;i<positions.length;i+=3)positions[i+2]+=chestFitOffset(plan.p,positions[i],positions[i+1],positions[i+2]);
 return {positions,indices:ordered,groups,materials,step};
}

export class MeshStudio{
 constructor(host,status){this.host=host;this.status=status;this.visible=false;this.seq=0;this.motionEnabled=true;this.motion={x:0,v:0};this.hairMotion={x:0,v:0};this.hairLocks=[];this.lastFrame=0;}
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
 hide(){this.visible=false;if(this.frame)cancelAnimationFrame(this.frame);this.frame=null;this.lastFrame=0;this.resetMotion();}
 resetMotion(){this.motion={x:0,v:0};this.hairMotion={x:0,v:0};if(this.model)this.model.rotation.z=0;for(const lock of this.hairLocks)lock.rotation.z=0;}
 setMotionEnabled(value){this.motionEnabled=!!value;if(!value)this.resetMotion();}
 previewMotion(){if(!this.model)return;this.motion={x:0,v:.56};this.hairMotion={x:0,v:0};}
 loop(now=performance.now()){if(!this.visible||!this.ready){this.frame=null;return;}
 const dt=this.lastFrame?Math.min(.1,(now-this.lastFrame)/1000):0;this.lastFrame=now;
 if(this.model){
  this.motion=advanceSpring(this.motion,0,dt,54,10);
  this.hairMotion=this.motionEnabled?advanceSpring(this.hairMotion,-this.motion.v*.07,dt,42,9):{x:0,v:0};
  this.model.rotation.z=this.motion.x;
  for(const lock of this.hairLocks)lock.rotation.z=Math.max(-.065,Math.min(.065,this.hairMotion.x));
 }
 this.orbit.update();this.renderer.render(this.scene,this.camera);this.frame=requestAnimationFrame(t=>this.loop(t));}
 clear(){this.resetMotion();this.hairLocks=[];if(this.model){this.scene.remove(this.model);this.model.traverse(o=>{if(o.isMesh){o.geometry.dispose();}});for(const mat of this.materials||[])mat.dispose();}this.model=null;}
 async select(c){const seq=++this.seq;try{await this.init();if(seq!==this.seq||!this.visible)return;if(!c||Number(c.age)<18){this.clear();this.status.textContent="Select an adult character to preview this prototype.";return;}const first=this.characterId!==c.id;this.characterId=c.id;this.build(c);if(first)this.view("front");this.show();this.status.textContent="Mesh engine "+MESH_VERSION+" · Generated locally · "+Math.round(this.height*100)+" cm · continuous clothed mesh";}catch(e){this.status.textContent="3D unavailable: "+e.message;}}
 build(c){
  this.clear();const T=this.T,plan=geometryPlan(c),p=plan.p,{bottom,hw,hd,headH,faceZ}=plan.face;this.height=p.h;this.span=p.h*.59;this.resize();
  const mat=(color)=>new T.MeshStandardMaterial({color:/^#[0-9a-f]{6}$/i.test(color||"")?color:"#8c799d",roughness:.8});
  const m={skin:mat(c.skin),hair:mat(c.hair),eyes:mat(c.eyes),top:mat(c.top),bottom:mat(c.bottom),shoes:mat(c.shoes),white:mat("#fff5ef"),ink:mat("#241d2d"),lip:mat("#a06570")};this.materials=Object.values(m);
  const model=new T.Group();this.model=model;this.scene.add(model);
  const mesh=(g,material)=>{const a=new T.Mesh(g,m[material]);model.add(a);return a;};
  const shell=unifiedShell(plan),shellGeometry=new T.BufferGeometry();shellGeometry.setAttribute("position",new T.Float32BufferAttribute(shell.positions,3));shellGeometry.setIndex(shell.indices);for(const group of shell.groups)shellGeometry.addGroup(group.start,group.count,group.materialIndex);shellGeometry.computeVertexNormals();const core=new T.Mesh(shellGeometry,shell.materials.map(k=>m[k]));core.name="continuous clothed shell";model.add(core);
  for(const part of plan.parts.filter(p=>!corePart(p))){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(part.positions,3));g.setIndex(part.indices);g.computeVertexNormals();const object=mesh(g,part.material);object.name=part.name;if(/^(rear lock|temple lock) /.test(part.name)){const anchor=part.rings.at(-1);g.translate(-anchor[3],-anchor[0],-anchor[4]);object.position.set(anchor[3],anchor[0],anchor[4]);this.hairLocks.push(object);}}
  const ell=(name,material,x,y,z,rx,ry,rz)=>{const o=mesh(new T.SphereGeometry(1,32,20),material);o.name=name;o.position.set(x,y,z);o.scale.set(rx,ry,rz);return o;};
  // Face features follow the sculpted head surface instead of protruding as spheres.
  const patch=(name,material,x,y,rx,ry,offset,almond=false)=>{
   const pos=[x,y,faceZ(x,y)+offset],idx=[],N=64,R=16;
   for(let j=1;j<=R;j++)for(let i=0;i<N;i++){const t=2*Math.PI*i/N,r=j/R,dx=rx*Math.cos(t)*r,dy=ry*Math.sin(t)*r*(almond?.74+.26*Math.abs(Math.sin(t)):1);const xx=x+dx,yy=y+dy;pos.push(xx,yy,faceZ(xx,yy)+offset);}
   for(let i=0;i<N;i++)idx.push(0,1+i,1+(i+1)%N);
   for(let j=0;j<R-1;j++)for(let i=0;i<N;i++){const a=1+j*N+i,b=1+j*N+(i+1)%N,c=a+N,d=b+N;idx.push(a,c,b,b,c,d);}
   const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();mesh(g,material).name=name;
  };
  const curve=(name,material,points,radius)=>{const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)));mesh(new T.TubeGeometry(path,24,radius,8,false),material).name=name;};
  for(const q of [-1,1]){
   const x=q*hw*.47,y=bottom+headH*.55,rx=hw*.34*p.eye,ry=headH*.083*p.eye;
   patch("eye white","white",x,y,rx,ry,hd*.012,true);
   const irisX=x-q*hw*.025;
   patch("iris","eyes",irisX,y,rx*.53,ry*.87,hd*.018);
   patch("pupil","ink",irisX,y,rx*.22,ry*.64,hd*.024);
   patch("catchlight","white",irisX-rx*.17,y+ry*.30,rx*.14,ry*.17,hd*.030);
   const points=[];for(let i=0;i<=12;i++){const t=Math.PI*i/12,xx=x+rx*Math.cos(t),yy=y+ry*Math.sin(t)*(.74+.26*Math.sin(t));points.push([xx,yy,faceZ(xx,yy)+hd*.021]);}curve("upper eyelid","ink",points,hw*.012);
   const brow=[];for(let i=0;i<=8;i++){const k=i/8*2-1,xx=x+k*rx*.84,yy=y+headH*.115+headH*.012*(1-k*k);brow.push([xx,yy,faceZ(xx,yy)+hd*.018]);}curve("eyebrow","hair",brow,hw*.012);
   ell("ear","skin",q*hw*.96,bottom+headH*.40,0,hw*.15,headH*.10,hd*.22);
   const shoe=ell("shoe","shoes",q*p.hipW*.24,.039*p.h,.033*p.h,.036*p.h,.039*p.h,.071*p.h);shoe.rotation.y=q*.075;
  }
  const mouth=[];for(let i=0;i<=12;i++){const k=i/6-1,x=k*hw*.19,y=bottom+headH*(.205+.012*k*k);mouth.push([x,y,faceZ(x,y)+hd*.014]);}curve("mouth line","lip",mouth,hw*.009);

 }
 view(v){if(!this.ready||!this.height)return;const h=this.height,y=h*.50,d=h*3;this.orbit.target.set(0,v==="portrait"?h*.88:y,0);this.camera.position.set(...({front:[0,y,d],left:[d,y,0],right:[-d,y,0],back:[0,y,-d],portrait:[0,h*.88,d]}[v]||[0,y,d]));this.camera.zoom=v==="portrait"?2.65:1;this.camera.updateProjectionMatrix();this.orbit.update();}
 async png(){if(!this.model)throw Error("Generate a character first.");this.renderer.render(this.scene,this.camera);return new Promise((resolve,reject)=>this.renderer.domElement.toBlob(b=>b?resolve(b):reject(Error("PNG export failed")),"image/png"));}
}
