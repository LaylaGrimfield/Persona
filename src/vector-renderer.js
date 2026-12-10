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
function figure(c,assets,view,study){
 const d=dimensions(c),back=view==="back",side=view==="left"||view==="right",sign=view==="left"?-1:1,skin=col(c.skin),hair=col(c.hair,"#39271f"),eyes=col(c.eyes,"#586c78"),top=col(c.top,"#445d57"),pants=col(c.bottom,"#252d39"),shoes=col(c.shoes,"#252525"),outline=tone(skin,.60),detail=tone(skin,.76),hline=tone(hair,.66),st=tone(top,.64),sp=tone(pants,.65),longSleeve=!study&&["formal","adventure"].includes(c.outfit);
 const {shoulders:S,hips:H,waist:W,head:R,jaw:J,hipY:Y,kneeY:K,ankleY:A,armEnd:E,build:B,muscle:M,neck:N,depth:D,bust:U,fit:F}=d;
 const ids=view+"-",g=(id,body,tf)=>group(ids+id,body,tf);
 // Local profile coordinates are mirrored only after lighting is composed.
 const lightX=back||side?1:0, darkX=1-lightX;
 // Anime illustration palette: soft, limited contrast with crisp ink contours.
 const mix=(color,target,amount)=>"#"+[1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*(1-amount)+parseInt(target.slice(i,i+2),16)*amount).toString(16).padStart(2,"0")).join("");
 const ink=color=>mix(tone(color,.63),"#282638",.44);
 const grad=(id,color)=>'<linearGradient id="'+ids+id+'" x1="'+lightX+'" x2="'+darkX+'" y1="0" y2=".35"><stop offset="0" stop-color="'+mix(color,"#fff4e8",id==="hair"?.19:.12)+'"/><stop offset=".48" stop-color="'+color+'"/><stop offset="1" stop-color="'+mix(color,"#302a50",id==="hair"?.29:.18)+'"/></linearGradient>';
 const fill=id=>"url(#"+ids+id+")";
 // Inner shadows are clipped by SourceAlpha: no dark halo outside a silhouette.
 const inset=(id,opacity,blur,dy)=>'<filter id="'+ids+id+'" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="'+(lightX?3:-3)+'" dy="'+dy+'" result="shifted"/><feComposite in="SourceAlpha" in2="shifted" operator="out" result="edge"/><feGaussianBlur in="edge" stdDeviation="'+blur+'" result="soft"/><feComposite in="soft" in2="SourceAlpha" operator="in" result="inside"/><feFlood flood-color="#201a24" flood-opacity="'+opacity+'" result="ink"/><feComposite in="ink" in2="inside" operator="in" result="shade"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/></feMerge></filter>';
 const lit=(id,content)=>'<g filter="'+fill(id)+'">'+content+'</g>';
 let lightingDefs="";
 const clipped=(id,d,content)=>{lightingDefs+='<clipPath id="'+ids+id+'"><path d="'+d+'"/></clipPath>';return '<g clip-path="'+fill(id)+'">'+content+'</g>';};
 const soft=(d,opacity=.19,width=5)=>path(d,"none","#28202a",width,'opacity="'+opacity+'" filter="'+fill("soft-blur")+'"');
 const defs='<defs>'+grad("skin",skin)+grad("hair",hair)+grad("top",top)+grad("pants",pants)+grad("shoes",shoes)+grad("iris",eyes)+inset("skin-inset",.13,2.4,-3)+inset("fabric-inset",.18,2.8,-3)+inset("hair-inset",.16,2,-2)+'<filter id="'+ids+'soft-blur" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>';
 const line=(p,color=detail,width=1.35)=>path(p,"none",color,width*.85);
 const skinF=fill("skin"),topF=fill("top"),pantsF=fill("pants"),hairF=fill("hair"),irisF=fill("iris"),faceInk=ink(skin),hairInk=ink(hair);
 let rearHair="",body="",clothing="",face="",frontHair="",marks="",jewelry="",nearArm="",neckShade="",fabricShade="";
 const style=c.hairStyle, long=["long","wavy","braid","ponytail","hime","twin-tails"].includes(style), short=style==="short"||style==="messy",bald=style==="bald";
 const anime=clamp(num(c.animeIntensity,75),0,100)/100,volume=clamp(num(c.hairVolume,55),0,100)/100,chin=clamp(num(c.chinSharpness,60),0,100)/100;
 const eyeMode=({soft:1,sharp:.78,round:1.16,relaxed:.65})[c.eyeStyle]||1,expr=({neutral:[1,0,0],smile:[.91,4,0],confident:[.80,2,-1],surprised:[1.23,0,-3],thoughtful:[.81,-1,1],annoyed:[.74,-3,3]})[c.expression]||[1,0,0];
 const openness=eyeMode*expr[0],iris=.33+num(c.irisSize,65)*.003,lash=1.35+num(c.lashIntensity,65)*.017,shine=.55+num(c.shine,70)*.009,tilt=(num(c.eyeTilt,50)-50)*.20;
 const hairBottom=long?220+volume*38:style==="bob"?150+volume*15:113;
 if(!bald){
  if(side){rearHair=path("M -21 47 Q -49 63 -43 104 C -43 139 -49 "+(hairBottom-13)+" -26 "+hairBottom+" Q -6 "+(hairBottom+6)+" 6 115 L 5 54 Z",hairF,hline,1.6);}
  else{rearHair=path("M "+(-R-3)+" 57 Q "+(-R-14)+" 104 "+(-R-9)+" 134 Q "+(-R-14)+" "+(hairBottom-8)+" -19 "+hairBottom+" Q 0 "+(hairBottom+8)+" 19 "+hairBottom+" Q "+(R+14)+" "+(hairBottom-8)+" "+(R+9)+" 134 Q "+(R+14)+" 104 "+(R+3)+" 57 Z",hairF,hline,1.6);}
  if(style==="bun")rearHair+=ellipse(side?-31:0,52,22,22,hairF,hline,1.6);
  if(style==="ponytail"||style==="braid"){const x=side?-37:0;rearHair+=path("M "+(x-12)+" 89 Q "+(x-26)+" 148 "+(x-13)+" 214 Q "+x+" 251 "+(x+10)+" 226 Q "+(x+20)+" 180 "+(x+11)+" 93 Z",hairF,hline,1.5);if(style==="braid")for(let j=0;j<7;j++)rearHair+=line("M "+(x-10)+" "+(120+j*14)+" Q "+x+" "+(131+j*14)+" "+(x+10)+" "+(120+j*14),hline);}
 }
 const sleeve=longSleeve?topF:skinF,sl=longSleeve?st:outline;
 if(!side){
  for(const q of [-1,1]){
   const x=q*S,el=q*(S+10*B),hand=q*(S+17*B),thigh=q*H*.46,foot=q*H*.43,knee=q*H*.43;
   body+=path("M "+(x-q*12*B)+" 169 Q "+(x+q*16*B)+" 164 "+(el+q*12*B)+" 230 Q "+(el+q*10*B)+" "+(E-75)+" "+(hand+q*6*B)+" "+(E-26)+" L "+(hand+q*8*B)+" "+(E+8)+" Q "+(hand+q*6*B)+" "+(E+21)+" "+(hand-q*2*B)+" "+(E+19)+" Q "+(hand-q*12*B)+" "+(E+13)+" "+(hand-q*9*B)+" "+(E-15)+" L "+(el-q*10*B)+" "+(E-77)+" Q "+(x-q*14*B)+" 214 "+(x-q*12*B)+" 169 Z",skinF,outline,1.6);
   body+=line("M "+(el-q*5*B)+" "+(E-89)+" q "+(q*7)+" 5 "+(q*11)+" 0");
   for(let i=0;i<3;i++)body+=line("M "+(hand-q*(5-i*4))+" "+(E+4)+" l "+(q*1)+" 10",detail,.8);
   if(longSleeve)clothing+=path("M "+(x-q*12*B)+" 169 Q "+(x+q*16*B)+" 164 "+(el+q*12*B)+" 230 Q "+(el+q*10*B)+" "+(E-75)+" "+(hand+q*6*B)+" "+(E-23)+" L "+(hand-q*9*B)+" "+(E-21)+" L "+(el-q*10*B)+" "+(E-77)+" Q "+(x-q*14*B)+" 214 "+(x-q*12*B)+" 169 Z",sleeve,sl,1.5);
   else if(!study)clothing+=path("M "+(x-q*13*B)+" 169 Q "+(x+q*17*B)+" 164 "+(x+q*18*B)+" 220 L "+(x-q*15*B)+" 223 Z",topF,st,1.4);
   const inner=q*H*.10,outer=q*H, calf=12*B+M*4;
   const legPath="M "+inner+" "+(Y-14)+" Q "+outer+" "+(Y-23)+" "+outer+" "+(Y+34)+" Q "+(thigh+q*19*B)+" "+(K-43)+" "+(knee+q*13*B)+" "+K+" Q "+(knee+q*calf)+" "+(K+32)+" "+(foot+q*9*B)+" "+(A-15)+" L "+(foot+q*14*B)+" "+(A+5)+" Q "+(foot+q*15*B)+" "+(A+19)+" "+(foot-q*14*B)+" "+(A+17)+" L "+(foot-q*11*B)+" "+(A+7)+" Q "+(knee-q*calf)+" "+(K+35)+" "+(knee-q*11*B)+" "+K+" Q "+inner+" "+(Y+52)+" "+inner+" "+(Y-14)+" Z";body+=path(legPath,skinF,outline,1.7);if(!study)clothing+=path(legPath,pantsF,sp,1.7);
   body+=line("M "+(knee-q*7*B)+" "+(K-3)+" Q "+knee+" "+(K+5)+" "+(knee+q*7*B)+" "+(K-3),detail,1.3);if(!study)clothing+=line("M "+(knee-q*7*B)+" "+(K-3)+" Q "+knee+" "+(K+5)+" "+(knee+q*7*B)+" "+(K-3),sp,1.3);
   body+=line("M "+(foot+q*5*B)+" "+(A-21)+" Q "+(knee+q*calf*.6)+" "+(K+40)+" "+(knee+q*8*B)+" "+(K+17),detail,1.1);if(!study)clothing+=line("M "+(foot+q*5*B)+" "+(A-21)+" Q "+(knee+q*calf*.6)+" "+(K+40)+" "+(knee+q*8*B)+" "+(K+17),sp,1.1);
   if(!study){clothing+=path("M "+(foot-q*10*B)+" "+(A-6)+" Q "+(foot+q*8*B)+" "+(A-9)+" "+(foot+q*11*B)+" "+(A+1)+" L "+(foot+q*19*B)+" "+(A+12)+" Q "+(foot+q*19*B)+" "+(A+22)+" "+(foot-q*17*B)+" "+(A+20)+" Z",fill("shoes"),tone(shoes,.6),1.5);clothing+=line("M "+(foot-q*14*B)+" "+(A+16)+" L "+(foot+q*17*B)+" "+(A+16),tone(shoes,1.3),1.2);}
  }
  const neckline=back?166:184;
  const fittedWidth=back?S*.84:F.width, fitY=back?204:F.apexY, lowerY=back?233:F.lowerY, returnY=back?251:Math.max(251,F.lowerY+8);
  const flank=q=>[q*S,174,"C",q*S*.91,184,q*fittedWidth,fitY-12,q*fittedWidth,fitY,"C",q*fittedWidth,fitY+9,q*(W+(fittedWidth-W)*.50),lowerY,q*W,returnY,"Q",q*W*.96,Math.max(returnY+4,278),q*H*.96,Y-22].join(" ");
  const frontTorso=["M",-N,117,"L",-N,151,"Q",-S*.75,157,flank(-1),"Q",-H*1.03,Y+5,-H*.83,Y+29,"L",H*.83,Y+29,"Q",H*1.03,Y+5,H*.96,Y-22,"Q",W*.96,Math.max(returnY+4,278),W,returnY,"C",W+(fittedWidth-W)*.50,lowerY,fittedWidth,fitY+9,fittedWidth,fitY,"C",fittedWidth,fitY-12,S*.91,184,S,174,"Q",S*.75,157,N,151,"L",N,117,"Z"].join(" ");
  body+=path(frontTorso,skinF,outline,1.6,'data-part="torso-base"');
  neckShade=clipped("neck-shadow-clip",frontTorso,soft("M "+(-N-1)+" 136 Q 0 145 "+(N+1)+" 136",.32,8));
  const torsoPath=["M",-N-4,151,"Q",-S*.75,157,flank(-1),"Q",0,Y-12,H*.96,Y-22,"Q",W*.96,Math.max(returnY+4,278),W,returnY,"C",W+(fittedWidth-W)*.50,lowerY,fittedWidth,fitY+9,fittedWidth,fitY,"C",fittedWidth,fitY-12,S*.91,184,S,174,"Q",S*.75,157,N+4,151,"Q",0,neckline,-N-4,151,"Z"].join(" ");
  if(!study){clothing+=path("M "+(-H*.92)+" "+(Y-26)+" Q 0 "+(Y-17)+" "+(H*.92)+" "+(Y-26)+" Q "+(H*1.03)+" "+(Y+8)+" "+(H*.80)+" "+(Y+30)+" L "+(-H*.80)+" "+(Y+30)+" Q "+(-H*1.03)+" "+(Y+8)+" "+(-H*.92)+" "+(Y-26)+" Z",pantsF,sp,1.5);clothing+=path(torsoPath,topF,st,1.6);if(!back&&F.projection>8){for(const q of [-1,1])clothing+=line("M "+(q*fittedWidth*.85)+" "+(F.lowerY-4)+" Q "+(q*fittedWidth*.69)+" "+(F.lowerY+4)+" "+(q*W*.86)+" "+(returnY+3),tone(top,.88),.95);}clothing+=line("M "+(-H*.90)+" "+(Y-25)+" Q 0 "+(Y-15)+" "+(H*.90)+" "+(Y-25),st,2);clothing+=line("M "+(-W*.8)+" 257 Q "+(-W*.9)+" 274 "+(-H*.77)+" "+(Y-28),st);clothing+=line("M "+(W*.8)+" 257 Q "+(W*.9)+" 274 "+(H*.77)+" "+(Y-28),st);if(c.outfit==="formal")clothing+=path("M -13 153 L 0 181 L 13 153 L 4 200 L 0 194 L -4 200 Z","#dce2e4",st,1.1)+line("M 0 195 L 0 "+(Y-22),st);if(c.outfit==="adventure")clothing+=path("M "+(-H*.9)+" "+(Y-28)+" Q 0 "+(Y-20)+" "+(H*.9)+" "+(Y-28)+" L "+(H*.9)+" "+(Y-16)+" Q 0 "+(Y-8)+" "+(-H*.9)+" "+(Y-16)+" Z","#6e513a","#493724",1.3);if(c.outfit==="athletic")clothing+=line("M "+(-S*.72)+" 180 L "+(-W*.8)+" 248","#a4b9b3",2)+line("M "+(S*.72)+" 180 L "+(W*.8)+" 248","#a4b9b3",2);}
  if(!study){const hemY=Y-24;fabricShade=clipped("garment-shadow-clip",torsoPath,soft("M "+(-H*.92)+" "+(hemY-5)+" Q 0 "+(hemY+5)+" "+(H*.92)+" "+(hemY-5),.30,7)+soft("M "+(-S*.79)+" 184 Q "+(-S*.70)+" 221 "+(-W*.86)+" 247",.18,5)+soft("M "+(S*.79)+" 184 Q "+(S*.70)+" 221 "+(W*.86)+" 247",.18,5));}
  {body+=line("M -4 158 Q -21 166 "+(-S*.65)+" 169")+line("M 4 158 Q 21 166 "+(S*.65)+" 169");if(back){body+=line("M 0 156 Q -3 223 0 275",detail,1.1)+line("M "+(-S*.69)+" 183 Q "+(-S*.35)+" 205 -11 219")+line("M "+(S*.69)+" 183 Q "+(S*.35)+" 205 11 219");}else{body+=ellipse(0,279,2.1,3.3,detail)+line("M "+(-W*.66)+" 246 Q "+(-W*.58)+" 270 "+(-W*.72)+" 289",detail,.9)+line("M "+(W*.66)+" 246 Q "+(W*.58)+" 270 "+(W*.72)+" 289",detail,.9);}}
  const headPath="M "+(-R)+" 72 C "+(-R*1.03)+" 47 "+(-R*.60)+" 35 0 35 C "+(R*.60)+" 35 "+(R*1.03)+" 47 "+R+" 72 Q "+(R*.99)+" 96 "+(R*.78)+" 112 Q "+(R*J*(.73-.32*chin*anime))+" 130 0 137 Q "+(-R*J*(.73-.32*chin*anime))+" 130 "+(-R*.78)+" 112 Q "+(-R*.99)+" 96 "+(-R)+" 72 Z";
  face+=path(headPath,skinF,faceInk,2.0);
  for(const q of [-1,1]){face+=ellipse(q*(R-1),91,7,13,skinF,outline,1.2);face+=line("M "+(q*(R+1))+" 84 q "+(q*5)+" 6 0 13");}
  if(!back){const ex=R*.46,ew=6+num(c.eyeSize)*.055,lw=6+num(c.lipShape)*.06;
   for(const q of [-1,1]){
    const x=q*ex, rx=Math.min(R*.43,ew*(1.06+anime*.32)), ry=Math.min(13,(5.5+num(c.eyeSize)*.044+anime*2)*openness),ix=x+q*.5;
    const eyeStart=face.length;
    const eyePath="M "+(x-rx)+" 83 Q "+(x-rx*.63)+" "+(83-ry*1.4)+" "+x+" "+(83-ry)+" Q "+(x+rx*.77)+" "+(83-ry)+" "+(x+rx)+" 82 Q "+(x+rx*.72)+" "+(83+ry*.80)+" "+x+" "+(83+ry*.84)+" Q "+(x-rx*.72)+" "+(83+ry*.78)+" "+(x-rx)+" 83 Z";
    face+=path(eyePath,"#fff9f4",faceInk,1.25);
    face+=clipped("eye-"+(q<0?"right":"left"),eyePath,ellipse(ix,83,rx*iris,ry*1.05,irisF,ink(eyes),.75)+ellipse(ix,82.5,rx*.19,ry*.75,"#272434")+ellipse(ix-rx*.15,79.8,rx*.16*shine,ry*.24*shine,"#ffffff")+ellipse(ix+rx*.17,86.2,rx*.09*shine,ry*.13*shine,"#fff8ef"));
    face+=path("M "+(x-rx)+" 83 Q "+(x-rx*.64)+" "+(83-ry*1.45)+" "+x+" "+(83-ry)+" Q "+(x+rx*.76)+" "+(83-ry)+" "+(x+rx)+" 82","none",hairInk,lash);
    face+=line("M "+(x+q*rx)+" 82 l "+(q*3.1)+" -2.6",hairInk,lash);
    face+=line("M "+(x-rx*.88)+" "+(68+expr[2])+" Q "+x+" "+(62+expr[2])+" "+(x+rx*.85)+" "+(68-expr[2]),hairInk,2.1);
    face=face.slice(0,eyeStart)+'<g transform="rotate('+n(-q*tilt)+' '+n(x)+' 83)">'+face.slice(eyeStart)+'</g>';
   }
   const nose=2+num(c.noseSize)*.035;face+=line("M 0 94 Q "+(-nose*.55)+" 99 "+(-nose)+" 102 Q 0 104 "+nose+" 102",faceInk,.95);
   if(c.expression==="surprised"){face+=ellipse(0,115,3.8,4.7,mix(skin,"#814959",.58),faceInk,1);}
   else{const curve=115+expr[1];face+=path("M "+(-lw*.85)+" 115 Q 0 "+curve+" "+(lw*.85)+" 115","none",faceInk,1.5);}

  }
  if(!bald){frontHair+=path(back?"M "+(-R-4)+" 77 Q "+(-R-6)+" 33 0 29 Q "+(R+6)+" 33 "+(R+4)+" 77 L "+(R*.8)+" "+(long?155:104)+" Q 0 "+(long?176:119)+" "+(-R*.8)+" "+(long?155:104)+" Z":"M "+(-R-4)+" 78 Q "+(-R-7)+" 32 0 29 Q "+(R+7)+" 32 "+(R+4)+" 78 Q "+(R*.62)+" 68 "+(R*.36)+" 51 Q "+(-R*.24)+" 70 "+(-R*.83)+" 76 Z",hairF,hline,1.6);for(let i=-2;i<=2;i++)frontHair+=line("M "+(i*9)+" 37 Q "+(i*15)+" 50 "+(i*16)+" "+(back?103:61),tone(hair,1.36),1.05);if(!back&&long&&style!=="ponytail"&&style!=="braid")for(const q of [-1,1])frontHair+=path("M "+(q*(R-4))+" 70 Q "+(q*(R+15))+" 102 "+(q*(R+5))+" 150 Q "+(q*(R+9))+" 191 "+(q*(R-4))+" 210 Q "+(q*(R-14))+" 174 "+(q*(R-10))+" 134 Z",hairF,hline,1.2);}
 }else{
  const fittedP=F.depth+F.projection,hipD=D*1.1*(H/(62*B)),waistD=D*.72*(W/(46*B)),armX=-D*.12,legX=-4,calf=12*B+M*4;
  const legPath="M -"+(hipD*.67)+" "+(Y-8)+" Q "+hipD+" "+(Y-11)+" "+(hipD*.8)+" "+(Y+42)+" Q "+(legX+14*B)+" "+(K-25)+" "+(legX+12*B)+" "+K+" Q "+(legX+calf*.9)+" "+(K+32)+" "+(legX+8*B)+" "+(A-7)+" L "+(legX+31*B)+" "+(A+11)+" Q "+(legX+33*B)+" "+(A+20)+" "+(legX-14*B)+" "+(A+19)+" Q "+(legX-16*B)+" "+(A+13)+" "+(legX-10*B)+" "+(A-4)+" Q "+(legX-calf)+" "+(K+40)+" "+(legX-12*B)+" "+K+" Q "+(-hipD*.95)+" "+(Y+50)+" "+(-hipD*.67)+" "+(Y-8)+" Z";body+=path(legPath,skinF,outline,1.6);if(!study)clothing+=path(legPath,pantsF,sp,1.6);
  body+=line("M "+(legX+8)+" "+(K-7)+" Q "+(legX+13)+" "+K+" "+(legX+7)+" "+(K+10),detail);if(!study)clothing+=line("M "+(legX+8)+" "+(K-7)+" Q "+(legX+13)+" "+K+" "+(legX+7)+" "+(K+10),sp);
  const upperY=181,upperX=F.depth*.83,lower=F.lowerY,apex=F.apexY,ret=F.returnY;
  const chestCurve=["C",waistD,lower+5,F.depth+F.projection*.46,lower+3,F.depth+F.projection*.73,lower-1,"C",F.depth+F.projection*.94,lower-5,fittedP,apex+9,fittedP,apex,"C",fittedP,apex-10,F.depth+F.projection*.55,Math.max(upperY+5,apex-19),upperX,upperY,"Q",F.depth*.71,173,F.depth*.65,166,"L",N,151].join(" ");
  const sideTorso=["M",-N,118,"L",-N,151,"Q",-D,157,-D,184,"Q",-D*.82,234,-waistD,253,"Q",-hipD*1.10,Y-22,-hipD,Y+25,"L",hipD*.8,Y+25,"Q",hipD,Y-6,waistD,ret,chestCurve,"L",N,118,"Z"].join(" ");
  body+=path(sideTorso,skinF,outline,1.6,'data-part="torso-base"');
  neckShade=clipped("neck-shadow-clip",sideTorso,soft("M "+(-N)+" 134 Q 0 141 "+N+" 137",.32,8));
  const sideTop=["M",-N,151,"Q",-D,157,-D,184,"Q",-D*.82,234,-waistD,253,"Q",-hipD*1.1,Y-22,-hipD,Y-18,"Q",0,Y-10,hipD*.82,Y-18,"Q",waistD,ret+9,waistD,ret,chestCurve,"Q",0,171,-N,151,"Z"].join(" ");
  if(!study){clothing+=path("M -"+(hipD*.9)+" "+(Y-24)+" Q 0 "+(Y-15)+" "+(hipD*.85)+" "+(Y-24)+" L "+(hipD*.8)+" "+(Y+29)+" L -"+hipD+" "+(Y+29)+" Z",pantsF,sp,1.5);clothing+=path(sideTop,topF,st,1.6);clothing+=line("M -"+(D*.72)+" 247 Q -"+(D*.7)+" 270 -"+(hipD*.78)+" "+(Y-23),st,1.4);clothing+=path("M "+(legX-11*B)+" "+(A-5)+" L "+(legX+9*B)+" "+(A-5)+" L "+(legX+34*B)+" "+(A+11)+" Q "+(legX+39*B)+" "+(A+21)+" "+(legX-16*B)+" "+(A+21)+" Z",fill("shoes"),tone(shoes,.6),1.5);}
  if(!study)fabricShade=clipped("garment-shadow-clip",sideTop,soft("M "+(-D*.75)+" 187 Q "+(-D*.6)+" 230 "+(-waistD*.84)+" 253",.23,7)+soft("M "+(-hipD*.84)+" "+(Y-25)+" Q 0 "+(Y-14)+" "+(hipD*.75)+" "+(Y-25),.26,7));
  const arm=path("M "+(armX-14*B)+" 170 Q "+(armX+10*B)+" 157 "+(armX+15*B)+" 183 Q "+(armX+18*B)+" 222 "+(armX+8*B)+" "+(E-81)+" L "+(armX+7*B)+" "+(E-23)+" Q "+(armX+12*B)+" "+(E+15)+" "+(armX-2*B)+" "+(E+18)+" Q "+(armX-12*B)+" "+(E+9)+" "+(armX-8*B)+" "+(E-17)+" L "+(armX-12*B)+" "+(E-80)+" Q "+(armX-21*B)+" 215 "+(armX-14*B)+" 170 Z",skinF,outline,1.5)+line("M "+(armX-8)+" "+(E-86)+" q 8 6 16 0");
  nearArm=arm;
  if(!study)nearArm+=path("M "+(armX-14*B)+" 170 Q "+(armX+10*B)+" 157 "+(armX+15*B)+" 183 Q "+(armX+18*B)+" 222 "+(armX+8*B)+" "+(longSleeve?E-23:220)+" L "+(armX-12*B)+" "+(longSleeve?E-22:220)+" Q "+(armX-21*B)+" 200 "+(armX-14*B)+" 170 Z",topF,st,1.5);
  face+=path("M -30 62 Q -28 32 1 36 Q 28 39 30 65 L 30 79 Q 31 88 "+(35+num(c.noseSize)*.075)+" 96 Q 39 100 31 103 L 31 111 Q 35 115 29 119 Q 27 131 15 135 Q -3 137 -14 124 Q -28 114 -30 62 Z",skinF,outline,1.6);
  face+=ellipse(-8,93,8,13,skinF,outline,1.1)+line("M -11 87 Q -2 88 -7 100");
  const py=clamp(7.5*openness*(.85+anime*.3),4,12),profileEye="M 12 83 Q 17 "+(83-py)+" 28 "+(83-py*.83)+" Q 31 79 30 83 Q 25 "+(83+py)+" 15 "+(83+py*.7)+" Z";
  face+=path(profileEye,"#fff9f4",faceInk,1.2)+clipped("eye-profile",profileEye,ellipse(25,83,4.7*iris/.5,py,irisF,ink(eyes),.6)+ellipse(26,82,1.8,py*.68,"#282434")+ellipse(23.4,79.5,1.6*shine,1.8*shine,"#ffffff")+ellipse(26.9,86.2,.7*shine,.9*shine,"#fff8ef"))+path("M 12 83 Q 17 "+(83-py)+" 28 "+(83-py*.83)+" Q 31 79 30 83","none",hairInk,lash)+line("M 13 "+(69+expr[2])+" Q 23 "+(64+expr[2])+" 29 "+(69-expr[2]),hairInk,2.2)+line("M 24 114 Q 29 "+(116+expr[1])+" 32 114",faceInk,1.15);
  if(!bald){frontHair+=path("M -33 80 Q -39 37 -9 29 Q 26 25 32 62 Q 18 58 11 48 Q -5 72 -16 83 L -26 113 Z",hairF,hline,1.5);for(let j=0;j<4;j++)frontHair+=line("M "+(-23+j*9)+" 42 Q "+(-21+j*6)+" 61 "+(-22+j*5)+" 77",tone(hair,1.35),1);}
 }
 const slotMap={};
 if(side){const near=view==="left"?"left":"right";slotMap[near+"-ear"]=[-8,96];slotMap[near+"-brow"]=[24,72];slotMap[near+"-cheek"]=[22,101];slotMap[near+"-forearm"]=[-D*.12,E-52];slotMap[near+"-hand"]=[-D*.12,E+4];slotMap.nose=[37,98];slotMap.neck=[7,145];}
 else {for(const [q,sideName] of [[-1,back?"left":"right"],[1,back?"right":"left"]]){slotMap[sideName+"-ear"]=[q*R,98];slotMap[sideName+"-forearm"]=[q*(S+12*B),E-55];slotMap[sideName+"-hand"]=[q*(S+17*B),E+4];if(!back){slotMap[sideName+"-brow"]=[q*R*.46,72];slotMap[sideName+"-cheek"]=[q*R*.62,101];}}if(!back){slotMap.nose=[5,102];slotMap.neck=[0,147];}}
 for(const a of c.attachments||[]){const asset=assets.find(x=>x.id===a.assetId);if(!asset||longSleeve&&a.slot.includes("forearm"))continue;const projected=asset.type==="tattoo"?tattooProjection(c,a,view):null;const p=asset.type==="tattoo"?(projected?[projected.x,projected.y]:null):slotMap[a.slot];if(!p)continue;const color=col(asset.color,"#333333"),size=asset.type==="piercing"?3.4:10;let art="";
  if(asset.type==="piercing")art=ellipse(0,0,size,size,asset.design==="ring"?"none":color,color,1.5);
  else if(asset.design==="image"&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(asset.image||""))art='<image x="-11" y="-11" width="22" height="22" href="'+asset.image+'"/>';
  else if(asset.design==="lines")art=path("M -9 -5 H 9 M -9 0 H 9 M -9 5 H 9","none",color,1.8);
  else if(asset.design==="diamond")art=path("M 0 -10 L 8 0 0 10 -8 0 Z",color);
  else {let points=[];for(let i=0;i<10;i++){let t=i*Math.PI/5-Math.PI/2,rr=i%2?4:10;points.push(n(Math.cos(t)*rr)+" "+n(Math.sin(t)*rr));}art=path("M "+points.join(" L ")+" Z",color);}
  const scale=clamp(num(a.scale,1),.3,2),rotation=clamp(num(a.rotation,0),-180,180),opacity=clamp(num(a.opacity,1),0,1);
  if(projected){marks+='<g data-surface-tattoo="true" data-facing="'+n(projected.facing)+'" transform="translate('+n(p[0])+' '+n(p[1])+') scale('+n(projected.mirror*projected.facing)+' 1) rotate('+rotation+') scale('+scale+')" opacity="'+opacity+'">'+art+'</g>';}
  else jewelry+='<g transform="translate('+n(p[0])+' '+n(p[1])+') rotate('+rotation+') scale('+scale+')" opacity="'+opacity+'">'+art+'</g>';
 }
 // Additional anime hairstyle silhouettes, attached to the same head in all views.
 if(!bald){
  const crown=14*volume,hs=hairInk;
  if(style==="twin-tails"){
   if(side)rearHair+=path("M -29 56 Q -57 37 -63 78 C -80 126 -39 181 -56 "+(hairBottom+12)+" Q -24 210 -35 157 C -55 115 -27 91 -29 56 Z",hairF,hs,1.8);
   else for(const q of [-1,1])rearHair+=path("M "+(q*(R-5))+" 54 Q "+(q*(R+25+crown))+" 43 "+(q*(R+34))+" 88 C "+(q*(R+53))+" 145 "+(q*(R+17))+" 184 "+(q*(R+34))+" "+(hairBottom+10)+" Q "+(q*(R-4))+" 210 "+(q*(R+10))+" 154 Q "+(q*(R+22))+" 103 "+(q*(R-5))+" 54 Z",hairF,hs,1.8);
  }
  if(style==="hime"&&!back){
   if(side)frontHair+=path("M -22 55 Q -10 46 2 65 L -2 123 L -23 124 Z",hairF,hs,1.8);
   else for(const q of [-1,1])frontHair+=path("M "+(q*(R-9))+" 56 Q "+(q*(R+5))+" 64 "+(q*(R+4))+" 83 L "+(q*(R+4))+" 129 L "+(q*(R-15))+" 127 L "+(q*(R-13))+" 82 Z",hairF,hs,1.8);
  }
  if(style==="messy"){
   if(side)frontHair+=path("M -33 65 L -41 34 L -24 42 L -13 18 L -2 33 L 17 20 L 14 39 L 34 49 L 20 57 L 7 48 L -8 75 L -16 63 L -28 86 Z",hairF,hs,1.8);
   else frontHair+=path("M "+(-R-4)+" 72 L "+(-R-12)+" 43 L "+(-R*.65)+" 46 L "+(-R*.48)+" 20 L "+(-R*.18)+" 34 L "+(R*.2)+" 17 L "+(R*.35)+" 36 L "+(R*.83)+" 27 L "+(R*.73)+" 44 L "+(R+8)+" 62 L "+(R*.52)+" 57 L "+(R*.24)+" 72 L 0 55 L "+(-R*.43)+" 77 L "+(-R*.57)+" 58 Z",hairF,hs,1.8);
  }
  if(style==="side-part"){
   if(side)frontHair+=path("M -32 66 Q -36 32 -10 27 Q 20 25 32 56 Q 10 54 -4 73 L -17 90 L -23 71 Z",hairF,hs,1.8);
   else if(!back)frontHair+=path("M "+(-R-5)+" 71 Q "+(-R-5)+" "+(25-crown*.35)+" "+(R*.18)+" 28 Q "+(R+3)+" 33 "+(R+5)+" 68 Q "+(R*.5)+" 54 "+(R*.18)+" 41 Q "+(-R*.3)+" 79 "+(-R*.92)+" 91 Z",hairF,hs,1.8);
  }
 }
 // Hair accents remain smooth tapered vector strokes rather than color bands.
 if(!bald){
  const gloss=mix(hair,"#fff0dd",.28);
  if(side)frontHair+=path("M -25 44 Q -7 33 12 40 Q -4 39 -19 48 Z",gloss,"none",0,'opacity=".72"');
  else frontHair+=path("M "+(-R*.72)+" 46 Q "+(-R*.30)+" 35 "+(R*.25)+" 40 Q "+(-R*.23)+" 40 "+(-R*.63)+" 51 Z",gloss,"none",0,'opacity=".72"');
 }
 const assembled=lit("hair-inset",g("hair-rear",rearHair))+lit("skin-inset",g("body",body))+g("neck-shadow",neckShade)+lit("fabric-inset",g("clothing",clothing))+g("fabric-shadow",fabricShade)+lit("skin-inset",g("near-arm",nearArm))+lit("skin-inset",g("face",face,side?"scale("+n(R/40)+" 1)":""))+g("attachments",marks)+lit("hair-inset",g("hair-front",frontHair))+g("jewelry",jewelry);
 return defs.replace("</defs>",lightingDefs+"</defs>")+g("figure",assembled,side&&sign===-1?"scale(-1 1)":"");
}
function sheet(c,assets=[],options={}){
 const chosen=views.includes(options.view)?[options.view]:views, width=chosen.length*320,height=740,study=!!options.study&&Number(c?.age)>=18;
 let content=options.transparent?"":'<rect width="100%" height="100%" fill="#151d24"/>';
 if(!c)return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" width="'+width+'" height="'+height+'">'+content+txt(width/2,360,"Select a character",20)+'</svg>';
 const scale=clamp(num(c.height,165)/165,.55,1.09),offset=650-625*scale,metrics=dimensions(c);
 for(let i=0;i<chosen.length;i++){const view=chosen[i],x=i*320,mid=x+160;let part="";
  if(options.guides){for(const [y,label] of [[70,"Head"],[170,"Shoulder"],[metrics.hipY,"Hip"],[metrics.kneeY,"Knee"],[625,"Floor"]]){const gy=n(offset+y*scale);part+=path("M "+(x+12)+" "+gy+" H "+(x+308),"none","#677782",.75,'stroke-dasharray="4 5" opacity=".45"')+txt(x+14,gy-4,label,9,"#7f909c","start");}}
  if(!options.transparent&&i>0)part+=path("M "+x+" 16 V 706","none","#303d47",1);
  part+=txt(mid,24,names[view].toUpperCase(),13,options.transparent?"#52616a":"#a8b7c1");
  if(!options.transparent){const floorWidth=Math.min(108,Math.max(28,metrics.hips*.98*scale));part+='<defs><radialGradient id="'+view+'-floor-shadow"><stop offset="0" stop-color="#000000" stop-opacity=".44"/><stop offset="1" stop-color="#000000" stop-opacity="0"/></radialGradient></defs>'+ellipse(mid,651,floorWidth,9,"url(#"+view+"-floor-shadow)");}
  part+='<g transform="translate('+mid+' '+n(650-625*scale)+') scale('+n(scale)+')">'+figure(c,assets,view,study)+'</g>';
  content+=group("view-"+view,part);
 }
 content+=txt(width/2,714,c.name+"  ·  "+c.height+" cm  ·  "+c.weight+" kg"+(study?"  ·  Form study":""),13,options.transparent?"#52616a":"#a9b8c2");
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