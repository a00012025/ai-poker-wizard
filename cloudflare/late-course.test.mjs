import test from 'node:test';
import assert from 'node:assert/strict';
import {lateCourse} from './study/content/icm/late-course.js';
import nodes from './study/data.js';
import pressure from './study/icm.json' with {type:'json'};
import {figure} from './study/figures.js';
import {actionColors} from './study/action-colors.js';
import {articleById} from './study/catalog.js';
import {approachState} from './study/approach-model.js';

const values=(id,i)=>lateCourse.find(l=>l.id===id).sections[i].chart.rows.map(([,v])=>v);

test('each series spanning the bubble fixes all eight seats, the wager faced and the direction of risk',()=>{
  for(const lesson of lateCourse){
    const {track,hero,villain,remaining}=lesson.pressurePreset;
    const table=pressure.find(t=>t.track===track&&t.remaining===remaining);
    const series=lesson.nodeIds.slice(0,lesson.sections[0].chart.rows.length).map(id=>nodes[id]);
    assert.deepEqual(series.map(n=>n.stage),['PCT25','BUBBLE180PT','BUBBLE160PT','BUBBLE152PT','PCT10','PCT5','T3','T2','FT']);
    for(const n of series){
      assert.deepEqual(n.stacks,table.stacks);
      assert.deepEqual(n.line,series[0].line);
      assert.equal(n.actor,n.positions[hero]);
      if(hero===7)assert.equal(n.line[0].split('-').findIndex(a=>a.startsWith('R')),villain);
    }
  }
});

test('the same hand can leave one line entirely and remain in the continuing range',()=>{
  assert.deepEqual(values('late-lj',1),[0,0,56.2,56.5,14.7,9,0.8,0,0]);
  assert.deepEqual(values('late-utg',1).slice(-3),[56.9,62.2,0]);
  assert.deepEqual(values('late-hj',1).slice(-3),[28.6,19.1,72.7]);
  assert.deepEqual(values('late-flat',1),[98,100,88.9,0,100,100,96.5,91.9,0]);
  assert.deepEqual(values('late-call',1),[100,0,0,0,100,100,100,100,38.3]);
});

test('the field-size plots show nine unsigned percentages with distinct colors for calls, raises and jams',()=>{
  for(const l of lateCourse){
    const actions=l.id==='late-flat'?['call','jam']:l.id==='late-call'?['call','call']:['raise','raise'];
    for(const [i,action] of actions.entries()){
      const chart=articleById.get(l.id).lesson.sections[i].chart;
      const html=figure(l,chart);
      assert.deepEqual([...html.matchAll(/data-point="(\d+) 人\s+([\d.]+)%"/g)].map(m=>[+m[1],+m[2]]),
        [250,180,160,152,100,50,24,16,8].map((n,j)=>[n,chart.rows[j][1]]));
      assert.ok(html.includes(actionColors[action]));
    }
  }
});
test('the same hand and price can be inspected on both sides of the bubble',()=>{
  for(const l of lateCourse){
    const s=approachState(l.approachStudy?.split('/'));
    assert.equal(s?.hand,l.focus,l.id);
    assert.equal(s.reference.id,l.nodeIds[3]);
    assert.equal(s.current.id,l.nodeIds[4]);
    assert.equal(l.replayFrom,l.nodeIds[3]);
  }
});
test('unchanged early opening totals hide exchanges between pairs, suited connectors and offsuit hands',()=>{
  assert.deepEqual(values('late-lj',3),[11.38,10.88]);
  assert.deepEqual(values('late-lj',4),[0,4,6,2.4]);
  assert.deepEqual(values('late-utg',3),[100,100,2.95,0,100]);
  assert.deepEqual(values('late-utg',4),[8.75,4.9,1.57,6]);
});
test('only the 38bb HJ tightens on the near-stack table, without interpolating the missing payout boundary',()=>{
  assert.deepEqual(values('late-hj',3),[7.57,6.4,6.11,-9.52,11.86,5.55]);
  assert.deepEqual(values('late-hj',4),[0,0,43.27,100,0]);
});
test('15bb BB responses to an LJ minraise and SB jam need their own equity denominators',()=>{
  assert.deepEqual(values('late-flat',3),[67.26,0,0,79.76]);
  assert.deepEqual(values('late-flat',4),[56.66,51.83,47.71,42.6]);
  assert.deepEqual(values('late-call',4),[-.57316,-.32221,-.1879,-.03811,.12049]);
  assert.deepEqual(values('late-call',5),[23.87,0,0,22.91]);
});
