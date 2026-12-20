import test from "node:test";
import assert from "node:assert/strict";
import {reraises} from "./study/content/preflop/reraises.js";

test("the non-BB curriculum covers both players in every featured duel", () => {
  const ids = new Set(reraises.flatMap(l => l.nodeIds));
  for (const pair of ["UTG-CO","HJ-BTN","LJ-SB"]) {
    for (const raise of [2,3,"4jam"]) {
      const id = "d30-" + pair + "-" + raise;
      assert.ok(ids.has(id), id);
    }
  }
});

import duels from "./study/duels.json" with {type:"json"};

test("4-bet pot odds count prior 3-bet chips once, including when SB is involved", () => {
  const s = reraises.find(l => l.id === "facing-four");
  assert.ok(s);
  const {rows} = s.sections[0].chart;
  assert.deepEqual(rows.map(([name])=>name),["CO 對 UTG","BTN 對 HJ","SB 對 LJ"]);
  for (const [name, actual] of rows) {
    const [caller,opener] = name.split(" 對 ");
    const key = "d30-" + opener + "-" + caller + "-4jam";
    assert.ok(s.nodeIds.includes(key));
    const node = duels[key];
    assert.equal(node.actor, node.defender);
    assert.equal(node.against,4);
    const finalPot = node.actor === "SB" ? 62 : 62.5;
    const expected = (finalPot - node.pot) / finalPot;
    assert.ok(Math.abs(actual - 100 * expected) < .051, key);
  }
});

test("the first action is conditional on facing UTG, not a player's first-in range", () => {
  const s = reraises.find(l => l.id === "utg-flat");
  const rows = s.sections[0].chart.rows;
  for (const [seat, pct] of rows) {
    const n = duels["d30-UTG-" + seat + "-2"];
    assert.equal(n.actor,seat);
    assert.equal(n.opener,"UTG");
    assert.ok(Math.abs(pct - 100*n.actions.find(a=>a.code==="C").freq) < .051);
  }
  assert.equal(rows.length, 5);
});

test("a shove is a different response tree, EV comparison uses each branch's fold baseline", () => {
  const lesson = reraises.find(l => l.id === "hijack-three");
  const [small, jam] = lesson.sections.map(s => Object.fromEntries(s.chart.rows));
  assert.equal(small.ATo,0.298);
  assert.equal(jam.ATo,-1.414);
  assert.equal(jam["66"],0.118);
});

test("5-bet EV and conditional combos keep the original 3-bet reach", () => {
  const lesson = reraises.find(l => l.id === "four-small");
  const [gaps, combos] = lesson.sections.map(s => Object.fromEntries(s.chart.rows));
  assert.equal(gaps.AA,-1.268);
  assert.equal(combos.TT,2.82);
  assert.equal(combos.AA,6);
  assert.equal(combos["66"],0.396);
});

test("SB's shove at 20bb doesn't imply BTN's same A5s can call a shove at 30bb", () => {
  const l = reraises.find(l => l.id === "ace-depth");
  const [attack, defend] = l.sections.map(s => Object.fromEntries(s.chart.rows));
  assert.equal(attack[20], 0.067);
  assert.equal(attack[50], -0.168);
  assert.equal(defend[20], 0.856);
  assert.equal(defend[30], -0.724);
});

test("BTN non-jam chart excludes all-in raises and keeps changing open sizes", () => {
  const l = reraises.find(l => l.id === "position-depth");
  const [small, jam] = l.sections.map(s => Object.fromEntries(s.chart.rows));
  assert.equal(small["CO 50"],10.4);
  assert.equal(small["CO 20"],undefined);
  assert.equal(jam["CO 20"],12.2);
  assert.equal(jam["CO 50"],0);
});

test("20bb duels continue exactly the minraise-only opening tree", () => {
  for (const lesson of reraises) {
    for (const key of lesson.nodeIds.filter(k => k.startsWith("d20-"))) {
      assert.equal(duels[key].gametype, "MTTMRonlyGeneral", key);
      const firstRaise = duels[key].line[0].split("-").find(a => a !== "F");
      assert.equal(firstRaise,"R2",key);
    }
  }
});

const extraRows=id=>reraises.find(l=>l.id===id).sections[2].chart.rows.map(([,v])=>v);

test("CO flats allow three distinct squeeze opportunities, while SB flats face a different BB response",()=>{
  assert.deepEqual(extraRows("utg-flat"),[7.2,7.8,7.5]);
  assert.deepEqual(extraRows("small-blind-reraise"),[1.769,1.575,1.817,1.866]);
});

test("the small 3bet example checks which hands actually call a raise or a shove",()=>{
  assert.deepEqual(extraRows("five-blocker"),[-2.269,-.009,6.448,2.428]);
  assert.deepEqual(extraRows("jack-ten"),[.474,-1.306,1.447,.494]);
});

test("HJ's non-all-in 4bet includes only the portion of each hand taking the 16bb line",()=>{
  assert.deepEqual(extraRows("four-small"),[6,6,3.12,1.14,.99]);
  assert.deepEqual(extraRows("facing-four"),[0,4.87,3.27,3.68]);
});

test("ATo removes three AA, whereas AQo also removes two suited overlaps from the offsuit calculation",()=>{
  assert.deepEqual(extraRows("hijack-three"),[1.74,1.26,1.28,7.72]);
  assert.deepEqual(extraRows("different-shoves"),[.84,6.64,7.54,7.56]);
});

test("a BTN shove and a BTN call measure different baselines, subtracting the live fold EV",()=>{
  assert.deepEqual(extraRows("position-depth"),[.738,.002,-.329]);
  assert.deepEqual(extraRows("ace-depth"),[42.9,44.9,45,43.8]);
});
