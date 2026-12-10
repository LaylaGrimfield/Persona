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
for(const view of V.views){const svg=V.sheet(c,[],{view,transparent:true});validate(svg);assert.match(svg,/viewBox="0 0 320 740"/);assert.ok(!svg.includes('fill="#151d24"'));}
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

// Extended design values are retained, standard mode stays backward-compatible.
for(const cup of M.extendedCups)assert.equal(M.bustToCup(M.cupToBust(cup)),cup);
for(const value of [251,500,1000,10000]){
 const size=M.character({age:25,proportionMode:"stylized",bust:value});
 assert.equal(size.bust,value);
 assert.equal(M.normalize({version:1,characters:[size],assets:[],active:size.id}).characters[0].bust,value);
 assert.equal(M.bustToCup(value),"Custom");
 for(const view of V.views)validate(V.sheet(size,[],{view}));
 renderer.set(size,[]);assert.equal(renderer.setMannequin(true),false);
 assert.ok(!V.sheet(size,[],{study:true}).includes("Form study"));
}
assert.equal(M.character({age:17,proportionMode:"stylized",bust:1000}).bust,100);
assert.equal(M.character({bust:1000}).bust,100);
let lastExtended=-1,extendedChecks=0;
for(const band of M.bands)for(const support of [0,25,50,75,100]){
 lastExtended=-1;
 for(const bust of [0,50,100,150,250,251,500,1000,2500,10000]){
  const size=M.character({band,support,bust,proportionMode:"stylized"}),fit=V.dimensions(size).fit;
  assert.ok(fit.projection>=lastExtended);lastExtended=fit.projection;
  assert.ok(fit.apexY<fit.lowerY&&fit.lowerY<fit.returnY);
  for(const view of V.views)validate(V.sheet(size,[],{view}));extendedChecks++;
 }
}
console.log("PASS: "+extendedChecks+" extended sizing combinations and custom value persistence.");
