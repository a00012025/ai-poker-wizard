import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import deals from './study/showdown.json' with {type:'json'};
import tables from './study/icm.json' with {type:'json'};
import {handClass,classes,ranks} from './study/hand-classes.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {lessonSequence,lessonExample} from './study/learning.js';
import {studyText} from './study/documents.js';
import {replay} from './study/notation.js';
import {approachLastTenth} from './study/content/icm/approach-last-tenth.js';

const seats=['UTG','UTG+1','LJ','HJ','CO','BTN'];
const fresh=seat=>'fu-11588-'+seat+'-R9.9-';
const series=['s17636','t9572','t9524','t11588','t11601'];
const phases=['chip','250','180','160','152'];
const lesson=k=>approachLastTenth.find(l=>l.id==='approach-last-tenth-'+k);
const charts=k=>{
  const l=lesson(k);
  assert.ok(l,'Missing comparison '+k);
  return l.sections.map(s=>s.chart.rows.map(([,x])=>x));
};
const round=(x,d=2)=>+x.toFixed(d);
const pct=x=>round(100*x);
const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s));

// Count the opposing combos one physical deal at a time. This is a
// separate heads-up diagnostic for each seat, never a three-way equity.
function duel(id,known,code,accept=()=>true){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  const hero=classes.indexOf(handClass(known));
  const live=deck.filter(c=>!known.includes(c));
  assert.equal(live.length,50);
  let mass=0,points=0;
  for(let x=0;x<live.length;x++)for(let y=0;y<x;y++){
    const hand=handClass(live[x]+live[y]);
    if(!accept(hand))continue;
    const row=n.hands[hand],w=row.freq[i];
    assert.ok(w>=0&&w<=1);
    const size=hand.length===2?6:hand[2]==='s'?4:12;
    // These initial SB rows carry the rounded reach in the actions themselves.
    assert.equal(round(row.freq.reduce((s,f)=>s+f,0)*size,5),row.reach);
    mass+=w;
    points+=w*deals.matrix[hero][classes.indexOf(hand)]/10000;
  }
  return {mass:round(mass),equity:pct(points/mass)};
}

test('each lesson starts at the correct actor with a real 9.9bb raise and separately links the earlier five-stage decision',()=>{
  assert.equal(approachLastTenth.length,4);
  const lines=new Set();
  for(const [k,seat,spot,hand,hero,villain,metric,reference] of [
    ['aq','UTG','BB-UTG','AQo',7,0,'jam','250'],
    ['suited','BTN','BB-BTN','ATs',7,5,'call','chip'],
    ['king','LJ','LJ','KTs',2,6,'raise','180'],
    ['button','BTN','BTN','A7o',5,6,'raise','152'],
  ]){
    const l=lesson(k),ids=lessonSequence(l),start=fresh(seat)+(hero===7?'BB':'back');
    assert.equal(ids[0],start);
    assert.equal(new Set(ids).size,ids.length);
    assert.equal(lessonExample(l,ids.map(id=>nodes[id]))(nodes[start]),hand);
    assert.equal(nodes[start].actor,nodes[start].positions[hero]);
    assert.deepEqual(l.pressurePreset,{track:'far',remaining:160,hero,villain});
    const state=inspectApproach(approachState(l.approachStudy.split('/')));
    assert.deepEqual([state.spot,state.hand,state.step,state.metric,state.ref],[spot,hand,'160',metric,reference]);
    for(const [i,step] of phases.entries()){
      const p=state.points.find(v=>v.step===step);
      assert.equal(p.id,series[i]+'-'+spot);
      assert.ok(ids.includes(p.id)&&p.reach>0&&!p.mix.approx);
    }
    for(const id of ids){
      assert.deepEqual(nodes[id].stacks,[45,50,35,25,40,20,10,15]);
      if(id.startsWith('fu-'))lines.add(id);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([label,n])=>label&&Number.isFinite(n)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
  assert.equal(lines.size,13);
  assert.ok(lines.has('fu-11588-HJ-back'));
  for(const seat of seats){
    const bb=fresh(seat)+'BB',back=fresh(seat)+'back';
    assert.ok(lines.has(bb)&&lines.has(back));
    const small=nodes[nodes[bb].parent];
    assert.equal(small.actor,'SB');
    assert.equal(small.depth,10);
    assert.equal(small.actions.find(a=>a.code==='R9.9').jam,false);
    assert.equal(small.actions.find(a=>a.code==='R10').jam,true);
    assert.equal(nodes[bb].line[0],small.line[0]+'-R9.9');
    assert.equal(nodes[back].parent,bb);
    assert.equal(nodes[back].line[0],nodes[bb].line[0]+'-F');
    assert.equal(replay(nodes[bb]).events.at(-1).jam,false);
    assert.equal(nodes[back].actor,seat);
    assert.ok(nodes[back].depth>10);
    for(const id of [bb,back]){
      const n=nodes[id];
      assert.equal(n.pot,13.9);
      assert.equal(n.actions.find(a=>a.jam).code,id===bb?'R15':'R10');
      const md=studyText('/study/spot/'+id+'/AQo');
      assert.ok(md.includes(n.url)&&md.includes('9.9bb'));
    }
  }
});

test('AQo loses its shove only after SB enters, and 99 does not move monotonically with the opener',()=>{
  const [compare,share,blocked,edge,clock]=charts('aq');
  const first=seats.slice(0,2),hero='AsQd';
  assert.deepEqual(compare,[100,.2,100,79.11]);
  assert.deepEqual(share,first.flatMap(p=>[
    duel('t11588-'+p,hero,'R2').equity,duel(nodes[fresh(p)+'BB'].parent,hero,'R9.9').equity,
  ]));
  assert.deepEqual(blocked,first.flatMap(p=>[/^A[JT2-9]/,/^A[AK]/].map(test=>
    duel(nodes[fresh(p)+'BB'].parent,hero,'R9.9',h=>test.test(h)).mass)));
  assert.deepEqual(blocked,[11.71,5.74,21.97,8.14]);
  assert.deepEqual(first.map(p=>nodes[fresh(p)+'BB'].hands.AQo.ev[1]),[-.06891,.04205]);
  assert.deepEqual(['UTG+1','LJ'].map(p=>{
    const sb=nodes[fresh(p)+'BB'].parent;
    return [duel(sb,'9s9d','R9.9',h=>['TT','JJ','QQ','KK','AA'].includes(h)).mass,
      duel(sb,'9s9d','R9.9').mass];
  }),[[12.53,77.26],[9.5,51.38]]);
  assert.deepEqual(edge,[.03758,.04205,.00368,.16857]);
  assert.deepEqual(clock,[100,100,21.74,.11,0]);
  for(const t of [8026,9572,9524,11588,11601]){
    const id='cold-'+t+'-UTG-BB',n=nodes[id],sb=nodes[n.parent];
    const raise=sb.actions.find(a=>a.jam);
    assert.equal(sb.depth,10);
    assert.equal(n.line[0],sb.line[0]+'-'+raise.code);
    assert.equal(sb.actions.some(a=>a.code==='R9.9'),t===11588);
  }
});

test('ATs keeps its small-call option only after the small blind folds, and ATo separates CO from BTN',()=>{
  const [call,price,share,suit,pairs]=charts('suited');
  assert.deepEqual(call,[0,0,7.95,81.79,99.99]);
  assert.deepEqual(price,[.50676,.50527,.48348,.35359]);
  assert.deepEqual(share,['CO','BTN'].flatMap(p=>['AsTs','AsTd'].map(h=>
    duel(nodes[fresh(p)+'BB'].parent,h,'R9.9').equity)));
  const sb=nodes[fresh('BTN')+'BB'].parent;
  assert.deepEqual(duel(sb,'AsTs','R9.9',h=>/^A[2-9]/.test(h)),{mass:38.12,equity:71.18});
  for(const h of ['AA','KK']){
    const row=nodes[sb].hands[h];
    assert.equal(row.freq[nodes[sb].actions.findIndex(a=>a.code==='R9.9')],0);
    assert.equal(row.freq[nodes[sb].actions.findIndex(a=>a.code==='R4')],.9997);
  }
  assert.deepEqual(suit,[.158,-.08933,.35359,.11368]);
  assert.deepEqual(pairs,[.01,93.98,90.77,1.76,0]);
  for(const p of ['CO','BTN']){
    const id=fresh(p)+'BB';
    assert.deepEqual(nodes[id].actions.map(a=>a.code),['F','R15']);
    assert.equal(nodes[id].hands.ATs.freq[1],1);
    assert.ok(nodes['t11588-BB-'+p].actions.some(a=>a.code==='C'));
  }
});

test('KTs wins more often against the HJ-facing small blind but the 25bb opener gives up more often',()=>{
  const [open,continueAt,share,pressure,edge]=charts('king');
  const front=seats.slice(0,4);
  assert.deepEqual(open,[20.88,21.11,24.43,28.23,31.49]);
  for(const p of front)for(const stage of series){
    const n=nodes[stage+'-'+p];
    assert.equal(n.hands.KTs.freq[n.actions.findIndex(a=>a.code==='R2')],1);
  }
  assert.deepEqual(continueAt,[.06,100,92.55,.19]);
  assert.deepEqual(share,front.map(p=>duel(nodes[fresh(p)+'BB'].parent,'KsTs','R9.9').equity));
  const table=tables.find(t=>t.id==='t11588');
  assert.deepEqual(pressure,front.map((_,i)=>pct(table.rp[i*8+6])));
  assert.deepEqual(pressure,[1.16,1.01,1.68,3.26]);
  assert.deepEqual(edge,[.00435,.08696,-.03625,.07362]);
  const hj=nodes[fresh('HJ')+'back'],raise=hj.actions.findIndex(a=>a.code==='R10');
  assert.deepEqual(edge.slice(2),['KTs','KJs'].map(h=>hj.hands[h].ev[raise]-hj.hands[h].ev[0]));
  assert.match(lesson('king').sections[4].chart.insight,/10bb[^。]*[蓋棄]/);
  assert.deepEqual(nodes[fresh('LJ')+'back'].hands.KTs.freq,[.0745,.4264,.4991]);
  const id='fu-11588-HJ-back',atTen=nodes[id];
  assert.equal(atTen.line[0],'F-F-F-R2-F-F-R10-F');
  assert.equal(atTen.pot+8,22);
  assert.deepEqual(atTen.actions.map(a=>a.code),['F','C']);
  assert.deepEqual(atTen.hands.KTs.freq,[1,0]);
  assert.deepEqual(atTen.hands.KTs.ev,[0,-.06693]);
  assert.equal(atTen.hands.KJs.freq[1],.9999);
  assert.ok(lesson('king').nodeIds.includes(id));
  assert.match(lesson('king').resolution,/KTs[^。]*棄牌[^。]*0\.06693/);
  assert.match(lesson('king').resolution,/KJs[^。]*99\.99%/);
});

test('button A7o separates a true call of 10 from continuing for the last tenth, keeping thin A6s weighted',()=>{
  const [open,reply,weight,other,clock]=charts('button');
  assert.deepEqual(open,[0,0,100,60.44,17.24]);
  assert.deepEqual(reply,[47.62,52.37,.02,100]);
  const back=nodes[fresh('BTN')+'back'];
  assert.deepEqual(weight,['A7o','A6s'].flatMap(h=>{
    const row=back.hands[h];
    return [round(row.reach),round(row.reach*row.freq[1])];
  }));
  assert.deepEqual(weight,[7.25,3.45,.05,.04]);
  assert.deepEqual(other,[95.52,95.5,38.98,33.83]);
  assert.deepEqual(clock,[100,100,0]);
  for(const t of [8026,9572])assert.equal(nodes['cold-'+t+'-BTN-back'].hands.A7o,undefined);
  assert.deepEqual(nodes['cold-11588-BTN-back'].actions.map(a=>a.code),['F','C']);
  assert.deepEqual(back.actions.map(a=>a.code),['F','C','R10']);
  assert.equal(back.hands.A7o.ev[1],.13829);
  assert.equal(back.hands.A7o.ev[2],.13827);
  assert.deepEqual([11588,11601].map(t=>duel('cold-'+t+'-BTN-SB','As7d','R10').equity),[42.95,38.82]);
});
