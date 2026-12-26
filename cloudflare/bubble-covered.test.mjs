import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import experiment from './study/bubble-folds.json' with {type:'json'};
import nodes from './study/data.js';
import {rate} from './study/third-weights.js';
import {gap} from './study/frequency.js';
import {jamShiftData} from './study/jam-shift-study.js';
import {shiftRows} from './study/jam-shift-display.js';

const replay=experiment.shortCutoff;
const pct=x=>+(100*x).toFixed(2);

test('with CO short the covering blind can lose the hand without being eliminated',()=>{
  const {lesson:opening}=articleById.get('bubble-covered-six');
  assert.ok(opening.foldedCards);
  assert.equal(opening.nodeIds[0],replay.decision);
  assert.equal(nodes[replay.decision].depth,16);
  assert.equal(nodes[replay.jam].depth,4);
  assert.equal(replay.call,3);
  assert.equal(replay.pot,9.5);
  assert.deepEqual(replay.folds.map(k=>nodes[k].actor),['UTG','UTG+1','LJ','HJ','BTN','SB']);
  for(const id of [replay.jam,...replay.folds])assert.ok(opening.nodeIds.includes(id));
  assert.deepEqual(['65s','K9o'].map(h=>rate(replay.decision,'C',h)),[.01,100]);
  const series=opening.sections.map(s=>s.chart.rows.map(r=>r[1]));
  assert.deepEqual(series[0],[35.81,34.52]);
  assert.deepEqual(series[1],[35.81,34.52,33.45,34.37,32.96,34.11]);
  assert.deepEqual(series[2],[.35,-3.21,-.36,-.05]);
});

test('one fixed AJo opponent separates pairing a rank from actual showdown equity',()=>{
  const {lesson}=articleById.get('bubble-covered-six');
  assert.equal(replay.fixedOpponent,'AJo');
  assert.equal(rate(replay.jam,'R4',replay.fixedOpponent),100);
  const before=1-42*41*40*39*38/(48*47*46*45*44);
  for(const result of Object.values(replay.duel)){
    assert.ok(Math.abs(result.hits.base-before)<1e-10);
  }
  assert.deepEqual(lesson.sections[3].chart.rows.map(r=>r[1]),[50.32,48.04,50.32,52.04]);
  const k=replay.duel.K9o;
  assert.ok(k.hits.rate>before&&k.steps.at(-1).equity<k.base);
});

test('the showdown estimates separate the change in opponent weights from the five-card runout',()=>{
  for(const h of Object.values(replay.hands)){
    for(const step of h.steps){
      assert.ok(Math.abs(step.equity-h.base-step.composition-step.runout)<1e-10);
      assert.ok(Math.abs(step.equity-step.win-step.split/2)<1e-10);
      assert.ok(step.margin<.00015);
    }
  }
  const diff=h=>gap(replay.decision,h,'C','F');
  assert.ok(diff('T8o')>0&&diff('98o')<0);
  assert.ok(diff('Q4s')>diff('Q5s'));
  const end=h=>pct(replay.hands[h].steps.at(-1).equity);
  assert.ok(end('Q4s')<end('Q5s'));
  assert.deepEqual([end('T8o'),end('98o')],[33.04,33.02]);
});

test('the bubble boundary is a comparison against the actual solver, not a hard equity filter',()=>{
  const {lesson}=articleById.get('bubble-covered-price');
  assert.equal(lesson.focus,'T8o');
  assert.equal(lesson.nodeIds[0],replay.decision);
  assert.deepEqual(lesson.sections[0].chart.rows.map(r=>r[1]),[31.58,32.95]);
  const close=lesson.sections.find(s=>s.chart.unit===' GTOW EV');
  assert.deepEqual(close.chart.rows.map(r=>r[1]),[-.0047,-.0021,-.00048,.00033,.01244,.03366]);
  assert.deepEqual(lesson.sections.at(-1).chart.rows.map(r=>r[1]),[33.43,33.45]);
});

test('the range edit on the short CO jam isolates both private hands, without six folded players',()=>{
  const {lesson}=articleById.get('bubble-covered-price');
  const spec=lesson.sections.find(s=>s.jamShift)?.jamShift;
  assert.equal(spec?.id,replay.jam);
  const {reader}=jamShiftData(spec);
  const rows=shiftRows(reader,reader.hands[0],0);
  assert.deepEqual(rows.map(r=>[r.hand,pct(r.eq)]),[['T8o',33.88],['98o',34.39]]);
  const more=shiftRows(reader,reader.hands.find(h=>h.hand==='55'),1);
  assert.ok(more.every(r=>r.after===6&&r.eq>r.base));
});
