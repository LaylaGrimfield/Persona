// Original vector redraw following approved Base A reference. Opaque matte bodysuit.
// Canonical preview coordinates 600 x 850; independent components, no baked character image.
export const VIEWBOX="180 35 240 790";
export const PALETTES=["#c9d4d0","#586c78","#657e77","#a197b4","#b58f8a","#344953"];
export const SKINS=["#f8dfcf","#eac5aa","#ce9d7c","#a87559","#805443","#52372f"];
export const PARTS=[
["thigh-l","Left thigh","Legs"],["thigh-r","Right thigh","Legs"],["shin-l","Left lower leg","Legs"],["shin-r","Right lower leg","Legs"],["foot-l","Left foot","Legs"],["foot-r","Right foot","Legs"],
["upper-l","Left upper arm","Arms"],["upper-r","Right upper arm","Arms"],["fore-l","Left forearm","Arms"],["fore-r","Right forearm","Arms"],["hand-l","Left hand","Arms"],["hand-r","Right hand","Arms"],
["pelvis","Pelvis","Body"],["abdomen","Abdomen","Body"],["chest","Chest","Body"],["shoulders","Shoulders","Body"],["neck","Neck","Body"],
["ear-l","Left ear","Face"],["ear-r","Right ear","Face"],["head","Head / scalp","Face"],["sclera-l","Left eye white","Face"],["sclera-r","Right eye white","Face"],["iris-l","Left iris","Face"],["iris-r","Right iris","Face"],["pupil-l","Left pupil","Face"],["pupil-r","Right pupil","Face"],["highlight-l","Left eye highlight","Face"],["highlight-r","Right eye highlight","Face"],["lash-l","Left lashes","Face"],["lash-r","Right lashes","Face"],["brow-l","Left eyebrow","Face"],["brow-r","Right eyebrow","Face"],["nose","Nose","Face"],["mouth","Mouth","Face"],["blush","Cheek shading","Face"]];
export const ANCHORS={neck:[300,166],shoulderL:[251,204],shoulderR:[349,204],chestL:[258,256],chestR:[342,256],waistL:[271,342],waistR:[329,342],hipL:[251,400],hipR:[349,400],elbowL:[238,330],elbowR:[362,330],wristL:[220,424],wristR:[380,424],kneeL:[276,608],kneeR:[324,608],ankleL:[274,752],ankleR:[326,752]};
const path=(d,fill="none",stroke="#65736f",w=1.35)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const ellipse=(cx,cy,rx,ry,fill)=>'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
const mirror=s=>'<g transform="translate(600 0) scale(-1 1)">'+s+'</g>';
const pair=(out,id,s)=>{out[id+"-l"]=s;out[id+"-r"]=mirror(s)};
const tone=(color,n)=>"#"+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(color.slice(i,i+2),16)+n)).toString(16).padStart(2,"0")).join("");
const safe=(v,arr)=>arr.includes(v)?v:arr[0];
export function buildArt(morph=0,settings={}){
 if(!Number.isFinite(morph))throw new Error("Invalid morph");const t=Math.max(0,Math.min(100,morph))/100;
 const cloth=safe(settings.cloth,PALETTES),skin=safe(settings.skin,SKINS),line=tone(cloth,-70),skinLine=tone(skin,-72);
 const grad=(id,c)=>'<linearGradient id="'+id+'" x1="0" x2="1" y1="0" y2="0"><stop stop-color="'+tone(c,-31)+'"/><stop offset=".35" stop-color="'+tone(c,13)+'"/><stop offset=".68" stop-color="'+c+'"/><stop offset="1" stop-color="'+tone(c,-22)+'"/></linearGradient>';
 const defs=grad("fabric",cloth)+grad("skin",skin)+'<linearGradient id="iris" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#234b54"/><stop offset="1" stop-color="#8ecbc0"/></linearGradient>';
 const f="url(#fabric)",s="url(#skin)",o={};
 pair(o,"thigh",path("M251 402 C242 426 242 457 250 492 C257 527 262 567 263 606 Q275 616 287 606 C287 568 295 514 298 470 L298 430 Q275 404 251 402Z",f,line)+path("M254 454 Q259 516 270 566","none",tone(cloth,-20),1.1));
 pair(o,"shin",path("M263 600 Q275 596 287 600 C285 625 291 643 289 663 Q287 705 283 752 Q274 760 266 752 C265 722 258 683 258 660 Q258 633 263 600Z",f,line)+path("M267 625 Q261 655 269 687","none",tone(cloth,-24),1.1)+path("M281 645 Q284 672 279 699","none",tone(cloth,25),1.5));
 pair(o,"foot",path("M266 747 Q275 744 283 749 L284 764 Q286 777 283 786 Q279 792 265 792 Q250 790 250 785 Q250 779 259 770 L266 747Z",f,line)+path("M257 783 Q266 779 278 783","none",tone(cloth,-18),.9));
 pair(o,"upper",path("M251 194 C234 190 225 205 224 227 Q225 264 222 287 L214 326 Q223 336 241 334 L251 288 Q258 250 265 222Z",f,line)+path("M232 225 Q230 270 224 302","none",tone(cloth,24),1.4));
 pair(o,"fore",path("M214 323 Q225 319 241 329 Q239 352 232 376 L226 426 Q218 432 211 425 L213 379 Q207 351 214 323Z",f,line)+path("M221 344 Q217 377 219 407","none",tone(cloth,-20),1.1));
 pair(o,"hand",path("M211 422 Q218 419 226 424 L228 440 Q231 451 227 455 Q224 457 221 450 L219 446 L217 465 Q215 471 212 468 L211 457 L208 472 Q205 477 203 471 L204 454 L200 468 Q197 472 195 467 L199 447 Q193 461 190 458 Q188 455 196 438 Q202 428 211 422Z",s,skinLine,1.15)+path("M205 443 Q211 438 216 445 M208 450 L205 462 M214 450 L212 461","none",tone(skin,-46),.85));
 o.pelvis=path("M270 338 Q300 344 330 338 C335 363 348 379 351 404 Q355 430 341 450 Q325 462 302 455 L300 447 L298 455 Q275 462 259 450 Q245 430 249 404 C252 379 265 363 270 338Z",f,line)+path("M252 404 Q265 411 278 434 M348 404 Q335 411 322 434","none",tone(cloth,-22),1.05);
 o.abdomen=path("M258 283 Q300 289 342 283 C338 306 329 321 331 342 Q334 356 341 369 Q300 383 259 369 Q266 356 269 342 C271 321 262 306 258 283Z",f,line)+path("M274 310 Q280 336 274 354 M326 310 Q320 336 326 354","none",tone(cloth,-18),1.05)+path("M300 332 Q302 336 300 339","none",tone(cloth,-28),1);
 const w=42+23*t, y=267+15*t;
 o.chest=path("M255 222 Q300 212 345 222 C348 237 "+(300+w)+" 249 "+(300+w)+" "+y+" Q"+(300+w)+" "+(y+12)+" 342 292 Q300 302 258 292 Q"+(300-w)+" "+(y+12)+" "+(300-w)+" "+y+" C"+(300-w)+" 249 252 237 255 222Z",settings.mask?"#648c98":f,line)+path("M263 239 Q277 "+(246+8*t)+" 296 243 M337 239 Q323 "+(246+8*t)+" 304 243","none",tone(cloth,-16),.9)+(t>.08?path("M"+(303-w)+" "+(y+5)+" Q277 "+(y+15)+" 298 "+(y+6)+" M302 "+(y+6)+" Q323 "+(y+15)+" "+(297+w)+" "+(y+5),"none",tone(cloth,-25),1.2):"");
 o.shoulders=path("M284 174 L284 183 Q268 190 251 195 Q239 201 239 215 L255 229 Q300 233 345 229 L361 215 Q361 201 349 195 Q332 190 316 183 L316 174Z",f,line)+path("M260 205 Q282 201 297 210 M340 205 Q318 201 303 210","none",tone(cloth,-24),1.2);
 o.neck=path("M284 153 Q300 162 316 153 L316 183 Q300 190 284 183Z",s,skinLine)+path("M283 173 Q300 180 317 173 L317 184 Q300 191 283 184Z",f,line);
 pair(o,"ear",path("M258 119 Q246 111 247 126 Q248 141 259 142Z",s,skinLine)+path("M251 121 Q257 123 254 132","none",tone(skin,-55),1));
 o.head=path("M300 64 C269 64 252 81 252 113 C252 137 265 150 280 160 Q290 169 300 173 Q310 169 320 160 C335 150 348 137 348 113 C348 81 331 64 300 64Z",s,skinLine,1.4)+path("M259 99 Q265 79 286 75","none",tone(skin,17),2);
 pair(o,"sclera",path("M263 117 Q274 107 291 118 Q286 133 274 132 Q266 130 263 117Z","#fffaf5","#a88d83",.7));
 pair(o,"iris",ellipse(278,121,7.2,9.3,"url(#iris)"));
 pair(o,"pupil",ellipse(278,120,3.8,6.1,"#203b45"));
 pair(o,"highlight",ellipse(275.5,116.5,2.4,2.8,"#fff")+ellipse(281.5,125,1.1,1.4,"#e4fffa"));
 pair(o,"lash",path("M261 115 Q275 105 291 116 L290 119 Q275 111 263 118Z","#493e41","#493e41",.65)+path("M264 117 L260 112 M267 114 L265 110 M265 129 Q271 133 277 132","none","#66575a",.85));
 pair(o,"brow",path("M263 103 Q275 98 288 104","none",tone(skin,-91),1.5));
 o.nose=path("M300 122 Q298 130 300 133 L303 132","none",tone(skin,-50),.9);
 o.mouth=path("M291 145 Q300 149 309 145","none","#a36e69",1.3)+path("M296 150 Q300 151 304 150","none",tone(skin,-24),.8);
 o.blush='<g opacity=".17">'+ellipse(267,137,8,2.8,"#e18585")+ellipse(333,137,8,2.8,"#e18585")+"</g>";
 return {defs,parts:o};
}
export function renderArt(morph,visible,settings={}){
 const a=buildArt(morph,settings);return "<defs>"+a.defs+"</defs>"+PARTS.filter(p=>visible.has(p[0])).map(([id,label],i)=>'<g data-part="'+id+'" id="part-'+id+'"><title>'+label+'</title>'+a.parts[id]+'</g>').join("");
}
export function exportArt(morph,visible,settings={}){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 850">'+renderArt(morph,visible,settings)+'</svg>'}
