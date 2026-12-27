import test from 'node:test';
import assert from 'node:assert/strict';
import {tournamentBoundaries} from './study/content/core/tournament-boundaries.js';
import nodes from './study/data.js';
import {lessonExample,lessonSequence} from './study/learning.js';
import {featuredStrategy,strategyLines,strategyTables} from './study/strategy-panel.js';
import {bountyPath,bountyView} from './study/knockout-lab.js';

function lesson(key){
  const l=tournamentBoundaries.find(x=>x.id==='core-coverage-'+key);
  assert.ok(l,'No worked comparison for '+key);
  return l;
}
const values=(key,index)=>lesson(key).sections[index].chart.rows.map(([,v])=>v);

test('SB can switch 44 and 55 from a flat to a shove at different opening seats',()=>{
  assert.deepEqual(values('pairs',1),[.31853,.26808,.42776,.50468]);
  assert.deepEqual(values('pairs',3),[-.05045,.07692,-.05149,.10183]);
  assert.deepEqual(values('pairs',4),[-.01283,.10183,.30038]);
});

test('the apparent jump in KTo four-bets comes from a shrinking small-open branch',()=>{
  assert.deepEqual(values('king',0),[12,12,12,6.81,2.81]);
  assert.deepEqual(values('king',1),[0,0,0,94.84,100]);
  assert.deepEqual(values('king',2),[4.72,7.2,2.59,15.97]);
  assert.deepEqual(values('king',4),[-.2184,-.14614,.01101,.1711]);
});

test('BB gets to push 88 over a lone open while the true 10bb shove closes that route',()=>{
  assert.deepEqual(values('eights',0),[.48221,.1864,-.19533,-.45377]);
  assert.deepEqual(values('eights',1),[.34438,-.19533,.2283,-.45377]);
  assert.deepEqual(values('eights',2),[54.58,54.29,52.13,48.47]);
  assert.deepEqual(values('eights',4),[-.22412,.11205]);
});

test('holding ATo changes the AJ+ fraction of the two BTN shove ranges',()=>{
  assert.deepEqual(values('button',0),[8.95,6.47]);
  assert.deepEqual(values('button',1),[9.35,1.47]);
  assert.deepEqual(values('button',2),[11.55,28.49]);
  assert.deepEqual(values('button',4),[.15742,-.27638,.31363,-.24103]);
});

test('the reverse confrontation uses the BB shove and only the button hands left after opening small',()=>{
  assert.deepEqual(values('defend',0),[26.25,26.73]);
  assert.deepEqual(values('defend',1),[1.77,9.55]);
  assert.deepEqual(values('defend',3),[10.12,18.42]);
  assert.deepEqual(values('defend',4),[.2434,-.24404,.06504,-.27085]);
  assert.deepEqual(values('defend',5),[50.94,52.44,54.76,54.25]);
});

test('a fixed 10bb SB has four different opponents, with separate incentives for them to call',()=>{
  assert.deepEqual(values('tens',0),[77.07,75.3,50.02,44.66]);
  assert.deepEqual(values('tens',1),[13.13,13.44,4.89,2.74]);
  assert.deepEqual(values('tens',3),[-.02419,-.00913,-.00174,.0078]);
});

test('only 24bb is a true shove, and A5s reaches the last call with about one combination',()=>{
  assert.deepEqual(values('wheel',0),[.93,1.15]);
  assert.deepEqual(values('wheel',1),[32.98,3.8,25.87]);
  assert.deepEqual(values('wheel',2),[38.8,36.46]);
  assert.deepEqual(values('wheel',4),[-.27274,.17478,-.35007,.18815]);
});

test('the opener can give up QTs while the first flat can now call the same 8.5bb squeeze',()=>{
  assert.deepEqual(values('squeeze',1),[.14937,.17967,.00568,-.21358]);
  assert.deepEqual(values('squeeze',3),[-.01085,.04103]);
  assert.deepEqual(lesson('squeeze').sections.at(-1).chart.rows.map(([,v])=>v),[-1.49665,-.54088]);
});

test('after the BTN calls 8.5 the same SB QTs folds despite the lower price and ATs can continue',()=>{
  const id='after25-PKO-BTN-SB-BB-raise-C-SB',prior='sqp25-BTN-SB-BB-raise';
  const n=nodes[id],l=lesson('squeeze'),fold=nodes[prior+'-F'];
  assert.ok(l.nodeIds.includes(id));
  assert.deepEqual([n.actor,n.line[0],n.pot],['SB','F-F-F-F-F-R2-C-R8.5-C',20]);
  assert.deepEqual([fold,n].map(r=>[r.pot+6.5,r.hands.QTs.reach,r.hands.QTs.freq[1],r.hands.QTs.ev[1]]),
    [[20,3.944,1,.04103],[26.5,3.944,0,-.20519]]);
  const calls=nodes[prior].hands;
  const left=['AA','QJs','ATs','KTs'].map((h,i)=>+((i?3:6)*calls[h].freq[1]).toFixed(2));
  assert.deepEqual(left,[6,3,2.98,2.92]);
  assert.deepEqual(values('squeeze',4),left);
  assert.deepEqual(values('squeeze',5),[0,4.84,17.6,84.45]);
  assert.equal(n.hands.ATs.reach,1.0696);
  assert.equal(n.hands.ATs.freq[0],0);
  assert.doesNotMatch(l.resolution,/只驗證.*棄牌/);
});

test('replays deal a reachable hand to each seat and FT comparisons open on the correct side',()=>{
  for(const l of tournamentBoundaries){
    const ids=lessonSequence(l);
    const group=ids.map(id=>nodes[id]);
    const example=lessonExample(l,group);
    assert.equal(example(group[0]),l.focus,l.id);
    assert.equal(new Set(ids).size,ids.length,l.id);
    for(const n of group)assert.ok(n?.hands[example(n)]?.reach>0,l.id);
    for(const {chart} of l.sections){
      assert.ok(chart.rows.every(([,v])=>Number.isFinite(v)),chart.label);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length,chart.label);
    }
    if(l.topic==='pko'){
      const {current,hand}=bountyView(bountyPath(l.bountyStudy).split('/'));
      assert.equal(current.knockout.id,ids[0],l.id);
      assert.ok(ids.includes(current.regular.id),l.id);
      assert.equal(hand,l.focus,l.id);
    }
    if(l.topic!=='final_table')continue;
    const {id,spot,hand}=featuredStrategy(l);
    const table=strategyTables().find(t=>t.id===id);
    assert.equal(strategyLines(table)[spot],ids[0],l.id);
    assert.equal(hand,l.focus,l.id);
  }
});

test('Each of the new table comparisons is reachable from the matching foundation decision',async()=>{
  const {neighbors}=await import('./study/catalog.js');
  for(const l of tournamentBoundaries){
    const entry=neighbors(l);
    assert.ok(entry?.unit?.list.includes(l),l.id);
    assert.equal(entry.unit.topic,l.topic);
    if(l.topic==='final_table')assert.equal(entry.unit.key,l.focus==='T4s'?'final-four':'final-catch');
    if(l.topic==='pko')assert.equal(entry.unit.key,'pko-open');
  }
});
