const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
function compatibility(packs){
 const fail=msg=>{throw Error(msg);};
 const rig="persona-rig-01",canonical=packs.filter(p=>p.rigId===rig),species=p=>p.species||"human";
 if(!canonical.length)fail("Canonical rig is missing.");
 const seen=new Set();
 for(const p of packs){
  if(p.id==="atelier-starter"&&p.legacyRegistration===true){if(p.rigId===rig)fail("Legacy declaration conflicts with canonical registration");continue;}
  if(p.rigId!==rig||p.canvas.width!==768||p.canvas.height!==1536)fail("Unregistered artwork family: "+p.id);
  if(seen.has(species(p)))fail("Multiple canonical manifests for species "+species(p));seen.add(species(p));
 }
 function complete(p,view,forced={}){
  if(!p.views.includes(view)||Object.entries(forced).some(([k,v])=>!p.dimensions.find(d=>d.id===k)?.options.some(o=>o.id===v)))return false;
  const groups=p.slots.filter(s=>s.required).map(s=>p.parts.filter(a=>a.slot===s.id&&a.views[view])).sort((a,b)=>a.length-b.length);
  let budget=100000;
  function walk(i,choice){if(--budget<0)fail("Compatibility join exceeds budget");if(i===groups.length)return true;for(const a of groups[i])if(Object.entries(a.when).every(([k,v])=>!(k in choice)||choice[k]===v)&&walk(i+1,{...choice,...a.when}))return true;return false;}
  return walk(0,forced);
 }
 const values=new Map(),types=new Set(),views=new Set();
 for(const p of packs)for(const view of p.views){if(!complete(p,view))continue;types.add(species(p));views.add(view);for(const d of p.dimensions)for(const o of d.options)if(complete(p,view,{[d.id]:o.id})){if(!values.has(d.id))values.set(d.id,new Set());values.get(d.id).add(o.id);}}
 const published=Object.fromEntries([...values].sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,[...v].sort()]));
 const slots=new Map();
 for(const p of canonical)for(const s of p.slots){
  if(!slots.has(s.id))slots.set(s.id,{required:s.required,requires:new Set(s.requires)});
  else{const x=slots.get(s.id);x.required||=s.required;for(const k of s.requires)x.requires.add(k);}
 }
 for(const id of ["rear-hair","base","lower","footwear","upper","eyes","mouth","front-hair"])if(!slots.has(id))fail("Canonical slot missing: "+id);
 const missing=[];let total=0;
 for(const type of [...types].sort())for(const view of [...views].sort())for(const [slot,s] of [...slots].sort(([a],[b])=>a.localeCompare(b))){
  const keys=[...new Set(["frame",...s.requires])].sort();
  if(keys.some(k=>!published[k]?.length)){if(s.required)fail("No published selector for "+slot);continue;}
  const p=canonical.find(p=>species(p)===type);
  function visit(i,when){
   if(i<keys.length){const k=keys[i];for(const v of published[k])visit(i+1,{...when,[k]:v});return;}
   if(!s.required&&Object.values(when).includes("none"))return;
   if(++total>500000)fail("Compatibility audit exceeds budget");
   const fit=p?.slots.find(x=>x.id===slot);
   if(!fit||fit.requires.length!==keys.length||keys.some(k=>!fit.requires.includes(k))||!p.parts.some(a=>a.slot===slot&&a.views[view]&&keys.every(k=>a.when[k]===when[k])))missing.push({species:type,view,slot,when});
  }visit(0,{});
 }
 return {schemaVersion:1,rig,published,species:[...types].sort(),views:[...views].sort(),expected:total,registered:total-missing.length,missing};
}
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync("src/parts.js","utf8"),ctx);const P=ctx.PersonaParts;const catalog=JSON.parse(fs.readFileSync("packs/catalog.json","utf8"));const packs=catalog.packs.map(path=>P.validate(JSON.parse(fs.readFileSync(path,"utf8"))));const current=compatibility(packs),baseline=JSON.parse(fs.readFileSync("artwork/compatibility-baseline.json","utf8"));
for(const [key,values] of Object.entries(baseline.published))for(const value of values)assert.ok(current.published[key]?.includes(value),"Published choice removed: "+key+"="+value);
for(const type of baseline.species)assert.ok(current.species.includes(type),"Published species removed: "+type);for(const view of baseline.views)assert.ok(current.views.includes(view),"Published view removed: "+view);
const before=new Set(baseline.missing.map(x=>JSON.stringify(x)));const added=current.missing.filter(x=>!before.has(JSON.stringify(x)));assert.equal(added.length,0,"Universal compatibility regression: "+JSON.stringify(added.slice(0,10)));
const output=JSON.stringify(current,null,2)+"\n";if(process.argv.includes("--write"))fs.writeFileSync("artwork/compatibility-report.json",output);else assert.equal(fs.readFileSync("artwork/compatibility-report.json","utf8"),output,"Compatibility report stale; run node scripts/compatibility.cjs --write.");
console.log(JSON.stringify({expected:current.expected,registered:current.registered,missing:current.missing.length,added:added.length}));
if(process.argv.includes("--complete"))assert.equal(current.missing.length,0,"Universal migration still incomplete");
