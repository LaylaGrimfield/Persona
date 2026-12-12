const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");const ctx=vm.createContext({});vm.runInContext(fs.readFileSync("src/parts.js","utf8"),ctx);const P=ctx.PersonaParts;
const catalog=JSON.parse(fs.readFileSync("packs/catalog.json","utf8"));assert.deepEqual(catalog.packs,["packs/atelier-starter/manifest.json"]);const p=P.validate(JSON.parse(fs.readFileSync(catalog.packs[0],"utf8")));assert.equal(p.rigId,"atelier-rig-01");assert.equal(p.canvas.width,489);assert.equal(p.canvas.height,1521);
const baseline=JSON.parse(fs.readFileSync("artwork/compatibility-baseline.json","utf8"));for(const [key,values] of Object.entries(baseline.published))for(const value of values)assert.ok(p.dimensions.find(d=>d.id===key)?.options.some(o=>o.id===value),"Atelier choice removed: "+key+"="+value);
const missing=[],required=["rear-hair","base","lower","footwear","upper","eyes","mouth","front-hair","iris"],sizes=["original","aa","a","b","c","d","e","f","g","h","i","j","k"];
for(const slot of required)if(!p.slots.some(s=>s.id===slot&&s.required))missing.push({kind:"foundation-slot",slot});
let expected=required.length,registered=expected-missing.length;
// Colour choices are palettes, never geometry dependencies. Retain the old rasters as migration debt.
const colourKeys=["skinTone","hairColor","eyeColor","topColor","bottomColor","shoeColor"];
for(const key of colourKeys){expected++;const slots=p.slots.filter(s=>s.requires.includes(key)).map(s=>s.id);if(slots.length)missing.push({kind:"palette-decoupling",selector:key,slots});else registered++;}
expected++;if(p.materialModel!=="palette-mask-v1"||!p.palettes||!Object.keys(p.palettes).length)missing.push({kind:"palette-material-model"});else registered++;
const standard=JSON.parse(fs.readFileSync("artwork/templates/atelier/v1/standard.json","utf8"));
for(const view of standard.views){expected++;if(p.views.includes(view)&&!P.resolve(p,p.defaults,view).issues.length)registered++;else missing.push({kind:"authored-view",view});}
expected++;if(!p.slots.some(s=>s.id==="hair"))registered++;else missing.push({kind:"independent-hair-split"});
const geometries=new Map();
for(const a of p.parts.filter(a=>["upper","base"].includes(a.slot))){
 const when=Object.fromEntries(Object.entries(a.when).filter(([k])=>!colourKeys.includes(k)).sort(([a],[b])=>a.localeCompare(b)));
 const key=JSON.stringify([a.slot,when]);if(!geometries.has(key))geometries.set(key,{slot:a.slot,when,entries:[]});geometries.get(key).entries.push(a);
}
for(const {slot,when,entries} of geometries.values())for(const view of standard.views)for(const size of sizes){
 expected++;const a=entries.length===1?entries[0]:null,r=a?.views[view];
 const compliant=a&&!Object.keys(a.when).some(k=>colourKeys.includes(k))&&r?.materials&&(slot!=="base"||r.fittingBase===true)&&r.chestLayers?.fixed?.materials&&r.chestLayers?.sizes?.[size]?.materials&&r.chestLayers.sizes[size].fitStatus!=="provisional-front-visual";
 if(compliant)registered++;else missing.push({kind:slot==="base"?"base-chest-insert":"chest-insert",view,when,size});
}
const audit=P.audit(p);for(const gap of audit.missing)missing.push({kind:"slot-registration",...gap});expected+=audit.expected;registered+=audit.available;
const result={schemaVersion:2,scope:"atelier-foundation",rig:p.rigId,expected,registered,missing};const output=JSON.stringify(result,null,2)+"\n";
if(process.argv.includes("--write"))fs.writeFileSync("artwork/compatibility-report.json",output);else assert.equal(fs.readFileSync("artwork/compatibility-report.json","utf8"),output,"Atelier report stale; run --write");console.log(JSON.stringify({expected,registered,missing:missing.length}));if(process.argv.includes("--complete"))assert.equal(missing.length,0,"Atelier foundation incomplete");
