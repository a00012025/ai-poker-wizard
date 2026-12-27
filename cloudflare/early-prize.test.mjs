import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {replay} from './study/notation.js';
import {handClass} from './study/hand-classes.js';
import {lessonSequence,lessonExample} from './study/learning.js';
import {earlyPrizeTopics} from './study/content/pko/early-prize-topics.js';

const lessons=earlyPrizeTopics.flatMap(g=>g.list);
const lesson=key=>lessons.find(l=>l.id==='early-prize-'+key);
const values=(key,index)=>lesson(key).sections[index-1].chart.rows.map(row=>row[1]);

test('the selected hand can actually act at each price, including after a split opening range',()=>{
  assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length);
  for(const l of lessons){
    const group=lessonSequence(l).map(k=>nodes[k]),select=lessonExample(l,group);
    assert.equal(handClass(l.holding),l.focus,l.id);
    assert.equal(select(group[0]),l.focus,l.id);
    for(const node of group){
      assert.equal(node.mode,'PKO');
      assert.equal(replay(node).next,node.actor,l.id);
      assert.ok(node.hands[select(node)]?.reach>0,l.id+' '+node.actor);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after],l.id);
      assert.equal(new Set(chart.rows.map(r=>r[0])).size,chart.rows.length,chart.label);
      assert.ok(chart.rows.every(([name,n])=>name&&Number.isFinite(n)),chart.label);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('the opening table shows the same seats, action and remaining field as the first example',()=>{
  for(const [key,id] of [
    ['small-pairs','k11580-BB-UTG'],['cutoff-twos','k11580-BB-CO-jam'],
    ['queens-again','k11580-BTN-BB3'],['short-limp','k11580-BB-limp'],
    ['king-ten','k9361-BB-UTG'],['earlier-wheel','k9361-HJ'],['queen-suit','k9361-BB-CO'],
    ['last-chip','k9361-BTN-BB3'],['suited-jack','k11535-BTN-BB3-jam'],
    ['free-flop','k9361-SB'],['small-jam','k9361-BB-SB-jam'],
  ])assert.equal(lessonSequence(lesson(key))[0],id,key);
});

test('44 keeps a profitable call even where the shove has lower EV, and 76s moves the other way',()=>{
  assert.deepEqual(values('small-pairs',1),[20,24.97,26.14,29.66]);
  assert.deepEqual(values('small-pairs',2),[0,100,100,100,0,0,70.42,100]);
  assert.deepEqual(values('small-pairs',3),[-.0843,.05596,.10748,.15444]);
  assert.deepEqual(values('small-pairs',5),[30.12,50.31,0,100]);
  assert.deepEqual(values('small-pairs',6),[8.21,94.93,23.37,0]);
});

test('CO can jam 20bb but the 15bb big blind is only risking another 14bb',()=>{
  const node=nodes['k11580-BB-CO-jam'];
  assert.equal(node.pot,22.5);
  assert.equal(node.pot-(20-15)+14,31.5);
  assert.deepEqual(values('cutoff-twos',1),[27.37,28.56,16.16,10.91]);
  assert.deepEqual(values('cutoff-twos',2),[.44,100,90.87,100]);
  assert.deepEqual(values('cutoff-twos',4),[.15722,-.00697,.41064,.40598]);
});

test('the button opens only a fraction of its queens and the fraction changes before facing the 3bet',()=>{
  assert.deepEqual(values('queens-again',1),[5.22,10.67,50.99,38.72]);
  assert.deepEqual(values('queens-again',2),[.3174,6,.1908,3.798]);
  assert.deepEqual(values('queens-again',4),[99.86,1.48,100,100]);
  assert.deepEqual(values('queens-again',6),[1.42958,.15197,-.04955,-.35589]);
});

test('limp uses the free check as the baseline while a raise to 2bb is scarcely reached',()=>{
  assert.deepEqual(values('short-limp',1),[12.26,25.88,46.1,39.13]);
  assert.deepEqual(values('short-limp',3),[.04533,-.41354,-.55115,.05785,-.27528,-.37142]);
  assert.deepEqual(values('short-limp',6),[.0046,25.8843,39.1276]);
  assert.deepEqual(values('short-limp',7),[.35,97.6,99.97]);
});

test('the same bounty does not buy the same price against 22, 26 and 28bb opens',()=>{
  assert.deepEqual(values('king-ten',1),[15.16,18.25,21.81,15.51,18.31,22.11]);
  assert.deepEqual(values('king-ten',2),[99.89,27.89,2.33,80.07,9.17,.84]);
  assert.deepEqual(values('king-ten',3),[.01623,-.00045,-.00108,.00154,-.00056,-.00163]);
  assert.deepEqual(values('king-ten',5),[95.21,0,0,59.33,0,0]);
});

test('54s opens before the cutoff while 76s and Q9o are distinct edges',()=>{
  assert.deepEqual(values('earlier-wheel',1),[35.3,29.47,34.77,30.64]);
  assert.deepEqual(values('earlier-wheel',2),[.04005,-.02502,.03443,-.02314]);
  assert.deepEqual(values('earlier-wheel',4),[20.31,7.45,22.82,11.69]);
  assert.deepEqual(values('earlier-wheel',5),[0,100,0,100]);
});

test('same ranks and the same count of AA, KK and QQ do not justify jamming both KQ classes',()=>{
  assert.deepEqual(values('queen-suit',1),[0,79.52,0,65.85]);
  assert.deepEqual(values('queen-suit',2),[.00051,-.02498,.00051,-.02351]);
  assert.deepEqual(values('queen-suit',5),[86.76,88.73,34.72,27.07]);
});

test('each 750- or 500-player sequence keeps the exact action, including which blind faced the jam',()=>{
  const seats=['UTG','UTG+1','LJ','HJ','CO'];
  const both=[...seats,...seats.map(s=>'BB-'+s),'BB-BTN','BTN-BB3','BTN-BB3-jam','SB','BB-SB','BB-limp'];
  const seen=new Set(lessons.flatMap(l=>l.nodeIds));
  for(const [table,focus] of [
    ['k11587',['BB-UTG','BB-UTG+1','BB-CO','BTN-BB3','BB-limp']],
    ['k11580',[...both,'BB-CO-jam']],
    ['k9361',[...both,'BB-SB-jam']],
    ['k11535',[...both,'BB-SB-jam']],
  ])assert.deepEqual(focus.filter(k=>!seen.has(table+'-'+k)),[],table);
});

test('the button only has the 31.9bb option against 8bb at 750 players, and AJo takes both lines',()=>{
  assert.ok(nodes['k9361-BTN-BB3'].actions.some(a=>a.code==='R31.9'&&!a.jam));
  assert.ok(!nodes['k11535-BTN-BB3'].actions.some(a=>a.code==='R31.9'));
  assert.deepEqual(values('last-chip',1),[5.31,10.43,17.3]);
  assert.deepEqual(values('last-chip',2),[67.01,32.99,25.95,27.62,43.93,48.33]);
  assert.deepEqual(values('last-chip',3),[.07479,.06384,-.91874,-.8499]);
  assert.deepEqual(values('last-chip',5),[.00011,-.00507,.33557,.27984]);
});

test('a button call of the 32bb shove costs another 30bb and QJs blocks different hands than JTs',()=>{
  for(const id of ['k9361-BTN-BB3-jam','k11535-BTN-BB3-jam'])assert.equal(nodes[id].pot+30,65.5);
  assert.deepEqual(values('suited-jack',1),[43.62,.83,40.89,32.29,100,74.43]);
  assert.deepEqual(values('suited-jack',2),[.00181,-.06696,.00093,-.00993,.17928,.00204]);
  assert.deepEqual(values('suited-jack',4),[4.1508,2.4705,4.4352,3.1131,3.294,5.9136]);
  assert.deepEqual(values('suited-jack',5),[44.7,31.2,30.2,32.9,40.2,39.1]);
  assert.deepEqual(values('suited-jack',6),[.45497,.4118,.42105,.35213]);
});

test('a blind limp leaves a free check, facing 3bb does not, and 55 is a distinct case',()=>{
  assert.deepEqual(values('free-flop',1),[96.5,9.05,10.36,26.79,99.87,96.97]);
  assert.deepEqual(values('free-flop',2),[.00025,-.00057,-.00164,-.00143,.00236,.00247]);
  assert.deepEqual(values('free-flop',4),[-.05489,-.00853,-.00042,-.00077,.08167,.05792]);
  // The 750-player 44 row compares 7.5bb (0.46901) with a call (0.60010).
  assert.deepEqual(values('free-flop',5),[-.13109,-.13409,-.03387,-.04314]);
});

test('a rare open jam to 34bb leaves 2bb behind and gives the caller no knockout prize',()=>{
  assert.equal(nodes['k9361-BB-SB-jam'].pot+33,69);
  assert.deepEqual(values('small-jam',1),[.7011,.3121,14.7,13.65]);
  assert.deepEqual(values('small-jam',2),[2.5956,.0048,2.1648,.8676,.9312,1.212]);
  assert.deepEqual(values('small-jam',3),[.3608,.1446,.9312,1.212]);
  assert.deepEqual(values('small-jam',4),[-1.53867,-3.21924,-.0004,.07166,2.22073,2.39349]);
  assert.deepEqual(values('small-jam',5),[80.4,19,18.3,81,50,18.5]);
  assert.deepEqual(values('small-jam',6),[-.00402,-.20746,.23131,.03841,.02715,-.02503]);
});
