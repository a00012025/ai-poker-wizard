import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

const entry=slug=>articleById.get('core-bvb-'+slug);
function values(slug){
  const entryRow=entry(slug);
  assert.ok(entryRow?.lesson,slug);
  return entryRow.lesson.sections.map(({chart})=>chart.rows.map(([,v])=>v));
}

test('AA stops flatting the open but prefers to call after its own three-bet is raised',()=>{
  const [flat,edge,pairs,aces,replies,spr,again]=values('open-aces');
  assert.deepEqual(flat,[100,100,67.5,3.5,0]);
  assert.deepEqual(edge,[-.146,-.002,.006,.419]);
  assert.deepEqual(pairs,[.126,.016,-.002]);
  assert.deepEqual(aces,[2,4,2.74,5.47]);
  assert.deepEqual(replies,[43.14,40.83,12.67,14.88]);
  assert.deepEqual(spr,[3.94,1.37,5.81,2.16]);
  assert.deepEqual(again,[2.617,2.673,3.41,5.059]);
});

test('A2o and 55 stop shoving for different alternatives and KQo only faces a jam where one occurs',()=>{
  const [jam,price,defence,raise,edge,queen,again]=values('open-deuce');
  assert.deepEqual(jam,[98,63.25,36.54,0]);
  assert.deepEqual(price,[.175,0,-1.079,-2.457]);
  assert.deepEqual(defence,[1.871,-1.079,3.179,1.037]);
  assert.deepEqual(raise,[37.54,0,73.5,0]);
  assert.deepEqual(edge,[0,-.002,.017]);
  assert.deepEqual(queen,[26.5,56.22,62,57.5]);
  assert.deepEqual(again,[-.302,-.402,-.566,-3.145]);
});

test('44 and 55 choose different four-bet sizes after a rare direct open, and A5o can only rejam over the smaller one',()=>{
  const [opened,reraised,small,push,ace,equity,price]=values('open-fives');
  assert.deepEqual(opened,[45,42.5,20,7]);
  assert.deepEqual(reraised,[.59,5.48,13.5,12.92]);
  assert.deepEqual(small,[7.56,41.51,0,91.43]);
  assert.deepEqual(push,[.141,-.004,.116,-.012]);
  assert.deepEqual(ace,[-5.555,.258,.341,-.078]);
  assert.deepEqual(equity,[54.59,67.45,53.86,54.63]);
  assert.deepEqual(price,[6.924,7.634,7.514,8.718]);
});

test('the 100bb shove reappears in just three weighted hands, and the BB can rejam suited wheel aces over 27bb',()=>{
  const [all,weights,gap,connectors,pay,reply,ev,rare]=values('open-wheel');
  assert.deepEqual(all,[4.2,.01,.85]);
  assert.deepEqual(weights,[.768,.184,.168]);
  assert.deepEqual(gap,[-.4,-.351,-.004,-.006]);
  assert.deepEqual(connectors,[2.342,-4.802,3.469,-3.268]);
  assert.deepEqual(pay,[29.951,-5.924,.018,-8.304]);
  assert.deepEqual(reply,[49.38,89.48]);
  assert.deepEqual(ev,[-4.565,-5.392,5.291,29.236]);
  assert.deepEqual(rare,[.73,-1.298,19.329,15.021]);
});

test('direct-open chapters keep the acting seat, study hand and replay on direct opens in the native equal-stack book',()=>{
  for(const chain of [
    ['three-bet','open-aces','open-deuce','four-bet'],
    ['four-bet','open-fives','open-wheel','same-price']
  ]){
    for(const [i,slug] of chain.entries()){
      if(i)assert.equal(entry(chain[i-1]).next.id,'core-bvb-'+slug);
      if(!i||i===chain.length-1)continue;
      const {lesson}=entry(slug);
      const {nodeIds,examples}=lessonStudy(lesson).controls;
      const n=nodes[nodeIds[0]];
      assert.equal(n.actor,chain[0]==='three-bet'?'BB':'SB');
      assert.equal(examples[0],lesson.focus);
      for(const [j,id] of nodeIds.entries()){
        const m=nodes[id];
        assert.equal(m.mode,'ChipEV');
        assert.equal(m.gametype,'MTTGeneral');
        assert.ok(!m.board&&m.stacks.every(s=>s===m.depth),id);
        assert.match(m.line[0],/^F-F-F-F-F-F(?:-R(?:3(?:\.5)?|4)(?:-|$)|$)/,id);
        assert.ok(m.hands[examples[j]]?.reach>0,id+' '+examples[j]);
      }
    }
  }
});
