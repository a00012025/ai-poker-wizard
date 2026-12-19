import test from 'node:test';
import assert from 'node:assert/strict';
import tables from './study/icm.json' with {type:'json'};
import {baseline,lineKey,actionShares} from './study/strategy-panel.js';
import nodes from './study/data.js';

test("a BTN who covers both blinds can effectively jam 15bb with 20bb",()=>{
  const t=tables.find(t=>t.track==='far'&&t.stage==='FT');
  assert.equal(t.lines.BTN,'t17636-BTN');
  assert.equal(t.lines['BB-BTN-jam'],'t17636-BB-BTN-jam');
  assert.ok(Math.abs(actionShares(nodes[t.lines.BTN]).jam-.245748)<.00001);
  assert.equal(lineKey(nodes[t.lines['BB-BTN-jam']]),'BB-BTN-jam');
  assert.ok(actionShares(nodes[t.lines['BB-BTN-jam']]).call>0);
});
test("chip comparisons use all eight stacks and do not merge replies to different opening actions",()=>{
  const t=tables.find(t=>t.track==='far'&&t.stage==='FT');
  assert.equal(baseline(t,'UTG'),'s17636-UTG');
  assert.equal(baseline({...t,stacks:[...t.stacks].reverse()},'UTG'),undefined);
  assert.equal(baseline({stacks:Array(8).fill(10)},'BB-BTN-jam'),'c10-BB-BTN');
  assert.equal(baseline({stacks:Array(8).fill(10)},'BB-BTN'),'d10-BTN-BB-2');
});

test('a strategy permalink retains perspective, selected metric, and whole-range reference',async()=>{
  const {strategyPreset,strategyText}=await import('./study/strategy-panel.js');
  const parts=['strategy','t17636','5','7','BTN','all','jam'];
  assert.deepEqual(strategyPreset(parts),{id:'t17636',hero:5,villain:7,spot:'BTN',hand:'',metric:'jam',final:true});
  const text=strategyText(parts);
  assert.match(text,/BTN → BB/);
  assert.match(text,/24\.57%/);
  assert.ok(text.includes('spot/s17636-BTN.md'));
  assert.ok(text.includes('/strategy/t17636/5/7/BTN/all/jam'));
  const handText=strategyText([...parts.with(5,'A5s'),'timeline']);
  assert.match(handText,/BUBBLE152PT/);
  assert.match(handText,/spot\/t17636-BTN\/A5s\.md/);
  assert.equal(strategyPreset([...parts,'timeline']).final,false);
});

test('switching between seats or to a table missing the branch preserves the hand',async()=>{
  const {selection}=await import('./study/strategy-panel.js');
  const t=tables.find(x=>x.id==='t17636');
  const initial=selection(t,5,7,{hand:'A5s',metric:'jam'});
  assert.equal(initial.spot,'BTN');
  assert.deepEqual(selection(t,7,5,{hand:initial.hand,metric:initial.metric}),{spot:'BB-BTN',metric:'jam',hand:'A5s'});
  assert.deepEqual(selection({lines:{UTG:'example'}},7,5,initial),{spot:'UTG',metric:'jam',hand:'A5s'});
});

test('unavailable strategy selections and untrusted dimensions return null',async()=>{
  const {strategyPreset,strategyText}=await import('./study/strategy-panel.js');
  const p=['strategy','t17636','5','7','BTN','all','jam'];
  for(const bad of [null,p.slice(0,-1),p.with(1,'unknown'),p.with(2,'7'),p.with(3,'-1'),p.with(4,'constructor'),p.with(5,'AK'),p.with(6,'<x>'),[...p,'other']]){
    assert.equal(strategyPreset(bad),null);
    assert.equal(strategyText(bad),null);
  }
});
