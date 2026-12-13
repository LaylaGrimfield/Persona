import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

// Keep the Pages project prefix in browser tests. Only its contents are published.
const site = "_site/Persona";
for (const path of ["src", "assets/base-a", "assets/mannequin"]) {
  mkdirSync(site + "/" + path, { recursive: true });
}

const reference = JSON.parse(readFileSync("assets/base-a/manifest.json", "utf8"));
const files = [
  "index.html", "reference.html", "inspector.html", "lab.html",
  "technical-inspector.html", "vector-studio.html",
  ...readdirSync("src").filter(file => file.endsWith(".mjs")).map(file => "src/" + file),
  "assets/studio.css", "assets/review.css", "assets/views.css",
  ...["front", "back", "side", "limbs", "face", "torso"].map(name => "assets/mannequin/" + name + ".png"),
  "assets/base-a/manifest.json",
  ...reference.layers.map(({ file }) => "assets/base-a/" + file),
];
for (const file of files) copyFileSync(file, site + "/" + file);
writeFileSync(site + "/.nojekyll", "");
writeFileSync(site + "/version.txt", (process.env.GITHUB_SHA ?? "local") + "\n");
