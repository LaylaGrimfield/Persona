const assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm"),{randomUUID}=require("node:crypto");
const sandbox=vm.createContext({crypto:{randomUUID},requestAnimationFrame:fn=>fn(),console});
for(const f of ["model","vector-renderer","app"])new vm.Script(fs.readFileSync("src/"+f+".js","utf8"),{filename:f+".js"});
for(const f of ["model","vector-renderer"])vm.runInContext(fs.readFileSync("src/"+f+".js","utf8"),sandbox);
const M=sandbox.PersonaModel,s=M.initial(),c=s.characters[0],asset=s.assets[0];
c.attachments.push({id:"test",assetId:asset.id,slot:"left-forearm",scale:1,rotation:0,opacity:1});
assert.equal(M.normalize(JSON.parse(JSON.stringify(s))).characters[0].attachments[0].assetId,asset.id);
assert.equal(M.character({height:900,skin:"invalid"}).height,300);
assert.equal(M.character({skin:"invalid"}).skin,"#bd886e");
assert.equal(M.normalize({...s,assets:[]}).characters[0].attachments.length,0);
assert.throws(()=>M.normalize({version:2,characters:[],assets:[]}));
assert.throws(()=>M.normalize({...s,characters:[c,c]}));
assert.equal(M.character().gender,"Female");
assert.equal(M.character().frame,"feminine");
assert.equal(M.character({id:"legacy",gender:""}).frame,"neutral");
assert.equal(M.character({frame:"masculine",waist:500}).waist,100);
for(const cup of M.cups)assert.equal(M.bustToCup(M.cupToBust(cup)),cup);
for(const preset of ["Random",...Object.keys(M.presets)]){const g=M.generate(preset);assert.ok(g.age>=18);assert.equal(g.frame,"feminine");assert.ok(M.bands.includes(g.band));}

const V=sandbox.PersonaVector;
function validate(svg){
 assert.match(svg,/^<svg/);assert.doesNotMatch(svg,/\b(?:NaN|Infinity|undefined)\b/);
 const stack=[];for(const match of svg.matchAll(/<\/?([a-zA-Z][\w-]*)(?:\s[^<>]*)?\/?>/g)){const tag=match[0];if(tag.startsWith("</"))assert.equal(stack.pop(),match[1]);else if(!tag.endsWith("/>"))stack.push(match[1]);}assert.equal(stack.length,0);
 const ids=[...svg.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);assert.equal(ids.length,new Set(ids).size);
}
let cases=0;
for(const frame of M.frames)for(const outfit of M.outfits)for(const value of [0,50,100])for(const study of [false,true]){
 const svg=V.sheet(M.character({...c,frame,outfit,bust:value,legLength:value,armLength:100-value,muscleTone:value}),s.assets,{study,guides:true});
 validate(svg);for(const view of V.views)assert.ok(svg.includes('id="view-'+view+'"'));cases++;
}
for(const view of V.views){const svg=V.sheet(c,[],{view,transparent:true});validate(svg);assert.match(svg,/viewBox="0 0 320 740"/);assert.ok(!svg.includes('fill="#f3eef5"'));}
const evil=V.sheet(M.character({name:"<script>alert(1)</script>"}),[]);assert.ok(!evil.includes("<script>"));assert.ok(evil.includes("&lt;script&gt;"));
const host={innerHTML:"",querySelector:()=>({style:{}})},renderer=new sandbox.PersonaRenderer(host);
renderer.set(c,s.assets);assert.equal(renderer.setMannequin(true),true);renderer.set(M.character({age:17}),[]);assert.equal(renderer.setMannequin(true),false);assert.ok(!renderer.exportSVG().includes("Form study"));
assert.notEqual(V.sheet(M.character({...c,bust:0}),[]),V.sheet(M.character({...c,bust:100}),[]));
const legacy=M.character({id:"old"});for(const key of ["legLength","armLength","muscleTone"])assert.equal(legacy[key],50);
let fitCases=0;
for(const band of M.bands){let last=-1;for(const cup of M.cups){
 const size=M.character({...c,band,bust:M.cupToBust(cup)}),fit=V.dimensions(size).fit;
 assert.ok(fit.projection>=last);last=fit.projection;assert.ok(fit.apexY<fit.lowerY&&fit.lowerY<=270&&fit.lowerY<fit.returnY);
 for(const view of V.views){validate(V.sheet(size,[],{view}));fitCases++;}
}}
const loose=V.dimensions(M.character({...c,bust:85,support:0})).fit,firm=V.dimensions(M.character({...c,bust:85,support:100})).fit;
assert.ok(loose.apexY>firm.apexY);assert.ok(V.dimensions(M.character({...c,bust:60,band:"100"})).fit.projection>V.dimensions(M.character({...c,bust:60,band:"65"})).fit.projection);
assert.equal(M.character({id:"legacy"}).support,50);
assert.ok(Math.abs(M.bustMeasurements(M.character({band:"75",bust:M.cupToBust("C")})).bust-92)<.2);
for(const band of M.bands)for(const cup of M.cups){
 let previous=Infinity;
 for(const support of [0,25,50,75,100]){
  const size=M.character({...c,band,bust:M.cupToBust(cup),support}),f=V.dimensions(size).fit;
  assert.ok(f.apexY<f.lowerY&&f.lowerY<f.returnY&&f.apexY<=previous);previous=f.apexY;
  for(const view of ["front","left","right"])validate(V.sheet(size,[],{view}));
 }
}
console.log("PASS: "+fitCases+" individual size/view combinations, band and support response.");
console.log("PASS: schema, cup sizes, generation, "+cases+" vector sheets, view selection, transparency, escaped labels, adult-only study.");

let sharedCases=0;
function baseLayer(svg,view){return svg.match(new RegExp('<g id="'+view+'-body">([\\s\\S]*?)</g>'))?.[1];}
for(const band of M.bands)for(const cup of M.cups)for(const support of [0,50,100]){
 const size=M.character({...c,band,bust:M.cupToBust(cup),support,age:25});
 for(const view of V.views){const dressed=V.sheet(size,[],{view}),study=V.sheet(size,[],{view,study:true});validate(dressed);validate(study);assert.ok(baseLayer(dressed,view));assert.equal(baseLayer(dressed,view),baseLayer(study,view));assert.ok(study.includes('<g id="'+view+'-clothing"></g>'));sharedCases++;}
}
console.log("PASS: "+sharedCases+" shared-body comparisons across clothing modes.");

const tattoo=M.asset({name:"Test tattoo",type:"tattoo",design:"star"});
const wearer=M.character({attachments:[{id:"surface-test",assetId:tattoo.id,slot:"left-forearm",surfaceAngle:45,verticalOffset:0,rotation:25,scale:1,opacity:1}]});
const hasTattoo=(character,view,study=false)=>V.sheet(character,[tattoo],{view,study}).includes('data-surface-tattoo="true"');
assert.ok(hasTattoo(wearer,"front"));assert.ok(hasTattoo(wearer,"left"));assert.ok(!hasTattoo(wearer,"right"));assert.ok(!hasTattoo(wearer,"back"));
const projected=V.tattooProjection(wearer,wearer.attachments[0],"front");assert.ok(Math.abs(projected.facing-Math.SQRT1_2)<.00001);
assert.ok(V.sheet(wearer,[tattoo],{view:"left"}).includes('scale(-0.71 1) rotate(25)'));
for(const [angle,visible] of [[0,"front"],[90,"left"],[180,"back"],[-180,"back"]]){
 wearer.attachments[0].surfaceAngle=angle;
 for(const view of V.views)assert.equal(hasTattoo(wearer,view),view===visible);
}
wearer.attachments[0].slot="right-forearm";wearer.attachments[0].surfaceAngle=90;assert.ok(hasTattoo(wearer,"right"));assert.ok(!hasTattoo(wearer,"left"));
wearer.outfit="formal";assert.ok(!hasTattoo(wearer,"right"));assert.ok(hasTattoo(wearer,"right",true));
const saved=M.normalize({version:1,characters:[wearer],assets:[tattoo],active:wearer.id});assert.equal(saved.characters[0].attachments[0].surfaceAngle,90);
assert.equal(M.character({bust:500}).bust,100);assert.equal(M.character({bust:500}).previousCustomBust,500);
console.log("PASS: body-relative tattoo orientation, handedness, foreshortening, sleeve occlusion and rollback data preservation.");

let lightingCases=0;
for(const view of V.views)for(const outfit of M.outfits)for(const style of M.styles)for(const study of [false,true]){
 const size=M.character({outfit,hairStyle:style}),svg=V.sheet(size,[],{view,study});
 validate(svg);
 const ids=new Set([...svg.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]));
 for(const match of svg.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.has(match[1]));
 assert.ok(svg.includes('id="'+view+'-skin-inset"'));
 assert.ok(svg.includes('id="'+view+'-neck-shadow-clip"'));
 assert.equal(svg.includes('id="'+view+'-garment-shadow-clip"'),!study);
 assert.ok(svg.includes('id="'+view+'-floor-shadow"'));
 assert.ok(!V.sheet(size,[],{view,study,transparent:true}).includes('id="'+view+'-floor-shadow"'));
 lightingCases++;
}
console.log("PASS: "+lightingCases+" lighting configurations, SVG filter and clipping references, transparency.");

let animeCases=0;
for(const view of V.views)for(const hairStyle of M.styles)for(const eyeSize of [0,50,100]){
 const size=M.character({hairStyle,eyeSize}),svg=V.sheet(size,[],{view});
 validate(svg);
 assert.ok(svg.includes('id="'+view+'-iris"'));
 assert.ok(svg.includes('id="'+view+'-skin-inset"'));
 const ids=new Set([...svg.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]));
 for(const match of svg.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.has(match[1]));
 if(view==="front"){assert.ok(svg.includes('id="front-eye-left"'));assert.ok(svg.includes('id="front-eye-right"'));}
 if(view==="left"||view==="right")assert.ok(svg.includes('id="'+view+'-eye-profile"'));
 animeCases++;
}
console.log("PASS: "+animeCases+" anime-style eye, hair and view combinations.");

let customizationCases=0;
for(const preset of Object.values(M.animePresets))for(const expression of M.expressions)for(const view of V.views){
 const size=M.character({...preset,expression,hairStyle:"hime"});
 const svg=V.sheet(size,[],{view});validate(svg);
 const ids=new Set([...svg.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]));for(const match of svg.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.has(match[1]));
 customizationCases++;
}
const classic=M.character(),custom=M.character({...classic,animeIntensity:100,eyeStyle:"sharp",eyeTilt:100,irisSize:100,lashIntensity:100,shine:100,hairVolume:100,chinSharpness:100,expression:"smile"});
assert.notEqual(V.sheet(classic,[],{view:"front"}),V.sheet(custom,[],{view:"front"}));
assert.equal(M.character({eyeStyle:"invalid",animeIntensity:999}).animeIntensity,100);
assert.equal(M.character({expression:"invalid"}).expression,"neutral");
assert.equal(M.normalize({version:1,characters:[custom],assets:[],active:custom.id}).characters[0].eyeStyle,"sharp");
console.log("PASS: "+customizationCases+" anime preset, expression and view combinations.");

const atlas=M.initial(),person2=M.character({name:"Second"}),person3=M.character({name:"Third"});
atlas.characters.push(person2,person3);
const link=M.addRelationship(atlas,{from:atlas.characters[0].id,to:person2.id,type:"friend",label:"Trusted friend",reverseLabel:"Old friend",trust:85,events:[{title:"First meeting",date:"Chapter 1"}]});
M.addRelationship(atlas,{from:person2.id,to:person3.id,type:"rival",trust:-80});
assert.equal(M.linked(atlas,person2.id).length,2);
assert.throws(()=>M.addRelationship(atlas,{from:person2.id,to:person2.id}));
assert.throws(()=>M.addRelationship(atlas,{from:person2.id,to:"missing"}));
const recovered=M.normalize(JSON.parse(JSON.stringify(atlas)));
assert.equal(recovered.links.length,2);assert.equal(recovered.links[0].events[0].title,"First meeting");assert.equal(recovered.links[0].reverseLabel,"Old friend");
assert.equal(M.normalize({...atlas,links:[...atlas.links,link,{from:"missing",to:person2.id}]}).links.length,2);
M.removeCharacter(recovered,person2.id);assert.equal(recovered.links.length,0);assert.equal(recovered.characters.length,2);
assert.equal(M.normalize({version:1,characters:[c],assets:[]}).links.length,0);
validate(V.portrait(c,[]));assert.match(V.portrait(c,[]),/width="150" height="155"/);
console.log("PASS: relationship creation, directed roles, timeline persistence, orphan cleanup, legacy migration and portrait rendering.");

const p1=V.portrait(c,[],"library-0"),p2=V.portrait(c,[],"library-1");validate(p1);validate(p2);const portraitIds=x=>[...x.matchAll(/\sid="([^"]+)"/g)].map(y=>y[1]);assert.ok(portraitIds(p1).every(x=>!portraitIds(p2).includes(x)));for(const match of p1.matchAll(/url\(#([^)]*)\)/g))assert.ok(portraitIds(p1).includes(match[1]));console.log("PASS: unique library portrait SVG IDs and references.");

let rebuiltCases=0;
for(const view of V.views)for(const hairStyle of M.styles)for(const outfit of M.outfits)for(const frame of M.frames){
 const design=M.character({hairStyle,outfit,frame,animeIntensity:95,expression:"smile"});
 const svg=V.sheet(design,[],{view});validate(svg);
 const ids=new Set([...svg.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]));for(const match of svg.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.has(match[1]));
 assert.ok(svg.includes('data-part="torso-base"'));
 rebuiltCases++;
}
const design=M.character({name:"Design test",hairStyle:"hime"});
assert.notEqual(V.sheet(design,[],{view:"front"}),V.sheet(M.character({...design,hairStyle:"messy"}),[],{view:"front"}));
assert.notEqual(V.sheet(design,[],{view:"front"}),V.sheet(M.character({...design,outfit:"formal"}),[],{view:"front"}));
assert.ok(V.sheet(design,[],{view:"front"}).includes('fill="#f3eef5"'));
console.log("PASS: "+rebuiltCases+" rebuilt illustration combinations and paper stage.");

function torsoShape(svg){return svg.match(/<path d="([^"]*)"[^>]*data-part="torso-base"/)?.[1];}
for(const view of ["front","left","right"]){
 const small=M.character({bust:0,band:"75",hairStyle:"short"}),large=M.character({...small,bust:100});
 assert.notEqual(torsoShape(V.sheet(small,[],{view})),torsoShape(V.sheet(large,[],{view})));
}
for(const view of V.views)for(const hairStyle of ["long","wavy","side-part","hime"]){
 const c=M.character({hairStyle}),svg=V.sheet(c,[],{view});validate(svg);
 const ids=new Set([...svg.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]));for(const match of svg.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.has(match[1]));
}
assert.notEqual(V.sheet(M.character({hairStyle:"long"}),[],{view:"front"}),V.sheet(M.character({hairStyle:"wavy"}),[],{view:"front"}));
console.log("PASS: fitted silhouette response and refined anime detail references.");

const modelLinked=M.character({avatar3d:{id:"local-model",name:"Avatar.vrm",expressions:{happy:2,unknown:.4},colors:{"0":"#aaccee","__proto__":"bad","100":"#ffffff","1":"bad"}}});assert.equal(modelLinked.avatar3d.id,"local-model");assert.equal(modelLinked.avatar3d.expressions.happy,1);assert.equal(modelLinked.avatar3d.expressions.unknown,undefined);assert.equal(modelLinked.avatar3d.colors["0"],"#aaccee");assert.equal(modelLinked.avatar3d.colors["1"],undefined);assert.equal(M.character({avatar3d:{id:"../bad"}}).avatar3d,undefined);console.log("PASS: avatar reference migration and settings validation.");
