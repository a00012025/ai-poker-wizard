import test from 'node:test';
import assert from 'node:assert/strict';
import {turnPriceReraised} from './study/content/turn/turn-price-reraised.js';
import nodes from './study/data.js';
import {jointDeal} from './study/deal-mass.js';
import {equityPath,lessonEquity} from './study/equity-lines.js';
import {replyEquity} from './study/reply-equity.js';
import {replySizes} from './study/reply-sizes.js';
import {answers} from './study/content/turn/turn-responses.js';
import {handClass} from './study/hand-classes.js';
import {showdownRates} from './study/runout.js';
import {suitDecision,suitDecisions} from './study/suit-decisions.js';
import thin from './study/thin-replies.json' with {type:'json'};

const aceBet='c30-BB3-Ad6s2h-B-C-9c-X-vs-R2p7',aceCheck='c30-BB3-Ad6s2h9c-X-vs-R2p7';
const lowBet='c30-BB3-7d6c5c-B-C-9c-X-vs-R2p7',lowCheck='c30-BB3-7d6c5c9c-X-vs-R2p7';
const small='hj3-Ad6s2h-X-vs-R1p5-C-9c-X-vs-R4p5';
const club='hj3-7d6c5c-X-vs-R3p8-C-9c-X-vs-R5p7';
const bbJam='c30-BB3-7d6c5c-B-C-9c-vs-RAI',hjJam='hj3-7d6c5c-X-vs-R3p8-C-9c-vs-RAI';
const lesson=slug=>turnPriceReraised.find(l=>l.id==='turn-price-reraised-'+slug);
const values=(slug,index)=>lesson(slug).sections[index].chart.rows.map(([,n])=>n);
const near=(actual,target,epsilon=.00001)=>assert.ok(Math.abs(actual-target)<epsilon,actual+' != '+target);

test('each lesson follows the actual bettor, price, street and physical cards in its equity link',()=>{
  const cases=[
    ['queens',aceBet,'QsQc','QQ','BTN','BB',26.9,2.7,'R4.5-C','X-R2.7'],
    ['diamonds',lowBet,'KdJd','KJs','BTN','BB',26.9,2.7,'R4.5-C','X-R2.7'],
    ['small-raise',small,'JsJh','JJ','BTN','HJ',18.1,4.5,'X-R1.5-C','X-R4.5'],
    ['club',club,'QsQc','QQ','BTN','HJ',22.7,5.7,'X-R3.8-C','X-R5.7'],
    ['shoves',bbJam,'KsKh','KK','BB','BTN',26.9,17.3,'R4.5-C','RAI'],
    ['kickers',bbJam,'AsAd','AA','BB','BTN',26.9,17.3,'R4.5-C','RAI'],
  ];
  assert.equal(turnPriceReraised.length,cases.length);
  for(const [slug,id,combo,hand,hero,actor,pot,bet,flop,turn] of cases){
    const l=lesson(slug),child=nodes[id],parent=child.parent;
    assert.deepEqual(child.line.slice(1,3),[flop,turn]);
    assert.deepEqual([child.mode,child.depth,child.actor,nodes[parent].actor],['ChipEV',30,actor,hero]);
    near(nodes[parent].pot,pot);
    near(child.pot,pot+bet);
    assert.deepEqual(l.replyStudy,{id,combo});
    assert.deepEqual([l.nodeIds[0],l.spectrum,l.focus],[parent,parent,hand]);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.equal(equityPath(...lessonEquity(l)),['equity',parent,hand,80,'curve',hero==='BTN'?0:1,combo,id].join('/'));
    const price=replySizes(parent,hero,combo,id).current;
    assert.ok(!price.reason&&price.rate>0);
    assert.equal(price.id,id);
    for(const {paragraphs,chart} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([label,v])=>label&&Number.isFinite(v)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

// Simulate every legal river using jointDeal's full opponent reach and
// the raw response frequencies. Don't reuse the priced chart's grouping.
function verifyResponse(id,combo){
  const node=nodes[id],range=jointDeal(id);
  const rows=range.find(p=>p.pos===node.actor).rows.filter(r=>
    !r.combo.includes(combo.slice(0,2))&&!r.combo.includes(combo.slice(2)));
  const byCards=new Map(suitDecisions(id).map(r=>[r.combo,r.freq]));
  for(const [c,,...freq] of thin[id].rows)byCards.set(c,freq);
  const q=showdownRates(node.board,combo,rows.map(r=>r.combo));
  const actual=replyEquity(id,combo);
  const expected=node.actions.map((a,j)=>{
    let mass=0,points=0;
    for(const [i,r] of rows.entries()){
      const w=r.reach*byCards.get(r.combo)[j];
      mass+=w;
      points+=w*q[i];
    }
    assert.equal(actual.actions[j].code,a.code);
    near(actual.actions[j].mass,mass);
    near(actual.actions[j].equity,points/mass);
    return mass;
  });
  const total=expected.reduce((a,b)=>a+b);
  for(const [i,a] of actual.actions.entries())near(a.share,expected[i]/total);
  near(actual.total.equity,range.find(p=>p.pos!==node.actor).rows.find(r=>r.combo===combo).equity,.00003);
  return actual;
}

test('both callers paid 4.5bb on the flop but queens meet different check-jam ranges, including tiny reaches',()=>{
  const gains=[];
  for(const id of [aceCheck,aceBet]){
    const {raise,keptShare}=verifyResponse(id,'QsQc');
    if(id===aceCheck)near(keptShare,.48466);
    gains.push(+(61.5*raise.equity-14.6).toFixed(2));
  }
  assert.deepEqual(gains,[-.8,28.75]);
  assert.deepEqual(values('queens',4),gains);
  assert.deepEqual(values('queens',3),[.5,38.9,30.5,10.2]);
  assert.deepEqual(values('queens',1),[97.5,100,98.9,99.5]);
});

test('missed backdoor diamonds buy more folds on one route but still cannot call the jam',()=>{
  const air=[];
  for(const id of [lowCheck,lowBet]){
    const result=verifyResponse(id,'KdJd');
    assert.ok(result.raise.equity*61.5<14.6);
    // On this board AK beats only unpaired high cards. In particular,
    // an 8 or a 43 is already a straight, and two clubs make a flush.
    const live=jointDeal(id)[0].rows.filter(r=>!r.combo.includes('As')&&!r.combo.includes('Ks'));
    const high=live.filter(({combo:c,key:k})=>c[0]!==c[2]&&!/[56789]/.test(c)&&
      !k.startsWith('43')&&!(c[1]==='c'&&c[3]==='c'));
    const mass=rows=>rows.reduce((sum,r)=>sum+r.reach,0);
    air.push(+(100*mass(high)/mass(live)).toFixed(1));
  }
  assert.deepEqual(air,[26.7,21]);
  assert.deepEqual(values('diamonds',0),[76,0,100]);
  assert.deepEqual(values('diamonds',1),[1.9,81.4,.2,90.5]);
  assert.deepEqual(values('diamonds',2),[16,37.5,30.6,33]);
  assert.deepEqual(values('diamonds',4),[-.061,1.454,-.024]);
});

test('a HJ raise to 13.45 leaves chips behind and must not be pooled with a 22.2bb jam',()=>{
  const r=verifyResponse(small,'JsJh');
  assert.deepEqual(r.actions.map(a=>a.code),['F','C','R13.45','RAI']);
  assert.deepEqual(values('small-raise',2),[33.47,41.32,24.97,.25]);
  assert.deepEqual(values('small-raise',3),[95.4,71.6,54,29.4]);
  assert.deepEqual(values('small-raise',4),[.05,.018,-1.269]);
  near(nodes[small].depth-6.3-1.5-Number(r.actions[2].code.slice(1)),8.75);
});

test('HJ check-raises three ranks of sets against JJ, pocket deuces never reach the turn',()=>{
  const total=replyEquity(small,'JsJh').actions.find(a=>a.code==='R13.45').mass;
  const i=nodes[small].actions.findIndex(a=>a.code==='R13.45');
  const rows=answers(small,'JsJh');
  const sets=['AA','99','66','22'].map(key=>rows.filter(r=>handClass(r.combo)===key)
    .reduce((t,r)=>t+r.reach*r.freq[i],0));
  assert.deepEqual(sets.map(m=>+m.toFixed(2)),[1.97,.56,1.8,0]);
  assert.equal(+(sets.reduce((a,b)=>a+b)/total*100).toFixed(1),42.1);
  assert.ok(!rows.some(r=>handClass(r.combo)==='22'));
  const section=lesson('small-raise').sections[3];
  const share=section.paragraphs.find(t=>t.includes('42.1%'));
  assert.match(share,/AA、99、66/);
  assert.doesNotMatch(share,/、22\b/);
});

test('a club changes both the live rivers against T8 and the price-adjusted decision against all HJ jams',()=>{
  const gains=[],semiBluffs=[];
  for(const [combo,outs] of [['QsQc',9],['QsQd',0]]){
    const r=verifyResponse(club,combo);
    const [straight]=showdownRates(nodes[club].board,combo,['Th8h']);
    near(straight*44,outs);
    const blocked=combo.slice(2);
    const jams=suitDecisions(club,'KQo').filter(r=>!r.combo.includes('Qs')&&!r.combo.includes(blocked));
    semiBluffs.push(+jams.reduce((s,r)=>s+r.reach*r.freq[2],0).toFixed(2));
    gains.push(+(62.5*r.raise.equity-14.2).toFixed(2));
  }
  assert.deepEqual(semiBluffs,[.65,1.07]);
  assert.deepEqual(gains,[6.41,-.32]);
  assert.deepEqual(values('club',0),[53.1,31.4,95.5,24.1]);
  assert.deepEqual(values('club',3),[9,0,10,1.5]);
  assert.deepEqual(values('club',4),gains);
});

test('BTN calls use the correct remaining stack and both turn shove EVs match the solver',()=>{
  const parts=[];
  for(const [id,combo,pot,bet] of [[bbJam,'KsKh',26.9,17.3],[hjJam,'KcQs',22.7,19.9]]){
    const r=verifyResponse(id,combo);
    const fold=r.fold.share*pot,call=r.call.share*((pot+2*bet)*r.call.equity-bet);
    parts.push(+fold.toFixed(2),+call.toFixed(2));
    const from=nodes[id].parent,index=nodes[from].actions.findIndex(a=>a.code==='RAI');
    near(fold+call,suitDecision(from,combo).ev[index],.001);
    const ranges=jointDeal(id);
    for(const hand of ['AsAd','KsKd']){
      const equity=ranges[0].rows.find(r=>r.combo===hand).equity;
      const {ev}=suitDecision(id,hand);
      near(equity*(pot+2*bet)-bet,ev[1]-ev[0],.001);
    }
  }
  assert.deepEqual(values('shoves',1),[57.7,0,2.1,38.4]);
  assert.deepEqual(values('shoves',2),[82.3,35.5,43.3,31.8]);
  assert.deepEqual(values('shoves',4),parts);
});

test('the ten kicker wins public straight rivers and still has more two-pair outs than the overpair',()=>{
  const parent=nodes[bbJam].parent;
  const r=verifyResponse(bbJam,'AsAd');
  const jam=nodes[parent].actions.findIndex(a=>a.code==='RAI');
  near(26.9*r.fold.share+(61.5*r.call.equity-17.3)*r.call.share,suitDecision(parent,'AsAd').ev[jam],.001);
  for(const [combo,outs] of [['Ts9s',9],['Qs9s',7],['ThTd',6]]){
    const [equity]=showdownRates(nodes[bbJam].board,combo,['AsAd']);
    near(44*equity,outs);
  }
  assert.deepEqual(values('kickers',0),[100,100,100,5.6]);
  assert.deepEqual(values('kickers',1),[9,7,6]);
  assert.deepEqual(values('kickers',2),[7,5.5,4]);
  assert.deepEqual(values('kickers',3),[38,39.1,17.2]);
  assert.deepEqual(values('kickers',4),[2.137,-.253,1.764,-1.009]);
});
