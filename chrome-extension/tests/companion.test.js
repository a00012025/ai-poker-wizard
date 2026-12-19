const test = require("node:test");
const assert = require("node:assert/strict");
const { link, averageScores, quota, request } = require("../companion.js");

test("only link to HTTPS GTO Wizard pages", () => {
  for (const url of ["javascript:alert(1)", "http://app.gtowizard.com/", "https://app.gtowizard.com@example.org", null]) {
    assert.equal(link(url), null);
  }
  assert.equal(link("https://app.gtowizard.com/test"), "https://app.gtowizard.com/test");
});

test("each slot has an independent quota and averages count only scored hands", () => {
  const slots = [{ node: "bb", label: "BB", hands: 60, score: 0.8 },
    { node: "bb", label: "BB", hands: 20, score: 0 }, { node: "bb", label: "BB", hands: 10, score: null }];
  assert.equal(quota(slots.slice(0,2), 50), 70);
  assert.deepEqual(averageScores([{slots}]), [{ label: "BB", score: 0.6, hands: 80 }]);
});

test("a study requires the player's own decision before requesting an analysis", async () => {
  let sent;
  const transport = async msg => { sent = msg; return {ok: true, data: {summary: "ok"}}; };
  await assert.rejects(request("/study/analyze", { text: "BB K9s", answer: " " }, transport));
  assert.equal(sent, undefined);
  const body = { text: "BB K9s", answer: "call" };
  assert.equal((await request("/study/analyze", body, transport)).summary, "ok");
  assert.deepEqual(sent, {type:"COMPANION", path:"/study/analyze", body});
});
