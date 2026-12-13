import { relative } from "node:path";
import { readFile, readdir } from "node:fs/promises";
import { expect, test } from "./fixtures.mjs";

test("the staged Pages site serves only runtime files and preserves their bytes", async ({ request }) => {
  const manifest = JSON.parse(await readFile("assets/base-a/manifest.json", "utf8"));
  expect(manifest.layers).toHaveLength(18);
  const files = [
    "index.html", "reference.html", "lab.html", "inspector.html", "technical-inspector.html", "vector-studio.html",
    "assets/base-a/manifest.json", ...manifest.layers.map(layer => "assets/base-a/" + layer.file),
    ...["front", "side", "back", "face", "limbs", "torso"].map(name => "assets/mannequin/" + name + ".png"),
    ...["review", "studio", "views"].map(name => "assets/" + name + ".css"),
    ...(await readdir("src")).filter(file => file.endsWith(".mjs")).map(file => "src/" + file),
  ];
  const entries = await readdir("_site/Persona", { recursive: true, withFileTypes: true });
  const published = entries.filter(entry => !entry.isDirectory()).map(entry =>
    relative("_site/Persona", entry.parentPath + "/" + entry.name));
  expect(published.sort()).toEqual([...files, "version.txt", ".nojekyll"].sort());
  for (const file of files) {
    const response = await request.get(file === "index.html" ? "./" : file);
    expect(response.status(), file).toBe(200);
    expect((await response.body()).equals(await readFile(file)), file).toBe(true);
    await response.dispose();
  }
  expect((await (await request.get("version.txt")).text()).trim()).toBe(process.env.GITHUB_SHA ?? "local");
});
