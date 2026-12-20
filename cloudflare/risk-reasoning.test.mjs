import assert from 'node:assert/strict';
import test from 'node:test';
import {library} from './study/catalog.js';
import nodes from './study/data.js';
import {approximate} from './study/evidence.js';

// A single action is a frequency (%). Two actions denote EV(first) − EV(second)
// in the units of that one decision. Never subtract across tournament models.
const examples=[
  ['core-chip-rfi','s17687-BB-BTN-jam','JTs','C','F',0.78],
  ['core-chip-short-rfi','as20-BB-jam','22','C','F',1.41],
  ['core-chip-open','as30-BTN','AA','C',null,87.5],
  ['core-chip-open','as30-SB','AA','C',null,7.7],
  ['core-chip-bb','s17636-BB-BTN','65o','C','F',0.065],
  ['core-chip-threebet','s17657-BTN-BB3-jam','T9s','F','C',0.43],
  ['core-chip-threebet','s17657-BTN-BB3','T9s','C','F',0.62],
  ['core-chip-squeeze','as30-BB-sq','66','R8.5',null,66.2],
  ['core-chip-bvb-preflop','s17636-BB-limp','96o','R2.5',null,54.7],
  ['core-icm-rfi','t11617-BB-CO','K5o','R6',null,42.7],
  ['core-icm-short-rfi','ai20-SB-jam','77','C',null,1.9],
  ['core-icm-open','ai30-SB-sq','66','R34',null,73.7],
  ['core-icm-bb','t11601-BB-BTN-jam','KQo','C',null,67.9],
  ['core-icm-threebet','t11601-BTN-BB3','KQo','C','R15',0.022],
  ['core-icm-squeeze','ai30-CO-sq-jam','99','C',null,62.2],
  ['core-icm-squeeze','ai30-BTN-sq-jam','99','C',null,8.2],
  ['core-icm-bvb-preflop','t11617-BB-SB','K5o','R9',null,60.2],
  ['bubble-clock','t10237-BB-BTN','AQo','R30',null,87.6],
  ['bubble-clock','t11594-BB-BTN','AQo','R30',null,26.7],
  ['bubble-two-blinds','t11617-BB-BTN','JJ','R10',null,89.7],
  ['bubble-blind-switch','t11601-BB-SB-jam','QJs','C','F',0.0255],
  ['bubble-button','t11601-BB-HJ','22','R15',null,95.5],
  ['bubble-complete','bi15-C-R3','K5o','R9',null,37.6],
  ['bubble-cutoff','ai30-BTN','44','F',null,98.3],
  ['bubble-cutoff','ai30-SB','44','R34',null,20.4],
  ['bubble-steal','t11588-BTN','AQo','R15',null,52.5],
  ['bubble-defend','t11601-BB-UTG','88','R15','C',0.044],
  ['bubble-defend','t11601-BB-BTN','88','C','R15',0.038],
  ['late-lj','t9883-BB-LJ','TT','R7.5',null,60.2],
  ['late-utg','t9645-BB-UTG','99','R22',null,84.7],
  ['late-hj','t9645-BB-HJ','99','R8',null,19],
  ['late-flat','t17636-BB-LJ','QJs','R15','C',0.019],
  ['late-call','t17636-SB','JTs','R10',null,34.6],
  ['ft-cover','t17636-BB-CO-jam','55','C','F',0.308],
  ['ft-defend','t17636-BB-BTN','99','C',null,84.7],
  ['ft-four','t17636-BB-BTN4-jam','ATo','C','F',0.136],
  ['ft-short','t17636-BB-SB','K5o','R10',null,73.7],
  ['ft-tables','ift-BB-BTN','JTs','R30',null,24.2],
  ['ft-size','t17468-BB-BTN','KQs','R15',null,37.9],
  ['ft-catch','t17257-BB-BTN-jam','AJo','C','F',0.201],
  ['ft-resteal','t17257-BTN-BB3-jam','ATo','C',null,25.3],
  ['ft-five','t17257-BTN-BB3','77','R20',null,40.2],
  ['ft-between','t17687-BTN-BB3-jam','66','F',null,92.8],
];

test('15bb BB defending 953 cannot count on BTN opening any smaller pair below 66',()=>{
  const lesson=library.find(l=>l.id==='ft-defend'),btn=nodes[lesson.nodeIds[2]];
  for(const h of ['22','33','44','55'])assert.equal(btn.hands[h].freq[1],0);
  const onFlop=lesson.sections[0].paragraphs.find(p=>p.includes('953'));
  const examples=onFlop.match(/[AKQJT][53][so]/g)??[];
  assert.ok(examples.some(h=>h[1]==='3')&&examples.some(h=>h[1]==='5'));
  for(const h of examples)assert.ok(approximate(btn,h)[1]>0,h);
});

for(const [id,spot,hand,first,second,expected] of examples){
  test(id+' · '+spot+' · '+hand,()=>{
    const l=library.find(item=>item.id===id);
    const n=nodes[spot],row=n.hands[hand];
    const index=code=>n.actions.findIndex(a=>a.code===code);
    const actual=second?row.ev[index(first)]-row.ev[index(second)]:100*row.freq[index(first)];
    const precision=String(expected).split('.')[1]?.length||0;
    assert.equal(+actual.toFixed(precision),expected);
    assert.ok(l.nodeIds.includes(spot),'the reader must be able to inspect this branch');
    const named=new RegExp('(?<![A-Za-z0-9.])'+hand+'(?![A-Za-z0-9.])');
    const cited=l.sections.flatMap(s=>s.paragraphs).filter(p=>named.test(p));
    const values=cited.flatMap(p=>Array.from(p.matchAll(/\d+(?:\.\d+)?(%?)/g))
      .filter(m=>Boolean(m[1])===!second).map(m=>parseFloat(m[0])));
    assert.ok(values.includes(expected),hand+' '+expected+(second?' EV':'%'));
  });
}
