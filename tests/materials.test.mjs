import assert from "node:assert/strict";
import test from "node:test";
import { partsFor, views } from "../src/base-a.mjs";
import { defaults, grayWeight, paint, palette, skinTones } from "../src/materials.mjs";

const skin = "#935638";
const outfit = { region: "both", color: "#227d99", alpha: 1 };
const colors = palette({ skin, outfit: defaults.outfit });
const peach = [250,225,216,255];
const gray = [200,200,200,255];

function pixel(part, original, table = colors) {
  const rgba = new Uint8ClampedArray(original);
  paint(rgba, 1, part, table);
  return [...rgba];
}

test("all views start with one skin tone and keep facial details independent", () => {
  assert.equal(defaults.outfit.region, "none");
  const original = palette(defaults);
  for (const part of views.flatMap(partsFor)) {
    if (part.group === "face" && !part.id.startsWith("ear-")) {
      assert.deepEqual(pixel(part, [45,80,87,130]), [45,80,87,130]);
      continue;
    }
    assert.equal(part.surface, "skin", part.id);
    const raw = /^(head|ear-|hand-)/.test(part.id) ? peach : gray;
    assert.deepEqual(pixel(part, raw, original), peach, part.id);
    assert.deepEqual(pixel(part, raw), [147,86,56,255], part.id);
  }
});

test("each preset recolors both source palettes to the same midtone", () => {
  assert.equal(new Set(skinTones.map(([, color]) => color)).size, 7);
  for (const [label, color] of skinTones) {
    assert.match(color, /^#[0-9a-f]{6}$/);
    const table = palette({ ...defaults, skin: color });
    const target = [...Buffer.from(color.slice(1), "hex"), 255];
    assert.deepEqual(pixel({ surface: "skin", tone: "gray" }, gray, table), target, label);
    assert.deepEqual(pixel({ surface: "skin", tone: "peach" }, peach, table), target, label);
  }
});

test("hand and forearm use identical shading weights in their overlap", () => {
  for (const view of views) {
    const parts = partsFor(view);
    for (const side of ["left", "right"]) {
      const arm = parts.find(p => p.id === "forearm-" + side);
      const hand = parts.find(p => p.id === "hand-" + side);
      const start = hand.source[1];
      const end = arm.source[1] + arm.source[3];
      assert.ok(end > start);
      for (let y = start; y < end; y++) {
        const sample = (p, warmth) => grayWeight(p, y - p.source[1], 200 + warmth, 200);
        assert.equal(sample(hand, 0), 1);
        assert.equal(sample(hand, 30), 0);
        assert.ok(sample(hand, 13) > 0 && sample(hand, 13) < 1);
        assert.equal(sample(hand, 13), sample(arm, 13));
      }
      assert.equal(grayWeight(hand, 20, 200, 200), 0);
      assert.equal(grayWeight(arm, 100, 230, 200), 1);
    }
  }
});

test("outfit masks cover only the selected regions in all four views", () => {
  for (const region of ["none", "top", "leggings", "both"]) {
    const table = palette({ skin, outfit: { ...outfit, region } });
    for (const part of views.flatMap(partsFor).filter(p => p.surface === "skin")) {
      const top = /^(shoulders|chest|abdomen|upper-arm-|forearm-)/.test(part.id);
      const leggings = /^(pelvis|thigh-|shin-)/.test(part.id);
      const covered = (top && ["top", "both"].includes(region))
        || (leggings && ["leggings", "both"].includes(region));
      const raw = /^(head|ear-|hand-)/.test(part.id) ? peach : gray;
      const expected = covered ? [34,125,153,255] : [147,86,56,255];
      assert.deepEqual(pixel(part, raw, table), expected, region + " " + part.id);
    }
  }
});

test("overlay opacity mixes the selected colors without changing silhouette alpha", () => {
  const part = { surface: "skin", tone: "gray", outfitRegion: "top" };
  const clear = palette({ skin, outfit: { ...outfit, alpha: 0 } });
  const half = palette({ skin, outfit: { ...outfit, alpha: 0.5 } });
  assert.deepEqual(pixel(part, gray, clear), pixel(part, gray));
  assert.deepEqual(pixel(part, gray, half), [90,106,104,255]);
  for (const alpha of [0,1,77,160,253,255]) {
    const edge = [221,197,196,alpha];
    assert.equal(pixel(part, edge, half)[3], alpha);
    assert.equal(pixel(part, edge)[3], alpha);
  }
  assert.ok(pixel(part, [154,145,128,255])[0] < pixel(part, gray)[0]);
  assert.deepEqual(pixel(part, [0,0,0,0], half), [0,0,0,0]);
});
