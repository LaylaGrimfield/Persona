/* Asset-driven anime composition. Drawing paths live in the versioned art pack. */
(function(){
"use strict";
const pack=globalThis.PersonaCorePack;
if(!pack||pack.schemaVersion!==1)throw Error("Unsupported illustration pack.");
const registry=new Map();
for(const l of pack.layers){const key=l.slot+"/"+l.id;if(registry.has(key))throw Error("Duplicate asset "+key);registry.set(key,l);}
const clamp=(v,lo,hi,d)=>Number.isFinite(Number(v))?Math.max(lo,Math.min(hi,Number(v))):d;
const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v||"")?v:d;
const esc=v=>String(v??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[x]));
const n=x=>Math.round(x*1000)/1000;
const mix=(a,b,f)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f).toString(16).padStart(2,"0")).join("");
function palette(c){
 const skin=hex(c.skin,"#bd886e"),hair=hex(c.hair,"#39271f"),eyes=hex(c.eyes,"#586c78"),top=hex(c.top,"#445d57"),bottom=hex(c.bottom,"#252d39"),shoes=hex(c.shoes,"#252525");
 return {skin,hair,eyes,top,bottom,shoes,ink:"#342738",lip:mix(skin,"#9f4f6b",.66),accent:"#c6a575",skinShade:mix(skin,"#945477",.29),skinLight:mix(skin,"#fff0dd",.34),hairDark:mix(hair,"#221c30",.58),hairShade:mix(hair,"#30233f",.40),hairLight:mix(hair,"#fff3df",.35),eyeDark:mix(eyes,"#1d1b3d",.65),eyeLight:mix(eyes,"#f1e8ff",.58),topShade:mix(top,"#28213a",.36),topDark:mix(top,"#28213a",.63),topLight:mix(top,"#f5edff",.36),bottomShade:mix(bottom,"#28213a",.36),bottomDark:mix(bottom,"#28213a",.62),shoeShade:mix(shoes,"#201a2d",.52),shoeLight:mix(shoes,"#ddd5ee",.27)};
}
function recipe(c){
 const pick=(slot,id,fallback)=>registry.get(slot+"/"+id)||registry.get(slot+"/"+fallback);
 const build=clamp(c.build,0,100,50),bodyPreset=build<34?"slim":build>66?"broad":"balanced";
 const width={slim:.91,balanced:1,broad:1.10}[bodyPreset];
 // Body and fitted wardrobe share one width transform; head and hair are independent.
 const bodyTransform="translate(240 0) scale("+width+" 1) translate(-240 0)";
 const eyeScale=.92+clamp(c.eyeSize,0,100,50)*.0016;
 const outfit=pick("outfit-top",c.outfit,"casual");
 const selected=[pick("hair-rear",c.hairStyle,"long"),pick("base","standard","standard"),pick("outfit-bottom",outfit.id,"casual"),pick("shoes",outfit.id,"casual"),outfit,pick("face","oval","oval"),pick("eyes",c.eyeStyle,"soft"),pick("brows","neutral","neutral"),pick("nose","small","small"),pick("mouth",c.expression,"neutral"),pick("hair-front",c.hairStyle,"long")];
 return {selected,bodyPreset,bodyTransform,eyeScale,coveredForearm:!!outfit.coveredForearm};
}
function decalArt(a,asset){
 const color=hex(asset.color,"#443645");
 if(asset.type==="piercing")return asset.design==="ring"?'<circle r="3.5" fill="none" stroke="'+color+'" stroke-width="1.7"/>':'<circle r="3.2" fill="'+color+'" stroke="#332c3d" stroke-width=".8"/><circle cx="-1" cy="-1" r=".8" fill="#ffffff"/>';
 if(asset.design==="image"&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(asset.image||""))return '<image x="-10" y="-10" width="20" height="20" href="'+asset.image+'"/>';
 if(asset.design==="diamond")return '<path d="M0 -9 L8 0 0 9 -8 0Z" fill="'+color+'"/>';
 if(asset.design==="lines")return '<path d="M-8 -5 H8 M-8 0 H8 M-8 5 H8" stroke="'+color+'" stroke-width="1.6"/>';
 return '<path d="M0 -10 L2.8 -3 10 -3 4.5 2 6 9 0 5 -6 9 -4.5 2 -10 -3 -2.8 -3Z" fill="'+color+'"/>';
}
function decals(c,assets,r){
 let face="",limb="",jewelry="";
 const slotKeys={"left-forearm":"leftForearm","right-forearm":"rightForearm","left-hand":"leftHand","right-hand":"rightHand","left-cheek":"leftCheek","right-cheek":"rightCheek","left-ear":"leftEar","right-ear":"rightEar","left-brow":"leftBrow","right-brow":"rightBrow","nose":"nose","neck":"neck"};
 for(const a of c.attachments||[]){
  const asset=assets.find(x=>x.id===a.assetId),key=slotKeys[a.slot],p=pack.anchors[key];if(!asset||!p)continue;
  const isLimb=/forearm|hand/i.test(key);
  if(r.coveredForearm&&/forearm/i.test(key))continue;
  const angle=clamp(a.surfaceAngle,-180,180,/ear/i.test(key)?90:/forearm|hand/i.test(key)?45:0);
  const facing=asset.type==="piercing"?1:Math.cos(angle*Math.PI/180);
  if(facing<=.08)continue;
  const q=key.startsWith("left")?1:-1,offset=clamp(a.verticalOffset,-30,30,0),dy=offset*(isLimb?.45:.1);
  const sx=n(facing*clamp(a.scale,.3,2,1)),sy=n(clamp(a.scale,.3,2,1));
  const transform="translate("+n(p[0]+q*Math.sin(angle*Math.PI/180)*(isLimb?6:2))+" "+n(p[1]+dy)+") scale("+sx+" "+sy+") rotate("+clamp(a.rotation,-180,180,0)+")";
  const tag='<g data-placement="'+esc(a.slot)+'" opacity="'+clamp(a.opacity,0,1,1)+'" transform="'+transform+'">'+decalArt(a,asset)+'</g>';
  if(isLimb||key==="neck")limb+=tag;else if(asset.type==="piercing")jewelry+=tag;else face+=tag;
 }
 return {face,limb,jewelry};
}
function compose(c,assets=[],options={}){
 const view=options.view||"front";if(!pack.views.includes(view))throw Error("No authored artwork for "+view+".");
 const portrait=view==="portrait",box=portrait?pack.canvas.portrait:[0,0,480,860],ns=String(options.namespace||"anime").replace(/[^a-z0-9_-]/gi,"_")+"-";
 const width=portrait?388:480,height=portrait?498:860;
 const start='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box.join(" ")+'" width="'+width+'" height="'+height+'" role="img" aria-label="'+esc((c?.name||"Character")+" anime "+view)+'">';
 if(!c)return start+'</svg>';
 const colors=palette(c),r=recipe(c),marks=decals(c,assets,r);
 const tint=art=>art.replace(/@([A-Za-z][A-Za-z0-9]*)/g,(_,key)=>{if(!colors[key])throw Error("Unknown material "+key);return colors[key];}).replace(/\bid="([^"]+)"/g,(_,id)=>'id="'+ns+id+'"').replace(/url\(#([^)]*)\)/g,(_,id)=>'url(#'+ns+id+')');
 const g=(name,art,tf="")=>'<g data-layer="'+name+'"'+(tf?' transform="'+tf+'"':'')+'>'+art+'</g>';
 const lookup=new Map(r.selected.map(x=>[x.slot,x]));
 let body="";
 if(!options.transparent)body+='<rect x="0" y="0" width="480" height="860" fill="#f3eef5"/>';
 // Skin ink belongs beneath the wardrobe and fringe. Fabric and body use identical transforms.
 for(const slot of pack.order){
  if(slot==="face-ink"){body+=g(slot,marks.face);continue;}
  if(slot==="jewelry"){body+=g(slot,marks.jewelry);continue;}
  const l=lookup.get(slot);if(!l)continue;
  const isBody=["base","outfit-bottom","outfit-top","shoes"].includes(slot);
  const tf=isBody?r.bodyTransform:slot==="eyes"?"translate(240 158) scale(1 "+n(r.eyeScale)+") translate(-240 -158)":"";
  body+=g(slot,tint(l.art),tf);
  if(slot==="base")body+=g("skin-ink",marks.limb,r.bodyTransform);
 }
 return start+body+'</svg>';
}
function portrait(c,assets=[],namespace="portrait"){return compose(c,assets,{view:"portrait",transparent:true,namespace});}
globalThis.PersonaLayers={pack,recipe,compose,portrait,palette};
})();
