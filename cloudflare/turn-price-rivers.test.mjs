import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {turnPriceSeats} from './study/content/turn/turn-price-seats.js';
import {answers} from './study/content/turn/turn-responses.js';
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

const seatLesson=name=>turnPriceSeats.find(l=>l.id==='turn-price-seats-'+name);

test('three missed diamond draws account for the apparent equity advantage of keeping Jd available',()=>{
  const l=seatLesson('diamond'),hero='Jh7h';
  const rest=range(l,'LJ',hero).filter(r=>!['KdJd','QdJd','JdTd'].includes(r.combo));
  const rates=showdownRates('7d6c5c9c',hero,rest.map(r=>r.combo));
  const eq=round(100*rest.reduce((s,r,i)=>s+r.reach*rates[i],0)/mass(rest));
  assert.equal(eq,37.02);
  assert.ok(body(l).includes(eq+'%'));
  replay(l,hero,'Jd8d',[0,3,41]);
  replay(l,'Jc7h','Jd8d',[9,2,33]);
});

// A card held by the bettor does not also appear among the river outs.
// Count points and available cards inside each conditional group separately.
function splitEquity(id,hero,keep){
  const seat=jointDeal(id).find(s=>s.pos===nodes[nodes[id].parent].actor);
  const count=[0,0],points=[0,0];
  for(const {combo,reach} of legalReplies(hero,seat.rows)){
    for(const {card,result} of riverOutcomes(nodes[id].board,hero,combo)){
      const i=Number(keep(card));
      count[i]+=reach;
      points[i]+=reach*(1+result)/2;
    }
  }
  return points.map((p,i)=>round(100*p/count[i],1));
}

test('on all non-eights T7 and J9 are neck and neck against a barrel, but not after a checked flop',()=>{
  const l=seatLesson('seven'),late='hj-7d6c5c-X-X-9c-X-vs-R2p2';
  const figures=[l.replyStudy.id,late].flatMap(id=>['Jh9h','Ts7s'].map(h=>splitEquity(id,h,c=>c[0]==='8')));
  assert.deepEqual(figures,[[37.3,28.8],[37.1,69.8],[51.9,31.4],[44.7,75.8]]);
  for(const value of figures.flat())assert.ok(body(l).includes(value+'%'));
  replay(l,'Ts7s','JsJd',[9,0,35]);
  replay(l,'Ts7s','JdJc',[6,0,38]);
});

test('the counterfactual tiny KT bets use the actual check-jams, not a check-raise average or a lead',()=>{
  const l=seatLesson('low-card'),id=l.replyStudy.id;
  const i=nodes[id].actions.findIndex(a=>a.code==='RAI');
  const price=['KsTh','KsTc','KcTh'].map(h=>{
    const jams=answers(id,h).map(r=>({...r,reach:r.reach*r.freq[i]})).filter(r=>r.reach);
    const eq=showdownRates(nodes[id].board,h,jams.map(r=>r.combo));
    return round(62.5*jams.reduce((s,r,j)=>s+r.reach*eq[j],0)/mass(jams)-14.2);
  });
  assert.deepEqual(price,[-8.47,-1.20,.19]);
  for(const v of price)assert.ok(body(l).includes(Math.abs(v).toFixed(2)+'bb'));
  replay(l,'KsTc','KhQc',[6,0,38]);
  replay(l,'KcTh','KhQc',[13,0,31]);
  replay(l,'KsTc','6h6d',[11,0,33]);
});

test('switching from K8 to Q8 flips six shared kickers into losses against K7',()=>{
  const l=seatLesson('king-high');
  replay(l,'Kd8d','Kh7h',[35,6,3]);
  replay(l,'Qd8d','Kh7h',[6,0,38]);
});

test('non-club river equities converge even though the two KJ blockers see different betting ranges',()=>{
  const l=seatLesson('club-rank');
  const figures=['KcJd','KdJc'].map(h=>splitEquity(l.replyStudy.id,h,c=>c[1]==='c'));
  assert.deepEqual(figures,[[8.6,68],[8.6,58.5]]);
  replay(l,'KcJd','QsQc',[11,3,30]);
  replay(l,'KdJc','QsQc',[2,3,39]);
});

test('the suited part of AK is not all overcards on a three-club turn',()=>{
  const l=seatLesson('jacks');
  replay(l,'JsJh','AdKd',[34,4,6]);
  replay(l,'JsJh','AcKc',[0,0,44]);
  replay(l,'JhJc','KhKd',[11,3,30]);
});
