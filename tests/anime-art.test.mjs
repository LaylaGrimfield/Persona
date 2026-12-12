import assert from "node:assert/strict";
import {PARTS,buildArt,renderArt,exportArt,PALETTES,SKINS} from "../src/anime-art.mjs";
const ids=PARTS.map(p=>p[0]),all=new Set(ids);assert.equal(ids.length,35);assert.equal(all.size,ids.length);
const a=buildArt(0);
for(let i=0;i<=1000;i++){const b=buildArt(i/10);for(const id of ids){assert.ok(b.parts[id]);assert.ok(!/NaN|Infinity/.test(b.parts[id]));if(id!=="chest")assert.equal(b.parts[id],a.parts[id]);}assert.equal((renderArt(i/10,all).match(/data-part=/g)||[]).length,35);}
assert.notEqual(buildArt(100).parts.chest,a.parts.chest);assert.notEqual(buildArt(0,{mask:true}).parts.chest,a.parts.chest);
for(const id of ids){const s=exportArt(0,new Set([id]));assert.equal((s.match(/data-part=/g)||[]).length,1);assert.ok(s.includes('data-part="'+id+'"'));assert.ok(!renderArt(0,new Set(ids.filter(q=>q!==id))).includes('data-part="'+id+'"'));}
assert.equal((renderArt(0,new Set()).match(/data-part=/g)||[]).length,0);
for(const cloth of PALETTES)for(const skin of SKINS)assert.ok(buildArt(0,{cloth,skin}).defs.includes("#"));
console.log("PASS: 35 independent anime vector layers; 1001 chest morphs; isolation, exports, masks and palettes.");
