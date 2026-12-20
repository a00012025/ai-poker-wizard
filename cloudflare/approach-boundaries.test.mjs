import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import equity from './study/showdown.json' with {type:'json'};
import {classes,handClass,ranks} from './study/hand-classes.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {approachText} from './study/approach-text.js';
import {lessonSequence,lessonExample} from './study/learning.js';
import {approachBoundaries} from './study/content/icm/approach-boundaries.js';

const lesson=k=>approachBoundaries.find(l=>l.id==='approach-boundaries-'+k);
const figures=k=>lesson(k).sections.map(({chart})=>chart.rows.map(([,v])=>v));
const profile=k=>inspectApproach(approachState(lesson(k).approachStudy.split('/')));
const round=(n,d=2)=>Number(n.toFixed(d));
const pct=n=>round(n*100);
const cards=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s));

// Independent count of physical hands. These first-in opening nodes have no
// prior investment by the opener. Restrict only the 2bb branch, never a jam.
function deal(id,hero,keep=()=>true){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code==='R2');
  assert.ok(i>=0);
  const live=cards.filter(c=>!hero.includes(c));
  assert.equal(live.length,50);
  const matrix=equity.matrix[classes.indexOf(handClass(hero))];
  let mass=0,won=0;
  for(const [a,first] of live.entries())for(let b=0;b<a;b++){
    const hand=handClass(first+live[b]);
    if(!keep(hand))continue;
    const {freq}=n.hands[hand];
    // Aggregate in the source's 1/10000 units so a true half-cent like
    // 9 × 0.055 + 18 cannot fall below 18.495 by repeated float addition.
    const amount=Math.round(freq[i]*10000);
    assert.equal(amount/10000,freq[i]);
    mass+=amount;
    won+=amount*matrix[classes.indexOf(hand)]/10000;
  }
  return {mass:Math.round(mass/100)/100,eq:pct(won/mass)};
}

test('the four replays and selected comparisons cover five complete stages at the actual prices',()=>{
  const cases=[
    ['aq','near',6,1,180,'AQs','call',250,36,'od-10246-UTG+1-SB',[7,7,5,6,5]],
    ['fives','far',5,3,160,'55','jam',180,20,'od-11588-HJ-BTN',[4.5,4.5,5,4.5,4.5]],
    ['deuce','equal',7,1,160,'A2o','raise',152,30,'t11594-BB-UTG+1',[7.5,7.5,8,10,7]],
    ['king','far',7,1,152,'K9o','fold',250,15,'t11601-BB-UTG+1',[5,5,4.5,5,5]],
  ];
  assert.deepEqual(approachBoundaries.map(l=>l.id),cases.map(([k])=>'approach-boundaries-'+k));
  for(const [k,track,hero,villain,step,hand,metric,ref,depth,first,prices] of cases){
    const l=lesson(k),ids=lessonSequence(l),n=nodes[first],state=profile(k);
    const spot=n.positions[hero]+'-'+n.positions[villain];
    assert.deepEqual([state.track,state.spot,state.step,state.hand,state.metric,state.ref],
      [track,spot,String(step),hand,metric,String(ref)]);
    assert.equal(state.current.id,first);
    assert.equal(ids[0],first);
    assert.equal(ids.length,new Set(ids).size);
    assert.equal(lessonExample(l,ids.map(id=>nodes[id]))(n),hand);
    assert.deepEqual(l.pressurePreset,{track,remaining:step,hero,villain});
    assert.ok(approachText(l.approachStudy.split('/')).includes('/study/spot/'+first+'/'+hand));
    assert.deepEqual(state.primary.map(p=>p.step),['chip','250','180','160','152']);
    for(const [j,p] of state.primary.entries()){
      assert.ok(ids.includes(p.id)&&ids.includes(p.node.parent),p.id);
      assert.deepEqual(p.node.stacks,n.stacks);
      assert.equal(p.node.depth,depth);
      assert.equal(p.node.actor,n.positions[hero]);
      assert.equal(p.node.pot,4.5);
      assert.equal(p.node.line[0],Array.from({length:hero},(_,i)=>i===villain?'R2':'F').join('-'));
      assert.equal(p.node.actions.find(a=>!a.jam&&a.code.startsWith('R')).code,'R'+prices[j]);
      assert.ok(p.reach>0&&!p.mix.approx&&p.ev.every(Number.isFinite));
    }
    for(const {paragraphs,chart} of l.sections){
      assert.ok(chart.insight&&chart.after<paragraphs.length);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([label,x])=>label&&Number.isFinite(x)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('AQ keeps the same opposing pairs and AK but can finish a flush on very different runouts',()=>{
  const [call,ev,mass,matchups,draws]=figures('aq');
  const {primary}=profile('aq');
  assert.deepEqual(call,[0,1.6,99.93,100,100]);
  assert.deepEqual(ev,[.00015,-.02307,.00005,-.0249]);
  for(const [i,k] of [2,4].entries()){
    const {node:n}=primary[k];
    assert.equal(n.actions[2].code,'R5');
    const rivals=h=>['AA','KK','QQ','AKs','AKo'].includes(h);
    const weaker=h=>['AJo','KQo','ATo'].includes(h);
    for(const [j,hero] of ['AsQd','AsQs'].entries()){
      const strong=deal(n.parent,hero,rivals),weak=deal(n.parent,hero,weaker);
      assert.equal(mass[i*2],strong.mass);
      assert.equal(mass[i*2+1],weak.mass);
      if(k===2)assert.deepEqual([matchups[j],matchups[j+2]],[weak.eq,strong.eq]);
      const [,flat,raise]=n.hands[handClass(hero)].ev;
      assert.equal(ev[i*2+j],round(raise-flat,5));
    }
  }
  assert.deepEqual(mass,[24,27,24,18.5]);
  assert.deepEqual(draws,['AsQd','AsQs'].map(hero=>{
    const board='9s6s2h',known=hero+board+'ThTc';
    const live=cards.filter(c=>!known.includes(c));
    assert.equal(live.length,45);
    let flush=0,total=0;
    for(const [a,x] of live.entries())for(const y of live.slice(0,a)){
      total++;
      if((hero+board+x+y).split('s').length-1>=5)flush++;
    }
    return pct(flush/total);
  }));
});

test('changing only the HJ pairs that call separates 55 and 77 after a near tie',()=>{
  const [jams,edges,all,selected,price]=figures('fives');
  assert.deepEqual(jams,[.3,75.44,3.95,99.14,91.43]);
  assert.deepEqual(edges,[-.00245,.00359,.0089,-.00131]);
  const hands=['5s5d','7s7d'],id='t11588-HJ';
  const pairs=k=>['55','66','77'].includes(k);
  assert.deepEqual(all,[...hands.map(h=>deal(id,h).eq),...hands.map(h=>deal(id,h,pairs).eq)]);
  const base=['AA','KK','QQ','JJ','TT','99','88','AKs','AKo','AQs','AQo','AJs'];
  const samples=[base,[...base,'77','66']].flatMap(group=>hands.map(h=>deal(id,h,k=>group.includes(k))));
  assert.deepEqual(samples.map(r=>r.mass),[78,78,90,85]);
  assert.deepEqual(selected,samples.map(r=>r.eq));
  assert.deepEqual(selected,[35.05,35.06,32.88,38.54]);
  const n=nodes['od-11588-HJ-BTN'];
  const [hj,,btn,sb,bb]=n.stacks.slice(3);
  assert.ok(hj>btn&&btn>bb&&bb>sb);
  assert.deepEqual(price,[sb/(sb*2+4),bb/(bb*2+3.5),btn/(btn*2+2.5)].map(pct));
});

test('A2o nearly matches all AA and KK at 10bb without blocking more strong hands than A5o',()=>{
  const [raises,mass,showdown,folds,values]=figures('deuce');
  assert.deepEqual(raises,[13.12,0,32.13,98.73,9.69]);
  const hands=['As2d','As5d'],id='t11594-UTG+1';
  const keep=k=>['AA','KK','QQ','AKs','AKo','AQs','AQo'].includes(k);
  const top=hands.map(h=>deal(id,h,keep));
  assert.deepEqual(top.map(g=>g.mass),[39,39]);
  assert.deepEqual(showdown,[...hands.map(h=>deal(id,h).eq),...top.map(g=>g.eq)]);
  assert.deepEqual(mass,[11.85,12,1.16,10.02]);
  assert.deepEqual(folds,[9/(9+4.5),6/(6+4.5)].map(pct));
  assert.deepEqual(values,[.00243,-.00545,-.00039,0]);
  for(const [i,key] of ['t11594-BB-UTG+1','i15-BB-UTG+1'].entries()){
    const n=nodes[key],h=n.hands;
    assert.equal(mass[2*i],round(h.A2o.freq[2]*12));
    assert.equal(mass[2*i+1],round((h.AA.freq[2]+h.KK.freq[2])*6));
    for(const [j,d] of [h.A2o,h.A5o].entries())assert.equal(values[2*i+j],round(d.ev[2]-d.ev[1],5));
  }
});

test('K9o faces more dominated kings but has worse flat EV, unlike BB on the two deeper tables',()=>{
  const [folds,kings,eq,risk,calls,values]=figures('king');
  assert.deepEqual(folds,[0,0,46.21,100,100]);
  const hero='Ks9d';
  const strong=h=>/^(AK|K[QJT])/.test(h),weak=h=>/^K[2-8]/.test(h);
  assert.deepEqual(kings,['t9572-UTG+1','t11601-UTG+1'].flatMap(id=>
    [strong,weak].map(keep=>deal(id,hero,keep).mass)));
  assert.deepEqual(kings,[48,2.01,48,25.37]);
  assert.deepEqual(eq,profile('king').primary.map(({node})=>deal(node.parent,hero).eq));
  assert.deepEqual(eq,[37.06,36.24,38.89,40.85,43.51]);
  assert.deepEqual(risk,[5.93,2.82,17.58,1.48]);
  assert.deepEqual(calls,['t11617','i15','t11601'].map(p=>pct(nodes[p+'-BB-UTG+1'].hands.K9o.freq[1])));
  assert.deepEqual(calls,[96.56,94.73,0]);
  assert.deepEqual(values,[-.03702,.00255,.05609]);
  assert.deepEqual(values,['K9o','KTo','K9s'].map(h=>nodes['t11601-BB-UTG+1'].hands[h].ev[1]));
});
