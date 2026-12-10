import assert from "node:assert/strict";
import { inspectGLB } from "../src/studio3d.mjs";
function glb(json){const bytes=new TextEncoder().encode(JSON.stringify(json)),size=Math.ceil(bytes.length/4)*4,buffer=new ArrayBuffer(20+size),v=new DataView(buffer);v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,buffer.byteLength,true);v.setUint32(12,size,true);v.setUint32(16,0x4e4f534a,true);const out=new Uint8Array(buffer,20);out.fill(32);out.set(bytes);return buffer;}
assert.equal(inspectGLB(glb({asset:{version:"2.0"}})).asset.version,"2.0");
assert.throws(()=>inspectGLB(new ArrayBuffer(12)));
assert.throws(()=>inspectGLB(glb({asset:{version:"2.0"},images:[{uri:"https://example.com/image.png"}]})),/External/);
assert.throws(()=>inspectGLB(glb({asset:{version:"2.0"},buffers:[{uri:"../buffer.bin"}]})),/External/);
assert.throws(()=>inspectGLB(glb({asset:{version:"2.0"},extensionsRequired:["KHR_draco_mesh_compression"]})),/compression/);
console.log("PASS: local GLB parsing, resource restrictions and unsupported compression handling.");
