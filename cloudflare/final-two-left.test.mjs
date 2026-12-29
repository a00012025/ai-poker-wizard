import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {seatOrder} from './study/notation.js';
import {strategyPreset,strategyTables,strategyLines,baseline} from './study/strategy-panel.js';
import {studyText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';

const bb='t17687-BB-CO',chip='s17687-BB-CO';

function data(slug,first,hand){
  const a=articleById.get('ft-two-'+slug)?.lesson;
  assert.ok(a,slug);
  const {controls}=lessonStudy(a);
  assert.equal(controls.nodeIds[0],first);
  assert.equal(a.focus,hand);
  const text=studyText('/study/lesson/'+exampleId(a.id));
  assert.ok(text.includes(a.rule));
  for(const id of a.nodeIds){
    const n=nodes[id];
    assert.ok(n.mode==='ChipEV'||n.mode==='ICM',n.mode);
    assert.deepEqual(n.stacks,[23,29,75,35,15,20,26,17],id);
  }
  return a.sections.map(s=>s.chart.rows.map(([,n])=>n));
}

test('CO gets covered by two blinds, but the BB opening defence compares 15 effective with the same chip stakes',()=>{
  const rows=data('left',bb,'QJs');
  const {lesson}=articleById.get('ft-two-left');
  const preset=strategyPreset(lesson.strategyStudy.split('/'));
  const table=strategyTables().find(t=>t.id===preset.id);
  assert.equal(preset.hand,'QJs');
  assert.equal(seatOrder[preset.hero],'BB');
  assert.equal(seatOrder[preset.villain],'CO');
  assert.equal(strategyLines(table)[preset.spot],bb);
  assert.equal(baseline(table,preset.spot),chip);
  assert.deepEqual(nodes[bb].line,nodes[chip].line);
  assert.equal(nodes[bb].pot,4.5);
  assert.deepEqual(rows[0],[13.02,11.38,8.04,8.72]);
  assert.deepEqual(rows[1],[17.78,20.34,12.25,2.9]);
  assert.deepEqual(rows[2],[50.57,81.35,33.59,54.52]);
  assert.deepEqual(rows[3],[60.76,29.81,1.49,5.03,15.99,11.6]);
  assert.deepEqual(rows[4],[0,100,99.98,0,100,0]);
  assert.deepEqual(rows[5],[44.06,51.58,62.21]);
  assert.deepEqual(rows[6],[.01576,-.06722,.09964]);
  assert.deepEqual(rows[7],[.0078,.02203,-.01642]);
});
test('A suited wheel ace can jam more often with less showdown equity and an almost tied call',()=>{
  const rows=data('wheel',bb,'A5s');
  assert.deepEqual(rows[0],[99.99,100,100,95.05,0,3.41]);
  assert.deepEqual(rows[1],[43.88,45.02,44.88,51.58,56.54,59.56]);
  assert.deepEqual(rows[2],[.0073,.01214,.00899,-.00065,-.01639,-.06722]);
  assert.deepEqual(rows[3],[98.4,8.72,.13,99.98,97.64,100]);
  assert.deepEqual(rows[4],[99.99,100,95.05,0,100,0]);
  assert.deepEqual(rows[5],[-.04808,.02244,.09964,.1864]);
  assert.deepEqual(rows[6],[.03359,-.01722,.0078,.02203]);
});
test('similar fold rates and flatting 66 hide very different returns against the actual folds',()=>{
  const rows=data('targets',bb,'A5s');
  const {lesson:l}=articleById.get('ft-two-targets');
  const [small,jam]=l.nodeIds.slice(-2).map(id=>nodes[id]);
  assert.ok([small,jam].every(x=>x.parent===bb&&x.actor==='CO'));
  assert.deepEqual([small.pot,jam.pot],[8.5,18.5]);
  assert.deepEqual(rows[0],[64.08,64.59,64.99,64.89]);
  assert.deepEqual(rows[1],[83.63,59.72,59.72,62.72]);
  assert.deepEqual(rows[2],[45.97,43.5,64.93,73.06]);
  assert.deepEqual(rows[3],[48.28,52.03,62.07,69.81]);
  assert.deepEqual(rows[4],[36.54,32.24,32.1,48.16]);
  assert.deepEqual(rows[5],[.01576,-.00065,-.06722,.09964]);
  assert.deepEqual(rows[6],[0,100,0,100,13.92,100,0,100]);
  assert.deepEqual(rows[7],[59.64,53.29,48.16]);
  assert.deepEqual(rows[8],[-.20154,-.1068,.03898,.0078]);
});
test('ICM can price out even a chip-profitable call against the specific jam and a different ATo still continues',()=>{
  const rows=data('reraise',bb,'A3o');
  const {lesson:l}=articleById.get('ft-two-reraise');
  const [a,b]=l.nodeIds.slice(-2).map(id=>nodes[id]);
  assert.deepEqual([a.actor,b.actor,a.pot,b.pot],['BB','BB',21.5,21.5]);
  assert.ok(!b.hands.A3o);
  assert.equal(a.hands.A5o,undefined);
  assert.deepEqual(rows[0],[54.63,67.95,.03,0,63.77,23.19]);
  assert.deepEqual(rows[1],[.00788,.00234,-.0047,-.01873,.00311,.00058]);
  assert.deepEqual(rows[2],[46.33,45.96,46.43,45.62]);
  assert.deepEqual(rows[3],[100,100,100,90.58,6.78,0]);
  assert.deepEqual(rows[4],[0,0,0,100,100]);
  assert.deepEqual(rows[5],[34.61,34.93,36.05,42.25,53.29]);
  assert.deepEqual(rows[6],[.901,1.004,1.357,3.308,6.786]);
  assert.deepEqual(rows[7],[-.40931,-.35691,-.26997,.42147,1.55942]);
  assert.deepEqual(rows[8],[32.52,45.52,44.26,13.18,23.22,41.3]);
  assert.deepEqual(rows[9],[30.94,34.93,36.02,42.25]);
});
