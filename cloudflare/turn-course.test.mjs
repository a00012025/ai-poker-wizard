import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {turnCourse} from './study/content/turn/turn-course.js';
import {suitDecision} from './study/suit-decisions.js';
import {riverOutcomes} from './study/runout.js';
import {jointDeal} from './study/deal-mass.js';

test('with AA against AK all four aces are spoken for before the river',()=>{
  const {sections}=turnCourse.find(l=>l.id==='turn-trap');
  const {board,hands:[[hero],[villain]]}=sections.find(s=>s.riverStudy).riverStudy;
  const rivers=riverOutcomes(board,hero,villain);
  assert.equal(rivers.length,44);
  assert.ok(rivers.every(r=>r.result===1&&r.card[0]!=='A'));
  const example=sections.flatMap(s=>s.paragraphs).find(p=>p.includes('66 對上 AA'));
  const stated=[...example.matchAll(/河牌 ([AKQJT2-9])/g)].map(m=>m[1]);
  assert.ok(stated.includes('K'));
  for(const rank of stated)assert.ok(rivers.some(r=>r.card.startsWith(rank)),rank);
});

test('KcQc can still run into three ace-high flushes after LJ bets the turn',()=>{
  const {nodeIds,resolution}=turnCourse.find(l=>l.id==='turn-club');
  const {rows}=jointDeal(nodeIds[0]).find(p=>p.pos==='LJ');
  const legal=rows.filter(r=>!/[KQ]c/.test(r.combo));
  const strong=legal.filter(r=>/^Ac.c$/.test(r.combo));
  const sum=xs=>xs.reduce((s,r)=>s+r.reach,0);
  assert.deepEqual(strong.map(r=>r.combo).sort(),['Ac3c','Ac4c','Ac8c']);
  const pct=(100*sum(strong)/sum(legal)).toFixed(3);
  assert.ok(resolution.includes(pct+'%'),resolution);
});

test('the straight never pushes. A club changes which AK clears 17.3 into 61.5 against the BTN shove',()=>{
  const l=turnCourse.find(x=>x.id==='turn-redraw'),id='c30-BB3-7d6c5c9c-X-vs-RAI';
  assert.ok(l.nodeIds.includes(id));
  const n=nodes[id],menu=nodes[n.parent].actions,ix=menu.findIndex(a=>a.code==='RAI');
  assert.equal(n.pot,44.2);
  assert.equal(nodes[n.parent].hands['88'].freq[ix],0);
  assert.equal(suitDecision(n.parent,'KcJh').freq[ix],.99);
  const hands=['AcKd','AsKd'];
  const [, , , ,shares,testRange]=l.sections.map(s=>s.chart?.rows.map(([,v])=>v));
  assert.deepEqual(shares,hands.map(h=>+(100*(17.3+suitDecision(id,h).ev[1])/61.5).toFixed(2)));
  assert.deepEqual(shares,[39.56,23.97]);
  assert.deepEqual(testRange,[39.56,28.82,23.97,11.51]);
  const outcomes=riverOutcomes(n.board,'AcKd','KcJh');
  assert.deepEqual([1,0,-1].map(v=>outcomes.filter(o=>o.result===v).length),[39,3,2]);
});

for(const [id,branch,values] of [
  ['turn-punt','remove 77, then 55 and 88 from the raise to 26.5bb only',
    [32.13,25.20,23.30,18.02,19.88]],
  ['turn-trap','raise frequencies of three specific sets',[.5,97.5,98.8]],
  ['turn-redraw','equity of a straight or AA versus the call or shove after 2.7bb',
    [78.16,71.94,75.55,43.83]],
  ['turn-pair-draw','KQs and KK shares of the call and shove, including rare checks',
    [36.18,10.56,8.91,28.46]],
  ['turn-club','EV conditional on facing 13.8bb, weighted by the four suit reaches',
    [11.567,16.532]],
  ['turn-air','fold equity and showdown equity versus callers of 3.15bb',
    [27.30,29.78,8.72,25.70]],
]){
  test(id+' traces '+branch,()=>{
    const {sections}=turnCourse.find(l=>l.id===id);
    const chart=sections.filter(s=>s.chart)[3]?.chart;
    assert.deepEqual(chart?.rows.map(([,v])=>v),values);
  });
}

test('each branch traces an actual turn to its own flop in the same game',()=>{
  for(const l of turnCourse){
    const ns=l.nodeIds.map(k=>nodes[k]);
    assert.ok(ns.some(n=>n.board.length===8)&&ns.some(n=>n.board.length===6));
    assert.equal(new Set(ns.map(n=>[n.line[0],n.board.slice(0,6),n.gametype].join('/'))).size,1);
  }
});

test('EV gaps use the requested bet versus the forgone check or call, even if negative',()=>{
  const chart=id=>turnCourse.find(x=>x.id===id).sections[0].chart.rows;
  for(const [id,values] of [
    ['turn-punt',[.665-.173,.317-.219,-.196-.146]],
    ['turn-trap',[82.295-83.277,60.591-59.997,65.111-64.633]],
    ['turn-redraw',[16.975-16.913,26.135-26.402]],
    ['turn-pair-draw',[15.288-14.561,9.26-9.451]],
    ['turn-club',[11.567,11.562]],
    ['turn-air',[1.29212-1.55934,1.19498-1.2885,2.351-2.316]]]){
    chart(id).forEach(([,x],i)=>assert.ok(Math.abs(x-values[i])<.0011,id));
  }
});

for(const [id,unit,values] of [
  ['turn-punt',' 組',[.15,.27,1.65,1.14]],
  ['turn-trap',' 組',[.29,.8,.53,1.32]],
  ['turn-redraw','bb',[.048,-.021,-.267]],
  ['turn-pair-draw','%',[84.3,3.4,89.8,1.9]],
  ['turn-club','%',[81.4,18.6,0,0,89,11]],
  ['turn-air','%',[.2,0,1.9,.9,43.3,48.5]],
]){
  test(id+' distinguishes the opportunity to bet from the resulting decision',()=>{
    const {sections}=turnCourse.find(l=>l.id===id);
    const chart=sections.filter(s=>s.chart)[2]?.chart;
    assert.ok(chart?.insight);
    assert.equal(chart.unit,unit);
    assert.deepEqual(chart.rows.map(([,x])=>x),values);
  });
}
