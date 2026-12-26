import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {rate} from './study/third-weights.js';

const end='fu-11601-HJ-BB-R5-R15';
const last='ft-17138-BTN-BB-R2-R8-R16-R32';

test('the bubble lesson measures the 15bb stack that actually made the small 3bet',()=>{
  const bb=nodes[end];
  assert.equal(bb?.actor,'BB');
  assert.equal(bb.pot,21.5);
  assert.equal(bb.hands.AJs.reach,1.0912);
  assert.equal(rate(end,'C','AJs'),100);
  const {lesson}=articleById.get('bubble-blind-return');
  assert.equal(lesson.nodeIds[0],end);
  const direct='fu-11601-HJ-BB-R15';
  assert.ok(lesson.nodeIds.includes(direct));
  assert.equal(rate(direct,'C','T9s'),0);
  assert.equal(rate(bb.parent,'R15','T9s'),100);
  assert.equal(rate(direct,'C','A3o'),0);
  assert.equal(rate(bb.parent,'R15','A3o'),47.8);
  const games=lesson.nodeIds.map(id=>nodes[id]).filter(n=>n.actor==='BB'&&n.line[0].endsWith('-R15'));
  assert.deepEqual(games.map(n=>n.pot).sort((a,b)=>a-b),[21,21,21.5,21.5]);
  for(const n of games)assert.deepEqual(n.stacks,bb.stacks);
});

test('the last decision belongs to BTN and takes the 4bet path, separate from a direct shove',()=>{
  const n=nodes[last];
  assert.equal(n?.actor,'BTN');
  assert.equal(n.parent,'k17138-BB-BTN4');
  assert.equal(n.pot,49.5);
  assert.deepEqual(n.stacks.slice(-3),[32,36,34]);
  assert.equal(rate(last,'C','ATo'),0);
  assert.equal(rate(last,'C','TT'),100);
  const {lesson}=articleById.get('ft-last-chip');
  assert.equal(lesson.nodeIds[0],last);
  assert.ok(lesson.nodeIds.includes('k17138-BB-BTN4-jam'));
});

test('moving from 25% left to the bubble changes whom HJ can stack with kings',()=>{
  const {lesson}=articleById.get('bubble-kings-flat');
  const [price,range,showdown]=lesson.sections;
  assert.deepEqual(price.chart.rows.map(([,v])=>v),[100,.12,.02,100]);
  assert.deepEqual(range.chart.rows.map(([,v])=>v),[100,0,53.96,0,70.08,2.09]);
  assert.deepEqual(showdown.chart.rows.map(([,v])=>v),[53.7,26.29,27.86,24.79]);
});

test('BB has a bluffing decision against a 16bb raise that disappears against the openers 32bb shove',()=>{
  const {lesson}=articleById.get('ft-last-raise');
  const sizes=['k17138-BB-BTN4','k17138-BB-BTN4-jam'];
  assert.deepEqual(sizes.map(id=>Object.keys(nodes[id].hands).length),[40,40]);
  assert.deepEqual(lesson.sections[0].chart.rows.map(([,v])=>v),[100,0,93.06,0,83.78,0]);
  assert.equal(lesson.nodeIds[0],sizes[0]);
  const direct=nodes['t17657-BTN-BB3'];
  assert.ok(lesson.nodeIds.includes('t17657-BTN-BB3'));
  assert.ok(direct.line[0].endsWith('-R9'));
  assert.equal(direct.actions.some(a=>a.code==='R16'),false);
});

test('after BB cold shoves, the opener still acts before the 3bettor',()=>{
  const utg=nodes['br-d30-UTG-LJ-2-R6.3-F-F-F-F-RAI'];
  const lj=nodes['br-d30-UTG-LJ-2-R6.3-F-F-F-F-RAI-F'];
  assert.equal(utg?.actor,'UTG');
  assert.equal(lj?.actor,'LJ');
  assert.equal(lj.line[0],utg.line[0]+'-F');
  for(const row of [utg,lj]){
    assert.ok(row.actions.some(a=>a.code==='C'&&a.freq>0));
    assert.equal(Object.keys(row.hands).length,row.mass.filter(w=>w>0).length);
  }
});
