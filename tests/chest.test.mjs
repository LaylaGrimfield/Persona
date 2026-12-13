import assert from "node:assert/strict";
import test from "node:test";
import { chestShape, chestSurface } from "../src/chest.mjs";
import { EU_CUPS, cupToMorph } from "../src/recipes.mjs";

test("the AA atlas and back projection never receive added chest geometry", () => {
  for (const view of ["front", "left", "right", "back"]) assert.equal(chestSurface(view, 0), null);
  for (const cup of EU_CUPS) assert.equal(chestSurface("back", cupToMorph(cup)), null);
  for (const size of [-1, 101, Infinity, NaN, "L"]) assert.throws(() => chestShape(size), RangeError);
});

test("registered chest landmarks grow continuously within the projection bounds", () => {
  const neutral = chestShape(0);
  assert.equal(neutral.projection, 0);
  let previous = neutral;
  for (let i = 1; i <= 1000; i++) {
    const next = chestShape(i / 10);
    for (const field of ["span", "projection", "apex", "bottom"]) {
      const delta = next[field] - previous[field];
      assert.ok(delta > 0 && delta < 0.25, field + " discontinuity at " + i);
    }
    assert.ok(next.span < 242 && 258 - next.projection > 14);
    assert.ok(next.apex < next.bottom && next.bottom < 790);
    previous = next;
  }
  assert.equal(previous.projection, 182);
  assert.equal(previous.bottom, 770);
});
