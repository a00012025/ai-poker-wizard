import test from 'node:test';
import assert from 'node:assert/strict';
import tables from './study/icm.json' with {type:'json'};
import {baseline,lineKey,actionShares,strategyTables} from './study/strategy-panel.js';
import nodes from './study/data.js';

test("a BTN who covers both blinds can effectively jam 15bb with 20bb",()=>{
  const t=strategyTables().find(t=>t.track==='far'&&t.stage==='FT');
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
  assert.match(handText,/泡沫期 15\.2%.*剩 152 人/);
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

test('a strategy at the last step of the timeline keeps that comparison on its pressure link',async()=>{
  const {strategyText}=await import('./study/strategy-panel.js');
  const p=['strategy','t17636','5','7','BTN','all','jam'];
  assert.ok(strategyText([...p,'timeline']).includes('/pressure/t17636/5/7/timeline.md'));
  assert.ok(strategyText(p).includes('/pressure/t17636/5/7.md'));
});

test('only the current strategy and a matching ChipEV table are emphasized, never an unrelated baseline',async()=>{
  const {comparison}=await import('./study/strategy-panel.js');
  for(const [id,expected] of [['t17636',['s17636-BTN','t17636-BTN']],['t1053',['t1053-BTN']]]){
    const t=tables.find(r=>r.id===id);
    const html=comparison(t,5,7,true,{spot:'BTN',hand:'',metric:'jam'});
    const visible=html.split('<details')[0];
    assert.deepEqual([...visible.matchAll(/data-review="([^"]+)"/g)].map(m=>m[1]),expected);
    assert.ok(html.includes('data-review="ift-BTN"'));
    if(id==='t17636')assert.ok(visible.includes('24.6%')&&visible.includes('24.7%'));
  }
});

test('strategy rows and the reading version describe opening sizes without internal solver codes',async()=>{
  const {comparison,strategyText}=await import('./study/strategy-panel.js');
  const t=tables.find(r=>r.id==='t17311');
  const rows=comparison(t,7,5,true,{spot:'BB-BTN',hand:'AJs',metric:'jam'}).replace(/<[^>]+>/g,'');
  const text=strategyText('strategy/t17311/7/5/BB-BTN/AJs/jam'.split('/')).replace(/https?:\/\/\S+/g,'');
  for(const s of [rows,text]){
    assert.doesNotMatch(s,/\bRAI\b|\bR\d|F-F-|BUBBLE\d|PCT\d/);
    assert.match(s,/BTN.*2\s?bb/);
  }
});
