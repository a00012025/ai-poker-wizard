import assert from 'node:assert/strict';
import test from 'node:test';
import {returnCover} from './study/content/icm/return-cover.js';
import nodes from './study/data.js';
import panels from './study/third.json' with {type:'json'};
import tables from './study/icm.json' with {type:'json'};
import showdown from './study/showdown.json' with {type:'json'};
import {classes} from './study/hand-classes.js';
import {thirdIds,thirdText} from './study/third.js';
import {replyPrice} from './study/third-replies.js';
import {events} from './study/notation.js';

const stages=[8011,9765,11623,11617];
const full=(t,slot)=>panels[t][slot]||'cold-'+t+'-'+slot;
const read=(t,slot)=>nodes[full(t,slot)];
const lesson=key=>returnCover.find(l=>l.id==='return-cover-'+key);
const values=key=>lesson(key).sections.map(s=>s.chart.rows.map(([,v])=>v));
const two=n=>+n.toFixed(2);
const price=n=>replyPrice({n,moves:events(n)});
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const routes=[
  ['refund','99',11617,'CO-jam-back',11623,'CO-jam-back'],
  ['between','AQo',11623,'CO-jam-BB',11623,'BTN-jam-BB'],
  ['price','KQo',11617,'CO-catch',11623,'CO-catch'],
  ['ace-jack','AJo',11617,'BTN-SB',11623,'BTN-SB'],
];

test('the embedded table opens two real positive-weight decisions at the same price',()=>{
  assert.equal(returnCover.length,routes.length);
  assert.equal(showdown.trials,250000);
  for(const [key,hand,t,slot,u,other] of routes){
    const l=lesson(key),parts=l.thirdStudy.split('/');
    const ids=[full(t,slot),full(u,other)];
    assert.deepEqual(thirdIds(parts),ids);
    assert.deepEqual(l.nodeIds.slice(0,2),ids);
    assert.equal(parts[3],hand);
    assert.equal(l.focus,hand);
    assert.equal(new Set(l.nodeIds).size,l.nodeIds.length);
    assert.ok(thirdText(parts).includes(hand));
    for(const id of ids)assert.ok(nodes[id].hands[hand]?.reach>0);
    for(const id of l.nodeIds){
      assert.deepEqual(nodes[id].stacks,[22,26,28,38,24,32,36,34]);
      assert.equal(nodes[id].street,'preflop');
    }
    for(const {paragraphs,chart} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length<=5&&chart.rows.every(([k,v])=>k&&Number.isFinite(v)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

// Independently remove two specified physical cards from each opposing
// class. The chosen first actions have conditional, not mass-coded, rows.
function count(hero,hand){
  let left=0,total=0;
  for(const a of 'cdhs')for(const b of 'cdhs'){
    if(hand.length===2?a>=b:(a===b)!==(hand[2]==='s'))continue;
    total++;
    if(!hero.includes(hand[0]+a)&&!hero.includes(hand[1]+b))left++;
  }
  return left/total;
}

function push(t,slot,cards,hand){
  const n=read(t,slot),i=n.actions.findIndex(a=>a.jam);
  const weights=Object.entries(n.hands).map(([h,r])=>
    [h,r.reach*r.freq[i]*count(cards,h)]);
  const total=weights.reduce((s,[,v])=>s+v,0);
  const equity=showdown.matrix[classes.indexOf(hand)];
  return {
    mass:pattern=>weights.reduce((s,[h,v])=>pattern.test(h)?s+v:s,0),
    equity:two(weights.reduce((s,[h,v])=>s+v*equity[classes.indexOf(h)],0)/total/100),
  };
}

test('only the opener can use the refund price, and fewer calling combinations can mean a higher rate',()=>{
  const [cost,call,weights,matchups,gains]=values('refund');
  assert.deepEqual(cost,[43.48,44,45.45]);
  assert.deepEqual(call,[100,100,43.67,36.15]);
  assert.deepEqual(matchups,[52.61,53.72,52.6,64.33]);
  assert.deepEqual(gains,[-.26226,-.10215,.26839,1.08616]);
  for(const [opener,depth] of [['UTG',22],['CO',24],['BTN',32]]){
    const n=read(8011,opener+'-jam-back');
    assert.equal(n.pot,38);
    assert.deepEqual(price(n),{paid:2,cost:depth-2,refund:34-depth,final:2*depth+2});
  }
  for(const [i,t] of [11623,11617].entries()){
    const n=read(t,'CO-jam-back'),open=read(t,'CO');
    assert.equal(n.actor,'CO');
    assert.equal(n.line[0],'F-F-F-F-R2-F-R34-F');
    assert.equal(open.hands['99'].freq[1],1);
    assert.ok(open.hands['99'].ev[1]>0);
    assert.equal(n.hands['99'].ev[1]>0,i===0);
    const count=Object.values(n.hands).reduce((s,h)=>s+h.reach,0);
    const paid=Object.values(n.hands).reduce((s,h)=>s+h.reach*h.freq[1],0);
    assert.deepEqual([weights[i],weights[i+2]],[two(count),two(paid)]);
    assert.equal(two(100*paid/count),[21.96,23.74][i]);
  }
  assert.deepEqual(weights,[300.08,264.13,65.89,62.71]);
  close(push(11617,'CO-SB','TsTd','TT').mass(/^KTs$/),.45);
  close(push(11617,'CO-SB','9s9d','99').mass(/^KTs$/),.9);
  const alt=read(11617,'CO-back').hands['99'];
  close(alt.freq.at(-1),.8453);
  close(alt.ev.at(-1)-alt.ev[1],.00014);
});

test('BB can face a third player, and calling the shove differs from shoving over the small raise',()=>{
  const [split,calls,ranges,ev,choices]=values('between');
  assert.deepEqual(split,[73,20,97,4]);
  assert.deepEqual(calls,[23.66,100,72.42,100]);
  assert.deepEqual(ranges,[15.61,26.38,45.69,34.44]);
  assert.deepEqual(ev,[-.29076,.25184,.2122,.67585]);
  assert.deepEqual(choices,[45.46,0,0,100]);
  for(const [i,o] of ['CO','BTN'].entries()){
    const jam=read(11623,o+'-jam-BB'),small=read(11623,o+'-BB');
    assert.equal(jam.actor,'BB');
    assert.equal(price(jam),null);
    assert.equal(jam.pot,38);
    assert.equal(jam.depth,34);
    assert.equal(jam.line[0],read(11623,o+'-SB').line[0]+'-R34');
    assert.deepEqual(jam.actions.map(a=>a.code),['F','C']);
    assert.deepEqual(small.actions.map(a=>a.code),['F',i?'R12':'R10','R34']);
    assert.equal(split[2*i]+split[2*i+1],2*34+1+read(11623,o).depth);
    const a=push(11623,o+'-SB','AsQd','AQo');
    assert.equal(ranges[i],two(100*a.mass(/^A[2-5]s$/)/a.mass(/./)));
    assert.equal(ranges[i+2],two(100*a.mass(/^K[QJT]s$/)/a.mass(/./)));
  }
});

test('CO backraises to 24, and the SB call risk is the difference from the 3bet',()=>{
  const [first,calls,eq,blockers,ev]=values('price');
  assert.deepEqual(first,[21.81,59.03,39.37,48.95]);
  assert.deepEqual(calls,[100,87.19,0,0]);
  assert.deepEqual(eq,[39.81,41.78,38.86]);
  assert.deepEqual(blockers,[18,16,5.78,7.71]);
  assert.deepEqual(ev,[-.4079,.40993,-.30855,.59505]);
  for(const [i,t] of stages.entries()){
    const n=read(t,'CO-catch'),paid=i<2?6.5:5;
    assert.equal(n.actor,'SB');
    if(i>=2)assert.equal(n.hands.KQs,undefined);
    assert.deepEqual(price(n),{paid,cost:24-paid,refund:0,final:50});
    assert.equal(n.line[0],'F-F-F-F-R2-F-R'+paid+'-F-'+(i?'R24':'RAI'));
    assert.ok(n.hands.KQo.reach>0);
    if(i)assert.equal(eq[i-1],push(t,'CO-back','KsQd','KQo').equity);
  }
  for(const [i,h] of ['KQo','AQo'].entries()){
    const g=push(11617,'CO-back',h[0]+'sQd',h);
    assert.equal(blockers[i],two(g.mass(/^A[KQ]o$/)));
    assert.equal(blockers[i+2],two(g.mass(/^K[JT]s$/)));
  }
});

test('AJo call weight uses only the earlier SB 3bet mass and SB response to the push',()=>{
  const [first,call,mass,opponent,comparison,ev]=values('ace-jack');
  assert.deepEqual(first,[0,86.45,75.79,22.38]);
  assert.deepEqual(call,[100,21.37,99.99]);
  assert.deepEqual(mass,[9.09,2.69,1.94,2.69]);
  assert.deepEqual(opponent,[15.23,2.02,17.74,16.57]);
  assert.deepEqual(comparison,[49.05,45.98,39.39,37.88]);
  assert.deepEqual(ev,[-.30855,.05538]);
  assert.equal(read(8011,'BTN-catch').hands.AJo,undefined);
  for(const [i,t] of [11623,11617].entries()){
    const n=read(t,'BTN-catch'),h=n.hands.AJo;
    assert.deepEqual(price(n),{paid:6+i,cost:26-i,final:66,refund:0});
    assert.equal(n.line[0],'F-F-F-F-F-R2-R'+(6+i)+'-F-R32');
    const table=tables.find(s=>s.id==='t'+t);
    assert.equal(two(100*table.rp[6*8+5]),[9.17,7.24][i]);
    assert.equal(mass[i],two(h.reach));
    assert.equal(mass[i+2],two(h.reach*h.freq[1]));
    const g=push(t,'BTN-back','AsJd','AJo');
    assert.equal(opponent[i],two(g.mass(/^A[2-7]s$/)));
    assert.equal(opponent[i+2],two(g.mass(/^A[KQ]o$/)));
    assert.equal(comparison[i],g.equity);
    assert.equal(two(g.mass(/^KJo$/)),[6.26,5.63][i]);
  }
});
