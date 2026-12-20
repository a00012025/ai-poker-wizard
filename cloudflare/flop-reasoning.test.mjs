import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {boardText,pct} from './study/notation.js';
import {handCombos,pct as actionPct} from './study/frequency.js';
import {replyEquity} from './study/reply-equity.js';
import {showdownRates} from './study/runout.js';
import {suitDecision} from './study/suit-decisions.js';
import {flopCourse} from './study/content/core/core-flop.js';
import {postflop} from './study/content/flop/postflop.js';
import {suits} from './study/content/flop/suits.js';
import {equityCourse} from './study/content/flop/equity-course.js';
import {familyLessons} from './study/content/flop/family-lessons.js';
import {textureCourse} from './study/content/flop/texture-course.js';
import {contrasts} from './study/content/flop/contrasts.js';

const lessons = new Map([flopCourse,postflop,suits,equityCourse,textureCourse,contrasts,familyLessons].flat().map(l=>[l.id,l]));

// Keep the exact hand and its numbers together. Sentences, order and headings may change.
function illustration(id,...facts) {
  const paragraphs=lessons.get(id).sections.flatMap(s=>s.paragraphs);
  const found=paragraphs.some(p=>{
    const numbers=p.match(/-?\d+(?:\.\d+)?(?:%|bb| 組)/g)??[];
    return facts.every(v=>/^\d/.test(v)&&/(?:%|bb| 組)$/.test(v)?numbers.includes(v):p.includes(v));
  });
  assert.ok(found,[id,...facts].join(' '));
}

for(const [lesson,node,bet,hands,branch] of [
  ['core-ip-blinds','c30-BTN-7d6c5c-XB',1.9,['8s8h','AhKh'],'call'],
  ['core-three-oop','c30-BB3-7d6c5c-B',4.5,['QhQd'],'both'],
  ['suit-queens','c30-BTN-Ks7s2s-XB',1.9,['QsQc','QdQc'],'call'],
  ['suit-nuts','c30-BTN-Ks7s2s-XB',1.9,['AsQs','AsQd'],'call']
]){
  test(lesson+' compares the bettor against the correct response after card removal',()=>{
    const child=nodes[node], parent=nodes[child.parent];
    assert.equal(+(child.pot-parent.pot).toFixed(2),bet);
    const index=parent.actions.findIndex(a=>a.code==='R'+bet);
    const values=hands.flatMap(combo=>{
      assert.ok(suitDecision(child.parent,combo).freq[index]>0);
      const result=replyEquity(node,combo);
      assert.equal(result.hero,parent.actor);
      assert.equal(result.actor,child.actor);
      assert.equal(result.runouts,990);
      assert.ok(result.call.mass>0 && result.raise.mass>0);
      return [boardText(combo),pct(result.call.equity),...(branch==='both'?[pct(result.raise.equity)]:[])];
    });
    illustration(lesson,bet+'bb',...values);
  });
}

test('the same two queens face two distinct one-third pot bets at 20bb and 50bb',()=>{
  const values=[20,50].flatMap(depth=>{
    const id='c'+depth+'-BTN-7d6c5c-XB';
    const size=+(nodes[id].pot-nodes[nodes[id].parent].pot).toFixed(2);
    const r=replyEquity(id,'QhQd');
    assert.ok(Math.abs(r.fold.share+r.call.share+r.raise.share-1)<1e-6);
    return [size+'bb',pct(r.fold.share)];
  });
  illustration('post-stacks',boardText('QhQd'),...values);
});

test('tens change with the flat and 3bet ranges, conditional on HJ checking',()=>{
  const checks=['hj-Ad6s2h-X','hj3-Ad6s2h-X'].map(id=>{
    assert.equal(nodes[id].actor,'BTN');
    assert.equal(nodes[id].line[1],'X');
    return actionPct(id,a=>a.code==='X','TT');
  });
  assert.ok(checks[0]>95 && checks[1]<1);
  illustration('equity-cold','TT',...checks.map(f=>f+'%'));
});

test('the J88 example counts trips checking through, not all trips before BB acts',()=>{
  const id='c30-BTN-Jh8h8d';
  assert.equal(nodes[id].actor,'BB');
  const left=handCombos(id,'87o','X');
  assert.ok(left>5 && left<nodes[id].hands['87o'].reach);
  illustration('family-pairLow','87o',left+' 組');
});

test('the straight flush was possible on the board but never used the flop size in this line',()=>{
  const flop='c30-SB-7d6c5c-X',turn='c30-SB-7d6c5c9c-X';
  const card='8c7c', rate=suitDecision(flop,card).freq;
  const frequency=size=>rate[nodes[flop].actions.findIndex(a=>a.code==='R'+size)];
  assert.equal(frequency(2),0);
  assert.equal(frequency(1)+frequency(4),1);
  assert.ok(!suitDecision(turn,card));
  for(const combo of ['8h7h','8s7s'])assert.equal(suitDecision(turn,combo).reach.toFixed(4),'0.3000');
  illustration('post-turn-blinds',boardText(card),'2bb',pct(frequency(4)));
  const previous='c30-SB-7d6c5c9c',aces=suitDecision(previous,'AdAc');
  assert.ok(aces.reach>.5 && aces.freq[nodes[previous].actions.findIndex(a=>a.code==='X')]>.9);
  illustration('post-turn-blinds',boardText('AdAc'),boardText('7h6h'),boardText('6s5s'));
});

test('the strong draw and two-pair examples on monotone K72 can actually face the c-bet',()=>{
  const id='c30-BTN-Ks7s2s-XB';
  for (const [lesson,combo] of [['suit-queens','As8h'],['suit-nuts','Kd2h']]){
    const d=suitDecision(id,combo);
    assert.ok(d.reach>.8 && d.freq[nodes[id].actions.findIndex(a=>a.code==='C')]>.99);
    const l=lessons.get(lesson);
    assert.ok([l.feedback,...l.sections.flatMap(s=>s.paragraphs)].some(p=>p.includes(boardText(combo))),combo);
  }
});

test('the A6o class average obscures the turn shove when the nut club is removed',()=>{
  const id='xr-2h-X';
  const j=nodes[id].actions.findIndex(a=>a.jam);
  const values=['Ac6d','As6h'].flatMap(c=>[boardText(c),pct(suitDecision(id,c).freq[j])]);
  const average=nodes[id].hands.A6o.freq[j];
  assert.ok(average>.6 && average<.7);
  illustration('equity-middle',...values);
});

test('20bb 87s has no club combo facing a c-bet because that combo always leads',()=>{
  const id='c20-BTN-7d6c5c';
  const lead=nodes[id].actions.findIndex(a=>a.code==='R1.8');
  assert.equal(suitDecision(id,'8c7c').freq[lead],1);
  assert.ok(!suitDecision(id+'-XB','8c7c'));
  illustration('equity-depth',boardText('8c7c'),'1.8bb');
});

test('the lower bound from AKs is consistent with the exact flush and the value of checking',()=>{
  const id='f80-co-btn-7d6c5c-9c',n=nodes[id];
  const c=suitDecision(id,'AcKc');
  const x=n.actions.findIndex(a=>a.code==='X'),j=n.actions.findIndex(a=>a.jam);
  const max=n.hands.AKs.reach*(1-n.hands.AKs.freq[x])/c.reach;
  assert.ok(1-c.freq[x]<max && max<.12);
  illustration('equity-four',boardText('AcKc'),pct(c.freq[x]),(c.ev[x]-c.ev[j]).toFixed(2)+'bb');
});

test('count both sides of the JT9 nut advantage using the actual non-all-in 3bet',()=>{
  const amounts=['CO','HJ'].map(seat=>{
    const id='d50-LJ-'+seat+'-2';
    assert.equal(nodes[id].actor,seat);
    return +(handCombos(id,'KQs','R6.9')+handCombos(id,'KQo','R6.9')).toFixed(2);
  });
  illustration('lj-connected','KQ',...amounts.map(n=>n+' 組'));
});

test('on A73, UTG holding AQ removes another ace from the potential AJo calls',()=>{
  const hands=['UTG+1','BTN'].map(seat=>{
    const id='d30-UTG-'+seat+'-2';
    const n=nodes[id];
    // Two aces available, each with three offsuit jacks.
    return 2*3*n.hands.AJo.freq[n.actions.findIndex(a=>a.code==='C')];
  });
  illustration('utg-caller','AJo',...hands.map(x=>x.toFixed(2)+' 組'));
});

test('the 80bb button 4bet allows the BB to bring real low connectors to 765',()=>{
  const id='d80-BTN-BB-4',n=nodes[id];
  assert.equal(n.actor,'BB');
  assert.equal(n.line[0].split('-').at(-1),'R22');
  const hands=['98s','87s','76s'];
  const values=hands.flatMap((h,i)=>[h,handCombos(id,h,'C')*(4-i)/4+' 組']);
  illustration('rare-fourbet',...values);
});

// These are fixed heads-up showdowns, not averages over every board in a family.
for(const [family,left,right] of [
  ['trips','QhJc','As8h'],
  ['pairHigh','KhJc','KhJh'],
  ['pairLow','8s7d','KhQh'],
  ['mono','QsJd','QsJs'],
  ['run','6h5h','KcJc'],
  ['gap1','Js9h','Ah9h'],
  ['gap2','JdTc','Ad9s'],
  ['broad','QcJs','QhJh'],
  ['aceDry','Ah8h','7d6d'],
  ['aceWet','7h5h','7c5c'],
  ['king','Kd8h','KhJh'],
  ['jack','7h6h','7c6c'],
  ['small','4h3h','4c3c'],
]){
  test(family+' compares the opening combo to two live BB hands across all runouts',()=>{
    const lesson=lessons.get('family-'+family);
    const id=lesson.spectrum,hero=lesson.sections[0].followCombo;
    const rivals=[left,right];
    const check=nodes[id].actions.findIndex(a=>a.code==='X');
    for(const c of rivals)assert.ok(suitDecision(id,c).freq[check]>0,c);
    const rates=showdownRates(nodes[id].board,hero,rivals);
    const comparisons=rivals.flatMap((hand,i)=>[boardText(hand),pct(rates[i])]);
    illustration(lesson.id,...comparisons);
  });
}

for(const [lesson,id,combo,action] of [
  ['post-turn-blinds','c30-SB-7d6c5c9c-X','KdQh','R6'],
  ['suit-cost','c30-BTN-7d6c5c-X','AcKc','X'],
  ['equity-four','f80-co-btn-7d6c5c-9c','AhJc','RAI'],
  ['family-run','c30-BTN-7d6c5c-X','Ac4c','R3.15'],
  ['family-king','c30-BTN-Ks7d2h-X','JsTc','R1.15']
]){
  test(lesson+' distinguishes a non-pair from nearby made hands on the actual betting line',()=>{
    const node=nodes[id],hand=suitDecision(id,combo);
    const i=node.actions.findIndex(a=>a.code===action);
    assert.ok(hand.reach>.1 && hand.freq[i]>.5);
    illustration(lesson,boardText(combo),pct(hand.freq[i]));
  });
}
