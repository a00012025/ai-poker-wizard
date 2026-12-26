import {test} from 'node:test';
import assert from 'node:assert/strict';
import {familyLessons} from './study/content/flop/family-lessons.js';
import equity from './study/equity.json' with {type:'json'};
import {handClass} from './study/hand-classes.js';
import nodes from './study/data.js';

const lesson=family=>familyLessons.find(l=>l.family===family);
const chart=family=>lesson(family).sections[2]?.chart;
const values=family=>chart(family)?.rows.map(r=>r[1]);

test('the family comparisons preserve actor, street, size denominator and seat order',()=>{
  const comparisons=[
    ['trips',['UTG','LJ','HJ','CO','BTN'],[93.05,75.38,70.73,60.42,56.85]],
    ['pairHigh',['高疊牌面 · SB','高疊牌面 · BB','低疊牌面 · SB','低疊牌面 · BB'],[57.53,90.31,69.31,72.59]],
    ['pairLow',['UTG','LJ','HJ','CO','BTN'],[0.99,2.2,1.8,2.78,5.93]],
    ['gap1',['SB 領打','BB 領打'],[21.81,11.8]],
    ['gap2',['小注 · UTG','小注 · BTN','超過四成 · UTG','超過四成 · BTN'],[31.88,30.98,47.71,37.16]],
    ['broad',['小注 · 對 SB','小注 · 對 BB','超過四成 · 對 SB','超過四成 · 對 BB'],[23.84,62.52,16.96,26.16]],
    ['jack',['UTG','LJ','HJ','CO','BTN'],[98.08,95.32,90,80.86,68.44]],
    ['small',['下注 · 30bb','下注 · 50bb','小注 · 30bb','小注 · 50bb'],[87.62,89.08,70.48,42.35]]
  ];
  for(const [family,labels,numbers] of comparisons){
    assert.deepEqual(values(family),numbers,family);
    assert.deepEqual(chart(family).rows.map(r=>r[0]),labels,family);
  }
});

test('one board can move the AA, 88 and straight-draw strategies in opposite directions',()=>{
  const cases=[
    ['run','c30-BTN-7d6c5c-X',['98o','88','AA','54s'],[99.92,99.98,32.98,0.67]],
    ['aceDry','c30-BTN-Ad6s2h-X',['AA','AKo','KK','88'],[81.17,11.94,91.94,7.85]],
    ['king','c30-BTN-Ks7d2h-XB',['KJs','A7o','76s','87s','QJo'],[100,98.47,76.33,59.5,8.69]]
  ];
  for(const [family,node,hands,rates] of cases){
    assert.deepEqual(values(family),rates,family);
    assert.deepEqual(chart(family).rows.map(r=>r[0]),hands);
    assert.ok(lesson(family).nodeIds.includes(node),node);
    assert.equal(equity[lesson(family).spectrum].board,nodes[node].board);
  }
  assert.deepEqual(values('mono'),[89.77,90.03,80.35,58.67]);
  for(const id of ['c30-BTN-Ks7s2s-X','c30-BTN-Ks7d2h-X'])assert.ok(lesson('mono').nodeIds.includes(id));
});

test('the equity comparisons count weighted combos at the start of the flop, before the blind leads',()=>{
  const mass=(f,pos,classes,blocker='')=>{
    const record=equity[lesson(f).spectrum];
    assert.equal(record.line[1],'');
    const remaining=record.players[pos].rows.filter(([hand])=>
      (!classes||classes.includes(handClass(hand)))&&!(blocker.match(/../g)||[]).some(card=>hand.includes(card)));
    return +(remaining.reduce((n,row)=>n+row[2],0)/100).toFixed(2);
  };
  for(const [f,pos,hands,blocked,n] of [
    ['pairLow','BTN',['87o'],'',0],['pairLow','BB',['87o'],'',6],
    ['run','BTN',null,'',597.01],['run','BB',null,'',761.24],
    ['run','BTN',['98s','98o','84s','84o','43s','43o'],'',16],
    ['run','BB',['98s','98o','84s','84o','43s','43o'],'',32.08],
    ['gap1','BB',['J9s','J9o','96s','96o'],'9d9c',16],
    ['gap1','BB',['A9s','A9o','K9s','K9o'],'9d9c',12.52],
    ['gap2','BB',['T8o','T8s'],'',16],['broad','BB',['QJs','QJo'],'KdJh',12],
    ['aceWet','BB',['75o','75s'],'',16],['jack','BB',['KQs','KQo'],'',7.56],
    ['small','BB',['43s','43o'],'',12],['small','BB',['86s','86o'],'',16]
  ]) assert.equal(mass(f,pos,hands,blocked),n,f+' '+pos+' '+hands);
});
