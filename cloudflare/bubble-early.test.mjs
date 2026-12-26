import test from 'node:test';
import assert from 'node:assert/strict';
import {bubbleEarly} from './study/content/icm/bubble-early.js';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {planReplay} from './study/replay-motion.js';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';

const rows=(id,i)=>bubbleEarly.find(l=>l.id===id).sections[i].chart.rows.map(([,v])=>v);

test('the two early-position layouts and every replayed decision retain the intended player and stack',()=>{
  const layouts={t11600:[50,18,22,24,16,12,14,4],t11618:[24,18,22,50,4,12,14,16]};
  for(const l of bubbleEarly){
    const first=nodes[l.nodeIds[0]],{id,hero}=l.pressurePreset;
    const replay=planReplay(first).steps.at(-1);
    assert.equal(replay.seats[hero].name,first.actor);
    assert.deepEqual(first.stacks,layouts[id]);
    assert.equal(handClass(l.holding),l.focus);
    for(const key of l.nodeIds){
      const n=nodes[key],hand=l.focusByNode?.[key]??l.focus;
      const layout=n.stacks[0]===50?'t11600':'t11618';
      assert.deepEqual(n.stacks,layouts[layout]);
      assert.ok(n.hands[hand]?.reach>0,l.id+' '+key+' '+hand);
    }
  }
});

test('the same 24bb UTG shove has opposite effective-stack exposure and different costs holding AA',()=>{
  const id='bubble-early-aces';
  assert.deepEqual(rows(id,0),[2.4,13.12,13.18,2.41]);
  assert.deepEqual(rows(id,1),[34.7,23.95,17.42,16.95]);
  assert.deepEqual(rows(id,2),[.67858,.01459,.53278,.06822]);
  assert.deepEqual(rows(id,3),[9.39,7.27,13.47]);
  assert.deepEqual(rows(id,4),[84.55,87.34,86.59]);
  assert.equal(nodes['t11618-UTG'].hands.AA.freq[2],.0001);
});

test('KJs and QJs fill eight of about twenty combinations of the big stack shove that AA skips',()=>{
  const id='bubble-early-jack';
  assert.deepEqual(rows(id,0),[4.66,4,4,3.48,.17,0]);
  assert.deepEqual(rows(id,1),[.01186,.01045,-.00037,.00002,.00028]);
  assert.deepEqual(rows(id,2),[41.16,43.96,40.55,46.9]);
  assert.deepEqual(rows(id,3),[42.91,52.21,43.48,49.83]);
  assert.deepEqual(rows(id,4),[-.66334,-.78359,-.55554,-.6528]);
});

test('the small UTG+1 opening-rate difference hides opposite changes for A7o and Q9s',()=>{
  const id='bubble-early-switch';
  assert.deepEqual(rows(id,0),[20.69,19.66,19.5,18.58]);
  assert.deepEqual(rows(id,1),[6.8,20.54,13.26,25.51]);
  assert.deepEqual(rows(id,2),[48.05,2.93,.05,93.3,.01,64.13]);
  assert.deepEqual(rows(id,3),[6.52,7.52,26.92,33.06]);
  assert.deepEqual(rows(id,4),[.00012,-.00002,-.00302,.00017]);
});

test('LJ loses almost 64 combos of minraises and adds none in ICM, unlike the matched chip EV solutions',()=>{
  const id='bubble-early-deuce';
  assert.deepEqual(rows(id,0),[32.09,27.29,22.37,21.47]);
  assert.deepEqual(rows(id,1),[0,63.68,20.23,32.29]);
  assert.deepEqual(rows(id,2),[100,0,100,8.15,100,100,100,100]);
  assert.deepEqual(rows(id,3),[100,100,100,100,0,0]);
  assert.deepEqual(rows(id,4),[.92,4.57,8.14,2.19]);
});

test('66 has lower equity against the four-blind flat than against a shove only at UTG+1 in this pair of seats',()=>{
  const id='bubble-early-sixes';
  assert.deepEqual(rows(id,0),[35.16,100,38.11,100]);
  assert.deepEqual(rows(id,1),[38.12,44.36,46.61,44.45,56.02,44.83]);
  assert.deepEqual(rows(id,2),[38.12,50.84,50.6,57.64]);
  assert.deepEqual(rows(id,3),[0,100,0,100,0,98.64]);
  assert.deepEqual(rows(id,4),[.00008,-.83194,.04209,-.35507]);
});

test('both HJ seats can put in at most 16bb but the larger shove borrows heavily from suited hands',()=>{
  const id='bubble-early-eight';
  assert.deepEqual(rows(id,0),[48.77,62.49,25.31,25.37]);
  assert.deepEqual(rows(id,1),[12.8,22.39,2.01,10.66]);
  assert.deepEqual(rows(id,2),[0,100,0,100,0,100,0,100]);
  assert.deepEqual(rows(id,3),[.01287,.00277,.05195,.08274]);
  assert.deepEqual(rows(id,4),[39.44,41.85,36.48]);
});

test('HJ jams KQs almost always at 24bb and almost never at 50bb while Q2s reverses the other way',()=>{
  const id='bubble-early-queen';
  assert.deepEqual(rows(id,0),[99.96,0,100,100,0,100,100,100]);
  assert.deepEqual(rows(id,1),[.01035,-.00846,.0231,.00495,-.04698,.00787]);
  assert.deepEqual(rows(id,2),[139.82,12.73]);
  assert.deepEqual(rows(id,3),[45.83,42.85,34.4]);
  assert.deepEqual(rows(id,4),[0,100,100,0]);
});

test('against the unusual UTG shove AJo overtakes AQo, but the removal of KJs and QJs flips the order',()=>{
  const id='bubble-early-ajo';
  assert.deepEqual(rows(id,0),[29.13,0,100,100,100]);
  assert.deepEqual(rows(id,1),[70.1,59.2,68.8,68.8]);
  assert.deepEqual(rows(id,2),[60.61,59.91,55.82,57.67]);
  assert.deepEqual(rows(id,3),[-.01167,-.19737,.14484,.43798,.27598]);
  assert.deepEqual(rows(id,4),[29.13,100,0,100]);
});
test('the UTG shove faces the deeper HJ range before reaching the 4bb big blind',()=>{
  assert.deepEqual(rows('bubble-early-jack',5),[4.3,18.21,4.37,18.21]);
});

test('after a minraise HJ puts AQo all in and may reraise KJs, yet calls neither versus the open shove',()=>{
  assert.deepEqual(rows('bubble-early-aces',5),[3.36,5.23,1.53,3.73]);
  assert.deepEqual(rows('bubble-early-jack',6),[70.92,62.7,60.92,55.15]);
  assert.deepEqual(rows('bubble-early-ajo',5),[59.27,62.07,60.61,59.91]);
  assert.deepEqual(rows('bubble-early-ajo',6),[20.87,79.13,0,6.15,38.7,55.15]);
});

test('four-blind calls include weak hands in chip EV, reversing the UTG+1 equity comparison with 66',()=>{
  assert.deepEqual(rows('bubble-early-sixes',5),[64.81,52.59,65.01,54.59]);
});
test('the 50bb HJ already treats KQs and KQo differently in chip EV, but still folds Q2s',()=>{
  assert.deepEqual(rows('bubble-early-queen',5),[0,0,12.49,100,0,0]);
});


test('opening totals and seat responses show action colors while conditional showdown equity stays neutral',()=>{
  const {raise,call,jam}=actionColors;
  const colors=(suffix,i)=>{
    const c=bubbleEarly.find(l=>l.id==='bubble-early-'+suffix).sections[i].chart;
    return c.rows.map((_,j)=>chartColor(c,j));
  };
  for(const [name,i] of [['aces',1],['switch',0],['deuce',0],['eight',0]]){
    assert.deepEqual(colors(name,i),[raise,raise,raise,raise],name);
  }
  assert.deepEqual(colors('aces',3),[call,jam,call]);
  assert.deepEqual(colors('aces',4),[null,null,null]);
  assert.deepEqual(colors('aces',5),[call,raise,jam,call]);
  assert.deepEqual(colors('jack',5),[call,call,call,call]);
  assert.deepEqual(colors('switch',3),[jam,jam,null,null]);
});


test('in the 24bb UTG example BB shoves all QJs but only sometimes reraises A8o to six',()=>{
  const id='bubble-early-aces';
  assert.deepEqual(rows(id,6),[74.03,19.45,.64,5.88]);
  const c=bubbleEarly.find(l=>l.id===id).sections[6].chart;
  const {fold,call,raise,jam}=actionColors;
  assert.deepEqual(c.rows.map((_,i)=>chartColor(c,i)),[fold,call,raise,jam]);
  const bb=nodes['bub-11618-UTG-BB-R2'];
  assert.equal(bb.hands.QJs.freq.at(-1),1);
  assert.deepEqual(bb.hands.A8o.freq.slice(1),[0,.091,0]);
});

test('new BB shove hands account for the A7o and Q9s equity reversal when the big blind has 16bb',()=>{
  const id='bubble-early-switch';
  assert.deepEqual(rows(id,5),[5.09,5.3,43.49,36.31]);
  assert.deepEqual(rows(id,6),[43.49,27.12,36.31,30.7]);
  const c=bubbleEarly.find(l=>l.id===id).sections[5].chart;
  assert.deepEqual(c.rows.map((_,i)=>chartColor(c,i)),[actionColors.jam,actionColors.jam,null,null]);
});

test('a 16bb big blind can reraise LJ to five with weak aces and shove a different range',()=>{
  const id='bubble-early-deuce';
  assert.deepEqual(rows(id,5),[1.21,12.91,21.66,2.6,8.67,14.04]);
  assert.deepEqual(rows(id,6),[48.84,36.5,51.22,39.76]);
});

test('66 does better against a flat than a shove against both 16bb big blind responses',()=>{
  assert.deepEqual(rows('bubble-early-sixes',6),[55.75,47.32,53.02,56.58,46.41,48.91]);
});

test('the 16bb big blind shoves 44 versus the HJ minraise but folds it facing the shove',()=>{
  const id='bubble-early-eight';
  assert.deepEqual(rows(id,5),[100,0,21.62,0,76.86,100]);
  assert.deepEqual(rows(id,6),[42.38,36.05,41.69,33.93]);
  const c=bubbleEarly.find(l=>l.id===id).sections[5].chart;
  assert.deepEqual(c.rows.map((_,i)=>chartColor(c,i)),['jam','call','jam','call','jam','call'].map(a=>actionColors[a]));
});

test('KQs, KQo and Q2s against the minraise and all-in calling ranges when HJ has 50bb',()=>{
  assert.deepEqual(rows('bubble-early-queen',6),[63.51,39.65,61.52,36.29,45.15,31.54]);
});
