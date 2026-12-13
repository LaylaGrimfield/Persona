import { expect, test } from "./fixtures.mjs";

test("skin presets, custom picker, outfit coverage and reset", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#export")).toBeEnabled();
  await expect(page.locator("#skin")).toHaveValue("#fae1d8");
  await expect(page.locator("#outfit")).toHaveValue("none");
  await expect(page.locator("#customSkin")).toBeHidden();
  await expect(page.locator("#outfitControls")).toBeHidden();
  await expect(page.locator("#materials fieldset").first().locator("input[type=range]")).toHaveCount(0);

  const samples = () => page.locator("#art").evaluate(canvas => {
    const ctx = canvas.getContext("2d");
    // Head, chest, pelvis, lower leg, hand and background.
    return [[400,130],[400,600],[400,930],[260,1630],[95,1230],[0,0]]
      .map(([x,y]) => [...ctx.getImageData(x,y,1,1).data]);
  });
  const original = await samples();
  expect(original.at(-1)[3]).toBe(0);
  const options = await page.locator("#skin option").evaluateAll(items => items.map(item => item.value));
  expect(options).toHaveLength(8);
  for (const tone of options.filter(value => value !== "custom")) {
    await page.selectOption("#skin", tone);
    const pixels = await samples();
    for (const point of [0,1]) {
      const expected = Buffer.from(tone.slice(1), "hex");
      for (const channel of [0,1,2]) {
        expect(Math.abs(pixels[point][channel] - expected[channel])).toBeLessThan(9);
      }
    }
    expect(pixels.map(p => p[3])).toEqual(original.map(p => p[3]));
  }
  await page.selectOption("#skin", "custom");
  await page.locator("#customSkin").fill("#925137");
  const skin = await samples();
  for (const i of [0,1,2,3,4]) expect(skin[i]).not.toEqual(original[i]);

  for (const [region, covered] of [["top", [1]], ["leggings", [2,3]], ["both", [1,2,3]]]) {
    await page.selectOption("#outfit", region);
    await page.locator("#tint").fill("#3d8496");
    for (const opacity of [0,50,100]) {
      await page.locator("#outfitAlpha").fill(String(opacity));
      const pixels = await samples();
      for (const [i, pixel] of pixels.entries()) {
        expect(pixel[3]).toBe(skin[i][3]);
        if (opacity && covered.includes(i)) expect(pixel).not.toEqual(skin[i]);
        else expect(pixel).toEqual(skin[i]);
      }
    }
  }
  await page.click("#reset");
  await expect(page.locator("#skin")).toHaveValue("#fae1d8");
  await expect(page.locator("#outfit")).toHaveValue("none");
  await expect(page.locator("#customSkin")).toBeHidden();
  expect(await samples()).toEqual(original);
});
