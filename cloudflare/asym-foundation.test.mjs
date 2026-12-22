import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {asymLessons} from './study/content/core/asym-lessons.js';

function lesson(slug){
  const l=asymLessons.find(l=>l.id==='core-asym-'+slug);
  assert.ok(l,'Missing asymmetric comparison '+slug);
  return l;
}

function figure(slug,unit,...values){
  const graphs=lesson(slug).sections.map(s=>s.chart).filter(g=>g?.unit===unit);
  const match=graphs.find(g=>g.rows.length===values.length&&g.rows.every(([,v],i)=>Math.abs(v-values[i])<.0001));
  assert.ok(match,slug+' decision or denominator changed, expected '+values.join(', ')+' '+unit);
}

test('jam composition is conditional on BTN shoving and weighted by combinations',()=>{
  figure('button-small-blind','%',35.3,24.8,19.4);
  figure('button-small-blind','%',30.5,54.8,58.3);
  figure('button-small-blind','bb',-.439,-.011,.358);
});

test('same 52bb maximum, compare unopened CO with BB facing the small open after two folds',()=>{
  figure('cutoff-depth','%',37.2,35.1);
  figure('cutoff-depth','%',0,0,2.5,0,.6,12.1);
  figure('cutoff-depth','%',11,2.5,4.6,12.1);
});

test('the two 2bb opening ranges reverse low suited hands and offsuit queens',()=>{
  figure('last-orbit','bb',.076,-.013,-.038,.024);
  figure('last-orbit','%',61.2,61.1,46,48.7);
});

test('12bb BTN open is priced against the amount BB can actually call',()=>{
  figure('button-short-big','%',27.1,26.8);
  figure('button-short-big','%',80.1,27.5);
  figure('button-short-big','bb',.031,-.049,.112,.175);
});

test('facing 2bb separates the effect of SB depth from switching the opener',()=>{
  figure('small-blind-open','%',26.4,26.2,25.3);
  figure('small-blind-open','%',7.2,18.4,25.3);
  figure('small-blind-open','bb',.347,.015,.227,.302);
});

test('isolating an 8bb shove allows the cutoff and small blind to cover without risking a full stack',()=>{
  figure('isolate-eight','%',.3,1.9,4.1,9.9,8.9);
  figure('isolate-eight','bb',-.453,.092,.369,.917,1.413);
});

test('11bb BB faces a split BTN opening range and the unpaired nine reverses',()=>{
  figure('big-blind-split','%',14.3,9.3,10.5,18.9);
  figure('big-blind-split','bb',.271,-.099,.662,.273);
  figure('big-blind-split','%',99.9,0);
});

test('BB all-in price is capped and the 22 and 44 matchups move in opposite directions',()=>{
  figure('big-blind-cap','%',23,9.8,23.7,38.6);
  figure('big-blind-cap','bb',-.047,.861,1.929,1.888);
  figure('big-blind-cap','bb',-.813,.505,-.01,1.206);
});

test('BTN response uses only 2bb opens, then conditions BB calls on the small 3bet',()=>{
  figure('button-four-bet','%',15.5,29.1,12.9);
  figure('button-four-bet','%',68.3,78.7,54.8);
  figure('button-four-bet','bb',.086,-.005,.08);
});

test('three different openers see different SB 3bet ranges and call thresholds',()=>{
  figure('small-blind-return','%',30.8,25.4,15.6);
  figure('small-blind-return','%',80.5,72.7,55.2);
  figure('small-blind-return','bb',-.272,1.76,2.556);
});

test('CO 55 can deny equity to QTo and A8o, while the SB follows through with KQo and ATo',()=>{
  const n=nodes['cold-8011-CO-catch'];
  const hands=['QTo','A8o','KQo','ATo'];
  assert.deepEqual(hands.map(h=>n.hands[h].freq[1]),[0,0,1,1]);
  const rows=lesson('small-blind-return').sections.find(s=>s.chart?.rows.some(([h])=>h==='QTo'))?.chart;
  assert.equal(rows?.unit,'bb');
  assert.deepEqual(rows.rows,hands.map(h=>[h,+n.hands[h].ev[1].toFixed(3)]));
});

test('calling after CO isolates the short SB can profit even if BTN loses the main pot',()=>{
  const n=nodes['cold-8026-sq-CO'];
  const [button,small]=n.stacks.slice(-3);
  const due=button-2,side=2*(button-small),main=n.pot+2*(small-2);
  assert.equal(main,32);
  figure('short-squeeze','bb',-due,side-due,main+side-due);
});

test('short-stack squeeze, BB and opener folding leave the entire initial flat range willing to call',()=>{
  figure('short-squeeze','%',48.5,20.5,31);
  figure('short-squeeze','bb',.802,1.138,2.118,12.658);
  figure('short-squeeze','%',100,23.9,15.9);
});

test('SB squeezing to 8bb, BB and CO do not face the same remaining players as BTN',()=>{
  figure('deep-squeeze','bb',-.159,3.083,3.121);
  figure('deep-squeeze','bb',-.247,.285,-1.053,-.427);
  figure('deep-squeeze','%',87.5,76,14.1);
});

test('limp defence is conditional on remaining SB range and BB raise size',()=>{
  figure('blind-limp','%',26.2,51.7,54.5);
  figure('blind-limp','%',18.4,53.6,67.8);
  figure('blind-limp','bb',1.065,1.052,1.038,1.084);
});

test('raise-call and small 4bet stay distinct from calling a direct jam in the blinds',()=>{
  figure('blind-raise','%',34.8,51.7,6.8,6.7);
  figure('blind-raise','bb',-.016,.066,-.085);
  figure('blind-raise','bb',4.651,2.87,-2.321,-7.44);
});

test('each example has positive weight in the chip EV action tree at the displayed seat',()=>{
  const decisions=new Map([
    ['button-small-blind',['chip_rfi','BTN',25]],
    ['cutoff-depth',['chip_rfi','CO',64]],
    ['last-orbit',['chip_short_rfi','LJ',2]],
    ['button-short-big',['chip_short_rfi','BTN',12]],
    ['small-blind-open',['chip_open','SB',10]],
    ['isolate-eight',['chip_open','LJ',29]],
    ['big-blind-split',['chip_bb','BB',11]],
    ['big-blind-cap',['chip_bb','BB',11]],
    ['button-four-bet',['chip_threebet','BTN',20]],
    ['small-blind-return',['chip_threebet','UTG',22]],
    ['short-squeeze',['chip_squeeze','BTN',20]],
    ['deep-squeeze',['chip_squeeze','BB',34]],
    ['blind-limp',['chip_bvb_preflop','SB',10]],
    ['blind-raise',['chip_bvb_preflop','SB',36]],
  ]);
  for(const [slug,expected] of decisions){
    const l=lesson(slug);
    const first=nodes[l.nodeIds[0]];
    assert.deepEqual([l.topic,first.actor,first.stacks[first.positions.indexOf(first.actor)]],expected,slug);
    for(const id of l.nodeIds){
      const n=nodes[id];
      const hand=l.focusByNode?.[id]??l.focus;
      assert.equal(n.mode,'ChipEV',id);
      assert.equal(n.street,'preflop',id);
      assert.equal(n.gametype,'MTTGeneral_8m',id);
      assert.ok(new Set(n.stacks).size>1,id);
      assert.ok(n.hands[hand]?.reach>0,slug+' '+id+' '+hand);
    }
  }
});
