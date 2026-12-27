import test from 'node:test';
import assert from 'node:assert/strict';
import {blindFieldTopics} from './study/content/icm/blind-field-topics.js';
import {lessonStudy} from './study/lesson-study.js';
import {handClass} from './study/hand-classes.js';
import {priceToContinue} from './study/approach-returns.js';
import {pressureTable} from './study/pressure.js';
import nodes from './study/data.js';

const lessons=blindFieldTopics.flatMap(g=>g.list);
function lesson(slug,first,hole,price){
  const l=lessons.find(l=>l.id==='blind-field-'+slug);
  assert.ok(l,slug);
  const c=lessonStudy(l).controls,n=nodes[first],p=c.pressure;
  assert.equal(c.nodeIds[0],first);
  assert.equal(c.holding,hole);
  assert.equal(c.examples[0],handClass(hole));
  assert.equal(n.positions[p.hero],n.actor);
  assert.equal(n.positions[p.villain],n.actor==='BB'?'SB':'BB');
  const table=pressureTable(p);
  assert.equal(table.stage,n.stage);
  assert.deepEqual(table.stacks,n.stacks);
  if(price){
    const {cost,final,closed}=priceToContinue(n);
    assert.deepEqual([cost,final,closed],price);
  }
  for(const [i,id] of c.nodeIds.entries()){
    const v=nodes[id];
    assert.equal(v.unit,'GTOW EV',id);
    assert.ok(v.hands[c.examples[i]]?.reach>0,id+' '+c.examples[i]);
  }
  return (section,expected,colors,unit=' GTOW EV')=>{
    const z=l.sections[section].chart;
    assert.deepEqual(z.rows.map(r=>r[1]),expected,z.label);
    if(colors)assert.deepEqual(z.colors,colors,z.label);
    assert.equal(z.unit,unit,z.label);
  };
}

test('10 vs 15 at a fixed minraise, 72s leaves before 62s while 82s and 73s still call',()=>{
  const check=lesson('seven-two','t10275-BB-SB','7s2s',[1,5,false]);
  check(0,[97.81,84.92,0,.39,0,0],'call','%');
  check(1,[.00512,.00181,-.00947,-.00235,-.02153,-.02207]);
  check(2,[51.47,77.47,143.82,126.13,150.93,164.95],'raise',' 組');
  check(3,[0,1.4,4.52,.32,6.14,6.23,1.23,3.35,2.47],'raise',' 組');
  check(4,[31.56,31.06,31.43,27.74,27.25,27.65,31.28,31.51,32.02],null,'%');
  check(5,[.00646,.00374,.00168,.00148,-.00004,-.00123]);
  check(6,[.03375,.0188,.0125,.04194,.01737,.01292]);
});
test('ATs sees separate buttons for 4, 9.9 and 10, then only 4.5 and 10 in the final three tables',()=>{
  const check=lesson('ace-ten','t9704-BB-SB','AcTc',[1,5,false]);
  check(0,[100,99.94,48.59,75.89,0,0],'jam','%');
  check(1,[51.1,24.07,14.77,3.15,76.38,.24,45.37,9.99],'raise','%');
  check(2,[-.00001,-.00003,-.00003,-.00003,-.00001,-.00003,0,-.00005]);
  check(3,[.01613,.01158,.0032,.00723,-.012,-.01195]);
  check(4,[0,.62,1.68,0,.48,1.29,0,2.2,1.57],'raise',' 組');
  check(5,[.00076,.00055,-.01375,-.01426,.00965,.00782,.03936,.03846]);
});

test('The small blind limps, 72o prefers the larger isolation while 72s takes the free flop',()=>{
  const check=lesson('free','t10275-BB-limp','7s2d');
  check(0,[19.97,17.27,7.1,9.22,4.62,2.93],'call','%');
  check(1,[100,99.99,85.46,99.96],'raise','%');
  check(2,[31.65,31.06,30.63,35.29,34.71,34.34],null,'%');
  check(3,[.00968,.01157,.01256,-.06052,-.046,-.04401]);
  check(4,[96.59,74.58,3.07,.22,99.87,99.33,0,0],'raise','%');
  check(5,[.0003,.0005,-.0023,-.00351,.00161,.00271,-.01548,-.01723]);
});
test('QQ checks between premium pairs, retaining the correct Q2o and Q3o combos after card removal',()=>{
  const check=lesson('queens','t10275-BB-limp','QhQs');
  check(0,[0,0,99.99,0,0,0],'call','%');
  check(1,[9.53,4.77,9.53,8.69,4.34,8.69,6.03,3.02,6.03,2,2,4],'call',' 組');
  check(2,[82.83,82.03,77.82,72.94,68.74],null,'%');
  check(3,[.01702,.0088,-.01572,.01712,.05716,.05862]);
  check(4,[.01,.84,75.44,38.05,100,100],'raise','%');
  check(5,[-.01572,-.00094,.00058,.00033,.01098,.0066]);
});
test('After the option to raise to four disappears 54o can jam while 54s stays behind',()=>{
  const check=lesson('five-four','t12046-BB-limp','5c4h');
  check(0,[0,0,0,0,93.98,73.14],'jam','%');
  check(1,[-.07616,-.06867,-.0532,-.05053,.00158,.00081]);
  check(2,[36.12,36.29,39.38,39.56,37.13,37.24,38.09,38.36],null,'%');
  check(3,[.26421,.26579,.35186,.34061,.65573,.66623,.757,.72535]);
  check(4,[.00022,-.00312,.00158,.00081,-.0096,-.00772,-.00002,-.00182]);
  check(5,[0,0,0,0,100,100],'jam','%');
  check(6,[.0105,.0082,-.03165,-.03825,.00143,.0026]);
});

test('99 sees the premium part grow relative to the tiny 10bb limp, not in every absolute count',()=>{
  const check=lesson('sparse','t11601-BB-limp','9s9h');
  check(0,[666,411,779],'call',' 次');
  check(1,[99.99,78.64,.64,99.94,99.84,8.94,100,99.93,38.11],'raise','%');
  check(2,[.7852,.4974,.9668],'call',' 組');
  check(3,[9.48,12.91,14.83],null,'%');
  check(4,[66.53,63.54,61.27,70.82,68.1,63.62,75.31,71.67,65.8],null,'%');
  check(5,[.04921,.00319,-.06313,.0449,.10279,.06811]);
  check(6,[7.65,9.37,6.54,9.71,16.14,19.7],null,'%');
});
test('Tiny limps: the 2.5bb price is 1.5 into six and a direct shove is nine into 21',()=>{
  const check=lesson('second-price','fu-11588-SB-C-R2.5','5s4s',[1.5,6,false]);
  check(0,[.0476,.0576,.034],'call',' 組');
  check(1,[.01028,.00416,.00529]);
  check(2,[.00416,-.06063,-.03727]);
  check(3,[36.73,20.03],'call','%');
  check(4,[-1.39422,-1.78813,-2.05611]);
  check(5,[.4857,.21294,.27474,-.94378]);
});
test('QJs can call 2.5, K9s still folds to a shove even though raw heads-up equity would cover nine',()=>{
  const check=lesson('jack-call','fu-11601-SB-C-R2.5','QdJd',[1.5,6,false]);
  check(0,[.0336,.042,.024,.0732,.0612,.0332],'call',' 組');
  check(1,[99.15,93.04,98.59,42.93,.01,0],'call','%');
  check(2,[5.99,0,6,0,3,0,8.64,0,11.99,0,.92,4.07],['raise','jam','raise','jam','raise','jam','raise','jam','raise','jam','raise','jam'],' 組');
  check(3,[59.96,52.14,59.58,55.14,58.43,53.5,67.59,71.83],null,'%');
  check(4,[-.94378,-.40535,-.6165,.94921,1.58712,1.64014]);
  check(5,[-.01341,-.02503,.00982,-.10793,.33476,.36794]);
});
