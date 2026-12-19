import nodes from "./study/data.js";
import assert from "node:assert/strict";
import test from "node:test";
import {strategyRows, matrixCells} from "./study/evidence.js";

const sample = {
  actions: [
    {code:"X", freq:.6}, {code:"R2", freq:.35}, {code:"RAI", jam:true, freq:.05}
  ],
  hands: {
    "A6s": {freq:[0, .8, .2], ev:[-.5, 0, -.2]},
    "AQo": {freq:[1, 0, 0], ev:[1, null, 0]}
  }
};

test("whole range frequency stays separate from selected class and unlisted classes", () => {
  const rows = strategyRows(sample, "A6s");
  assert.deepEqual(rows.map(r => r.freq), [0, .8, .2]);
  assert.deepEqual(rows.map(r => r.range), [.6, .35, .05]);
  assert.deepEqual(rows.map(r => r.loss), [.5, 0, .2]);
  assert.equal(strategyRows(sample, "Q7o"), null);
});

test("unavailable action EV prevents claiming a best-action gap", () => {
  const rows = strategyRows(sample, "AQo");
  assert.deepEqual(rows.map(r => r.ev), [1, null, 0]);
  assert.ok(rows.every(r => r.loss === null));
});

test("range map decodes suited and offsuit classes separately and preserves missing cells", () => {
  const cells = matrixCells({...sample, grid:"-1-----------0" + "-".repeat(155)});
  assert.equal(cells[0].action, undefined);
  assert.equal(cells[1].name,"AKs");
  assert.equal(cells[1].action.code,"R2");
  assert.equal(cells[13].name,"AKo");
  assert.equal(cells[13].action.code,"X");
  assert.equal(cells.at(-1).name,"22");
});

test("map agrees with action frequencies of every detailed preflop hand", async () => {
  const {default: nodes} = await import("./study/nodes.json", {with:{type:"json"}});
  assert.ok(nodes["c30-BTN"].grid);
  for (const [id, node] of Object.entries(nodes)) {
    if (node.street !== "preflop") continue;
    const cells = matrixCells(node);
    assert.equal(cells.length,169,id);
    for (const [name, hand] of Object.entries(node.hands)) {
      const cell = cells.find(c => c.name===name);
      assert.equal(hand.freq[cell.index],Math.max(...hand.freq),id+" "+name);
    }
  }
});

test("a call that commits the stack is still a call",async()=>{
  const {actionName}=await import('./study/evidence.js');
  assert.match(actionName({code:'C',jam:true}),/Call/);
});

test("choosing a costly preflop action distinguishes ATo and A9o",async()=>{
  const {costCell}=await import('./study/evidence.js');
  const n=nodes['c30-BB-BTN'];
  const call=n.actions.findIndex(a=>a.code==='C');
  assert.equal(costCell(n,call,'ATo').band,3);
  assert.equal(costCell(n,call,'A9o').band,0);
  assert.equal(costCell(n,call,'ZZ'),null);
});

test("unsampled hands distinguish rounded mixes, pure actions and no reach",async()=>{
  const {approximate}=await import('./study/evidence.js');
  const n={actions:[{code:'F'},{code:'C'}],grid:'01-'.padEnd(169,'-'),mixes:{AKs:[3,17]}};
  assert.deepEqual(approximate(n,'AKs'),[.15,.85]);
  assert.deepEqual(approximate(n,'AA'),[1,0]);
  assert.equal(approximate(n,'AQs'),null);
});

test("every reachable ChipEV cell has an action cost, and rounded strategies conserve probability",()=>{
  for(const [id,n] of Object.entries(nodes)){
    if(!n.grid)continue;
    assert.ok(n.mixes,id);
    for(const [key,parts] of Object.entries(n.mixes)){
      assert.equal(parts.length,n.actions.length,key);
      assert.equal(parts.reduce((a,b)=>a+b),20,key);
    }
    if(n.mode!=='ChipEV')continue;
    assert.equal(n.costs?.length,n.actions.length,id);
    for(const costs of n.costs){
      assert.equal(costs.length,169,id);
      assert.equal(costs.replace(/[0-5]/g,'x'),n.grid.replace(/[0-9]/g,'x'),id);
    }
  }
});
