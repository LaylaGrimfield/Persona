/* Persona vector turnaround renderer. All character geometry is native SVG. */
(function(){
"use strict";
const views=["front","left","right","back"], names={front:"Front",left:"Left",right:"Right",back:"Back"};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const num=(v,d=50)=>Number.isFinite(Number(v))?Number(v):d;
const col=(v,d="#9b7967")=>/^#[0-9a-f]{6}$/i.test(v||"")?v:d;
const esc=v=>String(v??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[x]));
const n=v=>Number(v.toFixed(2));
const tone=(h,k)=>"#"+[1,3,5].map(i=>Math.round(clamp(parseInt(h.slice(i,i+2),16)*k,0,255)).toString(16).padStart(2,"0")).join("");
const path=(d,fill="none",stroke="none",sw=1,extra="")=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
const ellipse=(x,y,rx,ry,fill,stroke="none",sw=1)=>'<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(rx)+'" ry="'+n(ry)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const group=(id,content,transform="")=>'<g id="'+id+'"'+(transform?' transform="'+transform+'"':'')+'>'+content+'</g>';
const txt=(x,y,v,size=12,fill="#a9b8c2",anchor="middle")=>'<text x="'+x+'" y="'+y+'" font-family="system-ui,sans-serif" font-size="'+size+'" fill="'+fill+'" text-anchor="'+anchor+'">'+esc(v)+'</text>';
// Approximate tailoring geometry, not a medical model or a garment fit guarantee.
function garmentFit(c,baseShoulders,build){
 const band=clamp(num(c.band,75),60,120), size=clamp(num(c.bust,27),0,100)/100;
 const support=clamp(num(c.support,50),0,100)/100;
 const active=Number(c.age)>=18, fullness=active?size:0;
 const bandFactor=Math.pow(band/75,.75);
 const nominal=active?clamp((3+35*Math.pow(fullness,1.18))*bandFactor,2,47):0;
 const relaxation=1-support, projection=nominal*(1-.12*relaxation);
 const width=active?Math.min(baseShoulders*1.25,baseShoulders*(.83+.28*fullness)*Math.pow(band/75,.24)):baseShoulders*.83;
 const apexY=202+nominal*(.13+.48*relaxation);
 const lowerY=Math.min(270,apexY+12+nominal*(.28+.28*relaxation));
 const returnY=Math.max(260,lowerY+12);
 return {band,projection,width,apexY,lowerY,returnY,support,depth:31*build*clamp(Math.pow(band/75,.28),.92,1.15)};
}
function dimensions(c){
 const mass=clamp(Math.sqrt(num(c.weight,62)/62)/Math.sqrt(num(c.height,165)/165),.72,1.52),f=c.frame==="feminine"?1:c.frame==="masculine"?-1:0;
 const build=mass*(.9+num(c.build)/500), shoulders=(43+num(c.shoulders)*.32-f*3)*build, hips=(35+num(c.hips)*.40+f*4)*build, waist=(28+num(c.waist)*.36-f*3)*build;
 const leg=(num(c.legLength)-50)*.65,arm=(num(c.armLength)-50)*.55, muscle=num(c.muscleTone)/100;
 return {fit:garmentFit(c,shoulders,build),shoulders,hips,waist,build,leg,arm,muscle,head:34+num(c.faceWidth)*.12,jaw:.65+num(c.jawWidth)*.004,bust:c.age>=18?num(c.bust,27)*.20:0,depth:31*build,neck:13*build,hipY:337-leg,kneeY:477-leg*.48,ankleY:605,armEnd:372+arm};
}
// Orthographic projection of a decal anchored to a local cylindrical surface.
function tattooProjection(c,a,view){
 const d=dimensions(c),slot=a.slot||"left-forearm",side=view==="left"||view==="right",back=view==="back";
 const q=slot.startsWith("left-")?1:slot.startsWith("right-")?-1:1;
 const limb=slot.includes("forearm")||slot.includes("hand"),ear=slot.includes("ear"),cheek=slot.includes("cheek"),brow=slot.includes("brow");
 if(side&&(limb||ear||cheek||brow)&&((view==="left")!==(q===1)))return null;
 if(back&&(cheek||brow||slot==="nose"))return null;
 const fallback=limb?45:ear?90:cheek?35:brow?20:0;
 const angle=clamp(num(a.surfaceAngle,fallback),-180,180)*q*Math.PI/180;
 const camera=({front:0,left:Math.PI/2,right:-Math.PI/2,back:Math.PI})[view];
 if(camera===undefined)return null;
 const facing=Math.cos(angle-camera);
 if(facing<=.08)return null;
 const {shoulders:S,build:B,head:R,depth:D,neck:N,armEnd:E}=d;
 let center=0,radius=0,y=0;
 if(limb){const hand=slot.includes("hand");center=side?-D*.12:(back?-q:q)*(S+(hand?17:12)*B);radius=(hand?7:10)*B;y=E-(hand?-4:53);}
 else if(ear){center=side?-8:(back?-q:q)*(R-1);radius=5;y=96;}
 else if(cheek||brow){center=side?(brow?20:17):(back?-q:q)*R*.47;radius=R*.22;y=brow?73:101;}
 else if(slot==="nose"){center=side?34:0;radius=4;y=99;}
 else if(slot==="neck"){radius=N*.82;y=145;}
 else return null;
 const displacement=side?Math.cos(angle)*radius:(back?-1:1)*Math.sin(angle)*radius;
 const vertical=clamp(num(a.verticalOffset,0),-30,30);
 const travel=limb?(slot.includes("hand")?9:30):slot==="neck"?8:5;
 return {x:center+displacement,y:y+vertical*travel/30,facing,mirror:view==="left"?-1:1};
}
// Anime illustration engine: a proportion rig, vector shape builders and layered artwork.
// Material colors are independent of geometry. Every view is drawn from the same landmarks.
function figure(c,assets,view,study){
 const d=dimensions(c),back=view==="back",side=view==="left"||view==="right",sign=view==="left"?-1:1;
 const {shoulders:S,hips:H,waist:W,head:R,jaw:J,hipY:Y,kneeY:K,ankleY:A,armEnd:E,build:B,muscle:M,neck:N,depth:D,fit:F}=d;
 const ids=view+"-",g=(id,body,tf)=>group(ids+id,body,tf),ref=id=>"url(#"+ids+id+")";
 const skin=col(c.skin),hair=col(c.hair,"#39271f"),eyes=col(c.eyes,"#586c78"),top=col(c.top,"#445d57"),bottom=col(c.bottom,"#252d39"),shoes=col(c.shoes,"#252525");
 const mix=(a,b,k)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,"0")).join("");
 const ink=color=>mix(tone(color,.50),"#282439",.50);
 const si=ink(skin),hi=ink(hair),ti=ink(top),bi=ink(bottom);
 const skinShadow=mix(skin,"#925b81",.23),skinLight=mix(skin,"#fff0e4",.24),hairLight=mix(hair,"#fff1ec",.31),hairShade=mix(hair,"#30233f",.37),topShade=mix(top,"#28223c",.33),bottomShade=mix(bottom,"#262039",.35);
 const art=(p,f,o=si,w=1.65)=>path(p,f,o,w);
 const stroke=(p,f=si,w=1.1)=>path(p,"none",f,w);
 const light=back?1:side?1:0;
 const grad=(id,color,lit,shade)=>'<linearGradient id="'+ids+id+'" x1="'+light+'" x2="'+(1-light)+'" y1="0" y2=".75"><stop offset="0" stop-color="'+lit+'"/><stop offset=".38" stop-color="'+color+'"/><stop offset="1" stop-color="'+shade+'"/></linearGradient>';
 let defs=grad("skin",skin,skinLight,skinShadow)+grad("hair",hair,hairLight,hairShade)+grad("top",top,mix(top,"#f7e9ff",.17),topShade)+grad("pants",bottom,mix(bottom,"#e8e2ff",.14),bottomShade)+grad("shoes",shoes,mix(shoes,"#eee9ff",.15),ink(shoes))+'<linearGradient id="'+ids+'iris" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="'+ink(eyes)+'"/><stop offset=".44" stop-color="'+eyes+'"/><stop offset="1" stop-color="'+mix(eyes,"#e7e2ff",.56)+'"/></linearGradient>';
 // A subtle inset light softens the inked silhouettes, without broad gradient bands.
 defs+='<filter id="'+ids+'skin-inset" x="-20%" y="-20%" width="140%" height="140%"><feOffset in="SourceAlpha" dx="2" dy="-2" result="shift"/><feComposite in="SourceAlpha" in2="shift" operator="out" result="edge"/><feGaussianBlur in="edge" stdDeviation="1.3" result="soft"/><feComposite in="soft" in2="SourceAlpha" operator="in" result="inner"/><feFlood flood-color="#4a304f" flood-opacity=".12" result="color"/><feComposite in="color" in2="inner" operator="in" result="shade"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/></feMerge></filter>';
 const clipped=(id,shape,content)=>{defs+='<clipPath id="'+ids+id+'"><path d="'+shape+'"/></clipPath>';return '<g clip-path="'+ref(id)+'">'+content+'</g>';};
 const SF=ref("skin"),HF=ref("hair"),TF=ref("top"),PF=ref("pants"),SH=ref("shoes");
 const anime=clamp(num(c.animeIntensity,75),0,100)/100,vol=clamp(num(c.hairVolume,55),0,100)/100,chin=clamp(num(c.chinSharpness,60),0,100)/100;
 const expression=({neutral:[1,0,0],smile:[.91,5,0],confident:[.80,3,-1],surprised:[1.23,0,-3],thoughtful:[.81,-1,1],annoyed:[.74,-4,3]})[c.expression]||[1,0,0];
 const openness=expression[0]*(({soft:1,sharp:.78,round:1.15,relaxed:.66})[c.eyeStyle]||1),lash=1.5+num(c.lashIntensity,65)*.019,iris=.34+num(c.irisSize,65)*.003,shine=.55+num(c.shine,70)*.009;
 const style=c.hairStyle,bald=style==="bald",long=["long","wavy","hime","twin-tails","ponytail","braid"].includes(style),longSleeve=["formal","adventure"].includes(c.outfit);
 const hEnd=long?222+vol*38:style==="bob"?157+vol*14:style==="side-part"?126:112;
 let hairRear="",hairFront="",body="",clothing="",head="",neckShade="",clothShade="",nearArm="",marks="",jewelry="";
 const outline=(p,f)=>art(p,f,si,1.9);
 const torsoInk=si;
 // The body study is a smooth, non-explicit design base, with no intimate details.
 const torsoWidth=back?S*.80:Math.max(S*.81,F.width),waist=Math.min(W,H*.93),mid=Y-66;
 let torso,shirt;
 const armShapes=[],legShapes=[],shoeShapes=[];
 if(!side){
  torso="M "+(-N)+" 119 L "+(-N)+" 146 C "+(-S*.39)+" 152 "+(-S*.76)+" 151 "+(-S)+" 174 C "+(-torsoWidth)+" 197 "+(-torsoWidth)+" 219 "+(-waist)+" "+mid+" Q "+(-waist*.90)+" "+(Y-38)+" "+(-H*.94)+" "+(Y-8)+" Q "+(-H)+" "+(Y+18)+" "+(-H*.78)+" "+(Y+28)+" L "+(H*.78)+" "+(Y+28)+" Q "+H+" "+(Y+18)+" "+(H*.94)+" "+(Y-8)+" Q "+(waist*.90)+" "+(Y-38)+" "+waist+" "+mid+" C "+torsoWidth+" 219 "+torsoWidth+" 197 "+S+" 174 C "+(S*.76)+" 151 "+(S*.39)+" 152 "+N+" 146 L "+N+" 119 Z";
  shirt="M "+(-N-4)+" 149 Q "+(-S*.7)+" 152 "+(-S)+" 174 C "+(-torsoWidth)+" 197 "+(-torsoWidth)+" 219 "+(-waist)+" "+mid+" Q "+(-waist*.90)+" "+(Y-38)+" "+(-H*.94)+" "+(Y-8)+" Q 0 "+(Y+2)+" "+(H*.94)+" "+(Y-8)+" Q "+(waist*.90)+" "+(Y-38)+" "+waist+" "+mid+" C "+torsoWidth+" 219 "+torsoWidth+" 197 "+S+" 174 Q "+(S*.7)+" 152 "+(N+4)+" 149 Q 0 "+(back?162:181)+" "+(-N-4)+" 149 Z";
  for(const q of [-1,1]){
   const sx=q*S,ex=q*(S+10*B),hx=q*(S+17*B),ty=q*H*.49,ky=q*H*.44,ax=q*H*.42;
   const limb="M "+(sx-q*11*B)+" 169 C "+(sx+q*12*B)+" 164 "+(ex+q*13*B)+" 207 "+(ex+q*12*B)+" 240 C "+(ex+q*8*B)+" "+(E-75)+" "+(hx+q*6*B)+" "+(E-43)+" "+(hx+q*5*B)+" "+(E-25)+" Q "+(hx+q*10*B)+" "+(E-5)+" "+(hx+q*6*B)+" "+(E+10)+" Q "+(hx+q*2*B)+" "+(E+20)+" "+(hx-q*4*B)+" "+(E+13)+" Q "+(hx-q*10*B)+" "+(E+8)+" "+(hx-q*9*B)+" "+(E-12)+" L "+(ex-q*9*B)+" "+(E-76)+" C "+(sx-q*13*B)+" 228 "+(sx-q*14*B)+" 192 "+(sx-q*11*B)+" 169 Z";
   armShapes.push({q,sx,ex,hx,shape:limb});
   const calf=(11+M*4)*B;
   const leg="M "+(q*H*.11)+" "+(Y+9)+" Q "+(ty-q*H*.2)+" "+(Y-13)+" "+(q*H*.91)+" "+(Y+12)+" C "+(q*H*.98)+" "+(Y+68)+" "+(ky+q*15*B)+" "+(K-36)+" "+(ky+q*10*B)+" "+K+" C "+(ky+q*calf)+" "+(K+32)+" "+(ax+q*8*B)+" "+(A-35)+" "+(ax+q*7*B)+" "+(A-3)+" L "+(ax+q*17*B)+" "+(A+13)+" Q "+(ax+q*18*B)+" "+(A+20)+" "+(ax-q*13*B)+" "+(A+18)+" L "+(ax-q*9*B)+" "+(A+5)+" Q "+(ky-q*calf*.75)+" "+(K+49)+" "+(ky-q*9*B)+" "+K+" Q "+(ty-q*H*.30)+" "+(Y+75)+" "+(q*H*.11)+" "+(Y+9)+" Z";
   legShapes.push({q,ky,ax,shape:leg});
   shoeShapes.push("M "+(ax-q*9*B)+" "+(A-12)+" Q "+(ax+q*2*B)+" "+(A-8)+" "+(ax+q*7*B)+" "+(A-12)+" L "+(ax+q*18*B)+" "+(A+8)+" Q "+(ax+q*21*B)+" "+(A+19)+" "+(ax+q*13*B)+" "+(A+21)+" L "+(ax-q*13*B)+" "+(A+21)+" Q "+(ax-q*16*B)+" "+(A+10)+" "+(ax-q*9*B)+" "+(A-12)+" Z");
  }
 }else{
  const rearD=D*.88,hipD=D*(.82+H/(150*B)),waistD=D*.66*(W/(46*B)),frontD=F.depth+F.projection;
  const contour="C "+(F.depth*.83)+" 177 "+frontD+" 196 "+frontD+" 217 C "+frontD+" 239 "+(waistD+6)+" 247 "+waistD+" "+mid+" Q "+(waistD+4)+" "+(Y-31)+" "+(hipD*.79)+" "+(Y-8);
  torso="M "+(-N)+" 119 L "+(-N)+" 147 Q "+(-rearD)+" 151 "+(-rearD)+" 179 Q "+(-rearD*.85)+" 223 "+(-waistD)+" "+mid+" Q "+(-hipD*.87)+" "+(Y-26)+" "+(-hipD)+" "+(Y+13)+" Q "+(-hipD*.64)+" "+(Y+28)+" "+(hipD*.65)+" "+(Y+28)+" Q "+hipD+" "+(Y+10)+" "+(hipD*.79)+" "+(Y-8)+" Q "+(waistD+4)+" "+(Y-31)+" "+waistD+" "+mid+" C "+(waistD+6)+" 247 "+frontD+" 239 "+frontD+" 217 C "+frontD+" 196 "+(F.depth*.83)+" 177 "+N+" 147 L "+N+" 119 Z";
  shirt="M "+(-N)+" 149 Q "+(-rearD)+" 151 "+(-rearD)+" 179 Q "+(-rearD*.85)+" 223 "+(-waistD)+" "+mid+" Q "+(-hipD*.87)+" "+(Y-26)+" "+(-hipD)+" "+(Y-8)+" Q 0 "+(Y+2)+" "+(hipD*.79)+" "+(Y-8)+" Q "+(waistD+4)+" "+(Y-31)+" "+waistD+" "+mid+" C "+(waistD+6)+" 247 "+frontD+" 239 "+frontD+" 217 C "+frontD+" 196 "+(F.depth*.83)+" 177 "+N+" 149 Q 0 170 "+(-N)+" 149 Z";
  const x=-D*.12,calf=(12+M*4)*B;
  const arm="M "+(x-12*B)+" 171 Q "+(x+10*B)+" 161 "+(x+13*B)+" 187 C "+(x+16*B)+" 221 "+(x+8*B)+" "+(E-81)+" "+(x+7*B)+" "+(E-48)+" L "+(x+7*B)+" "+(E-22)+" Q "+(x+12*B)+" "+(E+6)+" "+(x+2*B)+" "+(E+15)+" Q "+(x-10*B)+" "+(E+12)+" "+(x-8*B)+" "+(E-14)+" L "+(x-10*B)+" "+(E-79)+" Q "+(x-17*B)+" 220 "+(x-12*B)+" 171 Z";
  armShapes.push({q:1,sx:x,ex:x,hx:x,shape:arm});
  const leg="M "+(-hipD*.76)+" "+(Y+1)+" Q "+hipD+" "+(Y-6)+" "+(hipD*.79)+" "+(Y+40)+" C "+(18*B)+" "+(K-42)+" "+(10*B)+" "+(K-20)+" "+(11*B)+" "+K+" Q "+calf+" "+(K+37)+" "+(6*B)+" "+(A-9)+" L "+(32*B)+" "+(A+9)+" Q "+(35*B)+" "+(A+18)+" "+(-13*B)+" "+(A+18)+" Q "+(-15*B)+" "+(A+13)+" "+(-8*B)+" "+(A-5)+" Q "+(-calf)+" "+(K+48)+" "+(-10*B)+" "+K+" Q "+(-hipD*.91)+" "+(Y+61)+" "+(-hipD*.76)+" "+(Y+1)+" Z";
  legShapes.push({q:1,ky:0,ax:0,shape:leg});
  shoeShapes.push("M "+(-10*B)+" "+(A-12)+" L "+(8*B)+" "+(A-12)+" L "+(34*B)+" "+(A+9)+" Q "+(38*B)+" "+(A+21)+" "+(-14*B)+" "+(A+21)+" Z");
 }
 for(const arm of armShapes)if(!side)body+=outline(arm.shape,SF);
 for(const l of legShapes)body+=outline(l.shape,SF);
 body+=path(torso,SF,torsoInk,1.9,'data-part="torso-base"');
 neckShade=clipped("neck-shadow-clip",torso,path("M "+(-N-4)+" 132 Q 0 145 "+(N+4)+" 132 L "+(N+3)+" 146 Q 0 153 "+(-N-3)+" 146 Z",skinShadow,"none"));
 // Fabric is drawn from the underlying rig, with separate tailoring and garment details.
 if(!study){
  for(const l of legShapes){clothing+=art(l.shape,PF,bi,1.85);const q=l.q;clothing+=stroke("M "+(l.ky+q*5*B)+" "+(K+15)+" Q "+(l.ky+q*10*B)+" "+(K+51)+" "+(l.ax+q*5*B)+" "+(A-19),mix(bottom,"#e7dfff",.13),1.2);}
  for(const shoe of shoeShapes)clothing+=art(shoe,SH,ink(shoes),1.85);
  for(const arm of armShapes){
   const q=arm.q,sx=arm.sx,hx=arm.hx,low=longSleeve?E-25:220;
   const sleeveShape=side?"M "+(sx-12*B)+" 171 Q "+(sx+10*B)+" 161 "+(sx+13*B)+" 187 L "+(sx+9*B)+" "+low+" Q "+sx+" "+(low+5)+" "+(sx-11*B)+" "+low+" Z":"M "+(sx-q*11*B)+" 169 Q "+(sx+q*14*B)+" 162 "+(sx+q*17*B)+" 205 L "+(longSleeve?hx+q*6*B:sx+q*15*B)+" "+low+" Q "+(longSleeve?hx:sx)+" "+(low+6)+" "+(longSleeve?hx-q*9*B:sx-q*13*B)+" "+low+" Z";
   const sleeve=art(sleeveShape,TF,ti,1.65)+stroke("M "+(side?sx-9*B:longSleeve?hx-q*7*B:sx-q*11*B)+" "+(low-4)+" Q "+(longSleeve?hx:sx)+" "+(low+1)+" "+(side?sx+8*B:longSleeve?hx+q*5*B:sx+q*13*B)+" "+(low-4),topShade,1.05);
   if(side)nearArm=outline(arm.shape,SF)+sleeve;else clothing+=sleeve;
  }
  clothing+=art(shirt,TF,ti,2);
  if(!side){
   if(c.outfit==="formal"){
    const collar="M "+(-N-4)+" 149 L 0 177 L "+(N+4)+" 149 L "+(N+13)+" 159 L 7 191 L 0 179 L -7 191 L "+(-N-13)+" 159 Z";
    clothing+=art(collar,"#f6f0f3",ti,1.2)+art("M -4 180 L 4 180 L 7 205 L 0 216 L -7 205 Z",bottom,bi,1)+stroke("M 0 216 L 0 "+(Y-12),ti,1.1);
   }else if(c.outfit==="athletic"){
    for(const q of [-1,1])clothing+=stroke("M "+(q*S*.78)+" 173 Q "+(q*S*.72)+" 205 "+(q*waist*.80)+" "+(Y-16),mix(top,"#e9e9ff",.50),2.6);
   }else if(c.outfit==="adventure"){
    clothing+=art("M "+(-N-3)+" 149 L -4 180 L "+(-S*.70)+" 221 L "+(-waist*.83)+" "+(Y-13)+" L "+(-H*.68)+" "+(Y+9)+" L -5 "+(Y-2)+" L 4 183 L "+(N+3)+" 149 Z",mix(top,"#4c3655",.24),ti,1.4);
    clothing+=art("M "+(-H*.88)+" "+(Y-22)+" Q 0 "+(Y-14)+" "+(H*.88)+" "+(Y-22)+" L "+(H*.88)+" "+(Y-11)+" Q 0 "+(Y-3)+" "+(-H*.88)+" "+(Y-11)+" Z","#72526a","#3d2b42",1.3)+art("M -7 "+(Y-20)+" H 7 V "+(Y-8)+" H -7 Z","#d9b677","#59435b",1);
   }else{
    clothing+=stroke("M "+(-N-4)+" 149 Q 0 181 "+(N+4)+" 149",mix(top,"#f4e3ff",.33),2.4);
   }
   clothShade=clipped("garment-shadow-clip",shirt,path("M "+(-S*.82)+" 178 Q "+(-waist*.70)+" 226 "+(-waist*.80)+" "+(Y-32)+" L "+(-H*.87)+" "+(Y-6)+" L "+(-H)+" "+(Y-5)+" L "+(-S)+" 175 Z",topShade,"none",'1')+stroke("M "+(-H*.76)+" "+(Y-12)+" Q 0 "+(Y-4)+" "+(H*.76)+" "+(Y-12),mix(top,"#f2e9ff",.25),1.3));
  }else clothShade=clipped("garment-shadow-clip",shirt,path("M "+(-D)+" 171 Q "+(-D*.56)+" 231 "+(-D*.62)+" "+(Y-44)+" L "+(-D*1.6)+" "+(Y-8)+" L "+(-D*1.4)+" 171 Z",topShade,"none"));
 }else if(side){nearArm=outline(armShapes[0].shape,SF);}
 // Face planes and large expressive eyes. All features are anchored to the head.
 const faceR=R,faceJaw=.75-.22*chin*anime;
 const headPath=side?"M -30 62 C -34 39 -16 29 5 31 Q 30 33 32 61 L 30 76 Q 29 87 "+(34+num(c.noseSize)*.06)+" 95 L 30 99 Q 28 105 30 111 Q 30 122 17 130 Q 5 139 -10 127 Q -31 109 -30 62 Z":"M "+(-faceR)+" 72 C "+(-faceR*1.03)+" 43 "+(-faceR*.59)+" 32 0 32 C "+(faceR*.59)+" 32 "+(faceR*1.03)+" 43 "+faceR+" 72 C "+(faceR*.98)+" 98 "+(faceR*.84)+" 108 "+(faceR*.61)+" 120 Q "+(faceR*faceJaw*.52*J)+" 132 0 138 Q "+(-faceR*faceJaw*.52*J)+" 132 "+(-faceR*.61)+" 120 C "+(-faceR*.84)+" 108 "+(-faceR*.98)+" 98 "+(-faceR)+" 72 Z";
 if(side){head+=ellipse(-8,93,7.3,12,SF,si,1.3)+stroke("M -11 88 Q -2 88 -7 100",skinShadow,1.1);}
 else for(const q of [-1,1])head+=ellipse(q*(R-1),92,6.6,11.8,SF,si,1.25);
 head+=art(headPath,SF,si,2.1);
 if(!back){
  const ex=R*.46,eyeWidth=Math.min(R*.41,8+num(c.eyeSize)*.065+anime*1.9),eyeHeight=clamp((6.4+num(c.eyeSize)*.042+anime*2.4)*openness,4.2,14);
  const drawEye=(x,rx,ry,q,id)=>{
   const shape="M "+(x-rx)+" 83 C "+(x-rx*.63)+" "+(83-ry*1.14)+" "+(x+rx*.46)+" "+(83-ry*1.20)+" "+(x+rx)+" 82 Q "+(x+rx*.70)+" "+(83+ry*.80)+" "+x+" "+(83+ry*.84)+" Q "+(x-rx*.74)+" "+(83+ry*.64)+" "+(x-rx)+" 83 Z";
   let e=art(shape,"#fffaf5",si,1.15);
   const irisX=x+(side?rx*.15:q*.25);
   e+=clipped(id,shape,ellipse(irisX,82.5,rx*iris,ry*1.03,ref("iris"),ink(eyes),.85)+ellipse(irisX,81.7,rx*.19,ry*.63,"#29253b")+path("M "+(irisX-rx*.28)+" "+(83+ry*.37)+" Q "+irisX+" "+(83+ry*.75)+" "+(irisX+rx*.28)+" "+(83+ry*.37),"none",mix(eyes,"#e5ddff",.65),1.2,'opacity=".72"')+ellipse(irisX-rx*.16,83-ry*.37,rx*.17*shine,ry*.22*shine,"#ffffff")+ellipse(irisX+rx*.19,83+ry*.36,rx*.085*shine,ry*.10*shine,"#fff0e9"));
   e+=stroke("M "+(x-rx)+" 83 C "+(x-rx*.63)+" "+(83-ry*1.14)+" "+(x+rx*.46)+" "+(83-ry*1.20)+" "+(x+rx)+" 82",hi,lash);
   const outer=x+q*rx;
   e+=path("M "+outer+" 82 Q "+(outer+q*2.7)+" 80 "+(outer+q*4.4)+" 77 Q "+(outer+q*3.2)+" 83 "+(outer-q*2.0)+" 84 Z",hi,"none");
   e+=stroke("M "+(x-rx*.64)+" "+(83-ry*1.13-2.6)+" Q "+x+" "+(83-ry*1.27-2.1)+" "+(x+rx*.65)+" "+(83-ry*.85-2.6),mix(skin,"#936382",.47),.75);
   e+=stroke("M "+(x-rx*.84)+" "+(67+expression[2])+" Q "+x+" "+(62+expression[2])+" "+(x+rx*.88)+" "+(67-expression[2]),hi,1.8);
   return e;
  };
  if(side)head+=drawEye(20.5,7.8,eyeHeight*.83,1,"eye-profile");
  else for(const q of [-1,1]){const x=q*ex;head+='<g transform="rotate('+n(-q*(num(c.eyeTilt,50)-50)*.16)+' '+n(x)+' 83)">'+drawEye(x,eyeWidth,eyeHeight,q,"eye-"+(q<0?"right":"left"))+'</g>';}
  if(!side){head+=path("M 0 95 L -2.1 101 Q 0 103 2.7 101 Z",skinShadow,"none")+stroke("M -1 102 Q 0 103 2 102",mix(si,skin,.42),.75);const lip=4+num(c.lipShape)*.055;if(c.expression==="surprised")head+=ellipse(0,116,3.8,4.5,mix(skin,"#8c5168",.54),si,.9);else head+=stroke("M "+(-lip)+" 115 Q 0 "+(116+expression[1])+" "+lip+" 115",mix(si,"#994f68",.35),1.35);}
  else head+=stroke("M 23 114 Q 28 "+(116+expression[1])+" 30 114",si,1.2);
 }
 // Hair is constructed from crown, separate back masses, fringe and locks.
 if(!bald){
  const crown=5+vol*9;
  if(side){
   if(long||style==="bob")hairRear+=art("M -24 42 C -57 56 -51 99 -47 134 Q -56 "+(hEnd-13)+" -26 "+hEnd+" Q -6 "+(hEnd-8)+" -5 109 L 3 48 Z",HF,hi,1.9);
   if(style==="bun")hairRear+=ellipse(-34,43,20+vol*6,20+vol*4,HF,hi,1.7);
   if(style==="ponytail"||style==="braid"||style==="twin-tails")hairRear+=art("M -28 48 Q -65 48 -65 91 C -79 154 -35 186 -49 "+(hEnd+12)+" Q -19 203 -27 155 Q -48 104 -28 48 Z",HF,hi,1.8);
   const crownPath=style==="messy"?"M -33 75 L -40 38 L -26 42 L -14 17 L -1 34 L 18 20 L 14 35 L 37 52 L 26 64 L 11 49 L -8 75 L -20 65 L -26 98 Z":"M -33 76 C -42 38 -20 "+(25-crown)+" 2 "+(27-crown*.38)+" C 27 24 37 45 34 66 Q 20 60 11 47 Q 1 61 -6 76 L -16 66 L -23 104 Q -33 92 -33 76 Z";
   hairFront+=art(crownPath,HF,hi,1.9)+clipped("hair-gloss",crownPath,path("M -29 43 Q -13 29 14 35 Q -5 38 -24 49 Z",hairLight,"none",'1','opacity=".8"')+stroke("M -19 40 Q -6 35 7 39",mix(hair,"#fff4ea",.45),1.3));
   if(style==="hime")hairFront+=art("M -19 60 Q -9 53 1 68 L -2 126 L -22 125 Z",HF,hi,1.6);
   if(style==="braid")for(let j=0;j<6;j++)hairRear+=stroke("M -60 "+(104+j*20)+" Q -44 "+(116+j*20)+" -35 "+(104+j*20),hairShade,1.35);
  }else{
   if(long||style==="bob"){
    const rear="M "+(-R-3)+" 49 C "+(-R-21)+" 82 "+(-R-10)+" 119 "+(-R-13)+" 147 Q "+(-R-18)+" "+(hEnd-19)+" "+(-R*.52)+" "+hEnd+" L "+(-R*.20)+" "+(hEnd-8)+" L 0 "+(hEnd+4)+" L "+(R*.29)+" "+(hEnd-9)+" L "+(R*.68)+" "+hEnd+" Q "+(R+19)+" "+(hEnd-19)+" "+(R+12)+" 147 C "+(R+10)+" 119 "+(R+21)+" 82 "+(R+3)+" 49 Z";
    hairRear+=art(rear,HF,hi,2);
    if(style==="wavy")for(const q of [-1,1])hairRear+=art("M "+(q*(R-4))+" 72 C "+(q*(R+25))+" 105 "+(q*(R-9))+" 133 "+(q*(R+18))+" 163 C "+(q*(R+39))+" 190 "+(q*(R+5))+" "+(hEnd-13)+" "+(q*(R+14))+" "+hEnd+" Q "+(q*(R-12))+" "+(hEnd-15)+" "+(q*(R-4))+" "+(hEnd-43)+" C "+(q*(R+9))+" 172 "+(q*(R-17))+" 128 "+(q*(R-4))+" 72 Z",HF,hi,1.55);
    for(const q of [-1,1])hairRear+=stroke("M "+(q*(R+3))+" 88 C "+(q*(R-8))+" 127 "+(q*(R+13))+" "+(hEnd-42)+" "+(q*R*.65)+" "+(hEnd-9),hairShade,1.45);
   }
   if(style==="bun")hairRear+=ellipse(0,35,27+vol*8,23+vol*4,HF,hi,1.8);
   if(style==="ponytail"||style==="braid")hairRear+=art("M -14 49 Q -31 88 -16 141 Q -32 207 -8 "+(hEnd+20)+" Q 17 228 18 161 Q 35 100 14 49 Z",HF,hi,1.8);
   if(style==="twin-tails")for(const q of [-1,1])hairRear+=art("M "+(q*(R-6))+" 51 Q "+(q*(R+34))+" 39 "+(q*(R+38))+" 89 C "+(q*(R+54))+" 147 "+(q*(R+23))+" 195 "+(q*(R+36))+" "+(hEnd+17)+" Q "+(q*(R+5))+" 212 "+(q*(R+10))+" 154 Q "+(q*(R+22))+" 90 "+(q*(R-6))+" 51 Z",HF,hi,1.8);
   let crownPath;
   if(back)crownPath="M "+(-R-5)+" 78 C "+(-R-10)+" 42 "+(-R*.50)+" "+(24-crown)+" 0 "+(29-crown)+" C "+(R*.50)+" "+(24-crown)+" "+(R+10)+" 42 "+(R+5)+" 78 L "+(R*.88)+" "+(long?158:105)+" Q 0 "+(long?169:120)+" "+(-R*.88)+" "+(long?158:105)+" Z";
   else if(style==="messy")crownPath="M "+(-R-5)+" 73 L "+(-R-12)+" 42 L "+(-R*.65)+" 46 L "+(-R*.47)+" 17 L "+(-R*.13)+" 33 L "+(R*.23)+" 15 L "+(R*.35)+" 35 L "+(R*.83)+" 27 L "+(R*.76)+" 43 L "+(R+9)+" 60 L "+(R*.51)+" 56 L "+(R*.22)+" 73 L 0 54 L "+(-R*.37)+" 74 L "+(-R*.63)+" 59 Z";
   else if(style==="side-part")crownPath="M "+(-R-5)+" 81 C "+(-R-12)+" 43 "+(-R*.42)+" 18 "+(R*.18)+" 24 Q "+(R+13)+" 26 "+(R+5)+" 74 Q "+(R*.42)+" 54 "+(R*.18)+" 42 C "+(-R*.02)+" 67 "+(-R*.46)+" 78 "+(-R*.88)+" 89 L "+(-R*.72)+" 69 Z";
   else if(style==="hime")crownPath="M "+(-R-5)+" 76 C "+(-R-9)+" 40 "+(-R*.50)+" "+(24-crown)+" 0 27 Q "+(R+8)+" 23 "+(R+5)+" 76 L "+(R*.69)+" 69 L "+(-R*.68)+" 69 Z";
   else crownPath="M "+(-R-5)+" 78 C "+(-R-10)+" 43 "+(-R*.52)+" "+(22-crown)+" 0 "+(26-crown*.5)+" C "+(R*.53)+" "+(22-crown)+" "+(R+10)+" 43 "+(R+5)+" 75 Q "+(R*.51)+" 63 "+(R*.29)+" 49 Q "+(R*.02)+" 67 "+(-R*.16)+" 73 L "+(-R*.05)+" 50 Q "+(-R*.37)+" 68 "+(-R*.74)+" 75 L "+(-R*.65)+" 60 Z";
   hairFront+=art(crownPath,HF,hi,2);
   if(!back&&style!=="hime"&&style!=="messy")hairFront+=clipped("fringe-strands",crownPath,[-.65,-.25,.25,.58].map(k=>stroke("M "+(R*k*.52)+" "+(31-crown*.35)+" Q "+(R*k*.85)+" 45 "+(R*k)+" 68",hairShade,.9)).join(""));
   hairFront+=clipped("hair-gloss",crownPath,path("M "+(-R*.84)+" 47 Q "+(-R*.20)+" 28 "+(R*.53)+" 40 Q "+(-R*.15)+" 40 "+(-R*.65)+" 55 Z",hairLight,"none",1,'opacity=".82"')+stroke("M "+(-R*.72)+" 48 Q "+(-R*.22)+" 32 "+(R*.29)+" 40",mix(hair,"#fff4ea",.47),1.4));
   if(!back&&(long&&style!=="ponytail"&&style!=="braid"&&style!=="twin-tails"||style==="bob")){
    for(const q of [-1,1]){const end=style==="hime"?136:style==="bob"?hEnd:Math.min(hEnd,211+vol*15);const lock="M "+(q*(R-6))+" 59 Q "+(q*(R+13))+" 85 "+(q*(R+6))+" 118 Q "+(q*(R+15))+" "+(end-25)+" "+(q*(R-2))+" "+end+" L "+(q*(R-12))+" "+(end-12)+" Q "+(q*(R-7))+" 139 "+(q*(R-12))+" 109 Z";hairFront+=art(lock,HF,hi,1.65)+stroke("M "+(q*(R+1))+" 85 Q "+(q*(R-2))+" 133 "+(q*(R+2))+" "+(end-17),hairLight,1.2);}
   }
  }
 }
 // Reusable ink is projected onto body-relative surfaces. Jewelry stays separate.
 for(const a of c.attachments||[]){
  const asset=assets.find(x=>x.id===a.assetId);
  if(!asset||(!study&&longSleeve&&a.slot.includes("forearm")))continue;
  const projected=tattooProjection(c,a,view);if(!projected)continue;
  const color=col(asset.color,"#333333");let design="";
  if(asset.type==="piercing")design=ellipse(0,0,3.3,3.3,asset.design==="ring"?"none":color,color,1.45)+ellipse(-.9,-1.1,.85,.85,"#fff", "none");
  else if(asset.design==="image"&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(asset.image||""))design='<image x="-11" y="-11" width="22" height="22" href="'+asset.image+'"/>';
  else if(asset.design==="diamond")design=path("M 0 -10 L 8 0 0 10 -8 0 Z",color);
  else if(asset.design==="lines")design=stroke("M -9 -5 H 9 M -9 0 H 9 M -9 5 H 9",color,1.8);
  else{const points=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,r=i%2?4:10;return n(Math.cos(a)*r)+" "+n(Math.sin(a)*r);});design=path("M "+points.join(" L ")+" Z",color);}
  const scale=clamp(num(a.scale,1),.3,2),rotation=clamp(num(a.rotation,0),-180,180),opacity=clamp(num(a.opacity,1),0,1);
  const transform='translate('+n(projected.x)+' '+n(projected.y)+') scale('+n(projected.mirror*projected.facing)+' 1) rotate('+rotation+') scale('+scale+')';
  if(asset.type==="tattoo")marks+='<g data-surface-tattoo="true" data-facing="'+n(projected.facing)+'" transform="'+transform+'" opacity="'+opacity+'">'+design+'</g>';
  else jewelry+='<g transform="'+transform+'" opacity="'+opacity+'">'+design+'</g>';
 }
 const composition=g("hair-rear",hairRear)+g("body",body)+g("neck-shadow",neckShade)+g("clothing",clothing)+g("fabric-shadow",clothShade)+g("near-arm",nearArm)+g("face",head,side?"scale("+n(R/40)+" 1)":"")+g("attachments",marks)+g("hair-front",hairFront)+g("jewelry",jewelry);
 return '<defs>'+defs+'</defs>'+g("figure",composition,side&&sign===-1?"scale(-1 1)":"");
}
function sheet(c,assets=[],options={}){
 const chosen=views.includes(options.view)?[options.view]:views, width=chosen.length*320,height=740,study=!!options.study&&Number(c?.age)>=18;
 let content=options.transparent?"":'<rect width="100%" height="100%" fill="#f3eef5"/>';
 if(!c)return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" width="'+width+'" height="'+height+'">'+content+txt(width/2,360,"Select a character",20)+'</svg>';
 const scale=clamp(num(c.height,165)/165,.55,1.09),offset=650-625*scale,metrics=dimensions(c);
 for(let i=0;i<chosen.length;i++){const view=chosen[i],x=i*320,mid=x+160;let part="";
  if(options.guides){for(const [y,label] of [[70,"Head"],[170,"Shoulder"],[metrics.hipY,"Hip"],[metrics.kneeY,"Knee"],[625,"Floor"]]){const gy=n(offset+y*scale);part+=path("M "+(x+12)+" "+gy+" H "+(x+308),"none","#677782",.75,'stroke-dasharray="4 5" opacity=".45"')+txt(x+14,gy-4,label,9,"#7f909c","start");}}
  if(!options.transparent&&i>0)part+=path("M "+x+" 16 V 706","none","#d8cfdf",1);
  part+=txt(mid,24,names[view].toUpperCase(),13,options.transparent?"#52616a":"#776781");
  if(!options.transparent){const floorWidth=Math.min(108,Math.max(28,metrics.hips*.98*scale));part+='<defs><radialGradient id="'+view+'-floor-shadow"><stop offset="0" stop-color="#000000" stop-opacity=".15"/><stop offset="1" stop-color="#000000" stop-opacity="0"/></radialGradient></defs>'+ellipse(mid,651,floorWidth,9,"url(#"+view+"-floor-shadow)");}
  part+='<g transform="translate('+mid+' '+n(650-625*scale)+') scale('+n(scale)+')">'+figure(c,assets,view,study)+'</g>';
  content+=group("view-"+view,part);
 }
 content+=txt(width/2,714,c.name+"  ·  "+c.height+" cm  ·  "+c.weight+" kg"+(study?"  ·  Form study":""),13,options.transparent?"#52616a":"#776781");
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" width="'+width+'" height="'+height+'" role="img" aria-label="'+esc(c.name+" character turnaround")+'">'+content+'</svg>';
}
class Renderer{
 constructor(host){this.host=host;this.character=null;this.assets=[];this.mannequin=false;this.view="all";this.guides=false;this.zoom=1;this.pending=false;}
 set(c,a){if(this.character?.id!==c?.id||!c||c.age<18)this.mannequin=false;this.character=c;this.assets=a;this.request();}
 setMannequin(v){this.mannequin=!!v&&Number(this.character?.age)>=18;this.request();return this.mannequin;}
 setView(v){this.view=views.includes(v)?v:"all";this.zoom=1;this.request();}
 setGuides(v){this.guides=!!v;this.request();}
 setZoom(v){this.zoom=clamp(v,.5,64);this.applyZoom();}
 applyZoom(){const el=this.host.querySelector("svg");if(el){el.style.width=(this.zoom*100)+"%";el.style.height="auto";el.style.maxWidth="none";}}
 request(){if(this.pending)return;this.pending=true;requestAnimationFrame(()=>{this.pending=false;this.draw();});}
 draw(){this.host.innerHTML=this.exportSVG();this.applyZoom();}
 exportSVG(transparent=false){return sheet(this.character,this.assets,{view:this.view,study:this.mannequin,guides:this.guides,transparent});}
}
// A cropped front illustration uses the same character geometry as the turnaround.
function portrait(c,assets=[],namespace='portrait'){
 const svg=sheet(c,assets,{view:"front",transparent:true}),scale=clamp(num(c.height,165)/165,.55,1.09),offset=650-625*scale;
 const x=160-75*scale,y=offset+18*scale,w=150*scale,h=155*scale;
 const prefix=String(namespace).replace(/[^a-zA-Z0-9_-]/g,"_")+"-";
 return svg.replace(/viewBox="0 0 320 740" width="320" height="740"/,'viewBox="'+n(x)+' '+n(y)+' '+n(w)+' '+n(h)+'" width="150" height="155"').replace(/\bid="([^"]+)"/g,(_,id)=>'id="'+prefix+id+'"').replace(/url\(#([^)]*)\)/g,(_,id)=>'url(#'+prefix+id+')');
}
globalThis.PersonaVector={sheet,portrait,dimensions,garmentFit,tattooProjection,views};
globalThis.PersonaRenderer=Renderer;
})();