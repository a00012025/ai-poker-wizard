import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import panels from './study/third.json' with {type:'json'};
import showdown from './study/showdown.json' with {type:'json'};
import {classes} from './study/hand-classes.js';
import {thirdIds,thirdText} from './study/third.js';
import {readingPage,readerData} from './study/reader.js';
import {thirdEighteen} from './study/content/icm/third-eighteen.js';

const lesson=name=>thirdEighteen.find(l=>l.id==='third-eighteen-'+name);
const rows=(name,i)=>lesson(name).sections[i].chart.rows.map(([,x])=>x);
const at=(table,slot)=>nodes[panels[table][slot]||'cold-'+table+'-'+slot];
const rounded=(x,d=2)=>+x.toFixed(d);

// Count the legal suits against a concrete hand, independently of the
// opposition module. A second action can only use the surviving first bet.
function facing(n,hand,action,include=()=>true){
  const cards=[hand[0]+'s',hand[1]+(hand[2]==='s'?'s':'d')];
  const i=n.actions.findIndex(a=>a.code===action);
  assert.ok(i>=0);
  let mass=0,value=0;
  for(const [other,{reach,freq}] of Object.entries(n.hands)){
    if(!include(other))continue;
    let count=0,legal=0;
    for(const x of 'shdc')for(const y of 'shdc'){
      if(other.length===2?x>=y:other[2]==='s'?x!==y:x===y)continue;
      count++;
      if(!cards.includes(other[0]+x)&&!cards.includes(other[1]+y))legal++;
    }
    const weight=reach*legal/count*freq[i]/freq.reduce((a,b)=>a+b,0);
    mass+=weight;
    value+=weight*showdown.matrix[classes.indexOf(hand)][classes.indexOf(other)]/10000;
  }
  return {mass:rounded(mass),equity:mass?rounded(100*value/mass):null};
}

test('third-player paths preserve the price, acting seat, table and selected hand',()=>{
  for(const [key,l,r,hand,actor,line,pot] of [
    ['split','cold-10237-UTG-jam-back','cold-10237-CO-jam-back','QQ','UTG','R2-F-F-F-F-F-R30-F',34],
    ['jacks','cold-10237-CO-back','cold-11594-CO-back','KJs','CO','F-F-F-F-R2-F-R6-F',10],
    ['cover','od-10246-CO-SB','cold-11623-CO-SB','KQs','SB','F-F-F-F-R2-F',4.5],
    ['isolate','cold-9524-CO-BB','cold-9524-BTN-BB','ATo','BB','F-F-F-F-R2-F-R10',14],
    ['queen','cold-9524-CO-back','cold-11588-CO-back','QJo','CO','F-F-F-F-R2-F-R10-F',14],
  ]){
    const a=lesson(key);
    assert.equal(a.focus,hand);
    assert.deepEqual(a.nodeIds.slice(0,2),[l,r]);
    assert.deepEqual(thirdIds(a.thirdStudy.split('/')),[l,r]);
    assert.equal(a.thirdStudy.split('/')[3],hand);
    assert.deepEqual([nodes[l].actor,nodes[l].line[0],nodes[l].pot],[actor,line,pot]);
    assert.equal(nodes[l].stage,'BUBBLE180PT');
    for(const id of a.nodeIds){
      assert.equal(nodes[id].mode,'ICM',id);
      assert.deepEqual(nodes[id].stacks,nodes[l].stacks,id);
    }
  }
  // Downstream comparisons cannot cross the 6.5bb / 6bb / 5bb branches.
  assert.deepEqual(thirdIds('third/10237/UTG-back/QQ/model/9648'.split('/')),[]);
  assert.deepEqual(thirdIds('third/10246/CO-catch/AJs/model/9765'.split('/')),[]);
});

test('equal stacks: the higher showdown equity need not be the better tournament call',()=>{
  assert.deepEqual([9648,10237,11594].map(t=>at(t,'UTG-SB').actions[2].code),['R6.5','R6','R7']);
  assert.deepEqual(rows('split',0),[.97,67.37,.25]);
  assert.deepEqual(rows('split',1),[49.54,33.72,99.15,100]);
  const equity=['UTG','CO'].flatMap(s=>['QQ','AKo'].map(h=>facing(at(10237,s+'-SB'),h,'R30').equity));
  assert.deepEqual(equity,[58.42,51.49,68.11,67.15]);
  assert.deepEqual(rows('split',2),equity);
  const weights=['QQ','AKo'].flatMap(h=>[true,false].map(mirror=>
    facing(at(10237,'UTG-SB'),h,'R30',k=>(k==='AKo')===mirror).mass));
  assert.deepEqual(weights,[8.08,.99,4.72,.81]);
  assert.deepEqual(rows('split',3),weights);
  assert.deepEqual(rows('split',4),[-.13484,.83952,1.75136,2.49322]);
  const seats=['UTG','CO','BTN'];
  assert.deepEqual(rows('split',5),seats.map(s=>facing(at(10237,s+'-SB'),'AQs','R30').equity));
  assert.deepEqual(seats.map(s=>at(10237,s+'-jam-back').hands.AQs.freq[1]),[0,1,1]);
});

test('a repeated 6bb price leaves CO the option to flat while BB must raise or fold',()=>{
  for(const table of [9648,10237,11594]){
    assert.deepEqual(at(table,'CO-BB').actions.map(a=>a.code),['F','R12','R30']);
    assert.deepEqual(at(table,'CO-back').actions.map(a=>a.code),['F','C','R12','R30']);
    assert.equal(at(table,'CO-catch').pot,38);
  }
  assert.deepEqual(rows('jacks',0),[99.99,98.68,3.76]);
  const sb=at(10237,'CO-SB'),catcher=at(10237,'CO-catch');
  assert.deepEqual(rows('jacks',1),['AJs','KJs'].flatMap(h=>[
    facing(sb,h,'R6').equity,facing(catcher,h,'C').equity]));
  assert.deepEqual(rows('jacks',2),['AJo','KQo','A5o','QJo'].map(h=>
    facing(catcher,'KJs','F',other=>other===h).mass));
  const seats=['UTG','CO','BTN'];
  const calls=seats.map(s=>at(10237,s+'-catch'));
  assert.ok(calls.every(n=>n.pot===38&&n.line[0].endsWith('-R6-F-R30')));
  assert.deepEqual(calls.map(n=>n.hands.AJo.freq[1]),[0,0,.7852]);
  assert.deepEqual(rows('jacks',3),[-1.00178,-.35978,.00338]);
  assert.deepEqual(seats.map(s=>facing(at(10237,s+'-back'),'AJo','R30',k=>k==='KJo').mass),[0,.26,4.05]);
  assert.deepEqual(rows('jacks',4),[96.99,98.68,99.98,0]);
  const diffs=[10237,11594].flatMap(k=>{
    const [fold,,push]=at(k,'CO-BB').hands.KJs.ev;
    const [,call,,jam]=at(k,'CO-back').hands.KJs.ev;
    return [rounded(push-fold,5),rounded(jam-call,5)];
  });
  assert.deepEqual(diffs,[.0149,.02222,-.04205,-.02244]);
  assert.deepEqual(rows('jacks',5),diffs);
});

test('the 34bb shove is capped at 24bb after BB folds, but the caller after raising to 5bb pays 19bb',()=>{
  const jam=at(10246,'CO-jam-back'),catcher=at(10246,'CO-catch');
  assert.deepEqual([jam.line[0],catcher.line[0]],['F-F-F-F-R2-F-R34-F','F-F-F-F-R2-F-R5-F-R24']);
  assert.equal(jam.pot+22-(34-24),50);
  assert.equal(catcher.pot+19,50);
  assert.deepEqual(rows('cover',0),[6.08,99.77,11.11]);
  assert.equal(catcher.hands.KQs,undefined);
  const weights=[9765,10246,11623].map(k=>{
    const sb=at(k,'CO-SB'),catcher=at(k,'CO-catch');
    const h=catcher.hands.AJs;
    assert.equal(h.reach,rounded(4*sb.hands.AJs.freq[2],4));
    return rounded(h.reach*h.freq[1]);
  });
  assert.deepEqual(rows('cover',1),weights);
  assert.deepEqual(rows('cover',2),[10.11,52.86,0,100]);
  assert.deepEqual(rows('cover',3),['KQs','AJs'].flatMap(h=>[
    facing(jam,h,'C').equity,facing(at(10246,'CO-back'),h,'R24').equity]));
  assert.deepEqual(rows('cover',4),[.01816,-.02412,.00846,-.01211]);
});

test('15bb blind: 10bb shove, 15bb squeeze and 2bb opening subsets keep three different denominators',()=>{
  const seats=['UTG','CO','BTN'];
  for(const s of seats){
    const b=at(9524,s+'-BB');
    assert.equal(b.pot,14);
    assert.deepEqual(b.actions.map(a=>a.code),['F','R15']);
  }
  assert.deepEqual(rows('isolate',0),[0,29.45,100]);
  assert.deepEqual(rows('isolate',1),seats.map(s=>facing(at(9524,s+'-SB'),'ATo','R10').equity));
  assert.deepEqual(rows('isolate',2),seats.map(s=>facing(at(9524,s+'-SB'),'ATo','R10',h=>/^A[2-9]o$/.test(h)).mass));
  assert.deepEqual(rows('isolate',3),['AQo','AJo'].flatMap(h=>['CO','BTN'].map(s=>
    facing(at(9524,s),'ATo','R2',k=>k===h).mass)));
  assert.deepEqual(rows('isolate',3),[9,1.58,9,9]);
  assert.deepEqual(rows('isolate',4),[.11011,-.00544,-.15135,-.21204]);
});

test('the 160-left call is weighted by the surviving min-opens; the tiny 152-left arrival is not a fold',()=>{
  const tables=[9572,9524,11588,11601];
  assert.deepEqual(rows('queen',0),[69.33,58.05,45.63,31.01]);
  assert.deepEqual(rows('queen',1),tables.slice(0,3).map(k=>{
    const opener=at(k,'CO').hands.QJo,call=at(k,'CO-back').hands.QJo;
    assert.equal(call.reach,rounded(12*opener.freq[1],4));
    return rounded(call.reach*call.freq[1]);
  }));
  assert.deepEqual(rows('queen',1),[.01,5.72,5.17]);
  assert.deepEqual(rows('queen',2),[.06259,-.00005,-.04149,-.0413]);
  assert.deepEqual(rows('queen',3),tables.slice(0,3).map(t=>facing(at(t,'CO-SB'),'QJo','R10').equity));
  assert.equal(at(11588,'CO-back').line[0],'F-F-F-F-R2-F-R10-F');
  assert.deepEqual(at(11588,'CO-SB').actions.slice(-2).map(a=>[a.code,a.jam]),[['R9.9',false],['R10',true]]);
  assert.deepEqual(rows('queen',4),[12,12,5.17,.03,0]);
  assert.equal(at(11601,'CO').hands.QJo.freq[1],.0029);
  assert.equal(at(11601,'CO-back').hands.QJo,undefined);
});

test('each reader renders its chart data, embeds one matching tool and has a readable Markdown comparison',()=>{
  assert.equal(thirdEighteen.length,5);
  const chapter={list:thirdEighteen,name:'三家攻防'};
  for(const article of thirdEighteen){
    const html=readingPage(article,{chapter,related:[]});
    const payload=readerData(article).lesson;
    assert.equal(html.match(/data-material="third"/g)?.length,1);
    assert.equal(payload.thirdStudy,article.thirdStudy);
    const text=thirdText(payload.thirdStudy.split('/'));
    assert.ok(text.includes('/study/'+article.thirdStudy+')'));
    assert.ok(text.includes(article.focus));
    for(const {chart} of article.sections){
      assert.ok(chart.insight&&html.includes(chart.insight),chart.label);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([,v])=>Number.isFinite(v)));
    }
  }
});
