import test from 'node:test';
import assert from 'node:assert/strict';
import daily from '../src/training/daily_topics.json' with {type:'json'};
import {turnCourseCore as course} from './study/content/core/core-turn.js';
import nodes from './study/data.js';

const topics = [...Object.keys(daily.postflop).filter(k=>k.startsWith('turn_')),...Object.keys(daily.mixed)];
const lesson = topic=>course.find(l=>l.topic===topic);
const values = (topic,i=0)=>lesson(topic).sections.filter(s=>s.chart)[i].chart.rows.map(([,x])=>x);

test('turn lessons describe betting lines in the text, tags and chart titles',()=>{
  for(const {nodeIds,id,topic,...content} of course){
    assert.doesNotMatch(JSON.stringify(content),/\b(?:X-X|B-C|X-R-C)\b/,topic);
  }
});

test('the last four lessons teach the /today turn branches before returning to mixed flops',()=>{
  assert.deepEqual(course.map(l=>l.topic),topics);
  for (const [i,line] of ['X-X','X-R1.9-C','X-R1.9-R7.1-C'].entries()){
    const l=course[i];
    const turns=l.nodeIds.slice(0,3).map(id=>nodes[id]);
    assert.deepEqual(new Set(turns.map(n=>n.board)),new Set(['7d6c5c2h','7d6c5cKd','7d6c5c9c']));
    for (const t of turns){
      assert.deepEqual([t.mode,t.depth,t.line[0],t.line[1]],['ChipEV',30,'F-F-F-F-F-R2.1-F-C',line]);
      assert.ok(t.hands[l.focus]?.reach>0,t.board);
    }
  }
});

test('the checked-back range keeps more top sets than straights despite the combo counts',()=>{
  const n=nodes['c30-BTN-7d6c5c-X'];
  const retained=h=>n.hands[h].reach*n.hands[h].freq[n.actions.findIndex(a=>a.code==='X')];
  assert.ok(retained('77')>1.5 && retained('98o')<.02 && retained('88')<.01);
  assert.deepEqual(values('turn_xx'),[0.1,51.1,98.5]);
});

test('high second-barrel frequency on a three-flush board does not justify the same large bet with QQ',()=>{
  assert.deepEqual(values('turn_bc'),[60.3,67.9,66.1]);
  assert.deepEqual(values('turn_bc',1),[0.29,-0.23,-0.44]);
  const n=nodes['c30-BTN-7d6c5c9c-X'];
  const ev=code=>n.hands.QQ.ev[n.actions.findIndex(a=>a.code===code)];
  assert.ok(ev('R3.15')>ev('X') && ev('R3.15')-ev('R7.9')>.49);
});

test('with the same seats and board, 98s reverses its preference and 88 still bets after a check',()=>{
  const l=lesson('mixed_flop');
  const ns=l.nodeIds.map(id=>nodes[id]);
  assert.deepEqual(new Set(ns.map(n=>n.line[0])),new Set(['F-F-F-F-F-R2.1-F-C','F-F-F-F-F-R2.1-F-R8.2-C']));
  for(const n of ns){
    assert.equal(n.board,'7d6c5c');
    assert.equal(n.mode,'ChipEV');
    assert.equal(n.hands[l.focus].reach>0,true);
  }
  assert.deepEqual(values(l.topic),[69.7,14.9]);
  const checks=ns.filter(n=>n.line[1]==='X');
  assert.deepEqual(values(l.topic,1),[51.5,54.9,2.9,81.5]);
  for(const n of checks){
    const x=n.actions.findIndex(a=>a.code==='X');
    assert.ok(n.hands['88'].freq[x]<.001);
  }
  assert.deepEqual(checks.map(n=>+(n.hands['98s'].reach*n.hands['98s'].freq[n.actions.findIndex(a=>a.code==='X')]).toFixed(2)),[.12,3.26]);
  // 9c removes the flush draw that checked back. 9d blocks a different suit.
  assert.deepEqual(values(l.topic,3),[.118,.003,.117,3.262,2.47,2.484]);
});

test('the check-raise leaves BTN facing only the unpaid amount, then both players have about one pot behind',()=>{
  const l=lesson('turn_xrc');
  const ns=l.nodeIds.map(id=>nodes[id]);
  const flop=ns.find(n=>n.line[1]==='X-R1.9-R7.1');
  assert.equal(flop.actor,'BTN');
  assert.equal(flop.pot,14.7);
  const turn=ns.find(n=>n.street==='turn');
  assert.equal(turn.pot,19.9);
  assert.equal((100*(turn.pot-flop.pot)/turn.pot).toFixed(1),'26.1');
  assert.equal(((turn.depth-2.1-7.1)/turn.pot).toFixed(2),'1.05');
});

test('BB probes more often on the deuce but protecting top pair and getting paid with the nuts need different sizes',()=>{
  assert.deepEqual(values('turn_xx',1),[69.9,37.3,23.7]);
  const n=nodes['xx-2h'];
  const over=n.actions.findIndex(a=>a.code==='R11.4');
  const eq=(h,alt)=>+(n.hands[h].ev[over]-n.hands[h].ev[n.actions.findIndex(a=>a.code===alt)]).toFixed(2);
  assert.ok(n.hands.A7o.freq[over]>.99 && n.hands['98o'].freq[over]===0);
  assert.equal(eq('A7o','X'),.03);
  assert.equal(eq('98o','R3.15'),-.77);
});

test('the BB jam chart conditions on a called check-raise, while the A7o comparison conditions on the same turn',()=>{
  assert.deepEqual(values('turn_xrc'),[63.4,43.7,1.7]);
  assert.deepEqual(values('turn_xrc',1),[99.1,.7,100]);
  const onDeuce=lesson('turn_xrc').nodeIds.map(id=>nodes[id])
    .filter(n=>n.board==='7d6c5c2h'&&n.actor==='BB');
  assert.deepEqual(new Set(onDeuce.map(n=>+n.hands.A7o.reach.toFixed(2))),new Set([2.99,1.45,.12]));
  const n=nodes['xr-2h'];
  const jam=n.actions.findIndex(a=>a.jam);
  assert.ok(n.hands['76s'].freq[jam]>.99);
  assert.equal(n.hands['98o'].freq[jam],0);
  assert.equal(+(n.hands['98o'].ev[jam]-n.hands['98o'].ev[n.actions.findIndex(a=>a.code==='X')]).toFixed(2),-1.07);
});
