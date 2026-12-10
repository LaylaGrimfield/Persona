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
