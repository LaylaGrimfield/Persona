import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures.mjs";

test("the legacy inspector opens the modular asset grid", async ({ page }) => {
  await page.goto("inspector.html", { waitUntil: "commit" });
  await expect(page).toHaveURL(/\/index\.html#layers$/);
  await expect(page.locator("#layers .tile")).toHaveCount(18);
  await expect(page.locator("#export")).toBeEnabled();
});

test("reference layers can be isolated, restored and downloaded intact", async ({ page }) => {
  await page.goto("reference.html");
  const visible = page.locator("#art img:visible");
  await expect(visible).toHaveCount(18);
  await page.getByRole("button", { name: /^Solo Head/ }).click();
  await expect(visible).toHaveCount(1);
  await expect(visible).toHaveAttribute("data-part", "head");
  await page.locator("#restore").click();
  await expect(visible).toHaveCount(18);
  await page.locator("#none").click();
  await expect(visible).toHaveCount(0);
  await expect(page.locator("#export")).toBeDisabled();

  const pending = page.waitForEvent("download");
  await page.locator('a[download="head.png"]').click();
  const file = await pending;
  const source = await readFile(new URL("../../assets/base-a/head.png", import.meta.url));
  expect((await readFile(await file.path())).equals(source)).toBe(true);
});

test("an incomplete manifest never enables reference exports", async ({ page }) => {
  await page.route("**/base-a/manifest.json", route => route.fulfill({ json: { layers: [] } }));
  await page.goto("reference.html");
  await expect(page.locator("#status")).toContainText("Artwork could not load");
  await expect(page.locator("#art img")).toHaveCount(0);
  await expect(page.locator("#export")).toBeDisabled();
});

for (const route of ["lab.html", "technical-inspector.html", "vector-studio.html"]) {
  test(route + " changes the rendered morph and restores neutral geometry", async ({ page }) => {
    await page.goto(route);
    const cup = page.locator("#cup");
    const stage = page.locator("#stage");
    await expect(cup).toHaveValue("AA");
    await expect(stage.locator("path").first()).toBeAttached();
    const neutral = await stage.innerHTML();

    await cup.selectOption("L");
    await expect(page.locator("#size")).toHaveValue("100");
    expect(await stage.innerHTML()).not.toBe(neutral);
    await page.locator("#reset").click();
    await expect(cup).toHaveValue("AA");
    await expect(page.locator("#size")).toHaveValue("0");
    expect(await stage.innerHTML()).toBe(neutral);
  });
}
