import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';
import {formats} from './study/content/pko/index.js';

const ten='response-10088-R5-R10',jam='response-10088-R5-R34',back='response-10088-push';
const open='k10088-SB',big='k10088-BB-SB';
function read(slug,...ids){
  const group=formats.find(g=>g.key==='covering-blind-jacks');
  const lesson=group?.list.find(l=>l.id==='covering-blind-'+slug);
  assert.ok(lesson,slug);
  const {nodeIds,examples}=lessonStudy(lesson).controls;
  assert.equal(nodeIds[0],ids[0]);
  assert.equal(examples[0],handClass(lesson.holding));
  for(const id of ids)assert.ok(nodeIds.includes(id),id);
  for(const [i,id] of nodeIds.entries()){
    const node=nodes[id],detail=node.hands[examples[i]];
    assert.ok(detail?.reach>0,id+' '+examples[i]);
    for(const field of ['freq','ev']){
      assert.equal(detail[field].length,node.actions.length);
      assert.ok(detail[field].every(Number.isFinite));
    }
    assert.deepEqual(node.stacks,[22,26,28,38,24,32,36,34]);
  }
  return (j,values,colors=null)=>{
    const {chart}=lesson.sections[j];
    assert.deepEqual(chart.rows.map(([,v])=>v),values,chart.label);
    assert.deepEqual(chart.colors,colors,chart.label);
  };
}

test('one queen removes both flats and jams from QJo at ten, but folds at 34',()=>{
  const a=read('jacks',ten,open,big,jam,back,'fu-10246-SB-R5-R10','fu-10246-SB-R5-R34');
  a(0,[47.83,56.03,99.98,23.06,100],'raise');
  a(1,[100,98.77,90.04,72.6,53.69,86.91,99.97,1.04],'jam');
  a(2,[-.00134,.0033,.02109,-.00979,-.1805],'jam');
  a(3,[.7704,.9596,1.4609,2.0334],'jam');
  a(4,[27.22,26.61,29.6,33.8,29.45]);
  a(5,[0,0,.76,70.52,0,0,100,100],'call');
  a(6,[-.76609,-.34999,3.15114,3.67363,.70219],'call');
});
test('flatting AA wins against the reraiser, 99 blocks K9o and Q9o folds while AA removes value calls',()=>{
  const a=read('aces',ten,back,open,big,jam);
  a(0,[.6552,4.0668,3.7608,3.51,4.3548,5.4774,4.902]);
  a(1,[100,100,100,54.68,100,100,0],'jam');
  a(2,[.22592,.19758,.06685,-.0025,.10613,.2456,-.27024],'jam');
  a(3,[56.2256,57.8086,59.096,53.4428,59.4008,55.9244,42.092],'fold');
  a(4,[54.8226,54.8226,54.8226,54.8226,51.5426,41.8426,35.6061],'call');
  a(5,[36.28,36.81,37.13,37.07,38.65,65.42,84.04]);
  a(6,[.84131,1.2372,3.09275,4.08311,5.61468,7.36495,10.76071],'call');
});
test('when BB has already put in ten, Q9o still folds although the known two-seat estimate exceeds 24/69',()=>{
  const a=read('last',back,ten,big,open);
  a(0,[53.27,7.96,1.11,63.75,100],'raise');
  a(1,[.00046,.14638,.05594,.00048,.12207],'raise');
  a(2,[6.3936,.9552,7.4388,2.8992,2.55,4]);
  a(3,[122.5029,117.2984,120.0844,111.4941,108.7862,107.6921],'jam');
  a(4,[34.8,32.34,36.62,40.4,48.74,52.7]);
  a(5,[-2.14667,-2.75705,-1.64719,-.57706,1.57461,2.59298],'call');
  a(6,[0,0,0,0,100,100],'call');
});

const ordinary=['t10246-SB','t10246-BB-SB','fu-10246-SB-R5-R34'];
test('the direct shove is a different range, A9o and KQo barely call despite the prize, AJo gains materially',()=>{
  const a=read('direct',jam,open,big,...ordinary);
  a(0,[10.83,22.99,26.65,47.16,5.43,15.53,30.33,99.99,99.98,33.09,10.92,67.78],'raise');
  a(1,[21.37,0,.49,0,100,98.13,51.45,100,100,27.5,100,99.93],'jam');
  a(2,[.13,.13,.1,.17,.16,.15,20.93,19.21,18.61,24.69,23.84,23.73]);
  a(3,[45.88,48.48,49.41,44.9,62.16,65.38,44.75,50.86,55.53,44.61,51.47,53.22]);
  a(4,[0,.01,.76,0,99.79,99.98,61.67,100,100,50.22,100,100],'call');
  a(5,[-1.38992,-.77983,-.51927,-1.69467,.94308,1.59534,.00481,1.80117,3.15114,.00057,.84131,1.2372],'call');
  a(6,[.00481,.70219,.00057,.69827],'call');
});
test('chip equity of a direct shove is available only from complete parents on both tables',()=>{
  for(const id of [open,big,...ordinary.slice(0,2)]){
    const n=nodes[id];
    assert.equal(Object.keys(n.hands).length,169,id);
    for(const deal of Object.values(n.hands))assert.equal(deal.freq.length,n.actions.length);
  }
});

test('stack, positions and amounts separate the two 34bb prices and identify who covers whom',()=>{
  const after=nodes[ten],direct=nodes[jam],final=nodes[back];
  assert.deepEqual([after.actor,direct.actor,final.actor],['SB','SB','BB']);
  assert.deepEqual([after.pot,direct.pot,final.pot],[16,40,45]);
  assert.equal(direct.pot+29,final.pot+24);
  assert.deepEqual(direct.stacks.slice(-2),[36,34]);
  assert.deepEqual(direct.bounties.slice(-2),[5.502,5.502]);
  for(const [a,b] of [['R5',big],['R10',ten],['R34',back]])assert.equal(nodes[b].line[0].split('-').at(-1),a);
  assert.equal(nodes[back].parent,ten);
});

test('rare missing responses are isolated, not assumed to be folds or filled with the grid',()=>{
  for(const [prior,action,after,count,weight] of [
    [open,'R5',ten,10,.0952],[open,'R5',jam,10,.0952],[big,'R10',back,8,.06080012],
  ]){
    const n=nodes[prior],i=n.actions.findIndex(a=>a.code===action);
    const omitted=Object.entries(n.hands).filter(([h,row])=>row.freq[i]>0&&!nodes[after].hands[h]);
    assert.equal(omitted.length,count,after);
    assert.ok(Math.abs(omitted.reduce((s,[,row])=>s+row.freq[i]*row.reach,0)-weight)<1e-7,after);
  }
});
