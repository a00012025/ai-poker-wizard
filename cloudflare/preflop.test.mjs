import test from "node:test";
import assert from "node:assert/strict";
import {preflop} from "./study/content/preflop/preflop.js";
import {depthCourse} from "./study/content/preflop/depth-course.js";
import {reraises} from "./study/content/preflop/reraises.js";
import {defense} from "./study/content/preflop/defense.js";
import {focusHand} from "./study/learning.js";
import allNodes from "./study/data.js";

test("opening and blind-defense examples link to hands that reach each decision",()=>{
  for(const lesson of [...preflop,...depthCourse,...reraises,...defense]){
    for(const id of lesson.nodeIds){
      const {hands}=allNodes[id];
      const hand=focusHand(lesson,hands);
      assert.ok(hands[hand]?.reach>0,lesson.id+" "+id);
    }
  }
});

test("preflop curriculum includes every seat, both blinds' options and tournament objectives", () => {
  const covered = new Set(preflop.flatMap(s => s.nodeIds));
  for (const seat of ["UTG","UTG+1","LJ","HJ","CO","BTN","SB","BB-limp","BB-SB","BB-BTN","BB-UTG"]) {
    assert.ok(covered.has("c30-" + seat), seat);
  }
  for (const mode of ["c10","c20","c50","i25","p25"]) {
    assert.ok([...covered].some(id => id.startsWith(mode + "-")), mode);
  }
});

import nodes from "./study/nodes.json" with {type:"json"};

function lesson(id) {
  const s = preflop.find(l => l.id === id);
  assert.ok(s, id);
  return s;
}

test("first-in chart excludes folds and doesn't count SB limps as raises", () => {
  const s = lesson("first-in");
  const rows = s.sections.find(section => section.chart).chart.rows;
  for (const [seat, percent] of rows) {
    const n = nodes["c30-" + seat];
    assert.equal(n.actor, seat);
    const opens = n.actions.filter(a => a.code.startsWith("R") || a.jam);
    assert.ok(Math.abs(percent - opens.reduce((sum,a) => sum + 100*a.freq,0)) < 0.06, seat);
  }
  assert.equal(rows.length, 7);
});

test("BB defense combines calls, small 3bets and jams for each opener", () => {
  const s = lesson("defend");
  const {rows,label} = s.sections.find(section => section.chart).chart;
  for (const [opener, percent] of rows) {
    const n = nodes["c30-BB-" + opener];
    const size=n.line[0].split('-').find(a=>a.startsWith("R")).slice(1);
    assert.ok(label.includes(size+"bb"),opener);
    const fold = n.actions.find(a => a.code === "F");
    assert.ok(Math.abs(percent - (1 - fold.freq) * 100) < 0.06, opener);
  }
  assert.ok(rows.at(-1)[1] > rows[0][1]);
  const [utg,utg1]=["UTG","UTG+1"].map(seat=>nodes["c30-BB-"+seat]);
  const call=n=>n.actions.find(a=>a.code==="C").freq;
  assert.equal(+((call(utg)-call(utg1))*100).toFixed(1),6.8);
});

test("EV gaps use the correct alternative and preserve sign across different menus", () => {
  function gaps(id) {
    const chart = lesson(id).sections.find(section => section.chart).chart;
    assert.equal(chart.unit, "bb");
    return Object.fromEntries(chart.rows);
  }
  assert.equal(gaps("queen-nine").HJ, -0.002);
  assert.equal(gaps("short-button").AA, 0);
  assert.equal(gaps("short-button")["66"], 0.014);
  assert.equal(gaps("six-six").BTN, 0.822);
  assert.equal(gaps("free-flop").A5s, -0.027);
  assert.equal(gaps("blind-war").JTs, -0.062);
});

test("ICM and PKO comparisons preserve line, stack vector and coverage direction", () => {
  for (const id of ["bounty-defense","bounty-blinds"]) {
    const s = lesson(id);
    for (const key of s.nodeIds.filter(k => k.startsWith("p25-"))) {
      const p = nodes[key];
      const i = nodes[key.replace("p25-", "i25a-")];
      assert.equal(i.mode, "ICM");
      assert.equal(p.mode, "PKO");
      assert.deepEqual(i.line,p.line);
      assert.deepEqual(i.stacks,p.stacks);
      const stack = seat => p.stacks[p.positions.indexOf(seat)];
      assert.equal(stack("BB") > stack(key.split("-").at(-1)), id === "bounty-defense");
    }
  }
});

test("all-in calling thresholds include the dead SB only if the small blind folded", () => {
  const s = lesson("call-ten");
  for (const [opener, value] of s.sections[0].chart.rows) {
    const n = nodes["c10-BB-" + opener];
    assert.ok(n.line[0].includes("RAI"));
    const odds = 9 / (n.pot + 9);
    assert.equal(+odds.toFixed(3), opener === "SB" ? 0.429 : 0.419);
    assert.equal(value, n.hands.KJo.ev[n.actions.findIndex(a => a.code === "C")]);
  }
});

test("short-stack opening alternatives compare a minraise with a shove outside the blinds", () => {
  for (const depth of [10,20]) {
    const n = nodes["c" + depth + "-BTN"];
    assert.ok(!n.actions.some(a => a.code === "C"));
    assert.ok(n.actions.some(a => a.code === "R2"));
    assert.ok(n.actions.some(a => a.jam));
  }
});
