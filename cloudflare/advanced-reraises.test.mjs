import test from 'node:test';
import assert from 'node:assert/strict';
import {reraises} from './study/content/preflop/reraises.js';
import {readJam} from './study/jam-pressure.js';
import nodes from './study/data.js';

const lesson=id=>reraises.find(l=>l.id===id);
const values=id=>lesson(id).sections[4]?.chart.rows.map(([,v])=>v);

test('99 rarely flats instead of squeezing at three seats, yet giving up the raise costs SB far more than BTN',()=>{
  assert.deepEqual(values('utg-flat'),[.002,.157,.02,-.002,-.018,-.076]);
});

test('LJ jams after both small reraises and AJo needs less equity in SB even though it wins less',()=>{
  const id='small-blind-reraise',l=lesson(id);
  assert.deepEqual(values(id),[37.92,37.61,36.29,36.53]);
  for(const [seat,count] of [['BTN',3.168],['SB',3.048]]){
    const key='d30-LJ-'+seat+'-4jam';
    assert.ok(l.nodeIds.includes(key));
    assert.equal(l.focusByNode[key],'AJo');
    assert.equal(nodes[key].hands.AJo.reach,count);
  }
});

test('after the blinds fold, the same twelve KQo and six 44 folds surrender more equity against JTs than TT',()=>{
  const id='position-depth',l=lesson(id);
  for(const key of ['d30-CO-BTN-3','d30-CO-BTN-3jam'])assert.ok(l.nodeIds.includes(key));
  assert.deepEqual(values(id),[43.48,60.85,19.06,47.42]);
});

for(const [id,hero,remove,example,total,expected] of [
  ['hijack-three','ATo','AKo','HJ/BTN',7.722,[42.39,47.59,45.85,42.66]],
  ['ace-depth','A9o','KQo','BTN/SB',9.3,[45.42,44.46,44.98,45.77]],
]){
  test(id+' opens the same weighted counterfactual as the chart, with opposite changes for two holdings',()=>{
    const l=lesson(id);
    assert.deepEqual(values(id),expected);
    const scene=readJam(l.jamStudy.split('/'));
    assert.equal(scene.link.slug,'30/'+example);
    assert.equal(scene.hero,hero);
    assert.equal(scene.mode,'omit');
    assert.deepEqual(scene.remove,[remove]);
    assert.ok(Math.abs(scene.base.mass-scene.after.mass-total)<1e-6);
  });
}
