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
const renderer=new sandbox.PersonaRenderer(canvas);
for(const height of [60,170,300])for(const outfit of M.outfits)for(const yaw of [0,Math.PI/2,Math.PI]){
 renderer.set(M.character({...c,height,outfit}),s.assets);renderer.camera(yaw);
 assert.ok(renderer.items.length>0);
 assert.ok(renderer.items.every(i=>Number.isFinite(i.z)));
}
assert.ok(paths>0);assert.match(renderer.export(),/^data:image\/png/);
console.log("PASS: schema, asset links, bounds, duplicate IDs, renderer geometry across outfits and cameras, export API.");
