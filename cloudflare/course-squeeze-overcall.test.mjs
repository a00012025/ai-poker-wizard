import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldSqueeze} from './study/course/preflop/field-squeeze.js';
import {rangeData} from './study/course/range-data.js';
import nodes from './study/data.js';

function passage(lesson,spot){
  const part=fieldSqueeze.find(l=>l.id===lesson).sections.find(s=>s.range?.ids.includes(spot));
  assert.ok(part,lesson+' 應能直接比較 '+spot);
  return part;
}

test('30bb HJ 拿 99，LJ 跟注 BTN 全下才改打三人底池。TT 要再看誰開池跟注',()=>{
  const {range,chart}=passage('squeeze-inside-nines','sq30-LJ-HJ-BTN-open-calls');
  const [solo,three]=range.ids.map(id=>nodes[id]);
  assert.deepEqual([solo,three].map(n=>[n.actor,n.line[0],n.pot,n.hands['99'].freq[1]]),[
    ['HJ','F-F-R2.1-C-F-RAI-F-F-F',36.7,1],['HJ','F-F-R2.1-C-F-RAI-F-F-C',64.6,0]
  ]);
  const gain=n=>+(n.hands['99'].ev[1]-n.hands['99'].ev[0]).toFixed(3);
  assert.deepEqual([gain(solo),gain(three)],[2.112,-2.98]);
  assert.deepEqual(chart.rows.map(([,v])=>v),[1.813,2.091,-1.335,-.557,-2.953,-2.008]);
  assert.deepEqual(rangeData(range).spots.map(s=>s.hands.TT[1]),[1,1,0,0]);
  assert.deepEqual(['LJ','UTG+1','UTG'].map(op=>{
    const n=nodes[op==='LJ'?'sq30-LJ-HJ-BTN-jam':'sq30-'+op+'-HJ-BTN-push-'+op];
    return [n.hands['99'].freq[1],n.hands.AQo.freq[1]];
  }),[[1,1],[1,0],[.33,0]]);
});

test('30bb 盲位先跟，BB 與 LJ 的 TT 面對 CO 或 BTN 推都要分清第一位跟注者',()=>{
  const {range}=passage('squeeze-inside-nines','sq30-LJ-HJ-CO-small-calls');
  const hands=range.ids.map(id=>nodes[id]);
  assert.deepEqual(hands.map(n=>[n.actor,n.line[0],n.pot]),[
    ['BB','F-F-R2.1-C-RAI-F-C',66.2],['LJ','F-F-R2.1-C-RAI-F-F-C',65.7],
    ['BB','F-F-R2.1-C-F-RAI-C',66.2],['LJ','F-F-R2.1-C-F-RAI-F-C',65.7]
  ]);
  assert.deepEqual(rangeData(range).spots.map(s=>s.hands.TT[1]),[0,1,0,1]);
  assert.deepEqual(hands.map(n=>+(n.hands.TT.ev[1]-n.hands.TT.ev[0]).toFixed(3)),[-1.942,.25,-2.158,.295]);
  assert.ok(hands.every(n=>n.hands.AKo.freq[0]===1&&n.hands.AKs.freq[1]===1));
});
