import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {bountyView} from './study/knockout-lab.js';
import {articleText} from './study/documents.js';
import nodes from './study/data.js';
import {gap} from './study/frequency.js';

const king='blind-five-bet-king';
const ten='prize-comparisons-last-nineteen';
const icm='bi25a-R3-R7.5-R15',pko='bp25-R3-R7.5-R15';
const early='bi25-R3-R7.5',late='bi15-R3.5-R8';
function lesson(id){
  const entry=articleById.get(id);
  assert.equal(entry?.chapter.route,id===king?'icm':'pko',id);
  return entry.lesson;
}
function figure(id,index,values,colors=null){
  const chart=lesson(id).sections[index].chart;
  assert.deepEqual(chart.rows.map(([,v])=>v),values,chart.label);
  assert.deepEqual(chart.colors,colors);
}

test('K5o has the same investment facing a 15bb four-bet or an effective jam, but only one path can induce a fold',()=>{
  const small=early+'-R15',direct=early+'-R30';
  assert.equal(nodes[small].pot,23.5);
  assert.equal(nodes[direct].pot+22.5,61);
  assert.equal(nodes[small].hands.K5o.reach,nodes[direct].hands.K5o.reach);
  assert.equal(nodes[small].hands.K5o.reach,2.7024);
  figure(king,0,[96.77,0,100,100],['jam','call','jam','call']);
  figure(king,1,[11.97,1.92,2.7,2.62,1.05,1.05],['raise','jam','raise','jam','raise','jam']);
  assert.equal(gap(small,'K5o','R30','F'),.00427);
  assert.equal(gap(direct,'K5o','C','F'),-2.31906);
});

test('The king removes KK and AK calls but the five also removes some folding A5o',()=>{
  const reply=nodes[early+'-R15-R30'];
  const {KK,AKo,A5o,A9o}=reply.hands;
  assert.equal(KK.reach*3/6,2.0973);
  assert.equal(AKo.reach*9/12,5.8446);
  assert.equal((A5o.reach*9/12).toFixed(4),'1.6362');
  assert.deepEqual([KK,AKo,A5o,A9o].map(d=>d.freq[0]),[0,0,1,1]);
  figure(king,2,[8,5.24,1.64,2.1,5.84],['fold','fold','fold','call','call']);
  figure(king,3,[27.88,22.67,35.15]);
  figure(king,4,[-.00339,.00427,.05836]);
});

test('The 16bb response has missing low-weight holdings, so its raw fold frequency cannot be rebuilt from eight classes',()=>{
  const back=nodes[late],reply=nodes[late+'-R16-R30'];
  const sum=Object.values(reply.hands).reduce((s,r)=>s+r.reach,0);
  const opened=Object.values(back.hands).reduce((s,r)=>s+r.reach*r.freq[2],0);
  assert.deepEqual([sum.toFixed(2),opened.toFixed(2)],['1.40','1.64']);
  assert.equal(gap(late+'-R16','K5o','R30','F'),-.39169);
  figure(king,5,[14.78,1.99,37.14,38.16],['raise','raise','fold','fold']);
  const md=articleText(articleById.get(king));
  assert.ok(md.includes('1.64 組')&&md.includes('1.40 組'));
});

test('The bounty comparison opens the same 19bb call following six folds and three successive raises',()=>{
  const regular=icm+'-R34',jam=pko+'-R34';
  for(const id of [regular,jam]){
    const n=nodes[id];
    assert.equal(n.line[0],'F-F-F-F-F-F-R3-R7.5-R15-R34');
    assert.deepEqual(n.stacks.slice(-2),[36,34]);
    assert.equal(n.pot+19,69);
    assert.equal(n.actor,'SB');
  }
  const {bounty}=lessonStudy(lesson(ten));
  const {current}=bountyView(bounty.split('/'));
  assert.deepEqual([current.id,current.pair,current.knockout.value,current.regular.value],[jam,regular,1,.0007]);
  figure(ten,0,[.07,100,12.69,100,100,100],'call');
  figure(ten,1,[2.03,.41,9.94,2.04], 'raise');
  figure(ten,2,[33.58,29.61,34.62,31.41,38.19,35.23]);
});

test('ATo does not need higher showdown equity in order for its call to improve with a bounty',()=>{
  figure(ten,3,[3.66,0,1.12,3,6.26,1.74],'jam');
  figure(ten,4,[-.11232,.37846,-.06061,.65957,.72223,1.64838]);
  figure(ten,5,[3,5.99,.91,.45],'jam');
  const bb=nodes[pko].hands;
  assert.equal((bb.TT.reach*bb.TT.freq[3]/2).toFixed(4),'2.9967');
  assert.equal(gap(pko+'-R34','A9o','C','F'),-.04323);
});

test('The 33.9bb branch is not a 34bb all-in, leaving both a flat and a re-raise for the SB',()=>{
  const smaller=pko+'-R33.9',again=smaller+'-R34';
  assert.equal(nodes[smaller].actions.at(-1).jam,true);
  assert.equal(nodes[again].actor,'BB');
  assert.equal(nodes[again].actions[1].freq,1);
  figure(ten,6,[45.7,54.3,45.97,54.03],['call','jam','call','jam']);
  const {nodeIds}=lesson(ten);
  for(const id of [smaller,again])assert.ok(nodeIds.includes(id),id);
});

for(const [id,example] of [[king,'K5o'],[ten,'ATo']])test(id+' shows only holdings with positive reach at each recorded seat',()=>{
  const l=lesson(id),{controls}=lessonStudy(l);
  assert.equal(controls.examples[0],example);
  for(const [i,key] of controls.nodeIds.entries()){
    const n=nodes[key];
    assert.ok(n.hands[controls.examples[i]]?.reach>0,key);
    assert.ok(['SB','BB'].includes(n.actor));
    assert.equal(n.line[0].split('-').filter(c=>c==='F').length,6,key);
  }
});
