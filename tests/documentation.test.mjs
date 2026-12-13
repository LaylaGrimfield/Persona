import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import test from "node:test";

test("local documentation links resolve to files and section headings", () => {
  const sources = [".", "docs", "assets/base-a", "assets/mannequin", ".github"];
  for (const dir of sources) {
    for (const name of readdirSync(dir).filter(name => name.endsWith(".md"))) {
      const file = join(dir, name);
      const markdown = readFileSync(file, "utf8");
      for (const [, href] of markdown.matchAll(/\]\(([^)\s]+)\)/g)) {
        if (/^(?:[a-z]+:|\/\/)/i.test(href)) continue;
        const [path, anchor] = href.split("#");
        const target = path ? resolve(dirname(file), decodeURIComponent(path)) : file;
        assert.ok(existsSync(target), file + " → " + href);
        if (!anchor || !target.endsWith(".md")) continue;
        const headings = readFileSync(target, "utf8").matchAll(/^#{1,6}\s+(.+)$/gm);
        const ids = Array.from(headings, ([, title]) =>
          title.toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, "").replaceAll(" ", "-"));
        assert.ok(ids.includes(decodeURIComponent(anchor)), file + " → " + href);
      }
    }
  }
});
