import assert from "node:assert/strict";
import test from "node:test";
import {depthCourse} from "./study/content/preflop/depth-course.js";
import nodes from "./study/data.js";

test("depth comparisons stay on the same eight-handed first-in tree, from two to 100 blinds", () => {
  const firstIn = depthCourse.flatMap(l => l.nodeIds.map(k => nodes[k])).filter(n=>n.line[0].split("-").every(a => !a || a === "F"));
  assert.deepEqual([...new Set(firstIn.map(n=>n.depth))].sort((a,b)=>a-b),
    [2,3,4,5,6,7,8,9,10,12,14,17,20,25,30,35,40,50,60,80,100]);
  for (const n of firstIn) {
    assert.equal(n.mode, "ChipEV");
    assert.ok(!n.actions.some(a => a.code === "C"), n.actor + " first in");
    assert.deepEqual(n.stacks,Array(8).fill(n.depth));
    assert.equal(n.pot,2.5);
  }
});

test("the price BB gets against a button jam accounts for the extra dead half blind", () => {
  const lesson = depthCourse.find(l => l.id === "last-blinds");
  const rows = lesson.sections[0].chart.rows;
  for (const [depth, price] of rows) {
    const n = nodes["c" + depth + "-BTN"];
    const potBeforeCall = depth + n.pot;
    const toCall = depth - 1;
    assert.ok(Math.abs(price - toCall * 100 / (potBeforeCall + toCall)) < .051);
  }
  assert.equal(rows[0][0], 2);
});

test("A4s compares minraise and jam to the same fold baseline, including the 12bb reversal", () => {
  const s = depthCourse.find(l => l.id === "ace-four");
  const [small, jam] = s.sections.map(x => Object.fromEntries(x.chart.rows));
  assert.equal(small[12], -0.032);
  assert.equal(jam[10], 0.03);
  assert.equal(jam[12], -0.064);
  assert.equal(small[20], 0.007);
});

test("the same open and 3bet sequence can give opposite calls against 50bb and 80bb jams", () => {
  const s = depthCourse.find(l => l.id === "deep-queen");
  const gaps = Object.fromEntries(s.sections[1].chart.rows);
  assert.equal(gaps[50], 4.023);
  assert.equal(gaps[80], -3.016);
});

test("22's two EV curves distinguish a profitable 20bb BTN shove and an unprofitable 30bb shove from 50bb small opening", () => {
  const s = depthCourse.find(l => l.id === "deuces");
  const [shove, small] = s.sections.map(section => Object.fromEntries(section.chart.rows));
  assert.equal(shove[20], 0.142);
  assert.equal(shove[30], -0.31);
  assert.equal(small[30], -0.004);
  assert.equal(small[50], 0.167);
});

test('the 80bb BTN with 22 pays to see a flop after a 10.2bb three-bet, not an all-in',()=>{
  const s=depthCourse.find(l=>l.id==='deuces').sections[2];
  const n=nodes['d80-BTN-BB-3'],call=n.actions.findIndex(a=>a.code==='C');
  assert.equal(n.depth,80);
  assert.equal(n.actions[call].jam,false);
  assert.equal(n.hands['22'].freq[call],.555);
  assert.equal(new Map(s.chart.rows).get('22 · 80bb'),-.001);
  const example=s.paragraphs.find(p=>p.includes('10.2bb'));
  assert.ok(example.includes('69.8bb'));
  assert.doesNotMatch(example,/跟注全下/);
});

test("the 40–100bb comparison holds open size constant while UTG and BTN move in opposite directions", () => {
  const lesson = depthCourse.find(l => l.id === "deep-width");
  for (const id of lesson.nodeIds) {
    const n = nodes[id];
    assert.ok(n.actions.some(a=>a.code==="R2.3" && a.freq > 0), id);
  }
  const [utg, btn] = lesson.sections.map(s=>Object.fromEntries(s.chart.rows));
  assert.equal(utg[40],19.1);
  assert.equal(utg[100],16.5);
  assert.equal(btn[40],51);
  assert.equal(btn[100],55.9);
});

test("UTG with five blinds has opposite jam margins for K6s and 22", () => {
  const s = depthCourse.find(l => l.id === "micro-swap");
  const [kings, pairs] = s.sections.map(section=>Object.fromEntries(section.chart.rows));
  assert.equal(kings[4],0.058);
  assert.equal(kings[5],-0.043);
  assert.equal(pairs[4],-0.079);
  assert.equal(pairs[5],0.007);
});

test('40bb to 100bb changes the mix of hands even where the BTN opens wider',()=>{
  const lesson=depthCourse.find(l=>l.id==='deep-width');
  const seats=nodes['c40-UTG'].positions.slice(0,6);
  const diffs=[];
  for(const p of seats){
    const [a,b]=[40,100].map(d=>{
      const key='c'+d+'-'+p;
      assert.ok(lesson.nodeIds.includes(key),key);
      return nodes[key];
    });
    const i=a.actions.findIndex(x=>x.code==='R2.3');
    const j=b.actions.findIndex(x=>x.code==='R2.3');
    assert.equal(b.actions[j].freq>a.actions[i].freq,p==='BTN');
    for(const k of ['A9o','ATo','AJo','AQo','AKo']){
      assert.ok(b.hands[k].ev[j]<a.hands[k].ev[i],p+k);
    }
    diffs.push([p,+(b.hands.ATo.ev[j]-a.hands.ATo.ev[i]).toFixed(3)]);
  }
  assert.deepEqual(lesson.sections.at(-1).chart.rows,diffs);
  assert.equal(nodes['c40-LJ'].hands['76s'].freq[1],1);
  assert.equal(nodes['c100-LJ'].hands['76s'].freq[1],.43);
});

test("on A72 an increase in AQo alone does not lower the ATo showdown share against all BTN flats",()=>{
  const l=depthCourse.find(l=>l.id==='deep-width');
  for(const d of [40,100]){
    const reply=nodes['d'+d+'-UTG-BTN-2'];
    assert.equal(reply.actor,'BTN');
    assert.ok(l.nodeIds.includes(reply.parent));
    assert.equal(reply.line[0],'R2.3-F-F-F-F');
  }
  assert.deepEqual(l.sections[3].chart.rows.map(r=>r[1]),[79.26,80.81,80.12,82.06]);
});
