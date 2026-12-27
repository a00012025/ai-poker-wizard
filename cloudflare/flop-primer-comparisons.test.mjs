import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {readerData} from './study/reader.js';
import {boardText} from './study/notation.js';

function example(id){
  const entry=articleById.get('core-'+id);
  const {lesson:l}=entry;
  const {lesson:controls,boards}=readerData(l);
  const charts=l.sections.flatMap(s=>s.chart?[s.chart.rows.map(([,v])=>v)]:[]);
  return {charts,boards,entry,controls};
}

test('BTN eights face different folds, calls and jams at two prices after removing both eights',()=>{
  const {charts}=example('ip-blinds');
  assert.deepEqual(charts.at(-1),[31.61,44.16,53.94,43.28,5.63,9.32]);
});

test('after the check, changing the bet price affects BB equity but only the weight of the same BTN 88',()=>{
  const {boards,charts}=example('blinds-ip');
  assert.deepEqual(boards?.BB.examples.find(x=>x.key==='8s7s').values,[64.8,62.5]);
  assert.deepEqual(boards.BB.examples.find(x=>x.key==='8c7c').values,[77.2,76.3]);
  assert.deepEqual(boards.BTN.examples.find(x=>x.key==='8s8h').values,[76.6,76.6]);
  assert.deepEqual(charts.at(-1),[3,69.2,0,0]);
});

test('HJ raises AKo and 87s after checking, then BTN has its own call example facing 4.45bb',()=>{
  const {charts,controls}=example('oop-field');
  assert.deepEqual(charts.at(-2),[.23,45.99,87.81,70.25]);
  const index=controls.nodeIds.indexOf('hj-Ad6s2h-X-vs-R1p35');
  assert.equal(controls.examples[index],'AKo');
  const response=controls.nodeIds.indexOf('hj-Ad6s2h-X-vs-R1p35-vs-R4p45');
  assert.equal(controls.examples[response],'QJs');
});

test('BTN can fold out KT but not KQ with a fifth-pot stab in the single-raised pot',()=>{
  const {charts,controls}=example('ip-field');
  assert.deepEqual(charts.at(-1),[0,2.45,71.1,97.43]);
  const index=controls.nodeIds.indexOf('hj-Ad6s2h-X-vs-R1p35');
  assert.equal(controls.examples[index],'KQo');
});

test('in a raised blind pot, JT has more equity against the half-pot range but a worse call than 87',()=>{
  const {boards,charts}=example('bvb');
  assert.deepEqual(boards?.BB.examples.find(x=>x.key==='JsTd').values,[27.1,36.7]);
  assert.deepEqual(boards.BB.examples.find(x=>x.key==='8s7s').values,[23.8,23.7]);
  assert.deepEqual(charts.at(-1),[.072,-.237,.671]);
});

test('the HJ KQ comparison follows each actual BTN small bet and carries the same suited hands into the export',()=>{
  const {boards,entry,controls}=example('three-ip');
  const frames=entry.lesson.sections.find(s=>s.boardLesson)?.boardLesson.frames;
  assert.deepEqual(frames?.map(f=>f.id),['hj-Ad6s2h-X-vs-R1p35','hj3-Ad6s2h-X-vs-R1p5']);
  for(const frame of frames){
    const i=controls.nodeIds.indexOf(frame.id);
    assert.equal(controls.examples[i],'KQo');
  }
  const text=articleText(entry);
  for(const [combo,values] of [['KhQd',[40,30.3]],['KcQc',[40.8,30.9]],['KsQs',[42.5,33.6]]]){
    assert.deepEqual(boards.HJ.examples.find(x=>x.key===combo).values,values);
    const row=text.split('\n').find(line=>line.startsWith('| HJ | '+boardText(combo)+' |'));
    assert.ok(row&&values.every(v=>row.includes(v+'%')),combo);
  }
});

test('BB pays the balance of the all-in into 61.5bb, against jams only, not the combined raises',()=>{
  const {charts}=example('three-oop');
  assert.deepEqual(charts.at(-1),[17.1,28.13,29.88,63.46]);
});
