import {model,chestKeys} from "../src/mannequin.mjs";
function verify(){
 const fail=(v,s)=>{if(!v)throw Error(s)};
 const base=model(50); let prev=-1;
 for(let i=0;i<=1000;i++){
 const m=model(i/10);
 fail(JSON.stringify(m.anchors)===JSON.stringify(base.anchors),"anchor drift");
 for(const k of ["arms","legs","head","upper","upperRight","lower"])fail(JSON.stringify(m[k])===JSON.stringify(base[k]),k+" drift");
 fail(m.w>=prev,"nonmonotonic width"); prev=m.w;
 fail(m.w<=80&&m.w>=51,"width bounds");
 fail(m.garment===m.torso,"garment mismatch");
 fail(!/NaN|Infinity/.test(m.torso),"invalid path");
 }
 for(const k of chestKeys){const m=model(k.t);fail(m.w===k.width&&m.bulge===k.bulge&&m.drop===k.drop,"keyframe mismatch")}
 fail(model(-1).t===0&&model(101).t===100,"clamp");
 let rejected=false;try{model(NaN)}catch{rejected=true}fail(rejected,"NaN accepted");
 return "PASS: 1001 samples; fixed anchors and regions; monotonic width; garment contour parity; 5 keyframes; bounds and invalid input.";
}
console.log(verify());

if (JSON.stringify(model()) !== JSON.stringify(model(0))) throw new Error("Default mannequin must equal AA / zero morph");
console.log("PASS: default mannequin is AA / zero morph");
