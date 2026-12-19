import test from "node:test";
import assert from "node:assert/strict";
import {stories} from "./study/stories.js";
import {boardText} from "./study/notation.js";

test("each case points to its original Threads post", () => {
  assert.equal(new Set(stories.map(s => s.id)).size, stories.length);
  for (const s of stories) {
    assert.match(s.source, /^https:\/\/www\.threads\.com\/@a00012025\/post\/[\w-]+$/);
  }
});

function check(id, finding, values) {
  const s = stories.find(x => x.id === id);
  assert.ok(s, id);
  assert.match(s.feedback, finding);
  const actual = Object.fromEntries(s.sections.find(x => x.chart).chart.rows);
  for (const [label, expected] of Object.entries(values)) {
    assert.ok(Math.abs(actual[label] - expected) < 0.0005, label);
  }
}

test("EV comparisons distinguish the forgone alternative from absolute hand strength", () => {
  check("squeeze", /跟注.*0\.25bb/, {call: 0.25 - 0.08, squeeze: 0.10 - 0.08});
});

test("66 back jam uses conditional equity and weights fold combos against 26 calls", () => {
  const ev = n => (n * 15.5 + 26 * (55.5 * 0.2955 - 23)) / (26 + n);
  assert.ok(ev(11)<0 && ev(12)>0);
  check("back-jam", /11\.07/, {"8 組": ev(8), "11 組": ev(11), "12 組": ev(12)});
});

test("comparison labels stay paired with original stage, position and depth", () => {
  check("short-ace", /UTG.*ATs.*HJ.*A4s/, {"9bb": 14.1, "14bb": 12.6});
});
test("postflop case studies require heads up play",()=>assert.ok(!stories.some(s=>s.tags.includes("多人池"))));

import reports from "./study/flops-data.json" with {type:"json"};
import nodes from "./study/nodes.json" with {type:"json"};

test("postflop stories use only ChipEV and distinguish group means from individual leads", () => {
  for (const s of stories.filter(s=>s.tags.some(t=>["Flop","Turn"].includes(t)))) {
    assert.ok(s.tags.includes("ChipEV"),s.id);
    assert.doesNotMatch(JSON.stringify(s),/ICM|PKO|決賽桌/i);
  }
  const means={}, peaks={};
  for (const d of [20,30,50]) {
    const group=reports[d+"-HJ-bb"].groups.pairLow;
    means[d+"bb"]=group.bet;
    peaks[boardText(group.max.board)+" · "+d+"bb"]=group.max.bet;
  }
  check("donk", /30bb.*1\.80%/, means);
  const charts=stories.find(s=>s.id==="donk").sections.filter(s=>s.chart);
  assert.deepEqual(Object.fromEntries(charts[1].chart.rows),peaks);
});

test("two pair compares the same raise and call in the LJ ChipEV tree",()=>{
  const n=nodes["c30-LJ-Ad6s2h-XB"];
  assert.equal(n.mode,"ChipEV");
  const ev=(h,a)=>n.hands[h].ev[n.actions.findIndex(x=>x.code===a)];
  const values=Object.fromEntries(["A6o","A2o","62s"].map(h=>[h,+(ev(h,"R5.05")-ev(h,"C")).toFixed(3)]));
  check("two-pair", /62s.*0\.38bb/, values);
});

test("the two squeeze candidates make second and top pair on 8-5-2",()=>{
  const lesson=stories.find(s=>s.id==='squeeze');
  const board=lesson.sections.at(-1).paragraphs.join(' ');
  assert.match(board,/K5o[^。]*第二對/);
  assert.match(board,/K8o[^。]*頂對/);
  assert.doesNotMatch(board,/底對/);
});
