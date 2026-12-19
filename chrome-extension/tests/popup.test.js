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

test("pairing requires informed consent to send account data", async () => {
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
  nodes["#pair-code"].value = "ABCD-EFGH-JKLM";
  await nodes["#pair-button"].listeners.click();
  assert.ok(!messages.includes("PAIR_DEVICE"));
  nodes["#consent"].checked = true;
  await nodes["#pair-button"].listeners.click();
  assert.ok(messages.includes("PAIR_DEVICE"));
});
