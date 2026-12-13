import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { atlases, canvasSize, partsFor, views, visibleParts } from "../src/base-a.mjs";

const sides = ["left", "right"];
const core = ["head", "neck", "shoulders", "chest", "abdomen", "pelvis"];
const limbs = { arm: ["upper-arm", "forearm", "hand"], leg: ["thigh", "shin", "foot"] };
const eyes = ["sclera", "iris", "upper-lash", "lower-lash", "crease", "brow"];
const ids = parts => parts.map(part => part.id);

test("Base A has four views and valid source rectangles on transparent sheets", () => {
  assert.deepEqual([...views].sort(), ["back", "front", "left", "right"]);
  assert.throws(() => partsFor("unknown"), RangeError);
  assert.equal(canvasSize.length, 2);
  assert.ok(canvasSize.every(n => Number.isInteger(n) && n > 0));
  assert.deepEqual(Object.keys(atlases).sort(), ["back", "face", "front", "limbs", "side", "torso"]);
  const bindings = views.flatMap(partsFor);
  for (const [sheet, cells] of Object.entries(atlases)) {
    const png = readFileSync(new URL(`../assets/mannequin/${sheet}.png`, import.meta.url));
    assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", sheet);
    assert.equal(png.toString("ascii", 12, 16), "IHDR", sheet);
    const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
    assert.equal(png[25], 6, sheet + " must be RGBA");
    for (const [i, cell] of cells.entries()) {
      assert.ok(bindings.some(p => p.sheet === sheet && p.cell === i), `unbound ${sheet} cell ${i}`);
      const [x, y, w, h] = cell;
      assert.ok(cell.every(Number.isInteger) && x >= 0 && y >= 0 && w > 0 && h > 0
        && x + w <= width && y + h <= height, `${sheet} cell ${i} outside ${width} × ${height}`);
    }
  }
});

for (const view of ["front", "back", "left", "right"]) {
  const profile = sides.includes(view);
  const parts = partsFor(view);
  const byId = Object.fromEntries(parts.map(part => [part.id, part]));
  const draw = (state = {}) => visibleParts(parts, { omitted: new Set(), hidden: new Set(), ...state });
  const order = ids(draw());

  test(view + " has repeatable, finite placements and the correct visible face", () => {
    assert.deepEqual(parts, partsFor(view));
    assert.equal(new Set(ids(parts)).size, parts.length);
    assert.deepEqual([...order].sort(), ids(parts).sort());
    const [w, h] = canvasSize;
    for (const { id, sheet, cell, x, y, width, height, angle, depth } of parts) {
      assert.ok(Number.isInteger(cell) && atlases[sheet]?.[cell], id);
      assert.ok([x, y, width, height, angle, depth].every(Number.isFinite), id);
      assert.ok(width > 0 && height > 0 && x >= 0 && x < w && y >= 0 && y < h, id);
    }
    for (const id of core) assert.equal(byId[id].sheet, id === "head" ? (profile ? "side" : view) : "torso");
    const face = view === "front" ? ["nose", "mouth"] : [];
    for (const side of profile ? [view] : sides) {
      face.push("ear-" + side);
      if (view === "back") continue;
      face.push(...eyes.map(id => id + "-" + side));
      const stack = ["head", "sclera-" + side, "iris-" + side, "upper-lash-" + side];
      assert.deepEqual(order.filter(id => stack.includes(id)), stack);
      if (profile) {
        const facing = byId["iris-" + side].x - byId["ear-" + side].x;
        assert.ok(view === "left" ? facing < 0 : facing > 0, "profile faces the wrong way");
      }
    }
    assert.deepEqual(ids(parts.filter(p => p.group === "face")).sort(), face.sort());
    for (const id of face) assert.equal(byId[id].sheet, "face");
  });

  test(view + " preserves anatomical sides and orders occluded limbs behind the near side", () => {
    const paired = Object.values(limbs).flat();
    if (!profile) paired.push("ear");
    if (view === "front") paired.push(...eyes);
    for (const item of paired) {
      const left = byId[item + "-left"], right = byId[item + "-right"];
      if (!profile) {
        const [screenLeft, screenRight] = view === "front" ? [right, left] : [left, right];
        assert.ok(screenLeft.x < canvasSize[0] / 2 && screenRight.x > canvasSize[0] / 2, item);
        assert.notEqual(left.flip, right.flip);
      } else {
        const [near, far] = view === "left" ? [left, right] : [right, left];
        assert.equal(near.far, false);
        assert.equal(far.far, true);
        assert.ok(order.indexOf(far.id) < order.indexOf(near.id), item);
        if (limbs.arm.includes(item)) {
          assert.ok(order.indexOf(far.id) < order.indexOf("chest"));
          assert.ok(order.indexOf("chest") < order.indexOf(near.id));
        }
      }
    }
  });

  test(view + " omits entire limbs while keeping the opposite side independently available", () => {
    for (const [kind, items] of Object.entries(limbs)) {
      for (const side of sides) {
        const limb = kind + "-" + side;
        const omitted = new Set([limb]);
        const removed = items.map(item => item + "-" + side);
        assert.deepEqual(ids(draw({ omitted })), order.filter(id => !removed.includes(id)));
        const other = side === "left" ? "right" : "left";
        for (const item of items) {
          const solo = item + "-" + other;
          assert.deepEqual(ids(draw({ omitted, solo })), [solo]);
        }
        for (const solo of removed) {
          assert.equal(byId[solo].side, side);
          assert.equal(byId[solo].limb, limb);
          assert.deepEqual(ids(draw({ solo })), [solo]);
          assert.deepEqual(draw({ omitted, solo }), []);
          assert.deepEqual(ids(draw({ hidden: new Set([solo]) })), order.filter(id => id !== solo));
        }
      }
    }
    assert.deepEqual(ids(draw()), order);
  });
}

test("every registered region stays inside its source and overlaps its neighbors on one axis", () => {
  for (const view of views) {
    const parts = partsFor(view);
    const byId = Object.fromEntries(parts.map(part => [part.id, part]));
    for (const part of parts.filter(p => p.source)) {
      const [x,y,w,h] = part.source;
      const [u,v,width,height] = atlases[part.sheet][part.cell];
      assert.ok(x >= u && y >= v && w > 0 && h > 0 && x+w <= u+width && y+h <= v+height, part.id);
    }
    const chains = [core.slice(1)];
    for (const side of sides) {
      for (const chain of Object.values(limbs)) chains.push(chain.map(id => id + "-" + side));
    }
    for (const chain of chains) {
      for (let i = 1; i < chain.length; i++) {
        const a = byId[chain[i-1]], b = byId[chain[i]];
        const joint = view + " " + a.id + " to " + b.id;
        for (const field of ["sheet", "cell", "flip", "angle", "width"]) assert.equal(a[field], b[field], joint);
        const angle = a.angle * Math.PI / 180;
        const dx = b.x - a.x, dy = b.y - a.y;
        const across = dx * Math.cos(angle) + dy * Math.sin(angle);
        const along = dy * Math.cos(angle) - dx * Math.sin(angle);
        assert.ok(Math.abs(across) < 0.01, joint + " shifted off axis");
        assert.ok(along > 0 && along < a.height, joint + " lost its canvas overlap");
        if (b.limb) {
          assert.equal(b.overlap.id, a.id);
          assert.ok(Math.abs(a.height - along - b.overlap.height) < .01, joint);
          assert.ok(b.overlap.height >= 1 && b.overlap.height < b.height);
        }
        assert.ok(a.source[1] + a.source[3] > b.source[1], joint + " lost its source overlap");
      }
    }
  }
});

test("front and profile eye layers share the reference eye line", () => {
  const centerY = part => part.y + part.height / 2;
  for (const view of ["front", "left", "right"]) {
    const parts = Object.fromEntries(partsFor(view).map(part => [part.id, part]));
    for (const side of view === "front" ? sides : [view]) {
      const feature = id => parts[id + "-" + side];
      const eye = centerY(feature("iris"));
      const ratio = (eye - parts.head.y) / parts.head.height;
      assert.ok(Math.abs(ratio - 0.60) < 0.01, view + " eye line");
      assert.ok(Math.abs(eye - centerY(feature("sclera"))) <= 1);
      const order = ["brow", "crease", "upper-lash", "iris", "lower-lash"].map(id => centerY(feature(id)));
      assert.deepEqual(order, [...order].sort((a,b) => a - b));
      assert.ok(Math.abs(eye - feature("ear").y - 17) <= 2);
    }
  }
});
