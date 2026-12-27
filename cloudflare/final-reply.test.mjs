import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {replay} from './study/notation.js';
import {bountyView} from './study/knockout-lab.js';
import {prizeOpeningTopics} from './study/content/pko/final-open-topics.js';

const replies=prizeOpeningTopics.flatMap(t=>t.list).filter(l=>l.id.startsWith('final-reply-'));
const lesson=key=>replies.find(l=>l.id==='final-reply-'+key);
const values=(key,section)=>lesson(key).sections[section-1].chart.rows.map(([,v])=>v);

test('all 24 later decisions and exact prices have live examples in the lesson reader',()=>{
  const required=[
    ...['UTG','LJ','HJ'].map(s=>'k17128-BB-'+s),
    ...['UTG','UTG+1','LJ','CO'].map(s=>'k17138-BB-'+s),
    ...['CO-BB','UTG-BB','BTN-SB','BTN-BB','BTN-back'].map(t=>'cold-17128-'+t),
    ...['UTG','BTN'].flatMap(s=>['SB','BB','back','jam-BB','jam-back','catch'].map(k=>'cold-17138-'+s+'-'+k)),
  ];
  const actual=new Set(replies.flatMap(l=>l.nodeIds));
  assert.deepEqual(required.filter(id=>!actual.has(id)),[]);
  for(const l of replies){
    assert.equal(handClass(l.holding),l.focus);
    assert.ok(nodes[l.nodeIds[0]].hands[l.focus].reach>0);
    if(l.bountyStudy){
      const {id,hand,metric}=l.bountyStudy;
      const view=bountyView(['bounty',id,hand,metric]);
      assert.ok(l.nodeIds.includes(view.current.pair));
      assert.equal(id,l.nodeIds[0]);
      assert.equal(hand,l.focus);
    }
    for(const key of l.nodeIds)assert.equal(replay(nodes[key]).next,nodes[key].actor);
    for(const {chart} of l.sections){
      assert.ok(chart.insight);
      assert.equal(new Set(chart.rows.map(([label])=>label)).size,chart.rows.length,l.id);
      assert.ok(chart.rows.every(([label,v])=>label&&Number.isFinite(v)),l.id);
    }
  }
});

test('QJs changes action despite positive shove EV, and the comparison is versus calling',()=>{
  assert.deepEqual(values('queen-jack',1),[100,0,100,0,100,0]);
  assert.deepEqual(values('queen-jack',2),[.03542,-.01206,.01943,-.00859,.02023,-.01095]);
  assert.deepEqual(values('queen-jack',3),[42.4,44.5,44.84,55.53,57.06,57.36]);
});

test('when the cutoff can be eliminated for 24bb, 55 and JJ prefer different raise sizes',()=>{
  assert.deepEqual(values('five',1),[0,0,0,99.8]);
  assert.deepEqual(values('five',2),[.22238,.19399,.22776,.72454,.9217,.86077]);
  assert.equal(nodes['k17138-BB-CO'].actions[3].code,'R24');
  assert.equal(nodes['k17138-BB-CO'].depth,34);
});

test('the 15bb big blind still faces the original opener after the 10bb SB jams',()=>{
  assert.deepEqual(values('third-six',1),[0,100,100]);
  assert.deepEqual(values('third-six',2),[43.8,49.3,54.02]);
  assert.deepEqual(values('third-six',3),[-.21826,.10304,.20191]);
  const n=nodes['cold-17128-BTN-BB'];
  assert.equal(n.pot,14);
  assert.deepEqual(n.actions.map(a=>a.code),['F','R15']);
});

test('A3o is not twelve combinations on the last call and misses the blind confrontation most of the time',()=>{
  assert.deepEqual(values('button-three',1),[35.51,64.49]);
  assert.deepEqual(values('button-three',2),[.8856,4.2612]);
  assert.deepEqual(values('button-three',3),[-.08801,.13257]);
  assert.equal(nodes['cold-17128-BTN-back'].pot,14);
});

test('the big blind can cold four-bet versus 5bb but cannot simply call',()=>{
  assert.deepEqual(values('cold-king',1),[48.71,0,.01,99.99]);
  assert.deepEqual(values('cold-king',2),[42.5,50.67]);
  assert.deepEqual(values('cold-king',3),[-.0027,-.709,.01249,.09327]);
  assert.deepEqual(nodes['cold-17138-BTN-BB'].actions.map(a=>a.code),['F','R10','R34']);
});

test('the opener choosing a shove and the small blind calling it have different reach',()=>{
  assert.deepEqual(values('answer-back',1),[72.9,0,0,99.67]);
  assert.deepEqual(values('answer-back',2),[.00038,-.04399,-.0649,.01656]);
  assert.deepEqual(values('answer-back',4),[1.2148,4,2.2812,1.1164]);
  assert.equal(nodes['cold-17138-UTG-catch'].hands.KQs,undefined);
  assert.equal(nodes['cold-17138-BTN-catch'].hands.KQs,undefined);
});

test('the small blind covers the field behind it yet only the final caller closes the action',()=>{
  assert.deepEqual(values('last-caller',1),[0,44.96,11.88,100]);
  assert.deepEqual(values('last-caller',2),[53.35,59.85,59.72,67.62]);
  assert.deepEqual(values('last-caller',3),[-.73521,-.00818,-.03412,.22745]);
  assert.deepEqual(values('last-caller',4),[20,30,46,66]);
});
