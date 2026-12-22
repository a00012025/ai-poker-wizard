import assert from 'node:assert/strict';
import test from 'node:test';
import {approachNearEarly} from './study/content/icm/approach-near-early.js';
import {approachNearLate} from './study/content/icm/approach-near-late.js';
import {approachEvenLate} from './study/content/icm/approach-even-late.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {classSize,handClass,handFrequency,ranks} from './study/hand-classes.js';

const pct=x=>+(100*x).toFixed(2);
function read(name){
  const lesson=[...approachNearEarly,...approachNearLate,...approachEvenLate].find(x=>x.id==='approach-'+name);
  const {controls:{nodeIds,examples}}=lessonStudy(lesson);
  return {
    series:i=>lesson.sections[i]?.chart.rows.map(row=>row[1]),
    first:nodeIds[0],
    pick(id,hand){
      const i=nodeIds.indexOf(id);
      assert.ok(i>=0,id);
      assert.equal(examples[i],hand,id);
      return nodes[id];
    },
  };
}

// Independent check against a direct deal of all physical card pairs.
// Weight a hand by its own reach in this betting line exactly once.
function deal(bb,opener,hero){
  const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s)).filter(c=>!hero.includes(c));
  function hands(n){
    const out=[],fold=n.actions.findIndex(a=>a.code==='F');
    for(let i=1;i<50;i++)for(let j=0;j<i;j++){
      const h=handClass(deck[i]+deck[j]),v=n.hands[h];
      if(!v?.reach)continue;
      out.push({i,j,p:v.reach/classSize(h),f:handFrequency(h,v)[fold]});
    }
    return out;
  }
  let all=0,bbFold=0,both=0;
  const replies=hands(opener);
  for(const a of hands(bb))for(const b of replies){
    if(a.i===b.i||a.i===b.j||a.j===b.i||a.j===b.j)continue;
    const p=a.p*b.p;
    all+=p;
    bbFold+=p*a.f;
    both+=p*a.f*b.f;
  }
  return [pct(bbFold/all),pct(both/bbFold),pct(both/all)];
}

test('JJ starts at 160 players, then compares two positions facing 2bb with a 4bb raise available',()=>{
  const {first,series,pick}=read('near-early-jacks');
  assert.equal(first,'od-11623-UTG-UTG+1');
  assert.equal(nodes[first].hands.JJ.freq[0],.7854);
  for(const p of ['UTG+1','LJ']){
    const n=pick('od-10246-UTG-'+p,'JJ');
    assert.equal(n.actions[2].code,'R4');
    assert.equal(n.actions.at(-1).jam,true);
  }
  assert.deepEqual(series(5),[-.08201,.19951,.0723,.2683]);
});

test('JTs opens on the actual 18% asymmetric table and reverses its trend at equal stacks',()=>{
  const {series,first,pick}=read('near-late-button');
  assert.equal(first,'od-10246-CO-BTN');
  for(const t of [9648,10237]){
    const n=pick('od-'+t+'-CO-BTN','JTs');
    assert.deepEqual(n.stacks,Array(8).fill(30));
    assert.equal(n.line[0],'F-F-F-F-R2');
  }
  assert.deepEqual(series(5),[42.17,97.75,73.34,3.54]);
});

test('A6o blocks a non-all-in 66 four-bet more often than a shove in the uneven solution',()=>{
  const {series,pick}=read('near-late-kicker');
  const equal=pick('fu-9648-cold-CO','66'),covered=pick('fu-9765-cold-CO','66');
  assert.deepEqual([equal.pot,covered.pot],[10,10.5]);
  assert.equal(covered.hands['55'].freq.at(-1),1);
  assert.deepEqual(covered.hands['66'].freq.slice(-2),[.5588,.4272]);
  assert.deepEqual(series(5),[49.62,32.67,17.68,89.14]);
  assert.deepEqual(series(6),[27.58,27.65,27.01,27.45]);
});

test('the QJs comparison uses the actual BB and CO after a jam, never the small 3bet branch',()=>{
  const {series,pick}=read('near-late-queen');
  // The chip solution reports 4.0004 combinations after rounding.
  assert.equal(pick('cold-7979-CO-SB','QJs').hands.QJs.reach,4.0004);
  assert.deepEqual(series(5),[pct(.9938/1.0001),20.54,99.97,3.09]);
  const frequencies=[7979,8011,9648,9765].map(t=>{
    const reply=pick('cold-'+t+'-CO-jam-back','AJo');
    const blind=pick(reply.parent,'88');
    assert.equal(reply.line[0],blind.line[0]+'-F');
    assert.equal(nodes[blind.parent].actions.find(a=>a.code===blind.line[0].split('-').at(-1)).jam,true);
    return deal(blind,reply,'QsJs')[2];
  });
  assert.deepEqual(series(6),frequencies);
});

test('the 55 opponent in the 44 lesson calls 5bb but folds to the effective 32bb shove',()=>{
  const {pick}=read('near-late-fours');
  const small=pick('cold-10246-BTN-back','55');
  const jam=pick('cold-10246-BTN-jam-back','55');
  const reraised=pick('cold-10246-BTN-catch','66');
  assert.deepEqual([small.line[0],jam.line[0]],['F-F-F-F-F-R2-R5-F','F-F-F-F-F-R2-R34-F']);
  assert.deepEqual(small.hands['55'].freq,[0,.9372,0,.0628]);
  assert.deepEqual(jam.hands['55'].freq,[1,0]);
  assert.equal(reraised.parent,'cold-10246-BTN-back');
  assert.deepEqual(reraised.hands['66'].freq,[1,0]);
});

test('44 faces different callers even when the small blind covers both rivals',()=>{
  const {series,pick}=read('near-late-fours');
  const folds=[11594,11623,11564,11617].map(t=>{
    const opener=pick('cold-'+t+'-BTN-jam-back','88');
    const bb=pick(opener.parent,'88');
    assert.equal(bb.pot,bb.depth+4);
    return deal(bb,opener,'4s4d')[2];
  });
  assert.deepEqual(series(5),[67.89,66.52,62.7,.33]);
  assert.deepEqual(series(6),folds);
});

test('K9o needs two folds and 61.71% after one fold cannot be credited as immediate wins',()=>{
  const {first,series,pick}=read('near-late-king');
  assert.equal(first,'cold-11617-BTN-SB');
  const cases=[11594,11623,11564,11617].map(t=>{
    const reply=pick('cold-'+t+'-BTN-back','KTo'),bb=pick(reply.parent,'99');
    return deal(bb,reply,'Ks9h');
  });
  assert.deepEqual(series(5),cases.at(-1));
  assert.deepEqual(series(6),cases.map(row=>row[2]));
  const [,afterBB,both]=cases.at(-1);
  assert.ok(afterBB>100*6.5/11&&both<100*6.5/11);
});

test('KQs moves from jamming to flatting in one solution, from a small 3bet to jamming in another',()=>{
  const {series,pick}=read('even-late-king-queen');
  assert.equal(pick('cold-9765-CO-SB','KQs').hands.KQs.freq[2],.9392);
  assert.equal(pick('od-10246-CO-SB','KQs').hands.KQs.freq[3],.9977);
  assert.deepEqual(series(7),[99.82,6.08,27.07,99.77]);
});
