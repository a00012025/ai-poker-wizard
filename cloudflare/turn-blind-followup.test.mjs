import test from 'node:test';
import assert from 'node:assert/strict';
import {blindTurnLessons} from './study/content/turn/blind-turn-lessons.js';
import {jointDeal} from './study/deal-mass.js';
import {legalReplies} from './study/reply-weights.js';
import {showdownRates} from './study/runout.js';
import {riverData} from './study/river-study.js';
import {suitDecision} from './study/suit-decisions.js';
import {replyEquity} from './study/reply-equity.js';

const lesson=name=>blindTurnLessons.find(l=>l.id==='blind-turn-'+name);
const bars=(l,i)=>l.sections[i]?.chart.rows.map(([,v])=>v);

function results(l,first,second){
  const {hands,games}=riverData(l.sections.find(s=>s.riverStudy).riverStudy);
  const rounds=games[hands[0].indexOf(first)][hands[1].indexOf(second)];
  assert.equal(rounds.length,44);
  return [1,0,-1].map(value=>rounds.filter(([,result])=>result===value).length);
}

test('K9 fixes both blockers and counts actual flat calls at the two different prices, including the off-line bet',()=>{
  const l=lesson('king-nine');
  // 77 + 88 and KK. Removing Ks halves the available KK, and the 13.9 raise is not a call.
  assert.deepEqual(bars(l,4),[1.285,2.729,1.083,.383]);
  for(const [index,size,live] of [[0,'R6',false],[1,'R4',true]]){
    const id=l.nodeIds[index]+'-vs-'+size;
    assert.ok(l.nodeIds.includes(id));
    assert.equal(Boolean(replyEquity(id,'Ks9h')),live);
  }
  assert.deepEqual(results(l,'Ks9h','KhKd'),[2,0,42]);
  assert.deepEqual(results(l,'Ah3s','KhKd'),[42,0,2]);
  assert.deepEqual(results(l,'Ks9h','QhJd'),[38,0,6]);
});

test('a bare seven seldom folds for four but flatting and raising are separate ways to continue',()=>{
  const l=lesson('ten-eight'),id=l.spectrum+'-X-vs-R4';
  assert.deepEqual(bars(l,5),[1.102,2.139,.39,.601]);
  assert.ok(l.nodeIds.includes(id));
  assert.equal(suitDecision(id,'Td7h').freq[1],1);
  assert.deepEqual(results(l,'8s7s','Td7h'),[41,0,3]);
  assert.deepEqual(results(l,'Ac8s','Td7h'),[42,0,2]);
  assert.deepEqual(results(l,'8s7s','Jd8h'),[0,40,4]);
  assert.deepEqual(results(l,'Ac8s','Jd8h'),[9,32,3]);
});

test('the all-call counterfactual uses the folder’s equity. The actual shove is priced against calls only',()=>{
  const l=lesson('jacks'),id=l.spectrum+'-vs-RAI';
  assert.deepEqual(bars(l,5),[22.98,29.47]);
  assert.ok(l.nodeIds.includes(id));
  for(const [i,c] of ['JsJc','JsJh'].entries()){
    const {call,fold}=replyEquity(id,c);
    const ev=26.9*fold.share+call.share*(61.5*call.equity-17.3);
    assert.ok(Math.abs(ev-suitDecision(l.spectrum,c).ev.at(-1))<.001);
    const change=fold.share*(bars(l,5)[i]/100*61.5-17.3);
    assert.ok(Math.abs(change-bars(l,2)[1-i])<.001);
  }
  assert.deepEqual(bars(l,6),[-.087,9.749,-.148,1.764]);
  assert.deepEqual(results(l,'JsJc','QsQh'),[11,3,30]);
  assert.deepEqual(results(l,'JsJc','QhQc'),[2,3,39]);
  assert.deepEqual(results(l,'JsJh','QsQh'),[2,4,38]);
});

test('K9 vs J9 reverses with kings removed, holding every other shove weight fixed',()=>{
  const l=lesson('jacks'),id=l.spectrum+'-vs-RAI';
  const bb=jointDeal(id).find(s=>s.pos==='BB');
  const support=l.sections.at(-1).paragraphs.join(' ');
  const actual=[];
  for(const h of ['Ks9s','Jh9h']){
    const live=legalReplies(h,bb.rows),rest=live.filter(r=>r.key!=='KK');
    const mass=rows=>rows.reduce((sum,r)=>sum+r.reach,0);
    const eq=showdownRates('7d6c5c9c',h,rest.map(r=>r.combo));
    const points=rest.reduce((sum,r,i)=>sum+r.reach*eq[i],0);
    const weight=mass(live)-mass(rest);
    const share=+(100*points/mass(rest)).toFixed(1);
    actual.push([+weight.toFixed(2),share]);
    assert.ok(support.includes(share+'%'));
  }
  assert.deepEqual(actual,[[.62,35.6],[1.84,35.9]]);
});
