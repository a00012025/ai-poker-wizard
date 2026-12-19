import test from "node:test";
import assert from "node:assert/strict";
import {bundleSite} from "./bundle-site.mjs";

const {default: site} = await import("data:text/javascript;base64," + Buffer.from(await bundleSite()).toString("base64"));

const open = (path, method = "GET") => site.fetch(new Request("https://ai-poker-wizard.app" + path, { method }));

test("install page leads to the correct release, pairing and public policies", async () => {
  const page = await open("/");
  const html = await page.text();
  assert.equal(page.status, 200);
  for (const url of [
    "https://github.com/a00012025/ai-poker-wizard/releases/tag/ext-v3.0.3",
    "https://t.me/ai_poker_wizard_bot", "/privacy", "/support"
  ]) assert.ok(html.includes(`href="${url}"`));
  assert.match(html, /\/pair/);
});

test("policy and support are distinct, publicly readable documents without tracking scripts", async () => {
  for (const [path, markers] of [
    ["/privacy", ["Auth0", "review:read", "Supabase", "OpenAI", "Cloudflare", "Telegram", "/logout", "GTOW", "自動開啟", "/schedule on", "/schedule off"]],
    ["/support/", ["ChatGPT", "https://github.com/a00012025/ai-poker-wizard/issues", "/revoke", "/pair"]],
  ]) {
    const page = await open(path + "?ignored=private-marker");
    assert.equal(page.status, 200);
    assert.match(page.headers.get("content-type"), /text\/html.*utf-8/i);
    assert.equal(page.headers.get("set-cookie"), null);
    const html = await page.text();
    assert.doesNotMatch(html, /<script|private-marker/i);
    for (const marker of markers) assert.ok(html.includes(marker), marker);
  }
});

test("unknown paths, non-reading methods and HEAD have distinct responses", async () => {
  assert.equal((await open("/token")).status, 404);
  assert.equal((await open("/constructor")).status, 404);
  assert.equal((await open("/privacy", "POST")).status, 405);
  const page = await open("/support", "HEAD");
  assert.equal(page.status, 200);
  assert.equal(await page.text(), "");
});

test("login and website share a public PNG that the site's policy permits", async () => {
  const page = await open("/");
  assert.match(page.headers.get("content-security-policy"), /img-src 'self'/);
  const html = await page.text();
  assert.match(html, /<img [^>]*src="\/logo.png"/);
  assert.match(html, /rel="icon" [^>]*href="\/logo.png"/);
  const logo = await open("/logo.png");
  assert.equal(logo.status, 200);
  assert.equal(logo.headers.get("content-type"), "image/png");
  const bytes = Buffer.from(await logo.arrayBuffer());
  assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(bytes.readUInt32BE(16), bytes.readUInt32BE(20));
  assert.ok(bytes.readUInt32BE(16) >= 128);
  assert.equal((await open("/logo.png", "HEAD")).status, 200);
  assert.equal((await open("/logo.png", "POST")).status, 405);
});
