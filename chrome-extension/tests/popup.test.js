const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");

function element() {
  return {
    classList: { toggle() {} },
    addEventListener(type, callback) { this.listeners[type] = callback; },
    listeners: {},
    textContent: "",
    value: "",
  };
}

test("pairing submits with a 12-character code without a consent gate", async () => {
  const popupHtml = fs.readFileSync(path.join(__dirname, "..", "popup.html"), "utf8");
  assert.doesNotMatch(popupHtml, /id="consent"|隱私權政策|我同意將本人 GTO Wizard/);

  const nodes = {};
  const messages = [];
  const context = {
    chrome: { runtime: { onMessage:{addListener() {}}, sendMessage(msg, cb) {
      messages.push(msg.type); cb({ok:true,result:{}});
    }}},
    document: { querySelector(sel) { return nodes[sel] ||= element(); }},
    navigator:{ platform:"Test" }, Intl, setTimeout,
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..","popup.js"),"utf8"),context);
  nodes["#pair-code"].value = "ABCD-EFGH";
  await nodes["#pair-button"].listeners.click();
  assert.ok(!messages.includes("PAIR_DEVICE"));
  nodes["#pair-code"].value = "ABCD-EFGH-JKLM";
  await nodes["#pair-button"].listeners.click();
  assert.ok(messages.includes("PAIR_DEVICE"));
});

test("manual sync explains when the server kept its session", async () => {
  const nodes = {};
  const context = {
    chrome: { runtime: { onMessage: { addListener() {} }, sendMessage(msg, cb) {
      const result = msg.type === "SYNC_ACTIVE_TAB" ? { status: "server_session" }
        : { deviceSecret: "paired", lastStatus: "server_session" };
      cb({ ok: true, result });
    }}},
    document: { querySelector(sel) { return nodes[sel] ||= element(); }},
    Intl, setTimeout,
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "popup.js"), "utf8"), context);
  await nodes["#sync-button"].listeners.click();
  assert.match(nodes["#message"].textContent, /保留.*伺服器/);
  assert.match(nodes["#status-detail"].textContent, /保留.*伺服器/);
});
