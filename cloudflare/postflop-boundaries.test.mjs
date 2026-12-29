import test from 'node:test';
import assert from 'node:assert/strict';
import {postflop} from './study/content/flop/postflop.js';
import {boardText} from './study/notation.js';
import {jointDeal} from './study/deal-mass.js';
import {handClass} from './study/hand-classes.js';
import {showdownRates} from './study/runout.js';
import raw from './study/suit-decisions.json' with {type:'json'};
import nodes from './study/data.js';
import thin from './study/thin-replies.json' with {type:'json'};

const article=id=>postflop.find(l=>l.id===id);
const round=(v,places)=>+v.toFixed(places);
const btn='c30-BTN-Ad6s2h',lj='c30-LJ-Ad6s2h',turn=btn+'6c';
const triple='c30-BB3-7d6c5c-B';

// Read the physical actions directly so the comparison does not rely on
// reply-equity or its decoding, categorisation and blocker logic.
function range(id){
  const {actions,rows}=raw[id];
  return JSON.parse(rows).map(([combo,reach,equity,...data])=>({
    combo,reach,equity:equity/1000,
    rate:code=>data[actions.indexOf(code)]/100000,
    ev:code=>data[actions.length+actions.indexOf(code)]/100000,
  }));
}

function conditional(id,hero,code){
  assert.equal(thin[id].rows.length,0,'these flop decisions have no omitted reaches');
  const compatible=range(id).filter(({combo})=>!combo.includes(hero.slice(0,2))&&!combo.includes(hero.slice(2)));
  const remaining=compatible.filter(x=>x.rate(code)>0);
  const rates=showdownRates(raw[id].board,hero,remaining.map(x=>x.combo));
  const rows=remaining.map((x,i)=>({
    key:handClass(x.combo),
    mass:x.reach*x.rate(code),q:rates[i],
  }));
  const mass=list=>list.reduce((sum,x)=>sum+x.mass,0);
  const equity=list=>list.reduce((sum,x)=>sum+x.mass*x.q,0)/mass(list);
  return {
    share:mass(rows)/compatible.reduce((sum,x)=>sum+x.reach,0),
    combos:key=>mass(rows.filter(x=>x.key===key)),
    equity:(except=[])=>equity(rows.filter(x=>!except.includes(x.key))),
  };
}

test('K♠️Q❤️ compares the same flop, physical blockers and 1.9bb call, counting the missing ATo as zero',()=>{
  const lesson=article('post-price'),hands='KsQh';
  const values=[btn,lj].map((start,i)=>{
    const id=start+'-XB',parent=start+'-X';
    assert.deepEqual([raw[id].actor,raw[id].board,raw[id].line[1]],['BB','Ad6s2h','X-R1.9']);
    const pre=nodes[nodes[start].parent];
    assert.equal(pre.actor,'BB');
    assert.equal(pre.hands.ATo.freq[pre.actions.findIndex(a=>a.code===(i?'C':'RAI'))],1);
    const opening=range(parent).find(x=>x.combo===hands);
    assert.equal(round(opening.ev('R1.9')-opening.ev('X'),3),[.085,.022][i]);
    return conditional(id,hands,'C');
  });
  const [b,l]=values;
  assert.deepEqual(values.map(v=>round(v.combos('KJo'),2)),[8.55,1.57]);
  assert.deepEqual(values.map(v=>round(v.combos('ATo'),2)),[0,6.01]);
  const [rates,composition]=lesson.sections.slice(3).map(s=>s.chart);
  assert.deepEqual(rates?.rows,[
    ['BTN 被跟',round(b.share*100,1)],['LJ 被跟',round(l.share*100,1)],
    ['BTN 權益',round(b.equity()*100,1)],['LJ 權益',round(l.equity()*100,1)],
  ]);
  assert.deepEqual(composition.rows,['KJo','ATo'].flatMap(key=>values.map((v,i)=>
    [(i?'對 LJ ':'對 BTN ')+key,round(v.combos(key),2)])));
  assert.equal(composition.unit,' 組');
  assert.deepEqual(lesson.replyStudy,{id:btn+'-XB',combo:hands});
});

test('after BB leads the paired turn, 23% raw equity does not pay for calling through a river decision',()=>{
  const lesson=article('post-pair'),id=turn+'-vs-R1p9';
  assert.deepEqual([raw[id].actor,...raw[id].line.slice(1)],['BTN','X-R1.9-C','R1.9']);
  const trips=Object.fromEntries(jointDeal(turn).map(({pos,rows})=>[
    pos,round(100*rows.filter(({key})=>key.includes('6')&&!/[A2]/.test(key)&&key!=='66').reduce((s,x)=>s+x.p,0),1),
  ]));
  assert.deepEqual(trips,{BB:23.8,BTN:3.9});
  const choices=range(id),hands=['QdJh','Kd9h','KdTh','KdJh'].map(c=>choices.find(x=>x.combo===c));
  assert.equal(hands[1].equity,.23);
  assert.ok(hands.every(x=>x.equity>1.9/13.3));
  assert.deepEqual(hands.map(x=>x.rate('C')),[0,0,.678,1]);
  assert.deepEqual(hands.map(x=>round(x.ev('C')-x.ev('F'),3)),[-.148,-.059,.005,.407]);
  const bb=range(turn).find(x=>x.combo==='KsQh');
  assert.equal(bb.rate('R1.9'),1);
  const kingTen=range(turn).find(x=>x.combo==='KsTs');
  assert.equal(kingTen.rate('R1.9'),.98);
  const [againstNine,againstJack]=showdownRates(raw[turn].board,kingTen.combo,['Kd9h','KdJh']);
  assert.ok(againstNine>.7&&againstJack<.25);
  assert.deepEqual(lesson.sections[3]?.chart.rows,hands.map(x=>[boardText(x.combo),round(x.ev('C')-x.ev('F'),3)]));
  assert.deepEqual([lesson.spectrum,lesson.replyStudy],[turn,{id,combo:bb.combo}]);
});

test('BB calling a BTN shove on 765 uses direct all-ins only, excluding smaller raises',()=>{
  assert.deepEqual(raw[triple].actions,['F','C','R13.4','RAI']);
  assert.deepEqual([raw[triple].actor,raw[triple].line[1]],['BTN','R4.5']);
  const cards=['AsKh','AcKh','AcKc','As2h'];
  const afterBet=range('c30-BB3-7d6c5c');
  assert.ok(cards.every(c=>afterBet.find(x=>x.combo===c).rate('R4.5')>0));
  const [highPair,draw]=showdownRates('7d6c5c',cards[0],['8s8h','Ks8s']);
  assert.deepEqual([round(highPair,3),round(draw,3)],[.199,.588]);
  const [ak,...others]=cards.map(c=>conditional(triple,c,'RAI'));
  const pot=17.9+21.8*2,call=21.8-4.5;
  const gain=except=>pot*ak.equity(except)-call;
  assert.equal(round(gain([]),2),1.27);
  assert.ok(Math.abs(gain(['K8s','Q8s']))<.01);
  assert.equal(round(gain(['K8s','Q8s','A8o']),2),-1.42);
  assert.equal(round(ak.equity(['K8s','Q8s','A8o'])*100,2),25.82);
  const lesson=article('post-face-bet');
  assert.deepEqual(lesson.sections[3]?.chart.rows,[ak,...others].map((v,i)=>[boardText(cards[i]),round(v.equity()*100,1)]));
  assert.deepEqual([lesson.spectrum,lesson.sections.find(s=>s.followCombo)?.followCombo],[triple,'Ks8s']);
});

test('BB 3bet 之後在 765 下注 4.5bb，AK 面對 BTN 全下會跟，88 希望沒梅花的 AK 跟注',()=>{
  const id=triple+'-vs-RAI';
  assert.equal(nodes[id]?.actor,'BB');
  assert.deepEqual(raw[id].actions,['F','C']);
  const ak=range(id).filter(r=>handClass(r.combo).startsWith('AK'));
  assert.equal(ak.length,16);
  assert.ok(ak.every(r=>r.rate('C')>.99));
  const call=17.3,pot=61.5;
  const hand=ak.find(r=>r.combo==='AsKh');
  assert.equal(round(hand.ev('C')-hand.ev('F'),2),1.27);
  const value=showdownRates('7d6c5c','8s8h',['AsKh','AcKc']).map(eq=>round(eq*pot-21.8,2));
  assert.ok(value[0]>pot-call-21.8 && value[1]<pot-call-21.8);
});
