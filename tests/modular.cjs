const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");const ctx=vm.createContext({});for(const path of ["src/model.js","src/parts.js"])vm.runInContext(fs.readFileSync(path,"utf8"),ctx);const M=ctx.PersonaModel,P=ctx.PersonaParts;
const catalog=JSON.parse(fs.readFileSync("packs/catalog.json","utf8"));assert.deepEqual(catalog.packs,["packs/atelier-starter/manifest.json"]);const p=P.validate(JSON.parse(fs.readFileSync(catalog.packs[0],"utf8")));
const walk=(i=0,choices={})=>{if(i===p.dimensions.length){const r=P.resolve(p,choices);assert.equal(r.issues.length,0);assert.equal(r.parts.length,p.slots.length);return 1;}const d=p.dimensions[i];return d.options.reduce((n,o)=>n+walk(i+1,{...choices,[d.id]:o.id}),0);};assert.equal(walk(),648);
assert.equal(P.catalogResolve("human",{...p.defaults,frame:"average"},"front",[p]).pack,null);assert.deepEqual(Array.from(P.breastSizes,o=>o.id),["original","aa","a","b","c","d","e","f","g","h","i","j","k"]);
for(const a of p.parts.filter(a=>a.slot==="upper"))for(const [view,r] of Object.entries(a.views)){assert.ok(!r.breastFit);for(const o of P.chestOptions([p],a,view))assert.equal(P.chestPlan(r,o.id).ready,o.ready);}
const f=JSON.parse(JSON.stringify(p)),r=f.parts.find(a=>a.slot==="upper").views.front;const raster=(name,x,y,width,height)=>({src:"packs/atelier-starter/assets/test/"+name+".png",x,y,width,height});
r.chestLayers={bounds:{x:180,y:330,width:120,height:120},fixed:raster("fixed",r.x,r.y,r.width,r.height),sizes:{original:{...raster("original",180,330,120,120),label:"Original"},k:{...raster("k",180,330,120,120),label:"K"}}};P.validate(f);const res=P.resolve(f,f.defaults),a=P.renderPlan(res,"front","original"),b=P.renderPlan(res,"front","k");assert.ok(b.ready);assert.equal(a.layers.filter((x,i)=>x!==b.layers[i]).length,1);assert.deepEqual(P.renderPlan(res,"front","aa").layers,a.layers);
const bad=JSON.parse(JSON.stringify(f));bad.parts.find(a=>a.slot==="upper").views.front.chestLayers.sizes.k.x=0;assert.throws(()=>P.validate(bad),/chest region/);const warped=JSON.parse(JSON.stringify(p));warped.parts.find(a=>a.slot==="upper").views.front.breastFit={};assert.throws(()=>P.validate(warped),/Geometry modifiers/);
const old=M.normalize({version:1,characters:[{id:"old",age:25,modular:{packId:"core-anime",breastSize:"k",choices:{frame:"average"}}}],assets:[],links:[]});assert.equal(old.characters[0].modular.packId,"core-anime");assert.equal(old.characters[0].modular.choices.frame,"average");assert.equal(old.characters[0].modular.breastSize,"k");new vm.Script(fs.readFileSync("src/app.js","utf8"));console.log("PASS: Atelier-only catalog, 648 independent colour combinations, AA–K, no size deformation, legacy data preserved.");

assert.deepEqual(Array.from(P.palettePixel(0,["#112233","#445566","#778899"])),[17,34,51]);assert.deepEqual(Array.from(P.palettePixel(255,["#112233","#445566","#778899"])),[119,136,153]);assert.ok(P.resolve(p,p.defaults,"front",true).issues.some(i=>i.includes("Neutral fitting base")));assert.ok(P.resolve(p,p.defaults,"side").issues.length);console.log("PASS: palette ramp endpoints and safe pending fitting preview.");

const shoePart=p.parts.filter(a=>a.slot==="footwear");assert.equal(shoePart.length,1);assert.ok(!p.slots.find(s=>s.id==="footwear").requires.includes("shoeColor"));
const brown=P.resolve(p,{...p.defaults,shoeColor:"brown"}),black=P.resolve(p,{...p.defaults,shoeColor:"black"});assert.deepEqual(brown.parts,black.parts);assert.equal(brown.chosen.shoeColor,"brown");assert.equal(black.chosen.shoeColor,"black");
assert.deepEqual(Array.from(P.independentDimensions("human",p.defaults,[p]).find(d=>d.id==="shoeColor").options,o=>o.id),["brown","black"]);
assert.equal(shoePart[0].views.front.materials[0].selector,"shoeColor");
assert.notDeepEqual(Array.from(P.palettePixel(128,p.palettes.shoeColor.brown.leather)),Array.from(P.palettePixel(128,p.palettes.shoeColor.black.leather)));
console.log("PASS: footwear uses one geometry, two independent palettes and unchanged selection options.");

const iris=p.parts.find(a=>a.slot==="iris");assert.ok(iris);assert.equal(p.parts.filter(a=>a.slot==="iris").length,1);assert.equal(p.parts.filter(a=>a.slot==="eyes").length,1);
assert.ok(!p.slots.some(s=>s.requires.includes("eyeColor")));
for(const c of ["blue","green","brown"]){const selected=P.resolve(p,{...p.defaults,eyeColor:c});assert.equal(selected.issues.length,0);assert.equal(selected.chosen.eyeColor,c);assert.deepEqual(selected.parts,P.resolve(p,p.defaults).parts);}
assert.deepEqual(Array.from(P.independentDimensions("human",p.defaults,[p]).find(d=>d.id==="eyeColor").options,o=>o.id),["blue","green","brown"]);
assert.equal(iris.views.front.materials.length,2);
console.log("PASS: fixed eye overlay and separate iris geometry; three independent palettes retained.");

const skirts=p.parts.filter(a=>a.slot==="lower");assert.equal(skirts.length,1);assert.equal(skirts[0].id,"lower-reference-skirt");assert.ok(!p.slots.find(s=>s.id==="lower").requires.includes("bottomColor"));
for(const c of ["ivory","charcoal","sage"]){const selected=P.resolve(p,{...p.defaults,bottomColor:c});assert.equal(selected.issues.length,0);assert.equal(selected.chosen.bottomColor,c);assert.deepEqual(selected.parts,P.resolve(p,p.defaults).parts);}
assert.deepEqual(Array.from(P.independentDimensions("human",p.defaults,[p]).find(d=>d.id==="bottomColor").options,o=>o.id),["ivory","charcoal","sage"]);
assert.equal(skirts[0].views.front.materials[0].selector,"bottomColor");console.log("PASS: skirt uses one geometry and three independent palettes.");

const underlap=p.parts.find(a=>a.id==="leg-underlap-reference");assert.ok(underlap);assert.equal(p.slots[0].id,"leg-underlap");assert.ok(!p.slots[0].required);assert.equal(underlap.views.front.materials[0].selector,"skinTone");for(const tone of ["original","warm-tan","deep"])assert.ok(p.palettes.skinTone[tone]["leg-underlap"]);console.log("PASS: optional leg underlap uses shared geometry and independent skin palettes.");
