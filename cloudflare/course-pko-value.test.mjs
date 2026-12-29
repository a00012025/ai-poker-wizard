import test from 'node:test';
import assert from 'node:assert/strict';
import {facing} from './study/course/final/fundamentals.js';
import {pressure} from './study/course/pko/blind-levels.js';
import {seventeenBack} from './study/course/pko/final-backs.js';
import {blindCalling} from './study/course/pko/final-calls.js';
import {handCombos, gap} from './study/frequency.js';
import nodes from './study/data.js';

test('BTN 選擇開池尺寸，兩個盲位中先讓 SB 棄牌，BB 的 33 才能單獨對照',()=>{
  const small='t17636-BB-BTN',big='t17636-BB-BTN-jam';
  assert.deepEqual([small,big].map(k=>nodes[k].line[0]),['F-F-F-F-F-R2-F','F-F-F-F-F-R15-F']);
  assert.deepEqual([handCombos(small,'33','R15'),handCombos(big,'33','F')],[6,6]);
  assert.equal(handCombos('t17636-BTN-BB3-jam','AA','C'),6);
  const s=facing.sections.find(s=>s.range?.ids.includes('t17636-BTN'));
  assert.ok(s.paragraphs.some(t=>/33/.test(t)&&/AA/.test(t)&&/22/.test(t)));
});

test('PKO 的 KK 全下能向 QQ、JJ 與已選擇 10bb 的 TT 拿價值',()=>{
  const s=pressure.sections.find(s=>s.explains?.includes('covering-blind-aces'));
  const [response]=pressure.sections.find(s=>s.range?.hand==='Q9o').range.ids;
  const pairs=['QQ','JJ','TT'].map(h=>handCombos(response,h,'C'));
  assert.deepEqual(pairs,[6,6,2.41]);
  assert.equal(handCombos(response,'A7o','C'),0);
  const total=pairs.reduce((x,y)=>x+y,0).toFixed(1);
  assert.ok(s.paragraphs.some(t=>t.includes(total+' 組')&&t.includes('跟')&&t.includes('TT')));
});

test('小盲用 TT 加到 6bb，可以誘使面對直接全下會棄牌的 44 反推',()=>{
  const {ids}=seventeenBack.sections.find(s=>s.range?.hand==='98o').range;
  assert.deepEqual([handCombos(ids[0],'44','R17'),handCombos(ids[1],'44','F')],[.68,.68]);
  const back='after17142-SB-C-R3-R6-R17';
  assert.ok(gap(back,'TT','C','F')>2&&gap(back,'K2o','C','F')<0);
  assert.ok(seventeenBack.sections.some(s=>s.paragraphs.some(t=>t.includes('44')&&t.includes('TT'))));
});

test('BTN 拿 77，區分小盲單獨全下、大盲單獨全下和兩家都全下',()=>{
  const range=blindCalling.sections.find(s=>s.range?.hand==='77').range;
  assert.deepEqual(range.ids.map(k=>nodes[k].line[0].split('-').slice(-2)),[
    ['R13','F'],['F','R18'],['R13','R18'],
  ]);
  assert.deepEqual(range.ids.map(k=>handCombos(k,'77','C')),[6,6,0]);
  assert.deepEqual(range.ids.map(k=>handCombos(k,'88','C')),[6,6,6]);
});
