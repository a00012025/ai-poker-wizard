import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';
import {fieldColdTopics} from './study/content/icm/field-cold-topics.js';

const lessons=fieldColdTopics.flatMap(g=>g.list);
function read(slug,first,...more){
  const id='field-cold-'+slug;
  const lesson=lessons.find(l=>l.id===id);
  assert.ok(lesson,id);
  const {nodeIds,examples}=lessonStudy(lesson).controls;
  assert.equal(nodeIds[0],first);
  assert.equal(examples[0],handClass(lesson.holding));
  for(const key of more)assert.ok(nodeIds.includes(key),key);
  nodeIds.forEach((key,i)=>{
    const n=nodes[key];
    assert.ok(n.hands[examples[i]]?.reach>0,[key,examples[i]].join(' '));
    assert.equal(n.unit,'GTOW EV');
    assert.notEqual(n.stage,'FT');
    assert.ok(!key.startsWith('response-'));
  });
  return (j,values,colors=null)=>{
    const {chart}=lesson.sections[j];
    assert.deepEqual(chart.rows.map(([,v])=>v),values,chart.label);
    assert.deepEqual(chart.colors,colors,chart.label);
  };
}

const short=[9572,9524,11588],same=[9648,10237,11594],cover=[9765,10246,11623];
const third=ts=>ts.flatMap(t=>['SB','BB'].map(s=>'fu-'+t+'-cold-'+s));
const at=(ts,...seats)=>ts.flatMap(t=>seats.map(s=>'fu-'+t+'-'+s+'-BB'));
test('BB 88 and AJs clear the isolated price in equity but disappear together against full SB shoves',()=>{
  const chart=read('eights',...at([9524,11588],'UTG+1','LJ'),'od-11588-LJ-SB','od-11588-UTG+1-SB');
  chart(0,[14.75,14.89,7.62,9.22],'jam');
  chart(1,[5.88,5.88,5,4.93],'jam');
  chart(2,[100,99.97,100,100,100,100,0,0,86.78,0,0,56.99],'jam');
  chart(3,[52.73,51.24,52.84,51.38,50.97,51.34,50.87,50.25]);
  chart(4,[11.84,7.65,11.82,7.65,16.42,9.37,16.41,9.37]);
  chart(5,[.11167,.0523,.32981,.07821,.07456,.29024,-.25477,-.10793,-.03687,-.22072,-.17805,.00685],'jam');
});
test('CO and BTN have both raised, KQs shoves only in BB and AJo has more direct equity despite folding',()=>{
  const chart=read('short-king',...third(short),...short.map(t=>'od-'+t+'-CO-BTN'));
  chart(0,[5.16,5.79,8.3],'raise');
  chart(1,[7.09,9.33,4.9,6.1,4.81,5.49],'jam');
  chart(2,[0,100,100,0,21.24,22.23,0,0,62.95],'jam');
  chart(3,[100,99.99,100,100,0,69.27,100,0,99.43],'jam');
  chart(4,[40.48,49.15,41.52,48.76,41.68,49.24]);
  chart(5,[-.42561,.29196,-.51958,.22613,-.83685,.16924],'jam');
});


test('Two-opponent estimates for higher pairs and premiums remove both holes and collisions between opponents',()=>{
  const chart=read('eights',...at([9524,11588],'UTG+1','LJ'));
  chart(6,[28.49,28.57,29.31,28.83]);
  read('short-king',...third(short))(6,[30.75,39.98,41.7,30.65,38.86,39.94,26.31,32.46,34.99]);
});


test('Even 30bb stacks: AQo can prefer a small raise despite more equity than KQs',()=>{
  const chart=read('even-queen',...third(same),...same.map(t=>'od-'+t+'-CO-BTN'));
  chart(0,[3.71,4.28,4.1,5.9,3.41,5.4],'jam');
  chart(1,[54.11,38.68,83.43,79.11,93.1,86.09],'raise');
  chart(2,[45.89,100,61.32,100,0,100,5.7,100,0,100,4.36,100],'jam');
  chart(3,[56.66,45.78,58.24,44.04,57.45,45.25]);
  chart(4,[22.03,20.63,23.94,21.77,24.7,22.82]);
  chart(5,[.14139,.11047,.23079,.1323,-.04466,.2155,.01364,.25318,-.10215,.08031,.00312,.18389],'jam');
});
test('TT removes ATo bluffs while 99 sometimes shoves despite less equity, and position changes the result',()=>{
  const chart=read('even-ten','fu-10237-cold-SB',...third(same));
  chart(0,[36.06,78.33,41.28,96.69,60.1,.01,69.94,82.5,9.29,.24,29.25,68.3],'jam');
  chart(1,[25.13,21.67,58.72,3.31,0,0,0,.57,0,0,0,.03],'raise');
  chart(2,[52.18,55.74,53.5,56.01,54.51,57.31]);
  chart(3,[12,6,11.52,5.76,9.72,4.86],'raise');
  chart(4,[25.81,27.25,27.54,28.91,28.86,30.07]);
  chart(5,[.0016,.32675,.07041,.50284,-.00048,-.086,.01069,.01772,-.02584,-.06631,-.00231,.00774],'jam');
});
test('Covering shoves cap the SB at 34bb while the BB only needs 32bb, and the rare A4s/A5s shift is small in EV',()=>{
  const chart=read('cover-four','fu-11623-cold-SB',...third(cover));
  chart(0,[2.86,3.64,2.53,4.54,2.29,4.34],'jam');
  chart(1,[0,0,9.35,30.55,2.31,26.27],'jam');
  chart(2,[0,0,90.56,93.54,92.48,82.86],'jam');
  chart(3,[14.81,.33,4.29,.26,95.25,.17,7.29,.31],'raise');
  chart(4,[-.00005,-.012,.0151,.00242,.00375,-.01871,.0179,-.00496],'raise');
  chart(5,[-.01017,-.00224,.02791,.027,-.0077,-.00574,.03203,.01953],'jam');
});
test('The deeper lineup sharply separates 88 and 99, while KJs and QQ illustrate when sizing matters more',()=>{
  const chart=read('cover-nine',...third(cover));
  chart(0,[.01,17,0,19.47,56.27,.04,84.54,0,53,.01,72.12,2.08],'jam');
  chart(1,[49.36,51.86,50.52,52.02,51.92,53.24]);
  chart(2,[27.93,27.89,26.75,27.42,28.53,28.8]);
  chart(3,[-.05036,-.00102,-.0642,.0404,.00179,-.0531,.01839,-.056,-.00347,-.02405,.00337,-.01191],'jam');
  chart(4,[44.15,22.16,74.87,43.94,45.45,9.87,100,94.78,51.65,8.87,99.75,78.97],'jam');
  chart(5,[.06192,.0004,.08867,.00244,-.0113,.00117,.06792,.00248,-.00522,-.00592,.06054,.00079],'jam');
});


import {thirdIds} from './study/third.js';
test('Exact-size comparisons open the hand at the two advertised decisions, without falling back to ChipEV',()=>{
  for(const [slug,left,right] of [
    ['eights','fu-9524-UTG+1-BB','fu-11588-UTG+1-BB'],
    ['short-king','fu-9572-cold-SB','fu-11588-cold-SB'],
    ['even-ten','fu-10237-cold-SB','fu-11594-cold-SB'],
    ['cover-four','fu-11623-cold-SB','fu-10246-cold-SB'],
    ['ace-jack','fu-9648-UTG+1-BB','fu-9648-LJ-BB'],
    ['hijack','fu-11594-HJ-BB','cold-11594-UTG-BB'],
  ]){
    const item=lessons.find(l=>l.id==='field-cold-'+slug);
    assert.ok(item?.thirdStudy,slug);
    const parts=item.thirdStudy.split('/');
    assert.equal(parts[3],item.focus);
    assert.deepEqual(thirdIds(parts),[left,right]);
    assert.ok(item.nodeIds.includes(left)&&item.nodeIds.includes(right));
  }
});

test('Against a 6.5 or 6bb reraise, the BB can stop jamming AJs even while its heads-up equity improves',()=>{
  const chart=read('ace-jack',...at([9648,10237],'UTG+1','LJ','HJ'));
  chart(0,[19.75,23.38,27.24,19.42,23.36,27.71],'raise');
  chart(1,[7.93,8.92,10.22,6.64,8.13,8.96],'raise');
  chart(2,[46.2,0,100,95.91,99.89,83.79,36.12,0,98.27,0,100,1.35],'jam');
  chart(3,[42.97,51.14,44.51,53.51,45.54,53.81,40.77,52.22,43.59,53.83,44.86,55.73]);
  chart(4,[33.32,39.32,28.64,33.62,25.59,29.69,31.82,38.05,28.89,34.88,25.16,30.46]);
  chart(5,[-.00164,-.20476,.11315,.00287,.05885,.00393,-.04619,-.1863,.0728,-.16152,.12069,-.03711],'jam');
});
test('TT jams into 7bb against HJ but JJ raises small, and both compare with UTG and BTN at 6bb',()=>{
  const chart=read('hijack','fu-11594-HJ-BB','cold-11594-UTG-BB','fu-11594-UTG+1-BB','cold-10237-UTG-BB','cold-10237-BTN-BB');
  chart(0,[17.48,20.33,28.95,17.18,43.41],'raise');
  chart(1,[.01,.16,91.71,0,.09,71.48,94.02,.02,93.23,0,0,72.47,88.41,58.23,83],'jam');
  chart(2,[0,4.88,8.12,0,5.73,28.52,0,66.45,6.77,0,.13,27.53,11.59,41.77,17],'raise');
  chart(3,[55.16,55.93,55.61,56.78,57.05,58.65,53.64,54.83,58.31,62.67]);
  chart(4,[-.06894,-.03702,-.02332,-.02446,.06571,-.04096,-.17549,-.22102,.19351,.65943],'jam');
  chart(5,[-.06806,-.02395,-.13109,-.06006,-.16439,.02597,-.16611,-.20314,.17691,.65787],'raise');
});


test('BB can bust against the 38bb HJ but not 22bb UTG: KQs jams into the wider range',()=>{
  const chart=read('cover-king','cold-10246-UTG-BB','cold-10246-BTN-BB','cold-9765-UTG-BB',...at(cover,'HJ'));
  chart(0,[17.06,28.86,14.52,32.11,41.77,35.25],'raise');
  chart(1,[5.98,9.5,6.87,12.72,11.57,13.47]);
  chart(2,[8.79,9.55,8.37,10.15,16.95,9],'raise');
  chart(3,[2.02,100,2.58,100,100,100],'jam');
  chart(4,[32.57,26.01,34.88,24.78,15.92,24.77]);
  chart(5,[.05178,.0082,-.02309,-.07595,.01052,-.04731],'raise');
  chart(6,[-.13005,.16415,-.07691,.13108,.16799,.11096],'jam');
});
test('A3s and A5s take distinct small raises, then the profit order reverses; AA consistently prefers the small 4bet',()=>{
  const chart=read('low-ace',...at([10246,11623,11617],'UTG+1'));
  chart(0,[16.55,14.19,12.85],'raise');
  chart(1,[71.04,9.07,1.22,69.46,.7,.43,9.27,9.14,1.12],'raise');
  chart(2,[5.46,10.97,22.91,8.71,11,23.62,23.03,27.82,34.38],'jam');
  chart(3,[35.99,36.21,36.41,37.42,37.6,37.8,36.38,36.48,36.73]);
  chart(4,[.00389,-.00879,-.01684,.00605,-.00759,-.02111,.00725,.00578,.002],'raise');
  chart(5,[-.05623,-.0593,-.041,.03078,.03362,.04416,.02453,.03149,.03861],'jam');
  chart(6,[-.62576,.00341,.05856,-.53013,.01977,.06139,-.62358,.01169,.07208],'jam');
});


import {potData} from './study/pot-study.js';
import {settlePots} from './study/pot-layers.js';
const jams=spots=>spots.flatMap(s=>['SB','BB','back'].map(role=>{
  if(role==='SB'&&s==='9765-BTN')return 'sqi25a-BTN-SB';
  if(role==='SB'&&s.startsWith('102'))return 'od-'+s+'-SB';
  return 'cold-'+s+'-'+(role==='SB'?role:'jam-'+role);
}));

test('With 180 left, 88 has 60% equity against each SB but BB calls only 99, and BTN decisions have a different denominator',()=>{
  const chart=read('nines','cold-10237-BTN-jam-BB',...jams(['10237-BTN','10246-BTN']));
  chart(0,[7.3704,3.8266],'jam');
  chart(1,[97.7314,50.7412],'jam');
  chart(2,[60.03,62.44,57.25,59.62,60.08,61.55,56.91,58.62]);
  chart(3,[.03,99.91,.09,100,.03,99.1,0,100],'call');
  chart(4,[-.19535,.30503,-.1079,.58167,-.20981,.09189,-.43089,.30422],'call');
  chart(5,[7.07,100,100,100,15.55,99.99,22.07,100],'call');
});
test('The 30bb price is the same, but a tiny 30bb tail over UTG must not be merged into a CO rejam',()=>{
  const chart=read('ace-call','cold-11594-CO-jam-BB',...jams(['9648-UTG','11594-UTG','11594-CO','11564-CO']));
  chart(0,[.0091,.0035,2.4036,.0008],'jam');
  chart(1,[.1206,.0462,31.8712,.0106],'jam');
  chart(2,[26.32,49.6,34.62,52.35,53.94,66.26,58.29,67.5]);
  chart(3,[100,97.77,40.42,58.78,100,100,100,99.98],'call');
  chart(4,[.76109,.31621,.26833,-.10915,1.05951,1.67969,1.14472,1.68538],'call');
  chart(5,[0,0,46.11,37.7],'call');
});
test('After a rare 34bb shove BB can win a 24bb side pot only when the original 22bb stack calls',()=>{
  const chart=read('side-pot','cold-9765-UTG-jam-BB',...jams(['9765-UTG','9765-BTN','10246-UTG']));
  chart(0,[.0009,.0016,.0054],'jam');
  chart(1,[.0124,.0218,.0718],'jam');
  chart(2,[93.67,99.93,99.82,100,100,100,46.47,25.72,87.1],'call');
  chart(3,[1.36204,2.51079,4.03539,1.00188,1.79617,3.37577,.09165,-.00811,1.34212],'call');
  chart(4,[28.62,16.36,24.86],'call');
  const lesson=lessons.find(l=>l.id==='field-cold-side-pot');
  const spec=lesson.sections.find(s=>s.potStudy).potStudy;
  const data=potData(spec);
  assert.deepEqual(data.variants[data.initial].pots.map(p=>p.amount),[67,24]);
  const mask=seat=>1<<data.seats.findIndex(s=>s.seat===seat);
  assert.equal(data.variants[mask('BB')].total,71);
  assert.equal(data.variants[mask('UTG')].refund.amount,12);
  for(const [i,result] of [[0,[67,2,24]],[1,[67,26,0]],[2,[0,2,91]]]){
    const {players}=settlePots(data,data.initial,i);
    assert.deepEqual(['UTG','SB','BB'].map(s=>players.find(p=>p.seat===s).final),result);
  }
});

const rep=(table)=>['SB-BB','SB-CO','SB-BTN','BB-CO','BB-BTN'].map(slug=>'reprice-'+table+'-'+slug);
test('ATo never calls the cold jam, but the same TT can call at BTN after BB shoves',()=>{
  const a=read('ten-return',rep(10237)[2],'fu-10237-cold-SB','fu-10237-cold-BB','od-10237-CO-BTN','t10237-CO',...rep(10237));
  a(0,[-2.03865,-.38244,-.68864,-1.12392,-1.74098,.07131,-.6441,-1.0929,-.57717,1.38394,.32477,-.22391],'call');
  a(1,[0,.08,99.16,0,0,45.6,100,58.27],'call');
  a(2,[-2.40434,-.22391,.32477,-.57717,-1.98774,.03024,1.01004,.04624],'call');
  a(3,[70.95,.02,56.33,10.89],'call');
  a(4,[7.678,4.091,7.693,4.099],'fold');
  a(5,[70.07,70.08,68.49,68.51,68.59,68.61,67.93,67.95],'fold');
  a(6,[31.61,32.03,31.35,32.57]);
  a(7,[-.00048,-.086,.01069,.01772],'jam');
});
test('only four positive 5bb tails lack the BTN final action, all first actions remain in the denominator',()=>{
  const first=nodes['od-10237-CO-BTN'],at=first.actions.findIndex(a=>a.code==='R5');
  assert.equal(Object.keys(first.hands).length,169);
  assert.equal(Object.keys(nodes['t10237-CO'].hands).length,169);
  for(const id of [rep(10237)[2],rep(10237)[4]]){
    const missing=Object.entries(first.hands).filter(([h,s])=>s.freq[at]*s.reach>0&&!nodes[id].hands[h]);
    assert.deepEqual(missing.map(([h])=>h).sort(),['44','K2s','KTo','Q8s']);
    assert.ok(Math.abs(missing.reduce((sum,[,s])=>sum+s.freq[at]*s.reach,0)-.0256)<1e-7);
  }
});

test('BB JJ reshoves over 4.5 but folds if SB is already in, CO can still raise to BTN’s 20bb',()=>{
  const a=read('short-jack',rep(11588)[0],...rep(11588).filter((_,i)=>i===1||i===3),...third([11588]),'od-11588-CO-BTN','t11588-CO');
  a(0,[99.43,100,100,100,100,100,0,0,100,99.51,99.99,0],'jam');
  a(1,[.14759,.58998,1.281,1.01947,1.18606,.3597,-.92434,-.56802,.52049,.16825,.48391,-.83632],'jam');
  a(2,[99.96,94.66,86.48,18.38,.01,100,100,100,100,4.24],'fold');
  a(3,[77.05,83.89,93.21,.44,.01,0,25.07,19.13,41.31,13.49],'call');
  a(4,[4.57,16.1,6.79,99.56,99.99,0,70.69,80.87,58.69,86.51],'jam');
  a(5,[-.01296,-.0029,-.01698,.01335,.00604,-.00049,.00093,.00121,-.00013,.00071],'jam');
  a(6,[.15147,-.14741,.1267,-.18907],'jam');
});
test('BTN AJo faces two prices: after a 15bb shove KQs sees more folds and has more equity when called',()=>{
  const a=read('short-return',rep(11588)[2],...rep(11588).slice(1),...third([11588]),'od-11588-CO-BTN','t11588-CO');
  a(0,[39.14,82.53,90.42,1.69,96.27],'raise');
  a(1,[98.5,0,100,100,100,0,0,0,0,98.48],'call');
  a(2,[.03413,-.06106,.24756,.75885,.96011,-.97016,-1.22323,-.79376,-.31604,.05293],'call');
  a(3,[41.68,49.24,50.8]);
  a(4,[16.88,16.92,21.63,21.67,18.21,18.24,56.48,56.53,52.9,52.95,53.45,53.49],'fold');
  a(5,[39.07,44.11,48.78,32.22,28.36,34.33]);
  a(6,[-.83685,-.13512,-.0004,.16924,-.23713,.14759],'jam');
});
test('CO and BTN missing tails after a blind shove use their own original size, never a rounded grid',()=>{
  const ids=rep(11588);
  for(const [before,code,after,expected] of [
    ['od-11588-CO-BTN','R4.5',[ids[2],ids[4]],.0402],
    ['t11588-CO','R2',[ids[1],ids[3]],.0364],
  ]){
    const {hands,actions}=nodes[before],i=actions.findIndex(a=>a.code===code);
    assert.equal(Object.keys(hands).length,169);
    for(const key of after){
      const missing=Object.entries(hands).filter(([h])=>!nodes[key].hands[h]);
      assert.ok(Math.abs(missing.reduce((s,[,x])=>s+x.freq[i]*x.reach,0)-expected)<1e-7,key);
    }
  }
});
