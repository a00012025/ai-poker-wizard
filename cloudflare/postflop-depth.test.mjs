import {test} from 'node:test';
import assert from 'node:assert/strict';
import {postflop} from './study/content/flop/postflop.js';
import {contrasts} from './study/content/flop/contrasts.js';
import {suits} from './study/content/flop/suits.js';
import nodes from './study/data.js';
import matches from './study/matchups.json' with {type:'json'};
import cards from './study/suits.json' with {type:'json'};
import {boardText} from './study/notation.js';

const lessons=[...postflop,...contrasts,...suits];
function compare(id,unit,rows){
  const chart=lessons.find(l=>l.id===id).sections.filter(s=>s.chart)[2]?.chart;
  assert.ok(chart,id+' missing drill-down');
  assert.equal(chart.unit,unit);
  assert.deepEqual(chart.rows,rows);
}

test('same flop and price, opposite changes for a top pair and two pair facing LJ or BTN',()=>{
  compare('post-position','%',[['LJ · A7o',1],['BTN · A7o',41.2],['LJ · A6o',98.2],['BTN · A6o',10.5]]);
});

test('a one-unit bluff to win three must earn at least the EV of checking',()=>{
  compare('post-price','%',[0,0.4,0.8].map(ev=>[ev+'bb',100*(1+ev)/4]));
});

test('suited and offsuit queen-jack differ facing one third pot on monotone K72',()=>{
  compare('post-suits','%',[['彩虹 QJs',0],['同花面 QJs',75],['彩虹 QJo',0.6],['同花面 QJo',50]]);
});

test('QQ compares similar fractions of the current pot at each stack depth',()=>{
  compare('post-stacks','bb',[[20,3],[30,3.15],[50,3.35]].map(([d,bet])=>{
    const n=nodes['c'+d+'-BTN-7d6c5c-X'];
    assert.equal(n.actor,'BTN');
    const ev=code=>n.hands.QQ.ev[n.actions.findIndex(a=>a.code===code)];
    return [d+'bb',+(ev('R'+bet)-ev('X')).toFixed(3)];
  }));
});

test('half-pot turn lead includes gutshots and trips but almost no A6o boats',()=>{
  compare('post-pair','%',[['KQo',0],['54s',62.4],['76s',60],['A6o',0.5]]);
});

test('paired and unpaired high cards call at very different rates facing the actual 3bet c-bet',()=>{
  const rare=nodes['c30-BB3-Ad6s2h'].actions.find(a=>a.code==='X').freq*
    nodes['c30-BB3-Ad6s2h-X'].actions.find(a=>a.code==='R4.5').freq;
  assert.ok(rare<0.001);
  const lesson=postflop.find(l=>l.id==='post-initiative');
  assert.match(lesson.sections.find(s=>s.chart?.rows.some(([k])=>k==='加注')).paragraphs.join(''),/罕見|邊界/);
  compare(lesson.id,'%',[['QJo',0.1],['QJs',75.5],['KQo',95.4],['88',100],['AA',100]]);
});

test('check-call retains more 98o than 98s, even though 98s calls more often',()=>{
  const n=nodes['c30-SB-7d6c5c-XB'];
  assert.equal(n.actor,'SB');
  assert.equal(n.line[1],'X-R2');
  const call=n.actions.findIndex(a=>a.code==='C');
  const rows=['77','66','55','98s','98o'].map(h=>[h,+(n.hands[h].reach*n.hands[h].freq[call]).toFixed(2)]);
  compare('post-blinds',' 組',rows);
});

for(const [id,node,actor,code,base,hands] of [
  ['post-barrel','c30-BTN-7d6c5cKd-X','BTN','R5.2','X',['QQ','88','AKo','98s']],
  ['post-overpair','c30-BB3-7d6c5c','BB','R13.4','R1.8',['A7o','QQ','AA','98s']],
  ['post-turn-blinds','c30-SB-7d6c5c9c-X','BB','R6','R3',['76s','65s','66','55']],
  ['post-face-bet','c30-BB3-7d6c5c-B','BTN','RAI','C',['A7o','88','77','98s']],
]){
  test(id+' preserves player, bet size and direction of the EV comparison',()=>{
    const n=nodes[node];
    assert.equal(n.actor,actor);
    const ev=(h,k)=>n.hands[h].ev[n.actions.findIndex(a=>a.code===k)];
    compare(id,'bb',hands.map(h=>[h,+(ev(h,code)-ev(h,base)).toFixed(3)]));
  });
}

function group(depth,opener,defender,pot,role,family){
  const m=matches.find(m=>m.depth===depth&&m.opener===opener&&m.defender===defender&&m.pot===pot);
  return m[role].groups[family];
}
const above40=g=>+(g.bet-g.small).toFixed(2);
test('UTG c-bet above 40% of the pot keeps checks in the denominator',()=>{
  compare('utg-caller','%',['aceDry','mono'].flatMap(family=>['UTG+1','BTN'].map(seat=>[
    (family==='aceDry'?'單 A ':'同花面 ')+seat,above40(group(30,'UTG',seat,'SRP','oop',family))
  ])));
});

test('button after the blind checks faces a filtered range at both seats',()=>{
  compare('blind-leads','%',['jack','aceDry'].flatMap(family=>['SB','BB'].map(seat=>[
    (family==='jack'?'J、T high ':'單 A ')+seat,group(30,'BTN',seat,'SRP','ip',family).bet
  ])));
});

test('three connected ranks keep the roles separate even when BTN is the 3bettor',()=>{
  compare('co-pots','%',['SRP','3bet','4bet'].map(pot=>[pot,group(50,'CO','BTN',pot,'ip','run').bet]));
});

test('monotone comparisons measure only bets above 40% by each actor',()=>{
  compare('mono-lead','%',['oop','ip'].flatMap(role=>[30,50].map(d=>[
    (role==='oop'?'CO ':'BTN ')+d+'bb',above40(group(d,'CO','BTN','3bet',role,'mono'))
  ])));
});

test('a tiny 4bet is a boundary case, preserving fractions of combos and excluding shoves',()=>{
  const lesson=contrasts.find(l=>l.id==='rare-fourbet');
  assert.match(lesson.intro,/邊界|罕見/);
  compare(lesson.id,' 組',[['50bb QQ',0.03],['80bb QQ',1.77],['50bb AKs',0.04],['80bb AKs',4]]);
});

for(const [id,board,pairs,action,base] of [
  ['suit-queens','Ks7s2s',['QsQc','QdQc'],'R4.75','R1.15'],
  ['suit-nuts','Ks7s2s',['AsQs','AsQd'],'R1.15','RAI'],
]){
  test(id+' compares the same two exact combinations after BB checks',()=>{
    const points=cards['c30-BTN-'+board+'-X'];
    compare(id,'bb',pairs.map(h=>[boardText(h),+(points[h].actions[action][1]-points[h].actions[base][1]).toFixed(3)]));
  });
}
test('fixed QJ suits compare the cost of calling 1.9bb across the two different flops',()=>{
  compare('suit-cost','bb',['Ad6s2h','7d6c5c'].flatMap(board=>['QsJs','QcJc'].map(h=>[
    (board==='Ad6s2h'?'A62 ':'765 ')+boardText(h),cards['c30-BTN-'+board+'-XB'][h].actions.C[1]
  ])));
});


test('BvB blocker example survives the BB flat and stab instead of leaving with AQ preflop',()=>{
  const n=nodes['c30-SB-7d6c5c-X'];
  const lesson=postflop.find(l=>l.id==='post-blinds');
  const blocker=lesson.sections[1].paragraphs[1].match(/([2-9TJQKA])[♠🔷❤☘]️?([2-9TJQKA])[♠🔷❤☘]/u);
  const hand=blocker[1]+blocker[2]+'o';
  assert.ok(n.hands[hand]?.freq[n.actions.findIndex(a=>a.code==='R2')]>0.001);
  const pre=nodes['c30-BB-SB'];
  assert.equal(pre.hands.AQs.freq[pre.actions.findIndex(a=>a.code==='C')],0);
});

test('the 3bet-pot transfer counts outs against overcards actually betting 4.5bb',()=>{
  const n=nodes['c30-BB3-7d6c5c'];
  const shot=n.actions.findIndex(a=>a.code==='R4.5');
  assert.ok(n.hands.KQs.freq[shot]<0.001);
  assert.ok(n.hands.AKo.freq[shot]>.4);
  const {resolution}=postflop.find(l=>l.id==='post-face-bet');
  assert.match(resolution,/A♠️K❤️|AKo/);
  assert.doesNotMatch(resolution,/K♠️Q♠️|KQs|KTo/);
});
