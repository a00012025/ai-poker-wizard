import test from 'node:test';
import assert from 'node:assert/strict';
import {core} from './study/catalog.js';
import nodes from './study/data.js';
import {approachState} from './study/approach-model.js';
import {lessonExample,lessonSequence} from './study/learning.js';

const branches=['rfi','short_rfi','open','bb','threebet','squeeze','bvb_preflop'];
const bubbleLessons=core.filter(l=>l.id.startsWith('core-bubble-'));
const lesson=key=>bubbleLessons.find(l=>l.id==='core-bubble-'+key);
const values=(key,i)=>lesson(key).sections[i].chart.rows.map(([,value])=>value);

test('the bubble course follows both sides of each of the seven preflop decisions',()=>{
  for(const key of branches){
    const lessons=bubbleLessons.filter(l=>l.topic==='icm_'+key);
    assert.ok(lessons.length>=2,key);
    assert.equal(new Set(lessons.map(l=>l.nodeIds[0])).size,lessons.length,key);
    const modes=new Set(lessons.flatMap(l=>l.nodeIds.map(id=>nodes[id].mode)));
    assert.ok(modes.has('ChipEV')&&modes.has('ICM'),key);
  }
});

test('bubble comparisons land on a dealt hand and an actual matching replay in both periods',()=>{
  for(const l of bubbleLessons){
    const group=lessonSequence(l).map(id=>nodes[id]);
    const example=lessonExample(l,group);
    for(const node of group)assert.ok(node.hands[example(node)]?.reach>0,l.id+' '+node.actor);
    assert.equal(example(group[0]),l.focus,l.id);
    if(!l.approachStudy)continue;
    const state=approachState(l.approachStudy.split('/'));
    assert.equal(state?.hand,l.focus,l.id);
    for(const p of [state.current,state.reference]){
      assert.ok(l.nodeIds.includes(p.id),l.id+' '+p.id);
      assert.ok(p.node.hands[l.focus]?.reach>0,l.id);
    }
  }
});

test('the opening comparison separates a seat-wide frequency from 98s at the next two positions',()=>{
  assert.deepEqual(values('early',0),[18.6,16.67,17.18,17.48,17.58]);
  assert.deepEqual(values('early',3),[0,34.9,100,100]);
});

test('the second opening case keeps the same seat while reversing coverage',()=>{
  assert.deepEqual(values('captain',0),[18.19,19.94,24.95,29.97,34.86]);
  assert.deepEqual(values('captain',1),[20.94,19.41,16.55,14.19,12.85]);
});

test('effective shoves stop at the largest live opponent and keep the 14.9bb raise separate',()=>{
  assert.deepEqual(values('deuces',0),[10.53,.25,.68,9.64,19.96]);
  assert.deepEqual(values('deuces',1),[100,0,1.82,100,100]);
  assert.deepEqual(values('wheel',0),[.43,23.58,75.25,100,100]);
  assert.deepEqual(values('wheel',1),[100,100,62.62,100,100]);
});

test('the opener faces different ranges after a small open and after jamming',()=>{
  assert.deepEqual(values('deuces',3),[49.65,64.1,39.64,42.35]);
  assert.deepEqual(values('wheel',2),[63.32,38.12,60.06,35.47]);
});

test('the small blind keeps a non-shoving value range and the caller starts with the opener’s cards',()=>{
  assert.deepEqual(values('ace-four',0),[12.6,6.21,8.13,11.7,18.1]);
  assert.deepEqual(values('ace-four',2),[3.98,3.07,11.78,0]);
  assert.deepEqual(values('ace-four',3),[0,100,96.01,.01]);
});

test('after a 2bb CO open the BTN gradually moves AKo into the 4.5bb raise',()=>{
  assert.deepEqual(values('invite',0),[3.69,5.16,5.79,8.3,10.34]);
  assert.deepEqual(values('invite',1),[7.65,8.63,32.06,76.19,95.99]);
});

test('the same 2bb HJ price keeps its 30bb control distinct from the covered 15bb blind',()=>{
  assert.deepEqual(values('one-blind',0),[68.94,51.1,54.28,62.03,68.69]);
  assert.deepEqual(values('one-blind',1),[70.46,47.11,22.04,11.54,11.27]);
  assert.deepEqual(values('one-blind',3),[-.00035,.08951,-.05509,.0313]);
  assert.equal(lesson('one-blind').sections[3].chart.unit.trim(),'GTOW EV');
});

test('the 15bb big blind calls different shoves at the same price, after private-card removal',()=>{
  assert.deepEqual(values('nine',0),[100,8.51,.03,.05,0]);
  assert.deepEqual(values('nine',1),[12.68,15.21]);
  assert.deepEqual(values('nine',2),[58.74,60.89,60.39,61.74]);
});

test('the BTN shove example uses all six folds and separates winning from splitting the pot',()=>{
  const l=lesson('nine'),bb=nodes['t11601-BB-BTN-jam'];
  const line=bb.line[0].split('-');
  const folds=line.flatMap((action,i)=>action==='F'?[line.slice(0,i).join('-')]:[]);
  const sources=l.nodeIds.map(id=>nodes[id]).filter(n=>n.gametype===bb.gametype&&folds.includes(n.line[0]));
  assert.deepEqual(sources.map(n=>n.line[0]).sort(),folds.sort());
  for(const n of sources){
    assert.deepEqual(n.stacks,bb.stacks);
    const fold=n.actions.findIndex(a=>a.code==='F');
    assert.equal(n.hands.AKo.freq[fold],0);
    assert.equal(n.hands['72o'].freq[fold],1);
  }
  const [won77,wonA,tied77,tiedA,lost77,lostA]=values('nine',5);
  assert.equal(won77+tied77+lost77,1000);
  assert.equal(wonA+tiedA+lostA,1000);
  assert.deepEqual([wonA-won77,tiedA-tied77,lostA-lost77],[5,26,-31]);
  assert.deepEqual(values('nine',4),[-2.9,1.8]);
  assert.deepEqual(['77','A9o'].map(h=>bb.hands[h].ev[1]),[-.14238,.15459]);
});

test('the BTN facing an SB 3bet is separate from how often the SB will call its 4bet',()=>{
  assert.deepEqual(values('queen-jack',0),[47.76,16.26,14.14,17.75,28.94]);
  assert.deepEqual(values('queen-jack',1),[94.51,59.19,0,0]);
  assert.deepEqual(values('queen-jack',2),[53.93,40.06,32.27,28.82,27.59]);
  assert.deepEqual(values('queen-jack',3),[.00903,.00378,-.05601,-.04752]);
});

test('equal and close-stack tables both offer 10bb but differ in the response to QQ',()=>{
  assert.deepEqual(values('pair-ladder',0),[100,83.82,22.79,51.95,0]);
  assert.deepEqual(values('pair-ladder',1),[.0163,-.05731,.0971,-.11578]);
  assert.deepEqual(values('pair-ladder',3),[41.41,48.87]);
});

test('the extra caller reverses the direction of SB shoves between equal and short blinds',()=>{
  assert.deepEqual(values('middle-pairs',1),[7.26,11.17,0,8.61]);
  assert.deepEqual(values('sevens',1),[18.91,14.63,16.62,10.05]);
});

test('when BB and CO fold to a squeeze the button keeps only the original flats unblocked by SB',()=>{
  assert.deepEqual(values('sevens',2),[-.2054,.28221]);
  assert.deepEqual(values('sevens',4),[32.66,26.89]);
  assert.deepEqual(values('middle-pairs',2),[41.47,45.86,49.38,57.92]);
});

test('a limp-reraise cannot use more combinations than the SB kept in its limp',()=>{
  assert.deepEqual(values('traps',0),[54.85,56.38,67.37,81.06,83.44]);
  assert.deepEqual(values('traps',1),[0,1.64,83.36,97.21,95.26]);
  assert.deepEqual(values('traps',2),[5.72,0,4.4,0]);
  assert.deepEqual(values('traps',3),[3.18,.82,.81]);
});

test('a blind may shove against the 2.25bb raise yet fold facing the full 10bb',()=>{
  assert.deepEqual(values('short-blind',0),[26.18,.92,.07,.04,.08]);
  assert.deepEqual(values('short-blind',1),[50.31,100,.54,23.9]);
  assert.deepEqual(values('short-blind',2),[44.69,37.41,29.48,23.68,17.05]);
  assert.deepEqual(values('short-blind',3),[79.6,0,96.33,0]);
});

test('the opening replays preserve the named stage and the 10bb price before comparisons',()=>{
  for(const [id,actor,depth,price] of [
    ['one-blind','BB',15,'R2'],['pair-ladder','BTN',30,'R10'],['traps','SB',30,null],
  ]){
    const n=nodes[lessonSequence(lesson(id))[0]];
    assert.deepEqual([n.stage,n.actor,n.depth],['BUBBLE152PT',actor,depth],id);
    if(price)assert.equal(n.line[0].split('-').filter(x=>x!=='F').at(-1),price);
  }
});
