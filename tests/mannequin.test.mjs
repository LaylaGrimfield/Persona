import assert from "node:assert/strict";
import { model, chestKeys, NEUTRAL_CHEST_MORPH } from "../src/mannequin.mjs";
import { cupToMorph, morphToCup } from "../src/recipes.mjs";

const neutral = model();
assert.equal(NEUTRAL_CHEST_MORPH, 0);
assert.deepEqual(neutral, model(0));
assert.equal(neutral.t, cupToMorph("AA"));
assert.equal(morphToCup(neutral.t), "AA");

const fixed = ["anchors", "arms", "legs", "head", "upper", "upperRight", "lower"];
let previousWidth = neutral.w;
for (let i = 0; i <= 1000; i++) {
  const t = i / 10;
  const m = model(t);
  assert.equal(m.t, t);
  for (const key of fixed) {
    assert.deepEqual(m[key], neutral[key], `${key} drift at ${t}`);
  }
  if (t > 0) {
    assert.notEqual(m.panel, neutral.panel, `unchanged chest panel at ${t}`);
    assert.notEqual(m.torso, neutral.torso, `unchanged torso contour at ${t}`);
  }
  assert.ok(m.w >= previousWidth && m.w <= 80 && m.w >= 51, `invalid width at ${t}`);
  previousWidth = m.w;
  assert.equal(m.garment, m.torso, `garment mismatch at ${t}`);
  assert.doesNotMatch(m.torso + m.panel, /NaN|Infinity/);
}

assert.deepEqual(chestKeys.map(key => key.t), ["AA", "C", "F", "I", "L"].map(cupToMorph));
for (const key of chestKeys) {
  const m = model(key.t);
  assert.deepEqual([m.w, m.bulge, m.drop], [key.width, key.bulge, key.drop]);
}
assert.equal(model(-1).t, 0);
assert.equal(model(101).t, 100);
for (const invalid of [NaN, Infinity, -Infinity]) assert.throws(() => model(invalid));

console.log("PASS: AA neutral, 1001 isolated chest morphs, shared garment contour, 5 keys and input bounds.");
