import assert from "node:assert/strict";
import test from "node:test";
import nodes from './study/data.js';
import {choices,steps,starts,treeText} from "./study/journey.js";

test("a lesson path follows the actual bet, caller and changed turn card",()=>{
  const id="c30-BTN-7d6c5c-XB";
  const next=steps(id);
  assert.equal(next.length,3);
  assert.deepEqual(next.map(s=>s.code),["C","C","C"]);
  assert.equal(new Set(next.map(s=>s.board)).size,3);
  assert.equal(steps("c30-BTN").find(x=>x.id==="c30-BB-BTN").code,"R2.1");
  assert.equal(steps("c10-BTN").find(x=>x.id==="c10-BB-BTN").code,"RAI");
});

test("all published nodes are reachable within the studied lines with a real decision",()=>{
  const seen=new Set();
  function visit(id){
    if(seen.has(id))return;
    seen.add(id);
    const node=nodes[id];
    assert.ok(choices(node).length>=2);
    for(const child of steps(id)){
      assert.ok(node.actions.some(a=>a.code===child.code && a.freq>0),child.id);
      visit(child.id);
    }
  }
  starts.forEach(visit);
  assert.equal(seen.size,Object.keys(nodes).length);
});

test("final table trees identify the entire distribution and effective all-in size",async()=>{
  const {trees}=await import('./study/journey.js');
  assert.match(trees.t17636,/45.*50.*35.*25.*40.*20.*10.*15/);
  assert.equal(steps("t17636-BTN").find(m=>m.code==="R15").jam,true);
});

test("tree links retain the decision, zero index and opportunity cost",()=>{
  const path=['tree','c30-BB-BTN','A9o'];
  const before=treeText(path);
  assert.match(before,/\/study\/spot\/c30-BB-BTN\/A9o\.md/);
  assert.match(before,/\/study\/tree\/c30-BB-BTN\/A9o\/0\.md/);
  assert.doesNotMatch(before,/已選/);
  assert.match(treeText([...path,'0']),/已選.*Fold.*EV 0 bb.*1\.8 bb/);
  assert.match(treeText([...path,'3']),/已選.*All in.*EV 1\.799 bb.*0\.001 bb/);
});

test("a flop decision has the ordered trail and three independently playable turn cards",()=>{
  const text=treeText(['tree','c30-BTN-7d6c5c-XB','QJo','1']);
  assert.match(text,/\/tree\/c30-BTN\/\w+\/1\.md[\s\S]*\/tree\/c30-BB-BTN\/\w+\/1\.md[\s\S]*\/tree\/c30-BTN-7d6c5c-X\/\w+\/2\.md/);
  assert.equal(new Set(text.match(/\/tree\/c30-BTN-7d6c5c(?:2h|Kd|9c)\/\w+\.md/g)).size,3);
  assert.doesNotMatch(text,/NaN|undefined/);
});

test("tree preset accepts only sampled hands and canonical indices for that decision",()=>{
  const path=['tree','c30-BTN','A5s'];
  for(const invalid of [undefined,[],['spot',...path.slice(1)],['tree','constructor','A5s'],
    ['tree','c30-BTN','constructor'],['tree','c30-BTN-7d6c5c-XB','QQ'],
    ...['','00','3','-1','1.0','1e0','R2.1',0].map(i=>[...path,i]),[...path,'1','2']])
    assert.equal(treeText(invalid),null);
});
