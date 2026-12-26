import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {replay} from './study/notation.js';

const before='return-7965-BTN-R2-F-',after='br-t11618-BTN-R2-F-';
const allIn=[before+'R12',after+'R12'],small=[before+'R4',after+'R4p5'];
const sides=['ft-7965-BTN-BB-R2','bub-11618-BTN-BB-R2'];
const opens=['f7965-BTN','t11618-BTN'];

function inspect(suffix,cards,line){
  const l=articleById.get('bubble-button-chip-'+suffix)?.lesson;
  assert.ok(l,suffix);
  const {controls}=lessonStudy(l);
  assert.equal(controls.holding,cards);
  assert.equal(controls.nodeIds[0],line[0]);
  for(const key of [...line,...sides,...opens]){
    assert.ok(controls.nodeIds.includes(key),key);
    const node=nodes[key];
    assert.equal(replay(node).next,node.actor);
    assert.deepEqual(node.stacks,[24,18,22,50,4,12,14,16]);
  }
  return l.sections.map(s=>s.chart);
}
const values=c=>c.rows.map(r=>r[1]);

test('JTs leaves the 2bb range entirely and cannot be counted as an extra fold',()=>{
  const c=inspect('jack','JsTs',allIn);
  assert.deepEqual(values(c[0]),[41.21,0,99.97,0,100,0]);
  assert.deepEqual(values(c[1]),[148.37,133.71,71.07,49.49]);
  assert.deepEqual(values(c[2]),[46.15,44.32,24.93,5.17]);
  assert.deepEqual(values(c[3]),[2.68,.18,1.95,4.08,2.16,3.99]);
  assert.deepEqual(values(c[4]),[100,100,100,0,10.3,0]);
});

test('K9o crosses the chip price while the call with K9s changes in the other game',()=>{
  const c=inspect('nine','Ks9s',allIn);
  assert.deepEqual(values(c[0]),[1.2,18.33,57.24,34.37]);
  assert.deepEqual(values(c[1]),[100,0,10.3,0]);
  assert.equal(c[2].foldSeat,'BB');
  assert.equal(c[2].foldOpener,'BTN');
  const cases=c[2].folds.K9o;
  assert.deepEqual(cases.map(x=>x.count),[0,4,6]);
  assert.deepEqual(cases.map(x=>x.profit),[.169,.069,-.024]);
  assert.equal(cases[0].price,10/25.5);
  assert.deepEqual(values(c[4]),[43.13,47.78,42.36,47.61]);
});

test('including the actual discards reverses 88 and AKo in the prize game',()=>{
  const c=inspect('eights','8s8d',[...allIn].reverse());
  assert.deepEqual(values(c[0]),[66.27,62.07,63.08,66.57]);
  assert.deepEqual(values(c[1]),[27.92,23.47,35.25,30.49]);
  assert.deepEqual(values(c[2]),[-.57,-2.62,1.24,3.25]);
  assert.deepEqual(values(c[3]),[5.59,4.62,4.65,6.46,7.19,7.21]);
  assert.deepEqual(values(c[4]),[62.55,1.06,36.38,65.3,2.54,32.17]);
});

test('the extra half-blind is accompanied by a very different BB three-betting range',()=>{
  const c=inspect('jacks','JsJd',small);
  assert.deepEqual(values(c[0]),[.64,14.44,19.48,11.54]);
  assert.deepEqual(values(c[1]),[8.47,191.52,3.4,18]);
  assert.deepEqual(values(c[2]),[52.91,12.38,22.31,42.06]);
  assert.deepEqual(values(c[3]),[50.25,66.36,43.44,60.29]);
  assert.deepEqual(values(c[4]),[65.22,100,.02,20.24]);
  assert.deepEqual(values(c[5]),[37.19,49.45,32.37,44.63]);
});

test('A8s is kept separate from its reached mass and the response after the shove',()=>{
  const c=inspect('ace','As8s',small);
  assert.deepEqual(values(c[0]),[2.16,3.99,.32,3.99]);
  assert.deepEqual(values(c[1]),[85.01,.01,14.99,99.99]);
  assert.deepEqual(c[1].colors,['call','call','jam','jam']);
  assert.deepEqual(values(c[2]),[33.03,62.65,30.56,56.46]);
  assert.deepEqual(values(c[3]),[67.02,68.04,39.6,30.01]);
  // Either extreme for all unreported hands can change the ordering of
  // the reconstructed shove and the original call.
  assert.deepEqual(values(c[4]),[2.36,2.272,2.453,2.415,2.444]);
  assert.deepEqual(values(c[5]),[.23102,.26279]);
});
