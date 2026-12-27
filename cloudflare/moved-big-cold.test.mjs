import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonStudy} from './study/lesson-study.js';
import {movedBigGroups} from './study/content/preflop/moved-big-lessons.js';

const pick=k=>movedBigGroups.flatMap(g=>g.list).find(l=>l.id==='moved-big-'+k);
const values=(k,i)=>pick(k).sections[i].chart.rows.map(([,v])=>v);

import nodes from './study/data.js';

const prior=['cold-8011-UTG-BB','fu-8011-UTG+1-BB','fu-8011-LJ-BB','fu-8011-HJ-BB'];
const late=['cold-8011-CO-BB','cold-8011-BTN-BB','cold-8011-cold-BB'];

test('UTG has only 22bb but BB can still risk 34bb against SB, with and without KQ blockers',()=>{
  const k='cold-king',l=pick(k),c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],prior[0]);
  assert.equal(c.holding,'KsQs');
  for(const [i,id] of prior.entries()){
    const x=nodes[id];
    assert.ok(c.nodeIds.includes(id)&&c.nodeIds.includes(x.parent));
    assert.deepEqual([x.actor,x.depth,x.pot,nodes[x.parent].depth],['BB',34,i===3?11.5:11,36]);
    assert.deepEqual(x.actions.map(a=>a.code),['F',i===3?'R15':'R14','RAI']);
  }
  assert.deepEqual(values(k,0),[1.29,3.46,1.25,3.49,.65,4.75,.05,6.41]);
  assert.deepEqual(values(k,1),[2*22+7+1,2*34+2+1,3*22+1,2*(34-22)]);
  assert.deepEqual(values(k,2),[51.98,48.02,26,73.99,3,96.84,.01,99.99]);
  assert.deepEqual(values(k,3),[12,19.11,6,14.33,9,16.65,6,14.33]);
  assert.deepEqual(values(k,4),[.63585,.65468,.41523,.40965,.20934,.24073,.47453,.65274]);
  assert.deepEqual(values(k,5),[-.02999,-.14389,.0364,.02348,-.1348,-.74402,-.56552,-1.01805]);
  assert.deepEqual(l.sections[2].chart.colors,Array(4).fill(['raise','jam']).flat());
});

test('AA uses 15bb only 4.23% vs HJ, yet makes up over a third of that rare size before removal',()=>{
  const k='cold-aces',l=pick(k),c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],prior[3]);
  assert.equal(c.holding,'AsAd');
  assert.deepEqual(values(k,0),[99.96,99.95,49.65,4.23]);
  assert.deepEqual(values(k,1),[6,17.05,6,16.56,2.98,8.56,.25,.69]);
  assert.deepEqual(values(k,2),[35.18,36.22,34.81,36.88]);
  assert.deepEqual(values(k,3),[6,1.99,2.9,2.08]);
  assert.deepEqual(values(k,4),[40.76,24.88,26.09,9.89]);
  assert.deepEqual(values(k,5),[.12465,.00514,-.03487,-.01721,-.0262,-.04375]);
  assert.deepEqual(l.sections[1].chart.colors,Array(8).fill('raise'));
  assert.equal(l.sections[5].chart.colors,null);
});

test('Three 10.5bb pots do not give AJo the same opportunity and BTN 3bet is not SB’s folded node',()=>{
  const k='cold-jack',l=pick(k),c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],late[1]);
  assert.equal(c.holding,'AsJd');
  for(const i of [...late,'s17657-CO','s17657-BTN','as30-BTN','cold-8011-cold-SB','as30-SB','cold-8011-BTN-SB']){
    assert.ok(c.nodeIds.includes(i),i);
  }
  for(const [j,id] of late.entries()){
    const n=nodes[id],jam=n.actions.at(-1);
    assert.deepEqual([n.pot,n.actor,n.depth,jam.code,jam.jam],[10.5,'BB',34,j===2?'R32':'RAI',true]);
  }
  assert.deepEqual(values(k,0),[16.55,.07,1.79,98.21,0,0]);
  assert.deepEqual(values(k,1),[33,2*34+3,33,2*34+3,31,2*32+3.5]);
  const {positions,stacks,depth}=nodes[late[2]];
  const opponents=['CO','BTN'].map(seat=>stacks[positions.indexOf(seat)]);
  const left=depth-Math.max(...opponents);
  assert.equal(left,2);
  const amounts=l.sections[1].paragraphs.map(p=>[...p.matchAll(/(\d+(?:\.\d+)?)bb/g)].map(m=>+m[1]));
  assert.ok(amounts.some(a=>[depth,...opponents,left].every(x=>a.includes(x))));
  assert.deepEqual(values(k,2),[35.19,49.73,7.77,11.54,4.34]);
  assert.deepEqual(values(k,3),[26.59,2.87,31.27,11.39,17.13,3.89]);
  assert.deepEqual(values(k,4),[32.96,25.22,36.86]);
  assert.deepEqual(values(k,5),[-.02663,-.16788,1.41695,1.41974,-.50457,-.5911]);
  assert.deepEqual(values(k,6),[1.41974,-.5911,2.66469,.7428,3.33315,.81855]);
  assert.deepEqual(l.sections[0].chart.colors,Array(3).fill(['raise','jam']).flat());
});

test('With CO 24 and BTN 32, 88 faces one more live opponent in SB than in BB',()=>{
  const k='cold-eights',l=pick(k),c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],late[2]);
  assert.equal(c.holding,'8s8d');
  const sb=nodes[late[2]].parent;
  assert.deepEqual([nodes[sb].pot,nodes[sb].depth,nodes[sb].actions.at(-1).code],[10.5,36,'R34']);
  assert.ok(c.nodeIds.includes(sb)&&c.nodeIds.includes('as30-BTN'));
  assert.deepEqual(values(k,0),[98.95,1.03,.02,4.45,1.82,93.73]);
  assert.deepEqual(values(k,1),[33.5,31,31.5,31]);
  assert.deepEqual(values(k,2),[46.32,45.93]);
  assert.deepEqual(values(k,3),[-.13029,-.16753,-.02868,.04817]);
  assert.deepEqual(values(k,4),[-.24479,-.02063,-.16753,.04817,.08543,.35933,2.21899,2.5381]);
  assert.deepEqual(values(k,5),[-1.06355,-.5911,.07982,.81855,.53406,.64508]);
  assert.deepEqual(l.sections[0].chart.colors,['fold','raise','jam','fold','raise','jam']);
});

test('99 is present in one SB 6.5bb range but absent in the other, so an extra pip removes different hands',()=>{
  const k='cold-nines',l=pick(k),c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],late[1]);
  assert.equal(c.holding,'9s9d');
  assert.deepEqual(values(k,0),[77.5,99.83,99.92,100,99.99,100]);
  assert.deepEqual(values(k,1),[0,100,96.03,3.97,36.9,63.1,100,0]);
  assert.deepEqual(values(k,2),[0,0,5.76,.96,2.21,.37,6,1]);
  assert.deepEqual(values(k,3),[49.19,49.26,50.31,52,53.18,56.9]);
  assert.deepEqual(values(k,4),[.21243,.5501,.23462,1.89526,1.22841,4.20564]);
  assert.deepEqual(values(k,5),[-.37901,-.00378,.08736,.59222,.0186,.64261]);
  assert.deepEqual(l.sections[1].chart.colors,Array(4).fill(['raise','jam']).flat());
  assert.deepEqual(l.sections[2].chart.colors,Array(8).fill('raise'));
  assert.equal(l.sections[3].chart.colors,null);
});
