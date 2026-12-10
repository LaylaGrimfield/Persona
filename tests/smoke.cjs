const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { randomUUID } = require("node:crypto");
let paths = 0;
const ctx = new Proxy({createLinearGradient:()=>({addColorStop(){}}),beginPath(){paths++;}}, {get(t,k){return t[k]??(()=>{});}});
const canvas={clientWidth:550,clientHeight:700,getContext:()=>ctx,addEventListener(){},toDataURL:()=>"data:image/png;base64,test"};
const sandbox=vm.createContext({crypto:{randomUUID},devicePixelRatio:1,ResizeObserver:class{observe(){}},requestAnimationFrame:fn=>fn(),console});
for(const f of ["model","renderer","app"])new vm.Script(fs.readFileSync("src/"+f+".js","utf8"),{filename:f+".js"});
for(const f of ["model","renderer"])vm.runInContext(fs.readFileSync("src/"+f+".js","utf8"),sandbox);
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
const renderer=new sandbox.PersonaRenderer(canvas);
for(const frame of M.frames)for(const height of [60,170,300])for(const outfit of M.outfits)for(const yaw of [0,Math.PI/2,Math.PI]){
 renderer.set(M.character({...c,height,outfit,frame}),s.assets);renderer.camera(yaw);
 assert.ok(renderer.items.length>0);
 assert.ok(renderer.items.every(i=>Number.isFinite(i.z)));
}
for(const bust of [0,27,50,100])for(const mode of [false,true])for(const yaw of [0,Math.PI/2,Math.PI]){
 renderer.set(M.character({...c,bust}),s.assets);assert.equal(renderer.setMannequin(mode),mode);renderer.camera(yaw);assert.ok(renderer.items.length&&renderer.items.every(i=>Number.isFinite(i.z)));
}
renderer.set(M.character({age:17}),s.assets);assert.equal(renderer.setMannequin(true),false);
const legacy=M.character({id:"old"});
for(const key of ["legLength","armLength","muscleTone"])assert.equal(legacy[key],50);
for(const frame of M.frames)for(const mode of [false,true])for(const value of [0,50,100])for(const yaw of [0,Math.PI/2,Math.PI]){
 renderer.set(M.character({...c,frame,legLength:value,armLength:100-value,muscleTone:value}),s.assets);
 renderer.setMannequin(mode);renderer.camera(yaw);assert.ok(renderer.items.length&&renderer.items.every(i=>Number.isFinite(i.z)));
}
assert.ok(paths>0);assert.match(renderer.export(),/^data:image\/png/);
console.log("PASS: schema, asset links, bounds, duplicate IDs, renderer geometry across outfits and cameras, export API.");
