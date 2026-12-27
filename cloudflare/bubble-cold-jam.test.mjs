import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lessonStudy} from './study/lesson-study.js';
import {handClass} from './study/hand-classes.js';
import nodes from './study/data.js';
import {bubbleColdJam} from './study/content/icm/bubble-cold-jam.js';

const toTwelve='fu-11564-cold-BTN-R12',toThirty='fu-11564-cold-BTN-R30';
function charts(key,first){
  const lesson=bubbleColdJam.find(x=>x.id==='bubble-cold-'+key);
  assert.ok(lesson,key);
  const {nodeIds,examples}=lessonStudy(lesson).controls;
  assert.equal(nodeIds[0],first);
  assert.equal(examples[0],handClass(lesson.holding));
  for(const [i,id] of nodeIds.entries()){
    const node=nodes[id];
    assert.ok(node.hands[examples[i]]?.reach>0,[id,examples[i]].join(' '));
    assert.equal(node.mode,'ICM');
    assert.ok(node.stacks.every(d=>d===30));
  }
  return (idx,values,colors)=>{
    const {chart}=lesson.sections[idx];
    assert.deepEqual(chart.rows.map(([,v])=>v),values,chart.label);
    assert.deepEqual(chart.colors,colors,chart.label);
  };
}

test('The 0.7386 BTN fives jam over twelve but fold versus thirty. They never get to respond with all six combinations',()=>{
  const chart=charts('fives',toTwelve);
  chart(0,[12.31,22.63,13.19,100,48.28],'raise');
  chart(1,[.7386,.9052,1.5828,6,5.7936],'raise');
  chart(2,[100,0,0,100,0,99.98,99.99,.01,30.76,0,50.02,37.65],Array(6).fill(['raise','jam']).flat());
  chart(3,[100,0,99.89,0,.39,0,73.22,100,0,0],Array(5).fill(['jam','call']).flat());
  chart(4,[.45391,.72807,.21724,.34302,.11275,.00239,.97305,.99508,-.1097,-.38772],Array(5).fill(['call','jam']).flat());
  chart(5,[47.08,44.51,35.2,41.79,47.39,47.81,55.44,68.16,32.63,41.92],null);
  chart(6,[-2.14592,-2.10126,-.94255,2.59337,-2.07791],'call');
  assert.equal(nodes[toTwelve].pot+6,26.5);
  assert.equal(nodes[toThirty].pot+24,62.5);
  for(const id of [toTwelve,toThirty]){
    assert.equal(Object.keys(nodes[id].hands).length,41);
    assert.equal(nodes[id].hands['55'].reach,.7386);
    assert.ok(!nodes[id].hands['66']&&!nodes[id].hands.A5s);
  }
});

const response='response-11564-cold-jam';
test('CO puts in 18 more to contest 62.5. Suits affect both equity and the remaining fraction of BTN AQo',()=>{
  const chart=charts('last-ace',response);
  chart(0,[100,99.99,10.24,28.82,6.41,30.76,50.02,24.25],'raise');
  chart(1,[6,3.9996,1.2288,1.1528,.7692,3.6912,2.0008,.97],'raise');
  chart(2,[100,100,100,100,3.49,0,0,0],'call');
  chart(3,[.5496,5.8596,2.1966,6.4269,3,.7348,.5496,5.8596,2.1966,6.4269,3,.8573],'jam');
  chart(4,[31.82,28.02,29.82,25.51,28.79,24.49,48.36,45.81,69.77,68.39],null);
  chart(5,[53.81,46.11,43.16,42.22,40.7],null);
  chart(6,[8.1578,3.05403,2.68865,.48364,-.04668,-.61794,-.37536,-3.24747],'call');
  assert.equal(nodes[response].pot+18,62.5);
  assert.equal(nodes[response].parent,toTwelve);
  assert.equal(Object.keys(nodes[response].hands).length,22);
});

test('BTN 55 removes none of the CO calls. A4s and AJo remove the same value but fold out different hands',()=>{
  const chart=charts('pushed',toTwelve);
  chart(0,[15.33,12.41,12.26,7.81,12.11,7.81,15.27,11.82,14.93,10.81],Array(5).fill(['fold','call']).flat());
  chart(1,[55.27,61.1,60.8,56.38,58.02],'fold');
  chart(2,[6,4,3,3,3,3,6,4,6,3],'call');
  chart(3,[53.52,33.67,72.67,71.31,40.26,52.29,34.6,68.9,68.34,39.79],null);
  chart(4,[55.8,36.34,42.62,23.5,66.06,18.4,69.81,36.81,43.15,18.05],null);
  chart(5,[10.75,8.9,7.57,11.12,6.55],'jam');
  chart(6,[.27416,.12578,-.11036,.02203,-.27802],'jam');
});
