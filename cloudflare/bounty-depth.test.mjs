import test from 'node:test';
import assert from 'node:assert/strict';
import {bountyCourse} from './study/content/pko/bounty-course.js';
import {payout} from './study/content/pko/payout.js';
import {blinds} from './study/content/preflop/blinds.js';
import nodes from './study/data.js';
import showdown from './study/showdown.json' with {type:'json'};
import {classes} from './study/hand-classes.js';

const lessons=[...bountyCourse,payout.find(l=>l.id==='pko-cover'),blinds.find(l=>l.id==='blind-bounty')];
function values(id,index){
  const lesson=lessons.find(l=>l.id===id);
  return lesson.sections[index].chart.rows.map(([,x])=>x);
}
test('the featured holding reaches the opening example and each new visual explains one comparison',()=>{
  const insights=new Set();
  for(const {id,nodeIds,focus,sections} of lessons){
    assert.ok(nodes[nodeIds[0]].hands[focus]?.reach>0,id);
    // The blind comparison closes with a separate chip-only payoff calculation.
    if(id==='blind-bounty')assert.deepEqual(sections.map(s=>s.chart.rows.length),[2,5,4,3,4],id);
    else assert.ok(sections.length>=3&&sections.length<=4,id);
    for(const {paragraphs,chart} of sections.slice(1)){
      assert.ok(chart?.insight&&!insights.has(chart.insight),id);
      insights.add(chart.insight);
      assert.ok((chart.after??0)<paragraphs.length,id);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5,id);
      assert.ok(chart.rows.every(([name,x])=>name&&Number.isFinite(x)),id);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length,id);
    }
  }
});

test('LJ hand comparisons hold seat stacks fixed across the three late stages',()=>{
  assert.deepEqual(values('bounty-lj-width',2),[51.4,53.8,47.2,48.9]);
  assert.deepEqual(values('bounty-lj-width',3),[74.8,5.5,2.4,8.2]);
  assert.deepEqual(values('bounty-lj-ten',1),[4.73,1.24,.66]);
  assert.deepEqual(values('bounty-lj-ten',2),[-.09166,-.04215,.08998,.19158,.0018]);
  assert.deepEqual(values('bounty-lj-ten',3),[99.9,30.6,7.4,24.3]);
});

test('the same ranks remove different suited combinations and the big blind can choose a third size',()=>{
  assert.deepEqual(values('bounty-hj-ace',1),[-.00022,-.05155,-.09087,-.0439]);
  assert.deepEqual(values('bounty-hj-ace',2),[2,7,3,6]);
  assert.deepEqual(values('bounty-co-pairs',1),[0,4.2,6,6]);
  assert.deepEqual(values('bounty-co-pairs',2),[.03456,.03474,.09447,.14062]);
  assert.deepEqual(values('bounty-co-pairs',3),[100,2.3,0]);
});

test('the uncalled excess is refunded, while a three-player showdown has a separate blind side pot',()=>{
  assert.deepEqual(values('bounty-sb-jack',1),[.01421,-.04377,-.12695,-.20046]);
  assert.deepEqual(values('bounty-sb-jack',2),[66,71,97,4]);
  assert.deepEqual(values('bounty-sb-jack',3),[4,3.25,2.67]);
});

test('after a squeeze the opener and the cold caller face different decisions and arrive with different weights',()=>{
  assert.deepEqual(values('bounty-squeeze-ace',1),[0,100,100,100]);
  assert.deepEqual(values('bounty-squeeze-ace',2),[42.8,46.8,51.8]);
  assert.deepEqual(values('bounty-squeeze-ace',3),[4,1.07,4.94,.6]);
});

test('blind limp-jams account for the initial limp before applying hand-specific shove frequency',()=>{
  assert.deepEqual(values('bounty-blind-king',1),[0,4.69,1.37,0]);
  assert.deepEqual(values('bounty-blind-king',2),[47.7,49.2,50.5,47.5]);
  assert.deepEqual(values('bounty-blind-king',3),[.1745,.03398,.02339]);
  assert.deepEqual(values('blind-bounty',2),[5.96,0,2.24,4.69]);
  assert.deepEqual(values('blind-bounty',3),[36.9,38.5,40.2]);
});

// Fix the big blind's two cards, enumerate legal SB suits and weigh each
// class once by its actual limp reach and subsequent 34bb jam frequency.
function blindEquity(id,hand){
  const sample=nodes[id],i=sample.actions.findIndex(a=>a.code==='R34');
  const cards=[hand[0]+'s',hand[1]+(hand[2]==='s'?'s':'d')];
  const equity=showdown.matrix[classes.indexOf(hand)];
  let weight=0,won=0,pairs=0;
  for(const [j,h] of classes.entries()){
    const detail=sample.hands[h];
    if(!detail){
      assert.equal(sample.mass[j],0,h);
      continue;
    }
    let legal=0,total=0;
    for(const x of 'cdhs')for(const y of 'cdhs'){
      if(h.length===2?x>=y:h[2]==='s'?x!==y:x===y)continue;
      total++;
      if(!cards.includes(h[0]+x)&&!cards.includes(h[1]+y))legal++;
    }
    const w=detail.reach*legal/total*detail.freq[i];
    weight+=w;
    won+=w*equity[j]/10000;
    if(h.length===2)pairs+=w;
  }
  return {equity:100*won/weight,pairs:100*pairs/weight};
}

test('after card removal, pocket pairs displace weak aces in the PKO shove against ATo',()=>{
  const samples=['bi25a-C-R3.25','bp25-C-R3.25'].map(id=>blindEquity(id,'ATo'));
  assert.deepEqual(samples.map(s=>+s.equity.toFixed(6)),[50.461587,47.474995]);
  const shares=samples.map(s=>s.pairs.toFixed(2)+'%');
  assert.deepEqual(shares,['0.06%','71.29%']);
  const article=lessons.find(l=>l.id==='bounty-blind-king');
  const body=article.sections[2].paragraphs.join(' ');
  for(const s of [...shares,...samples.map(s=>s.equity.toFixed(1)+'%')])assert.ok(body.includes(s),s);
  assert.deepEqual(values(article.id,2).slice(-2),samples.map(s=>+s.equity.toFixed(1)));
});

test('complete PKO responses no longer claim that some frequencies came from a rounded grid',()=>{
  for(const [id,section,point,action] of [
    ['bounty-lj-width',2,'p25-BB-LJ','C'],
    ['bounty-squeeze-ace',2,'sqp25-BTN-SB-BB','R34'],
    ['bounty-blind-king',2,'bp25-C-R3.25','R34'],
    ['blind-bounty',3,'bp25-C-R3.25-R34','C'],
  ]){
    const n=nodes[point],i=n.actions.findIndex(a=>a.code===action);
    const allowed=classes.filter((h,j)=>n.mass[j]>0);
    assert.ok(allowed.length>0&&allowed.every(h=>Number.isFinite(n.hands[h]?.freq[i])),point);
    const body=lessons.find(l=>l.id===id).sections[section].paragraphs.join(' ');
    assert.doesNotMatch(body,/取整|約略比例|5 個百分點/,id);
  }
});

test('cover changes the chips left after a loss while the CO can still add suited connectors',()=>{
  assert.deepEqual(values('pko-cover',1),[14,6,2,4]);
  assert.deepEqual(values('pko-cover',2),[.01055,-.02204,.04496,.00006]);
  assert.deepEqual(values('pko-cover',3),[79.4,100,0,12.7]);
});

test('the five supported comparisons reopen the same holding and position in both tournament models',async()=>{
  const {bountyPath,bountyView}=await import('./study/knockout-lab.js');
  for(const [id,expected] of [
    ['pko-cover',1],['bounty-lj-width',.7476],['bounty-lj-ten',.9989],
    ['bounty-hj-ace',.7966],['bounty-co-pairs',.4493]
  ]){
    const article=lessons.find(l=>l.id===id);
    assert.equal(article.bountyStudy?.hand,article.focus,id);
    const {current}=bountyView(bountyPath(article.bountyStudy).split('/'));
    assert.ok(article.nodeIds.includes(current.knockout.id)&&article.nodeIds.includes(current.regular.id),id);
    assert.equal(current.left,250,id);
    assert.equal(current.knockout.value,expected,id);
  }
});
