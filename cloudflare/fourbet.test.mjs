import test from "node:test";
import assert from "node:assert/strict";
import nodes from "./study/fourbet.json" with {type:"json"};
import duels from "./study/duels.json" with {type:"json"};
import {fourbet} from "./study/content/flop/fourbet.js";

test("4-bet lessons follow the 4-bettor and the caller on both streets", () => {
  const taught = new Set(fourbet.flatMap(s => s.nodeIds));
  assert.ok(fourbet.length >= 3);
  for (const [id,n] of Object.entries(nodes)) {
    assert.ok(taught.has(id), id);
    if (id.endsWith("-B")) {
      assert.equal(n.actor, id.includes("lj-sb") ? "SB" : "BTN");
    }
  }
});

test("non-all-in branch excludes the shove, 9c price uses remaining chips", () => {
  const [ranges, ace, connected] = fourbet;
  const nonjam = Object.fromEntries(ranges.sections[0].chart.rows);
  for (const [seat,key,code] of [["CO","co-btn","R21"],["LJ","lj-sb","R22"]]) {
    const a = duels["d80-"+key.toUpperCase()+"-3"].actions.find(a=>a.code===code);
    assert.ok(Math.abs(nonjam[seat] - a.freq*100) < 0.06);
  }
  const [btn,sb] = ace.sections[0].chart.rows;
  assert.ok(btn[1]<23 && sb[1]>55);
  const turn = nodes["f80-co-btn-7d6c5c-9c-B"];
  const call = 80 - 21 - 11.1;
  const threshold=(100 * call / (turn.pot+call)).toFixed(1)+"%";
  assert.equal(threshold,"29.5%");
  assert.ok(connected.feedback.includes(threshold));
  const [queens, eights] = connected.sections[0].chart.rows;
  assert.ok(queens[1]>85 && eights[1]<1);
});

for(const [id,unit,values] of [
  ["four-range"," 組",[.75,4.1,1.94,0,0,3.24]],
  ["four-ace","%",[84.8,49.1,33,100]],
  ["four-wet","%",[43,54,58,69]],
]){
  test(id+" retains the previous street and distinguishes QQ by suit or branch",()=>{
    const {sections}=fourbet.find(l=>l.id===id);
    const chart=sections.filter(s=>s.chart)[2]?.chart;
    assert.ok(chart?.insight);
    assert.equal(chart.unit,unit);
    assert.deepEqual(chart.rows.map(([,x])=>x),values);
  });
}
