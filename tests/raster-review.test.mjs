import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { validateReference } from "../src/raster-reference.mjs";

const base = new URL("../assets/base-a/", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("manifest.json", base), "utf8"));
validateReference(manifest);
assert.equal(manifest.status.split(";")[0], "review-only");
assert.equal(manifest.sourceSha256, "3acf88e9242caf005091664f084cf4d0540b0403bfb16650a3f49bcc77293d4f");
assert.deepEqual(manifest.sourceCrop, [60, 195, 230, 805]);

// Pin #122's ordered cutouts independently of the manifest. Labels can still change.
const registration = manifest.layers.map(({ id, file, gitBlob }) => [id, file, gitBlob]);
assert.equal(createHash("sha256").update(JSON.stringify(registration)).digest("hex"),
  "9d601652e89c4093c6ab7d686583d9836639f522e5b11eac49f7b6bcf6ab312a",
  "Base A reference pixels or stacking order changed since 70a7984");

for (const { file, gitBlob } of manifest.layers) {
  const bytes = readFileSync(new URL(file, base));
  assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", file);
  assert.equal(bytes.readUInt32BE(16), manifest.width, file);
  assert.equal(bytes.readUInt32BE(20), manifest.height, file);
  assert.equal(bytes[25], 6, file + " must be RGBA");
  const actual = createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");
  assert.equal(actual, gitBlob, file);
}

const { layers } = manifest;
for (const invalid of [
  { schema: "other" },
  { width: 170, height: 610 },
  { layers: layers.slice(1) },
  { layers: [layers[1], ...layers.slice(1)] },
  { layers: [{ ...layers[0], file: "../head.png" }, ...layers.slice(1)] },
]) {
  assert.throws(() => validateReference({ ...manifest, ...invalid }));
}
console.log("PASS: Base A reference provenance, 18 ordered RGBA layers and invalid manifest handling.");
