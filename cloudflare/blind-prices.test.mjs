import test from 'node:test';
import assert from 'node:assert/strict';
import {blindLessons} from './study/content/core/blind-lessons.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';
import {classes} from './study/hand-classes.js';

function series(slug){
  const lesson=blindLessons.find(l=>l.id==='core-bvb-'+slug);
  assert.ok(lesson,slug);
  return lesson.sections.map(({chart})=>chart.rows.map(([,x])=>x));
}

test('raising to four at 12bb changes both prices for QJs: paying to see a flop loses more',()=>{
  const [values,folds,pairs,catchEV,breakEven,neighbors]=series('queen-jack');
  assert.deepEqual(values,[1.902,1.843,1.614,1.652]);
  assert.deepEqual(folds,[55.22,57.08,35.7,36.52]);
  assert.deepEqual(pairs,[41.17,8.38]);
  assert.deepEqual(catchEV,[-.098,.941,-.123,.336]);
  assert.deepEqual(breakEven,[38,37.51,32,33.34]);
  assert.deepEqual(neighbors,[.358,.038,.004]);
});

test('9bb: remove just the cards in BB before counting SB shoves, then change seats to compare JTs',()=>{
  const [sent,blocking,earnings,called,jack,queens]=series('jack-ten');
  assert.deepEqual(sent,[62,15.5,0,0,100]);
  assert.deepEqual(blocking,[46.5,44.3,35.54,43.52]);
  assert.deepEqual(earnings,[1.451,1.436,1.458,1.531]);
  assert.deepEqual(called,[35.21,6.43]);
  assert.deepEqual(jack,[-.497,.096]);
  assert.deepEqual(queens,[-.055,-.093,-.078,0,.124]);
});

test('17bb: a suited and an offsuit KJ remove almost the same folding range but play differently',()=>{
  const [limp,prices,blocks,gaps,invited,showdown,late]=series('king-jack');
  assert.deepEqual(limp,[44.5,21]);
  assert.deepEqual(prices,[2.349,2.286,2.009,2.097]);
  assert.deepEqual(blocks,[61.66,61.76,46.26,46.05]);
  assert.deepEqual(gaps,[-.047,-.063,.01,.01]);
  assert.deepEqual(invited,[.246,-1.111,.351,-.825]);
  assert.deepEqual(showdown,[54.24,38.9,56.38,42.08]);
  assert.deepEqual(late,[.268,.088,-.033,-.001]);
});

test('17bb: K2o barely misses the exact call although the independent two-player check clears 10/35',()=>{
  const [raises,defense,threshold,ev,estimates,inferred]=series('seven-price');
  assert.deepEqual(raises,[13.08,4.65,5.5,34.71]);
  assert.deepEqual(defense,[53.08,14.62,32.3]);
  assert.deepEqual(threshold,[54.55,53.08,53.74]);
  assert.deepEqual(ev,[-.073,-.05,1.209,1.623]);
  assert.deepEqual(estimates,[29.02,29.4,33.12,33.98]);
  assert.deepEqual(inferred,[28.36,28.43,32.03,33.21]);
});

test('80bb: a pair with more showdown equity than a suited connector can have less calling EV',()=>{
  const [values,range,eq,expense,overpair,depth]=series('deep-deuces');
  assert.deepEqual(values,[.808,-.056,.915,.008]);
  assert.deepEqual(range,[20.5,35.32,40.5,15.42]);
  assert.deepEqual(eq,[48.85,51.36,42.57]);
  assert.deepEqual(expense,[13.27,32.79]);
  assert.deepEqual(overpair,[-.056,.008,.367,.217]);
  assert.deepEqual(depth,[-.056,.008,.008,.208]);
});

test('deep reraises separate the value of keeping AJs in a calling range from raising with AJo',()=>{
  const [value,raised,blocks,kept,shoves,called,deeper]=series('deep-ace-jack');
  assert.deepEqual(value,[.04,-.507,.083]);
  assert.deepEqual(raised,[0,59.47,100]);
  assert.deepEqual(blocks,[11.5,11.47,10.33]);
  assert.deepEqual(kept,[66.98,51.98,34.74]);
  assert.deepEqual(shoves,[0,0,100,100,100]);
  assert.deepEqual(called,[-4.879,7.056,6.056]);
  assert.deepEqual(deeper,[0,53.92]);
});

test('100bb AJs clears 81/201, but losing suitedness or removing just the A4s shoves reverses the call',()=>{
  const equity=series('deep-ace-jack')[7];
  assert.deepEqual(equity,[40.3,40.82,40.77,36.74,37.63]);
  const {actions,mass,hands}=nodes['br-c100-SB-C-R6.5-R19'];
  const reached=classes.filter((_,i)=>mass[i]>0);
  const jam=actions.findIndex(a=>a.jam);
  const shoving=reached.filter(h=>hands[h].freq[jam]>0);
  assert.deepEqual(shoving.sort(),['99','A4s','A5s','A7s','AKo','AQo','JJ','QQ']);
  const {chart}=blindLessons.find(l=>l.id==='core-bvb-deep-ace-jack').sections[7];
  assert.ok(chart.insight.includes(shoving.length+' 種'),chart.insight);
});

test('a seat change in a blind price lesson opens the specified live holding at the correct decision',()=>{
  const section=blindLessons.slice(blindLessons.findIndex(l=>l.id==='core-bvb-limp-back')+1,
    blindLessons.findIndex(l=>l.id==='core-bvb-reopen'));
  assert.deepEqual(section.map(l=>l.id.slice('core-bvb-'.length)),[
    'queen-jack','jack-ten','king-jack','seven-price','limp-kq','limp-nine',
    'limp-ace-king','deep-deuces','deep-ace-jack',
  ]);
  for(const l of section){
    const {nodeIds,examples}=lessonStudy(l).controls;
    assert.equal(new Set(nodeIds).size,nodeIds.length);
    for(const [i,id] of nodeIds.entries()){
      assert.equal(examples[i],l.focusByNode?.[id]??l.focus);
      assert.ok(nodes[id].hands[examples[i]]?.reach>0,id+' '+examples[i]);
    }
  }
});
