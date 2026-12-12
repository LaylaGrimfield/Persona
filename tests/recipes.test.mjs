import assert from "node:assert/strict";
import { EU_CUPS, cupToMorph, morphToCup, recipeAt } from "../src/recipes.mjs";

const cups = ["AA", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
assert.deepEqual(EU_CUPS, cups);
for (const [index, cup] of cups.entries()) {
  const morph = index * 100 / 12;
  assert.equal(cupToMorph(cup), morph);
  assert.equal(morphToCup(morph), cup);
}

// The AA default must not change previously generated v1 chest values (#118).
for (const [seed, index, chestMorph, euCup] of [
  ["persona", 0, 6.18, "A"],
  ["persona", 17, 3.83, "AA"],
  ["persona", 22, 96.73, "L"],
  ["other", 0, 34.64, "D"],
]) {
  const recipe = recipeAt(seed, index);
  assert.equal(recipe.schemaVersion, 1);
  assert.equal(recipe.mannequinVersion, "front-v0.1");
  assert.equal(recipe.seed, seed);
  assert.equal(recipe.parameters.chestMorph, chestMorph);
  assert.equal(recipe.display.euCup, euCup);
}

const values = new Set();
for (let i = 0; i < 10000; i++) {
  const recipe = recipeAt("persona", i);
  const { chestMorph } = recipe.parameters;
  assert.equal(recipe.index, i);
  assert.ok(chestMorph >= 0 && chestMorph <= 100);
  assert.equal(recipe.display.euCup, morphToCup(chestMorph));
  assert.deepEqual(recipe, recipeAt("persona", i));
  values.add(chestMorph);
}
assert.ok(values.size > 5000, "Insufficient recipe variation");
for (const [seed, index] of [["", 0], ["x", -1], ["x", 1.5]]) {
  assert.throws(() => recipeAt(seed, index), RangeError);
}

console.log("PASS", { samples: 10000, distinctChestValues: values.size, cupLabels: EU_CUPS.length });
