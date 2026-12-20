import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import thin from './study/thin-replies.json' with {type:'json'};
import {suitDecision,suitDecisions} from './study/suit-decisions.js';
import {showdownRates} from './study/runout.js';
import {jointDeal} from './study/deal-mass.js';
import {replyEquity} from './study/reply-equity.js';
import {lessonEquity} from './study/equity-lines.js';
import {turnPriceSeats} from './study/content/turn/turn-price-seats.js';

const lead='c30-LJ-7d6c5c-vs-R1p9-C-9c-X-vs-R3p15';
const barrel='hj-7d6c5c-X-vs-R2p2-C-9c-X-vs-R3p65';
const quarter='hj3-7d6c5c-X-vs-R3p8-C-9c-X-vs-R5p7';
const delayed='hj3-Ad6s2h-X-X-9c-X-vs-R3p8';
const co='f80-co-btn-7d6c5c-9c-X-vs-R16p7';
const blind='f80-lj-sb-7d6c5c-X-X-9c-X-vs-R4p6';
const cases=[
  ['diamond',lead,'KdJd','KJs','LJ','BB',30,9.5,3.15,'c30-LJ-7d6c5c9c-X-vs-R3p15'],
  ['seven',barrel,'JsJd','JJ','BTN','HJ',30,11.1,3.65,'hj-7d6c5c-X-X-9c-X-vs-R2p2'],
  ['low-card',quarter,'KsTh','KTo','BTN','HJ',30,22.7,5.7,'hj3-7d6c5c-X-vs-R3p8-C-9c-vs-RAI'],
  ['king-high',delayed,'Kd8d','K8s','BTN','HJ',30,15.1,3.8,'hj3-Ad6s2h-X-vs-R1p5-C-9c-X-vs-R4p5'],
  ['club-rank',co,'QsQc','QQ','BTN','CO',80,66.7,16.7,'f80-co-btn-7d6c5c-X-X-9c-X-vs-R11p1'],
  ['jacks',blind,'KhKd','KK','LJ','SB',80,46,4.6,'f80-lj-sb-Ad6s2h-X-X-9c-X-vs-R4p6'],
];
const article=key=>turnPriceSeats.find(l=>l.id==='turn-price-seats-'+key);
const figures=key=>article(key)?.sections.map(s=>s.chart.rows.map(([,v])=>v));
const near=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b);

test('each tool opens the exact turn bet and suit combo, keeping the comparison line separate',()=>{
  assert.equal(turnPriceSeats.length,cases.length);
  for(const [key,id,combo,hand,hero,actor,depth,pot,bet,other] of cases){
    const lesson=article(key),prior=nodes[id].parent;
    assert.deepEqual(lesson.replyStudy,{id,combo});
    assert.deepEqual([nodes[prior].actor,nodes[id].actor,nodes[id].depth,nodes[prior].pot],[hero,actor,depth,pot]);
    near(nodes[id].pot-pot,bet);
    assert.deepEqual([lesson.nodeIds[0],lesson.spectrum,lesson.focus],[prior,prior,hand]);
    assert.deepEqual(lessonEquity(lesson).slice(5),[combo,id],key);
    for(const node of [prior,id,other,nodes[other].parent])assert.ok(lesson.nodeIds.includes(node),node);
    assert.deepEqual(lesson.sections.flatMap(s=>s.followCombo||[]),[combo]);
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]&&chart.after>=1);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('reconstruct the conditional results from all legal hands, including tiny reaches, and all 44 rivers',()=>{
  for(const [key] of cases){
    assert.ok(article(key)?.replyStudy,key);
    const {id,combo}=article(key).replyStudy;
    const extras=thin[id].rows.map(([combo,reach,...freq])=>({combo,reach,freq}));
    const legal=[...suitDecisions(id),...extras].filter(r=>!combo.match(/../g).some(c=>r.combo.includes(c)));
    const equity=showdownRates(nodes[id].board,combo,legal.map(r=>r.combo));
    const result=replyEquity(id,combo);
    assert.equal(result.runouts,44);
    assert.equal(result.combo,combo);
    for(const [i,{code,mass,equity:expected}] of result.actions.entries()){
      assert.equal(nodes[id].actions[i].code,code);
      const weights=legal.map(r=>r.reach*r.freq[i]);
      near(mass,weights.reduce((a,b)=>a+b,0));
      if(mass)near(expected,weights.reduce((s,w,k)=>s+w*equity[k],0)/mass,.0000051);
      else assert.equal(expected,null);
    }
  }
});

test('a diamond jack removes flop calls, while a heart jack leaves those bets in',()=>{
  assert.deepEqual(figures('diamond'),[
    [100,.3,100],[82.7,0,55.7,0],[4.481,2.105],[.119,-.006,-.018,-.018],
  ]);
  const {rows}=jointDeal(lead).find(x=>x.pos==='LJ');
  for(const [card,blocked,expected] of [['Jh','Jd',.611],['Jd','Jh',.517]]){
    const kept=rows.filter(r=>!r.combo.includes('7h')&&!r.combo.includes(card)&&r.combo.includes(blocked));
    const q=showdownRates('7d6c5c9c',card+'7h',kept.map(v=>v.combo));
    near(kept.reduce((s,v,i)=>s+v.reach*q[i],0)/kept.reduce((s,v)=>s+v.reach,0),expected,.00051);
  }
});

test('a lower pair can make a higher straight, while a jack kicker collides with the overpair',()=>{
  assert.deepEqual(figures('seven'),[
    [5.7,82.2,99.8,99.5],[9.1,20.5,8,13.6],[54,82.8,49.4,27.8],[36.6,39.9,50.1,47.4],
  ]);
  for(const [hand,units] of [['Jh9h',[4,3.5]],['Ts7s',[9,6]]]){
    const rates=showdownRates('7d6c5c9c',hand,['JsJd','JdJc']);
    rates.forEach((r,i)=>near(r*44,units[i]));
  }
});

test('a lead shove and a shove after a quarter-pot bet offer two different call prices',()=>{
  assert.deepEqual(figures('low-card'),[
    [86.7,.4,.9],[100,.1,100,0],[13.4,20.5,11.8,9.2],[31.8,9.9,22.7,9.2],
  ]);
  const direct=cases[2].at(-1);
  assert.deepEqual(nodes[direct].actions.map(x=>x.code),['F','C']);
  assert.deepEqual(nodes[quarter].actions.map(x=>x.code),['F','C','RAI']);
  const stack=30-6.3-3.8;
  near(nodes[direct].pot,22.7+stack);
  near(replyEquity(quarter,'KsTh').raise.equity*(22.7+2*stack)-(stack-5.7),-8.468,.001);
  near(suitDecision(direct,'KsTh').ev[1],-13.716,.001);
});

test('the delayed bluff gets twice as many folds but far less incremental EV',()=>{
  assert.deepEqual(figures('king-high'),[
    [37.6,84.7,68.4,33],[6.8,86.4],[40.8,15.1,4,7.8],[9.296,9.336,3.633,3.991],
  ]);
  for(const [id,expected] of [[delayed,.04044],[cases[3].at(-1),.35783]]){
    const {ev}=suitDecision(nodes[id].parent,'Kd8d');
    near(ev[2]-ev[0],expected);
  }
});

test('club rank matters against a queen draw, while the non-club card changes the available bets',()=>{
  assert.deepEqual(figures('club-rank'),[
    [1.917,-.473],[28.4,8,3.4,3.4],[48,17.2,20.2,42.7],[1.5,1.1,88.2,82.2],
  ]);
  const reaches=Object.fromEntries(jointDeal(co)[0].rows.map(r=>[r.combo,r.reach]));
  near(reaches.JdJc,.354,.001);
  near(reaches.KdKc,.306,.001);
  const {ev}=suitDecision(co,'KcJh');
  near(ev[1]-ev[2],.13122);
});

test('a tenth of the pot filters very different ranges on a rainbow and a three-club turn',()=>{
  assert.deepEqual(figures('jacks'),[
    [-.624,13.237],[58,20.3,2.4,43.7],[71,14.6,13.6,51.9],[9.1,28.4,5.7,8],
  ]);
  const {ev}=suitDecision(blind,'JhJc');
  near(ev[4]-ev[1],.27904);
  assert.equal(nodes[blind].actions[4].code,'RAI');
});
