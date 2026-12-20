import assert from 'node:assert/strict';
import test from 'node:test';
import {points,distribution} from './study/spectrum.js';
import {handClass} from './study/hand-classes.js';
import {equityTrail,sceneChoices} from './study/equity-lines.js';
import data from './study/equity.json' with {type:'json'};

test('percentiles measure range mass, including tied equites with different reach',()=>{
  const p=points([['AsAc',15,10],['AhAd',15,20],['QcJc',90,70]]);
  assert.deepEqual(p.map(x=>x.x),[.05,.2,.65]);
  assert.equal(handClass('2hAs'),'A2o');
  assert.equal(handClass('7cTc'),'T7s');
  assert.equal(handClass('AhAc'),'AA');
  const d=distribution(p);
  assert.equal(d[1],.3);
  assert.equal(d[9],.7);
});

test('range curves distinguish board effects on the same holding and respect card removal',()=>{
  const byBoard=board=>points(data['c30-BTN-'+board].players.BTN.rows);
  assert.ok(byBoard('Ad6s2h').find(x=>x.combo==='QhQd').eq>byBoard('7d6c5c').find(x=>x.combo==='QhQd').eq);
  assert.ok(!byBoard('Ad6s2h').some(x=>x.combo.includes('Ad')));
});

test('changing position or depth keeps an available runout and offers only boards on that line',()=>{
  const active='c30-BTN-7d6c5c9c';
  const {matches,cards:boards}=sceneChoices(active);
  assert.equal(new Set(matches.map(m=>m.label)).size,matches.length);
  assert.ok(matches.some(m=>m.id===active));
  assert.ok(matches.some(m=>m.id==='c30-BB3-7d6c5c9c'));
  // A 20bb continuation now exists on 9c. Kd is still 30bb-only and
  // should fall back to the same flop when switching the stack.
  const other='c20-BTN-7d6c5c-XB-C-9c';
  assert.ok(matches.some(m=>m.id===other));
  assert.equal(data[other].board,data[active].board);
  assert.ok(sceneChoices('c30-BTN-7d6c5cKd').matches.some(m=>m.id==='c20-BTN-7d6c5c'));
  assert.ok(!boards.some(b=>b.id==='c30-BB3-7d6c5c9c'));
  assert.ok(boards.some(b=>b.id==='c30-BTN-7d6c5cKd'));
  assert.equal(new Set(boards.map(b=>b.label)).size,boards.length);
  const reachable=new Set(matches.map(m=>m.id));
  for(const id of reachable){
    const {cards,lanes}=sceneChoices(id);
    const {steps,branches}=equityTrail(id,'QQ',0);
    for(const choice of [...cards,...lanes,...steps,...branches])reachable.add(choice.id);
  }
  assert.deepEqual(reachable,new Set(Object.keys(data)));
});

test('the hand readout weights blocked combinations inside the selected band and distinguishes suits',async()=>{
  const {equityInsight}=await import('./study/spectrum.js');
  const mono='c30-BTN-Ks7s2s';
  const note=equityInsight(mono,'QQ',80);
  // 9.518 of BB’s 46.764 reach units at 80%+ contain Qs or Qc. None contain Qh or Qc.
  assert.match(note,/BB.*80%/);
  assert.match(note,/Q♠️Q☘️.*20%.*Q❤️Q☘️/);
  assert.match(note,/聽花|同花/);
  assert.match(equityInsight(mono,'QQ','75','0','QsQh'),/Q♠️Q❤️.*14%/);
  assert.doesNotMatch(equityInsight('c30-BTN-Ks7d2h','QQ',80),/聽花|20%/);
  assert.match(equityInsight('c30-BTN-7d6c5c','QQ',80),/98o|43o/);
});

test('a blocked range can disappear, an empty band and an absent hand must not imply zero equity',async()=>{
  const {equityInsight}=await import('./study/spectrum.js');
  const quads=equityInsight('c30-BTN-QhQd6h','QQ',80);
  assert.match(quads,/全[部擋]|100%/);
  for(const [key,cut] of [['QQ',0],['QQ',100],['22',80]]){
    const note=equityInsight('c30-BTN-KhKdKc',key,cut);
    assert.ok(note?.length);
    assert.doesNotMatch(note,/NaN|undefined|Infinity/);
    if(key==='22')assert.match(note,/樣本|沒[有到]/);
  }
});

test('the readout separates range equity from the reach above the cutoff, and removal from relative share',async()=>{
  const {equityInsight}=await import('./study/spectrum.js');
  // Average equity is 49.8/50.2. BTN still has far more of the top band.
  const hiddenEdge=equityInsight('f80-co-btn-7d6c5c','QQ',80);
  assert.match(hiddenEdge,/BTN.*15\.2%.*CO.*0\.7%/);
  assert.match(hiddenEdge,/QQ/);
  // Some strong hands are blocked but so are many more weak ones.
  // Rounding individual hands to whole percentages used to put 79.x into the 80% band.
  const rainbow=cut=>equityInsight('c30-BTN-Ks7d2h','QQ',cut);
  assert.match(rainbow(79),/14\.0%.*15\.0%/);
  assert.match(rainbow(80),/不到一個百分點/);
});

test('on a double two-tone turn, diamonds and clubs can both have a flush draw',async()=>{
  const {equityInsight}=await import('./study/spectrum.js');
  const note=equityInsight('c30-BTN-7d6c5cKd','T4s',80);
  assert.match(note,/T🔷4🔷.*T☘️4☘️/);
  assert.match(note,/兩組.*聽花/);
});
