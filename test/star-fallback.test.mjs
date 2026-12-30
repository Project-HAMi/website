import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("navbar and homepage fall back to the same star count", () => {
  const navbar = read("src/components/gitHubButton.js").match(/STAR_FALLBACK = "([\d,]+)"/)[1];
  const home = read("src/pages/index.js").match(/setStarsCount\] = useState\((\d+)\)/)[1];
  assert.equal(navbar, "5,700");
  assert.equal(home, "5700");
});
