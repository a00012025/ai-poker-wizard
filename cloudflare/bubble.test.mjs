import test from 'node:test';
import assert from 'node:assert/strict';
import tables from './study/icm.json' with {type:'json'};
import {bubble} from './study/content/icm/bubble.js';
import {approachState} from './study/approach-model.js';
import {readerData} from './study/reader.js';

const schedule=l=>l.sections.filter(s=>s.chart.unit===' 個百分點').flatMap(s=>s.chart.rows);

test('the four articles keep the same seats and distribution at all eleven stages',()=>{
  const phases=[750,500,250,180,160,152,100,50,24,16,8];
  assert.equal(new Set(bubble.map(l=>l.id)).size,4);
  for(const l of bubble){
    const {hero,villain,track}=l.pressurePreset;
    const series=tables.filter(t=>t.track===track);
    assert.equal(new Set(series.map(t=>t.stacks.join())).size,1);
    const timeline=l.id==='bubble-clock'?schedule(l):l.sections[0].chart.rows;
    assert.deepEqual(timeline,phases.map(n=>{
      const t=series.find(x=>x.remaining===n);
      return [n+' 人',+(100*t.rp[hero*8+villain]).toFixed(2)];
    }));
  }
});

test('stage changes are directional, not interpolated from stack ratio',()=>{
  const [equal,near,far,cover]=bubble;
  assert.deepEqual(schedule(equal).slice(4,7).map(r=>r[1]),[13.89,13.91,4.85]);
  assert.deepEqual(near.sections[1].chart.rows.map(r=>r[1]),[8.89,11.57,11.16,9.57]);
  assert.deepEqual(far.sections[1].chart.rows.map(r=>r[1]),[6.54,17.55]);
  assert.deepEqual(cover.sections[1].chart.rows.map(r=>r[1]),[3.12,6.36,15.95,15.97]);
});

test('the pressure table, decision and interactive comparison open with the intended stage and hand',()=>{
  const keys=[['i15-BTN','i25-BTN'],['t11617-BB-BTN','i25a-BB-BTN'],['t11601-BB-SB-jam','t9572-BB-SB-jam'],['t11601-BTN','t9572-BTN']];
  for(const [i,l] of bubble.entries()){
    const s=approachState(l.approachStudy?.split('/'));
    assert.equal(s?.hand,l.focus,l.id);
    assert.equal(s.current.id,keys[i][0]);
    assert.equal(s.reference.id,keys[i][1]);
    assert.equal(readerData(l).lesson.nodeIds[0],s.current.id);
  }
});

const values=(id,index)=>bubble.find(l=>l.id===id).sections[index].chart.rows.map(([,v])=>v);
test('equal-stack BB AQo jams peak at 180 of the four ICM observations, even as 96o changes routes',()=>{
  assert.deepEqual(values('bubble-clock',2),[91.1,35.8,87.6,26.7,0]);
  assert.deepEqual(values('bubble-clock',3),[100,0,0,59.8,100]);
  assert.deepEqual(values('bubble-clock',4),[48.7,44.8,43.4,46.3,48.9]);
});
test('a TT non-all-in raise stops appearing at the higher price but the BTN 99 rejam remains observable',()=>{
  assert.deepEqual(values('bubble-two-blinds',3),[100,100,25.29,0,0]);
  assert.deepEqual(values('bubble-two-blinds',4),[30.73,19.62,92.66,87.72]);
});
test('A5s and QJo switch calls against the exact covered and covering jams at different times',()=>{
  assert.deepEqual(values('bubble-blind-switch',4),[100,100,49.93,0,0]);
  assert.deepEqual(values('bubble-blind-switch',5),[51.88,48.79,54.37,51.43]);
});
test('same BTN, near-identical risk premium, opposite 55 reshoves against UTG and HJ',()=>{
  assert.deepEqual(values('bubble-button',3),[0,84.55,0,0,0]);
  assert.deepEqual(values('bubble-button',4),[.3,75.44,3.95,99.14,91.43]);
  assert.deepEqual(values('bubble-button',5),[13.41,37.01,32.19,48]);
});
