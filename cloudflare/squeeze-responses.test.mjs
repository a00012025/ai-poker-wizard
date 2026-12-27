import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {squeezeResponses} from './study/content/core/squeeze-responses.js';

function charts(slug){
  const lesson=squeezeResponses.find(l=>l.id==='core-squeeze-'+slug);
  assert.ok(lesson,slug);
  return lesson.sections.map(s=>s.chart.rows.map(([,value])=>value));
}

test('BB sixes compare the offer on each stack before moving the opener and then the flat caller',()=>{
  const [jam,strong,paid,exposed,smaller,seats]=charts('sixes');
  assert.deepEqual(jam,[-.821,-.541,.546,.421,-.131]);
  assert.deepEqual(strong,[29.91,32.45,11.81,12.17]);
  assert.deepEqual(paid,[100,0,62.5,100]);
  assert.deepEqual(exposed,[-1.453,-4.857,-1.071,-3.139]);
  assert.deepEqual(smaller,[.417,.421,-.009,-.131]);
  assert.deepEqual(seats,[-.603,-.558,-.131,1.496]);
});

test('a squeeze to five retains all six aces and the last caller may continue when the opener cannot',()=>{
  const [gain,aces,eq,first,last,deeper]=charts('five');
  assert.deepEqual(gain,[.562,0,-.002,-.042]);
  assert.deepEqual(aces,[6,2.64,1.98,1.38]);
  assert.deepEqual(eq,[54.98,75.23,68.17,76.89]);
  assert.deepEqual(first,[-.123,.014,-1.049,-.046]);
  assert.deepEqual(last,[.011,-.409,.017,0]);
  assert.deepEqual(deeper,[0,.252,1.703]);
});

test('LJ can jam ATs more often with a lower all-in EV because its flat gives up even more',()=>{
  const [ev,ace,pairs,small,close,depth]=charts('ace-ten');
  assert.deepEqual(ev,[.609,.423,.192,.194]);
  assert.deepEqual(ace,[4.03,6.05]);
  assert.deepEqual(pairs,[5,.64,2.5,1.28]);
  assert.deepEqual(small,[3.27,30.6,2.93]);
  assert.deepEqual(close,[40.02,42.14]);
  assert.deepEqual(depth,[.306,-.068,.194]);
});

test('BTN facing a smaller squeeze compares actual prices, premium pairs, and relative EVs',()=>{
  const [cost,high,eq,change,back,deep]=charts('king-nine');
  assert.deepEqual(cost,[29.56,31.6]);
  assert.deepEqual(high,[37.71,25.15]);
  assert.deepEqual(eq,[34.43,38.03]);
  assert.deepEqual(change,[-.009,.158,.002,-.071]);
  assert.deepEqual(back,[1.561,1.581,1.97,1.864]);
  assert.deepEqual(deep,[-.009,.158,.177,.247]);
});

test('a blind shove changes the dead money, which hands dominate KT, and sensitivity to T9s alone',()=>{
  const [price,ev,kept,eq,reweight]=charts('king-ten');
  assert.deepEqual(price,[45.73,45.95]);
  assert.deepEqual(ev,[-1.99,-.004,-.002,-.257]);
  assert.deepEqual(kept,[3,.46,0,3]);
  assert.deepEqual(eq,[43.85,46.03,45.75,45.83]);
  assert.deepEqual(reweight,[.084,-1.205,1.471]);
});

test('KJs flats the CO open but folds to either 50bb shove after CO folds',()=>{
  const {resolution}=squeezeResponses.find(l=>l.id==='core-squeeze-king-ten');
  const open=nodes['d50-CO-BTN-2'],call=open.actions.findIndex(a=>a.code==='C');
  assert.equal(open.hands.KJs.freq[call],1);
  for(const blind of ['SB','BB']){
    const n=nodes['sq50-CO-BTN-'+blind+'-jam-F'];
    assert.equal(n.actor,'BTN');
    assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
    assert.deepEqual(n.hands.KJs.freq,[1,0]);
    const [fold,take]=n.hands.KJs.ev;
    assert.equal(+(take-fold).toFixed(3),blind==='BB'?-.091:-.328);
  }
  assert.match(resolution,/KJs[^。]*2\.3bb[^。]*[。！].*大盲[^。]*棄牌/);
});

test('nine blinds keep tiny upstream actions distinct from absent branches and from ordinary 14bb play',()=>{
  const [push,open,flat,blocked,deeper,ordinary]=charts('traces');
  assert.deepEqual(push,[.453,-.642]);
  assert.deepEqual(open,[.15,.12,.12,.06]);
  assert.deepEqual(flat,[.06,6.24,62.18]);
  assert.deepEqual(blocked,[.06,.03]);
  assert.deepEqual(deeper,[1.408,2.032,3.239,3.702]);
  assert.deepEqual(ordinary,[2.436,2.942]);
});

test('each replay begins with an available holding at the intended seat in an equal-stack table',()=>{
  for(const l of squeezeResponses){
    const {nodeIds,examples}=lessonStudy(l).controls;
    assert.equal(new Set(nodeIds).size,nodeIds.length);
    assert.equal(examples[0],l.focus);
    for(const [i,id] of nodeIds.entries()){
      const n=nodes[id];
      assert.ok(n.mode==='ChipEV'&&!n.board&&n.stacks.every(s=>s===n.depth),id);
      assert.ok(n.hands[examples[i]]?.reach>0,id+' '+examples[i]);
    }
  }
});
