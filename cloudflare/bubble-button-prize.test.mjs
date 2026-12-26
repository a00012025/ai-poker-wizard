import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';

function lesson(id) {
  const item=articleById.get('bubble-button-'+id)?.lesson;
  assert.ok(item,id);
  return {item,chart:item.sections.filter(s=>s.chart).map(s=>s.chart.rows.map(r=>r[1]))};
}

test('a profitable chip gamble against BB can cost prize EV more than the same gamble against SB',()=>{
  const {chart}=lesson('risk');
  assert.deepEqual(chart[0],[57.59,51.1,55.78,56.51]);
  assert.deepEqual(chart[1],[23.93,31.39,24.7,26.27]);
  assert.deepEqual(chart[2],[3.005,3.112,2.88,3.085]);
  assert.deepEqual(chart[3],[32.09,33.39,32.59,30.79]);
  assert.deepEqual(chart[4],[.02166,-.09704,-.06793,.02452]);
});

test('equal prizes change a fixed play from favourable to costly without an invented payout or new strategy',()=>{
  const {item,chart}=lesson('prize');
  assert.deepEqual(item.sections.find(s=>s.buttonPrize).buttonPrize,{seat:'SB',top:150});
  assert.deepEqual(chart[0],[.329,.428]);
  assert.deepEqual(chart[1],[9.88,12.26,51.11,50.37]);
  assert.deepEqual(chart[2],[99.116,99.963,99.999,99.743,0]);
  assert.deepEqual(chart[3],[66.59,69.18]);
  assert.deepEqual(chart[4],[-.09704,-.01698,.02452,.02898]);
});
