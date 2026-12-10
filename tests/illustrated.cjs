const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");const ctx=vm.createContext({atob,Blob,DecompressionStream});vm.runInContext(fs.readFileSync("src/illustrated-template.js","utf8"),ctx);const A=ctx.PersonaArt;
const palette={hair:"#b67e50",skin:"#f2ba98",eyes:"#427d9f",top:"#285a63",bottom:"#e5d1b9",shoes:"#62443a"},regions=Object.keys(palette);
const p={schemaVersion:1,kind:"persona-illustrated-template",id:"test",title:"Test",width:100,height:100,portrait:[0,0,50,50],regions,palette,source:"data:image/png;base64,AAAA",mask:"data:image/png;base64,AAAA"};
assert.equal(A.validate(p).id,"test");assert.throws(()=>A.validate({...p,source:"https://example.com/image.png"}));assert.throws(()=>A.validate({...p,source:"data:image/svg+xml;base64,AAAA"}));assert.throws(()=>A.validate({...p,portrait:[50,50,100,100]}));
const pixels=new Uint8ClampedArray([182,126,80,255,242,186,152,255,20,20,20,0]),labels=new Uint8ClampedArray([1,1,1,255,2,2,2,255,0,0,0,255]);assert.deepEqual(Array.from(A.recolor(pixels,labels,palette,palette)),Array.from(pixels));const result=Array.from(A.recolor(pixels,labels,palette,{...palette,hair:"#112233"}));assert.deepEqual(result,[17,34,51,255,242,186,152,255,20,20,20,0]);console.log("PASS: illustrated pack validation, material isolation, reference identity and transparency.");
const zlib=require("node:zlib");
function fixture(invalid=false){
 const chunk=(type,data)=>{const h=Buffer.alloc(8);h.writeUInt32BE(data.length);h.write(type,4);return Buffer.concat([h,data,Buffer.alloc(4)]);};
 const head=Buffer.alloc(13);head.writeUInt32BE(3,0);head.writeUInt32BE(5,4);head[8]=8;head[9]=2;
 const rows=[],raw=[],paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;};
 for(let y=0;y<5;y++){
  const row=Array.from({length:9},(_,i)=>(Math.floor(i/3)+y)%7);
  if(invalid&&y===2)row[0]=7;
  const prev=raw[y-1]||Array(9).fill(0);
  rows.push(Buffer.from([y,...row.map((v,i)=>{const a=i>=3?row[i-3]:0,b=prev[i],c=i>=3?prev[i-3]:0;return (v-(y===0?0:y===1?a:y===2?b:y===3?Math.floor((a+b)/2):paeth(a,b,c)))&255;})]));raw.push(row);
 }
 const compressed=zlib.deflateSync(Buffer.concat(rows));
 const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",head),chunk("IDAT",compressed.subarray(0,8)),chunk("IDAT",compressed.subarray(8)),chunk("IEND",Buffer.alloc(0))]);
 return "data:image/png;base64,"+png.toString("base64");
}
(async()=>{
 const labels=await A.decodeMask(fixture(),3,5);
 assert.equal(labels.length,60);
 for(let y=0;y<5;y++)for(let x=0;x<3;x++)assert.deepEqual(Array.from(labels.slice((y*3+x)*4,(y*3+x)*4+4)),[(x+y)%7,(x+y)%7,(x+y)%7,255]);
 await assert.rejects(A.decodeMask(fixture(true),3,5),/outside 0–6/);
 await assert.rejects(A.decodeMask(fixture(),4,5),/dimensions/);
 console.log("PASS: direct PNG material decoder, all five row filters, split IDAT, invalid labels and dimensions.");
})().catch(err=>{console.error(err);process.exitCode=1;});


const w=120,h=240,original=new Uint8ClampedArray(w*h*4);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(x>=10&&x<w-10){original[i]=(x*83+y*19)%256;original[i+1]=(y*67+x*31)%256;original[i+2]=77;original[i+3]=255;}}
const neutral=A.deform(original,w,h,{}),g=neutral.geometry;
assert.equal(neutral.pixels.length,g.width*g.height*4);
for(let y=0;y<h;y++)assert.deepEqual(Array.from(neutral.pixels.slice(((y+g.py)*g.width+g.px)*4,((y+g.py)*g.width+g.px+w)*4)),Array.from(original.slice(y*w*4,(y+1)*w*4)));
for(const k of Object.keys(A.rigDefaults)){
 const changed=A.deform(original,w,h,{[k]:k==="height"?225:100});
 assert.ok(changed.pixels.some((v,i)=>v!==neutral.pixels[i]),k);
}
for(const v of [0,100]){const params=Object.fromEntries(Object.keys(A.rigDefaults).map(k=>[k,k==="height"?(v?300:60):v]));const g=A.rigGeometry(489,1521,params);let last=-Infinity;for(let y=0;y<=1521;y++){const p=g.mapY(y);assert.ok(p>last);assert.ok(Math.abs(g.inverseY(p)-y)<.00001);assert.ok(g.rowScale(y)>.7&&g.rowScale(y)<1.4);last=p;}const crop=A.cropFor({width:489,height:1521,portrait:[93,0,300,355]},g,"portrait");assert.ok(crop[0]>=0&&crop[1]>=0&&crop[0]+crop[2]<=g.width&&crop[1]+crop[3]<=g.height);}
assert.equal(A.supportsRig({id:"atelier-01",width:489,height:1521}),true);assert.equal(A.supportsRig({id:"other",width:489,height:1521}),false);
assert.ok(A.rigGeometry(489,1521,{bust:100}).rowScale(1521*.263)>A.rigGeometry(489,1521,{bust:0}).rowScale(1521*.263));
console.log("PASS: ten independent parameter responses, exact neutral pixel identity, monotone coordinate mapping, bounds and portrait crop.");
