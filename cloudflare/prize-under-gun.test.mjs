import assert from 'node:assert/strict';
import {test} from 'node:test';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText} from './study/documents.js';
import {bountyView} from './study/knockout-lab.js';
import {gap} from './study/frequency.js';
import {potLayers} from './study/pot-layers.js';
import {classes,available,classSize,handFrequency} from './study/hand-classes.js';
import showdown from './study/showdown.json' with {type:'json'};

const queen='under-gun-ace-queen',jacks='prize-comparisons-jacks';
const regular='cold-11617-UTG-',bounty='cold-11943-UTG-';

function lesson(id){
  const result=articleById.get(id);
  assert.equal(result?.chapter.route,id===queen?'icm':'pko',id);
  return result.lesson;
}

function graph(id,i,values,colors=null){
  const chart=lesson(id).sections[i].chart;
  assert.deepEqual(chart.rows.map(row=>row[1]),values,chart.label);
  assert.deepEqual(chart.colors,colors);
}

test('UTG compares 4.5bb and 34bb only after the big blind folds. The uncalled 12bb is returned',()=>{
  const small=nodes[regular+'back'],all=nodes[regular+'jam-back'];
  assert.equal(small.line[0],'R2-F-F-F-F-F-R4.5-F');
  assert.equal(all.line[0],'R2-F-F-F-F-F-R34-F');
  assert.equal(small.pot+2.5,11);
  assert.equal(all.pot+20-12,46);
  const pots=potLayers([
    {seat:'UTG',paid:22,folded:false},{seat:'SB',paid:34,folded:false},
    {seat:'BB',paid:1,folded:true}
  ]);
  assert.deepEqual(pots.refund,{seat:'SB',amount:12});
  assert.deepEqual(pots.pots.map(p=>p.amount),[46]);
  graph(queen,0,[98.37,0,32.38,0,0,99.79],'call');
  graph(queen,1,[7.25,.59,96.56,97.82],['raise','jam','fold','fold']);
});

test('Holding AQs leaves similar masses of AKo, but an entirely different denominator in each raise',()=>{
  const hand=nodes[regular+'SB'].hands.AKo;
  assert.deepEqual(hand.freq.slice(-2).map(p=>+(9*p).toFixed(2)),[4.57,4.43]);
  graph(queen,2,[6.15,71.98]);
  graph(queen,3,[56.62,37.27,54.17,33.58,61.34,51.44]);
  assert.equal(gap(regular+'jam-back','AQs','C','F'),-3.27578);
});

test('The small blind never three-bets AQs here, and there are fewer than six tens left to call',()=>{
  assert.equal(nodes[regular+'SB'].hands.AQs.freq[1],1);
  assert.equal(nodes[regular+'catch'].hands.AQs,undefined);
  assert.equal(nodes[regular+'catch'].hands.TT.reach,.9486);
  graph(queen,4,[9.39,0,6.8,0,.95,.95],['raise','call','raise','call','raise','call']);
  graph(queen,5,[-.04716,.1723,-.02314,-.33832]);
  graph(queen,6,[.1881,.19086,.22155,.25925]);
});

test('The bounty lab compares the same original three-bet decision, with a 0.5bb size change before UTG replies',()=>{
  const {bounty:path}=lessonStudy(lesson(jacks));
  const {current}=bountyView(path.split('/'));
  assert.deepEqual([current.id,current.pair],[bounty+'SB',regular+'SB']);
  assert.deepEqual([current.regular.value,current.knockout.value],[.2865,.9995]);
  assert.equal(nodes[regular+'back'].pot+2.5,11);
  assert.equal(nodes[bounty+'back'].pot+3,12);
  graph(jacks,0,[28.65,99.95,15.81,23.45,50.78,99.73],'raise');
  graph(jacks,1,[96.56,96.55,87.82,0,85.41,0,30.18,95.79],'fold');
});

test('UTG is more likely to jam JJ, but not AA. The responder after a shove is now the SB',()=>{
  // PKO JJ arrives with 5.9994 combos. The 4.8258 that shove are 80.44% of that range.
  assert.equal(nodes[bounty+'back'].hands.JJ.reach,5.9994);
  graph(jacks,2,[4.23,80.44,23.41,39.95,71.87,99.2,0,0],'jam');
  graph(jacks,3,[-.02314,.00049,-.02925,-.0003,.00254,.00297,-.33832,-.37372]);
  graph(jacks,4,[6.09,11.97,1.72,6,.95,1.41],'call');
  for(const [id,price] of [[regular,17.5],[bounty,17]]){
    assert.equal(nodes[id+'catch'].actor,'SB');
    assert.equal(nodes[id+'catch'].pot+price,46);
    assert.equal(nodes[id+'catch'].hands.AQo.freq[0],1);
  }
});

test('Reweighting JJ against callers is not the same as holding JJ and considering a call',()=>{
  graph(jacks,5,[33.67,38.34,40.72,48.7,37.45,39.93]);
  graph(jacks,6,[47.93,46.48,46.18,40.4,34.27,33.25]);
  const sb=nodes[bounty+'SB'];
  assert.equal(sb.actions.at(-1).freq,.000028);
  assert.equal(gap(bounty+'jam-back','AQs','C','F'),-1.0951);
  graph(jacks,7,[20.81,43.2],'call');
  assert.ok(articleText(articleById.get(jacks)).includes('0.0028%'));
});

test('Moving six AKo away from 5bb removes callers but no folds, and lowers JJ equity when called',()=>{
  const node=nodes[bounty+'catch'];
  const eq=showdown.matrix[classes.indexOf('JJ')];
  let called=0,won=0,folded=0;
  for(const [h,detail] of Object.entries(node.hands)){
    const weight=h==='AKo'?6:detail.reach*available('JJ',h)/classSize(h);
    const [fold,call]=handFrequency(h,detail);
    called+=weight*call;
    folded+=weight*fold;
    won+=weight*call*eq[classes.indexOf(h)]/10000;
  }
  const result=lesson(jacks).resolution;
  for(const value of [won/called,folded/(folded+called)]){
    const percent=(100*value).toFixed(2)+'%';
    assert.ok(result.includes(percent),percent);
  }
});

for(const [id,first,h] of [[queen,regular+'back','AQs'],[jacks,bounty+'SB','JJ']]){
  test(id+' uses both blind actions and valid holdings through the last call',()=>{
    const {controls}=lessonStudy(lesson(id));
    assert.equal(controls.nodeIds[0],first);
    assert.equal(controls.examples[0],h);
    for(const step of ['SB','BB','back','catch','jam-BB','jam-back']){
      assert.ok(controls.nodeIds.includes((id===queen?regular:bounty)+step),step);
    }
    for(const [j,k] of controls.nodeIds.entries()){
      assert.ok(nodes[k].hands[controls.examples[j]]?.reach>0,k);
      assert.deepEqual(nodes[k].stacks,[22,26,28,38,24,32,36,34]);
      assert.equal(nodes[k].stage,'BUBBLE152PT');
    }
  });
}
