import test from 'node:test';
import assert from 'node:assert/strict';
import {thirdFinalLessons as lessons} from './study/content/final/third-final-lessons.js';
import nodes from './study/data.js';
import published from './study/third.json' with {type:'json'};
import tables from './study/icm.json' with {type:'json'};
import {handClass,ranks} from './study/hand-classes.js';
import {thirdIds} from './study/third.js';

const ft=17657,pko=17138,bubble=11617;
const stacks=[22,26,28,38,24,32,36,34];
const node=(table,slot)=>nodes[published[table][slot]];
const route=[
  ['nine',ft,'UTG-SB','K9s',ft,'CO-SB'],
  ['ace',ft,'BTN-back','AJo',bubble,'BTN-back'],
  ['prize',pko,'CO-SB','A4s',ft,'CO-SB'],
];
const round=v=>+v.toFixed(2);
function values(id){
  const l=lessons.find(l=>l.id==='third-final-near-'+id);
  assert.ok(l,id);
  return l.sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('FT panels retain NEAR seating, both exact nodes and the advertised hand',()=>{
  assert.equal(lessons.length,3);
  for(const [i,[id,t,s,h,u,v]] of route.entries()){
    const l=lessons[i],ids=[published[t][s],published[u][v]];
    assert.equal(l.id,'third-final-near-'+id);
    assert.deepEqual(l.nodeIds.slice(0,2),ids);
    assert.deepEqual(thirdIds(l.thirdStudy.split('/')),ids);
    assert.equal(l.focus,h);
    assert.equal(l.thirdStudy.split('/')[3],h);
    for(const k of l.nodeIds){
      assert.ok(nodes[k],k);
      assert.deepEqual(nodes[k].stacks,stacks,k);
      assert.equal(nodes[k].street,'preflop',k);
    }
    for(const {chart} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([,v])=>Number.isFinite(v)));
      assert.ok(['%',' 個百分點',' 組',' GTOW EV','bb'].includes(chart.unit));
    }
  }
});

// Weight each excluded physical pair by the earlier open, if applicable,
// followed by the observed response. No assumed BB frequency is multiplied in.
function removed(slot,hero,action){
  const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s));
  const n=node(ft,slot),rfi=node(ft,n.actor);
  const i=n.actions.findIndex(a=>a.code===action);
  let mass=0;
  for(const [j,a] of deck.entries())for(const b of deck.slice(j+1)){
    if(!hero.includes(a)&&!hero.includes(b))continue;
    const key=handClass(a+b);
    if(!n.hands[key])continue;
    const reach=n.actor==='BB'?1:rfi.hands[key].freq[1];
    mass+=reach*n.hands[key].freq[i];
  }
  return round(mass);
}

test('holding a king removes different reshoves and folds after UTG opens or CO opens',()=>{
  const [rates,bb,back,folded,flat]=values('nine');
  assert.deepEqual(rates,[99.7,0,24.43,99.93]);
  const hands=['Ks9s','Qs9s'],openers=['UTG','CO'];
  assert.deepEqual(bb,openers.flatMap(s=>hands.map(h=>removed(s+'-BB',h,'R34'))));
  assert.deepEqual(back,openers.flatMap(s=>hands.map(h=>removed(s+'-back',h,s==='UTG'?'R22':'R24'))));
  assert.deepEqual(folded,openers.flatMap(s=>hands.map(h=>removed(s+'-back',h,'F'))));
  assert.deepEqual(flat,[-.00178,-.00378,.01254,-.00015]);
  for(const seat of openers){
    const bb=node(ft,seat+'-BB'),last=node(ft,seat+'-back');
    assert.deepEqual(bb.actions.map(a=>a.code),['F','R10','R34']);
    assert.equal(bb.pot,9);
    assert.equal(last.line[0],bb.line[0]+'-F');
    assert.equal(last.actor,seat);
  }
  assert.deepEqual(node(ft,'BTN-SB').actions.map(a=>a.code),['F','C','R7','R34']);
});

test('same 7bb price, opposite BF/RP directions and different AJo versus A3s behavior',()=>{
  const [replies,pressure,jam,equities,ev]=values('ace');
  assert.deepEqual(replies,[12.47,.69,21.7,26.69]);
  assert.deepEqual(pressure,[13.6,7.24,14.34,12.82]);
  const section=lessons.find(l=>l.id==='third-final-near-ace').sections[1];
  const increase=text=>+text.match(/相差約 (\d+\.\d+)%/)?.[1];
  assert.equal(increase(section.paragraphs.at(-1)),round(pressure[3]-pressure[1]));
  assert.equal(increase(section.chart.insight),round(pressure[2]-pressure[0]));
  for(const [i,t] of [bubble,ft].entries()){
    const table=tables.find(s=>s.id==='t'+t);
    assert.deepEqual(table.stacks,stacks);
    assert.equal(table.remaining,i?8:152);
    const back=node(t,'BTN-back');
    assert.equal(back.line[0],'F-F-F-F-F-R2-R7-F');
    assert.equal(back.pot,11);
    assert.deepEqual(back.actions.map(a=>a.code),['F','C','R14','R32']);
    for(const [j,k] of [5*8+6,6*8+5].entries()){
      const bf=table.bf[k];
      assert.equal(pressure[2*i+j],round(100*(bf/(1+bf)-.5)));
    }
  }
  assert.deepEqual(jam,[68.53,0,0,99.98]);
  assert.deepEqual(equities,[57.54,45.37,24.9,29.41]);
  assert.deepEqual(ev,[-.00513,.13588,.13839,.13583]);
});

test('the PKO comparison tracks the 5bb raise, not an immediate SB shove or a live BTN bounty',()=>{
  const [small,bb,back,blocked,equity]=values('prize');
  for(const t of [ft,pko]){
    const blind=node(t,'CO-SB'),big=node(t,'CO-BB'),opener=node(t,'CO-back');
    assert.deepEqual([blind.actor,blind.pot,blind.line[0]],['SB',4.5,'F-F-F-F-R2-F']);
    assert.deepEqual([big.actor,big.pot,big.line[0]],['BB',9,'F-F-F-F-R2-F-R5']);
    assert.deepEqual(big.actions.map(a=>a.code),['F','R10','R34']);
    assert.deepEqual([opener.actor,opener.pot,opener.line[0]],['CO',9,big.line[0]+'-F']);
    assert.equal(blind.stage,'FT');
    assert.equal(blind.mode,t===ft?'ICM':'PKO');
    assert.deepEqual([4,6,7].map(i=>blind.bounties[i]),t===ft?[null,null,null]:[3.638,5.327,5.067]);
  }
  assert.deepEqual(small,[19.2,99.93,80.8,0]);
  assert.deepEqual(bb,[2.1,3.13,5.21,3.25]);
  assert.deepEqual(back,[27.71,100,21.38,100]);
  const jam=['44','55'].map(h=>{
    const open=node(pko,'CO').hands[h].freq[1],allIn=node(pko,'CO-back').hands[h].freq[3];
    return [round(6*open*allIn),round(3*open*allIn)];
  });
  assert.deepEqual(blocked,jam.flat());
  assert.deepEqual(blocked,[3.44,1.72,3.43,1.72]);
  assert.deepEqual(equity,[41.23,44.35,40.29,37.17]);
});
