import nodes from "./study/data.js";
import assert from "node:assert/strict";
import test from "node:test";
import {strategyRows, matrixCells, approximate, costCell, renderEvidence} from "./study/evidence.js";
import {installDemand} from './study/on-demand.js';

test('a mixed-street article loads only its active seat before a comparison is opened',t=>{
  const requested=new Set();
  installDemand(ids=>{
    for(const id of ids)requested.add(id);
    return new Promise(()=>{});
  });
  t.after(()=>installDemand(null));
  const host={setAttribute(){}};
  renderEvidence(host,['c30-BTN','c30-BB-BTN','c30-BTN-7d6c5c-X'],()=>{throw Error('Premature choice')});
  assert.deepEqual([...requested],['c30-BTN']);
});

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
  const {actionLabel}=await import('./study/evidence.js');
  assert.match(actionLabel({code:'C',jam:true}),/跟注全下/);
});

test("choosing a costly preflop action distinguishes ATo and A9o",()=>{
  const n=nodes['c30-BB-BTN'];
  const call=n.actions.findIndex(a=>a.code==='C');
  assert.equal(costCell(n,call,'ATo').band,3);
  assert.equal(costCell(n,call,'A9o').band,0);
  assert.equal(costCell(n,call,'ZZ'),null);
});

test("unsampled hands distinguish rounded mixes, pure actions and no reach",()=>{
  const n={actions:[{code:'F'},{code:'C'}],grid:'01-'.padEnd(169,'-'),mixes:{AKs:[3,17]}};
  assert.deepEqual(approximate(n,'AKs'),[.15,.85]);
  assert.deepEqual(approximate(n,'AA'),[1,0]);
  assert.equal(approximate(n,'AQs'),null);
  assert.equal(approximate(n,'constructor'),null);
});

test("looking up every hand's strategy and call cost reads at most one grid of actions",()=>{
  const n=nodes['c30-BB-BTN'];
  const call=n.actions.findIndex(a=>a.code==='C');
  let reads=0;
  const grid=new Proxy([...n.grid],{get(values,key){
    if(typeof key==='string'&&/^\d+$/.test(key))reads++;
    return values[key];
  }});
  const tracked={...n,grid};
  for(const [i,{name,index}] of matrixCells(n).entries()){
    const freq=approximate(tracked,name);
    assert.equal(freq[index],Math.max(...freq),name);
    assert.equal(costCell(tracked,call,name).band,Number(n.costs[call][i]),name);
  }
  assert.ok(reads<=n.grid.length,`${reads} action reads for ${n.grid.length} hands`);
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

test('the evidence picker distinguishes the line and seat even on a repeated action or identical board',async()=>{
  const {caption}=await import('./study/evidence.js');
  const blind=caption(nodes['bc30-C-R3.5-RAI']);
  assert.match(blind,/SB limp.*BB 加到 3.5bb.*SB 全下/);
  const check=caption(nodes['xx-9c']),raise=caption(nodes['xr-9c']);
  assert.notEqual(check,raise);
  assert.match(check,/BB 過牌.*BTN 過牌/);
  assert.doesNotMatch(blind+check+raise,/F-F-|RAI|R\d|7d6c5c/);
});

test('action colors keep the closing call distinct from a shove and code raises consistently across nodes',async()=>{
  const {actionColor}=await import('./study/action-colors.js');
  const [fold,call,raise,jam]=nodes['d30-CO-SB-2'].actions;
  assert.equal(actionColor(call),actionColor({code:'C',jam:true}));
  assert.equal(actionColor(call),actionColor({code:'X'}));
  assert.equal(actionColor(raise),actionColor({code:'R2.1'}));
  assert.equal(actionColor(jam),actionColor({code:'R20',jam:true}));
  assert.equal(new Set([fold,call,raise,jam].map(a=>actionColor(a))).size,4);
});

test('bet labels use public units and distinguish an opening bet from a raise on the same board',async()=>{
  const {actionLabel}=await import('./study/evidence.js');
  assert.equal(actionLabel({code:'R2.1'}),'加到 2.1bb');
  assert.equal(actionLabel({code:'R1.9'},nodes['c30-BTN-Ad6s2h-X']),'下注 1.9bb');
  assert.equal(actionLabel({code:'R5.05'},nodes['c30-BTN-Ad6s2h-XB']),'加到 5.05bb');
  assert.match(actionLabel({code:'R30',jam:true}),/30bb/);
});

test('an effective shove keeps its amount when both remaining blinds are shorter',async()=>{
  const {actionLabel}=await import('./study/evidence.js');
  const n=nodes['s17636-BTN'];
  const shove=n.actions.find(a=>a.jam);
  assert.equal(n.stacks[n.positions.indexOf('BTN')],20);
  assert.match(actionLabel(shove,n),/全下.*15bb/);
});
