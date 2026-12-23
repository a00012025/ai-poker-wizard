import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';

const entry=slug=>articleById.get('core-field-return-'+slug);
function values(slug){
  const {lesson}=entry(slug)??{};
  assert.ok(lesson,slug);
  return lesson.sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('same 6.3bb price from five seats leaves UTG more calls despite fewer 3bets on the button',()=>{
  const [price,more,jack,remove,equity,cost,depth]=values('jack');
  assert.deepEqual(price,[5.14,5,4.87,4.47,4.2]);
  assert.deepEqual(more,[41.94,46,50.52,55.39,58.29]);
  assert.deepEqual(jack,[0,0,19,65,100]);
  assert.deepEqual(remove,[72.5,0,22.5,50]);
  assert.deepEqual(equity,[43.42,40.11,38.13,37.81]);
  assert.deepEqual(cost,[-.224,-.098,-.001,0,.012]);
  assert.deepEqual(depth,[.012,.001,.002,-.002,-.048]);
});

test('the 40bb to 50bb A5s switch compares an explicit 30% model with the observed shove, flat and small raise',()=>{
  const [push,price,flat,folds,model,bets,deep]=values('five');
  assert.deepEqual(push,[100,100,100,94.5,0]);
  assert.deepEqual(price,[1.34,-.032,-1.224,-2.718,-13.179]);
  assert.deepEqual(flat,[.013,.028,.017,.014,-.338]);
  assert.deepEqual(folds,[37.96,45.26,49.85,53.68,57.28]);
  assert.deepEqual(model,[52.75,54.72,59.16,59.97]);
  assert.deepEqual(bets,[.231,.206,-.107]);
  assert.deepEqual(deep,[0,14.8,28.5,37.5]);
});

test('after the 21bb 4bet BTN retains almost every AQo yet fewer weighted combos than UTG+1',()=>{
  const [fold,equity,neighbors,small,kept,call,mass,edge]=values('queen');
  assert.deepEqual(fold,[75,61.5,46,33,19]);
  assert.deepEqual(equity,[47.24,48.13,49.29,50.26,51.06]);
  assert.deepEqual(neighbors,[1.593,-.812,1.794,-.307]);
  assert.deepEqual(small,[4.5,9,12.5,13,18.5]);
  assert.deepEqual(kept,[6.792,6.12,4.368,2.772,1.44]);
  assert.deepEqual(call,[27.03,39.41,52.75,72.29,96.67]);
  assert.deepEqual(mass,[1.836,2.412,2.304,2.004,1.392]);
  assert.deepEqual(edge,[-.003,-.001,.001,.001,.112]);
});

test('these openers use the eight-seat non-limp solutions at the actual 3bet and 4bet prices',()=>{
  for(const [i,key] of ['jack','five','queen'].entries()){
    const {lesson,next}=entry(key);
    const first=nodes[lesson.nodeIds[0]];
    assert.equal(first.actor,'UTG');
    assert.equal(first.depth,[30,40,100][i]);
    assert.equal(lesson.topic,'threebet');
    if(i<2)assert.equal(next.id,'core-field-return-'+['five','queen'][i]);
    for(const id of lesson.nodeIds){
      const n=nodes[id];
      assert.equal(n.gametype,n.depth<30?'MTTMRonlyGeneral':'MTTGeneral',id);
      assert.equal(n.line[0].split('-')[0],n.depth<35?'R2.1':n.depth===35?'R2.2':'R2.3',id);
      assert.ok(!n.line[0].includes('C')&&!['SB','BB'].includes(n.actor),id);
    }
  }
});
