import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const base=new URL("../assets/base-a/",import.meta.url);
const m=JSON.parse(readFileSync(new URL("manifest.json",base),"utf8"));
assert.equal(m.layers.length,18);assert.equal(new Set(m.layers.map(l=>l.id)).size,18);
for(const l of m.layers){assert.match(l.file,/^[a-z-]+\.png$/);const b=readFileSync(new URL(l.file,base));assert.equal(b.subarray(0,8).toString("hex"),"89504e470d0a1a0a");assert.equal(b.readUInt32BE(16),m.width);assert.equal(b.readUInt32BE(20),m.height);assert.equal(b[25],6);const sha=createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");assert.equal(sha,l.gitBlob);}
console.log("PASS: 18 exact source-derived RGBA PNGs, aligned canvas and verified Git blob hashes.");
