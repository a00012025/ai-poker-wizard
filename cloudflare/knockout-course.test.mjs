import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {knockoutCourse} from './study/content/pko/knockout-course.js';

function rowValues(id,section){
  const article=knockoutCourse.find(l=>l.id===id);
  return article.sections[section].chart.rows.map(([,x])=>x);
}

test('each paired example keeps stacks, street, actor, amount invested and tournament stage fixed',()=>{
  const stages=new Set();
  for(const {id,nodeIds,bountyStudy,focus} of knockoutCourse){
    assert.equal(nodeIds[0],bountyStudy.id,id+' must replay the featured PKO hand first');
    const n=nodes[bountyStudy.id];
    assert.equal(n.mode,'PKO');
    assert.ok(n.hands[focus]?.reach>0,id);
    assert.ok(['call','raise','fold','jam'].includes(bountyStudy.metric));
    if(bountyStudy.hand)assert.ok(n.hands[bountyStudy.hand]?.reach>0,id);
    for(let j=0;j<nodeIds.length;j+=2){
      const pko=nodes[nodeIds[j]],regular=nodes[nodeIds[j+1]];
      assert.equal(pko.mode,'PKO',id);
      assert.equal(regular.mode,'ICM',id);
      for(const k of ['stage','positions','actor','stacks','line','pot','street'])
        assert.deepEqual(pko[k],regular[k],id+' '+k);
      stages.add(pko.stage+' '+pko.stacks[5]);
    }
  }
  assert.deepEqual(stages,new Set(['BUBBLE180PT','BUBBLE160PT','BUBBLE152PT','FT']
    .flatMap(s=>[s+' 20',s+' 32'])));
});

test('each lesson pairs a short, correctly keyed chart with the corresponding paragraph',()=>{
  const seen=new Set();
  for(const {id,sections} of knockoutCourse){
    assert.ok(sections.length>=3&&sections.length<=5,id);
    for(const {chart,paragraphs} of sections){
      assert.ok(chart?.insight&&chart.label&&!seen.has(chart.insight),id);
      seen.add(chart.insight);
      assert.ok((chart.after??0)<paragraphs.length,id);
      assert.ok(chart.rows.length<=5&&chart.rows.length>=2,id);
      assert.ok(chart.rows.every(([name,x])=>name&&Number.isFinite(x)),id);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length,id);
    }
  }
});

test('PKO entries include SB completes and use conditional shove frequencies for Q9o',()=>{
  assert.deepEqual(rowValues('ko-bubble-open',0),[46.7,53,66.1]);
  assert.deepEqual(rowValues('ko-bubble-open',1),[58.5,50.5,41.2]);
  assert.deepEqual(rowValues('ko-bubble-open',2),[9.16,6.36,9.71,19.7]);
  assert.deepEqual(rowValues('ko-bubble-open',3),[0,74,85.2,.1]);
});

test('180 remaining compares BTN jams with flatting the same 8bb three-bet',()=>{
  assert.deepEqual(rowValues('ko-button-fourbet',2),[.08261,.08403,.00917,-.04478,-.57621]);
  assert.deepEqual(rowValues('ko-button-fourbet',3),[2.58193,2.60261,2.5911]);
});

test('the nearest stacks do not imply equal pressure, and 98s does not track A2s',()=>{
  assert.deepEqual(rowValues('ko-cutoff',1),[10.43,7.21,12.75,14.93]);
  assert.deepEqual(rowValues('ko-cutoff',2),[50.3,100,100,42.3]);
});

test('152 remaining keeps the 15bb and 10bb all-ins separate, with equity estimates distinct from EV',()=>{
  assert.deepEqual(rowValues('ko-bubble-ace',1),[58.6,57]);
  assert.deepEqual(rowValues('ko-bubble-ace',2),[-.10027,.06715,.22982]);
  assert.deepEqual(rowValues('ko-bubble-ace',3),[0,57.9,0,100]);
  assert.deepEqual(rowValues('ko-bubble-jack',1),[47.8,46.2,43.4]);
  assert.deepEqual(rowValues('ko-bubble-jack',2),[-.23885,.09011,.35582]);
  assert.deepEqual(rowValues('ko-bubble-jack',3),[-.06952,.08185,.25076]);
});

test('on the 36 vs 34 blind table the 4bb open comparison never includes limps',()=>{
  assert.deepEqual(rowValues('ko-bubble-blinds',0),[76.2,43.5,15.4,42.5]);
  assert.deepEqual(rowValues('ko-bubble-blinds',1),[.92,5.81,1.93,0]);
});

test('both final tables compare the same 2bb price, with the 15bb shove isolated on the covering stack',()=>{
  assert.deepEqual(rowValues('ko-final-open',0),[18.4,27.5,24.6,17.2]);
  assert.deepEqual(rowValues('ko-final-open',2),[.05025,-.00282,-.04254,-.08339]);
  assert.deepEqual(rowValues('ko-final-close',0),[43.3,38.8]);
  assert.deepEqual(rowValues('ko-final-close',1),[14.34,14.17]);
});

test('the 8bb range distinguishes higher pairs from two unpaired overcards after removing TT or QQ',()=>{
  // 24 and 12 higher pairs, then 47.033 and 16 two-overcard combos.
  assert.deepEqual(rowValues('ko-button-fourbet',4),[11.97,6.52,23.45,8.69]);
});

test('99 faces more underpairs and fewer overpairs when the big blind reshoves than when calling',()=>{
  assert.deepEqual(rowValues('ko-final-open',4),[13.87,30.93,14.32,7.24]);
});
