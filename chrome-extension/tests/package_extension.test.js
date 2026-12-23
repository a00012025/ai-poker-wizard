const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");

const repoRoot = path.resolve(__dirname, "..", "..");

test("extension package includes content scripts and the complete side panel", () => {
  const archive = execFileSync(
    "bash",
    [path.join(repoRoot, "scripts", "package_extension.sh")],
    { cwd: repoRoot, encoding: "utf8" },
  ).trim();
  const packagedFiles = execFileSync(
    "unzip",
    ["-Z1", archive],
    { encoding: "utf8" },
  ).trim().split("\n");

  assert.ok(packagedFiles.includes("content.js"));
  assert.ok(packagedFiles.includes("page_session.js"));
  const read = file => execFileSync("unzip", ["-p", archive, file], { encoding: "utf8" });
  const manifest = JSON.parse(read("manifest.json"));
  const popup = read(manifest.action.default_popup);
  assert.doesNotMatch(popup, /settoken/i);
  assert.match(popup, /id="sync-button"/);
  for (const permission of ["clipboardWrite", "scripting"]) {
    assert.ok(!manifest.permissions.includes(permission), permission);
  }
  for (const page of [popup, read(manifest.side_panel.default_path)]) {
    for (const [, file] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^https?:\/\//.test(file)) continue;
      assert.ok(packagedFiles.includes(file), file);
    }
  }
  for (const cssFile of ["popup.css", "panel.css"]) {
    const css = read(cssFile);
    for (const [, asset] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      assert.ok(packagedFiles.includes(asset), asset);
    }
  }
  assert.ok(packagedFiles.includes("fonts/cinzel.woff2"));
  assert.ok(packagedFiles.includes("fonts/Cinzel-OFL.txt"));
});
