/* Dependency-free procedural clothed 3D viewport. */
(function(){
"use strict";
const pi=Math.PI, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function shade(h,k){return "rgb("+rgb(h).map(v=>Math.round(clamp(v*k,0,255))).join(",")+")";}
class Renderer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext("2d");this.yaw=0;this.pitch=0;this.zoom=1;this.focus=null;this.mannequin=false;this.images=new Map();this.character=null;this.assets=[];this.pending=false;
  let drag=null;canvas.addEventListener("pointerdown",e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener("pointermove",e=>{if(!drag)return;this.yaw+=(e.clientX-drag[0])*.012;this.pitch=clamp(this.pitch+(e.clientY-drag[1])*.008,-.65,.65);drag=[e.clientX,e.clientY];this.request();});
  for(const t of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(t,()=>drag=null);
  canvas.addEventListener("wheel",e=>{e.preventDefault();this.zoom=clamp(this.zoom*Math.exp(-e.deltaY*.001),.65,2.4);this.request();},{passive:false});
  new ResizeObserver(()=>this.request()).observe(canvas);
 }
 set(c,a){if(this.character?.id!==c?.id||!c||c.age<18)this.mannequin=false;this.character=c;this.assets=a;this.request();}
 setMannequin(enabled){this.mannequin=!!enabled&&Number(this.character?.age)>=18;this.request();return this.mannequin;}
 camera(yaw,pitch=0,zoom=1,focus=null){this.yaw=yaw;this.pitch=pitch;this.zoom=zoom;this.focus=focus;this.request();}
 request(){if(this.pending)return;this.pending=true;requestAnimationFrame(()=>{this.pending=false;this.draw();});}
 transform(p){let [x,y,z]=p;y-=(this.centerY??.92);const a=this.yaw,b=this.pitch;const X=x*Math.cos(a)+z*Math.sin(a),Z=-x*Math.sin(a)+z*Math.cos(a);return [X,y*Math.cos(b)-Z*Math.sin(b),y*Math.sin(b)+Z*Math.cos(b)];}
 project(p){const [x,y,z]=this.transform(p);return [this.w/2+x*this.s,this.h*.51-y*this.s,z];}
 ellipsoid(cx,cy,cz,rx,ry,rz,color,res=14){const lat=10;
  const point=(i,j)=>{const a=i*pi/lat,b=j*2*pi/res;return [cx+rx*Math.sin(a)*Math.cos(b),cy+ry*Math.cos(a),cz+rz*Math.sin(a)*Math.sin(b)];};
  for(let i=0;i<lat;i++)for(let j=0;j<res;j++){
   const ps=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)], mid=ps.reduce((a,p)=>a.map((v,k)=>v+p[k]/4),[0,0,0]);
   const n=[(mid[0]-cx)/rx,(mid[1]-cy)/ry,(mid[2]-cz)/rz], v=this.transform([n[0],n[1]+(this.centerY??.92),n[2]]);
   if(v[2]<-.04)continue;
   const projected=ps.map(p=>this.project(p));const light=clamp(.65+.25*v[2]+.18*v[1]-.12*v[0],.45,1.12);
   this.items.push({z:projected.reduce((a,p)=>a+p[2]/4,0),draw:()=>{const c=this.ctx;c.beginPath();projected.forEach((p,k)=>k?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=shade(color,light);c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=.55;c.stroke();}});
  }
 }
 // Continuous section mesh with interpolated rings and slope-aware surface normals.
 sectionMesh(rings,color,res=36){
  const dense=[];
  for(let i=0;i<rings.length-1;i++){
   const a=rings[i],b=rings[i+1];
   for(let k=0;k<3;k++){const t=k/3;dense.push(a.map((v,j)=>v+(b[j]-v)*t));}
  }
  dense.push(rings[rings.length-1]);
  const point=(ring,k)=>{const [y,rx,rz,front=0,cx=0,cz=0]=ring,t=k*2*pi/res;return [cx+rx*Math.cos(t),y,cz+rz*Math.sin(t)+front*Math.max(0,Math.sin(t))**2];};
  for(let i=0;i<dense.length-1;i++)for(let j=0;j<res;j++){
   const ps=[point(dense[i],j),point(dense[i+1],j),point(dense[i+1],j+1),point(dense[i],j+1)];
   const a=ps[1].map((v,k)=>v-ps[0][k]),b=ps[3].map((v,k)=>v-ps[0][k]);
   const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],length=Math.hypot(...n);
   if(length<1e-10)continue;
   const v=this.transform([n[0]/length,n[1]/length+(this.centerY??.92),n[2]/length]);
   if(v[2]<-.04)continue;
   const projected=ps.map(p=>this.project(p)),light=clamp(.65+.25*v[2]+.18*v[1]-.12*v[0],.45,1.12);
   this.items.push({z:projected.reduce((a,p)=>a+p[2]/4,0),draw:()=>{const c=this.ctx;c.beginPath();projected.forEach((p,k)=>k?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=shade(color,light);c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=.55;c.stroke();}});
  }
 }
 garment(rings,color,res=36){this.sectionMesh(rings,color,res);}
 decal(pos,a,asset,normal=[0,0,1]){
  const n=this.transform([normal[0],normal[1]+(this.centerY??.92),normal[2]]);if(n[2]<.15)return;
  const p=this.project(pos), size=this.s*.045*a.scale, c=this.ctx;
  this.items.push({z:p[2]+.005,draw:()=>{c.save();c.translate(p[0],p[1]);c.rotate(a.rotation*pi/180);c.scale(Math.max(.2,n[2]),1);c.globalAlpha=a.opacity;c.strokeStyle=asset.color;c.fillStyle=asset.color;c.lineWidth=Math.max(1,size*.19);
   if(asset.type==="piercing"){c.beginPath();c.arc(0,0,size*.38,0,2*pi);if(asset.design==="ring")c.stroke();else c.fill();}
   else if(asset.design==="image"&&asset.image){let img=this.images.get(asset.image);if(!img){img=new Image();img.onload=()=>this.request();img.src=asset.image;this.images.set(asset.image,img);}if(img.complete&&img.naturalWidth)c.drawImage(img,-size,-size,size*2,size*2);}
   else{c.beginPath();if(asset.design==="lines"){for(let j=-1;j<=1;j++){c.moveTo(-size*.8,j*size*.38);c.lineTo(size*.8,j*size*.38);}c.stroke();}else{const count=asset.design==="diamond"?4:10;for(let j=0;j<count;j++){const t=j*2*pi/count-pi/2,r=asset.design==="diamond"?size:j%2?size*.42:size;const x=r*Math.cos(t),y=r*Math.sin(t);j?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fill();}}
   c.restore();}});
 }
 draw(){const canvas=this.canvas,c=this.ctx,dpr=Math.min(devicePixelRatio||1,2),w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);c.setTransform(dpr,0,0,dpr,0,0);this.w=w;this.h=h;const tallFit=clamp((this.character?.height||170)/170,.55,1.5);this.centerY=(this.focus??.92)*tallFit;this.s=Math.min(w*.75,h*.44/Math.max(1,tallFit))*this.zoom;this.items=[];
  const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,"#202a33");bg.addColorStop(1,"#10171d");c.fillStyle=bg;c.fillRect(0,0,w,h);
  c.strokeStyle="#ffffff12";c.lineWidth=1;for(let i=-5;i<=5;i++){const p=this.project([i*.16,0,-.7]),q=this.project([i*.16,0,.7]);c.beginPath();c.moveTo(...p.slice(0,2));c.lineTo(...q.slice(0,2));c.stroke();const r=this.project([-.8,0,i*.16]),s=this.project([.8,0,i*.16]);c.beginPath();c.moveTo(...r.slice(0,2));c.lineTo(...s.slice(0,2));c.stroke();}
  const ch=this.character;if(!ch){c.fillStyle="#a5b2bf";c.font="15px system-ui";c.textAlign="center";c.fillText("Select or create a character",w/2,h/2);return;}
  const tall=clamp(ch.height/170,.55,1.5),mass=clamp(Math.sqrt(ch.weight/65)/Math.sqrt(tall),.65,1.9),body=mass*(.85+ch.build*.003),frame=ch.frame==="feminine"?1:ch.frame==="masculine"?-1:0,shoulder=(.20+ch.shoulders*.0015-frame*.022)*body,hip=(.16+ch.hips*.0012+frame*.025)*body,waist=(.13+(ch.waist??50)*.0011-frame*.018)*body;
  const face=.105*(.8+ch.faceWidth*.004), eye=.018*(.65+ch.eyeSize*.007), nose=.022*(.65+ch.noseSize*.007),jaw=face*(.70+(ch.jawWidth??50)*.0035-frame*.045),lip=.026+(ch.lipShape??50)*.00012;
  const legShift=((ch.legLength??50)-50)*.002,armShift=((ch.armLength??50)-50)*.002,definition=(ch.muscleTone??50)/100;
  const bodyY=y=>y<=.92?y*(.92+legShift)/.92:y<=1.43?y+legShift*(1.43-y)/.51:y;
  const armY=y=>bodyY(y)-(1.36-y)*armShift;
  const el=(x,y,z,rx,ry,rz,col,res)=>this.ellipsoid(x,bodyY(y)*tall,z,rx,ry*tall,rz,col,res);
  const section=(rings,col)=>this.sectionMesh(rings.map(([y,rx,rz,front=0,cx=0,cz=0])=>[bodyY(y)*tall,rx,rz,front,cx,cz]),col);
  const limb=(rings,col,vertical=bodyY)=>this.sectionMesh(rings.map(([y,rx,rz,cx=0,cz=0])=>[vertical(y)*tall,rx,rz,0,cx,cz]),col,24);
  const mannequin=this.mannequin&&Number(ch.age)>=18, skin=ch.skin, top=mannequin?skin:ch.top, pants=mannequin?skin:ch.bottom, shoes=mannequin?skin:ch.shoes;
  const bust=ch.age>=18?clamp(ch.bust??27,0,100)/100:0, projection=body*(.018+bust*.09);
  // Shared smooth silhouette: clothing colours in normal mode, character skin tone in adult form study.
  section([[.91,hip*.87,.117*body,0],[1.00,waist,.108*body,0],[1.10,waist,.110*body,projection*.12],[1.17,shoulder*.77,.125*body,projection*.65],[1.23,shoulder*.86,.137*body,projection],[1.28,shoulder*.94,.132*body,projection*.64],[1.32,shoulder,.123*body,projection*.18],[1.39,shoulder*.79,.09*body,0],[1.43,.052,.054,0]],top);
  el(0,.92,0,hip,.15,.13*body,pants);
  el(0,1.43,0,.053,.10,.058,skin);
  // Subtle shoulder and neck transition, also visible with everyday clothing.
  for(const sign of [-1,1])el(sign*.053,1.395,.018,.048,.045,.047,skin,20);
  for(const side of [-1,1]){
   const x=side*shoulder*.98, leg=side*hip*.53;
   const sleeve=!mannequin&&(ch.outfit==="formal"||ch.outfit==="adventure");
   const armR=body*(.056+definition*.012);
   const upper=[[1.10,armR*.82,armR*.85,x*1.12,0],[1.17,armR,armR,x*1.07,0],[1.25,armR*1.22,armR*1.14,x,0],[1.32,armR*1.19,armR*1.10,x*.97,0],[1.36,armR*.48,armR*.52,x*.94,0]];
   const lower=[[.79,armR*.55,armR*.54,x*1.27,0],[.87,armR*.80,armR*.80,x*1.24,0],[.96,armR*.96,armR*.90,x*1.19,0],[1.04,armR*.86,armR*.86,x*1.15,0],[1.10,armR*.82,armR*.85,x*1.12,0]];
   limb(upper,mannequin?skin:top,armY);limb(lower,sleeve?top:skin,armY);
   this.ellipsoid(x*1.28,armY(.73)*tall,.01,.042*body,.067*tall,.038*body,skin,20);
   const thigh=body*(.086+definition*.014),calf=body*(.060+definition*.012);
   limb([[.10,.044*body,.046*body,leg,0],[.20,calf*.9,calf*.94,leg,-.006],[.33,calf,calf*1.1,leg,-.008],[.45,calf*.84,calf*.87,leg,.008],[.52,thigh*.74,thigh*.78,leg,.01],[.62,thigh*.90,thigh*.95,leg,.008],[.74,thigh,thigh,leg,0],[.86,thigh*1.05,thigh*1.05,leg,0],[.94,thigh*.82,thigh*.9,leg,0]],pants);
   el(leg,.072,.045,.089*body,.073,mannequin?.105*body:.15*body,shoes);
  }
  if(!mannequin&&ch.outfit==="formal"){el(0,1.26,.126*body,.029,.145,.013,"#d1d5dc");el(0,1.25,.143*body,.015,.11,.015,pants);}
  if(!mannequin&&ch.outfit==="adventure")el(0,.98,.12*body,hip*.9,.035,.038,"#6b4d34");
  if(!mannequin&&ch.outfit==="athletic")for(const sign of [-1,1])el(sign*shoulder*.7,1.19,.10*body,.022,.18,.018,"#a4b9b3");
  el(0,1.65,0,face,.116,.10,skin,24);
  el(0,1.575,.004,jaw,.080,.087,skin,24);
  for(const sign of [-1,1]){
   el(sign*face*.99,1.62,0,.023,.048,.024,skin);
   el(sign*face*.44,1.66,.089,eye*1.34,.014,.013,"#e4e6e5");
   el(sign*face*.44,1.66,.101,eye*.63,.010,.008,ch.eyes);
   el(sign*face*.44,1.66,.107,eye*.29,.007,.004,"#17171a");
   el(sign*face*.44,1.69,.087,.025,.007,.008,ch.hair);
  }
  el(0,1.62,.105,nose,.031,.026,skin);el(0,1.568,.092,lip,.008+(ch.lipShape??50)*.000035,.009,"#8e5d54");
  if(ch.hairStyle!=="bald"){
   el(0,1.73,-.028,face*1.08,.085,.112,ch.hair);
   if(["bob","long"].includes(ch.hairStyle))for(const sign of [-1,1])el(sign*face*.88,ch.hairStyle==="long"?1.46:1.60,-.035,.037,ch.hairStyle==="long"?.22:.11,.080,ch.hair);
   if(ch.hairStyle==="bun")el(0,1.76,-.105,.075,.07,.07,ch.hair);
   if(ch.hairStyle==="ponytail") {el(0,1.70,-.12,.06,.065,.065,ch.hair);el(0,1.49,-.13,.052,.19,.058,ch.hair);}
   if(ch.hairStyle==="braid"){for(let j=0;j<7;j++)el((j%2?1:-1)*.018,1.65-j*.058,-.125,.045,.045,.042,ch.hair);}
   if(ch.hairStyle==="wavy"){for(const sign of [-1,1])for(let j=0;j<5;j++)el(sign*(face*.86+Math.sin(j*1.7)*.017),1.69-j*.07,-.044,.045,.065,.085,ch.hair);}
  }
  const slots={"left-ear":[-face,1.60,.022],"right-ear":[face,1.60,.022],"nose":[.018,1.615,.127],"left-brow":[-face*.44,1.70,.099],"right-brow":[face*.44,1.70,.099],"left-cheek":[-face*.68,1.60,.079],"right-cheek":[face*.68,1.60,.079],"left-forearm":[-shoulder*1.25,.87,.056*body],"right-forearm":[shoulder*1.25,.87,.056*body],"left-hand":[-shoulder*1.28,.72,.056],"right-hand":[shoulder*1.28,.72,.056],"neck":[0,1.45,.058]};
  for(const a of ch.attachments){const asset=this.assets.find(x=>x.id===a.assetId),p=slots[a.slot];if(!asset||!p)continue;if(!mannequin&&asset.type==="tattoo"&&a.slot.includes("forearm")&&["formal","adventure"].includes(ch.outfit))continue;this.decal([p[0],(a.slot.includes("forearm")||a.slot.includes("hand")?armY(p[1]):bodyY(p[1]))*tall,p[2]],a,asset);}
  this.items.sort((a,b)=>a.z-b.z).forEach(i=>i.draw());c.fillStyle="#a0b0ba";c.font="12px system-ui";c.textAlign="left";c.fillText((mannequin?"FORM STUDY  /  ":"")+ch.height+" cm  /  "+ch.weight+" kg",14,h-16);
 }
 export(){this.draw();return this.canvas.toDataURL("image/png");}
}
globalThis.PersonaRenderer=Renderer;
})();