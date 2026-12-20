import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import showdown from './study/showdown.json' with {type:'json'};
import {classes,ranks,handClass} from './study/hand-classes.js';
import {lessonSequence,lessonExample} from './study/learning.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {approachText} from './study/approach-text.js';
import {figure} from './study/figures.js';
import {cutoffReturn} from './study/content/icm/cutoff-return.js';

const list={
  equal:[7979,9648,10237,11594,11564],
  near:[8011,9765,10246,11623,11617],
  far:[8026,9572,9524,11588,11601],
};
const stages=['chip','250','180','160','152'];
const lesson=id=>cutoffReturn.find(l=>l.id==='cutoff-return-'+id);
const series=(id,index)=>lesson(id).sections[index].chart.rows.map(([,v])=>v);
const round=(v,d=2)=>+v.toFixed(d);
const pct=v=>round(v*100);
const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s));
const weak=h=>h[0]==='A'&&'234567'.includes(h[1])&&h[2]==='o';
const unpairedWithoutAce=h=>h[0]!=='A'&&h[0]!==h[1];

// Independently deal the BB's two cards from 50 (or 52 when CO is not
// specified). BB first acts here, so the exported action mass per physical
// holding is already its raw weight. Use the stored showdown matrix only for
// the equity of a class matchup, never to estimate the action EV.
function deal(parent,code,hole='',keep=()=>true){
  const node=nodes[parent],i=node.actions.findIndex(a=>a.code===code);
  assert.equal(node.actor,'BB');
  assert.equal(Object.keys(node.hands).length,169);
  assert.ok(i>=0);
  const live=deck.filter(c=>!hole.includes(c));
  assert.equal(live.length,hole?50:52);
  const row=hole&&showdown.matrix[classes.indexOf(handClass(hole))];
  let selected=0,total=0,won=0;
  for(const [a,first] of live.entries())for(const other of live.slice(0,a)){
    const h=handClass(first+other);
    const units=Math.round(node.hands[h].freq[i]*10000);
    assert.equal(units/10000,node.hands[h].freq[i]);
    total+=units;
    if(!keep(h))continue;
    selected+=units;
    if(row)won+=units*row[classes.indexOf(h)];
  }
  return {mass:round(selected/10000),share:pct(selected/total),equity:row?pct(won/(10000*selected)):null};
}

test('the six CO replays start on the quoted BB price, compare like for like and expose both upstream ranges',()=>{
  const cases=[
    ['ten','equal','ATo',1,0,[7.5,7.5,8,8,10],false],
    ['king','equal','KQs',1,0,Array(5).fill(30),true],
    ['wheel','near','A4s',4,2,[7,7,6,7,6],false],
    ['jack','near','AJo',2,1,Array(5).fill(24),true],
    ['sevens','far','77',4,2,[5,5,4.5,5,4.5],false],
    ['volume','far','A7s',4,3,Array(5).fill(15),true],
  ];
  assert.deepEqual(cutoffReturn.map(l=>l.id),cases.map(([id])=>'cutoff-return-'+id));
  const all=new Set();
  for(const [id,track,hand,at,ref,prices,jam] of cases){
    const l=lesson(id),steps=lessonSequence(l),parts=l.approachStudy.split('/'),d=inspectApproach(approachState(parts));
    const target=prices[at],spot='CO-reply-2-'+target+(jam?'-jam':'');
    assert.deepEqual(parts,['approach',track,spot,stages[at],hand,'call',stages[ref]]);
    assert.deepEqual(d.price,{cost:target-2,refund:0,final:target*2+1.5,behind:[],closed:jam});
    assert.deepEqual(l.pressurePreset,{track,remaining:+stages[at],hero:4,villain:7});
    assert.equal(l.focus,hand);
    assert.equal(lessonExample(l,steps.map(k=>nodes[k]))(nodes[steps[0]]),hand);
    assert.equal(steps[0],d.current.id);
    assert.equal(steps.length,new Set(steps).size);
    const md=approachText(parts);
    assert.ok(md.includes('/study/spot/'+steps[0]+'/'+hand));
    assert.ok(md.includes('/study/spot/'+d.reference.id+'/'+hand));
    const matching=[];
    for(const [i,k] of list[track].entries()){
      const code=i===0&&jam&&track!=='near'?'RAI':'R'+prices[i];
      const answer='fu-'+k+'-CO-BB-'+code,co=nodes[answer],bb=nodes[co.parent],open=nodes[bb.parent];
      assert.ok(steps.includes(answer)&&steps.includes(co.parent)&&steps.includes(bb.parent),answer);
      assert.equal(co.line[0],'F-F-F-F-R2-F-F-'+code);
      assert.deepEqual([open.actor,bb.actor,co.actor],['CO','BB','CO']);
      assert.equal(open.pot,2.5);
      assert.equal(bb.pot,4.5);
      assert.equal(co.pot,prices[i]+3.5);
      assert.ok(bb.actions.some(a=>a.code===code&&a.jam===jam&&a.freq>0));
      assert.ok(open.actions.some(a=>a.code==='R2'&&!a.jam&&a.freq>0));
      assert.deepEqual(co.stacks,open.stacks);
      assert.deepEqual(co.stacks,bb.stacks);
      assert.deepEqual(co.stacks.slice(4),{equal:[30,30,30,30],near:[24,32,36,34],far:[40,20,10,15]}[track]);
      if(prices[i]===target)matching.push(answer);
      all.add(answer);
    }
    assert.deepEqual(d.points.map(p=>p.id),matching);
    for(const p of d.points)assert.ok(p.reach>0&&!p.mix.approx&&p.ev.every(Number.isFinite));
    for(const s of l.sections){
      const {chart:c}=s;
      assert.ok(c.insight&&c.after<s.paragraphs.length);
      assert.equal(typeof Object.getOwnPropertyDescriptor(c,'rows').get,'function');
      assert.ok(c.rows.length>=2&&c.rows.length<=5&&c.rows.every(([label,v])=>label&&Number.isFinite(v)));
      if(Array.isArray(c.colors))assert.equal(c.colors.length,c.rows.length);
      const html=figure(l,c);
      assert.ok(html.includes(c.insight));
      assert.doesNotMatch(html,/NaN|undefined/);
    }
  }
  assert.equal(all.size,30);
});

test('a 15bb 4bet and a 30bb shove remain separate decisions even when neither beats folding ATo',()=>{
  const co=nodes['fu-9648-CO-BB-R7.5'];
  assert.deepEqual(co.actions.map(a=>a.code),['F','C','R15','R30']);
  assert.deepEqual(series('ten',0),[13.76,11.12,75.12,0]);
  assert.deepEqual(series('ten',1),[75.12,0,99.98,96.49,0]);
  const strong=h=>['AA','KK','QQ','AKs','AKo'].includes(h);
  assert.equal(deal('i25-BB-CO','R7.5','',h=>h==='99').mass,3.08);
  const [,call,four]=co.hands.ATs.ev;
  assert.equal(round(call-four,5),.07984);
  assert.deepEqual(series('ten',2),['ap-7979-CO-BB-R2','i25-BB-CO'].flatMap(p=>
    [strong,weak].map(group=>deal(p,'R7.5','AsTd',group).mass)));
  assert.deepEqual(series('ten',3),co.hands.ATo.ev.slice(1).map(x=>round(x-co.hands.ATo.ev[0],5)));
  assert.deepEqual(series('ten',4),[100,11.12,47.64,71,30.09]);
  assert.ok(!nodes['fu-10237-CO-BB-R8'].actions.some(a=>a.code==='R15'));
});

test('the 30bb shove has less than one eighth of a combo at the bubble; do not substitute the much larger 10bb raise',()=>{
  const bb=['ap-7979-CO-BB-R2','i25-BB-CO','t10237-BB-CO','t11594-BB-CO','i15-BB-CO'];
  assert.equal(nodes[bb[4]].actions.find(a=>a.code==='R30').freq,.000079);
  assert.deepEqual(series('king',0),bb.map((id,i)=>deal(id,i?'R30':'RAI').mass));
  assert.ok(series('king',0)[4]<.125);
  const pair=['KsQs','AsTs'];
  assert.deepEqual(series('king',1),bb.slice(0,2).flatMap((id,i)=>pair.map(h=>deal(id,i?'R30':'RAI',h).equity)));
  assert.equal(round(series('king',1)[0]*61.5/100-28),.94);
  assert.equal(round(nodes['fu-7979-CO-BB-RAI'].hands.KQs.ev[1]),1.56);
  const bands=[h=>['A2o','A3o','A2s','A3s'].includes(h),h=>h==='AQo'];
  assert.deepEqual(series('king',2),bands.flatMap(group=>pair.map(h=>deal(bb[1],'R30',h,group).equity)));
  assert.deepEqual(series('king',3),[-1.61492,.4612,-3.37615,.18546]);
  assert.deepEqual(series('king',4),[100,100,95.54,39.85,34.07]);
});

test('the wheel-ace comparison removes six offsuit fours for A4s but only three for A5s',()=>{
  assert.deepEqual(series('wheel',0),[99.98,77.22,12.55,77.6]);
  assert.deepEqual(series('wheel',1),['t10246-BB-CO','t11617-BB-CO'].flatMap(id=>
    ['A4o','A5o'].map(hand=>deal(id,'R6','',h=>h===hand).mass)));
  const sample=series('wheel',2);
  assert.deepEqual(sample,['A4o','A5o'].flatMap(hand=>
    ['As4s','As5s'].map(hero=>deal('t11617-BB-CO','R6',hero,h=>h===hand).mass)));
  assert.ok(Math.abs(sample[0]*1.5-sample[1])<.011);
  assert.deepEqual(series('wheel',3),[-.00015,-.00444,.05496,.05499]);
  assert.deepEqual(['As4s','As5s'].map(h=>deal('t11617-BB-CO','R6',h).equity),[49.89,51.23]);
  assert.deepEqual(series('wheel',4),[99.99,63.63,2.6,99.86]);
});

test('the covered opener pays 22 more and can lose the tournament while BB keeps 10bb',()=>{
  assert.deepEqual(series('jack',0),[100,100,19.87,0,0]);
  assert.deepEqual(series('jack',1),[8.07,6.55,12.75,7.69]);
  assert.deepEqual(series('jack',2),[h=>h==='TT',h=>['AQo','AKo'].includes(h)].flatMap(band=>
    ['AsJd','AsTs'].map(h=>deal('t10246-BB-CO','R24',h,band).mass)));
  assert.deepEqual(['i25a-BB-CO','t10246-BB-CO'].map(id=>deal(id,'R24','AsJd').equity),[52.4,54.62]);
  const onlyAJ=h=>h==='AJo';
  assert.deepEqual(['i25a-BB-CO','t10246-BB-CO'].map(id=>deal(id,'R24','AsTs',onlyAJ).mass),[8.96,0]);
  assert.equal(deal('i25a-BB-CO','R24','AsTs',onlyAJ).equity,31.18);
  assert.deepEqual([['TT'],['AQo','AKo'],['KTs','QTs','JTs']].map(keep=>
    ['AsJd','AsTs'].map(hero=>deal('t10246-BB-CO','R24',hero,h=>keep.includes(h)).equity)),
    [[42.99,34.94],[26.08,30.6],[61.28,69.75]]);
  assert.deepEqual(series('jack',3),[.67714,.44282,-.0121,.3442]);
  assert.deepEqual(series('jack',4),[93.67,99.26,35.46,100]);
});

test('a smaller pair leaves more unpaired overcards; its most frequent push need not have the highest quoted EV',()=>{
  assert.deepEqual(series('sevens',0),[68.74,6.72,.01,77.61]);
  assert.deepEqual(series('sevens',1),['t9524-BB-CO','t11601-BB-CO'].flatMap(id=>
    [h=>h==='AA',unpairedWithoutAce].map(band=>deal(id,'R4.5','',band).mass)));
  assert.deepEqual(series('sevens',2),['6s6d','7s7d','8s8d','JsJd'].map(h=>
    deal('t11601-BB-CO','R4.5',h,k=>['T8o','98o'].includes(k)).equity));
  assert.deepEqual(series('sevens',3),[-.06974,-.00445,-.02215,-.02403]);
  assert.deepEqual(['7s7d','8s8d'].map(h=>deal('t11601-BB-CO','R4.5',h,k=>['T8o','98o'].includes(k)).mass),[2.2,1.1]);
  assert.deepEqual(series('sevens',4),[.22,3.66,1.66,2.57,1.77]);
});

test('a falling CO call percentage can keep the same weight, and a hand that open-shoves is never assigned a fold',()=>{
  const ids=['8026','9572','9524','11588','11601'].map((k,i)=>'fu-'+k+'-CO-BB-'+(i?'R15':'RAI'));
  const raw=(id,include=()=>true)=>round(Object.entries(nodes[id].hands).reduce((s,[h,d])=>{
    if(!include(h))return s;
    const sum=d.freq[0]+d.freq[1];
    return s+d.reach*d.freq[1]/sum;
  },0));
  assert.deepEqual(series('volume',0),[45.88,42.75,36.43,28.69,22.81]);
  assert.deepEqual(series('volume',1),ids.map(id=>raw(id)));
  assert.deepEqual(series('volume',2),ids.slice(1,3).flatMap(id=>
    [['A7s','A8o'],['KQo','KTs']].map(hands=>raw(id,h=>hands.includes(h)))));
  assert.deepEqual(['t9572-BB-CO','t9524-BB-CO'].map(id=>
    deal(id,'R15','',h=>['A7o','A8o'].includes(h)).mass),[8.63,20.79]);
  assert.deepEqual(series('volume',3),['t11588-BB-CO','t11601-BB-CO'].flatMap(p=>
    [unpairedWithoutAce,h=>['A9o','ATo','AJo','AQo','AKo'].includes(h)].map(group=>deal(p,'R15','As7s',group).share)));
  assert.deepEqual(['t11588-BB-CO','t11601-BB-CO'].map(id=>deal(id,'R15','As7s').equity),[43.91,41.65]);
  assert.deepEqual(series('volume',4),[.06103,.26672,-.07746,.00133]);
  assert.deepEqual(series('volume',5),[14.66,100,100,16.9,0]);
  assert.equal(nodes[ids[4]].hands['55'],undefined);
  assert.deepEqual(nodes['t11601-CO'].hands['55'].freq,[0,0,1]);
});
