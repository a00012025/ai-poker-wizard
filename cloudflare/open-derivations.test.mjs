import {test} from 'node:test';
import assert from 'node:assert/strict';
import {preflop} from './study/content/preflop/preflop.js';
import {depthCourse} from './study/content/preflop/depth-course.js';

const lessons=new Map([...preflop,...depthCourse].map(l=>[l.id,l]));
const comparisons=[
  ['first-in','bb',[-1.676,0,1.941],['d30-BTN-BB-3jam']],
  ['defend','%',[100,46,100,61],['c30-BB-UTG','c30-BB-UTG+1']],
  ['queen-nine','bb',[-.025,.018,.229,.25,.347],['c30-CO']],
  ['short-button',' 組',[2.13,3.33,2.46,3.12],['c10-BTN','d10-BTN-BB-2','c10-BB-BTN']],
  ['six-six','bb',[.084,-.889,.787,-.002],['c30-BTN-BB3','d30-BTN-BB-3jam']],
  ['call-ten','%',[0,100,94,0],['c10-BTN','c10-SB']],
  ['blind-war','bb',[-.08,.058,.045,.155],['bc10-C-R2.5','bc10-C-R4','bc10-C-RAI']],
  ['icm-big-blind','%',[100,49,0,100,0],['i25-BB-BTN']],
  ['bounty-defense',' GTOW EV',[-.01985,.00013,.02126,-.01914,-.13981],['p25-BB-BTN']],
  ['bounty-blinds',' GTOW EV',[-.00231,-.00098,.05468,.01266],['p25-BB-SB']],
  ['last-blinds','bb',[.651,.307,-.007,-.324],['c2-BB-BTN','c3-BB-BTN','c4-BB-BTN','c5-BB-BTN']],
  ['micro-swap','bb',[.358,-.078,.744,.385],['c4-BB-UTG','c5-BB-UTG']],
  ['ace-four','bb',[-.064,-.013,-.141,-.045],['c12-UTG']],
  ['six-crossing','bb',[-1.314,.163,-1.018,.261,4.01],['c14-BB-BTN','d14-BTN-BB-2jam']],
  ['deep-queen','bb',[2.317,-3.016,5.568,1.736],['d80-CO-BTN-4','d80-CO-BTN-4jam']],
  ['deuces','bb',[-.377,-.001,.087,.204],['d50-BTN-BB-3','d80-BTN-BB-3']],
];
for(const [id,unit,values,ids]of comparisons){
  test(id+' compares the intended hand or action at its own decision and exposes the underlying nodes',()=>{
    const l=lessons.get(id);
    const section=l.sections[2];
    const chart=section?.chart;
    assert.ok(chart?.insight,id);
    assert.ok((chart.after??0)<section.paragraphs.length);
    assert.equal(chart.unit,unit);
    assert.deepEqual(chart.rows.map(([,n])=>n),values);
    for(const key of ids)assert.ok(l.nodeIds.includes(key),key);
  });
}

test('an isolation raise needs to beat the free check, and the observed fold rate is conditional on size',()=>{
  const l=lessons.get('free-flop');
  const chart=l.sections[2]?.chart;
  assert.ok(chart?.insight);
  assert.equal(chart.unit,'%');
  assert.deepEqual(chart.rows.map(([,n])=>n),[68,44.7,78,62.4]);
  for(const id of ['bc30-C-R3.5','bc30-C-R6'])assert.ok(l.nodeIds.includes(id),id);
});
