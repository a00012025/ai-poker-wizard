import test from 'node:test';
import assert from 'node:assert/strict';
import {depthCourse} from './study/content/preflop/depth-course.js';
import {blinds} from './study/content/preflop/blinds.js';
import nodes from './study/data.js';

const values=id=>[...depthCourse,...blinds].find(l=>l.id===id).sections[3]?.chart.rows.map(([,x])=>x);

test('four offsuit classes fold every time and the remaining tiny folds total 0.10 extra combos at 3bb',()=>{
  const hands=nodes['c3-BB-BTN'].hands;
  assert.deepEqual(Object.keys(hands).filter(k=>hands[k].freq[0]===1).sort(),['32o','42o','62o','72o']);
  const mixed=Object.values(hands).filter(h=>h.freq[0]>0&&h.freq[0]<1);
  assert.equal(mixed.length,5);
  assert.equal(mixed.reduce((s,h)=>s+h.reach*h.freq[0],0),.1);
  assert.ok(mixed.every(h=>h.ev[1]>h.ev[0]));
  assert.deepEqual(values('last-blinds'),[24.35,26.08,25.24,26.52,26.15,27.25]);
});

test('K6s loses more than 22 when the weakest BB calls vanish at 5bb',()=>{
  assert.deepEqual(values('micro-swap'),[51.09,48.28,44.64,46.42]);
});

test('66 faces more BB calls on BTN but the extra calls turn a showdown loss into a gain',()=>{
  assert.deepEqual(values('six-crossing'),[-.511,1.69]);
});

test('the 50bb button reshove beats folding with 33 to 55, but only 33 prefers it to calling',()=>{
  assert.deepEqual(values('deuces'),[-.377,-.009,.087,.159,.351,.33,.78,.606]);
});

test('TT, JTs and K8o can all limp-reraise but K8o lacks the 13bb to 41bb call price',()=>{
  assert.deepEqual(values('limp-back'),[31.71,53.25,37.34,30.87]);
});

test('suited KJ lifts the value of calling a shove more than calling or pushing over a 9bb raise',()=>{
  assert.deepEqual(values('raise-call'),[1.18,1.227,1.802]);
});
