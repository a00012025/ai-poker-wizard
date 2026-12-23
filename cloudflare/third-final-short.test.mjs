import test from 'node:test';
import assert from 'node:assert/strict';
import {thirdFinalShort} from './study/content/final/third-final-short.js';
import nodes from './study/data.js';
import panels from './study/third.json' with {type:'json'};
import {thirdIds} from './study/third.js';
import {classes} from './study/hand-classes.js';
import equities from './study/showdown.json' with {type:'json'};

function lesson(name){
  const l=thirdFinalShort.find(l=>l.id==='third-final-short-'+name);
  assert.ok(l,name);
  return l;
}
const values=name=>lesson(name).sections.map(s=>s.chart.rows.map(([,v])=>v));

test('the button opens fewer hands to 2bb than UTG, but leaves worse kings in for KTo',()=>{
  const [opening,high,equities]=values('button');
  assert.deepEqual(opening,[20.35,31.21,18.42,24.57]);
  assert.deepEqual(high,[71.61,0,0,72.84]);
  assert.deepEqual(equities,[39.24,51.43,44.33,45.85]);
  const n=nodes['t17636-BTN'];
  assert.deepEqual(n.actions.map(a=>a.code),['F','R2','R15']);
  assert.deepEqual(n.stacks,[45,50,35,25,40,20,10,15]);
  for(const h of ['KQo','KJo','KTo','QJo','QTo','JTo','KQs','KJs','KTs','QJs','QTs','JTs']){
    assert.equal(n.hands[h].freq[2],1,h);
  }
  assert.equal(n.hands.K9o.freq[1],1);
});

test('the 10bb small blind faces two 2bb opens with all intervening seats folded',()=>{
  const l=lesson('button');
  const ids=['BTN-SB','UTG-SB'].map(k=>panels[17636][k]);
  assert.deepEqual(thirdIds(l.thirdStudy.split('/')),ids);
  assert.deepEqual(l.nodeIds.slice(0,2),ids);
  assert.equal(l.focus,'KTo');
  assert.deepEqual(ids.map(id=>nodes[id].line[0]),['F-F-F-F-F-R2','R2-F-F-F-F-F']);
  for(const id of ids){
    const n=nodes[id];
    assert.equal(n.stage,'FT');
    assert.equal(n.depth,10);
    assert.equal(n.actor,'SB');
    assert.equal(n.pot,4.5);
  }
});

test('after the big blind folds KTo loses its equity lead over 22 against the button call range',()=>{
  const [,,,calls,gains]=values('button');
  assert.deepEqual(calls,[32.63,34.4,38.83,39.23]);
  // No hand continuing from UTG contains a deuce. The small difference
  // between 5.9994 and six combinations of 66 and KK crosses a rounding boundary.
  const opener=nodes[panels[17636]['UTG-back']];
  const matrix=equities.matrix[classes.indexOf('22')];
  let mass=0,won=0;
  for(const [h,r] of Object.entries(opener.hands)){
    if(!r.freq[1])continue;
    assert.ok(!h.includes('2'));
    mass+=r.reach*r.freq[1];
    won+=r.reach*r.freq[1]*matrix[classes.indexOf(h)];
  }
  assert.ok(Math.abs(mass-144.1908)<1e-10);
  assert.equal(calls[2],+(won/mass/100).toFixed(2));
  assert.deepEqual(gains,[-.01693,.07003,.12472,.00591]);
  const back=nodes[panels[17636]['BTN-back']];
  assert.equal(back.line[0],'F-F-F-F-F-R2-R10-F');
  assert.deepEqual(back.hands.K9o.freq,[1,0]);
  const sb=nodes[panels[17636]['BTN-SB']];
  assert.deepEqual(sb.actions.map(a=>a.code),['F','C','R10']);
  assert.deepEqual(['KTo','22','KTs','QJo'].map(h=>sb.hands[h].freq[2]),[0,1,1,.9976]);
});

test('the 15bb reshove can cost nine or fourteen extra blinds, depending on the last action',()=>{
  const l=lesson('side');
  const ids=[17636,11601].map(k=>panels[k]['BTN-BB']);
  assert.deepEqual(thirdIds(l.thirdStudy.split('/')),ids);
  assert.deepEqual(l.nodeIds.slice(0,2),ids);
  assert.equal(l.focus,'ATo');
  const [ft,bubble]=ids.map(id=>nodes[id]);
  assert.deepEqual(ft.stacks,bubble.stacks);
  assert.deepEqual([ft.stage,bubble.stage],['FT','BUBBLE152PT']);
  for(const n of [ft,bubble]){
    assert.equal(n.line[0],'F-F-F-F-F-R2-R10');
    assert.equal(n.pot,14);
    assert.equal(n.depth,15);
    assert.deepEqual(n.actions.map(a=>a.code),['F','R15']);
  }
  const [eq,payouts,risk,blockers,gains]=values('side');
  assert.deepEqual(eq,[53.24,52.8,55.4,51.2]);
  const extra=ft.depth-1;
  const side=2*(ft.depth-ft.stacks[6]);
  assert.deepEqual(payouts,[side/2,0,side,ft.pot+extra+(ft.depth-2)]);
  assert.deepEqual(risk,[6.54,4.89,17.55,9.18]);
  assert.deepEqual(blockers,[44.6,34.95,37.95,44.6]);
  assert.deepEqual(gains,[-.08595,.0957,.01698,-.03791]);
  assert.deepEqual([bubble.hands.ATo.freq[1],bubble.hands['77'].freq[1]],[0,0]);
  assert.deepEqual([bubble,ft].map(n=>n.hands['88'].ev[1]-n.hands['88'].ev[0]),[-.13466,.1317]);
});

test('the final-table opener sees a full 10bb shove, without the 7bb three-bets in the PKO menu',()=>{
  const l=lesson('kicker');
  const ids=[17128,17636].map(k=>panels[k]['UTG-back']);
  assert.deepEqual(thirdIds(l.thirdStudy.split('/')),ids);
  assert.deepEqual(l.nodeIds.slice(0,2),ids);
  assert.equal(l.focus,'A5s');
  for(const id of ids){
    const n=nodes[id];
    assert.equal(n.line[0],'R2-F-F-F-F-F-R10-F');
    assert.equal(n.stage,'FT');
    assert.equal(n.actor,'UTG');
    assert.equal(n.pot,14);
    assert.equal(n.hands.A5s.reach,4);
    assert.equal(n.hands.A9o.reach,12);
  }
  assert.equal(nodes[ids[0]].bounties[6],1.429);
  assert.deepEqual(nodes[ids[0]].stacks,nodes[ids[1]].stacks);
  assert.equal(nodes[panels[17128]['UTG-SB']].hands.AA.freq[2],.5967);
  const [sizes,domination,edge]=values('kicker');
  assert.deepEqual(sizes,[12.48,2.3,8.78]);
  assert.deepEqual(domination,[26.45,32.33,34.72,36.25]);
  assert.deepEqual(edge,[-.02426,.03402,-.08769,-.03925]);
});

test('removing only A2–A8 and renormalizing the CO-facing range flips A9o and A5s',()=>{
  const [,,,weights,change]=values('kicker');
  assert.deepEqual(weights,[40.27,39.07,2.7,31.92]);
  assert.deepEqual(change,[44.37,40.7,38.25,39.47]);
  const co=nodes[panels[17128]['CO-back']];
  assert.equal(co.line[0],'F-F-F-F-R2-F-R10-F');
  assert.deepEqual([co.hands.A9o.freq[1],co.hands.A5s.freq[1]],[1,1]);
  assert.deepEqual([co.hands.A6o.freq[1],co.hands.A5o.freq[1]],[1,1]);
  assert.ok(co.hands.A9o.ev[1]>co.hands.A5s.ev[1]);
});

test('only a joint fold ends the hand before showdown, and KTs wins immediately about as often as KTo',()=>{
  assert.deepEqual(values('button')[5],[51.17,51.17,49.8,56.63]);
  const bb=nodes[panels[17636]['BTN-BB']],btn=nodes[panels[17636]['BTN-back']];
  assert.deepEqual([bb.actor,btn.actor],['BB','BTN']);
  assert.deepEqual([bb.line[0],btn.line[0]],['F-F-F-F-F-R2-R10','F-F-F-F-F-R2-R10-F']);
});

test('the lower aces favor ATo, while the stronger aces favor 66',()=>{
  assert.deepEqual(values('side')[5],[70.01,62.79,30.97,53.87]);
  const sb=nodes[panels[17636]['BTN-SB']];
  assert.deepEqual(['A9o','ATo','AKo'].map(h=>sb.hands[h].freq[2]),[1,1,1]);
});

test('suited wheel aces beat A6s versus the same high kickers even though A6s fares better against fives',()=>{
  assert.deepEqual(values('kicker')[5],[31.88,32.33,31.06,31.13]);
  const utg=nodes[panels[17128]['UTG-back']];
  assert.deepEqual(['A5s','A6s','A7s'].map(h=>utg.hands[h].freq[1]),[1,.381,.9999]);
  const vsFive=h=>equities.matrix[classes.indexOf(h)][classes.indexOf('55')]/100;
  assert.deepEqual(['A5s','A6s'].map(vsFive),[36.54,46.4]);
});
