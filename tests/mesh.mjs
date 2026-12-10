import assert from "node:assert/strict";
import { proportions, geometryPlan, loft, unifiedShell, shellMaterial, MESH_VERSION } from "../src/mesh-studio.mjs";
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


function inspectShell(shell){
 const n=shell.positions.length/3,edges=new Map(),parent=Array.from({length:n},(_,i)=>i);
 const root=a=>{while(parent[a]!==a){parent[a]=parent[parent[a]];a=parent[a];}return a;};
 const connect=(a,b)=>{parent[root(a)]=root(b);};
 for(let i=0;i<shell.indices.length;i+=3){
  const tri=shell.indices.slice(i,i+3);assert.equal(new Set(tri).size,3);
  for(let j=0;j<3;j++){const a=tri[j],b=tri[(j+1)%3];assert.ok(a>=0&&a<n&&b>=0&&b<n);const key=Math.min(a,b)*n+Math.max(a,b);edges.set(key,(edges.get(key)||0)+1);connect(a,b);}
 }
 assert.ok(shell.positions.every(Number.isFinite));
 assert.ok([...edges.values()].every(x=>x===2),"watertight edge incidence");
 assert.equal(new Set(parent.map((_,i)=>root(i))).size,1,"connected main shell");
 assert.equal(shell.groups.reduce((n,g)=>n+g.count,0),shell.indices.length);
 assert.ok(shell.groups.every(g=>g.count>0));
 let volume=0;const xyz=shell.positions;
 for(let i=0;i<shell.indices.length;i+=3){const a=shell.indices[i]*3,b=shell.indices[i+1]*3,c=shell.indices[i+2]*3;volume+=xyz[a]*(xyz[b+1]*xyz[c+2]-xyz[b+2]*xyz[c+1])+xyz[a+1]*(xyz[b+2]*xyz[c]-xyz[b]*xyz[c+2])+xyz[a+2]*(xyz[b]*xyz[c+1]-xyz[b+1]*xyz[c]);}
 assert.ok(volume>0,"positive signed volume");
}
for(const c of [{},{build:0,shoulders:0,hips:0},{build:100,shoulders:100,hips:100},{legLength:100,armLength:0},{legLength:0,armLength:100}]){
 const shell=unifiedShell(geometryPlan(c),120);inspectShell(shell);
}
const shell=unifiedShell(geometryPlan({}),160);inspectShell(shell);
console.log("PASS: six unified-shell configurations, connected watertight topology, outward winding and material groups; default "+shell.positions.length/3+" vertices.");

assert.equal(MESH_VERSION,"4.3.3");
for(const c of [{},{build:0,shoulders:0,hips:100},{build:100,shoulders:100,hips:0}]){
 const plan=geometryPlan(c),p=plan.p,h=p.h,hem=p.hip-.035*h,neck=h-p.headH-.025*h;
 assert.equal(shellMaterial(plan,0,neck-.01*h,.03*h),0,"shirt stays opaque below collar");
 assert.equal(shellMaterial(plan,0,neck+.01*h,.03*h),2,"neck above collar");
 assert.equal(shellMaterial(plan,0,hem+.01*h,.03*h),0,"shirt above hem");
 assert.equal(shellMaterial(plan,0,hem-.01*h,.03*h),1,"trousers below hem");
 const crown=plan.parts.find(v=>v.name==="scalp crown");assert.ok(crown.positions.every(Number.isFinite));
}
console.log("PASS: fixed version, deterministic collar and waist materials, fitted scalp.");
