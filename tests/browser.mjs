import {chromium} from "playwright";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
const server=spawn("python3",["-m","http.server","8765","--bind","127.0.0.1"],{stdio:"ignore"});
let browser,page;
try{
 let ready=false;for(let i=0;i<80;i++){try{if((await fetch("http://127.0.0.1:8765/")).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready);
 browser=await chromium.launch({headless:true});page=await browser.newPage();page.setDefaultTimeout(15000);const errors=[];page.on("pageerror",err=>errors.push(err.message));
 await page.goto("http://127.0.0.1:8765/");await page.locator("#layer-full canvas").waitFor();await page.locator("#layer-portrait canvas").waitFor();
 assert.equal(await page.locator("#layer-full canvas").evaluate(c=>c.width),489);
 const pixel=await page.locator("#layer-full canvas").evaluate(c=>c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0));assert.ok(pixel);
 assert.equal(await page.getByLabel("Artwork family").count(),0);
 const hair=page.getByRole("combobox",{name:"Hair colour",exact:true});
 const original=await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL());
 await hair.selectOption("brunette");await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
 assert.notEqual(await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL()),original);
 assert.equal(await page.getByRole("combobox",{name:"Hair colour",exact:true}).inputValue(),"brunette");
 const breast=page.getByRole("combobox",{name:"Breast size",exact:true});
 async function verifySizes(){
  await breast.selectOption("original");await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
  const original=await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL());
  for(const size of ["aa","a","b","c","e","f","g","h","i","j","k","d"]){
   const pending=(await breast.locator('option[value='+size+']').textContent()).includes("fit pending");
   await breast.selectOption(size);await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
   const preview=await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL());
   if(pending){assert.equal(preview,original);assert.match(await page.locator("#layer-status").textContent(),/pending: showing original artwork/);}else{assert.doesNotMatch(await page.locator("#layer-status").textContent(),/pending: showing original artwork/);}
  }
 }
 await verifySizes();assert.equal(await hair.inputValue(),"brunette");assert.equal(await page.getByRole("combobox",{name:"Top style",exact:true}).inputValue(),"blouse-skirt");
 await page.reload();await page.locator("#layer-full canvas").waitFor();assert.equal(await breast.inputValue(),"d");
 await breast.selectOption("original");await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
 const species=page.getByRole("combobox",{name:"Species",exact:true});
 assert.equal(await species.locator("option[value=dragon]").count(),0);
 assert.equal(await page.getByRole("combobox",{name:"Body frame",exact:true}).locator("option[value=average]").count(),1);
 const beforeCore=await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL());
 await page.getByRole("combobox",{name:"Body frame",exact:true}).selectOption("average");
 await page.waitForFunction(()=>document.querySelector("#layer-full canvas")||document.querySelector("#layer-full .missing-list"));
 assert.equal(await page.getByRole("combobox",{name:"Hair colour",exact:true}).inputValue(),"brunette");
 assert.equal(await page.getByRole("combobox",{name:"Top style",exact:true}).inputValue(),"blouse-skirt");
 assert.equal(await page.getByRole("combobox",{name:"Bottom style",exact:true}).inputValue(),"blouse-skirt");
 await page.reload();await page.waitForFunction(()=>document.querySelector("#layer-full canvas")||document.querySelector("#layer-full .missing-list"));
 assert.equal(await page.getByRole("combobox",{name:"Body frame",exact:true}).inputValue(),"average");
 page.once("dialog",d=>d.accept());
 await page.getByRole("button",{name:/Load Core Anime/}).click();
 await page.waitForFunction(()=>document.querySelector("#layer-full canvas")?.width===768&&document.querySelector("#layer-png")?.disabled===false);
 assert.notEqual(await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL()),beforeCore);
 assert.ok(await page.locator("#layer-full canvas").evaluate(c=>c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)));
 const colourControls=[["Hair colour","black"],["Skin tone","deep"],["Eye colour","green"],["Top colour","rose"],["Bottom colour","ivory"],["Shoe colour","black"]];
 for(const [label,value] of colourControls){const control=page.getByRole("combobox",{name:label,exact:true});const previous=await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL());await control.selectOption(value);await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);assert.notEqual(await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL()),previous);assert.equal(await control.inputValue(),value);}
 for(const [label,value] of colourControls)assert.equal(await page.getByRole("combobox",{name:label,exact:true}).inputValue(),value);
 await page.getByRole("combobox",{name:"Hair length",exact:true}).selectOption("long");await page.getByRole("combobox",{name:"Hair style",exact:true}).selectOption("wavy");await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
 await page.getByRole("combobox",{name:"Bottom style",exact:true}).selectOption("blouse-skirt");await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
 await page.getByRole("combobox",{name:"Footwear style",exact:true}).selectOption("blouse-skirt");await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
 assert.equal(await page.getByRole("combobox",{name:"Top style",exact:true}).inputValue(),"casual");assert.equal(await page.getByRole("combobox",{name:"Hair colour",exact:true}).inputValue(),"black");
 await page.getByRole("combobox",{name:"Top style",exact:true}).selectOption("blouse-skirt");await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
 assert.equal(await page.getByRole("combobox",{name:"Top colour",exact:true}).inputValue(),"rose");
 await verifySizes();
 await page.getByRole("combobox",{name:"Top style",exact:true}).selectOption("casual");await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
 for(const [label,value] of [["Eye style","reference"],["Expression","reference"]]){const previous=await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL());await page.getByRole("combobox",{name:label,exact:true}).selectOption(value);await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);assert.notEqual(await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL()),previous);}
 for(const [label,value] of [["Hair style","straight"],["Hair length","short"],["Hair style","wavy"],["Hair length","long"]]){const previous=await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL());await page.getByRole("combobox",{name:label,exact:true}).selectOption(value);await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);assert.notEqual(await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL()),previous);}
 assert.equal(await page.getByRole("combobox",{name:"Hair colour",exact:true}).inputValue(),"black");
 await verifySizes();assert.equal(await page.getByRole("combobox",{name:"Body frame",exact:true}).inputValue(),"average");assert.equal(await page.getByRole("combobox",{name:"Top style",exact:true}).inputValue(),"casual");
 await page.reload();await page.waitForFunction(()=>document.querySelector("#layer-full canvas")?.width===768);assert.equal(await breast.inputValue(),"d");await breast.selectOption("original");await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
 assert.equal(await page.getByRole("combobox",{name:"Body frame",exact:true}).inputValue(),"average");
 page.once("dialog",d=>d.accept());
 await page.getByRole("button",{name:/Load Atelier/}).click();
 await page.waitForFunction(()=>document.querySelector("#layer-full canvas")?.width===489&&document.querySelector("#layer-png")?.disabled===false);
 await page.getByRole("combobox",{name:"Hair colour",exact:true}).selectOption("brunette");
 await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
 console.log("PASS: new Core Anime assembly visible, selectable and persistent.");
 await page.evaluate(()=>{window.open=(url)=>{window.__artworkRequest=url;};});
 await page.locator("#report-issue").click();
 assert.equal(await page.evaluate(()=>window.__artworkRequest),"https://github.com/LaylaGrimfield/Persona/issues/new?template=artwork.yml");
 await page.reload();await page.locator("#layer-full canvas").waitFor();
 assert.equal(await page.getByRole("combobox",{name:"Hair colour",exact:true}).inputValue(),"brunette");
 console.log("PASS: published options, issue template link without private data and persistence.");
 await page.locator("#new").click();await page.locator("#layer-full canvas").waitFor();
 await page.locator('[data-workspace="relationships"]').click();await page.locator("#new-link").click();await page.locator("#relationship-details").getByText("Relationship timeline").waitFor();
 await page.getByLabel("Shared history / notes").fill("Browser smoke test");await page.waitForFunction(()=>document.querySelector("#status")?.textContent==="Saved locally");
 await page.reload();await page.locator("#layer-full canvas").waitFor();await page.locator('[data-workspace="relationships"]').click();await page.locator(".relation-row").first().click();assert.equal(await page.getByLabel("Shared history / notes").inputValue(),"Browser smoke test");
 assert.deepEqual(errors,[]);console.log("PASS: real Chromium raster composition, missing artwork log, selection, relationship creation and persistence.");
}catch(err){if(page){console.error("Application status:",await page.locator("#status").textContent().catch(()=>"(unavailable)"));console.error("Preview status:",await page.locator("#layer-status").textContent().catch(()=>"(unavailable)"));console.error("Form controls:",await page.locator("select,input,textarea").evaluateAll(nodes=>nodes.map(n=>({tag:n.tagName,label:n.getAttribute("aria-label"),key:n.dataset.field,value:n.tagName==="SELECT"?n.value:undefined}))).catch(()=>[]));}throw err;}finally{await browser?.close();server.kill();}
