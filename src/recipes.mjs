// Versioned character recipe foundation. Currently only chest morph is implemented.
export const EU_CUPS=Object.freeze(["AA","A","B","C","D","E","F","G","H","I","J","K","L"]);
export function cupToMorph(cup){const i=EU_CUPS.indexOf(cup);if(i<0)throw new RangeError("Unsupported cup label");return i*100/(EU_CUPS.length-1)}
export function morphToCup(value){if(!Number.isFinite(value)||value<0||value>100)throw new RangeError("Invalid chest morph");return EU_CUPS[Math.round(value*(EU_CUPS.length-1)/100)]}
export function recipeAt(seed,index){
 if(typeof seed!=="string"||seed.length===0||seed.length>256)throw new RangeError("Seed must contain 1–256 characters");
 if(!Number.isSafeInteger(index)||index<0)throw new RangeError("Invalid recipe index");
 let h=2166136261;const input=JSON.stringify([seed,index,"chestMorph",1]);
 for(let i=0;i<input.length;i++){h=Math.imul(h^input.charCodeAt(i),16777619)>>>0}
 h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h=(h^(h>>>16))>>>0;
 const chestMorph=Math.round(h/4294967295*10000)/100;
 return {schemaVersion:1,mannequinVersion:"front-v0.1",seed,index,parameters:{chestMorph},display:{euCup:morphToCup(chestMorph)}};
}
