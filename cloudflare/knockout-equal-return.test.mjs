import {test} from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {handClass} from './study/hand-classes.js';
import {bountyView} from './study/knockout-lab.js';
import {equalReturns} from './study/content/pko/knockout-equal-return.js';

const id=key=>'ko-equal-return-'+key;
function chartFor(key){
  const lesson=equalReturns.find(l=>l.id===id(key));
  assert.ok(lesson,id(key));
  const {focus,holding,bountyStudy}=lesson;
  const {nodeIds,examples}=lessonStudy(lesson).controls;
  assert.equal(handClass(holding),focus);
  assert.equal(examples[0],focus);
  assert.equal(bountyStudy.id,nodeIds[0]);
  const view=bountyView(['bounty',bountyStudy.id,focus,bountyStudy.metric]);
  assert.equal(view.current.regular.id,nodeIds[1]);
  nodeIds.forEach((key,i)=>{
    const n=nodes[key];
    assert.ok(n.hands[examples[i]]?.reach>0,[key,examples[i]].join(' '));
    assert.ok(n.stacks.every(d=>d===20));
    assert.equal(n.unit,'GTOW EV');
  });
  return (index,values,colors=null)=>{
    const {chart}=lesson.sections[index];
    assert.deepEqual(chart.rows.map(([,v])=>v),values,chart.label);
    assert.deepEqual(chart.colors,colors,chart.label);
  };
}

test('KK faces twelve JJ or QQ combinations at 6bb in PKO, less than 0.01 in regular. Both deals retain six AA',()=>{
  const chart=chartFor('kings');
  chart(0,[7.31,7.74,7.31,31.72,36.41,22.62],['raise','raise','call','call','jam','jam']);
  chart(1,[100,0,58.74,0,71.08,93.26,100,100],'jam');
  chart(2,[.19302,-.17101,-.00171,-1.00195,.00077,.00249,.57822,.14634],'jam');
  chart(3,[6,1,.0072,.0006,6,2,6,1,6,6,3.189,2],'raise');
  chart(4,[72.96,74.32,85.91,86.26,66.73,66.23,61.75,60.95]);
  chart(5,[20.31,7.5,20.41,7.29,38.71,11.4,38.51,12.19,91.96,17.41,91.72,17.43]);
  chart(6,[4.3188,1.8768,6.5568,5.5524,4.3188,3.7536,6.5568,2.7762],'raise');
  for(const stem of ['k3226','t3295']){
    assert.equal(nodes[stem+'-BTN-BB3'].pot+4,13.5);
    assert.equal(nodes[stem+'-BTN-BB3'].hands.KK.reach,6);
  }
});

test('77 and ATs call in PKO for quite different runouts. Removing JJ and QQ improves ATs on T63 but hurts it on A63',()=>{
  const chart=chartFor('sevens');
  chart(0,[5.79,96.65,4.68,61.94,.16,74.94,.07,99.94,39.62,92.38,0,0],'call');
  chart(1,[.00953,-.0133,.01222,-.00003,.01908,-.00571,.0195,-.04904,.00292,-.00942,.08064,.05757],'jam');
  chart(2,[60.9,53.62,64.21,55.61,56.75,52.82,56.64,55.01,57.42,57.84]);
  chart(3,[57.07,58.82,61,40.05,37.27,34.88,69.09,76.51]);
  chart(4,[52.94,44.42,35.05,91.05,40.21,36.16,78.57,35.76]);
  chart(5,[61,68.21,40.05,45.11,69.09,77.11,76.51,73.72]);
  chart(6,[66.77,55.5,43.84,40.05,43.08,37.65,68.13,76.51]);
  assert.equal(nodes['t3295-BTN-BB3'].hands['99'].reach,2.0226);
  assert.equal(nodes['k3226-BTN-BB3'].hands['99'].reach,6);
});


import {equalKnockouts} from './study/content/pko/knockout-equal.js';

const finalPair=['response-3295-king','response-3226-king'];
test('Small pairs can actually fold out J7o and K5o in the PKO continuation, not every opponent in the 6bb range',()=>{
  const lesson=equalKnockouts.find(l=>l.id==='ko-equal-small');
  const {nodeIds,examples}=lessonStudy(lesson).controls;
  const final=finalPair[1];
  assert.equal(examples[nodeIds.indexOf(final)],'J7o');
  const {hands}=nodes[final];
  assert.deepEqual(hands.J7o.freq,[1,0]);
  assert.deepEqual(hands.K5o.freq,[1,0]);
  assert.deepEqual(hands['55'].freq,[0,1]);
  assert.equal(hands['55'].reach,1.3398);
});


test('KQo removes eight regular calls, but the extra PKO callers help against KQo and hurt 77',()=>{
  const chart=chartFor('queen');
  chart(0,[57.35,100,42.65,0],['raise','raise','jam','jam']);
  chart(1,[65.89,0,33.98,67.89,.13,32.11],['fold','fold','call','call','jam','jam']);
  chart(2,[-.00158,.25805,-.03297,.25717],['call','call','jam','jam']);
  chart(3,[6,3,3,9,3,6,3,3,4.7835,3],'call');
  chart(4,[63.1483,24,51.2316,35.6227],['fold','call','fold','call']);
  chart(5,[18.7,39.72,28.05,37.99,33.38,36.07]);
  chart(6,[58.99,58.99,28.05,31.84,32.11,94.89],['fold','fold',null,null,'jam','jam']);
  const l=equalReturns.find(l=>l.id===id('queen'));
  const {nodeIds,examples}=lessonStudy(l).controls;
  assert.deepEqual(finalPair.map(id=>examples[nodeIds.indexOf(id)]),['AQs','ATs']);
  assert.equal(nodes['t3295-BTN-BB3'].hands.KQo.reach,6.882);
  assert.equal(nodes['t3295-BTN-BB3'].hands.KQs,undefined);
});


test('BB only calls with the 1.3398 combos of 55 that first raised. 77 shoves immediately and is not a fold here',()=>{
  const chart=chartFor('blind');
  chart(0,[7.31,7.74,36.41,22.62,33.04,44.1],['raise','raise','jam','jam','call','call']);
  chart(1,[96.8854,96.8016,102.567,102.4728]);
  chart(2,[22.33,3.15,0,0,.31,0,100,100],'raise');
  chart(3,[1.3398,.189,1.6016,3.7088,6.5568,4.3188,3.7536,5.5524]);
  chart(4,[1.75788,2.16544,1.76952,2.77401,-.94823,-1.95699,-2.04656,-2.45618],'call');
  chart(5,[54.19,26.63,53.94,27.22,81.53,44.62]);
  chart(6,[50.95,53.11,47.03,50.96,36.47,33.49,32.61,31.1]);
  const [regular,bounty]=finalPair.map(id=>nodes[id]);
  assert.equal(regular.pot+14,41.5);
  assert.equal(bounty.pot+14,41.5);
  assert.equal(bounty.hands['77'],undefined);
  assert.equal(nodes['k3226-BB-BTN'].hands['77'].freq[3],1);
});


test('All four hands KK keeps in after 6bb would really fold to a 4bet jam. They retain different showdown value',()=>{
  const l=equalReturns.find(l=>l.id===id('kings'));
  const {nodeIds,examples}=lessonStudy(l).controls;
  assert.equal(examples[nodeIds.indexOf(finalPair[1])],'K5o');
  const {hands}=nodes[finalPair[1]];
  for(const h of ['J7o','K5o','A6o','Q4o'])assert.deepEqual(hands[h].freq,[1,0],h);
});


test('A6o wins outright less than J7o after six folds, but loses less often and has positive chip EV only',()=>{
  const chart=chartFor('folds');
  chart(0,[34.641,34.909,35.116,36.488,36.141,35.919,33.491,32.63,32.027]);
  chart(1,[31.032,9.775,59.193,31.649,.755,67.595]);
  chart(2,[36.488,35.931,35.919,33.491,33.162,32.027]);
  chart(3,[50.936,50.949,47.748,47.018,46.457,47.495,53.087,52.777,49.531]);
  chart(4,[47.244,1.008,51.748,43.528,7.934,48.539]);
  chart(5,[.573,.907,-.709,5.816,5.71,6.556,9.907,10.238],'call');
  chart(6,[-2.59312,-.94823,-1.95699,1.75788,1.76952,2.16544,1.83511,4.37643],'call');
  const {nodeIds}=equalReturns.find(l=>l.id===id('folds'));
  for(const n of ['response-3295-small','response-3226-small']){
    assert.ok(nodeIds.includes(n));
    assert.equal(nodes[n].line[0],'F-F-F-F-F-R2');
  }
});
