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
const extendedDesign=c=>Number(c?.age)>=18&&c.proportionMode==="stylized"&&num(c.bust,27)>100;
const canStudy=c=>Number(c?.age)>=18&&!extendedDesign(c);
function garmentFit(c,baseShoulders,build){
 const band=clamp(num(c.band,75),60,120), size=clamp(num(c.bust,27),0,100)/100;
 const support=clamp(num(c.support,50),0,100)/100;
 const active=Number(c.age)>=18, fullness=active?size:0;
 const bandFactor=Math.pow(band/75,.75);
 const extension=extendedDesign(c)?Math.log1p((clamp(num(c.bust,100),100,10000)-100)/100):0;
 const baseNominal=active?clamp((3+35*Math.pow(fullness,1.18))*bandFactor,2,47):0;
 const nominal=baseNominal+18*extension;
 const relaxation=1-support, projection=nominal*(1-.12*relaxation);
 const width=(active?Math.min(baseShoulders*1.25,baseShoulders*(.83+.28*fullness)*Math.pow(band/75,.24)):baseShoulders*.83)+extension*12;
 const apexY=Math.min(245,202+nominal*(.13+.48*relaxation));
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
function figure(c,assets,view,study){
 const d=dimensions(c),back=view==="back",side=view==="left"||view==="right",sign=view==="left"?-1:1,skin=col(c.skin),hair=col(c.hair,"#39271f"),eyes=col(c.eyes,"#586c78"),top=col(c.top,"#445d57"),pants=col(c.bottom,"#252d39"),shoes=col(c.shoes,"#252525"),outline=tone(skin,.60),detail=tone(skin,.76),hline=tone(hair,.66),st=tone(top,.64),sp=tone(pants,.65),longSleeve=!study&&["formal","adventure"].includes(c.outfit);
 const {shoulders:S,hips:H,waist:W,head:R,jaw:J,hipY:Y,kneeY:K,ankleY:A,armEnd:E,build:B,muscle:M,neck:N,depth:D,bust:U,fit:F}=d;
 const ids=view+"-",g=(id,body,tf)=>group(ids+id,body,tf);
 const grad=(id,color)=>'<linearGradient id="'+ids+id+'" x1="0" x2="1" y1="0" y2=".3"><stop offset="0" stop-color="'+tone(color,.84)+'"/><stop offset=".48" stop-color="'+tone(color,1.08)+'"/><stop offset="1" stop-color="'+tone(color,.76)+'"/></linearGradient>';
 const fill=id=>"url(#"+ids+id+")",defs='<defs>'+grad("skin",skin)+grad("hair",hair)+grad("top",top)+grad("pants",pants)+grad("shoes",shoes)+'</defs>';
 const line=(p,color=detail,width=1.35)=>path(p,"none",color,width);
 const skinF=fill("skin"),topF=fill("top"),pantsF=fill("pants"),hairF=fill("hair");
 let rearHair="",body="",clothing="",face="",frontHair="",marks="",nearArm="";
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
  const torsoPath=["M",-N-4,151,"Q",-S*.75,157,flank(-1),"Q",0,Y-12,H*.96,Y-22,"Q",W*.96,Math.max(returnY+4,278),W,returnY,"C",W+(fittedWidth-W)*.50,lowerY,fittedWidth,fitY+9,fittedWidth,fitY,"C",fittedWidth,fitY-12,S*.91,184,S,174,"Q",S*.75,157,N+4,151,"Q",0,neckline,-N-4,151,"Z"].join(" ");
  if(!study){clothing+=path("M "+(-H*.92)+" "+(Y-26)+" Q 0 "+(Y-17)+" "+(H*.92)+" "+(Y-26)+" Q "+(H*1.03)+" "+(Y+8)+" "+(H*.80)+" "+(Y+30)+" L "+(-H*.80)+" "+(Y+30)+" Q "+(-H*1.03)+" "+(Y+8)+" "+(-H*.92)+" "+(Y-26)+" Z",pantsF,sp,1.5);clothing+=path(torsoPath,topF,st,1.6);if(!back&&F.projection>8){for(const q of [-1,1])clothing+=line("M "+(q*fittedWidth*.85)+" "+(F.lowerY-4)+" Q "+(q*fittedWidth*.69)+" "+(F.lowerY+4)+" "+(q*W*.86)+" "+(returnY+3),tone(top,.88),.95);}clothing+=line("M "+(-H*.90)+" "+(Y-25)+" Q 0 "+(Y-15)+" "+(H*.90)+" "+(Y-25),st,2);clothing+=line("M "+(-W*.8)+" 257 Q "+(-W*.9)+" 274 "+(-H*.77)+" "+(Y-28),st);clothing+=line("M "+(W*.8)+" 257 Q "+(W*.9)+" 274 "+(H*.77)+" "+(Y-28),st);if(c.outfit==="formal")clothing+=path("M -13 153 L 0 181 L 13 153 L 4 200 L 0 194 L -4 200 Z","#dce2e4",st,1.1)+line("M 0 195 L 0 "+(Y-22),st);if(c.outfit==="adventure")clothing+=path("M "+(-H*.9)+" "+(Y-28)+" Q 0 "+(Y-20)+" "+(H*.9)+" "+(Y-28)+" L "+(H*.9)+" "+(Y-16)+" Q 0 "+(Y-8)+" "+(-H*.9)+" "+(Y-16)+" Z","#6e513a","#493724",1.3);if(c.outfit==="athletic")clothing+=line("M "+(-S*.72)+" 180 L "+(-W*.8)+" 248","#a4b9b3",2)+line("M "+(S*.72)+" 180 L "+(W*.8)+" 248","#a4b9b3",2);}
  {body+=line("M -4 158 Q -21 166 "+(-S*.65)+" 169")+line("M 4 158 Q 21 166 "+(S*.65)+" 169");if(back){body+=line("M 0 156 Q -3 223 0 275",detail,1.1)+line("M "+(-S*.69)+" 183 Q "+(-S*.35)+" 205 -11 219")+line("M "+(S*.69)+" 183 Q "+(S*.35)+" 205 11 219");}else{body+=ellipse(0,279,2.1,3.3,detail)+line("M "+(-W*.66)+" 246 Q "+(-W*.58)+" 270 "+(-W*.72)+" 289",detail,.9)+line("M "+(W*.66)+" 246 Q "+(W*.58)+" 270 "+(W*.72)+" 289",detail,.9);}}
  const headPath="M "+(-R)+" 70 Q "+(-R*.98)+" 39 0 36 Q "+R+" 39 "+R+" 70 L "+(R*.93)+" 100 Q "+(R*J)+" 123 0 137 Q "+(-R*J)+" 123 "+(-R*.93)+" 100 Z";
  face+=path(headPath,skinF,outline,1.6);
  for(const q of [-1,1]){face+=ellipse(q*(R-1),91,7,13,skinF,outline,1.2);face+=line("M "+(q*(R+1))+" 84 q "+(q*5)+" 6 0 13");}
  if(!back){const ex=R*.46,ew=6+num(c.eyeSize)*.055,lw=6+num(c.lipShape)*.06;
   for(const q of [-1,1]){const x=q*ex;face+=path("M "+(x-ew)+" 83 Q "+x+" 76 "+(x+ew)+" 83 Q "+x+" 89 "+(x-ew)+" 83 Z","#f5efea",outline,1.1)+ellipse(x,83,ew*.38,4,eyes,outline,.5)+ellipse(x,83,1.8,2.4,"#252329")+ellipse(x-1,81.4,.85,.85,"#fff")+line("M "+(x-ew)+" 73 Q "+x+" 68 "+(x+ew)+" 72",hair,2.2)+line("M "+(x+q*ew)+" 82 l "+(q*3)+" -2",outline,1);}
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
  const sideTop=["M",-N,151,"Q",-D,157,-D,184,"Q",-D*.82,234,-waistD,253,"Q",-hipD*1.1,Y-22,-hipD,Y-18,"Q",0,Y-10,hipD*.82,Y-18,"Q",waistD,ret+9,waistD,ret,chestCurve,"Q",0,171,-N,151,"Z"].join(" ");
  if(!study){clothing+=path("M -"+(hipD*.9)+" "+(Y-24)+" Q 0 "+(Y-15)+" "+(hipD*.85)+" "+(Y-24)+" L "+(hipD*.8)+" "+(Y+29)+" L -"+hipD+" "+(Y+29)+" Z",pantsF,sp,1.5);clothing+=path(sideTop,topF,st,1.6);clothing+=line("M -"+(D*.72)+" 247 Q -"+(D*.7)+" 270 -"+(hipD*.78)+" "+(Y-23),st,1.4);clothing+=path("M "+(legX-11*B)+" "+(A-5)+" L "+(legX+9*B)+" "+(A-5)+" L "+(legX+34*B)+" "+(A+11)+" Q "+(legX+39*B)+" "+(A+21)+" "+(legX-16*B)+" "+(A+21)+" Z",fill("shoes"),tone(shoes,.6),1.5);}
  const arm=path("M "+(armX-14*B)+" 170 Q "+(armX+10*B)+" 157 "+(armX+15*B)+" 183 Q "+(armX+18*B)+" 222 "+(armX+8*B)+" "+(E-81)+" L "+(armX+7*B)+" "+(E-23)+" Q "+(armX+12*B)+" "+(E+15)+" "+(armX-2*B)+" "+(E+18)+" Q "+(armX-12*B)+" "+(E+9)+" "+(armX-8*B)+" "+(E-17)+" L "+(armX-12*B)+" "+(E-80)+" Q "+(armX-21*B)+" 215 "+(armX-14*B)+" 170 Z",skinF,outline,1.5)+line("M "+(armX-8)+" "+(E-86)+" q 8 6 16 0");
  nearArm=arm;
  if(!study)nearArm+=path("M "+(armX-14*B)+" 170 Q "+(armX+10*B)+" 157 "+(armX+15*B)+" 183 Q "+(armX+18*B)+" 222 "+(armX+8*B)+" "+(longSleeve?E-23:220)+" L "+(armX-12*B)+" "+(longSleeve?E-22:220)+" Q "+(armX-21*B)+" 200 "+(armX-14*B)+" 170 Z",topF,st,1.5);
  face+=path("M -30 62 Q -28 32 1 36 Q 28 39 30 65 L 30 79 Q 31 88 "+(35+num(c.noseSize)*.075)+" 96 Q 39 100 31 103 L 31 111 Q 35 115 29 119 Q 27 131 15 135 Q -3 137 -14 124 Q -28 114 -30 62 Z",skinF,outline,1.6);
  face+=ellipse(-8,93,8,13,skinF,outline,1.1)+line("M -11 87 Q -2 88 -7 100");
  face+=path("M 16 82 Q 23 77 30 82 Q 23 87 16 82 Z","#f5efea",outline,1)+ellipse(25,82,2.7,3.5,eyes)+ellipse(26,82,1.1,2.1,"#282329")+line("M 16 72 Q 24 68 29 72",hair,2)+line("M 24 114 Q 29 116 32 114",detail,1.25);
  if(!bald){frontHair+=path("M -33 80 Q -39 37 -9 29 Q 26 25 32 62 Q 18 58 11 48 Q -5 72 -16 83 L -26 113 Z",hairF,hline,1.5);for(let j=0;j<4;j++)frontHair+=line("M "+(-23+j*9)+" 42 Q "+(-21+j*6)+" 61 "+(-22+j*5)+" 77",tone(hair,1.35),1);}
 }
 const slotMap={};
 if(side){const near=view==="left"?"left":"right";slotMap[near+"-ear"]=[-8,96];slotMap[near+"-brow"]=[24,72];slotMap[near+"-cheek"]=[22,101];slotMap[near+"-forearm"]=[-D*.12,E-52];slotMap[near+"-hand"]=[-D*.12,E+4];slotMap.nose=[37,98];slotMap.neck=[7,145];}
 else {for(const [q,sideName] of [[-1,back?"left":"right"],[1,back?"right":"left"]]){slotMap[sideName+"-ear"]=[q*R,98];slotMap[sideName+"-forearm"]=[q*(S+12*B),E-55];slotMap[sideName+"-hand"]=[q*(S+17*B),E+4];if(!back){slotMap[sideName+"-brow"]=[q*R*.46,72];slotMap[sideName+"-cheek"]=[q*R*.62,101];}}if(!back){slotMap.nose=[5,102];slotMap.neck=[0,147];}}
 for(const a of c.attachments||[]){const p=slotMap[a.slot],asset=assets.find(x=>x.id===a.assetId);if(!p||!asset||longSleeve&&a.slot.includes("forearm"))continue;const color=col(asset.color,"#333333"),size=asset.type==="piercing"?3.4:10;let art="";
  if(asset.type==="piercing")art=ellipse(0,0,size,size,asset.design==="ring"?"none":color,color,1.5);
  else if(asset.design==="image"&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(asset.image||""))art='<image x="-11" y="-11" width="22" height="22" href="'+asset.image+'"/>';
  else if(asset.design==="lines")art=path("M -9 -5 H 9 M -9 0 H 9 M -9 5 H 9","none",color,1.8);
  else if(asset.design==="diamond")art=path("M 0 -10 L 8 0 0 10 -8 0 Z",color);
  else {let points=[];for(let i=0;i<10;i++){let t=i*Math.PI/5-Math.PI/2,rr=i%2?4:10;points.push(n(Math.cos(t)*rr)+" "+n(Math.sin(t)*rr));}art=path("M "+points.join(" L ")+" Z",color);}
  marks+='<g transform="translate('+n(p[0])+' '+n(p[1])+') rotate('+clamp(num(a.rotation,0),-180,180)+') scale('+clamp(num(a.scale,1),.3,2)+')" opacity="'+clamp(num(a.opacity,1),0,1)+'">'+art+'</g>';
 }
 const assembled=g("hair-rear",rearHair)+g("body",body)+g("clothing",clothing)+g("near-arm",nearArm)+g("face",face,side?"scale("+n(R/40)+" 1)":"")+g("hair-front",frontHair)+g("attachments",marks);
 return defs+g("figure",assembled,side&&sign===-1?"scale(-1 1)":"");
}
function sheet(c,assets=[],options={}){
 const chosen=views.includes(options.view)?[options.view]:views,height=740,study=!!options.study&&canStudy(c);
 const scale=c?clamp(num(c.height,165)/165,.55,1.09):1,metrics=c?dimensions(c):null;
 const extent=metrics?Math.max(metrics.shoulders+36*metrics.build,metrics.hips*1.1,metrics.fit.width+8,metrics.fit.depth+metrics.fit.projection+12):0;
 const panelWidth=Math.max(320,Math.ceil((extent*scale+24)*2/20)*20),width=chosen.length*panelWidth;
 let content=options.transparent?"":'<rect width="100%" height="100%" fill="#151d24"/>';
 if(!c)return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" width="'+width+'" height="'+height+'">'+content+txt(width/2,360,"Select a character",20)+'</svg>';
 const offset=650-625*scale;
 for(let i=0;i<chosen.length;i++){const view=chosen[i],x=i*panelWidth,mid=x+panelWidth/2;let part="";
  if(options.guides){for(const [y,label] of [[70,"Head"],[170,"Shoulder"],[metrics.hipY,"Hip"],[metrics.kneeY,"Knee"],[625,"Floor"]]){const gy=n(offset+y*scale);part+=path("M "+(x+12)+" "+gy+" H "+(x+panelWidth-12),"none","#677782",.75,'stroke-dasharray="4 5" opacity=".45"')+txt(x+14,gy-4,label,9,"#7f909c","start");}}
  if(!options.transparent&&i>0)part+=path("M "+x+" 16 V 706","none","#303d47",1);
  part+=txt(mid,24,names[view].toUpperCase(),13,options.transparent?"#52616a":"#a8b7c1");
  part+='<g transform="translate('+mid+' '+n(650-625*scale)+') scale('+n(scale)+')">'+figure(c,assets,view,study)+'</g>';
  content+=group("view-"+view,part);
 }
 content+=txt(width/2,714,c.name+"  ·  "+c.height+" cm  ·  "+c.weight+" kg"+(study?"  ·  Form study":""),13,options.transparent?"#52616a":"#a9b8c2");
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" width="'+width+'" height="'+height+'" role="img" aria-label="'+esc(c.name+" character turnaround")+'">'+content+'</svg>';
}
class Renderer{
 constructor(host){this.host=host;this.character=null;this.assets=[];this.mannequin=false;this.view="all";this.guides=false;this.zoom=1;this.pending=false;}
 set(c,a){if(this.character?.id!==c?.id||!canStudy(c))this.mannequin=false;this.character=c;this.assets=a;this.request();}
 setMannequin(v){this.mannequin=!!v&&canStudy(this.character);this.request();return this.mannequin;}
 setView(v){this.view=views.includes(v)?v:"all";this.zoom=1;this.request();}
 setGuides(v){this.guides=!!v;this.request();}
 setZoom(v){this.zoom=clamp(v,.5,64);this.applyZoom();}
 applyZoom(){const el=this.host.querySelector("svg");if(el){el.style.width=(this.zoom*100)+"%";el.style.height="auto";el.style.maxWidth="none";}}
 request(){if(this.pending)return;this.pending=true;requestAnimationFrame(()=>{this.pending=false;this.draw();});}
 draw(){this.host.innerHTML=this.exportSVG();this.applyZoom();}
 exportSVG(transparent=false){return sheet(this.character,this.assets,{view:this.view,study:this.mannequin,guides:this.guides,transparent});}
}
globalThis.PersonaVector={sheet,dimensions,garmentFit,views};
globalThis.PersonaRenderer=Renderer;
})();