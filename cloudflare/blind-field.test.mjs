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

test('30bb defense against a fixed 3bb open, pushes with 22 migrate to calls and AJo goes to 7.5',()=>{
  const check=lesson('two-routes','t10261-BB-SB','2d2h',[2,7,false]);
  check(0,[2.7,1.4,.07,.36],'jam','%');
  check(1,[4.24,2.04,.17,.39,3.87,.42,.04,.49,7,2.7,.2,.76],'jam',' 組');
  check(2,[29.41,66,97.18,93.48,35.48,92.94,99.26,91.78,4.82,0,0,0],'call','%');
  check(3,[-.20045,-.12814,-.06511,-.05514,.00048,.01646,.01037,.01449]);
  check(4,[5.55,4.76,4.01,4.24,6.39,5.68,4.19,4.75,3.89,2.58,1.35,1.51],'raise',' 組');
  check(5,[.00066,-.00066,-.00645,-.00423,.00189,-.00369,-.00675,-.00938]);
  check(6,[.00032,-.00016,-.00047,-.00331,-.10392,-.0927,-.05899,-.06326]);
});
test('At equal depth both T9s and 66 can raise less often for very different reasons',()=>{
  const check=lesson('six-high','t10261-BB-limp','6d6c');
  check(0,[42.06,42,41.49,41.6],'raise','%');
  check(1,[65.61,24.85,14.35,30.39,100,99.72,72.65,68.14,100,100,100,100],'raise','%');
  check(2,[.07845,.02582,.00037,-.00029,.18565,.10354,.02825,.0404]);
  check(3,[63.24,63.04,62.92,62.97,66.2,65.94,65.85,65.89],null,'%');
  check(4,[2,2.32,2.81,2.69,2.17,2.62,2.98,2.84],null,'%');
  check(5,[.16,75.12,58.53,61.26,74.54,52.33,1.27,20.66],'raise','%');
  check(6,[-.00078,.00029,-.0001,.00001,-.00012,.00054,-.00103,-.00068]);
});

test('Against the 30bb limp 88 faces different isolation prices, the AJo limp-reraise moves to calls',()=>{
  const check=lesson('eights','t10237-BB-limp','8c8s');
  check(0,[100,.08,69.06,65.1],'raise','%');
  check(1,[.00045,-.01341,-.00009,-.00075,.00647,-.00848,-.00029,-.00032,.0301,-.00061,-.00015,-.00037]);
  check(2,[68.19,67.71,67.55,67.73],null,'%');
  check(3,[.1,5,5.83,5.72,1.81,1.01,.23,3.89,2.29,1.52,4.61,5.09],'call',' 組');
  check(4,[8.68,7.69,0,0],'jam',' 組');
  check(5,[9.88,8,10.71,10.9,11.35,8.71,11.92,11.27],'call',' 組');
  check(6,[64.7,62.06,64.74,63.21],null,'%');
});
test('33 with a 30bb blind shove, distinguish raw equity from closed monetary EV and tiny ranges',()=>{
  const check=lesson('threes','t10261-BB-SB-jam','3h3d',[29,61,true]);
  check(0,[90.5,35.82,8.43,10.85],'call','%');
  check(1,[20.11,19.5,1.15,11.95],'jam',' 組');
  check(2,[26.69,11.67,11.43,11.32,13.16,10.14,9.63,9.66,0,7.14,9.63,9.66],null,'%');
  check(3,[44.7,49.42,50.64,49.67,51.74,53.63,54.46,54.15,60.89,55.52,55.21,54.9],null,'%');
  check(4,[2.4,3.85,4.85,4.47],null,'%');
  check(5,[-1.42461,-.85578,-.64969,-.69401,.01179,.01634,-.00039,-.02396,1.77876,.34804,.10427,.09292]);
  check(6,[.41533,.09943,-.34853,.08823,.00359,-.00391,-.42295,-.00067]);
});

test('SB limp and 9 vs a 30bb shove: A2o and AQs reraise similarly but their final calls diverge',()=>{
  const check=lesson('suited-queen','bi15-C-R3-R9-R30','AsQs',[21,61,true]);
  check(0,[69.13,68.63,60.99,37.6,85.21],'raise','%');
  check(1,[1.32,8.15,7.19,4.4,6.63],'raise',' 組');
  // K5o leaves 55.37574476 of 446.75878250 combinations. Summing
  // rounded action frequencies in the denominator flips the last digit.
  check(2,[11.38,11.09,11.27,12.39],'jam','%');
  check(3,[9,3,3,3,2.93],'jam',' 組');
  check(4,[60.11,51.33,38.69,31.13,40.21,34.73,35.29,31.68],null,'%');
  check(5,[.57299,-3.55273,-2.9258,-3.96868,2.33809]);
  check(6,[.1,5.72,1.81,3.89,.36,2.4,4.21,6.63,1.02,1.32],'call',' 組');
});
test('Covering SB with 36 pays 24 to match 34, and can still give up the 10bb reraise with K5o',()=>{
  const check=lesson('two-left','bi25a-C-R3.25-R10-R34','AdQc',[24,69,true]);
  check(0,[74.45,73.37,78.36,48.23,100,100],'raise','%');
  check(1,[6.25,4.29,5.77,4.59,.63,6.02],'raise',' 組');
  check(2,[.00011,.06349,.00593,.00783,.05802,.06284]);
  check(3,[9,7,4.9,3,4,3],'jam',' 組');
  check(4,[51.04,32.57,35.78,36.5,53.51,58.44],null,'%');
  check(5,[2.49204,-2.62017,-1.60326,-1.4174,2.9923,4.3822]);
  check(6,[9.11,9.5,9.04,9.04],null,'%');
});

test('BB Q7o vs the 36bb small blind loses the flat as the price rises but keeps a mixed 3bet',()=>{
  const check=lesson('queen-seven','t12079-BB-SB','Qd7c',[2.5,8,false]);
  check(0,[100,100,99.98,100,0,0],'call','%');
  check(1,[43.61,43.73,43.93,43.75,45.06,44.97],null,'%');
  check(2,[4.29,1.87,2.76,5.06,3.83,2.81,3.17,3.97,4.31,5.48,7.25,4.1],'raise',' 組');
  check(3,[.00769,-.00789,-.02436,.06727,.01602,.00249,.01845,-.04083,-.04389]);
  check(4,[55.42,21.78,4.01,0,32.44,42.66,2.59,25.25,40.58],'raise','%');
  check(5,[.00031,-.00032,-.00012,.06593,.01566,.00244]);
  check(6,[2.72,4.33,5.07,4.87,7.57,9.19],null,'%');
});
test('BB T2s and J2s vs the same 3.5bb: the 3bet size changes and AJo also leaves the non-jam',()=>{
  const check=lesson('ten-two','t12335-BB-SB','Th2h',[2.5,8,false]);
  check(0,[.04,0,.01,0,86.58,99.98],'raise','%');
  check(1,[86.58,99.98,2.21,70.82,0,8.33,.17,88.42,0,.01],'raise','%');
  check(2,[.00085,.00878,-.0077,-.00013,-.02351,-.00673,-.00772,.00124,-.01753,-.01301]);
  check(3,[.87,2.13,1.79,1.3,3.12,2.75,4.88,4.38],'raise',' 組');
  check(4,[39.62,39.14,41.86,41.55,62.47,62.41],null,'%');
  check(5,[0,0,33.3,99.97,100,100,99.79,42.35],'raise','%');
  check(6,[-.03014,-.02852,-.00169,.00908,.18614,.14524,.00853,-.00072]);
});

test('At 34bb with the same 3.25bb option 66 often checks but 72s starts raising more',()=>{
  const check=lesson('seventy-two','t9645-BB-limp','7c2c');
  check(0,[41.38,40.96,40.48,40.59],'raise','%');
  check(1,[97.4,45.94,20.71,18.07,31.31,78.34,82.1,95.84],'raise','%');
  check(2,[63.13,62.79,62.85,62.78,37.09,36.86,36.91,36.86],null,'%');
  check(3,[2.83,3.07,3.03,3.06],null,'%');
  check(4,[-.00128,-.00051,.00009,-.00127,.0005,.00007,-.00093,-.00044,.0797,.01657,.00908,.00352]);
  check(5,[30.91,18.06,89.78,20.88,.05,0,17.62,1.12,.79,23.33,28.65,37.61],'raise','%');
  check(6,[-.00064,.00028,.00121,.00128,-.00287,-.00334,.00016,-.00309]);
});
test('Near the bubble JTs switches to checking while Q2s raises despite less equity vs calls',()=>{
  const check=lesson('jack-ten','t11617-BB-limp','JsTs');
  check(0,[.01,.16,78.9,90.78,99.76,7.71,.01,5.17],'call','%');
  check(1,[56.14,56.09,56.57,56.93,48.38,48.28,48.72,49.06],null,'%');
  check(2,[0,8.79,8.57,11.25,9.05,11.04,11.26,11.25,7.76,11.83,11.74,10.28],'call',' 組');
  check(3,[51.03,51.31,51.76,52.19,42.98,43.59,43.94,44.24],null,'%');
  check(4,[0,1.87,6.85,8.5,0,0,.02,3.29,4.2,8.93,11.08,10.78],'call',' 組');
  check(5,[35.56,34.36,33.38,32.64,43.03,42.02,41.16,40.42],null,'%');
  check(6,[.00943,.00256,.00017,-.00045,-.00121,.0019,.00121,.00071]);
  check(7,[46.16,64.51,26.13,28,99.98,100,90.9,99.87,0,97.37,87.19,87.77],'raise','%');
});
test('Open jam to 34bb is a few hundredths of one combo, 44 mixed calls do not imply indifference',()=>{
  const check=lesson('rare-fours','br-t11617-SB-R34','4h4s',[33,69,true]);
  check(0,[11,14],'jam',' 次');
  check(1,[.0012,.006,.0036,.0084,0,.0036],'jam',' 組');
  check(2,[.0144,.018,.0116,.0088,.012,.0144],'jam',' 組');
  check(3,[47.16,58.54,54.17,70.29,64.48,59.34],null,'%');
  check(4,[.02,0,75.48,44.43,99.98,9.9,100,64.26],'call','%');
  check(5,[-2.02597,-1.56441,.66662,1.13997,2.90616,-.30617,3.86174,.80191]);
  check(6,[-.05712,-.05809,-.07293,-.02068,-.02792,-.05858]);
});

test('Limp then face an effective jam: 9 for 21 is a chip benchmark, Q7o and J8o still fold',()=>{
  const check=lesson('queen-call','stage-12046-limp-R10','Qs7d',[9,21,true]);
  check(0,[6.57,4.99,11.31,7.28,11.21,2.77,7.4,1.42],'call','%');
  check(1,[11.28,8.78,11.31,9.4,7.52,8.66,4.62,6.89,12,12],'jam',' 組');
  check(2,[44.47,44.35,44.63,44.63,49.2,49.2,48.85,48.9],null,'%');
  check(3,[3.89,3.53,2.84,3.1],null,' 個百分點');
  check(4,[-.22819,-.24485,-.19414,-.20253,.1809,.17972,.13016,.1329]);
  check(5,[0,0,0,0,.45,.11,.3,.06],'call',' 組');
});
test('BB T2o and 54o push at similar rates, but T2o blocks TT and loses more equity when called',()=>{
  const check=lesson('ten-two-jam','t12046-BB-limp','Ts2c');
  check(0,[93.98,73.14,0,0,94.2,78.34,100,100],'jam','%');
  check(1,[73.25,73.32,73.25,73.32,75.2,75.38,75.7,75.71],'fold','%');
  check(2,[1.28,.64,1.55,1.16,1.5,1.13,1.36,1.36],'call',' 組');
  check(3,[39.46,39.72,42.69,42.97,43.38,43.7,63.25,63.31],null,'%');
  check(4,[26.95,26.81,30.28,30.16,22.04,21.8,40.41,40.26],null,'%');
  check(5,[1.3,1.3,1.49,1.49,1.17,1.17,2.15,2.14],null,'bb');
  check(6,[.00158,.00081,-.01125,-.01332,.00143,.0026,.0105,.0082]);
});

test('SB holding QQ always flats after completing but often shoves when BB reopens to 4.5bb',()=>{
  const check=lesson('queens-limp','stage-12046-limp-R2p5','QhQc',[1.5,6,false]);
  check(0,[19.91,14.3,22.62,12.9,21.26,13.77,17.68,11.69],'call','%');
  check(1,[10.5,9.59,76.62,65.51,100,100,71.66,54.6,0,0,0,0],'call','%');
  check(2,[5.02,10.03,4.75,9.5,11.59,11.59,6,6],'raise',' 組');
  check(3,[-.00034,-.00033,-.00015,-.00032,.00018,0,.00013,.00024]);
  check(4,[6,0,6,0,5.02,5.71,4.75,1.99,11.59,0],'raise',' 組');
  check(5,[0,0,82.49,82.77,99.98,91.95,100,100],'jam','%');
  check(6,[-.008,-.00576,.00018,-.00006,.04332,.04772,.05379,.0648]);
});
test('Facing the same 4.5bb from SB and BTN changes position, dead money, effective depth and BB value hands',()=>{
  const check=lesson('jack-eight','stage-12046-SB-R4p5','Jc8h',[2.5,10,false]);
  const {cost,final,closed}=priceToContinue(nodes['t12046-BTN-BB3']);
  assert.deepEqual([cost,final,closed],[2.5,10.5,false]);
  check(0,[.82,.48,2.86,1.15,3.83,3.92,3.76,2.04],'raise',' 組');
  check(1,[0,0,100,100,0,0,100,100,99.82,95.05,0,0,100,100,79.43,70.92],'raise','%');
  check(2,[6.83,0,6.33,0,4.66,0,0,6,6.82,0],'raise',' 組');
  check(3,[41.94,41.93,35.78,36.34,51.32,50.32,45.91,45.55],null,'%');
  check(4,[.06851,.07442,-.05348,-.05009]);
  check(5,[2.43,0,3,0,0,3,3.08,5.64],'raise',' 組');
  check(6,[.1199,.10929,-.01126,-.00236,.00116,.00036,-.31501,-.28876,.04704,.06315,-.0018,-.02579]);
});

test('At SB 36 BB 34 all 22 that opened shove, 88 calls, TT often shoves but JJ prefers a small 4bet',()=>{
  const check=lesson('deuces-back','response-12079-R8','2h2d',[4.5,17,false]);
  const {cost,final,closed}=priceToContinue(nodes['response-12335-R7']);
  assert.deepEqual([cost,final,closed],[3.5,15,false]);
  check(0,[28.91,71.13,27.28,35.32,3.65,14.25,21.1,26.68,15.06,8.02],'raise','%');
  check(1,[1.73,4.27,1.64,2.12,.22,.85,1.27,1.6,0,0],'jam',' 組');
  check(2,[3.89,5.12,3.03,4.87,1.73,2,11.97,5.08,4.68,5.91,6,6],'raise',' 組');
  check(3,[47,47.27,49.17,49.59,51.2,51.38,53.1,52.91,57.65,57.3],null,'%');
  check(4,[.26234,.15443,.19581,.14876,.12535,.11197,.06223,.08613,-.02231,-.03661]);
  check(5,[.12831,.37458,.0844,.26232,.02594,.16176,-.00014,.05139,-.01006,-.0095]);
  check(6,[.07,.05,53.57,98.04,0,0],'jam','%');
});
test('A3o adds non-jam 4bets, A8o calls instead, A5s shoves only from the tiny opening branch',()=>{
  const check=lesson('three-back','response-12335-R7','As3d',[3.5,15,false]);
  check(0,[14.65,30.37,32.91,26.59,19.85,19.59,5.3,2.66],'raise','%');
  check(1,[20.93,46.24,14.18,99.96,73.78,84.1,34.27,35.6,57.93,98.98,80.11,10.35],'raise','%');
  check(2,[1.36,2.77,.25,3.64,1.01,2.91,1.35,1.14,1.91,.24],'raise',' 組');
  check(3,[3,3,9,9,8.98,3.81,.07,2.12,3.03,4.87],'raise',' 組');
  check(4,[-.00115,-.00062,-.0022,.02139,.00235,.03811,.00262,.05174,.00832,.03667]);
  check(5,[.08988,.03451,.05035,.01422,.01501,-.00192,-.00202,-.00234,.00059,-.00211]);
  check(6,[-.08479,-.00811,-.04393,.01958,-.10377,-.0339]);
});

test('BB Q7o folds out Q8o while Q9o 4bets at 7bb and QTo calls, so the three denominators differ',()=>{
  const check=lesson('queen-folds','t12079-BB-SB','Qh7d',[2.5,8,false]);
  check(0,[100,97.53,100,100,100,62.76,0,0,0,0],'fold','%');
  check(1,[3.83,2.81,1.47,1.7,3.97,4.31,7.25,4.08],'fold',' 組');
  check(2,[0,.14,1.62,1.78,1.52,2.76,2.25,2.78,0,1.16],'call',' 組');
  check(3,[53.81,47.56,53.85,47.26,54.12,47.87,57.81,51.28],'fold','%');
  check(4,[55.36,55.69,57.63,58.16,45.21,44.43,65.52,65.31],null,'%');
  check(5,[37.29,40.57,37.68,40.89,35.43,38.39,63.13,65.09],null,'%');
  check(6,[-.00032,-.00012,.01566,.00244,.0165,.01226,.6528,.51754]);
});

test('43s and 53s see two quarter-pot call prices, but only 43s shoves over the 4.5bb 3bet',()=>{
  const check=lesson('four-three','stage-12046-SB-R4p5','4s3s',[2.5,10,false]);
  check(0,[55.97,69.42,43.66,50.46],'raise','%');
  check(1,[13.5,14.06,96.61,98.22,30.19,37.82,0,0],'jam','%');
  check(2,[36.55,36.51,36.63,36.47,37.62,37.6,36.59,36.55],null,'%');
  check(3,[6.83,5.12,6.33,4.75,6.21,4.66,3.94,5.25,.96,1.27],'raise',' 組');
  check(4,[-.26125,-.26286,-.17173,-.18635,-.27789,-.28963,-.19404,-.20593,-.1194,-.12401]);
  check(5,[26.2,25.89,24.01,24.05],'fold','%');
  check(6,[35.95,35.82,36.25,36.17],null,'%');
  check(7,[-.00011,-.00107,.00211,.00599,-.00084,-.00055,-.03984,-.02756]);
});
test('SB Q5o has higher equity vs the 3bet than Q7o, yet Q7o is the only one that shoves',()=>{
  const check=lesson('five-kicker','stage-12265-SB-R4p5','Qc5s',[2.5,10,false]);
  check(0,[56.9,80.87,64.65,44.83],'jam','%');
  check(1,[42.01,70.64,14.81,10.86],'call','%');
  check(2,[41.29,41.24,40.26,40.33],null,'%');
  check(3,[3.22,2.42,2.71,2.03,4.66,6.21,4.75,6.33],'raise',' 組');
  check(4,[100,100,100,100,0,0,0,0],'call','%');
  check(5,[25.74,25.78,29.39,29.21],'fold','%');
  check(6,[31.86,31.8,30.84,30.97],null,'%');
  check(7,[-.0721,-.07258,-.00036,.0004,-.0285,-.03747]);
});

test('T9s starts with frequent open jams and hardly ever jams after BB makes it 4.5, while J9s reverses',()=>{
  const check=lesson('ten-nine','stage-12046-SB-R4p5','Ts9s',[2.5,10,false]);
  check(0,[1.82,18.36,70.66,78.67,0,0,0,0],'jam','%');
  check(1,[0,.01,99.98,99.96,11.08,13.76,0,0],'call','%');
  check(2,[2.99,2.99,4.78,2.39,6.82,9.1,5.05,6.73,6.33,4.75,5.25,3.94],'raise',' 組');
  check(3,[29.24,29.17,26.43,25.96,27.43,27.03,29.18,29.06],'fold','%');
  check(4,[36.72,36.73,38.08,38.21,39.29,39.31,36.64,36.73],null,'%');
  check(5,[1.99,1.99,1.98,1.97,2.24,2.21,1.97,1.98],null,'bb');
  check(6,[.01571,.01961,-.01729,-.02524,.00073,.00129,.02397,.02729]);
});

test('KQo calls at 24 while ATo folds at 16 despite higher equity facing a shove to 34',()=>{
  const check=lesson('king-call','response-12079-4bet-R34','KsQd',[26,69,true]);
  const {cost,final,closed}=priceToContinue(nodes['response-12335-4bet-R34']);
  assert.deepEqual([cost,final,closed],[27,69,true]);
  check(0,[.49,0,.01,.29,11.97,5.08,1.33,4],'raise',' 組');
  check(1,[37.68,39.13,44.58,45.61],null,'%');
  check(2,[5.15,7.02,2.27,2.76,1.92,1.73,5.54,4,2.28,3,1.28,4.27],'jam',' 組');
  check(3,[25.41,40.37,69.48,50,26.36,27.33,70.09,59.74],null,'%');
  check(4,[44.58,42.37,48.95,45.61,43.61,49.93],null,'%');
  check(5,[7.57,9.19,7.09,8.87],null,' 個百分點');
  check(6,[.16814,-.27736,1.08132,.52755,1.53824,.97976,-.66411,-1.02633]);
  check(7,[100,.01,100,100,100,100,0,0],'call','%');
  check(8,[.45865,-.16253,.0211,.013,.01463,.01293,-.22274,-.07265]);
});


test('AA flats more of the 14bb 4bet, yet makes up less of BB’s calling range with or without an SB blocker',()=>{
  const check=lesson('queens-under','response-12335-4bet-R14','AhAs',[7,29,false]);
  const {cost,final,closed}=priceToContinue(nodes['response-12079-4bet-R16']);
  assert.deepEqual([cost,final,closed],[8,33,false]);
  check(0,[6,6,6,6,6,6,6,6,4.68,5.91],'raise',' 組');
  check(1,[2.3,4.47,3.46,3.98,3.6,4.15,2.93,3.21,1.66,0],'raise',' 組');
  check(2,[.75,4.34,1.82,1.98,4.47,4.34,3.64,3.96],'raise',' 組');
  check(3,[86.52,87.05,69.75,67.69,61.44,59.5,55.45,54.09,51.65,51.72],null,'%');
  check(4,[.01129,.00482,.6626,.49063,.43859,.31254,.22896,.17427,.01594,.00108]);
  check(5,[2.94,38.03,0,0,0,0,0,0,.34,3.8],'call','%');
  check(6,[.18,2.28,.02,.22,.07,1.06,.03,.3,0,.22],'call',' 組');
  check(7,[47.51,35,48.35,33.39,35.03,22.43,18.31,10.66],null,'%');
  check(8,[47.89,54.91,47.58,56.31,28.99,35.03,81.34,83.99],null,'%');
});

test('88 gets more folds and better equity when called than 22, while calling the 3bet still beats shoving for SB',()=>{
  const check=lesson('eight-value','response-12079-R8','8h8c',[4.5,17,false]);
  check(0,[100,100,99.99,100,.07,.05,99.97,89.76],'jam','%');
  check(1,[1.73,3.46,6,12,12,12,3.89,3.89,9.44,9.44],'fold',' 組');
  check(2,[76.25,71.02,75.53,71.02,76.25,71.02,56.59,52.91],'call',' 組');
  check(3,[56.21,61.94,56.8,63.09,56.95,62.95,62.63,67.88],'fold','%');
  check(4,[38.76,37.55,40.62,39.12,41.53,39.52,31.38,29.73],null,'%');
  check(5,[5.38,5.38,6.03,5.96,6.33,6.04,4.52,4.6],null,'bb');
  check(6,[.29145,.24767,.50858,.45167,.66725,.53362,.56926,.49262]);
  check(7,[.02911,.09324,.44635,.36554,.68956,.57023,.42717,.42712]);
  check(8,[.26234,.15443,.06223,.08613,-.02231,-.03661,.14209,.0655]);
});


test('K2s and Q2s can both flat but only K2s always shoves. T2s entered most often yet gives up',()=>{
  const check=lesson('king-two','response-12335-4bet-R14','Ks2s',[7,29,false]);
  check(0,[15.31,10.81,.09,10.31,.17,88.42,86.58,99.98],'raise','%');
  check(1,[32.33,31.73,30.6,30.72],null,'%');
  check(2,[6.5,8.67,8.67,8.67,1.99,3.98,3.98,3.98,4.15,2.08,4.15,4.15],'call',' 組');
  check(3,[24.38,26.69,26.57,28.7],'call',' 組');
  check(4,[47.6,45.55,45.98,44.07],'fold','%');
  check(5,[25.69,26.45,23.84,24.43],null,'%');
  check(6,[5.61,5.26,4.42,4.02],null,'bb');
  check(7,[.22799,.06297,-.13807,-.26136]);
  check(8,[.17075,.08213,-.0515,-.07201]);
  check(9,[100,29.47,.01,0],'jam','%');
});
test('K7o meets more folds than A3o even though A3o removes more calls, A4o and A9o have alternative lines',()=>{
  const check=lesson('king-seven','response-12079-4bet-R16','Kc7h',[8,33,false]);
  check(0,[2.11,4.65,12,12,1.54,3.15,12,12,.07,1.13],'raise',' 組');
  check(1,[30.19,31.36,31.85,34.51,32.18,35.25,31.29,33.83,37.87,42.33],null,'%');
  check(2,[27.83,24.38,27.12,23.33,27.12,23.33,27.12,23.33,27.12,23.33],'call',' 組');
  check(3,[16.96,22.18,12.97,17.63,12.84,17.64,12.78,17.78,11.74,17.29],'fold',' 組');
  check(4,[37.87,47.64,32.34,43.05,32.12,43.06,32.03,43.25,30.21,42.57],'fold','%');
  check(5,[25.61,23.01,28.75,25.88,29.11,26.27,28.35,25.47,27.97,25.02],null,'%');
  check(6,[.06783,.00211,-.02833,-.04106,.00821,.00712,-.10882,-.05808,-.18408,-.06085]);
  check(7,[.00181,-.01418,-.07385,-.06,-.01861,-.00237,-.16133,-.10629,.03866,.0118]);
});
test('A9o faces the 5bet after 16 or 14, covers BB by 2, has more equity than chip odds yet always folds',()=>{
  const check=lesson('nine-last','response-12079-5bet','As9d',[18,69,true]);
  const {cost,final,closed}=priceToContinue(nodes['response-12335-5bet']);
  assert.deepEqual([cost,final,closed],[20,69,true]);
  check(0,[7.58,3.96,1.35,1.14,.25,3.64,1.66,.45,2.94,1.97],'raise',' 組');
  check(1,[26.09,28.99],null,'%');
  check(2,[2.91,1.86,9,9,8.96,3.58,4.66,5.68],'jam',' 組');
  check(3,[.61,.43,2.11,2.72,.71,.36,.61,1.39],'jam',' 組');
  check(4,[30.14,34.36,31.19,34.43,30.26,33.48,34.77,39.25,38.19,42.23],null,'%');
  check(5,[-.28814,-.34493,-.31198,-.52568,-.51209,-.71218,.65765,.60228,1.45549,1.25808]);
  check(6,[0,0,0,0,0,0,100,100,100,100],'call','%');
  check(7,[26.19,30.48,27.33,31.18,30.65,34.94,61.9,64.61],null,'%');
  check(8,[-.03186,.65765,1.45549]);
});
