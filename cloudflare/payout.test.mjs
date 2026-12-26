import assert from "node:assert/strict";
import test from "node:test";
import nodes from "./study/nodes.json" with {type:"json"};
import {payout} from "./study/content/pko/payout.js";

function cases(id, finding) {
  const lesson = payout.find(s => s.id === id);
  assert.ok(lesson, id);
  assert.match(lesson.feedback, finding);
  const group = lesson.nodeIds.map(k => nodes[k]);
  for (const n of group) assert.deepEqual(n.stacks, group[0].stacks);
  return group;
}

test("PKO comparisons hold the table constant and preserve the first-in reversal", () => {
  const [hj,co,pHJ,pCO] = cases("pko-cover", /HJ.*CO.*PKO.*35\.0%.*28\.2%/);
  const open = n => n.actions.find(a=>a.code==="R2").freq;
  assert.ok(open(hj) < open(co) && open(pHJ) > open(pCO));
  assert.deepEqual(pHJ.stacks.slice(3), [38,24,32,36,34]);
  assert.equal(pHJ.hands["33"].freq[1],1);
  assert.equal(pCO.hands["33"].freq[0],1);
  const [u,p] = cases("pko-target", /A9o.*72\.9%.*PKO.*棄牌/);
  assert.equal(p.mode, "PKO");
  assert.equal(u.mode, "ICM");
  assert.equal(p.actor,"UTG");
  assert.equal(p.depth,22);
  assert.ok(u.hands.A9o.freq[1] > .72 && p.hands.A9o.freq[0] === 1);
});

test("bubble blind calls and jams move in opposite directions against identical opens", () => {
  const [a,b] = cases("bubble-pairs", /22.*跟注/);
  assert.deepEqual(a.line,b.line);
  assert.equal(a.actor,"BB");
  assert.ok(a.hands["22"].freq.at(-1) > .99 && b.hands["22"].freq[1] === 1);
  assert.ok(a.actions[1].freq < b.actions[1].freq && a.actions[0].freq > b.actions[0].freq);
});

test("FT changes blind size menu while BB vs UTG keeps it fixed", () => {
  const [a,b] = cases("ft-blinds", /4\.5bb/);
  assert.equal(a.actions[2].code,"R3.5");
  assert.equal(b.actions[2].code,"R4.5");
  assert.equal(b.hands.AA.freq[2],1);
  const [x,y] = cases("icm-price", /62\.5/);
  assert.deepEqual(x.actions.map(a=>a.code),y.actions.map(a=>a.code));
  assert.equal(x.pot,4.5);
  assert.equal(y.pot,x.pot);
  assert.ok(x.hands.Q9o.freq[1]>.97 && y.hands.Q9o.freq[0]>.98);
});

test("three-way prize example conserves 100 and implies 62.5% break even", () => {
  const s = payout.find(l => l.id === "icm-price");
  const [preserve, win, lose] = s.sections[0].chart.rows.map(row=>row[1]);
  assert.ok(Math.abs(preserve * 3 - 100) < .02);
  assert.ok(Math.abs(win - (40 + 20 * 2/3)) < .005);
  assert.ok(Math.abs((preserve - lose)/(win - lose) - .625) < .0001);
});
