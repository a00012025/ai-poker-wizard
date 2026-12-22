import test from 'node:test';
import assert from 'node:assert/strict';
import {defenceLessons} from './study/content/core/defence-lessons.js';
import nodes from './study/data.js';
import {lessonExample,lessonSequence} from './study/learning.js';

const figures=slug=>defenceLessons.find(l=>l.id==='core-defence-'+slug)
  .sections.map(s=>s.chart.rows.map(([,value])=>value));

test('each additional chapter can replay its example and render its chart after the setup',()=>{
  assert.deepEqual(Object.fromEntries(['open','bb','threebet','squeeze'].map(topic=>
    [topic,defenceLessons.filter(l=>l.topic===topic).length])),{open:4,bb:3,threebet:4,squeeze:3});
  assert.equal(new Set(defenceLessons.map(l=>l.id)).size,defenceLessons.length);
  for(const lesson of defenceLessons){
    const group=lessonSequence(lesson).map(id=>nodes[id]);
    const example=lessonExample(lesson,group);
    assert.equal(example(group[0]),lesson.focus,lesson.id);
    for(const n of group){
      assert.equal(n.mode,'ChipEV');
      assert.ok(!n.board&&new Set(n.stacks).size===1,lesson.id);
      assert.ok(n.hands[example(n)]?.reach>0,lesson.id+' '+example(n));
    }
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get,lesson.id);
      assert.ok(chart.insight&&paragraphs[chart.after],lesson.id);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5,lesson.id);
      assert.ok(chart.rows.every(([label,n])=>label&&Number.isFinite(n)),lesson.id);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('the SB chart distinguishes its overall increase in jams from KJs going the other way',()=>{
  const [range,choices,denied,called,edge]=figures('sb-kings');
  assert.deepEqual(range,[2.31,6.7]);
  assert.deepEqual(choices,[100,0,16,100]);
  assert.deepEqual(denied,[48.64,39.81]);
  assert.deepEqual(called,[35.58,38.12,34.49,36.74]);
  assert.deepEqual(edge,[.039,-.002,-.001,.046]);
});

test('comparing suited and offsuit ace-jack preserves the opponent and subtracts the EV of folding to a reshove',()=>{
  const [,eq,,call]=figures('sb-jacks');
  assert.deepEqual(eq,[46.95,44.04]);
  assert.deepEqual(call,[5.938,-2.116]);
});

test('the button trap accounts for the aces already out and the CO folding to the BB squeeze',()=>{
  const [f,blinds,after]=figures('button-trap');
  assert.deepEqual(f,[100,0,37.5,0]);
  assert.deepEqual(blinds,[9.54,10.16,14.45]);
  assert.deepEqual(after,[.636,.197,.235,-.752]);
});

test('a depth trend in jams does not substitute an unavailable small 3bet at 20bb',()=>{
  const [freq,values,split]=figures('sb-depth');
  assert.deepEqual(freq,[21.64,17.06,14.56,6.7,1.86]);
  assert.deepEqual(values,[.741,.654,.289,.194,.003]);
  assert.deepEqual(split,[0,55.96,0]);
});

test('showdown equity is distinct from the expected value of calling with action still to come',()=>{
  const [equity,earnings]=figures('bb-realization');
  assert.deepEqual(equity,[39.07,34.34,32.89,31.03]);
  assert.deepEqual(earnings,[-.081,-.031,.018,.088]);
});

test('33 counts higher pairs inside the jam and catches the reversal at LJ',()=>{
  const [,edge,pairs]=figures('bb-threes');
  assert.deepEqual(edge,[.152,-.137,-.298,.263,1.361]);
  assert.deepEqual(pairs,[18.34,21.17,22.72,17.48,7.96]);
});

test('removing an extra 55 from the call range can still leave fewer folds in proportion',()=>{
  const [,calls,folds,edge,sensitivity]=figures('bb-wheel');
  assert.deepEqual(calls,[108.06,107.85]);
  assert.deepEqual(folds,[83.54,83.37]);
  assert.deepEqual(edge,[.003,-.014,0,-.113]);
  assert.deepEqual(sensitivity,[-.269,.087,-.199,-.087]);
});

test('KQo responds to the actual sizing and to both ends of the SB all-in range',()=>{
  const [cost,,sensitivity]=figures('opener-kq');
  assert.deepEqual(cost,[.001,.965,-1.845,.04]);
  assert.deepEqual(sensitivity,[44.35,40.7,48.56]);
});

test('AK distinguishes a forced jam size from a voluntarily selected jam, then follows the button',()=>{
  const [first,edge,reply]=figures('four-ak');
  assert.deepEqual(first,[100,100,100,37.5]);
  assert.deepEqual(edge,[.148,-.029,.498,.001]);
  assert.deepEqual(reply,[100,0,100,45.54]);
});

test('100bb branches count only hands reaching each raise and compare each subsequent decision to folding',()=>{
  const [reach,,response]=figures('five-aq');
  assert.deepEqual(reach,[.42,2.82]);
  assert.deepEqual(response,[-1.52,.002,-24.974,-14.915]);
});

test('cold 4bet charts use the same min-open solution at early and late positions',()=>{
  const [jam,fold,,edge]=figures('cold-nines');
  assert.deepEqual(jam,[4.1,4.98,5.87,6.87,12.28]);
  assert.deepEqual(fold,[-.2813,-.08792,.34511,.25768]);
  assert.deepEqual(edge,[-.08214,.00134,.06115,.79009]);
});

test('22 switches to flatting at 50bb, and a caller can only act after reaching the flat branch',()=>{
  const [always,earned,,hidden]=figures('squeeze-twos');
  assert.deepEqual(always,[100,100,47.5,0]);
  assert.deepEqual(earned,[.002,-.196,.162,1.528]);
  assert.deepEqual(hidden,[1.35,2.85,3.78]);
});

test('a live button caps neither the 30bb flat nor the risk to the cutoff after a squeeze',()=>{
  const [edge,equity,aces]=figures('squeeze-cutoff');
  assert.deepEqual(edge,[.447,-.017,.875,.529]);
  assert.deepEqual(equity,[46.77,37.77,45.32,42.74]);
  assert.deepEqual(aces,[6,0,2.25,0]);
});

test('the caller pays only the difference after the opener folds, even when the price jumps at 30bb',()=>{
  const [earlier,price,edge]=figures('squeeze-hijack');
  assert.deepEqual(earlier,[82.5,70.6,56]);
  assert.deepEqual(price,[20.69,27.32,27.62]);
  assert.deepEqual(edge,[.006,-.177,.148]);
});
