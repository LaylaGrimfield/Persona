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
 const hair=page.getByLabel("Hair colour",{exact:true});
 const original=await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL());
 await hair.fill("brunette");await hair.press("Tab");
 await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
 assert.equal(await hair.inputValue(),"brunette");assert.notEqual(await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL()),original);
 const species=page.getByLabel("Species",{exact:true});await species.fill("Dragon");await species.press("Tab");
 await page.locator(".missing-list").waitFor();assert.equal(await page.locator("#layer-png").isDisabled(),true);
 const log=await page.evaluate(()=>JSON.parse(localStorage.getItem("persona-missing-artwork-v1")));assert.ok(log.some(x=>x.kind==="concept"&&x.when.species==="dragon"));assert.ok(log.every(x=>!Object.hasOwn(x,"characterId")));
 // The submission is explicit; opening an external URL is intercepted in CI.
 await page.evaluate(()=>{window.confirm=()=>true;window.open=(url)=>{window.__artworkRequest=url;};});
 await page.locator("#report-issue").click();
 const request=await page.evaluate(()=>window.__artworkRequest);assert.ok(request.includes("github.com/LaylaGrimfield/Persona/issues/new"));assert.ok(decodeURIComponent(request).includes('"species": "dragon"'));assert.ok(!decodeURIComponent(request).includes("characterId"));
 await page.reload();await page.locator(".missing-list").waitFor();assert.equal(await page.getByLabel("Species",{exact:true}).inputValue(),"dragon");
 await page.getByLabel("Species",{exact:true}).fill("human");await page.getByLabel("Species",{exact:true}).press("Tab");await page.locator("#layer-full canvas").waitFor();
 console.log("PASS: custom species request, privacy boundary, persistence and shared artwork selector.");
 await page.locator("#new").click();await page.locator("#layer-full canvas").waitFor();
 await page.locator('[data-workspace="relationships"]').click();await page.locator("#new-link").click();await page.locator("#relationship-details").getByText("Relationship timeline").waitFor();
 await page.getByLabel("Shared history / notes").fill("Browser smoke test");await page.waitForFunction(()=>document.querySelector("#status")?.textContent==="Saved locally");
 await page.reload();await page.locator("#layer-full canvas").waitFor();await page.locator('[data-workspace="relationships"]').click();await page.locator(".relation-row").first().click();assert.equal(await page.getByLabel("Shared history / notes").inputValue(),"Browser smoke test");
 assert.deepEqual(errors,[]);console.log("PASS: real Chromium raster composition, missing artwork log, selection, relationship creation and persistence.");
}catch(err){if(page){console.error("Application status:",await page.locator("#status").textContent().catch(()=>"(unavailable)"));console.error("Preview status:",await page.locator("#layer-status").textContent().catch(()=>"(unavailable)"));console.error("Form controls:",await page.locator("select,input,textarea").evaluateAll(nodes=>nodes.map(n=>({tag:n.tagName,label:n.getAttribute("aria-label"),key:n.dataset.field,value:n.tagName==="SELECT"?n.value:undefined}))).catch(()=>[]));}throw err;}finally{await browser?.close();server.kill();}
