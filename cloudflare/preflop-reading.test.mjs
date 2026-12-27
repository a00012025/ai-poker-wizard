import {test} from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {openingCourse} from './study/content/preflop/opening-course.js';

const opening=id=>openingCourse.find(l=>l.id===id);

test('30bb limp and face 3.5bb — the 87o comparison concerns a non-all-in raise and includes folds',()=>{
  const n=nodes['bc30-C-R3.5'];
  assert.equal(n.depth,30);
  assert.deepEqual(n.actions.slice(0,2).map(a=>a.code),['F','C']);
  const [fold,call]=n.hands['87o'].freq;
  assert.ok(fold>.53&&call>.46);
  const {paragraphs,chart}=opening('open-complete').sections.at(-1);
  assert.doesNotMatch(paragraphs.find(p=>p.startsWith('換成 87o')),/跟注全下/);
  assert.match(chart.label,/面對|遇到/);
  assert.doesNotMatch(chart.label,/再跟 3\.5/);
});

test('6bb to 10bb CO first-in jam frequency change is given in percentage points',()=>{
  const {rows,insight}=opening('open-rare').sections[1].chart;
  assert.ok(Math.abs(rows[0][1]-rows.at(-1)[1]-4.1)<.01);
  assert.match(insight,/4(?:\.1)? 個百分點/);
});

test('CO open at 2.1 or 2.3bb — BB equity requirements change by about 2 points, not 2% relative',()=>{
  const section=opening('open-price').sections[0];
  assert.ok(Math.abs((1.3/6.1-1.1/5.7)*100-2)<.02);
  assert.match(section.chart.insight,/2 個百分點/);
});

import {preflop} from './study/content/preflop/preflop.js';

test('PKO covering BTN — BB decides whether to raise, only BTN can face an all-in here',()=>{
  const {title,paragraphs}=preflop.find(l=>l.id==='bounty-defense').sections[2];
  const n=nodes['p25-BB-BTN'];
  assert.equal(n.actor,'BB');
  assert.equal(n.actions.at(-1).code,'R32');
  assert.equal(n.hands['88'].freq.at(-1),1);
  assert.equal(nodes['k9370-BTN-BB3-jam'].actor,'BTN');
  assert.doesNotMatch(title,/大盲.*跟注 BTN 全下/);
  assert.match(title,/BTN.*開|大盲.*推/);
  assert.match(paragraphs.join(''),/88.{0,16}(?:每次|100%).{0,5}推/);
});

test('Q9o on Q62 — betting three streets is unavailable after checking through to the river',()=>{
  const {paragraphs}=preflop.find(l=>l.id==='defend').sections[1];
  assert.ok(paragraphs.some(s=>s.includes('Q8s')));
  for(const p of paragraphs)assert.doesNotMatch(p,/過牌到河牌[^。]*(?:跟三槍|三街)/);
});


import {depthCourse} from './study/content/preflop/depth-course.js';

test('14bb UTG is first-in, so there is no call in the pocket sixes decision',()=>{
  const n=nodes['c14-UTG'];
  assert.deepEqual(n.actions.map(a=>a.code),['F','R2','RAI']);
  assert.deepEqual(n.hands['66'].freq,[.25,.74,.01]);
  const {feedback}=depthCourse.find(l=>l.id==='six-crossing');
  assert.doesNotMatch(feedback,/跟注|平跟/);
  assert.match(feedback,/2bb/);
});


import {reraises} from './study/content/preflop/reraises.js';

test('UTG opens 30bb deep, CO flats 78.5% with 88 before three possible squeezers act',()=>{
  const n=nodes['d30-UTG-CO-2'],call=n.actions.findIndex(a=>a.code==='C');
  const eights=n.hands['88'].freq[call]*6;
  assert.equal(eights,4.71);
  const {paragraphs}=reraises.find(l=>l.id==='utg-flat').sections[3];
  assert.match(paragraphs.join(''),new RegExp(eights.toFixed(2).replace('.', '\\.')+' 組'));
});


import {bunchingLesson} from './study/content/preflop/bunching-lesson.js';

test('AJo versus BB has no folded hands in the 47.12% baseline and compares it with all six folds',()=>{
  const {chart,paragraphs}=bunchingLesson.sections[0];
  const [base,early,full]=chart.folds.BB;
  assert.deepEqual([base.count,early.count,full.count],[0,4,6]);
  assert.equal(+(base.equity*100).toFixed(2),47.12);
  const line=paragraphs.find(p=>p.includes('47.12%'));
  assert.doesNotMatch(line,/計入兩家棄牌/);
  assert.match(line,/只看兩家|不計.*棄牌|先不.*棄牌/);
  const pairs=bunchingLesson.sections[2].paragraphs.join('');
  assert.doesNotMatch(pairs,/對 (?:QQ|AA)/);
  assert.equal(nodes['c30-BB-CO'].hands['88'].freq.at(-1),1);
  assert.equal(nodes['c30-BB-CO'].hands['JJ'].freq.at(-1),.365);
  assert.equal(nodes['c30-BB-CO'].hands['AA'].freq.at(-1),0);
  assert.equal(nodes['c30-BB-CO'].hands['QQ'].freq.at(-1),0);
});
