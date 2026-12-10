const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),{randomUUID}=require("node:crypto");
const ctx=vm.createContext({crypto:{randomUUID},console});
for(const f of ["src/model.js","assets/packs/core-anime/manifest.js","src/layer-composer.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ctx);
const M=ctx.PersonaModel,L=ctx.PersonaLayers;
assert.equal(L.pack.layers.length,50);
const validate=svg=>{
 assert.match(svg,/^<svg/);assert.doesNotMatch(svg,/\b(?:NaN|Infinity|undefined)\b|@[a-zA-Z]|<script\b/);
 const stack=[];for(const match of svg.matchAll(/<\/?([a-zA-Z][\w-]*)(?:\s[^<>]*)?\/?>/g)){const tag=match[0];if(tag.startsWith("</"))assert.equal(stack.pop(),match[1]);else if(!tag.endsWith("/>"))stack.push(match[1]);}assert.equal(stack.length,0);
 const ids=[...svg.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);assert.equal(ids.length,new Set(ids).size);
 for(const match of svg.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.includes(match[1]));
};
let count=0;
for(const hairStyle of M.styles)for(const outfit of M.outfits)for(const eyeStyle of M.eyeStyles)for(const build of [0,50,100]){
 const c=M.character({hairStyle,outfit,eyeStyle,build});
 for(const view of ["front","portrait"]){const svg=L.compose(c,[],{view});validate(svg);assert.ok(svg.includes('data-layer="outfit-top"'));count++;}
}
const c=M.character({name:"<script>alert(1)</script>"});
assert.ok(L.compose(c).includes("&lt;script&gt;"));assert.throws(()=>L.compose(c,[],{view:"back"}));
for(const expr of M.expressions)validate(L.compose(M.character({expression:expr})));
const tattoo=M.asset({type:"tattoo",design:"star"});
const wearer=M.character({outfit:"casual",attachments:[{id:"mark",assetId:tattoo.id,slot:"left-forearm",surfaceAngle:0}]});
assert.ok(L.compose(wearer,[tattoo]).includes('data-placement="left-forearm"'));
wearer.outfit="formal";assert.ok(!L.compose(wearer,[tattoo]).includes('data-placement="left-forearm"'));
wearer.outfit="casual";wearer.attachments[0].surfaceAngle=180;assert.ok(!L.compose(wearer,[tattoo]).includes('data-placement="left-forearm"'));
assert.ok(!L.compose(c,[],{transparent:true}).includes('fill="#f3eef5"'));
console.log("PASS: "+count+" layered composition combinations; expressions, decal visibility, SVG integrity and export.");
