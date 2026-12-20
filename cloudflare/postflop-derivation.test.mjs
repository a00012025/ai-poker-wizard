import {test} from 'node:test';
import assert from 'node:assert/strict';
import {postflop} from './study/content/flop/postflop.js';
import {fourbet} from './study/content/flop/fourbet.js';
import {turnCourse} from './study/content/turn/turn-course.js';
import {turnCourseCore} from './study/content/core/core-turn.js';
import nodes from './study/data.js';
import deals from './study/equity.json' with {type:'json'};
import {boardText} from './study/notation.js';

const lessons=[...postflop,...fourbet,...turnCourse,...turnCourseCore];
test('flop and turn labels match the boards in their solver branches',()=>{
  assert.deepEqual(evidence('post-price').rows.map(([label])=>label),
    ['Ad6s2h','7d6c5c'].map(boardText));
  assert.deepEqual(evidence('core-turn-bc',2).rows.map(([label])=>label),
    ['2h','Kd','9c'].map(boardText));
});
function evidence(id,index=1){
  const lesson=lessons.find(l=>l.id===id);
  const chart=lesson.sections.filter(s=>s.chart)[index]?.chart;
  assert.ok(chart,id+' missing comparison '+index);
  return chart;
}

test('the position comparison isolates the 4.75bb c-bet for AKo and KQo on the same board',()=>{
  const chart=evidence('post-position');
  assert.deepEqual(Object.fromEntries(chart.rows),{'LJ AKo':3.8,'BTN AKo':59.9,'LJ KQo':.1,'BTN KQo':0});
});

test('a stab after BB declined to c-bet is not a direct c-bet facing BTN',()=>{
  assert.deepEqual(evidence('post-initiative').rows,[['棄牌',19.7],['跟注',59.9],['加注',20.3]]);
});

test('the 3bettor can face KQo on this flop while AKo already shoved preflop',()=>{
  const board=nodes['c30-BB3-7d6c5c'];
  const pre=nodes[board.parent];
  const call=pre.actions.findIndex(a=>a.code==='C');
  assert.equal(pre.hands.AKo.freq[call],0);
  assert.equal(pre.hands.AKo.freq[pre.actions.findIndex(a=>a.jam)],1);
  assert.equal(pre.hands.KQo.freq[call],.67);
  const lesson=lessons.find(l=>l.id==='post-overpair');
  assert.ok(lesson.sections.some(s=>s.paragraphs.some(p=>p.includes('KQo'))));
  const facing=nodes[lesson.nodeIds.find(id=>nodes[id].line[1]==='R4.5')];
  assert.equal(facing.hands.KQo.reach,+(12*pre.hands.KQo.freq[call]).toFixed(2));
});

for(const [id,expected] of [
  ['post-price',[.081,-.004]],
  ['post-pair',[-.329,-.783,.065,-.155]],
  ['post-overpair',[.014,-.006,-.218,-.505]],
  ['post-turn-blinds',[.061,.007,-.002]],
  ['four-wet',[-.004,-.818]],
  ['core-turn-xx',[.091,.208,-.774]],
  ['core-turn-bc',[.028,-.052,.055]],
]){
  test(id+' keeps the EV sign and compares the same two options for every bar',()=>{
    const chart=evidence(id,id.startsWith('core')?2:1);
    assert.equal(chart.unit,'bb');
    assert.deepEqual(chart.rows.map(([,v])=>v),expected);
  });
}

test('the check-jam example counts only combos still in the checking range',()=>{
  assert.deepEqual(evidence('post-blinds').rows,[['AA',2.1],['QQ',.86],['98s',0]]);
});
test('the QQ counts after a call match each turn without removing any more queens on the nine',()=>{
  const dry='Ad6s2h';
  const chart=evidence('four-ace');
  for(const [seat,base] of [['BTN','f80-co-btn-'],['SB','f80-lj-sb-']]){
    const flop=nodes[base+dry+'-B'];
    const after=seat==='BTN'?nodes[base+dry+'-9c-B']:nodes[base+dry+'-9c'];
    assert.equal(after.actor,seat);
    const rows=Object.fromEntries(chart.rows);
    assert.equal(rows[seat+' 面對下注'],+flop.hands.QQ.reach.toFixed(2));
    assert.equal(rows[seat+' 跟注後'],+after.hands.QQ.reach.toFixed(2));
  }
});
test('a rare turn raise from 88 contributes more combos than the near-pure 55 raise',()=>{
  assert.deepEqual(evidence('turn-punt').rows,[['55',.2],['77',.82],['88',.49]]);
});
test('identical A7o turn ranks preserve different reach after each flop branch',()=>{
  assert.deepEqual(evidence('core-turn-xrc',2).rows,[['雙方過牌',2.99],['過牌跟注',1.45],['過牌加注',.12]]);
});
test('a turn deuce retains all still-live suited 98s combinations in both pots',()=>{
  assert.deepEqual(evidence('core-mixed-flop',2).rows,[['單加注池',.12],['3bet 池',3.26]]);
});
test('river shove percentages after calling or raising count both players’ contributions',()=>{
  assert.deepEqual(evidence('turn-trap').rows.map(([,v])=>v),[76.8,26.4]);
});

test('conditional on both hands being known, 87s has seven clean cards versus A5 and eight versus AK',()=>{
  const rows=Object.fromEntries(evidence('turn-pair-draw').rows);
  assert.equal(rows['對 A5'],+(700/44).toFixed(1));
  assert.equal(rows['對 AK'],+(800/44).toFixed(1));
  assert.equal(rows['接推門檻'],+(1060/61.5).toFixed(1));
});

for(const [id,seat,samples] of [
  ['post-suits','BTN',[['c30-BTN-Ks7d2h','AsKh','AdKh'],['c30-BTN-Ks7s2s','AsKh','AdKh']]],
  ['turn-redraw','BTN',[['c30-BB3-7d6c5c9c','AhAd','AhAc']]],
  ['turn-club','SB',[['f80-lj-sb-7d6c5c-9c','KdQd','KhQh','KsQs','KcQc']]],
  ['turn-air','BTN',[['c30-BTN-7d6c5c9c','QhJd','QcJd','QcJc']]],
]){
  test(id+' uses suit equities before the first action at the stated street',()=>{
    const expected=samples.flatMap(([key,...hands])=>{
      const sample=deals[key];
      const street=sample.board.length===6?1:2;
      assert.equal(sample.line[street],'');
      assert.deepEqual(sample.line,nodes[key].line);
      return hands.map(h=>sample.players[seat].rows.find(([combo])=>combo===h)[1]);
    });
    const chart=evidence(id);
    assert.equal(chart.unit,'%');
    assert.deepEqual(chart.rows.map(([,v])=>v),expected);
  });
}
