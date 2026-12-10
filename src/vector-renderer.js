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
 // Cel shading uses abrupt color stops, never soft blur. The light stays
 // above and in front of the character; the back receives less light.
 const lightX=back||side?1:0,darkX=1-lightX;
 const palette=(color,material)=>({light:tone(color,material==="hair"?1.38:1.13),base:tone(color,back?.91:1),shade:tone(color,material==="hair"?.62:.73),deep:tone(color,.53)});
 const cel=(id,color)=>{const p=palette(color,id),edge=id==="hair"?.61:.67,highlight=id==="hair"?.24:.17;return '<linearGradient id="'+ids+id+'" x1="'+lightX+'" x2="'+darkX+'" y1="0" y2=".35" color-interpolation="sRGB"><stop offset="0" stop-color="'+p.light+'"/><stop offset="'+highlight+'" stop-color="'+p.light+'"/><stop offset="'+highlight+'" stop-color="'+p.base+'"/><stop offset="'+edge+'" stop-color="'+p.base+'"/><stop offset="'+edge+'" stop-color="'+p.shade+'"/><stop offset=".94" stop-color="'+p.shade+'"/><stop offset=".94" stop-color="'+p.deep+'"/><stop offset="1" stop-color="'+p.deep+'"/></linearGradient>';};
 const fill=id=>"url(#"+ids+id+")";
 const lit=(id,content)=>'<g data-cel-material="'+id+'">'+content+'</g>';
 let lightingDefs="";
 const clipped=(id,d,content)=>{lightingDefs+='<clipPath id="'+ids+id+'"><path d="'+d+'"/></clipPath>';return '<g clip-path="'+fill(id)+'">'+content+'</g>';};
 const hard=(d,opacity=.19,width=5)=>path(d,"none","#28202a",width,'opacity="'+opacity+'"');
 const defs='<defs>'+cel("skin",skin)+cel("hair",hair)+cel("top",top)+cel("pants",pants)+cel("shoes",shoes)+cel("iris",eyes)+'</defs>';
 const line=(p,color=detail,width=1.35)=>path(p,"none",color,width);
 const skinF=fill("skin"),topF=fill("top"),pantsF=fill("pants"),hairF=fill("hair");
 let rearHair="",body="",clothing="",face="",frontHair="",marks="",jewelry="",nearArm="",neckShade="",fabricShade="";
 const style=c.hairStyle, long=["long","wavy","braid","ponytail"].includes(style), short=style==="short",bald=style==="bald";
 const hairBottom=long?241:style==="bob"?157:113;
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
  neckShade=clipped("neck-shadow-clip",frontTorso,hard("M "+(-N-1)+" 136 Q 0 145 "+(N+1)+" 136",.32,8));
  const torsoPath=["M",-N-4,151,"Q",-S*.75,157,flank(-1),"Q",0,Y-12,H*.96,Y-22,"Q",W*.96,Math.max(returnY+4,278),W,returnY,"C",W+(fittedWidth-W)*.50,lowerY,fittedWidth,fitY+9,fittedWidth,fitY,"C",fittedWidth,fitY-12,S*.91,184,S,174,"Q",S*.75,157,N+4,151,"Q",0,neckline,-N-4,151,"Z"].join(" ");
  if(!study){clothing+=path("M "+(-H*.92)+" "+(Y-26)+" Q 0 "+(Y-17)+" "+(H*.92)+" "+(Y-26)+" Q "+(H*1.03)+" "+(Y+8)+" "+(H*.80)+" "+(Y+30)+" L "+(-H*.80)+" "+(Y+30)+" Q "+(-H*1.03)+" "+(Y+8)+" "+(-H*.92)+" "+(Y-26)+" Z",pantsF,sp,1.5);clothing+=path(torsoPath,topF,st,1.6);if(!back&&F.projection>8){for(const q of [-1,1])clothing+=line("M "+(q*fittedWidth*.85)+" "+(F.lowerY-4)+" Q "+(q*fittedWidth*.69)+" "+(F.lowerY+4)+" "+(q*W*.86)+" "+(returnY+3),tone(top,.88),.95);}clothing+=line("M "+(-H*.90)+" "+(Y-25)+" Q 0 "+(Y-15)+" "+(H*.90)+" "+(Y-25),st,2);clothing+=line("M "+(-W*.8)+" 257 Q "+(-W*.9)+" 274 "+(-H*.77)+" "+(Y-28),st);clothing+=line("M "+(W*.8)+" 257 Q "+(W*.9)+" 274 "+(H*.77)+" "+(Y-28),st);if(c.outfit==="formal")clothing+=path("M -13 153 L 0 181 L 13 153 L 4 200 L 0 194 L -4 200 Z","#dce2e4",st,1.1)+line("M 0 195 L 0 "+(Y-22),st);if(c.outfit==="adventure")clothing+=path("M "+(-H*.9)+" "+(Y-28)+" Q 0 "+(Y-20)+" "+(H*.9)+" "+(Y-28)+" L "+(H*.9)+" "+(Y-16)+" Q 0 "+(Y-8)+" "+(-H*.9)+" "+(Y-16)+" Z","#6e513a","#493724",1.3);if(c.outfit==="athletic")clothing+=line("M "+(-S*.72)+" 180 L "+(-W*.8)+" 248","#a4b9b3",2)+line("M "+(S*.72)+" 180 L "+(W*.8)+" 248","#a4b9b3",2);}
  if(!study){const hemY=Y-24;fabricShade=clipped("garment-shadow-clip",torsoPath,hard("M "+(-H*.92)+" "+(hemY-5)+" Q 0 "+(hemY+5)+" "+(H*.92)+" "+(hemY-5),.30,7)+hard("M "+(-S*.79)+" 184 Q "+(-S*.70)+" 221 "+(-W*.86)+" 247",.18,5)+hard("M "+(S*.79)+" 184 Q "+(S*.70)+" 221 "+(W*.86)+" 247",.18,5));}
  {body+=line("M -4 158 Q -21 166 "+(-S*.65)+" 169")+line("M 4 158 Q 21 166 "+(S*.65)+" 169");if(back){body+=line("M 0 156 Q -3 223 0 275",detail,1.1)+line("M "+(-S*.69)+" 183 Q "+(-S*.35)+" 205 -11 219")+line("M "+(S*.69)+" 183 Q "+(S*.35)+" 205 11 219");}else{body+=ellipse(0,279,2.1,3.3,detail)+line("M "+(-W*.66)+" 246 Q "+(-W*.58)+" 270 "+(-W*.72)+" 289",detail,.9)+line("M "+(W*.66)+" 246 Q "+(W*.58)+" 270 "+(W*.72)+" 289",detail,.9);}}
  const headPath="M "+(-R)+" 70 Q "+(-R*.98)+" 39 0 36 Q "+R+" 39 "+R+" 70 L "+(R*.93)+" 100 Q "+(R*J)+" 123 0 137 Q "+(-R*J)+" 123 "+(-R*.93)+" 100 Z";
  face+=path(headPath,skinF,outline,1.6);
  if(!back){const shadowSide=lightX? -1:1;
   face+=clipped("face-cel-clip",headPath,path("M "+(shadowSide*R*.83)+" 74 L "+(shadowSide*R*.67)+" 95 L "+(shadowSide*R*.33)+" 116 L 0 134 L "+(shadowSide*R)+" 143 L "+(shadowSide*R*1.1)+" 66 Z",tone(skin,.77)));
   if(!bald)face+=clipped("fringe-cel-clip",headPath,path("M "+(-R)+" 68 Q 0 81 "+R+" 64 L "+R+" 71 Q 0 88 "+(-R)+" 77 Z",tone(skin,.76)));
  }
  for(const q of [-1,1]){face+=ellipse(q*(R-1),91,7,13,skinF,outline,1.2);face+=line("M "+(q*(R+1))+" 84 q "+(q*5)+" 6 0 13");}
  if(!back){const ex=R*.46,ew=6+num(c.eyeSize)*.055,lw=6+num(c.lipShape)*.06;
   for(const q of [-1,1]){const x=q*ex;face+=path("M "+(x-ew)+" 83 Q "+x+" 76 "+(x+ew)+" 83 Q "+x+" 89 "+(x-ew)+" 83 Z","#f5efea",outline,1.1)+ellipse(x,83,ew*.38,4,fill("iris"),outline,.5)+ellipse(x,83,1.8,2.4,"#252329")+ellipse(x-1,81.4,.85,.85,"#fff")+line("M "+(x-ew)+" 73 Q "+x+" 68 "+(x+ew)+" 72",hair,2.2)+line("M "+(x+q*ew)+" 82 l "+(q*3)+" -2",outline,1);}
   const nose=3+num(c.noseSize)*.045;face+=line("M 1 86 Q "+(-nose*.45)+" 95 "+(-nose)+" 101 Q 0 105 "+nose+" 101",detail,1.2);
   face+=path("M "+(-lw)+" 115 Q -3 109 0 113 Q 3 109 "+lw+" 115 Q 0 122 "+(-lw)+" 115 Z",tone(skin,.78),detail,.75)+line("M "+(-lw*.8)+" 115 Q 0 116 "+(lw*.8)+" 115",outline,.8);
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
  neckShade=clipped("neck-shadow-clip",sideTorso,hard("M "+(-N)+" 134 Q 0 141 "+N+" 137",.32,8));
  const sideTop=["M",-N,151,"Q",-D,157,-D,184,"Q",-D*.82,234,-waistD,253,"Q",-hipD*1.1,Y-22,-hipD,Y-18,"Q",0,Y-10,hipD*.82,Y-18,"Q",waistD,ret+9,waistD,ret,chestCurve,"Q",0,171,-N,151,"Z"].join(" ");
  if(!study){clothing+=path("M -"+(hipD*.9)+" "+(Y-24)+" Q 0 "+(Y-15)+" "+(hipD*.85)+" "+(Y-24)+" L "+(hipD*.8)+" "+(Y+29)+" L -"+hipD+" "+(Y+29)+" Z",pantsF,sp,1.5);clothing+=path(sideTop,topF,st,1.6);clothing+=line("M -"+(D*.72)+" 247 Q -"+(D*.7)+" 270 -"+(hipD*.78)+" "+(Y-23),st,1.4);clothing+=path("M "+(legX-11*B)+" "+(A-5)+" L "+(legX+9*B)+" "+(A-5)+" L "+(legX+34*B)+" "+(A+11)+" Q "+(legX+39*B)+" "+(A+21)+" "+(legX-16*B)+" "+(A+21)+" Z",fill("shoes"),tone(shoes,.6),1.5);}
  if(!study)fabricShade=clipped("garment-shadow-clip",sideTop,hard("M "+(-D*.75)+" 187 Q "+(-D*.6)+" 230 "+(-waistD*.84)+" 253",.23,7)+hard("M "+(-hipD*.84)+" "+(Y-25)+" Q 0 "+(Y-14)+" "+(hipD*.75)+" "+(Y-25),.26,7));
  const arm=path("M "+(armX-14*B)+" 170 Q "+(armX+10*B)+" 157 "+(armX+15*B)+" 183 Q "+(armX+18*B)+" 222 "+(armX+8*B)+" "+(E-81)+" L "+(armX+7*B)+" "+(E-23)+" Q "+(armX+12*B)+" "+(E+15)+" "+(armX-2*B)+" "+(E+18)+" Q "+(armX-12*B)+" "+(E+9)+" "+(armX-8*B)+" "+(E-17)+" L "+(armX-12*B)+" "+(E-80)+" Q "+(armX-21*B)+" 215 "+(armX-14*B)+" 170 Z",skinF,outline,1.5)+line("M "+(armX-8)+" "+(E-86)+" q 8 6 16 0");
  nearArm=arm;
  if(!study)nearArm+=path("M "+(armX-14*B)+" 170 Q "+(armX+10*B)+" 157 "+(armX+15*B)+" 183 Q "+(armX+18*B)+" 222 "+(armX+8*B)+" "+(longSleeve?E-23:220)+" L "+(armX-12*B)+" "+(longSleeve?E-22:220)+" Q "+(armX-21*B)+" 200 "+(armX-14*B)+" 170 Z",topF,st,1.5);
  const profileHead="M -30 62 Q -28 32 1 36 Q 28 39 30 65 L 30 79 Q 31 88 "+(35+num(c.noseSize)*.075)+" 96 Q 39 100 31 103 L 31 111 Q 35 115 29 119 Q 27 131 15 135 Q -3 137 -14 124 Q -28 114 -30 62 Z";face+=path(profileHead,skinF,outline,1.6);
  face+=clipped("face-cel-clip",profileHead,path("M -31 58 L -13 72 L -7 106 L 14 135 L -32 142 Z",tone(skin,.73)));
  if(!bald)face+=clipped("fringe-cel-clip",profileHead,path("M -28 55 Q -4 57 19 52 L 29 66 Q 4 63 -16 83 L -29 87 Z",tone(skin,.77)));
  face+=ellipse(-8,93,8,13,skinF,outline,1.1)+line("M -11 87 Q -2 88 -7 100");
  face+=path("M 16 82 Q 23 77 30 82 Q 23 87 16 82 Z","#f5efea",outline,1)+ellipse(25,82,2.7,3.5,fill("iris"))+ellipse(26,82,1.1,2.1,"#282329")+line("M 16 72 Q 24 68 29 72",hair,2)+line("M 24 114 Q 29 116 32 114",detail,1.25);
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
 const assembled=lit("hair",g("hair-rear",rearHair))+lit("skin",g("body",body))+g("neck-shadow",neckShade)+lit("fabric",g("clothing",clothing))+g("fabric-shadow",fabricShade)+lit("skin",g("near-arm",nearArm))+lit("skin",g("face",face,side?"scale("+n(R/40)+" 1)":""))+g("attachments",marks)+lit("hair",g("hair-front",frontHair))+g("jewelry",jewelry);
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
  if(!options.transparent){const floorWidth=Math.min(108,Math.max(28,metrics.hips*.98*scale));part+='<g id="'+view+'-floor-shadow" opacity=".29">'+ellipse(mid,651,floorWidth,8,"#080c10")+'</g>';}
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
globalThis.PersonaVector={sheet,dimensions,garmentFit,tattooProjection,views};
globalThis.PersonaRenderer=Renderer;
})();