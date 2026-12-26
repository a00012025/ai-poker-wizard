import {test} from 'node:test';
import assert from 'node:assert/strict';
import {postflop} from './study/content/flop/postflop.js';
import {fourbet} from './study/content/flop/fourbet.js';
import {turnCourse} from './study/content/turn/turn-course.js';
import {turnCourseCore} from './study/content/core/core-turn.js';
import nodes from './study/data.js';
import deals from './study/equity.json' with {type:'json'};
import {boardText} from './study/notation.js';
import {riverData} from './study/river-study.js';
import {riverStats} from './study/river-display.js';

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

for(const [id,label,values] of [
  // Hero holds AsKd. Count sets plus A6, then weaker top pairs, not a percentage of BB opens.
  ['post-position','BB raises', [10.07,.43,.45,11.04]],
  ['post-suits','AK on K72 monotone facing the combined raise range', [88.6,81.3,64.1,52.3]],
  ['post-stacks','A5o versus the 55% pot bet at three depths and A6o at 50bb', [100,38.5,33,99.3]],
  ['post-initiative','the 3-bettor leads and BTN calls with QJs by suit', [100,100,100,2.2]],
  ['post-overpair','QQ then AA against the flat and direct shove, not all raises', [53.1,63.4,66.3,67.8]],
  ['post-blinds','the remaining SB queens that shove after BB holds a diamond or club queen', [.856,.197,.555]],
  ['post-turn-blinds','two pair and two different straights against SB calls', [54.8,73.6,85.8]],
  ['post-barrel','88 versus K-high turn calls and all raises', [70.4,41.2]],
  ['four-range','AK raises after the 10% pot bet with different kings blocked', [.521,.285,1.031,1.221]],
  ['four-ace','AQ, AK, and 99 plus 88 check-raising after LJ blocks two kings or queens',
    [3.67,1.57,1.22,2.25,1.36,1.36]],
  ['four-wet','LJ facing the SB shove over 13.8bb only and the price of that call', [24.02,36.47,24.44]],
]){
  test(id+' isolates '+label,()=>{
    const chart=evidence(id,3);
    assert.deepEqual(chart.rows.map(([,v])=>v),values);
  });
}

for(const [id,matchups] of [
  ['post-barrel',[
    ['QsQd','KcQh',1,0],['QsQd','KcQc',1,0],
    ['8s8d','KcQh',10,0],['8s8d','KcQc',7,0]
  ]],
  ['post-turn-blinds',[
    ['7h6h','AdAc',25,3],['6s5s','AdAc',25,3],
    ['7h6h','9s8d',4,3],['6s5s','9s8d',4,3],
    ['7h6h','Td7s',34,0],['6s5s','Td7s',32,0]
  ]],
  ['post-pair',[
    ['KdJh','KsTs',27,14],['Kd9h','KsTs',3,18],
    ['KdJh','KsQh',3,10],['Kd9h','KsQh',3,10]
  ]],
  ['turn-punt',[
    ['QhQd','5s5d',42,0],['QhQd','6d6c',2,0],
    ['AhKh','5s5d',42,0],['AhKh','6d6c',0,0]
  ]],
  ['turn-trap',[
    ['AsAh','AcKh',44,0],['AsAh','9d9h',43,0],
    ['6d6c','AcKh',44,0],['6d6c','9d9h',1,0]
  ]],
  ['turn-redraw',[
    ['AhAd','KcQc',0,0],['AhAd','9d8d',0,3],
    ['AhAc','KcQc',7,0],['AhAc','9d8d',9,2]
  ]],
  ['turn-pair-draw',[
    ['8h7h','4s4d',14,0],['8h7h','AcKd',8,0],['8h7h','As5s',7,0],
    ['9h8h','4s4d',42,0],['9h8h','AcKd',5,0],['9h8h','As5s',5,0]
  ]],
  ['turn-club',[
    ['KcQc','AdAc',37,0],['KcQc','AhAs',44,0],
    ['KdQd','AdAc',0,3],['KdQd','AhAs',0,4]
  ]],
  ['turn-air',[
    ['QhJd','Ah7s',6,4],['QhJd','Ac7s',4,3],
    ['QcJd','Ah7s',14,3],['QcJd','Ac7s',5,3]
  ]],
  ['four-wet',[
    ['QhQd','9s9d',2,4],['QhQd','9d8d',0,3],['QhQd','AcKd',27,3],
    ['QdQc','9s9d',10,3],['QdQc','9d8d',9,2],['QdQc','AcKd',28,3]
  ]],
]){
  test(id+' lets the reader distinguish a winning river from a shared one',()=>{
    const spec=lessons.find(l=>l.id===id).sections.find(s=>s.riverStudy)?.riverStudy;
    assert.ok(spec);
    const {hands:[ours,theirs],games}=riverData(spec);
    for(const [our,their,wins,chops] of matchups){
      const rows=games[ours.indexOf(our)][theirs.indexOf(their)];
      assert.deepEqual(riverStats(rows).slice(0,3),[wins,chops,44-wins-chops]);
    }
  });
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
  assert.deepEqual(evidence('core-mixed-flop',2).rows,[['單次加注底池',.12],['3bet pot',3.26]]);
});
test('river shove percentages after calling or raising count both players’ contributions',()=>{
  assert.deepEqual(evidence('turn-trap').rows.map(([,v])=>v),[76.8,26.4]);
});

test('conditional on both hands being known, 87s has seven clean cards versus A5 and eight versus AK',()=>{
  const rows=Object.fromEntries(evidence('turn-pair-draw').rows);
  assert.equal(rows['對 A5'],+(700/44).toFixed(1));
  assert.equal(rows['對 AK'],+(800/44).toFixed(1));
  assert.equal(rows['跟注全下門檻'],+(1060/61.5).toFixed(1));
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
