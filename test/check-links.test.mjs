import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../scripts/check-links.sh", import.meta.url));

test("check-links.sh names the broken link", () => {
  const dir = mkdtempSync(join(tmpdir(), "check-links-"));
  try {
    mkdirSync(join(dir, "build"));
    writeFileSync(join(dir, "build", "index.html"), '<a href="/missing">missing</a>');
    const { status, stdout } = spawnSync("bash", [script], {
      cwd: dir,
      encoding: "utf8",
      env: { ...process.env, LINK_CHECK_PORT: "3917" },
    });
    assert.equal(status, 1, stdout);
    assert.match(stdout, /status=404 state=BROKEN url=\S+\/missing/);
    assert.doesNotMatch(stdout, /state=OK/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
