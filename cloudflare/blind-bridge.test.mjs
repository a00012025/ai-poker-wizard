import test from 'node:test';
import assert from 'node:assert/strict';
import {blindBridge} from './study/content/core/blind-bridge.js';
import {boardViews} from './study/board-lesson.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

function read(slug){
  const lesson=blindBridge.find(l=>l.id==='core-blind-path-'+slug);
  assert.ok(lesson,slug);
  const charts=lesson.sections.filter(s=>s.chart).map(s=>s.chart.rows.map(([,v])=>v));
  const lens=lesson.sections.find(s=>s.boardLesson)?.boardLesson;
  return {charts,views:lens&&boardViews(lens)};
}

test('KKK distinguishes no pairs for the checking big blind from the small blind with no pairs after limp-calling',()=>{
  const {charts:[pairs,checks,overs,against,raises,ev,mirror]}=read('house');
  assert.deepEqual(pairs,[4.7,0,0,11.4]);
  assert.deepEqual(checks,[6.2,13.2]);
  assert.deepEqual(overs,[36.9,14.7]);
  assert.deepEqual(against,[70.9,97.4]);
  assert.deepEqual(raises,[89.5,0]);
  assert.deepEqual(ev,[.418,-.393]);
  assert.deepEqual(mirror,[0,90.5]);
});

test('in both 8bb pots the graphic shows the small blind who actually bet two rather than the whole preflop range',()=>{
  const {charts:[pre,bets,air,opposite,cost],views}=read('queen');
  assert.deepEqual(pre,[78.5,84,16]);
  assert.deepEqual(bets,[34.3,9.4]);
  assert.deepEqual(air,[20.9,8.4,25.2,38.5]);
  assert.deepEqual(opposite,[72.2,18,1.5]);
  assert.deepEqual(views.BB.averages,['44.8%','46.9%']);
  assert.deepEqual(views.BB.examples.find(x=>x.key==='Qs6c').values,[27.5,35.1]);
  assert.deepEqual(views.SB.examples.find(x=>x.key==='Kd9c').values,[83.5,83.6]);
  assert.deepEqual(cost,[-.295,.09,.013]);
});

test('a 5.95bb flop raise costs another 3.95bb and leads to the two actual 9c turn prices',()=>{
  const {charts:[bet,raise,remaining,equity,call,turn,outs,price]}=read('raise');
  assert.deepEqual(bet,[19.2,30.1]);
  assert.deepEqual(raise,[76.3,91.8]);
  assert.deepEqual(remaining,[74.7,24.9]);
  assert.deepEqual(equity,[30.8,16.1]);
  assert.deepEqual(call,[-.013,.298]);
  assert.deepEqual(turn,[11.1,13.6]);
  assert.deepEqual(outs,[1.9,12.6]);
  assert.deepEqual(price,[1.246,-.897]);
});

test('the most 65o could earn by getting paid on every winning river falls short of both call EVs',()=>{
  const {charts}=read('raise');
  // Exact deal equity with 15.55bb or 10.6bb left. Use neither rounded percentages nor a second copy of our own bet.
  assert.deepEqual(charts[8],[-1.675,.054,-4.542,-3.102]);
});

test('monotone K72 counts only higher flushes after 6s5s is removed and includes both non-all-in raises',()=>{
  const {charts:[pre,flushes,prices,better,draws,raises,ev,nuts]}=read('flush');
  assert.deepEqual(pre,[21.5,0,0,0]);
  assert.deepEqual(flushes,[5.7,7.1,8.8,1.8]);
  assert.deepEqual(prices,[85.5,85,84.9]);
  assert.deepEqual(better,[4.2,3.9,7.5]);
  assert.deepEqual(draws,[28.8,30.1,20.1]);
  assert.deepEqual(raises,[28.4,8.1,0]);
  assert.deepEqual(ev,[-.024,-.016,-.524]);
  assert.deepEqual(nuts,[100,100,100]);
});

test('J53 holds the two flop prices apart and distinguishes a bare ace of hearts from two hearts',()=>{
  const {charts:[pre,high,play,,hearts,other,against,ev]}=read('heart');
  assert.deepEqual(pre,[59.5,40.5,21.2,78.8]);
  assert.deepEqual(high,[4.2,.1,14.4]);
  assert.deepEqual(play,[98.6,99.1,.9]);
  assert.deepEqual(hearts,[2.4,1.1,2.4,2.3]);
  assert.deepEqual(other,[99,1.5,0,.9]);
  assert.deepEqual(against,[25.7,79.3]);
  assert.deepEqual(ev,[.07,-.009,-.149,-.077]);
});

test('on J53 the BB cannot bet hearts 76 after isolating and barely bets 64, but bets 62',()=>{
  const {charts}=read('heart');
  assert.deepEqual(charts[3],[0,.002,.162,.276,.972]);
});

test('J97 compares the two 6bb bets, removing the eights from the bettor before measuring the remaining value and bluffs',()=>{
  const {charts:[pre,premium,weak,against,continuing,call,aces],views}=read('eights');
  assert.deepEqual(pre,[100,99]);
  assert.deepEqual(premium,[21.8,0,3.9,7.7]);
  assert.deepEqual(weak,[2.1,30.4]);
  assert.deepEqual(against,[80.7,15.2,24.3]);
  assert.deepEqual(continuing,[21.7,68.6]);
  assert.deepEqual(views.BB.examples.find(x=>x.key==='8d8c').values,[45.9,50.7]);
  assert.deepEqual(views.BB.examples.find(x=>x.key==='AdAc').values,[76.6,73.5]);
  assert.deepEqual(call,[-.087,1.515]);
  assert.deepEqual(aces,[99.7,0]);
});

test('the comparison controls open a reachable hand in every blind role, including when the hero changes',()=>{
  for(const l of blindBridge){
    const {controls}=lessonStudy(l);
    for(const [i,id] of controls.nodeIds.entries()){
      assert.ok(nodes[id].hands[controls.examples[i]]?.reach>0,id);
    }
  }
});
