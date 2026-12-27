import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {bountyView} from './study/knockout-lab.js';
import {handClass} from './study/hand-classes.js';
import nodes from './study/data.js';

const prefix='prize-comparisons-';
function lesson(key){
  const entry=articleById.get(prefix+key);
  assert.equal(entry?.chapter.route,'pko',key);
  return entry.lesson;
}
function figure(key,index,expected,colors){
  const c=lesson(key).sections[index].chart;
  assert.deepEqual(c.rows.map(([,n])=>n),expected,c.label);
  assert.deepEqual(c.colors,colors,c.label);
}

test('The latest bubble snapshot compares 50bb and 26bb in the same seat, including tiny nonzero opens',()=>{
  figure('twos',0,[28.35,32.79,35.76,15.29,13.7,13.2],'raise');
  figure('twos',1,[.05,60.55,93.7,10.4,.62,.02],'raise');
  figure('twos',2,[0,93.7,0,100,67.83,100,100,100],'raise');
  figure('twos',3,[-.00508,-.00001,.00003,-.00037,-.00069,-.00121],'raise');
  figure('twos',4,[-.06973,-.03271,-.00121,.00003,.00134],'raise');
});

test('The short BB gives up K8o as its checkdown equity rises, but continues with lower-equity 54s',()=>{
  figure('king-eight',0,[65.72,73,74.61,51.58,59.05,63.8],'fold');
  figure('king-eight',1,[100,9.19,0,100,100,100,100,100,100],'call');
  figure('king-eight',2,[39.37,40.79,42.25,36.7,37.03,37.34],null);
  figure('king-eight',3,[26.99,40.95,23.98,41.26,56.59,40.36],null);
  figure('king-eight',4,[.01447,-.00009,-.01857,.11487,.06874,.04269,.13965,.08884,.06314],'call');
});

test('The covering BB faces a tighter open and calls 96o close to break-even',()=>{
  figure('nine-six',0,[46.28,38.68,33.09,34.01,32.33,29.54],'fold');
  figure('nine-six',1,[30.44,30.06,29.92,31.44,31.03,30.84],null);
  figure('nine-six',2,[10.19,17.2,33.93,13.76,26.18,36.03,35.24,37.98],null);
  figure('nine-six',3,[-.0205,-.01222,-.00732,-.00915,-.00577,.00014,.03918,.04168,.0522],'call');
  figure('nine-six',4,[.00014,-.0085,-.37326,.0522,.05188,-.21822],['call','raise','jam','call','raise','jam']);
});

test('Every comparison opens on the example hand and links to an exact PKO / ordinary seat and action history',()=>{
  const items=[...articleById.keys()].filter(k=>k.startsWith(prefix));
  assert.ok(items.length>0);
  for(const key of items){
    const l=lesson(key.slice(prefix.length));
    const {controls,bounty}=lessonStudy(l);
    const {current}=bountyView(bounty.split('/'));
    const {id,pair,knockout,regular}=current;
    assert.deepEqual(nodes[id].stacks,nodes[pair].stacks,key);
    assert.deepEqual(nodes[id].line,nodes[pair].line,key);
    assert.equal(nodes[id].actor,nodes[pair].actor,key);
    assert.ok(l.nodeIds.includes(id)&&l.nodeIds.includes(pair),key);
    for(const sample of [knockout,regular])assert.ok(Number.isFinite(sample.value)&&!sample.approx,key);
    assert.equal(handClass(l.holding),l.focus,key);
    assert.equal(controls.examples[0],l.focus,key);
    controls.nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[controls.examples[i]]?.reach>0,key+' '+id));
  }
});

test('A4s and A5s swap the shove without swapping their equity against the opens',()=>{
  figure('wheel',0,[85.68,70.21,0,.3,99.87,99.63],'jam');
  figure('wheel',1,[.04,.01,.67,0,.05,.01],'jam');
  figure('wheel',2,[36.91,47.96,33.83,36.54,31.03,31.76],null);
  figure('wheel',3,[.00033,.00022,-.00509,-.00513,.00693,.0012],'jam');
  figure('wheel',4,[11.88,30.45,91.59],'jam');
  figure('wheel',5,[84.47,.04,17.91,.08,0,91.59],'jam');
});

test('The final table KTs and 55 flip actions in opposite directions despite the lower overall PKO shove rate',()=>{
  figure('ten',0,[17.78,27.74,1.28,1.17,12.38,10.74],['call','call','raise','raise','jam','jam']);
  figure('ten',1,[0,100,100,0,93.84,0,0,96.71],['call','call','jam','jam','call','call','jam','jam']);
  figure('ten',2,[61.54,51.49,30.52,53.06,30.23,54.63,32.26,19.44],null);
  figure('ten',3,[.01934,-.01613,-.02867,.02702],'jam');
  figure('ten',4,[46.25,77.64,0,99.95,99.72,96.71],'jam');
  figure('ten',5,[.00302,.00504,.01934,.00027,.00037,-.01613],'jam');
});

test('Conditional four-bet frequency and starting combination counts go in opposite directions for 55',()=>{
  figure('fives',0,[100,24.6,46.39],'raise');
  figure('fives',1,[7.57,8.74,95.26,95.61],['raise','raise','fold','fold']);
  figure('fives',2,[27.83,99.9,.02,57.88,.03,65.7,73.26,64.26],'jam');
  figure('fives',3,[1.67,1.47,0,3.47,0,3.94,4.4,3.86],'jam');
  figure('fives',4,[3.58,0,3.52,.3,3.27,6,8.21,11.99],'raise');
  figure('fives',5,[.07369,.00135,.00267,.00103],'jam');
  figure('fives',6,[9.45,.98,1.19,10.4,.62,.02],'raise');
  const a=nodes['fu-8011-UTG+1-back'],b=nodes['fu-9765-UTG+1-back'];
  assert.deepEqual([a.hands['55'].reach,b.hands['55'].reach],[6,1.476]);
});

test('JTs has four combinations throughout, but the same 7bb price changes its optimal decision',()=>{
  figure('jack',0,[100,100,100,100,100,100,100,100],'raise');
  figure('jack',1,[100,100,3.06,95.97,0,68.46,0,0],'fold');
  figure('jack',2,[35.21,37.77,41.61,45.5],null);
  figure('jack',3,[-.03355,-.00144,-.0006,.09381],'call');
  figure('jack',4,[25,28.57,25],null);
  figure('jack',5,[-.00243,-.03576,-.00047],'call');
});

test('34bb can check for free. Compare each raise to that baseline, keeping the two very different limp ranges',()=>{
  figure('sevens',0,[93.19,.01,6.81,73.74,0,26.25],['call','call','raise','raise','jam','jam']);
  figure('sevens',1,[1.53,.52,2.02,.32,5.52,3.56,6,1.76,.95,4],'call');
  figure('sevens',2,[23.1,8.82,20.99,21.09],'call');
  figure('sevens',3,[-.00094,.02388,-.00009,.08218,.00027,.15885],'raise');
  figure('sevens',4,[-.20951,.02374,-.14216,.05321,-.06886,.04828],'jam');
  figure('sevens',5,[36.25,93.19,99.5,0,.01,57.02],'call');
});

test('55 at 24 left mixes all three actions, while the jam loses to raising 3.5bb on 77',()=>{
  figure('short-five',0,[38.46,20.11,41.43,.06,67.43,32.51,0,100,0],
    ['call','raise','jam','call','raise','jam','call','raise','jam']);
  figure('short-five',1,[.00072,.0002,.00326,.00366,.07128,.03965],['raise','jam','raise','jam','raise','jam']);
  figure('short-five',2,[53.88,70.08,63.73,85.4,51.49,52.15],null);
  figure('short-five',3,[41.43,0,32.51,12.14,0,26.25],'jam');
  figure('short-five',4,[-.00052,-.01151,.0004,-.00054,-.03163,-.00014],'jam');
});

test('19bb chip-EV examples use effective 19 or 16bb. The matched final tables have different non-all-in sizes',()=>{
  figure('queen-six',0,[.36,98.6,3.49,99.99,4.82,99.59],'jam');
  figure('queen-six',1,[-.01509,.0032,-.01256,.01052,-.0091,.00736],'jam');
  figure('queen-six',2,[4.09,75.41,95.91,24.59,0,0],['call','call','raise','raise','jam','jam']);
  figure('queen-six',3,[5.2,74.72,2.72,.12,96.29,46.05,100,0],'jam');
  figure('queen-six',4,[-.00431,.00044,-.0033,-.00466,.00075,-.00046,.00427,-.04049],'jam');
  figure('queen-six',5,[.00276,.00753,.01142,.017,.01167,.0141,.01745,.00189],'jam');
  for(const id of lesson('queen-six').nodeIds)assert.equal(nodes[id].stacks[6],19);
});

test('13bb chip-EV J6s nearly ties, but the PKO jam loses to limping in all three seating arrangements',()=>{
  figure('jack-six',0,[90.11,50.32,8.91],'jam');
  figure('jack-six',1,[.00225,-.00002,-.00076,-.10002,-.09809,-.08395],['jam','jam','jam','raise','raise','raise']);
  figure('jack-six',2,[100,99.99,99.92,90.11,50.32,8.91,99.95,100,100],'jam');
  figure('jack-six',3,[99.99,.12,31.56,0,82.38,0],'jam');
  figure('jack-six',4,[48.49,51.39,84.31,15.69,53.7,46.3],['call','raise','call','raise','call','raise']);
  figure('jack-six',5,[.00154,-.00669,-.00009,-.00515,.00169,-.03647],'jam');
});
