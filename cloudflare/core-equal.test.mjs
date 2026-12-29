import assert from 'node:assert/strict';
import test from 'node:test';
import daily from '../src/training/daily_topics.json' with {type:'json'};
import nodes from './study/data.js';
import {equalCourse} from './study/content/core/core-equal.js';
import {lessonExample} from './study/learning.js';

const topics = Object.keys(daily.preflop).filter(topic=>!topic.match(/^(chip|icm)_/));
const chapter = topic=>equalCourse.find(l=>l.topic===topic);
function values(topic,metric){
  const lesson=chapter(topic);
  const matches=lesson.sections.filter(s=>s.chart?.label.includes(metric));
  assert.equal(matches.length,1,topic+' · '+metric);
  return matches[0].chart.rows.map(([,v])=>v);
}

test('the introductory examples cover each equal-stack /today line with an exact playable hand',()=>{
  assert.deepEqual(equalCourse.map(l=>l.topic).sort(),topics.toSorted());
  for(const topic of topics){
    const l=chapter(topic);
    assert.equal(l.id,'core-'+topic.replaceAll('_','-'));
    assert.ok(l.nodeIds.length>0);
    const example=lessonExample(l,l.nodeIds.map(id=>nodes[id]));
    assert.equal(example(nodes[l.nodeIds[0]]),l.focus);
    for(const id of l.nodeIds){
      const n=nodes[id];
      assert.equal(n.mode,'ChipEV',id);
      assert.equal(n.street,'preflop',id);
      assert.equal(new Set(n.stacks).size,1,id);
      const hand=l.focusByNode?.[id]??l.focus;
      assert.equal(example(n),hand,id);
      assert.ok(n.hands[hand]?.reach>0,id+' '+hand);
    }
  }
});

test('A9o crosses break-even one seat before opening purely, distinct from the full RFI share',()=>{
  assert.deepEqual(values('rfi','2.1bb 的比例'),[19,21.9,25.3,29.6,37.2,48.8]);
  assert.deepEqual(values('rfi','A9o 開到 2.1bb'),[-.05,0,.065,.145,.225,.589]);
  const n=nodes['c30-UTG+1'];
  assert.equal(n.hands.A9o.freq[n.actions.findIndex(a=>a.code==='R2.1')],.51);
});

test('short opens distinguish a range jam frequency from the chip value of jamming 22',()=>{
  assert.deepEqual(values('short_rfi','棄牌到 BTN，直接推的比例'),[37.6,23.5,14,5,0]);
  assert.deepEqual(values('short_rfi','22'),[.689,.488,.394,.142,-.312]);
  assert.deepEqual(nodes['c17-BB-BTN'].hands['76s'].freq,[0,1,0,0]);
  assert.deepEqual(nodes['d17-BTN-BB-2jam'].hands['76s'].freq,[1,0]);
});

test('the opener’s calling range matters even at similar fold rates against a 30bb SB shove',()=>{
  assert.deepEqual(values('open','AJs'),[-.038,.164]);
  assert.deepEqual(values('open','SB 的 66'),[34.4,43]);
  const early=nodes['d30-UTG-SB-3jam'],late=nodes['d30-CO-SB-3jam'];
  assert.ok(Math.abs(early.actions[0].freq-late.actions[0].freq)<.01);
  for(const h of ['55','ATo']){
    assert.equal(early.hands[h].freq[1],0);
    assert.equal(late.hands[h].freq[1],1);
  }
  assert.deepEqual(nodes['d30-UTG-SB-2'].hands['66'].freq,[0,1,0,0]);
  assert.deepEqual(nodes['d30-CO-SB-2'].hands['66'].freq,[0,0,0,1]);
});

test('BB defends more against BTN even as the share of hands flatting falls',()=>{
  assert.deepEqual(values('bb','繼續玩'),[74.7,79.6,84.5]);
  assert.deepEqual(values('bb','BB 拿 66'),[-.299,.401,.822]);
  const call=n=>n.actions.find(a=>a.code==='C').freq;
  assert.ok(call(nodes['c30-BB-BTN'])<call(nodes['c30-BB-UTG']));
});

test('a pure 66 shove can be virtually tied with the smaller 3bet against CO but not BTN',()=>{
  assert.deepEqual(values('bb','推比加到 8.2bb'),[-.278,.004,.118]);
  for(const id of ['d30-CO-BB-3','c30-BTN-BB3'])assert.ok(chapter('bb').nodeIds.includes(id));
});

test('3bet defense measures gains over the actual fold value, even where that value is nonzero',()=>{
  assert.equal(nodes['d30-CO-SB-3'].hands.JTs.ev[0],.015);
  assert.deepEqual(values('threebet','JTs'),[.254,-1.356]);
  assert.deepEqual(values('threebet','CO 推回去'),[.648,-1.759]);
});

test('when CO jams back the SB example switches to a hand that used 7.5bb, and KQo crosses the call price',()=>{
  const lesson=chapter('threebet'),id='d30-CO-SB-4jam';
  assert.ok(lesson.nodeIds.includes(id));
  assert.equal(lesson.focusByNode[id],'KJo');
  assert.equal(nodes[id].hands.JTs,undefined);
  assert.deepEqual(values('threebet','小盲面對 CO 反推'),[26.12,50,35.01,37.77]);
});

test('squeeze comparisons keep CO and BB fixed and let only BTN change the action',()=>{
  assert.deepEqual(values('squeeze','EV 變化'),[.508,-.698]);
  assert.deepEqual(values('squeeze','BB 拿 22'),[1.4,1.033,.828]);
  const n=nodes['sq30-CO-BTN-BB-jam-F'];
  assert.equal(n.hands.AA.reach,6);
  assert.equal(n.hands.AA.freq[n.actions.findIndex(a=>a.code==='C')],1);
});

test('the two 66 branches use conditional frequencies and do not double count the six combos',()=>{
  assert.deepEqual(values('bvb_preflop','第一個決定'),[53,47]);
  assert.deepEqual(values('bvb_preflop','SB 全範圍'),[12.2,3.3]);
  const limp=nodes['bc30-C-R3.5'],raise=nodes['d30-SB-BB-3'];
  assert.equal(limp.hands['66'].reach+raise.hands['66'].reach,6);
  assert.equal(nodes['bc50-C-R3.5'].hands.AA.reach,.54);
});

test('changing the stack changes how A9o opens before it changes whether it plays on the button',()=>{
  assert.deepEqual(values('rfi','全下比開池'),[.092,0,-.081,-.322]);
  assert.deepEqual(values('rfi','UTG 拿 A9o 入池'),[100,43.5,59,3,0,0,30.5]);
  const levels=chapter('rfi').sections.filter(s=>s.depthTrack);
  assert.equal(levels.length,1);
});

test('opening boundaries distinguish a mixed UTG open from the profitable button',()=>{
  assert.deepEqual(values('rfi','比棄牌多賺多少 bb？'),[-.05,.087,.257,0,.28,-.029,0,.059]);
  assert.deepEqual(values('rfi','同一手牌往後移一個位置'),[0,.002,0,.053,-.034,.04,-.009]);
});
