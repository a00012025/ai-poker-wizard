import assert from "node:assert/strict";
import test from "node:test";
import nodes from "./study/data.js";
import {versus,share} from "./study/ranges.js";

test("BB facing a BTN open uses its actual range, not the original raiser's",()=>{
  const node=nodes[versus(30,"BTN","BB","2")];
  assert.equal(node.actor,"BB");
  assert.ok(Math.abs(share(node,'shove')-11.6182)<.01);
  assert.ok(Math.abs(share(node,'raise')-7.0175)<.01);
  assert.ok(Math.abs(share(node,'flat')-65.8649)<.01);
});
test("the initial raiser responds to a 3bet and the other player responds to a 4bet",()=>{
  assert.equal(nodes[versus(30,"UTG","CO","3")].actor,"UTG");
  assert.equal(nodes[versus(50,"UTG","LJ","4")].actor,"LJ");
  assert.equal(versus(30,"UTG","CO","4"),undefined);
});
test("10bb distinguishes a minraise from an open jam even for BB",()=>{
  assert.equal(nodes[versus(10,'BTN','BB','2')]?.line[0],'F-F-F-F-F-R2-F');
  assert.equal(nodes[versus(10,'BTN','BB','2jam')]?.line[0],'F-F-F-F-F-RAI-F');
  assert.equal(nodes[versus(10,'BTN','SB','2jam')]?.actor,'SB');
  assert.equal(versus(30,'BTN','BB','2jam'),undefined);
});

test("opening from LJ with 10bb can face a small blind 3bet jam",()=>{
  assert.equal(nodes[versus(10,'LJ','SB','3jam')]?.line[0],"F-F-R2-F-F-F-RAI-F");
});

test('every available first-in raise from UTG through BTN has the subsequent seats represented',async()=>{
  const {seats}=await import('./study/pair-grid.js');
  const {depths}=await import('./study/ladder.js');
  const absent=[];
  for(const d of depths)for(const [i,p] of seats.slice(0,-2).entries()){
    const n=nodes['c'+d+'-'+p];
    for(const level of ['2','2jam']){
      if(!n.actions.some(a=>a.code.startsWith('R')&&a.freq>0&&a.jam===level.endsWith('jam')))continue;
      for(const seat of seats.slice(i+1)){
        const id=versus(d,p,seat,level);
        if(!id)absent.push([d,p,seat,level]);
        else assert.equal(nodes[id].actor,seat);
      }
    }
  }
  assert.deepEqual(absent,[]);
});

test("keep 30bb and the defender fixed while changing the opening range",async()=>{
  const {alternatives}=await import('./study/ranges.js');
  const state={depth:30,opener:'CO',defender:'SB',level:'2',axis:'opener'};
  const list=alternatives(state);
  assert.deepEqual(list.map(id=>nodes[id].actor),Array(5).fill('SB'));
  assert.ok(list.includes('d30-UTG-SB-2')&&!list.includes('d30-CO-SB-2'));
  assert.ok(alternatives({...state,axis:'defender'}).includes('c30-BB-CO'));
  assert.ok(alternatives({...state,axis:'depth'}).includes('d20-CO-SB-2'));
});

test('the small blind policy follows the selected tree at the 7bb to 8bb boundary',async()=>{
  const {pairText}=await import('./study/ranges.js');
  for(const depth of ['2','7','8']){
    const text=pairText(['pair',depth,'BTN','BB','2jam','depth','flat','AA']);
    assert.match(text,depth==='8'?/SB 可補盲/:/SB 只能推或蓋/);
  }
});
