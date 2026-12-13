import assert from "node:assert/strict";
import test from "node:test";
import { blendJoint } from "../src/joins.mjs";
import { defaults, paint, palette } from "../src/materials.mjs";

test("shoulder and hip masks mirror exactly and reach full coverage without reversing", () => {
  const width = 25, height = 145;
  const alpha = (data, x, y) => data[(y * width + x) * 4 + 3];
  for (let cell = 0; cell < 6; cell++) {
    const original = new Uint8ClampedArray(width * height * 4).fill(210);
    const mirrored = original.slice();
    blendJoint(original, width, { cell, flip: false });
    blendJoint(mirrored, width, { cell, flip: true });
    for (let x = 0; x < width; x++) {
      assert.equal(alpha(original, x, 0), 0);
      assert.equal(alpha(original, x, height - 1), 210);
      for (let y = 1; y < height; y++) {
        const value = alpha(original, x, y);
        assert.equal(value, alpha(mirrored, width - x - 1, y));
        assert.ok(value >= alpha(original, x, y - 1));
      }
    }
    if (cell === 3) {
      // The outside front hip is already joined when the inner edge starts.
      assert.equal(alpha(original, 1, 66), 210);
      assert.equal(alpha(original, width - 2, 66), 0);
    }
  }
});

test("shared wrist shading removes the source stripe and preserves alpha and sleeve color", () => {
  const width = 45;
  for (const cell of [0, 1, 2]) {
    const edge = cell === 1 ? 827 : 822;
    const sample = (start, region, colors) => {
      const row = edge - start;
      const pixels = new Uint8ClampedArray(width * 12 * 4);
      for (let y = 0; y < 12; y++) {
        for (let x = 1; x < width - 1; x++) {
          const gray = y === row ? 116 : 200;
          pixels.set([gray, gray, gray, 253], (y * width + x) * 4);
        }
      }
      paint(pixels, width, { surface: "skin", tone: "wrist", cell, source: [0, start], outfitRegion: region }, colors);
      const line = pixels.slice(row * width * 4, (row + 1) * width * 4);
      assert.equal(line[3], 0);
      assert.equal(line[7], 253);
      const outline = new Uint8ClampedArray([116, 116, 116, 253]);
      paint(outline, 1, { surface: "skin", tone: "gray", outfitRegion: region }, colors);
      assert.deepEqual(line.slice(4, 8), outline);
      const center = 22 * 4;
      return [...line.slice(center, center + 4)];
    };
    const colors = palette(defaults);
    const bare = sample(edge - 10, "top", colors);
    assert.ok(bare[0] > 230);
    assert.deepEqual(bare, sample(edge - 2, null, colors));
    const top = palette({ ...defaults, outfit: { ...defaults.outfit, region: "top" } });
    assert.notDeepEqual(sample(edge - 10, "top", top), bare);
  }
});
