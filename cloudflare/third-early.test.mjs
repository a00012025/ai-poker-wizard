import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import panels from './study/third.json' with {type:'json'};
import showdown from './study/showdown.json' with {type:'json'};
import {classes} from './study/hand-classes.js';
import {thirdIds} from './study/third.js';
import {readingPage,readerData} from './study/reader.js';
import {articleText} from './study/documents.js';
import {thirdEarly} from './study/content/icm/third-early.js';

const lesson=id=>thirdEarly.find(l=>l.id==='third-early-'+id);
const rows=(id,i)=>lesson(id).sections[i].chart.rows.map(([,x])=>x);
const two=x=>+x.toFixed(2);
const far=[9572,9524,11588,11601],near=[9765,10246,11623,11617];
const seats=['UTG+1','LJ','HJ'];
const at=(t,p,seat)=>nodes['fu-'+t+'-'+p+'-'+seat];

// Expand each starting hand into its legal suits without the published
// range tool. Weigh each physical holding by its original action mass.
function holdings(node,code,hole){
  const i=node.actions.findIndex(a=>a.code===code);
  assert.ok(i>=0);
  assert.equal(Object.keys(node.hands).length,169);
  const cards=[];
  for(const [name,{reach,freq}] of Object.entries(node.hands)){
    const mass=reach*freq[i]/freq.reduce((s,x)=>s+x,0);
    if(!mass)continue;
    const combos=[];
    for(const a of 'cdhs')for(const b of 'cdhs'){
      if(name.length===2?a>=b:name[2]==='s'?a!==b:a===b)continue;
      combos.push([name[0]+a,name[1]+b]);
    }
    for(const [a,b] of combos){
      if(!hole.includes(a)&&!hole.includes(b))cards.push({a,b,name,w:mass/combos.length});
    }
  }
  return cards;
}

function facing(t,p,code,h,keep=()=>true){
  const hole=h[0]+'s'+h[1]+(h[2]==='s'?'s':'d');
  const eq=showdown.matrix[classes.indexOf(h)];
  let mass=0,value=0;
  for(const {name,w} of holdings(nodes['od-'+t+'-'+p+'-SB'],code,hole)){
    if(!keep(name))continue;
    mass+=w;
    value+=w*eq[classes.indexOf(name)]/10000;
  }
  return {mass:two(mass),equity:two(100*value/mass)};
}

// Check both opponents by brute force. Their blockers are not independent.
function either(t,p,code,hole){
  const open=holdings(nodes[panels[t][p]],'R2',hole);
  const small=holdings(nodes['od-'+t+'-'+p+'-SB'],code,hole);
  let all=0,strong=0;
  const premium=new Set(['QQ','KK','AA','AKs','AKo']);
  for(const x of open)for(const y of small){
    if(x.a===y.a||x.a===y.b||x.b===y.a||x.b===y.b)continue;
    all+=x.w*y.w;
    if(premium.has(x.name)||premium.has(y.name))strong+=x.w*y.w;
  }
  return two(100*strong/all);
}

test('the lesson starts on the right side of the BB fold, at the exact paid price and effective stack',()=>{
  assert.equal(thirdEarly.length,6);
  for(const [name,table,p,role,peer,h,depth,price] of [
    ['wheel',11601,'UTG+1','back',9572,'A5s',50,10],
    ['king',11601,'HJ','back',11588,'KJs',25,10],
    ['queen',11601,'HJ','BB','UTG+1','AQo',15,10],
    ['double',11564,'LJ','back',11594,'KQs',30,7],
    ['sixes',11617,'LJ','BB',9765,'66',34,7],
    ['ten',11623,'LJ','back',10246,'ATs',28,7],
  ]){
    const l=lesson(name),first='fu-'+table+'-'+p+'-'+role;
    const second=typeof peer==='string'?'fu-'+table+'-'+peer+'-'+role:'fu-'+peer+'-'+p+'-'+role;
    assert.deepEqual(l.nodeIds.slice(0,2),[first,second]);
    assert.deepEqual(thirdIds(l.thirdStudy.split('/')),[first,second]);
    assert.equal(l.thirdStudy.split('/')[3],h);
    assert.equal(l.focus,h);
    const n=nodes[first],sb=nodes[at(table,p,'BB').parent];
    assert.deepEqual([n.depth,n.actor,n.pot,n.line[0]],[depth,role==='BB'?'BB':p,price+4,
      sb.line[0]+'-R'+price+(role==='BB'?'':'-F')]);
    assert.equal(sb.actions.find(a=>a.code==='R'+price).jam,price===10);
    for(const id of l.nodeIds){
      assert.deepEqual(nodes[id].stacks,n.stacks,id);
      assert.equal(nodes[id].mode,'ICM',id);
    }
  }
});

test('UTG+1 opens 2bb and calls 8bb from its remaining range, not from all starting hands',()=>{
  assert.deepEqual(rows('wheel',0),[68.26,59.25,49.22,39.02]);
  assert.deepEqual(rows('wheel',1),[21.06,76.96,100,0]);
  for(const t of far){
    const n=at(t,'UTG+1','back');
    assert.deepEqual([n.hands.A5s.reach,n.hands.A9o.reach],[4,12]);
    assert.equal(n.pot+8,22);
  }
  const short=far.map(t=>facing(t,'UTG+1','R10','A9o',h=>h[0]==='A'&&'56789'.includes(h[1])).mass);
  assert.deepEqual(short,[16.05,20.79,11.55,4.49]);
  assert.deepEqual(rows('wheel',2),short);
  const vsA=['A4s','A5s','A6s','A9o'].map(h=>facing(11601,'UTG+1','R10',h,k=>
    k[0]==='A'&&'KQJT'.includes(k[1])).equity);
  assert.deepEqual(rows('wheel',3),vsA);
  assert.deepEqual(rows('wheel',4),[-.00165,.01805,-.01487,-.03959,.14031]);
});

test('HJ sees distinct 9.9 and 10bb ranges, and loses the hands KJs dominates even as AA leaves',()=>{
  const sb=nodes['od-11588-HJ-SB'];
  assert.deepEqual(sb.actions.slice(-2).map(a=>[a.code,a.jam]),[['R9.9',false],['R10',true]]);
  assert.deepEqual(rows('king',0),[.23884,.08948,.00685,-.02288]);
  assert.deepEqual(rows('king',1),[5.99,5.99,1.71,0]);
  const weak=far.map(t=>facing(t,'HJ','R10','KJs',h=>['QJs','JTs','KTs'].includes(h)).mass);
  assert.deepEqual(rows('king',2),weak);
  assert.deepEqual(rows('king',3),[17.59,18.31,23.62,30.61]);
  assert.deepEqual(rows('king',4),['KJs','KQs'].map(h=>facing(11601,'HJ','R10',h,k=>k.startsWith('KQ')).equity));
});

test('a short BB chooses a 15bb shove or a fold, not the opener’s call',()=>{
  for(const p of seats)assert.deepEqual(at(11601,p,'BB').actions.map(a=>a.code),['F','R15']);
  assert.deepEqual(rows('queen',0),[83.46,22.59,12.11]);
  assert.deepEqual(rows('queen',1),[19.94,23.65,34.86,28.55]);
  const joint=[9572,11601].flatMap(t=>['UTG+1','HJ'].map(p=>either(t,p,'R10','AsQd')));
  assert.deepEqual(joint,[24.28,20.07,22.28,24.75]);
  assert.deepEqual(rows('queen',2),joint);
  assert.deepEqual(rows('queen',3),[.00239,-.00134,.0001]);
  assert.deepEqual(rows('queen',4),[100,3.03,0]);
});

test('LJ retains a flat with KQs when BB cannot, and EV uses that option as the baseline',()=>{
  assert.deepEqual(rows('double',0),[97.44,98.83,5.37,4.17]);
  assert.deepEqual(rows('double',1),[94.63,95.83]);
  assert.deepEqual(rows('double',2),[11594,11564].map(t=>either(t,'LJ','R7','KsQs')));
  assert.deepEqual(rows('double',3),[.11221,.05505,-.01086,-.0294]);
  const vsFold=lesson('double').sections[3].chart.insight;
  for(const price of [.2229,.12753]){
    assert.ok(vsFold.includes(price.toFixed(5)),'both shoves beat folding');
  }
  assert.deepEqual(rows('double',4),[3.4,4.17,92.97]);
  for(const t of [11594,11564]){
    assert.equal(at(t,'LJ','BB').actions.some(a=>a.code==='C'),false);
    assert.ok(at(t,'LJ','back').actions.some(a=>a.code==='C'));
  }
});

test('JJ blocks half the KJo and QJo raises but fewer premiums than QQ',()=>{
  assert.deepEqual(rows('sixes',0),[.25,99.19,80.16,0]);
  assert.deepEqual(rows('sixes',1),[9.5,7.7,13.34,5.84]);
  const hands=['55','66','JJ','QQ'];
  assert.deepEqual(rows('sixes',2),hands.map(h=>facing(11617,'LJ','R7',h).equity));
  assert.deepEqual(rows('sixes',3),['66','JJ'].map(h=>facing(11617,'LJ','R7',h,k=>['KJo','QJo'].includes(k)).mass));
  assert.deepEqual(rows('sixes',4),hands.map(h=>either(11617,'LJ','R7',h[0]+'s'+h[1]+'d')));
  assert.deepEqual(rows('sixes',5),[-.0424,.00337,-.09016,.56875]);
});

test('ATs vs all SB raises strengthens but 28bb jam EV and action frequency both fall',()=>{
  assert.deepEqual(rows('ten',0),[36.76,87.84,4.48,0]);
  assert.deepEqual(rows('ten',1),near.map(t=>facing(t,'LJ','R7','ATs').equity));
  assert.deepEqual(rows('ten',2),near.map(t=>facing(t,'LJ','R7','ATs',h=>/^A[3456]o$/.test(h)).mass));
  assert.deepEqual(rows('ten',3),[8.74,12.84,14.28,14.19]);
  assert.deepEqual(rows('ten',4),[.04483,.00867,-.00621,-.02035]);
  assert.deepEqual(rows('ten',5),[-.00621,.06374,.20173]);
  const n=at(11623,'LJ','back');
  assert.deepEqual(n.actions.map(a=>a.code),['F','C','R14','R28']);
  assert.ok(n.hands.ATs.reach<4);
});

test('the article HTML, data and Markdown all preserve the same answers and route',()=>{
  const chapter={list:thirdEarly,name:'三家攻防'};
  for(const lesson of thirdEarly){
    const context={chapter,related:[]};
    const html=readingPage(lesson,context);
    const text=articleText({...context,lesson});
    assert.equal(readerData(lesson).lesson.thirdStudy,lesson.thirdStudy);
    assert.equal(html.match(/data-material="third"/g)?.length,1);
    assert.ok(text.includes('/study/'+lesson.thirdStudy+')'));
    for(const {chart} of lesson.sections){
      assert.ok(chart.insight&&html.includes(chart.insight)&&text.includes(chart.insight),chart.label);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      for(const [key,value] of chart.rows){
        assert.ok(Number.isFinite(value));
        assert.ok(text.includes(key+'　'+value+(chart.unit===' 個百分點'?'%':chart.unit)),key);
      }
    }
  }
});
