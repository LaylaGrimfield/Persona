import {EU_CUPS,cupToMorph,morphToCup,recipeAt} from "../src/recipes.mjs";
function verifyRecipes(){const assert=(x,s)=>{if(!x)throw Error(s)};
 for(const c of EU_CUPS)assert(morphToCup(cupToMorph(c))===c,"cup round trip");
 const vals=new Set(),a=recipeAt("persona",0);for(let i=0;i<10000;i++){const r=recipeAt("persona",i);assert(r.index===i&&r.parameters.chestMorph>=0&&r.parameters.chestMorph<=100,"recipe range");assert(r.display.euCup===morphToCup(r.parameters.chestMorph),"cup mismatch");assert(JSON.stringify(r)===JSON.stringify(recipeAt("persona",i)),"determinism");vals.add(r.parameters.chestMorph)}
 assert(vals.size>5000,"variation failure");assert(JSON.stringify(a)===JSON.stringify(recipeAt("persona",0)),"unstable recipe");
 for(const [seed,index] of [["",-1],["x",-1],["x",1.5]]){let failed=false;try{recipeAt(seed,index)}catch{failed=true}assert(failed,"invalid recipe accepted")}
 return {samples:10000,distinctChestValues:vals.size,cupLabels:EU_CUPS.length};
}
console.log("PASS",verifyRecipes());
