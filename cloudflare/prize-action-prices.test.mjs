import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {gap} from './study/frequency.js';
import {rate} from './study/third-weights.js';
import {classes} from './study/hand-classes.js';
import {potLayers} from './study/pot-layers.js';
import showdown from './study/showdown.json' with {type:'json'};

const lesson=id=>articleById.get(id).lesson;
const prose=(id,index)=>lesson(id).sections[index].paragraphs.join(' ');

test('UTG facing a 6bb HJ three-bet has already put in 2bb',()=>{
  const n=nodes['od-10237-UTG-HJ'];
  assert.equal(n.line[0],'R2-F-F');
  assert.equal(n.actions[2].code,'R6');
  assert.equal(n.pot+6+(6-2),14.5);
  assert.match(prose('approach-even-early-ace-king',0),/UTG[^。]*補 4bb[^。]*14\.5bb/);
});

test('SB completing a limp would price the BB at zero, unlike the two flats after a CO open',()=>{
  const kq='approach-even-late-king-queen',deuces='approach-even-late-deuces';
  for(const [id,spot,hand,frequency] of [[kq,'od-10237-CO-SB','KQs',72.93],[deuces,'cold-11564-CO-SB','22',98]]){
    assert.ok(lesson(id).nodeIds.includes(spot));
    assert.equal(nodes[spot].line[0],'F-F-F-F-R2-F');
    assert.equal(nodes[spot].pot+(2-.5)+(2-1),7);
    assert.equal(rate(spot,'C',hand),frequency);
    assert.doesNotMatch(lesson(id).sections.flatMap(s=>s.paragraphs).join(' ')+lesson(id).resolution,/limp|補盲/i);
  }
  assert.match(prose(deuces,3),/1\.5bb[^。]*2bb/);
  assert.equal(rate('cold-11564-BTN-SB','F','22'),93.49);
});

test('54s has an 8bb investment in both BB continuations. The 32bb shove is a four-bet',()=>{
  const at16=nodes['k17138-BB-BTN4'],at32=nodes['k17138-BB-BTN4-jam'];
  assert.equal(at16.line[0],'F-F-F-F-F-R2-F-R8-R16');
  assert.equal(at32.line[0],'F-F-F-F-F-R2-F-R8-R32');
  assert.equal(at32.pot+(32-8),65.5);
  assert.equal(at32.hands['54s'].reach,.9024);
  assert.equal(gap('k17138-BB-BTN4-jam','54s','C','F'),-1.86366);
  const p=prose('ko-final-close',4);
  assert.match(p,/4bet[^。]{0,20}32bb[^。]*24bb/);
  assert.equal(gap('k17138-BTN-BB3','54s','C','F'),-.02907);
  assert.match(prose('ko-final-close',3),/54s[^。]*6bb[^。]*0\.02907/);
});

test('Ten against eleven is a directed all-in incentive, not a measurement of the BB call rate',()=>{
  const id='short-bounty-blind',p=prose(id,0);
  for(const spot of ['f17464-SB','f17131-SB']){
    assert.deepEqual(nodes[spot].stacks.slice(-2),[10,11]);
    assert.equal(nodes[spot].actor,'SB');
    assert.equal(nodes[spot].line[0],'F-F-F-F-F-F');
  }
  assert.deepEqual(lesson(id).sections[0].chart.rows.map(r=>r[1]),[.2,17.5,38.9,43.5]);
  assert.doesNotMatch(p,/各拿十盲跟注全下|小盲跟注全下並獲勝/);
  assert.match(p,/大盲[^。]*跟注率[^。]*(?:另|要看|不能|無法|查)/);
});

test('Only the 20bb final table flats every 66. At 15bb the KJo and A9o examples have different opening masses',()=>{
  for(const [root,freq] of [['t17311',42.3],['t17468',99.8],['t17257',100]]){
    assert.equal(rate(root+'-BB-BTN','C','66'),freq);
  }
  const {KJo,A9o}=nodes['t17468-BTN-BB3-jam'].hands;
  assert.deepEqual([KJo.reach,A9o.reach],[.1164,9.39]);
  assert.match(lesson('ft-resteal').sections[6].title,/20bb/);
  assert.match(prose('ft-resteal',0),/0\.12 組/);
});

test('The extra 2bb comes back to BB only when the SB folds after BTN calls',()=>{
  const spot=nodes['sqp25-BTN-SB-BB-jam'];
  assert.equal(spot.line[0],'F-F-F-F-F-R2-C-R34');
  assert.deepEqual(spot.stacks.slice(-3),[32,36,34]);
  assert.equal(spot.hands.A9s.freq[0],1);
  const afterCall=folded=>potLayers([
    {seat:'BTN',paid:32,folded:false},
    {seat:'SB',paid:folded?2:34,folded},
    {seat:'BB',paid:34,folded:false},
  ]);
  assert.deepEqual(afterCall(true).refund,{seat:'BB',amount:2});
  const three=afterCall(false);
  assert.equal(three.refund,null);
  assert.deepEqual(three.pots.map(p=>p.amount),[97,4]);
  assert.deepEqual(three.pots[1].eligible,['SB','BB']);
  const p=prose('bounty-squeeze-ace',1);
  assert.match(p,/小盲[^。]*棄牌[^。]*2bb/);
  assert.match(p,/4bb (?:的)?邊池/);
});

test('The 16bb BTN can only fold or shove into the 6bb blind, who faces the call',()=>{
  for(const id of ['f17467-BTN','f17129-BTN']){
    const n=nodes[id];
    assert.deepEqual(n.stacks.slice(-3),[16,4,6]);
    assert.equal(n.actor,'BTN');
    assert.deepEqual(n.actions.map(a=>a.code),['F','R6']);
    assert.equal(n.stacks[5]-n.stacks[7],10);
  }
  const p=prose('short-bounty-cover',1);
  assert.doesNotMatch(p,/BTN 跟注全下/);
  assert.match(p,/BTN 推[^。]*大盲跟[^。]*。?BTN 輸[^。]*10bb/);
});

test('Both blinds still get to act before the HJ can call the 20bb BTN shove',()=>{
  const n=nodes['od-11588-HJ-BTN'];
  assert.equal(n.line[0],'F-F-F-R2-F');
  assert.deepEqual(n.positions.slice(n.positions.indexOf(n.actor)),['BTN','SB','BB']);
  assert.equal(n.actions.at(-1).code,'R20');
  assert.equal(n.pot+20+(20-2),42.5);
  assert.match(prose('approach-boundaries-fives',1),/兩盲[^。]*棄牌[^。]*HJ[^。]*跟注全下[^。]*42\.5bb/);
});

const simulated=(h,v)=>showdown.matrix[classes.indexOf(h)][classes.indexOf(v)]/100;
for(const [id,index,duels] of [
  ['bounty-co-pairs',0,[['22','AKs'],['55','AKs'],['22','44'],['55','44']]],
  ['approach-open-button',4,[['98o','96o'],['98o','Q9o']]],
  ['third-early-wheel',3,[]],
  ['bubble-call-eights',1,[]],
])test(id+' marks the matrix-based matchups as sampled, separate from enumerated runouts',()=>{
  assert.equal(showdown.trials,250000);
  const section=lesson(id).sections[index],p=[...section.paragraphs,section.chart.insight].join(' ');
  for(const [h,v] of duels)assert.ok(p.includes(simulated(h,v)+'%'),h+' vs '+v);
  if(id==='bubble-call-eights')for(const [label,pct] of section.chart.rows){
    assert.equal(pct,+simulated(...label.split(' 對 ')).toFixed(1));
  }
  if(id==='third-early-wheel'){
    assert.deepEqual(section.chart.rows.slice(1,3),[['A5s',32.31],['A6s',31.04]]);
  }
  assert.match(p,/25 萬次/);
  assert.doesNotMatch(p,/所有可能的公共牌|所有牌面一起算|平均所有合法|所有能同時發出/);
});
