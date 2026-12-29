import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {lessons as flops} from './study/course/flop/index.js';
import {lessons as pko} from './study/course/pko/index.js';
import {lessons as turns} from './study/course/turn/index.js';
import {source} from './study/course/review-tools.js';
import {rangeData} from './study/course/range-data.js';
import {riverOutcomes,showdownHands,showdownRates} from './study/runout.js';
import {suitDecision,suitDecisions} from './study/suit-decisions.js';

function grid(lesson,id) {
  const section=lesson.sections.find(s=>s.range?.ids.includes(id));
  assert.ok(section,lesson.id+' missing '+id);
  const shown=rangeData(section.range).spots.find(s=>s.id===id);
  return {text:section.paragraphs.join(''),rate:(cards,code)=>{
    const freq=cards.length===4?suitDecision(id,cards).freq:shown.hands[cards];
    return freq[nodes[id].actions.findIndex(a=>a.code===code)];
  }};
}

const pct=rate=>(rate*100).toFixed(1)+'%';

for(const [article,id,passage] of [
  ['core-pko-final','course-pko-btn-bb-4',key=>pko.find(s=>s.id==='core-pko-final').sections.find(s=>s.range?.ids.includes(key)).range.label],
  ['rotation-bounty','k17128-BB-CO-jam',()=>source('rotation-bounty').sections[2].paragraphs.find(p=>p.includes('33'))],
  ['squeeze-flat-lojack','od-8026-UTG-LJ',()=>source('squeeze-flat-lojack').sections[0].paragraphs[0]],
]){
  test(article+' 重播開池後的行動，先開池才輪到後位棄牌',()=>{
    const {line,positions}=nodes[id],actions=line[0].split('-');
    const index=actions.findIndex(a=>a.startsWith('R'));
    const text=passage(id).replaceAll('小盲','SB').replaceAll('大盲','BB');
    const seats=text.match(/UTG\+1|UTG|LJ|HJ|CO|BTN|SB|BB/g);
    const opening=positions.slice(index,actions.length);
    assert.deepEqual(seats.slice(0,opening.length),opening);
    assert.ok(text.includes(actions[index].slice(1)+'bb'));
  });
}

test('J88J，77 補到 7 輸的是 888JJ，99 補到 9 才有更大的葫蘆',()=>{
  const id='c30-BTN-Jh8h8d-X-X-Jc-X';
  const {text,rate}=grid(turns.find(s=>s.id==='branch-turn-paired-jack'),id);
  const example=source('branch-turn-paired-pair').sections.flatMap(s=>s.paragraphs).join('');
  for(const [hand,river,result] of [['7s7d','7h',-1],['9s9c','9h',1]]){
    const out=riverOutcomes(nodes[id].board,hand,'8s5c').find(r=>r.card===river);
    assert.equal(out.result,result);
    for(const side of [out.hero,out.villain]){
      assert.equal(side.category,6);
      const ranks=side.best.replace(/[cdhs]/g,'');
      for(const body of [text,example])assert.ok(body.includes(ranks),ranks);
    }
  }
  assert.ok(text.includes(pct(1-rate('9s9c','X'))));
  assert.ok(text.includes(pct(1-rate('99','X'))));
});

test('AKK，88 整格棄牌率與沒有紅心的一組不同，後門紅心能反超 QJ',()=>{
  const id='three40-hj-btn-AhKhKd-X-vs-R1p6';
  const {text,rate}=grid(flops.find(s=>s.id==='priced-three-ahead'),id);
  const example=source('priced-three-deuces').sections.flatMap(s=>s.paragraphs).join('');
  for(const body of [text,example]){
    assert.ok(body.includes(pct(rate('88','F'))));
    assert.ok(body.includes('8♠️8☘️')&&body.includes(pct(rate('8s8c','F'))));
    assert.ok(body.includes('8❤️8☘️')&&body.includes(pct(rate('8h8c','C'))));
  }
  for(const HJ of ['8s8c','8h8c']){
    const cards=showdownHands(nodes[id].board+'Qh3h',{HJ,BTN:'QsJc'});
    assert.equal(cards.HJ.value>cards.BTN.value,HJ==='8h8c');
  }
});

test('K72 轉 9，不把 Q♠️Q☘️ 當作全部 QQ，BB 的 T9o 會跟也要數組數',()=>{
  const article=turns.find(s=>s.id==='core-turn-raise-seats');
  for(const pos of ['LJ','BTN']){
    const id='c30-'+pos+'-Ks7d2h-X-vs-R1p15-vs-R3p8-C-9c-X',reply=id+'-vs-R7p3';
    const {text,rate}=grid(article,id);
    for(const hand of ['QsQc','QQ'])assert.ok(text.includes(pct(rate(hand,'R7.3'))),pos+' '+hand);
    const bb=grid(article,reply);
    const mass=suitDecisions(reply,'T9o').reduce((s,r)=>s+r.reach,0);
    assert.ok(bb.text.includes(mass.toFixed(2)+' 組'));
    assert.ok(bb.text.includes(pct(bb.rate('T9o','C'))));
  }
});

test('QT4，對手下注的 5.75bb 與黑 KK 對 AQ 跟注這一筆的淨收益不同',()=>{
  const lesson=flops.find(s=>s.id==='middle-flat-five-raises');
  const id='srp35-hj-co-QhTd4h-vs-R5p75';
  const {parent,board,pot,actions}=nodes[id],bet=pot-nodes[parent].pot;
  const {text,rate}=grid(lesson,id);
  const bettor=grid(lesson,parent);
  assert.ok(text.includes(pct(bettor.rate('AsQs','R5.75'))));
  assert.equal(bettor.rate('QQ','R5.75')+bettor.rate('TT','R5.75'),0);
  assert.ok(text.includes(pct(bettor.rate('44','R5.75'))));
  for(const target of ['QJs','JTs']){
    assert.equal(rate(target,'C'),1);
    assert.ok(text.includes(target));
  }
  assert.equal(rate('KsKc','C'),1);
  const [eq]=showdownRates(board,'KsKc',['AsQs']);
  const hand=suitDecision(id,'KsKc');
  assert.ok(text.includes(pct(eq))&&text.includes(pct(hand.equity)));
  assert.ok(text.includes(((2*eq-1)*bet).toFixed(2)+'bb'));
  const cost=code=>hand.ev[actions.findIndex(a=>a.code===code)];
  assert.ok(text.includes((cost('C')-cost('R11.8')).toFixed(2)+'bb'));
});
