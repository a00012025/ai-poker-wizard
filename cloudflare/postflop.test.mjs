import test from "node:test";
import assert from "node:assert/strict";
import {postflop} from "./study/content/flop/postflop.js";
import nodes from "./study/data.js";
import equity from './study/equity.json' with {type:'json'};
import {suitDecisions} from './study/suit-decisions.js';
import {showdownRates} from './study/runout.js';
import {boardText} from './study/notation.js';

test("翻後推導可沿不同位置、深度與底池類型找到雙方的解", () => {
  assert.ok(postflop.length >= 8, "缺少翻後對照教學");
  const ids = new Set(postflop.flatMap(lesson => lesson.nodeIds));
  for (const id of ids) {
    if (/^c(20|30|50)-BTN$/.test(id)) assert.equal(nodes[id].street,"preflop");
    else assert.ok(nodes[id]?.board, id);
  }
  const examples = [...ids].map(id => nodes[id]);
  for (const actor of ["BTN", "BB", "SB", "LJ"]) {
    assert.ok(examples.some(node => node.actor === actor), actor);
  }
  assert.ok(examples.some(node => node.street === "turn"));
  assert.ok(examples.some(node => node.line[0].split("-").filter(a => a.startsWith("R")).length === 2));
  assert.ok(new Set(examples.map(node => node.depth)).size >= 2);
});

test("c-bet denominators include every size only after BB checks", () => {
  const lesson = postflop.find(s => s.id === "post-position");
  const chart = lesson.sections[0].chart;
  for (const [seat, pct] of chart.rows) {
    const node = nodes[`c30-${seat}-Ad6s2h-X`];
    assert.equal(node.actor, seat);
    assert.equal(node.line[1], "X");
    const check = node.actions.find(a => a.code === "X");
    assert.ok(Math.abs(100 * (1 - check.freq) - pct) < 0.1);
  }
  assert.equal(chart.rows.length, 2);
});

test("paired turn uses BB's decision before checking, excluding the rare check branch", () => {
  const lesson = postflop.find(s => s.id === "post-pair");
  const [blank, paired] = lesson.sections[0].chart.rows;
  assert.ok(blank[1] < 1 && paired[1] > 99);
  for (const [i, card] of ["9c","6c"].entries()) {
    const n = nodes["c30-BTN-Ad6s2h"+card];
    assert.equal(n.actor, "BB");
    assert.equal(n.line[1],"X-R1.9-C");
    assert.ok(Math.abs([blank,paired][i][1] - (1-n.actions.find(a => a.code==="X").freq)*100) < .06);
  }
});

test("QQ prefers checking on K🔷, yet bets on the third club after this particular flop line", () => {
  const lesson = postflop.find(s => s.id === "post-barrel");
  const rows = lesson.sections[1].chart.rows;
  for (const [i, card] of ["2h","Kd","9c"].entries()) {
    const n = nodes["c30-BTN-7d6c5c"+card+"-X"];
    const x = n.actions.findIndex(a => a.code === "X");
    assert.ok(Math.abs(rows[i][1] - (1-n.hands.QQ.freq[x])*100) < .06);
  }
  assert.ok(rows[0][1] > 99 && rows[1][1] < 1 && rows[2][1] > 99);
});

test("IP vs c-bet compares direct bets, not the reverse check-stab branch", () => {
  const lesson = postflop.find(s => s.id === "post-face-bet");
  assert.ok(lesson);
  const [ace,wet] = lesson.nodeIds.map(id=>nodes[id]);
  for (const n of [ace, wet]) {
    assert.equal(n.actor,"BTN");
    assert.equal(n.line[1],"R4.5");
  }
  assert.ok(ace.hands["88"].freq.at(-1) < .01);
  assert.ok(wet.hands["88"].freq.at(-1) > .89);
  assert.ok(wet.hands["98s"].freq.at(-1) < .01);
});

test("EV contrasts retain their magnitude and sign after a new snapshot", () => {
  for (const [id,h,a,b,diff] of [
    ["c30-BTN-Ad6s2h6c","KQo","R1.9","X",.064],
    ["c30-BTN-7d6c5c9c-X","QQ","R3.15","X",.055],
    ["c30-BTN-7d6c5c2h-X","QQ","R5.2","X",.292],
    ["c30-BB3-7d6c5c","98s","X","RAI",.505],
    ["c30-BB3-Ad6s2h","QQ","R4.5","RAI",.876],
    ["c30-SB-7d6c5c9c-X","76s","R3","X",.061],
  ]) {
    const n = nodes[id];
    const ev = code => n.hands[h].ev[n.actions.findIndex(x=>x.code===code)];
    assert.ok(Math.abs(ev(a)-ev(b)-diff)<.001, id);
  }
});


test("QQ depth comparison starts from a no-limp BTN open even at 20bb", () => {
  const lesson = postflop.find(s => s.id === "post-stacks");
  const rows = lesson.sections[1].chart.rows;
  for (const [depth, percent] of rows) {
    const root = "c" + parseInt(depth,10) + "-BTN";
    const checked = nodes[root + "-7d6c5c-X"];
    assert.equal(checked.gametype, nodes[root].gametype);
    assert.ok(!nodes[root].actions.some(a => a.code === "C"), depth);
    if (depth === "20bb") {
      assert.equal(checked.gametype, "MTTMRonlyGeneral");
      assert.ok(lesson.nodeIds.includes(root));
    }
    const check = checked.actions.findIndex(a => a.code === "X");
    assert.ok(Math.abs(percent - (1-checked.hands.QQ.freq[check])*100)<.06);
  }
});

test("only ChipEV postflop nodes and equity plots are available in the public catalog",()=>{
  for(const n of [...Object.values(nodes).filter(n=>n.board), ...Object.values(equity)])
    assert.equal(n.mode,'ChipEV',n.board);
  for(const n of Object.values(nodes).filter(n=>n.board))
    assert.equal(nodes[n.parent].mode,'ChipEV');
});

test('on 765 increasing to 3.35bb removes the six bare A5o hands, with a different QQ baseline than checking',()=>{
  const l=postflop.find(s=>s.id==='post-stacks'),section=l.sections[3].paragraphs.join(' ');
  const id='c50-BTN-7d6c5c-X',n=nodes[id],small=id+'B',large=id+'-vs-R3p35';
  for(const [point,size] of [[small,2],[large,3.35]]){
    assert.ok(l.nodeIds.includes(point));
    assert.equal(nodes[point].parent,id);
    assert.ok(Math.abs(nodes[point].pot-size-n.pot)<1e-6);
    const call=nodes[point].actions.findIndex(a=>a.code==='C');
    const a5=suitDecisions(point,'A5o');
    assert.equal(a5.length,9);
    for(const r of a5){
      const stays=point===small||r.combo.includes('Ac');
      assert.ok(stays?r.freq[call]>.98:r.freq[call]<.003,r.combo);
    }
  }
  const aceFives=['Ac5s','Ad5s'];
  const outs=showdownRates(n.board,'QhQd',aceFives);
  for(const [i,h] of aceFives.entries()){
    assert.ok(section.includes(boardText(h)));
    assert.ok(section.includes((100*(1-outs[i])).toFixed(2)+'%'));
  }
  const ev=code=>n.hands.QQ.ev[n.actions.findIndex(a=>a.code===code)];
  assert.ok(section.includes((ev('R3.35')-ev('R2')).toFixed(4)+'bb'));
  assert.ok(section.includes((ev('R3.35')-ev('X')).toFixed(4)+'bb'));
});
