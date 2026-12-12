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
 const side=page.getByRole("button",{name:"Side",exact:true}),back=page.getByRole("button",{name:"Back",exact:true}),front=page.getByRole("button",{name:"Front",exact:true}),bare=page.getByRole("button",{name:"Base model",exact:true});
 await side.click();assert.match(await page.locator("#layer-status").textContent(),/side view not authored/);assert.equal(await page.locator("#layer-png").isDisabled(),true);
 await back.click();assert.match(await page.locator("#layer-status").textContent(),/back view not authored/);
 await front.click();await page.locator("#layer-full canvas").waitFor();
 await bare.click();assert.match(await page.locator("#layer-full").textContent(),/Neutral fitting base not authored/);assert.equal(await page.locator("#layer-png").isDisabled(),true);
 await bare.click();await page.locator("#layer-full canvas").waitFor();
 assert.equal(await page.getByRole("combobox",{name:"Body frame",exact:true}).count(),0);
 assert.equal(await page.getByRole("button",{name:/Load Core Anime/}).count(),0);
 for(const [label,value] of [["Skin tone","deep"],["Eye colour","green"],["Top colour","rose"],["Bottom colour","sage"],["Shoe colour","black"]]){const c=page.getByRole("combobox",{name:label,exact:true});await c.selectOption(value);await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);assert.equal(await c.inputValue(),value);}
 const shoeCheck=await page.evaluate(async()=>{const P=globalThis.PersonaParts,p=P.get("atelier-starter"),a=await P.compose(p,{...p.defaults,shoeColor:"brown"}),b=await P.compose(p,{...p.defaults,shoeColor:"black"}),w=a.width,h=a.height,A=a.getContext("2d").getImageData(0,0,w,h).data,B=b.getContext("2d").getImageData(0,0,w,h).data;let changed=0,outside=0,alpha=0;for(let i=0;i<A.length;i+=4){if(A[i+3]!==B[i+3])alpha++;if(A[i]!==B[i]||A[i+1]!==B[i+1]||A[i+2]!==B[i+2]){changed++;const x=(i/4)%w,y=Math.floor(i/4/w);if(x<156||x>=331||y<1385||y>=1516)outside++;}}return {changed,outside,alpha};});assert.ok(shoeCheck.changed>0);assert.equal(shoeCheck.outside,0);assert.equal(shoeCheck.alpha,0);
 const irisCheck=await page.evaluate(async()=>{const P=globalThis.PersonaParts,p=P.get("atelier-starter"),a=await P.compose(p,{...p.defaults,eyeColor:"blue"}),b=await P.compose(p,{...p.defaults,eyeColor:"green"}),w=a.width,h=a.height,A=a.getContext("2d").getImageData(0,0,w,h).data,B=b.getContext("2d").getImageData(0,0,w,h).data;let changed=0,outside=0,alpha=0;for(let i=0;i<A.length;i+=4){if(A[i+3]!==B[i+3])alpha++;if(A[i]!==B[i]||A[i+1]!==B[i+1]||A[i+2]!==B[i+2]){changed++;const x=(i/4)%w,y=Math.floor(i/4/w);if(x<201||x>=292||y<139||y>=166)outside++;}}return {changed,outside,alpha};});assert.ok(irisCheck.changed>0);assert.equal(irisCheck.outside,0);assert.equal(irisCheck.alpha,0);
 const bottom=page.getByRole("combobox",{name:"Bottom colour",exact:true});
 const skirtPixels=async()=>await page.locator("#layer-full canvas").evaluate(c=>Array.from(c.getContext("2d").getImageData(45,528,397,477).data));
 await bottom.selectOption("ivory");await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);const skirtA=await skirtPixels();
 for(const colour of ["charcoal","sage"]){await bottom.selectOption(colour);await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);const B=await skirtPixels();let changed=0;for(let i=0;i<skirtA.length;i+=4){assert.equal(skirtA[i+3],B[i+3]);if(skirtA[i]!==B[i]||skirtA[i+1]!==B[i+1]||skirtA[i+2]!==B[i+2])changed++;}assert.ok(changed>1000);assert.equal(await bottom.inputValue(),colour);}
 const skirtCheck=await page.evaluate(async()=>{const P=globalThis.PersonaParts,p=P.get("atelier-starter"),a=await P.compose(p,{...p.defaults,bottomColor:"ivory"}),b=await P.compose(p,{...p.defaults,bottomColor:"sage"}),w=a.width,A=a.getContext("2d").getImageData(0,0,w,a.height).data,B=b.getContext("2d").getImageData(0,0,w,b.height).data;let changed=0,outside=0,alpha=0;for(let i=0;i<A.length;i+=4){if(A[i+3]!==B[i+3])alpha++;if(A[i]!==B[i]||A[i+1]!==B[i+1]||A[i+2]!==B[i+2]){changed++;const x=(i/4)%w,y=Math.floor(i/4/w);if(x<45||x>=442||y<528||y>=1005)outside++;}}return {changed,outside,alpha};});assert.ok(skirtCheck.changed>1000);assert.equal(skirtCheck.outside,0);assert.equal(skirtCheck.alpha,0);
 const png=await page.locator("#layer-full canvas").evaluate(c=>c.toDataURL("image/png").split(",")[1]);const exported=page.waitForEvent("download");await page.locator("#layer-png").click();const dl=await exported;const chunks=[];for await(const chunk of await dl.createReadStream())chunks.push(chunk);const exportCheck=await page.evaluate(async({expected,actual})=>{async function pixels(base64){const blob=await (await fetch("data:image/png;base64,"+base64)).blob();const bitmap=await createImageBitmap(blob);const c=document.createElement("canvas");c.width=bitmap.width;c.height=bitmap.height;const ctx=c.getContext("2d");ctx.drawImage(bitmap,0,0);bitmap.close();return {w:c.width,h:c.height,data:ctx.getImageData(0,0,c.width,c.height).data};}const a=await pixels(expected),b=await pixels(actual);let different=0;for(let i=0;i<a.data.length;i++)if(a.data[i]!==b.data[i])different++;return {expected:[a.w,a.h],actual:[b.w,b.h],different};},{expected:png,actual:Buffer.concat(chunks).toString("base64")});assert.deepEqual(exportCheck.expected,[489,1521]);assert.deepEqual(exportCheck.actual,exportCheck.expected);assert.equal(exportCheck.different,0,"Export pixels must match the displayed composed preview");console.log("PASS: three skirt colours render in the interface and export uses the displayed canvas.");
 await page.getByRole("combobox",{name:"Hair colour",exact:true}).selectOption("brunette");await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);
 await page.evaluate(()=>{window.open=(url)=>{window.__artworkRequest=url;};});
 await page.locator("#production-details summary").click();await page.locator("#report-issue").click();
 assert.equal(await page.evaluate(()=>window.__artworkRequest),"https://github.com/LaylaGrimfield/Persona/issues/new?template=artwork.yml");
 await page.reload();await page.locator("#layer-full canvas").waitFor();
 assert.equal(await page.getByRole("combobox",{name:"Hair colour",exact:true}).inputValue(),"brunette");
 console.log("PASS: published options, issue template link without private data and persistence.");
 await page.locator("#new").click();await page.locator("#layer-full canvas").waitFor();
 await page.locator('[data-workspace="relationships"]').click();await page.locator("#new-link").click();await page.locator("#relationship-details").getByText("Relationship timeline").waitFor();
 await page.getByLabel("Shared history / notes").fill("Browser smoke test");await page.waitForFunction(()=>document.querySelector("#status")?.textContent==="Saved locally");
 await page.reload();await page.locator("#layer-full canvas").waitFor();await page.locator('[data-workspace="relationships"]').click();await page.locator(".relation-row").first().click();assert.equal(await page.getByLabel("Shared history / notes").inputValue(),"Browser smoke test");
 await page.setViewportSize({width:360,height:800});await page.locator('[data-workspace="studio"]').click();await page.locator("#layer-full canvas").waitFor();
 assert.equal(await page.locator("#library-content").isVisible(),false);await page.locator("#library-toggle").click();assert.equal(await page.locator("#library-content").isVisible(),true);await page.locator("#library-toggle").click();assert.equal(await page.locator("#library-content").isVisible(),false);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);assert.ok((await page.locator("#library-toggle").boundingBox()).height>=44);await page.getByRole("combobox",{name:"Bottom colour",exact:true}).selectOption("sage");await page.waitForFunction(()=>document.querySelector("#layer-png")?.disabled===false);assert.equal(await page.getByRole("combobox",{name:"Bottom colour",exact:true}).inputValue(),"sage");assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector(".studio")).position),"sticky");console.log("PASS: 360px mobile layout, collapsible library, sticky artwork and touch controls.");
 assert.deepEqual(errors,[]);console.log("PASS: real Chromium raster composition, missing artwork log, selection, relationship creation and persistence.");
}catch(err){if(page){console.error("Application status:",await page.locator("#status").textContent().catch(()=>"(unavailable)"));console.error("Preview status:",await page.locator("#layer-status").textContent().catch(()=>"(unavailable)"));console.error("Form controls:",await page.locator("select,input,textarea").evaluateAll(nodes=>nodes.map(n=>({tag:n.tagName,label:n.getAttribute("aria-label"),key:n.dataset.field,value:n.tagName==="SELECT"?n.value:undefined}))).catch(()=>[]));}throw err;}finally{await browser?.close();server.kill();}
