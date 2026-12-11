import {chromium} from "playwright";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
const server=spawn("python3",["-m","http.server","8765","--bind","127.0.0.1"],{stdio:"ignore"});
let browser;
try{
 let ready=false;for(let i=0;i<80;i++){try{if((await fetch("http://127.0.0.1:8765/")).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready);
 browser=await chromium.launch({headless:true});const page=await browser.newPage();const errors=[];page.on("pageerror",err=>errors.push(err.message));
 await page.goto("http://127.0.0.1:8765/");await page.locator("#layer-full canvas").waitFor();await page.locator("#layer-portrait canvas").waitFor();
 assert.equal(await page.locator("#layer-full canvas").evaluate(c=>c.width),489);
 const pixel=await page.locator("#layer-full canvas").evaluate(c=>c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0));assert.ok(pixel);
 await page.getByLabel("Hair colour",{exact:true}).selectOption("brunette");
 await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
 const incomplete=await page.evaluate(()=>{const p=PersonaParts.get("core-anime");return PersonaParts.resolve(p,p.defaults).issues.length>0;});
 await page.getByLabel("Artwork family").selectOption("core-anime");
 if(incomplete){await page.locator(".missing-list").waitFor();assert.equal(await page.locator("#layer-png").isDisabled(),true);const log=await page.evaluate(()=>JSON.parse(localStorage.getItem("persona-missing-artwork-v1")));assert.ok(log.length>0);assert.ok(log.every(x=>!Object.hasOwn(x,"characterId")));}else await page.locator("#layer-full canvas").waitFor();
 await page.getByLabel("Artwork family").selectOption("atelier-starter");await page.locator("#layer-full canvas").waitFor();
 await page.locator("#new").click();await page.locator("#layer-full canvas").waitFor();
 await page.locator('[data-workspace="relationships"]').click();await page.locator("#new-link").click();await page.locator("#relationship-details").getByText("Relationship timeline").waitFor();
 await page.getByLabel("Shared history / notes").fill("Browser smoke test");await page.waitForFunction(()=>document.querySelector("#status")?.textContent==="Saved locally");
 await page.reload();await page.locator("#layer-full canvas").waitFor();await page.locator('[data-workspace="relationships"]').click();await page.locator(".relation-row").first().click();assert.equal(await page.getByLabel("Shared history / notes").inputValue(),"Browser smoke test");
 assert.deepEqual(errors,[]);console.log("PASS: real Chromium raster composition, missing artwork log, selection, relationship creation and persistence.");
}finally{await browser?.close();server.kill();}
