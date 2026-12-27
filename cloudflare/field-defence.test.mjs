import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {madeCategory} from './study/runout.js';
import {boardText} from './study/notation.js';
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
    // Replay the scenario in the lead, even when the chart starts at an earlier stage.
    const remaining=l.intro.match(/剩 (\d+) 人/);
    if(remaining)assert.equal(l.pressurePreset.remaining,Number(remaining[1]),l.id);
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

test('AKo facing a 30bb stack can shove from LJ but call from BB despite an identical knockout premium at 160 left',()=>{
  const figures=charts('first-king');
  assert.deepEqual(figures[0],[0,87.37,91.09,50.08,0.19]);
  assert.deepEqual(figures[1],[-0.02701,0.13282,0.13392,0.0164,-0.05114]);
  assert.deepEqual(figures[2],[-0.08679,0.00737,0.001,-0.0006,-0.05116]);
  assert.deepEqual(figures[3],[10.02,9.69,9.78,8.4,8.16]);
  assert.deepEqual(figures[4],[-0.0617,-0.05323,-0.06198,-0.04611,-0.07919]);
});
test('HJ flatting A5s can gain on raising while A4s keeps a smaller postflop alternative',()=>{
  const figures=charts('small-ace');
  assert.deepEqual(figures[0],[79.56,99.91,4.03,99.97,0.07,82.98]);
  assert.deepEqual(figures[1],[0.0028,0.00858,-0.00316,0.00293,-0.00976,0.00148]);
  assert.deepEqual(figures[2],[44.33,43.73,44.75,44.05,44.78,44.11]);
  assert.deepEqual(figures[3],[-1.21938,-0.93692,-0.00727]);
});
test('A4s plays the board pair with an ace kicker on the flop where A5s has trips',()=>{
  const l=lessons.find(l=>l.id==='field-defence-small-ace'),board='5s5cKd';
  const example=l.sections.flatMap(s=>s.paragraphs).find(p=>p.includes(boardText(board)));
  assert.equal(madeCategory(board,l.holding),3);
  assert.equal(madeCategory(board,'Ah4h'),1);
  assert.match(example,/A5s[^。]*三條/);
  assert.match(example,/A4s[^。]*一對/);
});
test('A5s versus a 50bb opener. Compare 35bb LJ and 25bb HJ with the same conditional equity on the same table',()=>{
  const figures=charts('fifty');
  assert.deepEqual(figures[0],[9.56,13.47,13.1,14.85]);
  assert.deepEqual(figures[1],[44.1,48.04,45.89,48.04]);
  assert.deepEqual(figures[2],[0.00333,0.00597,-0.02813,-0.01116]);
  assert.deepEqual(figures[3],[0.00419,0.00576,0.00006,0.00018]);
  assert.deepEqual(figures[4],[61.38,16.56,94.25,90.63]);
});

test('A8s and AJo respond differently from CO, BTN and SB to the same 30bb early opener',()=>{
  const figures=charts('eight-jack');
  assert.deepEqual(figures[0],[0,2.18,23.64,22.79,11.88,63.31,51.41,81.02,92.31]);
  assert.deepEqual(figures[1],[-0.03315,-0.00184,-0.00044,0.00396,-0.00035,0.01714,0.04731,0.04079,0.05489]);
  assert.deepEqual(figures[2],[0.03634,0.0014,0.00033,0.00011,-0.00016,0.00104,-0.00054,-0.00188,0]);
  assert.deepEqual(figures[3],[97.12,88.18,95.22,63.33,88.76,16.83,10.01,46.05,1.1]);
  assert.deepEqual(figures[4],[54.49,46.79,54.22,46.4,54.31,46.8]);
});
test('Against a 26bb opener, AQo plays for 24bb on the cutoff and up to 32bb including the blinds on the button',()=>{
  const figures=charts('cover-queen');
  assert.deepEqual(figures[0],[8.05,12.73,14.9,7.43,9.48,7.85]);
  assert.deepEqual(figures[1],[11.39,13.49,15.91]);
  assert.deepEqual(figures[2],[0.06081,-0.0294,-0.03121,0.13332,0.02747,0.05191]);
  assert.deepEqual(figures[3],[0.00033,0.04581,0.04543,0,-0.00141,-0.00276]);
  assert.deepEqual(figures[4],[0.01856,-0.00481,-0.0061,0.08047,0.03886,0.04073]);
});
test('KQs gives up more than KQo when the same BTN or CO 3bet sees HJ open',()=>{
  const figures=charts('suited-king');
  assert.deepEqual(figures[0],[100,100,95.87,81.63,88.17,92.55]);
  assert.deepEqual(figures[1],[49.87,52.4,49.7,52.25,50.34,52.86]);
  assert.deepEqual(figures[2],[0.06094,0.05003,0.00967,0.00007,0.00097,0.00133]);
  assert.deepEqual(figures[3],[-0.01688,-0.00295,-0.054,-0.09543,-0.06053,-0.06967]);
});
test('SB defends against a 38bb HJ with a 36bb stack, keeping the BB in the calculation',()=>{
  const figures=charts('nine-seat');
  assert.deepEqual(figures[0],[13.59,17.88]);
  assert.deepEqual(figures[1],[-0.00295,-0.0286,0.00695,-0.01342]);
  assert.deepEqual(figures[2],[51.96,41.92,41.32,53.03,43.03,42.37]);
  assert.deepEqual(figures[3],[0.00291,0.00576,0.00325,0.00005,-0.00046,-0.00196]);
  assert.deepEqual(figures[4],[-0.0107,-0.00545,0.00362,-0.0052,0.00155,0.00844]);
});
