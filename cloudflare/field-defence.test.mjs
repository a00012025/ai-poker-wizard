import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';
import {fieldDefenceTopics} from './study/content/icm/field-defence-topics.js';

const lessons=fieldDefenceTopics.flatMap(t=>t.list);
function charts(key){
  const l=lessons.find(l=>l.id==='field-defence-'+key);
  assert.ok(l,key);
  return l.sections.filter(s=>s.chart).map(s=>s.chart.rows.map(([,v])=>v));
}
test('field defences replay the actual opener and put the hero on the responding side of the pressure pair',()=>{
  for(const topic of fieldDefenceTopics)assert.equal(topic.key,topic.list[0].id);
  for(const l of lessons){
    const {nodeIds,examples}=lessonStudy(l).controls;
    const n=nodes[nodeIds[0]],p=nodes[n.parent];
    assert.equal(l.focus,handClass(l.holding));
    assert.equal(l.focus,examples[0]);
    assert.equal(n.actor,n.positions[l.pressurePreset.hero],l.id);
    assert.equal(p.actor,n.positions[l.pressurePreset.villain],l.id);
    assert.equal(nodeIds.length,new Set(nodeIds).size);
    for(const [i,id] of nodeIds.entries()){
      const spot=nodes[id];
      assert.ok(spot.hands[examples[i]]?.reach>0,l.id+' '+id);
      assert.equal(spot.mode,'ICM');
      assert.equal(spot.unit,'GTOW EV');
      if(!spot.line[0].includes('R'))continue;
      assert.match(spot.line[0],/^(F-)*R(2|20)(-F)*$/);
      assert.ok(nodeIds.includes(spot.parent));
    }
    for(const {chart:g} of l.sections){
      if(!g)continue;
      for(const [label,v] of g.rows)assert.ok(label&&Number.isFinite(v),l.id);
      if(Array.isArray(g.colors))assert.equal(g.colors.length,g.rows.length,l.id);
    }
  }
});

test('A 15bb big blind defends 64o only versus CO despite identical minimum price',()=>{
  const figures=charts('six-four');
  assert.deepEqual(figures[0],[21.4,14.04,23.48,14.91]);
  assert.deepEqual(figures[1],[10.79,16.39,9.83,15.51]);
  assert.deepEqual(figures[2],[0.03063,-0.01083,0.02164,-0.01938]);
  assert.deepEqual(figures[3],[31.92,31.03,32.04,31.11]);
  assert.deepEqual(figures[4],[0.19891,0.00021,0.18403,0.0095]);
});

test('With 15bb and 66 the BB stops calling after UTG+1 without needing to move the 3bet size',()=>{
  const figures=charts('sixes');
  assert.deepEqual(figures[0],[-0.00599,0.07338,0.19461,0.278,-0.02876,0.04933,0.18148,0.2408]);
  assert.deepEqual(figures[1],[23.42,20.67,18.12,15.55,23.51,20.57,18.17,15.53]);
  assert.deepEqual(figures[2],[45.7,47.3,48.23,49.59,45.65,47.26,48.2,49.65]);
});
test('The 20bb push is only a 15bb call. Removing three broadways flips the ordering of A4s and A8o',()=>{
  const figures=charts('ace-four');
  assert.deepEqual(figures[0],[5.87,3.86,4.7,1.56]);
  assert.deepEqual(figures[1],[-0.10532,0.01655,-0.04836,0.01024,-0.06276,-0.0004,0.07127,-0.02315]);
  assert.deepEqual(figures[2],[45.25,46.12,46.56,47.25,46.08,46.71,49.19,48.33]);
  assert.deepEqual(figures[3],[49.19,41.98,48.33,42.53]);
});
test('ATs and A9s separate at the last three tables. Compare raising to 5bb against flatting, not folding',()=>{
  const figures=charts('ace-ten');
  assert.deepEqual(figures[0],[-0.01,-0.0102,-0.0244,-0.02872,0.05232,0.05077,0.04038]);
  assert.deepEqual(figures[1],[13.24,13.51,13.42,13.97,9.9,10.46,11.05]);
  assert.deepEqual(figures[2],[0.05104,0.05085,0.03982]);
});
test('BB can shove A5s despite a stronger stage penalty as A2o folds',()=>{
  const figures=charts('wheel');
  assert.deepEqual(figures[0],[19.67,52.14,99.96,99.99]);
  assert.deepEqual(figures[1],[-0.00015,-0.00011,0.00218,0.00612]);
  assert.deepEqual(figures[2],[4.06,3.3,5.08,5.56]);
  assert.deepEqual(figures[3],[0.00059,0.00764,-0.0104,-0.02177]);
});

test('30bb BB pockets 88 go from call to jam, with HJ the seat where the two stages disagree',()=>{
  const figures=charts('eights');
  assert.deepEqual(figures[0],[-0.2437,-0.1313,-0.10363,0.00061,0.18078]);
  assert.deepEqual(figures[1],[-0.185,-0.08478,-0.13777,-0.05778,0.10442]);
  assert.deepEqual(figures[2],[10.34,8.17,10.47,8.27]);
  assert.deepEqual(figures[3],[0.00071,0.16243,0.00061,0.06266]);
});
test('BB A2o three actions separate at 30bb: defend versus UTG+1 but choose sizing only on late seats',()=>{
  const figures=charts('deuce');
  assert.deepEqual(figures[0],[-0.01031,0.00014,0.02092,0.0519,0.08583,0.14984]);
  assert.deepEqual(figures[1],[-0.00969,-0.00026,0.05639,0.09414,0.16193]);
  assert.deepEqual(figures[2],[11.55,8.16,6.46,4.81]);
  assert.deepEqual(figures[3],[0.00365,0.00759,0.00447,0.00871]);
});
test('The raise against LJ changes from 7 to 8 and loses more EV than flatting with AQo',()=>{
  const figures=charts('queen');
  assert.deepEqual(figures[0],[0.00011,-0.00024,-0.00068,-0.08448,-0.0845,-0.09067]);
  assert.deepEqual(figures[1],[-0.19893,-0.11396,-0.03297,-0.22363,-0.16503,-0.05816]);
  assert.deepEqual(figures[2],[56.44,57.73,58.76,56.67,57.76,59.04]);
  assert.deepEqual(figures[3],[-0.00049,0.09294,0.18487,-0.00118,0.06219,0.16277]);
});
test('The 34bb BB can cover CO 24 but not HJ 38, even though AJo has equity versus both',()=>{
  const figures=charts('jack');
  assert.deepEqual(figures[0],[-0.12491,-0.15667,-0.11473,-0.17152,0.12182]);
  assert.deepEqual(figures[1],[-0.14597,-0.16624,-0.15899,-0.17639,0.10019]);
  assert.deepEqual(figures[2],[2.72,1.92,4.33,3.05]);
  assert.deepEqual(figures[3],[-0.08695,0.04918,-0.08369,0.03868]);
});
test('34bb covers two openers yet shoving A4s is much less attractive against one of them',()=>{
  const figures=charts('ace-low');
  assert.deepEqual(figures[0],[6.42,61.53,0,11.04,12.77]);
  assert.deepEqual(figures[1],[-0.00545,0.00012,-0.03763,-0.00749,-0.00047]);
  assert.deepEqual(figures[2],[3.47,3.82,5.07,3.54,3.85]);
  assert.deepEqual(figures[3],[44.07,45.53,47.69,44.18,45.62]);
});
test('TT can shove frequently with only a tiny margin at 16 left versus UTG',()=>{
  const figures=charts('tens');
  assert.deepEqual(figures[0],[22,26,28,34,22,26,28]);
  assert.deepEqual(figures[1],[0.04437,0.00041,-0.00195,-0.04158,0.00159,-0.01952,-0.03105]);
  assert.deepEqual(figures[2],[0.04343,-0.00065,0,-0.00013,0.00165,-0.00577,-0.00016]);
  assert.deepEqual(figures[3],[4.28,5.19,5.69,7.6,5.43,6.58,7.19]);
});
