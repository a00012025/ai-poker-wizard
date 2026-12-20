import test from 'node:test';
import assert from 'node:assert/strict';
import tables from './study/icm.json' with {type:'json'};
import {bubble} from './study/content/icm/bubble.js';

test('the four articles keep the same seats and distribution at all eleven stages',()=>{
  const phases=[750,500,250,180,160,152,100,50,24,16,8];
  assert.equal(new Set(bubble.map(l=>l.id)).size,4);
  for(const l of bubble){
    const {hero,villain,track}=l.pressurePreset;
    const series=tables.filter(t=>t.track===track);
    assert.equal(new Set(series.map(t=>t.stacks.join())).size,1);
    const timeline=l.id==='bubble-clock'?l.sections.flatMap(s=>s.chart.rows):l.sections[0].chart.rows;
    assert.deepEqual(timeline,phases.map(n=>{
      const t=series.find(x=>x.remaining===n);
      return [n+' 人',+(100*t.rp[hero*8+villain]).toFixed(2)];
    }));
  }
});

test('stage changes are directional, not interpolated from stack ratio',()=>{
  const [equal,near,far,cover]=bubble;
  assert.deepEqual(equal.sections.flatMap(s=>s.chart.rows).slice(4,7).map(r=>r[1]),[13.89,13.91,4.85]);
  assert.deepEqual(near.sections[1].chart.rows.map(r=>r[1]),[11.57,11.16,9.57]);
  assert.deepEqual(far.sections[1].chart.rows.map(r=>r[1]),[6.54,17.55]);
  assert.deepEqual(cover.sections[1].chart.rows.map(r=>r[1]),[3.12,6.36,15.95,15.97]);
});
