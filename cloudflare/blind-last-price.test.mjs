import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {studyText} from './study/documents.js';
import nodes from './study/data.js';
import {readingPage,readerData} from './study/reader.js';
import {boardText,replay} from './study/notation.js';

function lesson(id,holding,ends,first=ends[0]){
  const l=articleById.get('blind-last-'+id)?.lesson;
  assert.ok(l,'blind-last-'+id);
  const {rows,lesson:controls}=readerData(l);
  assert.equal(controls.holding,holding);
  assert.ok(l.intro.includes(boardText(holding)));
  assert.equal(controls.nodeIds[0],first);
  for(const id of ends){
    const n=nodes[id];
    assert.ok(controls.nodeIds.includes(id)&&controls.nodeIds.includes(n.parent));
    assert.equal(n.line[0],nodes[n.parent].line[0]+'-RAI');
    assert.ok(n.hands[l.focus].reach>0);
  }
  for(const [i,id] of controls.nodeIds.entries()){
    assert.equal(replay(rows[i]).next,nodes[id].actor);
    assert.ok(nodes[id].hands[controls.examples[i]]?.reach>0,id);
  }
  const html=readingPage(l).replace(/<[^>]+>/g,'');
  const text=studyText('/study/lesson/'+exampleId(l.id));
  return l.sections.map(({chart})=>{
    assert.ok(html.includes(chart.label)&&text.includes(chart.label),chart.label);
    return chart.rows.map(([label,v])=>{
      const unit=chart.unit===' 個百分點'?'%':chart.unit;
      assert.ok(Number.isFinite(v)&&text.includes('- '+label+'　'+v+unit),label);
      return v;
    });
  });
}

test('KJo at 30bb conditions on BB pushing after the SB limp or raise and keeps the reverse seat separate',()=>{
  const rows=lesson('king','KsJd',['fu-7979-SB-C-RAI','fu-7979-SB-R3-RAI','ap-7979-SB-BB-RAI']);
  assert.deepEqual(rows[0],[47.54,47.57,44.26,42.33]);
  assert.deepEqual(rows[1],[59.33,0,22.4,14.41]);
  assert.deepEqual(rows[2],[47.87,49.26,25.65]);
  assert.deepEqual(rows[3],[28.81,1.83,71.19,3.87]);
  assert.deepEqual(rows[4],[5.28,27.55,3.23]);
  const [limp,raise,call]=rows[4];
  assert.ok(Math.abs(100*call/(limp+raise)-9.85)<.02);
  assert.deepEqual(rows[5],[.02214,.01761,-1.17771]);
  assert.deepEqual(rows[6],[-1.17771,-.24829,.56368]);
});

test('AJo at 60bb still clears the higher price at the old equity, then loses to a new mix of SB hands',()=>{
  const rows=lesson('jack','AsJd',['br-c60-SB-R4-R11-RAI','br-bc25-R3-R8-RAI']);
  assert.deepEqual(rows[0],[6.391,7.779,3.24,-.495,3.255,-8.023]);
  assert.deepEqual(rows[1],[33.33,45.86,40.5,40.09]);
  assert.deepEqual(rows[2],[28.73,54.73]);
  assert.deepEqual(rows[3],[26.01,67.12,30.25,68.68,25.28,39.68]);
  assert.deepEqual(rows[4],[40.09,43.19,33.87,54.98]);
  assert.deepEqual(rows[5],[26.5,6.5,20.5,20]);
});

test('87s gains equity yet loses the 8bb call, and the exact same 97o jam can dominate or be dominated',()=>{
  const rows=lesson('seven','8s7s',['c8-BB-SB','br-c6-SB-RAI','br-c7-SB-RAI','c9-BB-SB']);
  assert.deepEqual(rows[0],[.256,.1,-.008,-.205]);
  assert.deepEqual(rows[1],[38.46,40.43,40,40.67,41.18,41.13,42.11,41.03]);
  assert.deepEqual(rows[2],[37.86,15,0,0]);
  assert.deepEqual(rows[3],[33.63,41.1,68.23,33.71]);
  assert.deepEqual(rows[4],[.61,.53,.401,.211]);
  assert.deepEqual(rows[5],[.387,-.008]);
  assert.deepEqual(rows[6],[-.008,.091,.401,-.205,-.123,.211]);
  assert.deepEqual(rows[7],[62.56,57.55,52.15,48]);
});

test('T9s and 87s at 60bb start level but separate even with the same AQo taken out of the deck',()=>{
  const key='br-c60-SB-R4-R11-RAI';
  const rows=lesson('ten','Ts9s',[key]);
  assert.deepEqual(rows[0],[-.495,1.241,-.027,-.151]);
  assert.deepEqual(rows[1],[40.01,40.18,42.96,41.98,42.64,40.72,42.96,40.47]);
  assert.deepEqual(rows[2],[54.73,60.23,57.9,63.11,57.95,63.29]);
  assert.deepEqual(rows[3],[-1.25,1.43,-.54,-.43,-.46,-2.03]);
  assert.deepEqual(rows[4],[50.32,51.44,49.65]);
  assert.deepEqual(rows[5],[40.32,39.4,40.88,38.45]);
  assert.deepEqual(rows[6],[41.98,41.52,40.72,40.47,40.47,40.37]);
  const l=articleById.get('blind-last-ten').lesson;
  assert.equal(l.sections[3].chart.unit,' 個百分點');
  assert.ok(l.nodeIds.includes('br-c60-SB-R4-R11-R20'));
  for(const p of ['UTG','UTG+1','LJ','HJ','CO','BTN'])assert.ok(l.nodeIds.includes('c60-'+p));
});

test('all four BB ranges now account for every reached hand without guessed folds',()=>{
  for(const [id,names,mass] of [
    ['br-c6-SB-RAI',169,1326],['br-c7-SB-RAI',169,1326],
    ['br-bc25-R3-R8-RAI',31,60.36],['br-c60-SB-R4-R11-RAI',64,146.844],
  ]){
    const n=nodes[id],details=Object.values(n.hands);
    assert.equal(details.length,names);
    assert.equal(n.mass.filter(Boolean).length,names);
    assert.ok(Math.abs(details.reduce((v,t)=>v+t.reach,0)-mass)<1e-6);
  }
});

test('AQo as the small blind risks 22 or 56, retains two ways to win and can still induce a BB A5o jam',()=>{
  const rows=lesson('queen','AsQd',['br-bc25-R3-R8-RAI','br-c60-SB-R4-R11-RAI','br-c60-SB-R4-R11-R20-RAI'],'br-c60-SB-R4-R11');
  assert.deepEqual(rows[0],[3.675,4.718,4.463,4.709,4.712]);
  assert.deepEqual(rows[1],[36.576,27.412,60.38,44.994]);
  assert.deepEqual(rows[2],[33.14,11.23,46.67,0]);
  assert.deepEqual(rows[3],[43.14,41.47,46.28,35.11]);
  assert.deepEqual(rows[4],[6.63,44.67,45.79,63.06]);
  assert.deepEqual(rows[5],[5.36,-.47,10.09,-4.99]);
  assert.deepEqual(rows[6],[-8.878,.383,.524]);
});
