import assert from "node:assert/strict";
import { proportions, geometryPlan, loft } from "../src/mesh-studio.mjs";
const keys=["build","shoulders","waist","hips","legLength","armLength","animeIntensity","faceWidth","jawWidth","eyeSize","hairVolume"];
let count=0;
for(const height of [140,165,210])for(const key of keys)for(const value of [0,50,100]){
 const c={height,[key]:value},plan=geometryPlan(c);
 assert.equal(plan.p.h,height/100);
 for(const part of plan.parts){
  const n=part.positions.length/3;
  assert.ok(part.positions.every(Number.isFinite));
  assert.ok(part.indices.every(i=>Number.isInteger(i)&&i>=0&&i<n));
  const edges=new Map();
  for(let i=0;i<part.indices.length;i+=3)for(let k=0;k<3;k++){
   const a=part.indices[i+k],b=part.indices[i+(k+1)%3],edge=[Math.min(a,b),Math.max(a,b)].join(":");
   edges.set(edge,(edges.get(edge)||0)+1);
  }
  assert.ok([...edges.values()].every(x=>x===2),part.name+" closed topology");
 }
 count++;
}
for(const key of keys){assert.notDeepEqual(proportions({[key]:0}),proportions({[key]:100}),key);}
const bodyKeys=["build","shoulders","waist","hips","legLength","armLength","faceWidth","jawWidth","animeIntensity"];
for(const key of bodyKeys){assert.notDeepEqual(geometryPlan({[key]:0}).parts,geometryPlan({[key]:100}).parts,key);}
console.log("PASS: "+count+" parametric mesh configurations, closed surface topology, finite coordinates, indices and parameter responses.");

const detailed=geometryPlan({height:165,hairStyle:"long"});
assert.equal(detailed.parts.filter(p=>p.name.startsWith("finger ")).length,8);
assert.equal(detailed.parts.filter(p=>p.name.startsWith("thumb ")).length,2);
assert.equal(detailed.parts.filter(p=>p.name.startsWith("fringe strand ")).length,7);
assert.ok(detailed.parts.some(p=>p.name==="sculpted head"));
assert.ok(!geometryPlan({hairStyle:"bald"}).parts.some(p=>p.material==="hair"));
for(const part of detailed.parts){
 let volume=0;const xyz=part.positions;
 for(let i=0;i<part.indices.length;i+=3){const a=part.indices[i]*3,b=part.indices[i+1]*3,c=part.indices[i+2]*3;volume+=xyz[a]*(xyz[b+1]*xyz[c+2]-xyz[b+2]*xyz[c+1])+xyz[a+1]*(xyz[b+2]*xyz[c]-xyz[b]*xyz[c+2])+xyz[a+2]*(xyz[b]*xyz[c+1]-xyz[b+1]*xyz[c]);}
 assert.ok(volume>0,part.name+" outward winding");
}
console.log("PASS: sculpted head, separate fingers, tapered hair, bald selection and outward mesh winding.");
