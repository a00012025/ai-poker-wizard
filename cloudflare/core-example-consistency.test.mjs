import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {core} from './study/content/core/index.js';

const lesson=id=>core.find(l=>l.id==='core-'+id);
const cards=s=>s.match(/[2-9TJQKA](?:♠️|🔷|❤️|☘️)/gu)??[];

test('the A9o reverse implied odds example deals the flop and turn to the hand from UTG',()=>{
  const l=lesson('rfi');
  const hole=cards(l.intro);
  const scenario=l.sections.flatMap(s=>s.paragraphs).find(p=>/HJ/.test(p)&&/88/.test(p)&&/AJ/.test(p));
  const board=cards(scenario);
  assert.deepEqual(hole.map(c=>c[0]),['A','9']);
  assert.deepEqual(board.map(c=>c[0]),['A','7','2','3']);
  assert.equal(new Set([...hole,...board]).size,6);
});

test('after UTG opens 22 and BTN calls, the button can show up with A7s or a higher set but cannot c-bet',()=>{
  const l=lesson('rfi-deep');
  const id='d100-UTG-BTN-2',n=nodes[id];
  assert.ok(l.nodeIds.includes(id));
  const call=n.actions.findIndex(a=>a.code==='C');
  assert.equal(n.actor,'BTN');
  for(const h of ['A7s','77'])assert.ok(n.hands[h].freq[call]>0);
  const example=l.sections.find(s=>s.paragraphs.some(p=>p.includes('A7')));
  assert.doesNotMatch(example.paragraphs.join(''),/(?:承受|面對)(?:對手的)?(?:延續下注|c-?bet)/i);
});

test('the two AJs losses compare different 4bets at 40bb and 100bb',()=>{
  const lessonData=lesson('rfi-cutoff-ace');
  for(const [id,size,label] of [['br-c40-BB-CO-R9.2','RAI','40bb AJs'],['br-c100-BB-CO-R11.5','R24','BB AJs']]){
    const n=nodes[id];
    const ev=code=>n.hands.AJs.ev[n.actions.findIndex(a=>a.code===code)];
    const difference=+(ev(size)-ev('C')).toFixed(3);
    const section=lessonData.sections.find(s=>s.chart?.rows.some(([name,value])=>name===label&&value===difference));
    assert.ok(section,id);
    const amount=section.paragraphs.join('').match(/AJs[^。]*少賺(?:超過|約)\s*([\d.]+)bb/);
    assert.ok(amount,id);
    const precision=amount[1].split('.')[1]?.length??0;
    assert.equal(+amount[1],+(-difference).toFixed(precision),id);
  }
});

test('on A92, the two overcards that missed against 44 actually 3bet from BB at 40bb',()=>{
  const l=lesson('opening-early-low'),id='ft-8032-UTG-BB-R2';
  const n=nodes[id];
  assert.ok(l.nodeIds.includes(id));
  const spot=l.sections.flatMap(s=>s.paragraphs).find(p=>p.includes('44')&&p.includes('A♠️9❤️2☘️'));
  const hand=spot.match(/沒中的 ([KQJT][QJT][so]?)/)[1];
  const classes=hand.length===2?[hand+'s',hand+'o']:[hand];
  const action=n.actions.findIndex(a=>a.code==='R8.5');
  assert.ok(classes.some(h=>n.hands[h].freq[action]>0),hand);
});
