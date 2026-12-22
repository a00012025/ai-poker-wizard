import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {turnPriceBlinds} from './study/content/turn/turn-price-blinds.js';
import {jointDeal} from './study/deal-mass.js';
import {legalReplies} from './study/reply-weights.js';
import {riverData} from './study/river-study.js';
import {riverOutcomes,showdownRates} from './study/runout.js';
import {suitDecision} from './study/suit-decisions.js';

const round=(n,d=2)=>+n.toFixed(d);
const source=(l,pos)=>jointDeal(l.replyStudy.id).find(p=>p.pos===pos).rows;
const range=(l,pos,c)=>legalReplies(c,source(l,pos));
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);
const body=l=>l.sections.flatMap(s=>s.paragraphs).join(' ');
const blind=name=>turnPriceBlinds.find(l=>l.id==='turn-price-blinds-'+name);

// Every pair in the interactive grid must be playable after this specific
// turn bet, not merely present somewhere on the board or in a sibling line.
function replay(l,first,second,counts){
  const spec=l.sections.find(s=>s.riverStudy)?.riverStudy;
  assert.ok(spec,l.id);
  const {board,hands,seats,games}=riverData(spec);
  assert.equal(board,nodes[l.replyStudy.id].board);
  for(const [i,seat] of seats.entries()){
    const live=source(l,seat);
    for(const c of hands[i])assert.ok(live.some(r=>r.combo===c),l.id+' '+seat+' '+c);
  }
  const rounds=games[hands[0].indexOf(first)][hands[1].indexOf(second)];
  assert.deepEqual([1,0,-1].map(result=>rounds.filter(row=>row[1]===result).length),counts);
}

test('77 and 88 do not have the same number of live set outs against 98',()=>{
  const l=blind('sevens');
  replay(l,'7h7c','9d8d',[2,0,42]);
  replay(l,'8s8h','9d8d',[1,0,43]);
});

test('a generous bound for 43 on a five allows for both the split and the higher straight',()=>{
  const l=blind('gutshot'),hero='4c3c',board=nodes[l.replyStudy.id].board;
  const bets=range(l,'SB',hero);
  let limit=0;
  for(const {combo,reach} of bets){
    for(const {card,result} of riverOutcomes(board,hero,combo)){
      if(card[0]!=='5')continue;
      // An outdrawn caller can gain at most the existing pot by a fold,
      // a tied caller half of it, a winner only the remaining stack.
      limit+=reach*[32,16,14.5][result+1]/44;
    }
  }
  limit/=mass(bets);
  const gain=suitDecision(l.replyStudy.id,hero).ev[1]-(source(l,'BB').find(r=>r.combo===hero).equity*32-8);
  assert.deepEqual([round(limit),round(gain-limit)],[1.37,2.94]);
  for(const amount of [limit,gain-limit])assert.ok(body(l).includes(round(amount)+'bb'));
  replay(l,hero,'8c7d',[6,0,38]);
});

test('the whole 94s class conditional on one BB hand differs from the one-combo marginal',()=>{
  const l=blind('nine-four');
  for(const [id,pct] of [['c30-SB-7d6c5c-X-X-9c-vs-R2',2.13],[l.replyStudy.id,.29]]){
    const bets=legalReplies('Jd7h',jointDeal(id).find(s=>s.pos==='SB').rows);
    assert.equal(round(100*mass(bets.filter(r=>r.key==='94s'))/mass(bets)),pct);
    assert.ok(body(l).includes(pct+'%'));
  }
  replay(l,'9d4d','Th8d',[0,0,44]);
  replay(l,'9d5d','Th8d',[4,0,40]);
});

test('K2 and 86 reverse the ordering against a pair of nines and sixes versus missed 54',()=>{
  const l=blind('overbet');
  replay(l,'Kc2c','9s6h',[5,0,39]);
  replay(l,'8c6c','9s6h',[0,0,44]);
  replay(l,'Kc2c','5c4h',[34,0,10]);
  replay(l,'8c6c','5c4h',[40,0,4]);
});

test('the inside straight-flush draw wins only once vs a nut flush but has two splits vs T8',()=>{
  const l=blind('flush');
  replay(l,'Ac4c','Td7c',[43,0,1]);
  replay(l,'Ts8s','Td7c',[33,2,9]);
  replay(l,'Ts8s','Kd7c',[35,0,9]);
});

test('retaining half of A7 jams crosses the price for one pair of aces but not the other',()=>{
  const l=blind('jam'),board=nodes[l.replyStudy.id].board;
  const adjusted=['AsAh','AhAd'].map(hero=>{
    const bets=range(l,'SB',hero).map(r=>({...r,reach:r.reach*(r.key.startsWith('A7') ? .5 : 1)}));
    const rates=showdownRates(board,hero,bets.map(r=>r.combo));
    return round(61*bets.reduce((s,r,i)=>s+r.reach*rates[i],0)/mass(bets)-20.5);
  });
  assert.deepEqual(adjusted,[-.23,.10]);
  for(const ev of adjusted)assert.ok(body(l).includes(Math.abs(ev).toFixed(2)+'bb'));
  replay(l,'AsAh','Kd7c',[28,3,13]);
  replay(l,'AdAc','Kd7c',[36,3,5]);
});
