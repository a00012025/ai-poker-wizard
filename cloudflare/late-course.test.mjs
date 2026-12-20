import test from 'node:test';
import assert from 'node:assert/strict';
import {lateCourse} from './study/content/icm/late-course.js';
import nodes from './study/data.js';
import pressure from './study/icm.json' with {type:'json'};

test('each post-bubble series fixes all eight seats, the wager faced and the direction of risk',()=>{
  for(const lesson of lateCourse){
    const {track,hero,villain,remaining}=lesson.pressurePreset;
    const table=pressure.find(t=>t.track===track&&t.remaining===remaining);
    const series=lesson.nodeIds.slice(0,lesson.sections[0].chart.rows.length).map(id=>nodes[id]);
    assert.deepEqual(series.map(n=>n.stage),['BUBBLE152PT','PCT10','PCT5','T3','T2','FT']);
    for(const n of series){
      assert.deepEqual(n.stacks,table.stacks);
      assert.deepEqual(n.line,series[0].line);
      assert.equal(n.actor,n.positions[hero]);
      if(hero===7)assert.equal(n.line[0].split('-').findIndex(a=>a.startsWith('R')),villain);
    }
  }
});

test('the same hand can leave one line entirely and remain in the continuing range',()=>{
  const values=(id,i)=>lateCourse.find(l=>l.id===id).sections[i].chart.rows.map(([,v])=>v);
  assert.deepEqual(values('late-lj',1),[56.5,14.7,9,0.8,0,0]);
  assert.deepEqual(values('late-utg',1).slice(-3),[56.9,62.2,0]);
  assert.deepEqual(values('late-hj',1).slice(-3),[28.6,19.1,72.7]);
  assert.deepEqual(values('late-flat',1),[0,100,100,96.5,91.9,0]);
  assert.deepEqual(values('late-call',1),[0,100,100,100,100,38.3]);
});
