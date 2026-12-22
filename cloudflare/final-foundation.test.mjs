import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import tables from './study/icm.json' with {type:'json'};
import {baseline,featuredStrategy,strategyLines,strategyTables} from './study/strategy-panel.js';
import {lessonExample} from './study/learning.js';
import {finalLessons} from './study/content/core/final-lessons.js';

function lesson(slug){
  const article=finalLessons.find(l=>l.id==='core-final-'+slug);
  assert.ok(article,'Missing FT foundation lesson '+slug);
  return article;
}
const values=(slug,i)=>lesson(slug).sections[i].chart.rows.map(([,v])=>v);

test('Each FT replay begins in the intended tournament and every example reaches its decision',()=>{
  assert.equal(finalLessons[0]?.id,'core-final-table');
  for(const article of finalLessons){
    const {id,topic,nodeIds,rotation,focus,focusByNode,sections}=article;
    assert.equal(topic,'final_table');
    const table=tables.find(t=>t.id===rotation.id);
    assert.equal(table.stage,'FT');
    assert.deepEqual(nodes[nodeIds[0]].stacks,table.stacks,id);
    assert.equal(nodes[nodeIds[0]].stage,'FT',id);
    assert.equal(new Set(nodeIds).size,nodeIds.length);
    for(const key of nodeIds){
      const n=nodes[key],hand=focusByNode?.[key]??focus;
      assert.ok(n?.hands[hand]?.reach>0,[id,key,hand].join(' '));
      assert.equal(n.street,'preflop');
      assert.ok(['ChipEV','ICM'].includes(n.mode));
      assert.ok(!n.stage||n.stage==='FT'||(id==='core-final-squeeze'&&['BUBBLE152PT','PCT25'].includes(n.stage)),key);
    }
    for(const {paragraphs,chart} of sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows')?.get,id);
      assert.ok(paragraphs[chart.after]&&chart.insight,chart.label);
      assert.ok(chart.rows.every(([k,v])=>k&&Number.isFinite(v)),chart.label);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5,chart.label);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('The risk reference is directional and does not become an opening percentage',()=>{
  const bf=values('table',0),rp=values('table',1);
  assert.deepEqual(bf,[1.34,2.13,1.3,2.06]);
  assert.deepEqual(rp,[7.29,18.01,6.48,17.27]);
  bf.forEach((x,i)=>assert.ok(Math.abs(100*x/(1+x)-50-rp[i])<.11));
  assert.deepEqual(values('table',3),[2.2,27.44,16.09,43.08]);
});

test('The same leader sits in two seats while each ChipEV reference keeps all eight stacks',()=>{
  const ids=lesson('leader').nodeIds;
  for(const [id,ref] of [['f17213-UTG','f7949-UTG'],['f17214-CO','f7941-CO']]){
    assert.ok(ids.includes(id)&&ids.includes(ref));
    assert.deepEqual(nodes[id].stacks,nodes[ref].stacks);
    assert.equal(nodes[id].actor,nodes[ref].actor);
  }
  assert.deepEqual(values('leader',0),[17.68,28.8,32.32,49.09]);
  assert.deepEqual(values('leader',2),[8.62,20.92]);
  assert.deepEqual(values('leader',3),[20.92,18.93,21.49]);
});

test('The 2bb raise really is all in, and the 18bb leader can lose at most 16bb',()=>{
  assert.equal(nodes['f17467-CO'].actions.find(a=>a.code==='R2').jam,true);
  const leader=nodes['f17310-BTN'];
  assert.deepEqual(leader.stacks.slice(5),[18,8,16]);
  assert.equal(leader.actions.find(a=>a.code==='R16').jam,true);
  assert.deepEqual(values('short',0),[61.09,31.07,46.01,27.01]);
  assert.deepEqual(values('short',3),[17.57,20.02,14.28,67.23]);
  assert.deepEqual(lesson('short').sections[3].chart.colors,['raise','jam','raise','jam']);
});

test('A 15bb BB pays the same 14bb against two buttons, yet 77 changes from fold to call',()=>{
  const [equal,unequal]=['t17468-BB-BTN-jam','t17636-BB-BTN-jam'].map(id=>nodes[id]);
  for(const n of [equal,unequal])assert.deepEqual([n.actor,n.depth,n.pot,n.line[0]],['BB',15,17.5,'F-F-F-F-F-R15-F']);
  assert.deepEqual(values('catch',0),[.74,3.7,14.05,24.27]);
  assert.deepEqual(values('catch',2),[58.37,58.63]);
  assert.deepEqual(values('catch',3),[-.30004,.17722]);
});

test('Cold calling, three-betting and re-shoving use distinct conditional ranges',()=>{
  assert.deepEqual(values('flat',1),[12.47,11.35,5.59,7.68]);
  assert.deepEqual(values('flat',4),[.092,.05516,-.01545]);
  assert.deepEqual(values('resteal',0),[.11,19.47]);
  assert.deepEqual(values('resteal',1),[-.03714,.19624]);
  assert.deepEqual(values('resteal',4),[.25861,.49793,.50614]);
});

test('BB call frequencies use the small open, and a suited connector is priced separately from a shove',()=>{
  assert.deepEqual(values('defend',0),[67.65,15.72,48.86,31.56]);
  assert.deepEqual(values('defend',3),[.02949,.01919,-.11985]);
});

test('A 65o five-bet has to reach the first raise and cannot be substituted for an all-in call',()=>{
  assert.deepEqual(values('four',3),[2.17,2.17,0]);
  assert.deepEqual(values('four',4),[.14466,-3.32984]);
});

test('The SB faces a final 12.5bb decision after the limp and two raises',()=>{
  const n=nodes['bift-C-R7-R17.5-R30'];
  assert.ok(lesson('blinds').nodeIds.includes('bift-C-R7-R17.5-R30'));
  assert.equal(n.pot,48.5);
  assert.deepEqual(values('blinds',2),[79.12,8.27,4.5,8.1]);
  assert.deepEqual(values('blinds',4),[.51412,.44899,-.00689,-.26048]);
});

test('The 250-player squeeze and the FT cold four-bet retain their own stage, prior actions and pot',()=>{
  const ids=lesson('squeeze').nodeIds;
  const examples=[
    ['sqi25a-BTN-SB-BB','PCT25','F-F-F-F-F-R2-C',6],
    ['cold-17657-BTN-BB','FT','F-F-F-F-F-R2-R7',11],
    ['cold-17657-BTN-jam-BB','FT','F-F-F-F-F-R2-R34',38]
  ];
  for(const [key,stage,line,pot] of examples){
    const n=nodes[key];
    assert.ok(ids.includes(key));
    assert.deepEqual([n.stage,n.line[0],n.pot],[stage,line,pot]);
    assert.deepEqual(n.stacks,nodes[ids[0]].stacks);
  }
  assert.deepEqual(values('squeeze',3),[.02263,.2036]);
  assert.deepEqual(values('squeeze',4),[1.46142,.9711,-2.87437]);
});

test('The pressure tool opens the same decision as the replay, including the size of the opening raise',()=>{
  for(const l of finalLessons){
    const {id,spot,hand,link}=featuredStrategy(l);
    const t=strategyTables().find(t=>t.id===id);
    assert.equal(strategyLines(t)[spot],l.nodeIds[0],l.id);
    assert.equal(hand,l.focus);
    if(l.strategyStudy){
      assert.equal(link,l.strategyStudy,l.id);
      assert.ok(l.nodeIds.includes(baseline(t,spot)),l.id);
    }
  }
});

test('Switching sides in the replay shows cards held by that player in the example',()=>{
  for(const [slug,key,hand] of [
    ['leader','ft-7941-CO-SB-R2','AKo'],
    ['catch','t17468-UTG','AKo'],
    ['defend','t17636-BTN','KJo'],
    ['four','t17488-BTN-BB3','QQ'],
    ['blinds','bift-C-R7-R17.5','A2o'],
    ['squeeze','sqi25a-BTN-SB-BB-jam-F','KJs']
  ]){
    const l=lesson(slug),group=l.nodeIds.map(id=>nodes[id]);
    assert.equal(lessonExample(l,group)(nodes[key]),hand,key);
  }
});
