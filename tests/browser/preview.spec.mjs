import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures.mjs";

const counts = { front: 34, left: 25, right: 25, back: 20 };
const views = Object.keys(counts);
const turn = (page, view) => page.locator('#view [value="' + view + '"]').click();

test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#export")).toBeEnabled();
  await expect(page.locator("#status")).toHaveText("34 / 34 layers visible");
});

// Compare decoded RGBA values, not the browser's choice of PNG compression.
// Only a short digest per frame crosses the browser boundary during rendering.
async function frames(page, png) {
  return page.locator("#art").evaluate(async (canvas, encoded) => {
    let source = canvas;
    if (encoded) {
      source = new Image();
      source.src = "data:image/png;base64," + encoded;
      await source.decode();
    }
    const frame = document.createElement("canvas");
    frame.width = 800;
    frame.height = 2400;
    const ctx = frame.getContext("2d", { willReadFrequently: true });
    const result = [];
    for (let x = 0; x < source.width; x += frame.width) {
      ctx.clearRect(0, 0, frame.width, frame.height);
      ctx.drawImage(source, -x, 0);
      const rgba = ctx.getImageData(0, 0, frame.width, frame.height).data;
      const hash = await crypto.subtle.digest("SHA-256", rgba);
      result.push(Array.from(new Uint8Array(hash)));
    }
    return result;
  }, png?.toString("base64"));
}

async function checkExport(page, button, name, expected, saveTo) {
  const pending = page.waitForEvent("download");
  await page.locator(button).click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe("persona-base-a-" + name + ".png");
  const png = await readFile(await file.path());
  expect(png.readUInt32BE(16)).toBe(expected.length * 800);
  expect(png.readUInt32BE(20)).toBe(2400);
  expect(png[25]).toBe(6); // RGBA
  expect(await frames(page, png)).toEqual(expected);
  if (saveTo) await file.saveAs(saveTo);
}

test("all views, responsive controls and neutral sheet", async ({ page }, info) => {
  await page.screenshot({ path: info.outputPath("inspector.png"), fullPage: true });
  const expected = [];
  for (const view of views) {
    await turn(page, view);
    await expect(page.locator("#status")).toHaveText(counts[view] + " / " + counts[view] + " layers visible");
    await expect(page.locator("#art")).toHaveAttribute("aria-label", "Base A · " + view + " view");
    expected.push(...await frames(page));
  }
  expect(new Set(expected.map(String)).size).toBe(4);
  await checkExport(page, "#sheet", "four-views", expected,
    info.project.name === "desktop" ? info.outputPath("four-views.png") : undefined);
  await page.selectOption("#skin", "custom");
  await page.selectOption("#outfit", "both");
  for (const width of [320, 375, 539, 541, 720, 840, 1041, 1200, 1600]) {
    await page.setViewportSize({ width, height: 820 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

for (const limb of ["arm-left", "arm-right", "leg-left", "leg-right"]) {
  test(limb + " omission matches hiding its three layers in each view and PNG", async ({ page }, info) => {
    const [kind, side] = limb.split("-");
    const names = kind === "arm" ? ["Upper arm", "Forearm", "Hand"] : ["Thigh", "Lower leg", "Foot"];
    const suffix = side === "left" ? " L" : " R";
    const toggle = label => page.getByRole("button", { name: "Show " + label, exact: true });
    const expected = [];
    // Hide individual layers independently to establish the expected pixels.
    for (const name of names) await toggle(name + suffix).click();
    for (const view of views) {
      await turn(page, view);
      expected.push(...await frames(page));
    }
    await page.click("#all");
    await page.uncheck('#limbs [value="' + limb + '"]');
    for (const [index, view] of views.entries()) {
      await turn(page, view);
      await expect(page.locator(".tile.omitted")).toHaveCount(3);
      await expect(page.locator("#status")).toHaveText((counts[view] - 3) + " / " + counts[view] + " layers visible");
      for (const name of names) {
        await expect(toggle(name + suffix)).toBeDisabled();
        await expect(toggle(name + (side === "left" ? " R" : " L"))).toHaveAttribute("aria-pressed", "true");
      }
      expect(await frames(page), view).toEqual([expected[index]]);
    }
    const review = limb === "arm-left" && info.project.name === "desktop";
    await checkExport(page, "#sheet", "four-views", expected, review ? info.outputPath("without-left-arm.png") : undefined);
    await page.click("#reset");
    await expect(page.locator("#limbs input:checked")).toHaveCount(4);
    expect(await frames(page)).not.toEqual([expected[0]]);
  });
}

test("shoulder and hip joins release their overlap when either part is isolated", async ({ page }) => {
  const toggle = name => page.getByRole("button", { name: "Show " + name, exact: true }).click();
  for (const view of views) {
    await turn(page, view);
    const side = view === "right" ? "right" : "left";
    for (const [parent, child, kind] of [["Shoulders", "Upper arm", "arm"], ["Pelvis", "Thigh", "leg"]]) {
      const name = child + (side === "left" ? " L" : " R");
      const limb = page.locator('#limbs [value="' + kind + "-" + side + '"]');
      await page.click("#none");
      await toggle(parent);
      const parentOnly = await frames(page);
      await toggle(name);
      const joined = await frames(page);
      expect(joined, view + " " + name).not.toEqual(parentOnly);

      await page.getByRole("button", { name, exact: true }).click();
      await page.check("#solo");
      const childOnly = await frames(page);
      expect(childOnly).not.toEqual(joined);
      await limb.uncheck();
      expect(await frames(page)).toEqual(parentOnly);
      await limb.check();
      expect(await frames(page)).toEqual(joined);
      await toggle(parent);
      expect(await frames(page)).toEqual(childOnly);
    }
  }
});

test("AA–L morph persists across views and exports with a fitted top", async ({ page }) => {
  const cup = page.locator("#cup");
  const size = page.locator("#size");
  await expect(cup).toHaveValue("AA");
  await expect(size).toHaveValue("0");
  expect(await cup.locator("option").evaluateAll(options => options.map(o => o.value)))
    .toEqual(["AA", ..."ABCDEFGHIJKL"]);
  const initial = await frames(page);
  await page.selectOption("#skin", "custom");
  await page.locator("#customSkin").fill("#925137");
  await page.selectOption("#outfit", "top");
  await page.uncheck('[value="arm-left"]');

  const neutral = {};
  for (const view of views) {
    await turn(page, view);
    neutral[view] = await frames(page);
  }
  await turn(page, "front");
  await size.fill("50");
  await expect(cup).toHaveValue("F");
  const middle = await frames(page);
  expect(middle).not.toEqual(neutral.front);
  await cup.selectOption("L");
  // The added surface must blend across the sternum before the flat atlas
  // strip starts at y=536. The former triangular cut left this band empty.
  const chest = page.locator(".tile .select").filter({ hasText: /^Chest$/ }).locator("canvas");
  const continuous = await chest.evaluate(canvas => {
    const band = canvas.getContext("2d").getImageData(canvas.width / 2 - 20, 80, 40, 4);
    return band.data.every((byte, i) => i % 4 !== 3 || byte > 0);
  });
  expect(continuous).toBe(true);
  const expected = [];
  for (const view of views) {
    await turn(page, view);
    await expect(cup).toHaveValue("L");
    await expect(size).toHaveValue("100");
    const current = await frames(page);
    if (view === "back") expect(current).toEqual(neutral.back);
    else expect(current, view).not.toEqual(neutral[view]);
    if (view === "front") expect(current).not.toEqual(middle);
    expected.push(...current);
  }
  await checkExport(page, "#sheet", "four-views", expected);
  await page.click("#reset");
  await expect(cup).toHaveValue("AA");
  await expect(size).toHaveValue("0");
  expect(await frames(page)).toEqual(initial);
});

test("all 13 profile contours project progressively and the fitted top retains the mask", async ({ page }) => {
  await turn(page, "left");
  await page.locator(".tile .select").filter({ hasText: /^Chest$/ }).click();
  await page.check("#solo");
  const art = page.locator("#art");
  const silhouette = () => art.evaluate(canvas => {
    const { data } = canvas.getContext("2d").getImageData(0, 450, canvas.width, 340);
    const alpha = new Uint8Array(data.length / 4);
    let left = canvas.width;
    for (let i = 0; i < alpha.length; i++) {
      alpha[i] = data[4*i + 3];
      if (alpha[i] >= 128) left = Math.min(left, i % canvas.width);
    }
    return crypto.subtle.digest("SHA-256", alpha).then(hash => ({ left, hash: Array.from(new Uint8Array(hash)) }));
  });
  let previous = 800;
  for (const label of ["AA", ..."ABCDEFGHIJKL"]) {
    await page.selectOption("#cup", label);
    const current = await silhouette();
    expect(current.left, label).toBeLessThan(previous);
    expect(current.left, label).toBeGreaterThan(0);
    previous = current.left;
  }
  const skin = await silhouette();
  const original = await frames(page);
  await page.selectOption("#outfit", "top");
  expect(await silhouette()).toEqual(skin);
  const fitted = await frames(page);
  expect(fitted).not.toEqual(original);
  await checkExport(page, "#save", "left-chest", fitted);
  await page.click("#restore");
  await page.uncheck("#visible");
  const hidden = await frames(page);
  await page.selectOption("#cup", "AA");
  expect(await frames(page)).toEqual(hidden);
});

test("each hairstyle fits its transparent bounds in every view", async ({ page }) => {
  const issues = await page.evaluate(async views => {
    const { hairstyles, hairParts } = await import("./src/hair.mjs");
    const issues = [];
    for (const { id } of hairstyles) {
      for (const view of views) {
        const parts = hairParts(view, id, "#80729e");
        const label = id + " " + view;
        const left = parts.find(p => p.id === "hair-left");
        const right = parts.find(p => p.id === "hair-right");
        if (view === "left" || view === "right") {
          if ((view === "left") !== (left.depth > right.depth)) issues.push(label + " depth");
        } else if ((view === "front") !== (left.x > right.x)) issues.push(label + " side");
        for (const { image, id: layer, width, height } of parts) {
          const ctx = image.getContext("2d");
          const pixels = ctx.getImageData(0, 0, width, height).data;
          let painted = false;
          for (let i = 3; i < pixels.length; i += 4) {
            if (!pixels[i]) continue;
            painted = true;
            const x = (i >> 2) % width;
            if (!x || x === width - 1 || i < width * 4 || i >= (height - 1) * width * 4) {
              issues.push(label + " clipped " + layer);
              break;
            }
          }
          if (!painted) issues.push(label + " empty " + layer);
        }
      }
    }
    return issues;
  }, views);
  expect(issues).toEqual([]);
});

test("twelve hairstyles render distinctly and gallery layers carry through to PNG", async ({ page }, info) => {
  const style = page.locator("#hairstyle");
  await expect(style).toHaveValue("none");
  const groups = await style.locator("optgroup").evaluateAll(items =>
    items.map(group => [group.label, Array.from(group.children, option => option.value)]));
  expect(groups).toEqual([
    ["Short", ["pixie", "bob"]],
    ["Medium", ["lob", "shag", "curls", "pigtails"]],
    ["Long", ["hime", "ponytail", "waves", "braids"]],
    ["Extremely long", ["veil", "streamers"]],
  ]);
  const initial = await frames(page);
  const seen = new Set([String(initial)]);
  for (const id of groups.flatMap(([, ids]) => ids)) {
    await style.selectOption(id);
    const signature = String(await frames(page));
    expect(seen.has(signature), id).toBe(false);
    seen.add(signature);
  }

  await page.click("#styles");
  const gallery = page.locator("#hairGallery");
  await expect(gallery.locator("button[data-style]")).toHaveCount(12);
  await gallery.screenshot({ path: info.outputPath("hair-gallery.png") });
  await gallery.locator('[data-style="braids"]').click();
  await expect(gallery).toBeHidden();
  await expect(style).toHaveValue("braids");
  const original = await frames(page);
  await page.locator("#hairColor").fill("#2563ad");
  const dyed = await frames(page);
  expect(dyed).not.toEqual(original);
  await page.selectOption("#group", "hair");
  await page.getByRole("button", { name: "Side L", exact: true }).click();
  await page.check("#solo");
  await expect(page.locator("#status")).toHaveText("1 / 38 layers visible");
  await page.click("#restore");
  expect(await frames(page)).toEqual(dyed);
  await page.uncheck("#visible");
  expect(await frames(page)).not.toEqual(dyed);

  const expected = [];
  for (const view of views) {
    await turn(page, view);
    await expect(page.locator(".tile")).toHaveCount(4);
    await expect(page.locator("#status")).toHaveText((counts[view] + 3) + " / " + (counts[view] + 4) + " layers visible");
    expected.push(...await frames(page));
  }
  await checkExport(page, "#sheet", "four-views", expected);
  await style.selectOption("none");
  await expect(page.locator("#group")).toHaveValue("body");
  await turn(page, "front");
  expect(await frames(page)).toEqual(initial);
  await style.selectOption("veil");
  await page.click("#reset");
  await expect(style).toHaveValue("none");
  expect(await frames(page)).toEqual(initial);
});

test("the wardrobe lists 24 distinct outfits and supports transparent clothing", async ({ page }) => {
  const outfit = page.locator("#outfit");
  const ids = await outfit.locator("optgroup option").evaluateAll(options => options.map(o => o.value));
  expect(ids).toHaveLength(24);
  expect(new Set(["none", "top", "leggings", "both", ...ids]).size).toBe(28);
  const seen = new Set([String(await frames(page))]);
  for (const id of ids) {
    await outfit.selectOption(id);
    const signature = String(await frames(page));
    expect(seen.has(signature), id).toBe(false);
    seen.add(signature);
  }

  await outfit.selectOption("none");
  await page.uncheck('[value="arm-left"]');
  const base = await frames(page);
  await outfit.selectOption("tuxedo");
  const suit = await frames(page);
  expect(suit).not.toEqual(base);
  await page.selectOption("#group", "outfit");
  await expect(page.getByRole("button", { name: "Show Sleeve L", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Show Sleeve R", exact: true })).toBeEnabled();
  await page.locator("#outfitAlpha").fill("50");
  const partial = await frames(page);
  expect(partial).not.toEqual(base);
  expect(partial).not.toEqual(suit);
  await page.locator("#outfitAlpha").fill("0");
  expect(await frames(page)).toEqual(base);
  await outfit.selectOption("none");
  await expect(page.locator("#group")).toHaveValue("body");
});

test("gallery sundress retains tint and character settings in the four-view PNG", async ({ page }, info) => {
  const initial = await frames(page);
  await page.click("#wardrobe");
  const gallery = page.locator("#outfitGallery");
  await expect(gallery.locator("button[data-outfit]")).toHaveCount(24);
  await gallery.screenshot({ path: info.outputPath("outfit-gallery.png") });
  await gallery.getByRole("button", { name: "Dresses", exact: true }).click();
  await expect(gallery.locator("button[data-outfit]:visible")).toHaveCount(6);
  await gallery.locator('[data-outfit="sundress"]').click();
  await expect(gallery).toBeHidden();
  await expect(page.locator("#outfit")).toHaveValue("sundress");
  await page.selectOption("#cup", "L");
  await page.selectOption("#hairstyle", "lob");
  await page.uncheck('[value="arm-left"]');
  await page.uncheck('[value="leg-left"]');
  await page.selectOption("#group", "outfit");
  const original = await frames(page);
  await page.locator("#tint").fill("#6c318e");
  expect(await frames(page)).not.toEqual(original);

  const expected = [];
  for (const view of views) {
    await turn(page, view);
    await expect(page.locator("#outfit")).toHaveValue("sundress");
    await expect(page.getByRole("button", { name: "Show Shoe L", exact: true })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Show Shoe R", exact: true })).toBeEnabled();
    await expect(page.locator("#tint")).toHaveValue("#6c318e");
    await expect(page.locator("#cup")).toHaveValue("L");
    await expect(page.locator("#hairstyle")).toHaveValue("lob");
    await expect(page.locator('[value="arm-left"]')).not.toBeChecked();
    expected.push(...await frames(page));
  }
  await checkExport(page, "#sheet", "four-views", expected);
  await page.click("#reset");
  await expect(page.locator("#outfit")).toHaveValue("none");
  expect(await frames(page)).toEqual(initial);
});

test("solo, inspection, restore and transparent exports exclude guides", async ({ page }) => {
  await page.selectOption("#skin", "custom");
  await page.locator("#customSkin").fill("#925137");
  await page.selectOption("#outfit", "both");
  await page.locator("#tint").fill("#3d8496");
  await page.locator("#outfitAlpha").fill("65");
  await page.uncheck('[value="arm-left"]');
  const expected = [];
  for (const view of views) {
    await turn(page, view);
    expected.push(...await frames(page));
  }
  await turn(page, "front");
  await page.getByRole("button", { name: "Upper arm R", exact: true }).click();
  await page.check("#solo");
  await expect(page.locator("#status")).toHaveText("1 / 34 layers visible");
  await page.click("#inspect");
  await expect(page.locator("#inspection")).toBeVisible();
  expect(await page.locator("#pixels canvas").evaluate(canvas => canvas.toDataURL()))
    .toBe(await page.locator("#detail canvas").evaluate(canvas => canvas.toDataURL()));
  await page.getByRole("button", { name: "Close" }).click();
  const solo = await frames(page);
  await page.check("#checker");
  await page.check("#highlight");
  await checkExport(page, "#save", "front-upper-arm-right", solo);
  await page.click("#restore");
  await checkExport(page, "#export", "front-visible", [expected[0]]);
  await checkExport(page, "#sheet", "four-views", expected);
  await page.click("#none");
  await turn(page, "back");
  await expect(page.locator("#export")).toBeDisabled();
  await expect(page.locator("#sheet")).toBeDisabled();
  await page.click("#all");
  await expect(page.locator("#status")).toHaveText("17 / 20 layers visible");
});
