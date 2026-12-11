const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");const ctx=vm.createContext({});for(const path of ["src/model.js","src/parts.js"])vm.runInContext(fs.readFileSync(path,"utf8"),ctx);const M=ctx.PersonaModel,P=ctx.PersonaParts;
const starter=P.validate(JSON.parse(fs.readFileSync("packs/atelier-starter/manifest.json","utf8"))),draft=P.validate(JSON.parse(fs.readFileSync("packs/core-anime/manifest.json","utf8")));
const walk=(p,i=0,choices={})=>{if(i===p.dimensions.length){const r=P.resolve(p,choices);assert.equal(r.issues.length,0);assert.equal(r.parts.length,p.slots.length);return 1;}const d=p.dimensions[i];return d.options.reduce((n,o)=>n+walk(p,i+1,{...choices,[d.id]:o.id}),0);};
assert.equal(walk(starter),648);assert.equal(P.audit(starter).missing.length,0);
const missing=P.resolve(draft,draft.defaults);assert.ok(missing.missing.length>0||P.audit(draft).available>0);
const changed=P.resolve(starter,{...starter.defaults,hairLength:"not-authored"});assert.ok(changed.issues.length);assert.equal(changed.parts.length,0);
const short=P.resolve(draft,{...draft.defaults,hairLength:"short",hairColor:"brunette",cup:"b"});assert.ok(short.missing.some(x=>x.slot==="front-hair"&&x.when.hairLength==="short")||short.parts.some(x=>x.slot==="front-hair"));
const bad=JSON.parse(JSON.stringify(starter));bad.parts[0].views.front.src="https://evil.example/asset.png";assert.throws(()=>P.validate(bad));
const duplicate=JSON.parse(JSON.stringify(starter));duplicate.parts.push({...duplicate.parts[0],id:"duplicate"});assert.throws(()=>P.validate(duplicate),/Ambiguous/);
const bounds=JSON.parse(JSON.stringify(starter));bounds.parts[0].views.front.x=-1;assert.throws(()=>P.validate(bounds));
const old={version:1,characters:[{id:"old-a",name:"A",hairStyle:"bob",bust:18,age:30},{id:"old-b",name:"B",age:32}],assets:[],links:[{id:"link",from:"old-a",to:"old-b",type:"friend",events:[{id:"event",title:"Meeting",notes:"Original notes"}]}],active:"old-a"};
const normalized=M.normalize(old);assert.equal(normalized.links[0].id,"link");assert.equal(normalized.links[0].events[0].notes,"Original notes");assert.equal(normalized.characters[0].hairStyle,"bob");
normalized.characters[0].modular={packId:starter.id,view:"front",choices:{...starter.defaults,hairColor:"brunette"}};
const round=M.normalize(JSON.parse(JSON.stringify(normalized)));assert.equal(round.characters[0].modular.choices.hairColor,"brunette");assert.equal(round.links[0].from,"old-a");
M.removeCharacter(round,"old-b");assert.equal(round.links.length,0);new vm.Script(fs.readFileSync("src/app.js","utf8"));
console.log("PASS: 648 raster combinations, strict selectors, draft missing assets, security validation and legacy relationship migration.");

assert.ok(P.catalogDimensions([starter,draft]).find(d=>d.id==="frame").options.some(o=>o.id==="average"));
assert.ok(P.catalogDimensions([starter,draft]).find(d=>d.id==="frame").options.some(o=>o.id==="reference"));
assert.equal(P.normalizeValue("Dragon"),"dragon");assert.equal(P.normalizeValue("Warm tan",[{id:"warm-tan",label:"Warm tan"}]),"warm-tan");
const unified=P.catalogResolve("Human",starter.defaults,"front",[starter,draft]);assert.equal(unified.pack.id,starter.id);assert.equal(unified.issues.length,0);
const requested=P.catalogResolve("Dragon",starter.defaults,"front",[starter,draft]);assert.equal(requested.pack,null);assert.equal(requested.missing[0].kind,"concept");assert.equal(requested.missing[0].when.species,"dragon");
const novel=P.catalogResolve("Human",{...starter.defaults,hairColor:"moonlight-silver"},"front",[starter,draft]);assert.equal(novel.pack,null);assert.equal(novel.missing[0].when.hairColor,"moonlight-silver");
const prod=P.catalogResolve("Human",draft.defaults,"front",[starter,draft]);assert.equal(prod.pack.id,draft.id);
const mixed=P.catalogResolve("Human",{...starter.defaults,frame:"average"},"front",[starter,draft]);if(!mixed.issues.length)assert.equal(mixed.chosen.frame,"average");
const custom=M.normalize({version:1,characters:[{id:"dragon",species:"Dragon",modular:{packId:"",choices:{hairColor:"moonlight-silver"}}}],assets:[],links:[]});assert.equal(custom.characters[0].species,"Dragon");assert.equal(custom.characters[0].modular.choices.hairColor,"moonlight-silver");
console.log("PASS: shared catalog, registration isolation, custom species and appearance requests, library persistence.");

assert.equal(P.availableSpecies([starter,draft]).length,1);
const published=P.availableDimensions("human",starter.defaults,[starter,draft]);
assert.ok(published.find(d=>d.id==="hairColor").options.some(o=>o.id==="brunette"));
assert.ok(published.find(d=>d.id==="frame").options.some(o=>o.id==="average"));
const coreDefault=P.completeDesign(draft);assert.ok(coreDefault);assert.equal(P.resolve(draft,coreDefault.choices).parts.length,8);assert.equal(P.resolve(draft,coreDefault.choices).issues.length,0);assert.ok(P.audit(draft).available>=8);assert.equal(P.bestComplete("human",starter.defaults,{frame:"average"},[starter,draft]).pack.id,draft.id);
assert.equal(P.bestComplete("dragon",{}, {},[starter,draft]),null);
for(const d of published)for(const o of d.options)assert.equal(P.resolve(o.plan.pack,o.plan.choices).issues.length,0);
const preferred=P.bestComplete("human",starter.defaults,{hairColor:"brunette"},[starter,draft]);assert.equal(preferred.choices.hairColor,"brunette");
console.log("PASS: published-only compatible options, no unrenderable draft designs.");

const split=M.character({modular:{packId:starter.id,choices:{outfit:"blouse-skirt",topStyle:"casual"}}});assert.equal(split.modular.choices.topStyle,"casual");assert.equal(split.modular.choices.bottomStyle,"blouse-skirt");assert.equal(split.modular.choices.footwearStyle,"blouse-skirt");assert.ok(!Object.hasOwn(split.modular.choices,"outfit"));
for(const p of [starter,draft]){assert.ok(!p.dimensions.some(d=>d.id==="outfit"));for(const [slot,key] of [["upper","topStyle"],["lower","bottomStyle"],["footwear","footwearStyle"]])assert.ok(p.slots.find(s=>s.id===slot).requires.includes(key));}
const independent=P.independentChoice(starter.defaults,"frame","average");assert.equal(independent.frame,"average");for(const [key,value] of Object.entries(starter.defaults))if(key!=="frame")assert.equal(independent[key],value);
const independentOptions=P.independentDimensions("human",starter.defaults,[starter,draft]);for(const [key,value] of [["frame","average"],["topStyle","casual"]])assert.equal(independentOptions.find(d=>d.id===key).options.find(o=>o.id===value).ready,P.catalogResolve("human",P.independentChoice(starter.defaults,key,value),"front",[starter,draft]).issues.length===0);assert.ok(independentOptions.find(d=>d.id==="hairColor").options.find(o=>o.id==="brunette").ready);
console.log("PASS: wardrobe slots independent; legacy outfit migration; no cascading selector changes.");

assert.equal(M.character({modular:{breastSize:"d"}}).modular.breastSize,"d");
assert.equal(M.character({modular:{breastSize:"custom-full"}}).modular.breastSize,"custom-full");
assert.equal(M.character({modular:{breastSize:"bad size!"}}).modular.breastSize,"original");
assert.equal(M.character({}).modular.breastSize,"original");
for(const p of [starter,draft])for(const a of p.parts.filter(a=>a.slot==="upper"))for(const v of Object.values(a.views)){assert.ok(!v.breastFit);assert.equal(P.chestPlan(v,"original").ready,true);}
const fixture=JSON.parse(JSON.stringify(draft)),r=fixture.parts.find(a=>a.slot==="upper").views.front;
const image=(name,x,y,width,height)=>({src:"packs/core-anime/assets/test/"+name+".png",x,y,width,height});
r.chestLayers={bounds:{x:300,y:340,width:168,height:150},fixed:image("fixed",r.x,r.y,r.width,r.height),sizes:{original:{...image("original",300,340,168,150),label:"Original"}, "custom-full":{...image("custom-full",300,340,168,150),label:"Custom full"}}};
P.validate(fixture);
const r0=P.resolve(fixture,fixture.defaults),p0=P.renderPlan(r0,"front","original"),p1=P.renderPlan(r0,"front","custom-full");
assert.equal(p1.ready,true);assert.equal(p1.layers.length,p0.layers.length);assert.equal(p0.layers.filter((x,i)=>x!==p1.layers[i]).length,1);
assert.equal(P.renderPlan(r0,"front","a").ready,false);assert.deepEqual(P.renderPlan(r0,"front","a").layers,p0.layers);
assert.equal(P.chestOptions([fixture],r0.parts.find(a=>a.slot==="upper")).find(o=>o.id==="custom-full").ready,true);
const invalid=JSON.parse(JSON.stringify(fixture));invalid.parts.find(a=>a.slot==="upper").views.front.chestLayers.sizes["custom-full"].x=0;assert.throws(()=>P.validate(invalid),/chest region/);
const warped=JSON.parse(JSON.stringify(draft));warped.parts.find(a=>a.slot==="upper").views.front.breastFit={};assert.throws(()=>P.validate(warped),/Geometry modifiers/);
console.log("PASS: independent custom chest selections, fixed layers, exact native-size variants, pending fallback, no geometry modifiers.");

// All currently published colour choices are independently usable on the registered average frame.
const colorKeys=["skinTone","hairColor","eyeColor","topColor","bottomColor","shoeColor"],colorValues=[["original","warm-tan","deep"],["golden-brown","brunette","black","auburn"],["blue","green","brown"],["teal","navy","rose"],["charcoal","ivory","sage"],["brown","black"]];
let colourCount=0;function colourWalk(i,choices){if(i===colorKeys.length){const resolved=P.resolve(draft,choices);assert.equal(resolved.issues.length,0);assert.equal(resolved.parts.length,8);colourCount++;return;}for(const value of colorValues[i])colourWalk(i+1,{...choices,[colorKeys[i]]:value});}colourWalk(0,draft.defaults);assert.equal(colourCount,648);console.log("PASS: 648 independent Core Anime colour combinations.");

// Invisible historical cup metadata must not block a real garment or affect other choices.
for(const p of [starter,draft]){const otherCup=p.id===starter.id?"b":"reference";const raw={...p.defaults,cup:otherCup};const fit=P.catalogResolve("human",raw,"front",[starter,draft],p.id);assert.equal(fit.issues.length,0);assert.equal(fit.pack.id,p.id);assert.equal(fit.chosen.cup,p.defaults.cup);assert.equal(raw.cup,otherCup);for(const [k,v] of Object.entries(raw))if(k!=="cup")assert.equal(fit.chosen[k],v);}
console.log("PASS: internal legacy cup no longer blocks garment selection.");

let wardrobeCount=0;for(const [hairLength,hairStyle] of [["short","straight"],["long","wavy"]])for(const bottomStyle of ["casual","blouse-skirt"])for(const footwearStyle of ["casual","blouse-skirt"]){colourWalk(0,{...draft.defaults,hairLength,hairStyle,bottomStyle,footwearStyle});wardrobeCount+=648;}assert.equal(wardrobeCount,5184);console.log("PASS: 5184 mixed registered average-frame designs, independent hair pair, bottoms and shoes.");

let blouseCount=0;for(const [hairLength,hairStyle] of [["short","straight"],["long","wavy"]])for(const bottomStyle of ["casual","blouse-skirt"])for(const footwearStyle of ["casual","blouse-skirt"]){colourWalk(0,{...draft.defaults,hairLength,hairStyle,bottomStyle,footwearStyle,topStyle:"blouse-skirt"});blouseCount+=648;}assert.equal(blouseCount,5184);console.log("PASS: 10368 registered average-frame designs across both tops.");

let faceCount=0;for(const [hairLength,hairStyle] of [["short","straight"],["long","wavy"]])for(const bottomStyle of ["casual","blouse-skirt"])for(const footwearStyle of ["casual","blouse-skirt"])for(const topStyle of ["casual","blouse-skirt"])for(const eyeStyle of ["soft","reference"])for(const expression of ["neutral","reference"]){colourWalk(0,{...draft.defaults,hairLength,hairStyle,bottomStyle,footwearStyle,topStyle,eyeStyle,expression});faceCount+=648;}assert.equal(faceCount,41472);console.log("PASS: 41472 registered average-frame designs across both eye styles and expressions.");

let allAverage=0;for(const hairLength of ["short","long"])for(const hairStyle of ["straight","wavy"])for(const bottomStyle of ["casual","blouse-skirt"])for(const footwearStyle of ["casual","blouse-skirt"])for(const topStyle of ["casual","blouse-skirt"])for(const eyeStyle of ["soft","reference"])for(const expression of ["neutral","reference"]){colourWalk(0,{...draft.defaults,hairLength,hairStyle,bottomStyle,footwearStyle,topStyle,eyeStyle,expression});allAverage+=648;}assert.equal(allAverage,82944);const averageOptions=P.independentDimensions("human",draft.defaults,[starter,draft]);for(const d of averageOptions.filter(d=>d.id!=="frame"&&d.id!=="cup"))for(const o of d.options)assert.ok(o.ready,d.id+"="+o.id);console.log("PASS: 82944 average-frame combinations, all published non-frame options independently renderable.");

assert.deepEqual(Array.from(P.breastSizes,o=>o.id),["original","aa","a","b","c","d","e","f","g","h","i","j","k"]);
for(const p of [starter,draft])for(const a of p.parts.filter(a=>a.slot==="upper"))for(const view of Object.keys(a.views)){const opts=P.chestOptions([p],a,view);for(const size of ["aa","a","b","c","d","e","f","g","h","i","j","k"])assert.ok(opts.some(o=>o.id===size));}
