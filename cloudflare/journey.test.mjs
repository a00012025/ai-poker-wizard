import assert from "node:assert/strict";
import test from "node:test";
import nodes from './study/data.js';
import {choices,journeyIndex,steps,treeText} from "./study/journey.js";

const {starts,trees,openingId}=journeyIndex();

test("a lesson path follows the actual bet, caller and changed turn card",()=>{
  const id="c30-BTN-7d6c5c-XB";
  const children=steps(id);
  assert.deepEqual(children.filter(s=>s.code!=="C").map(s=>[s.id,s.code]),[["xr-call","R7.1"]]);
  const next=children.filter(s=>s.code==="C");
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

test("final table trees identify the entire distribution and effective all-in size",()=>{
  assert.match(trees.t17636,/45.*50.*35.*25.*40.*20.*10.*15/);
  assert.equal(steps("t17636-BTN").find(m=>m.code==="R15").jam,true);
});

test("tree links retain the decision, zero index and opportunity cost",()=>{
  const path=['tree','c30-BB-BTN','A9o'];
  const before=treeText(path);
  assert.match(before,/\/study\/spot\/c30-BB-BTN\/A9o\.md/);
  assert.match(before,/\/study\/tree\/c30-BB-BTN\/A9o\/0\.md/);
  assert.doesNotMatch(before,/已選/);
  assert.match(treeText([...path,'0']),/已選.*棄牌.*EV 0 bb.*1\.8 bb/);
  assert.match(treeText([...path,'3']),/已選.*全下.*EV 1\.799 bb.*0\.001 bb/);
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

test("an asymmetric short stack can be selected in the action tree",()=>{
  const available=Object.keys(trees).flatMap(k=>nodes['c30-UTG'].positions.map(p=>openingId(k,p))).filter(Boolean);
  assert.deepEqual(new Set(available),new Set(starts));
});

test('an unselected tree link already compares the played mix and the closest EV alternative',()=>{
  const text=treeText(['tree','d30-CO-SB-2','A5s']);
  assert.match(text,/全下.*57%.*跟注.*43%/);
  assert.match(text,/EV.*相同|相同.*EV/);
  assert.doesNotMatch(text,/已選/);
});

test('A9o high-frequency shove is not presented as worth more than the call',()=>{
  const text=treeText(['tree','c30-BB-BTN','A9o']);
  assert.doesNotMatch(text,/^## .*？$/m);
  assert.match(text,/比較 ATo.*c30-BB-BTN\/ATo\.md/);
  assert.match(text,/全下.*58\.5%.*跟注.*0\.001/);
  assert.match(text,/收斂/);
});

test('a check-back keeps the three available turn cards visible along with the flop raise line',()=>{
  const text=treeText(['tree','c30-BTN-7d6c5c-X','88']);
  assert.match(text,/下注 3\.15bb.*74\.7%/);
  assert.match(text,/過牌.*0\.682/);
  for (const id of ['xx-Kd','xx-9c','xx-2h','c30-BTN-7d6c5c-XB'])assert.ok(text.includes('/tree/'+id+'/'));
  assert.doesNotMatch(text.replace(/\(https:[^)]*\)/g,''),/F-F-|RAI|R1\.9|7d6c5c/);
});

test('a branch with a single sample still has a within-hand EV comparison',()=>{
  const text=treeText(['tree','d20-LJ-BTN-4jam','A9s']);
  assert.match(text,/A9s.*EV/);
  assert.doesNotMatch(text,/NaN|undefined/);
});

test('the open and a low-reach response each explain the relevant baseline',()=>{
  const open=treeText(['tree','c30-BTN','A5s']);
  assert.match(open,/兩盲.+2\.5bb/);
  const rare=treeText(['tree','d20-LJ-BTN-4jam','A9s']);
  assert.match(rare,/0\.024 組/);
});

test('a river eight can give the board a straight without giving A2s an outright winner',()=>{
  const text=treeText(['tree','c30-BTN-7d6c5c9c','A2s']);
  assert.match(text,/8.*公共牌.*順.*平分/);
});

test('a check on the flop does not give the first turn player a free river',()=>{
  const first=treeText(['tree','xx-2h','A7o']);
  const second=treeText(['tree','xx-2h-X','QQ']);
  assert.match(first,/先行.*等對手/);
  assert.doesNotMatch(first,/對手已經過牌/);
  assert.match(second,/對手已經過牌.*免費看河牌/);
});

test('the tree keeps 99.95% visibly mixed in the summary and in the precise action list',()=>{
  const text=treeText(['tree','i25-UTG','77']);
  assert.match(text,/加到 2bb.*99\.9%.*棄牌.*0\.1%/);
  assert.match(text,/77 99\.95%/);
});
