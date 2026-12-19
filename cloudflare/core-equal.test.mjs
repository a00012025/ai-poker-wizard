import assert from 'node:assert/strict';
import test from 'node:test';
import daily from '../src/training/daily_topics.json' with {type:'json'};
import nodes from './study/data.js';
import {equalCourse} from './study/core-equal.js';

const topics = Object.keys(daily.preflop).filter(topic=>!topic.match(/^(chip|icm)_/));
const chapter = topic=>equalCourse.find(l=>l.topic===topic);
const rows = (topic,index=0)=>chapter(topic).sections.flatMap(s=>s.chart?[s.chart]:[])[index].rows;
const values = (topic,index)=>rows(topic,index).map(([,v])=>v);

test('the introductory examples cover each equal-stack /today line with an exact playable hand',()=>{
  assert.deepEqual(equalCourse.map(l=>l.topic).sort(),topics.toSorted());
  for(const topic of topics){
    const l=chapter(topic);
    assert.equal(l.id,'core-'+topic.replaceAll('_','-'));
    assert.ok(l.nodeIds.length>0);
    for(const id of l.nodeIds){
      const n=nodes[id];
      assert.equal(n.mode,'ChipEV',id);
      assert.equal(n.street,'preflop',id);
      assert.equal(new Set(n.stacks).size,1,id);
      assert.ok(n.hands[l.focus]?.reach>0,id);
    }
  }
});

test('A9o crosses break-even one seat before opening purely, distinct from the full RFI share',()=>{
  assert.deepEqual(values('rfi',0),[19,21.9,25.3,37.2,48.8]);
  assert.deepEqual(values('rfi',1),[-.05,0,.065,.225,.589]);
  const n=nodes['c30-UTG+1'];
  assert.equal(n.hands.A9o.freq[n.actions.findIndex(a=>a.code==='R2.1')],.51);
});

test('short opens distinguish a range jam frequency from the chip value of jamming 22',()=>{
  assert.deepEqual(values('short_rfi',0),[37.6,23.5,14,5,0]);
  assert.deepEqual(values('short_rfi',1),[.689,.488,.394,.142,-.312]);
  assert.deepEqual(nodes['c17-BB-BTN'].hands['76s'].freq,[0,1,0,0]);
  assert.deepEqual(nodes['d17-BTN-BB-2jam'].hands['76s'].freq,[1,0]);
});

test('the opener’s calling range matters even at similar fold rates against a 30bb SB shove',()=>{
  assert.deepEqual(values('open',0),[-.038,.164]);
  assert.deepEqual(values('open',1),[34.4,43]);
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
  assert.deepEqual(values('bb',0),[74.7,79.6,84.5]);
  assert.deepEqual(values('bb',1),[-.299,.401,.822]);
  const call=n=>n.actions.find(a=>a.code==='C').freq;
  assert.ok(call(nodes['c30-BB-BTN'])<call(nodes['c30-BB-UTG']));
});

test('3bet defense measures gains over the actual fold value, even where that value is nonzero',()=>{
  assert.equal(nodes['d30-CO-SB-3'].hands.JTs.ev[0],.015);
  assert.deepEqual(values('threebet',0),[.254,-1.356]);
  assert.deepEqual(values('threebet',1),[.648,-1.759]);
});

test('squeeze comparisons keep CO and BB fixed and let only BTN change the action',()=>{
  assert.deepEqual(values('squeeze',0),[.508,-.698]);
  assert.deepEqual(values('squeeze',1),[1.4,1.033,.828]);
  const n=nodes['sq30-CO-BTN-BB-jam-F'];
  assert.equal(n.hands.AA.reach,6);
  assert.equal(n.hands.AA.freq[n.actions.findIndex(a=>a.code==='C')],1);
});

test('the two 66 branches use conditional frequencies and do not double count the six combos',()=>{
  assert.deepEqual(values('bvb_preflop',0),[53,47]);
  assert.deepEqual(values('bvb_preflop',1),[12.2,3.3]);
  const limp=nodes['bc30-C-R3.5'],raise=nodes['d30-SB-BB-3'];
  assert.equal(limp.hands['66'].reach+raise.hands['66'].reach,6);
  assert.equal(nodes['bc50-C-R3.5'].hands.AA.reach,.54);
});
