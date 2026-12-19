import {test} from "node:test";
import assert from "node:assert/strict";

test("study asks before showing any flop data, and a cell opens the selected branch", async () => {
  const el = {innerHTML:""};
  const {renderFlops} = await import("./study/flops.js");
  renderFlops(el);
  assert.doesNotMatch(el.innerHTML, /gtowizard.com|<table/);
  const choose = (key, value) => el.onclick({target:{closest:()=>({dataset:{[key]:value}})}});
  choose("answer","rainbow");
  assert.match(el.innerHTML, /<table/);
  choose("role","bb");
  choose("depth","20");
  choose("cell","UTG:straight");
  const url = new URL(el.innerHTML.match(/href="([^"]+gtowizard.com[^"]+)"/)[1].replaceAll("&amp;","&"));
  assert.equal(url.searchParams.get("preflop_actions"),"R2-F-F-F-F-F-F-C");
  assert.equal(url.searchParams.get("depth"),"20.125");
  assert.equal(url.searchParams.has("flop_actions"),false);
  assert.match(url.searchParams.get("board"),/^(?:[2-9TJQKA][cdhs]){3}$/);
});

test("all four partitions conserve both suit orbits and the actual flop count", async () => {
  const {default: reports} = await import("./study/flops-data.json", {with:{type:"json"}});
  assert.equal(Object.keys(reports).length, 36);
  const {families} = await import("./study/flops.js");
  for (const {groups} of Object.values(reports)) {
    for (const labels of [Object.keys(families),["mono","two","rainbow"],["A","KQ","JT","low"],["paired","trips","straight","other"]]) {
      const rows = labels.map(k => groups[k]);
      assert.equal(rows.reduce((sum,r)=>sum+r.n,0),1755);
      assert.equal(rows.reduce((sum,r)=>sum+r.count,0),22100);
      const bet = rows.reduce((sum,r)=>sum+r.bet*r.count,0)/22100;
      assert.ok(Math.abs(bet-groups.all.bet) < .01);
      assert.ok(rows.every(r=>r.small>=0 && r.small<=r.bet && r.bet<=100 && r.min.bet<=r.bet && r.max.bet>=r.bet));
    }
  }
});

test("a family essay opens its own example without a second quiz", async () => {
  const {renderFlops} = await import("./study/flops.js");
  const el = {};
  renderFlops(el,"aceDry");
  assert.match(el.innerHTML,/data-cell="BTN:aceDry" aria-pressed="true"/);
  assert.doesNotMatch(el.innerHTML,/data-answer=/);
});
