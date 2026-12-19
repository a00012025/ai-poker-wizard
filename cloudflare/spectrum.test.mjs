import assert from 'node:assert/strict';
import test from 'node:test';
import {handClass,points,distribution} from './study/spectrum.js';
import data from './study/equity.json' with {type:'json'};

test('percentiles measure range mass, including tied equites with different reach',()=>{
  const p=points([['AsAc',15,10],['AhAd',15,20],['QcJc',90,70]]);
  assert.deepEqual(p.map(x=>x.x),[.05,.2,.65]);
  assert.equal(handClass('2hAs'),'A2o');
  assert.equal(handClass('7cTc'),'T7s');
  assert.equal(handClass('AhAc'),'AA');
  const d=distribution(p);
  assert.equal(d[1],.3);
  assert.equal(d[9],.7);
});

test('range curves distinguish board effects on the same holding and respect card removal',()=>{
  const byBoard=board=>points(data['c30-BTN-'+board].players.BTN.rows);
  assert.ok(byBoard('Ad6s2h').find(x=>x.combo==='QhQd').eq>byBoard('7d6c5c').find(x=>x.combo==='QhQd').eq);
  assert.ok(!byBoard('Ad6s2h').some(x=>x.combo.includes('Ad')));
});
