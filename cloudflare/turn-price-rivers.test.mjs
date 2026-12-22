import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {turnPriceReraised} from './study/content/turn/turn-price-reraised.js';
import {turnPriceDepth} from './study/content/turn/turn-price-depth.js';
import {positionTurnLessons} from './study/content/turn/position-turn-lessons.js';
import {depthTurnLessons} from './study/content/turn/depth-turn-lessons.js';
import {kingTurnLessons} from './study/content/turn/king-turn-lessons.js';
import {planReplay} from './study/replay-motion.js';
import {hijackTurnLessons} from './study/content/turn/hijack-turn-lessons.js';
import {limpTurnLessons} from './study/content/turn/limp-turn-lessons.js';
import {fourTurnLessons} from './study/content/turn/four-turn-lessons.js';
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
function replay(l,first,second,counts,id=l.replyStudy.id){
  assert.ok(l.nodeIds.includes(id),l.id);
  const spec=l.sections.find(s=>s.riverStudy)?.riverStudy;
  assert.ok(spec,l.id);
  const {board,hands,seats,games}=riverData(spec);
  assert.equal(board,nodes[id].board);
  for(const [i,seat] of seats.entries()){
    const live=jointDeal(id).find(p=>p.pos===seat).rows;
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
  const price=['KsTh','KsTc','KcTh'].map(h=>{
    const jams=replies(l,h,'RAI');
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

const depth=name=>turnPriceDepth.find(l=>l.id==='turn-price-depth-'+name);

function replies(l,hero,code){
  const {id}=l.replyStudy,i=nodes[id].actions.findIndex(a=>a.code===code);
  assert.notEqual(i,-1,id+' '+code);
  return answers(id,hero).map(r=>({combo:r.combo,reach:r.reach*r.freq[i]})).filter(r=>r.reach);
}

function equity(l,hero,rows){
  const rates=showdownRates(nodes[l.replyStudy.id].board,hero,rows.map(r=>r.combo));
  return round(100*rows.reduce((s,r,i)=>s+r.reach*rates[i],0)/mass(rows),1);
}

test('removing wheel draws from the non-all-in raise hurts A3 while top two does better',()=>{
  const l=depth('wheel');
  const kept=['Ah3d','Ac9d'].map(h=>equity(l,h,replies(l,h,'R14.9')
    .filter(({combo:c})=>!['43','53','54'].includes(c[0]+c[2]))));
  assert.deepEqual(kept,[36,98.5]);
  replay(l,'Ah3d','As5h',[3,34,7]);
  replay(l,'Ac9d','As5h',[44,0,0]);
  replay(l,'Ah3d','5h4h',[41,0,3]);
});

test('a river eight almost always wins for T6 against calls and much less often against jams',()=>{
  const l=depth('gutshot');
  const wins=['C','RAI'].map(code=>{
    let total=0,won=0;
    for(const {combo,reach} of replies(l,'Ts6s',code)){
      for(const {card,result} of riverOutcomes('Ks7d2h9c','Ts6s',combo)){
        if(card[0]!=='8')continue;
        total+=reach;
        if(result===1)won+=reach;
      }
    }
    return round(100*won/total,1);
  });
  assert.deepEqual(wins,[99.8,79.1]);
  for(const value of wins)assert.ok(body(l).includes(value+'%'));
  replay(l,'Ts6s','JhTd',[3,0,41]);
  replay(l,'JsTs','8d7s',[13,0,31]);
});

test('without the four small one-spade ace bluffs, only KT with a spade clears the jam price',()=>{
  const l=depth('king');
  const kept=['KdTs','KdTh'].map(h=>equity(l,h,replies(l,h,'RAI').filter(r=>!/^A[hdc][3458]s$/.test(r.combo))));
  assert.deepEqual(kept,[33.6,17.9]);
  for(const value of kept)assert.ok(body(l).includes(value+'%'));
  replay(l,'KdTs','7h7d',[8,0,36]);
  replay(l,'KdTh','Ac3s',[33,0,11]);
});

test('conditioning on BB’s J9 on all three stacks separates the A8 class from diamonds',()=>{
  const l=depth('ace');
  const cuts=l.nodeIds.filter(id=>nodes[id].actor==='BB').sort((a,b)=>nodes[a].depth-nodes[b].depth);
  const shares=cuts.map(id=>{
    const bets=legalReplies('Jc9d',jointDeal(id).find(s=>s.pos==='BTN').rows);
    const portion=chosen=>round(100*mass(chosen)/mass(bets));
    return [portion(bets.filter(r=>r.combo==='Ad8d')),portion(bets.filter(r=>r.key.startsWith('A8')))];
  });
  assert.deepEqual(shares,[[.7,2.56],[.14,2.07],[.15,2.22]]);
  replay(l,'As8d','6d5s',[37,0,7]);
  replay(l,'Ad8d','6d5s',[28,0,16]);
});

test('both AA hands face identical check-jam combinations despite seeing different call ranges',()=>{
  const l=depth('aces'),jams=replies(l,'AsAh','RAI');
  assert.equal(jams.length,53);
  assert.ok(jams.every(r=>!r.combo.includes('A')));
  assert.deepEqual(jams,replies(l,'AhAc','RAI'));
  assert.notDeepEqual(replies(l,'AsAh','C'),replies(l,'AhAc','C'));
  replay(l,'AsAh','4c3h',[0,3,41]);
  replay(l,'AhAc','4c3h',[8,3,33]);
  replay(l,'AhAc','7c6d',[15,3,26]);
});

test('two A8s see the same subset of 17.3bb raises after excluding both aces, but have different redraws',()=>{
  const l=depth('straight');
  const kept=['Ad8d','Ac8d'].map(h=>replies(l,h,'R17.3').filter(r=>!r.combo.includes('Ac')&&!r.combo.includes('Ad')));
  assert.deepEqual(kept[0],kept[1]);
  assert.deepEqual(['Ad8d','Ac8d'].map(h=>equity(l,h,kept[0])),[40.8,54.6]);
  replay(l,'Ac8d','8c6d',[7,36,1]);
  replay(l,'Ac8d','7c2c',[6,0,38]);
});

const reraised=name=>turnPriceReraised.find(l=>l.id==='turn-price-reraised-'+name);

test('QQ can still call the c-bettor’s check-shove even if he stops turning JJ into a shove',()=>{
  const l=reraised('queens'),h='QsQc';
  const rest=replies(l,h,'RAI').filter(r=>r.combo[0]+r.combo[2]!=='JJ');
  assert.equal(equity(l,h,rest),54.6);
  assert.ok(body(l).includes('54.6%'));
  replay(l,h,'JdJc',[42,0,2]);
  replay(l,h,'AsAc',[0,0,44]);
});

test('AK and AQ without clubs make up nearly half of BB folds against diamond KJ',()=>{
  const l=reraised('diamonds'),folds=replies(l,'KdJd','F');
  const high=folds.filter(r=>/^A[hsd][KQ][hsd]$/.test(r.combo));
  assert.equal(round(100*mass(high)/mass(folds),1),44.4);
  assert.ok(body(l).includes('44.4%'));
  replay(l,'KdJd','AsKs',[3,4,37]);
  replay(l,'KcJc','AsKs',[44,0,0]);
});

test('small check-raises include sets, weaker pairs and active draws with different river risks',()=>{
  const l=reraised('small-raise');
  const small=replies(l,'JsJh','R13.45');
  const sets=small.filter(r=>['AA','66','22','99'].includes(r.combo[0]+r.combo[2]));
  assert.equal(round(100*mass(sets)/mass(small),1),42.1);
  replay(l,'JsJh','4d4c',[42,0,2]);
  replay(l,'JsJh','8h7h',[36,0,8]);
  replay(l,'JsJh','6h6d',[2,0,42]);
  replay(l,'AhKh','6h6d',[0,0,44]);
});

test('a single KQ combo moved to pure check-jam crosses the no-club QQ threshold',()=>{
  const l=reraised('club'),h='QsQd';
  const jams=replies(l,h,'RAI');
  const target=jams.find(r=>r.combo==='KhQc');
  const full=suitDecision(l.replyStudy.id,target.combo).reach;
  const raise=full-target.reach;
  const rates=showdownRates('7d6c5c9c',h,jams.map(r=>r.combo));
  const cost=mass(jams)*14.2,points=jams.reduce((s,r,i)=>s+r.reach*62.5*rates[i],0);
  const one=62.5*rates[jams.indexOf(target)]-14.2;
  assert.equal(round((cost-points)/one),.15);
  assert.equal(round((points-cost+one*raise)/(mass(jams)+raise)),.22);
  assert.ok(body(l).includes('0.22bb'));
  replay(l,'QsQc','6h6d',[10,3,31]);
  replay(l,'QsQd','6h6d',[2,4,38]);
});

test('after removing sets and eights, AA against HJ is very close to its equity against BB without kings',()=>{
  const l=reraised('shoves'),h='AsAd';
  const bets=range(l,'BB',h).filter(r=>r.key!=='KK');
  const id='hj3-7d6c5c-X-vs-R3p8-C-9c-vs-RAI';
  const jams=legalReplies(h,jointDeal(id).find(p=>p.pos==='HJ').rows);
  const rest=jams.filter(r=>!r.key.includes('8')&&!['55','66','77','99'].includes(r.key));
  assert.deepEqual([equity(l,h,bets),equity(l,h,rest)],[71.9,73.5]);
  replay(l,h,'KhKd',[38,4,2]);
  replay(l,h,'KhKc',[30,3,11]);
});

test('AA with the ace of clubs never shoves in the T9 example. The interactive comparison uses real KK instead',()=>{
  const l=reraised('kickers'),id=l.replyStudy.id;
  const bb=source(l,'BB');
  assert.ok(bb.some(r=>r.combo==='AsAd'));
  assert.ok(!bb.some(r=>r.combo.includes('Ac')&&r.combo[0]+r.combo[2]==='AA'));
  assert.match(l.sections[2].chart.label,/假設.*A❤️A☘️/);
  const rates=['Ts9s','Qs9s','ThTd'].map(h=>splitEquity(id,h,c=>c[0]==='8'));
  assert.deepEqual(rates,[[25.6,92.1],[25.9,45.6],[20,92.2]]);
  replay(l,'Ts9s','KhKc',[7,0,37]);
  replay(l,'Qs9s','KhKc',[4,3,37]);
  replay(l,'ThTd','KhKc',[4,0,40]);
});

const four=name=>fourTurnLessons.find(l=>l.id==='four-turn-'+name);
const lastPlot=l=>l.sections.at(-1).chart.rows.map(r=>r[1]);

test('on A629 the same delayed tenth-pot bet draws fewer calls and raises when LJ removes two aces',()=>{
  const l=four('aces'),id=l.spectrum+'-vs-R4p6';
  replay(l,'AsAh','9s9h',[43,0,1],id);
  replay(l,'KsKh','9s9h',[2,0,42],id);
  assert.deepEqual(lastPlot(l),[8.13,9.67,13.41,15.85]);
  assert.deepEqual(suitDecision(id,'TsTh').freq.slice(0,2),[.995,0]);
  assert.ok(!body(l).includes('要看他怎麼回應這筆延後的下注'));
});

test('a club eight changes the split after the LJ call, conditioning on the call and both known hands',()=>{
  const l=four('king-high'),id=l.spectrum+'-vs-R11p5';
  replay(l,'KdTd','KhQs',[7,0,37],id);
  replay(l,'KdQd','KhQs',[0,44,0],id);
  const prices=['8s','8c'].flatMap(river=>['KdTd','KdQd'].map(hero=>{
    let points=0,total=0;
    for(const {combo,reach,freq} of answers(id,hero)){
      if(combo.includes(river)||!freq[1])continue;
      const {result}=riverOutcomes(nodes[id].board,hero,combo).find(r=>r.card===river);
      total+=reach*freq[1];
      points+=reach*freq[1]*(1+result)/2;
    }
    return round(points/total*100);
  }));
  assert.deepEqual(prices,[88.29,41.42,54.04,25.88]);
  assert.deepEqual(lastPlot(l),prices);
  assert.ok(!body(l).includes('需要另一個回應的解'));
});

test('CO shoves bare Kc more often than the nut flush, and QhQc has the price to continue',()=>{
  const l=four('queens'),id=l.spectrum+'-vs-R16p7';
  replay(l,'QhQc','AsKc',[28,3,13],id);
  assert.deepEqual(lastPlot(l),[0,73.9,13.7]);
  const hero='QhQc',rows=answers(id,hero),eq=showdownRates(nodes[id].board,hero,rows.map(r=>r.combo));
  const weights=rows.map(r=>r.reach*r.freq[2]);
  const share=weights.reduce((s,w,i)=>s+w*eq[i],0)/weights.reduce((a,b)=>a+b);
  assert.deepEqual([round(100*share),round(share*162.5-31.2)],[40.61,34.79]);
  assert.ok(body(l).includes('34.79bb'));
});

const limp=name=>limpTurnLessons.find(l=>l.id==='limp-turn-'+name);

test('after a limp overbet, AJ leaves more single nines and sixes to pay than 96, and fewer lone aces',()=>{
  const l=limp('gutter'),id=l.spectrum+'-vs-R7p5';
  replay(l,'5c4h','Ks8h',[10,0,34],l.spectrum);
  replay(l,'KcQh','Kh6c',[3,0,41],l.spectrum);
  assert.ok(l.nodeIds.includes(id));
  assert.equal(suitDecision(id,'Ks8h').freq[0],1);
  assert.equal(suitDecision(id,'Kh6c').freq[1],1);
  assert.deepEqual(lastPlot(l),[51.73,9.86,41.22,16.93]);
});

test('QQ only denies three king outs to the K high hands the half-pot barrel actually folds',()=>{
  const l=limp('kings'),id=l.spectrum+'-vs-R6';
  replay(l,'QsQh','KdJc',[41,0,3],l.spectrum);
  replay(l,'KsKh','KdJc',[44,0,0],l.spectrum);
  assert.ok(l.nodeIds.includes(id));
  assert.deepEqual(lastPlot(l),[71.35,27.9,.75]);
  const rows=answers(id,'QsQh');
  const folded=rows.filter(r=>/^K.[QJT87543]/.test(r.combo)).reduce((s,r)=>s+r.reach*r.freq[0],0);
  assert.equal(round(12*folded/mass(rows)*3/44),.18);
  assert.ok(body(l).includes('0.18bb'));
});

test('jamming Kc8h is hypothetical, and the larger redraw gains more against the same straight than against all calls',()=>{
  const l=limp('eight'),id=l.spectrum+'-vs-RAI';
  replay(l,'Kc8h','8c4h',[7,36,1],l.spectrum);
  replay(l,'Kd8h','8c4h',[0,35,9],l.spectrum);
  assert.ok(l.nodeIds.includes(id));
  assert.equal(suitDecision(l.spectrum,'Kc8h').freq.at(-1),0);
  assert.deepEqual(lastPlot(l),[57.49,44.48,70.35,58.65]);
  assert.ok(body(l).includes('假設'));
  for(const c of ['Kd8h','Kc8h']){
    const rows=answers(id,c),rates=showdownRates(nodes[id].board,c,rows.map(r=>r.combo));
    const gain=rows.reduce((s,r,i)=>s+r.reach*(r.freq[0]*20+r.freq[1]*(rates[i]*61-20.5)),0)/mass(rows);
    assert.equal(round(gain,3),round(suitDecision(l.spectrum,c).ev.at(-1),3));
  }
});

const hijack=name=>hijackTurnLessons.find(l=>l.id==='hijack-turn-'+name);
test('QT gets more immediate folds than 87, but keeps only one percent after a half-pot call',()=>{
  const l=hijack('queen-high'),id=l.spectrum+'-vs-R7p55';
  assert.ok(l.nodeIds.includes(id));
  replay(l,'QdTd','KsKd',[0,0,44],l.spectrum);
  replay(l,'8h7h','AsAh',[8,0,36],l.spectrum);
  assert.deepEqual(lastPlot(l),[28.86,1.09,27.95,18.25]);
  const bet=suitDecision(l.spectrum,'QdTd');
  assert.ok(bet.reach*bet.freq[3]<.005);
  assert.ok(body(l).includes('0.4%'));
});

test('checking the price against both AJo suits explains the gain while accounting for the exact QQ response',()=>{
  const l=hijack('jam'),id=l.spectrum+'-vs-RAI';
  replay(l,'AhJc','QhQc',[2,3,39],id);
  replay(l,'AcJh','QhQc',[11,3,30],id);
  assert.deepEqual(lastPlot(l),[39.67,17.03,43.32,26.89]);
  assert.deepEqual(['QhQd','QsQh','QhQc'].map(c=>suitDecision(id,c).freq[1]),[.367,.917,1]);
  for(const [f,e,ev] of [[.3967,.1703,3.42],[.4332,.2689,8.08]]){
    assert.equal(round(f*22.7+(1-f)*(62.5*e-19.9)),ev);
  }
});

test('a set or T-high straight can raise where a nut flush does not, and 7c makes Qc8c a straight flush',()=>{
  const l=hijack('flush'),id=l.spectrum+'-vs-R5p7';
  replay(l,'Kc7c','6h6d',[35,0,9],l.spectrum);
  replay(l,'Qc8c','Ac2c',[1,0,43],l.spectrum);
  assert.ok(l.nodeIds.includes(id));
  assert.deepEqual(lastPlot(l),[83,100,0,0]);
  const river=riverOutcomes(nodes[id].board,'Qc8c','6h6d').find(r=>r.card==='7c');
  assert.equal(river.result,1);
  assert.equal(river.villain.category,6);
  assert.equal(river.hero.category,8);
  assert.ok(body(l).includes('7☘️'));
});

const king=name=>kingTurnLessons.find(l=>l.id==='king-turn-'+name);
test('after checks a queen-high gutshot calls the overbet much more often than a pocket pair',()=>{
  const l=king('eight'),id=l.spectrum+'-vs-R7p1';
  replay(l,'Th8c','Qd8d',[11,0,33],id);
  replay(l,'Th8c','QhJs',[10,0,34],id);
  assert.deepEqual(lastPlot(l),[0,92.9,7.9,100]);
  assert.equal(riverOutcomes(nodes[id].board,'Th8c','QhJs').find(r=>r.card==='Td').result,-1);
});

test('K3 loses to K4 on the turn but chops 38 rivers, and receives less value than KQ from the calling top pairs',()=>{
  const l=king('value'),id=l.spectrum+'-vs-R10p6';
  replay(l,'Kc3c','Kd4h',[3,38,3],l.spectrum);
  replay(l,'KcQc','Kd4h',[41,0,3],l.spectrum);
  assert.equal(suitDecision(l.spectrum,'Kc3c').freq[5],0);
  assert.ok(l.nodeIds.includes(id));
  assert.deepEqual(lastPlot(l),[40.36,93.18,100]);
  assert.ok(body(l).includes('38 張'));
});

test('red TT and spade TT face the same price but a different legal jam range on K72 monotone',()=>{
  const l=king('spade'),id=l.spectrum+'-vs-R4p4';
  assert.ok(l.nodeIds.includes(id));
  replay(l,'ThTd','Kd4s',[1,0,43],l.spectrum);
  replay(l,'TsTh','QsJh',[29,0,15],l.spectrum);
  const {pot,seats}=planReplay(nodes[l.spectrum]).steps.at(-1);
  const left=seats.find(s=>s.name==='BTN').behind;
  assert.equal(round((left-4.4)/(pot+2*left)*100),36.34);
  assert.deepEqual(lastPlot(l),[21.19,23.3,36.02,36.34]);
  assert.ok(body(l).includes('61.5bb'));
});

const byDepth=name=>depthTurnLessons.find(l=>l.id==='turn-depth-'+name);
test('KQ has more showdown equity than the call price but fails both the raise and the re-shove tests',()=>{
  const l=byDepth('price'),id=l.spectrum+'-vs-R16p25';
  assert.ok(l.nodeIds.includes(id));
  replay(l,'KhQc','Kd9d',[3,0,41],l.spectrum);
  replay(l,'Qd6d','AsJs',[5,0,39],l.spectrum);
  assert.equal(suitDecision(l.spectrum,'KhQc').freq[2],0);
  assert.deepEqual(lastPlot(l),[45.3,48.29,2.84,15.85]);
});

test('with Kc6d BB folds out hands it usually beats, unlike KcQd at the same fifth-pot price',()=>{
  const l=byDepth('lead'),id=l.spectrum+'-vs-R1p9';
  assert.ok(l.nodeIds.includes(id));
  replay(l,'Kc6d','AcJd',[28,3,13],l.spectrum);
  replay(l,'KcQd','AcJd',[5,3,36],l.spectrum);
  assert.equal(suitDecision(id,'AcJd').freq[0],0);
  assert.deepEqual(lastPlot(l),[15.17,44.84,16.18,86.46]);
});

test('after checking the flop, QJ and JT diverge on both eights, with live draws and board chops counted',()=>{
  const l=byDepth('probe'),id=l.spectrum;
  replay(l,'JhTd','Ac8d',[2,0,42],id);
  replay(l,'QcJh','8c2c',[6,0,38],id);
  const odds=['8s','8c'].flatMap(river=>['QdJh','JhTd'].map(hero=>{
    const rows=legalReplies(hero,jointDeal(id).find(p=>p.pos==='BB').rows).filter(r=>!r.combo.includes(river));
    const total=rows.reduce((s,row)=>{
      const run=riverOutcomes(nodes[id].board,hero,row.combo).find(r=>r.card===river);
      return s+row.reach*(run.result+1)/2;
    },0);
    return round(100*total/mass(rows));
  }));
  assert.deepEqual(odds,[35.9,95.08,21.9,60.38]);
  assert.deepEqual(lastPlot(l),odds);
});
const atSeat=name=>positionTurnLessons.find(l=>l.id==='turn-position-'+name);
test('BB can face a similar fold percentage but the two check-raises have very different composition',()=>{
  const l=atSeat('six');
  replay(l,'6d5d','As5s',[2,0,42],l.spectrum);
  replay(l,'6d3d','As5s',[5,0,39],l.spectrum);
  const odds=['LJ','BTN'].flatMap(pos=>{
    const id=l.spectrum.replace('LJ',pos)+'-vs-R16p25';
    assert.ok(l.nodeIds.includes(id));
    const rows=legalReplies('Kd9d',jointDeal(id).find(p=>p.pos==='BB').rows);
    return [/^(96|66)/,/^(A7|A8)/].map(re=>round(100*mass(rows.filter(r=>re.test(r.key)))/mass(rows)));
  });
  assert.deepEqual(odds,[54.92,0,0,43.36]);
  assert.deepEqual(lastPlot(l),odds);
});

test('BTN T8 changes showdown value across two raise sizes, without assuming it folded',()=>{
  const l=atSeat('club');
  replay(l,'Qc4d','Tc8c',[6,0,38],l.spectrum);
  replay(l,'Qd4c','Tc8s',[0,0,44],l.spectrum);
  assert.deepEqual(lastPlot(l),[72.64,60.2,63.06,49.34]);
  assert.ok(body(l).includes('26.2%'));
});
