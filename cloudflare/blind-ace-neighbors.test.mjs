import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

function lesson(id){
  const entry=articleById.get(id);
  assert.ok(entry,'Missing lesson '+id);
  return entry.lesson;
}

function figure(id,i,values,colors=null,unit='%'){
  const {chart}=lesson(id).sections[i];
  assert.deepEqual(chart.rows.map(([,x])=>x),values,chart.label);
  assert.equal(chart.unit,unit,chart.label);
  assert.deepEqual(chart.colors,colors,chart.label);
}

const ace='blind-ace-jam',boundary='blind-ace-deuce';
const lj='prize-comparisons-neighbors',bb='prize-comparisons-swap',ev=' GTOW EV';

test('Replay starts with the hand at the seat facing the decision in chip and PKO lessons',()=>{
  for(const [slug,route,id,holding,hand] of [
    [ace,'preflop','bc12-RAI','As2d','A2o'],
    [boundary,'preflop','bc17-RAI','As3d','A3o'],
    [lj,'pko','k11969-LJ','Ts7s','T7s'],
    [bb,'pko','k11969-BB-LJ','As5s','A5s'],
  ]){
    const l=lesson(slug),{controls}=lessonStudy(l);
    assert.equal(articleById.get(slug).chapter.route,route);
    assert.deepEqual([controls.nodeIds[0],controls.holding,controls.examples[0]],[id,holding,hand]);
    controls.nodeIds.forEach((n,i)=>assert.ok(nodes[n].hands[controls.examples[i]]?.reach>0,n));
  }
});

test('Calling the SB open jam costs depth minus one, with the SB already in the two full stacks',()=>{
  const ids=lesson(ace).nodeIds;
  for(const d of [12,14,17,20]){
    const id='bc'+d+'-RAI';
    assert.ok(ids.includes(id)&&ids.includes('c'+d+'-SB'));
    assert.equal(nodes[id].line[0],'F-F-F-F-F-F-RAI');
    assert.equal(nodes[id].pot+d-1,2*d+1);
  }
  figure(ace,0,[1.55,.77,-.33,-1.67],'call','bb');
  figure(ace,1,[44,50.2,44.83,47.48,45.71,44.77,46.34,42.27]);
  figure(ace,2,[26.01,32.91,44.8,60.32]);
});

test('Moving the same A2o to the SB changes both the blocked range and the value of a fold',()=>{
  figure(ace,3,[365.82,314.85,315.85,358.82],'call',' 組');
  figure(ace,4,[1.082,1.104,1.177,1.503,1.465,1.492],['call','raise','jam','call','raise','jam'],'bb');
  figure(ace,5,[100,100,100,100,100,0,84.5,0],['jam','call','jam','call','jam','call','jam','call']);
});

test('The 17bb A3o split survives near indifference. The 22 and 33 blockers move in opposite directions',()=>{
  figure(boundary,0,[-.33,.001,.349,.726],'call','bb');
  figure(boundary,1,[7,9,3,6,9,7,6,3],'jam',' 組');
  figure(boundary,2,[45.58,45.72,47.59,47.79]);
  figure(boundary,3,[-.392,.093,-.518,.26,.618,2.353],'call','bb');
  figure(boundary,4,[65.62,42.98,72.56,53.4,72.47,55.99]);
});

test('Moving the rest of 55 and all of 66 and 77 into the SB shove crosses the 20bb price only for 22',()=>{
  figure(boundary,5,[49.52,48.16,46.85,45.64,54.47,52.88,51.37,49.99]);
});

test('A similar PKO open rate hides 28 lost and 16 new weighted hands. The regular HJ adds almost nothing',()=>{
  figure(lj,0,[31.64,30.77,31.49,28.55],'raise');
  figure(lj,1,[99.98,0,99.87,0,0,89.21,54.53,0],'raise');
  figure(lj,2,[28.19,16.57,38.94,.0024],'raise',' 組');
  figure(lj,3,[.00117,-.00431,.00219,-.0081,-.00355,.00006,-.00003,-.01581],'raise',ev);
  figure(lj,4,[4,3,3.99,3.99,8.03,10.71],'raise',' 組');
  figure(lj,5,[56.8,70.51,56.68,65.37,58.36,48.42]);
});

test('15bb BB does not cover either opener. The reshove comparisons use jam minus flat, not jam minus fold',()=>{
  for(const seat of ['LJ','HJ']){
    const n=nodes['k11969-BB-'+seat];
    assert.equal(n.stacks.at(-1),15);
    assert.ok(n.stacks[n.positions.indexOf(seat)]>15);
    assert.equal(n.pot,4.5);
    for(const hand of ['A5s','JTs'])assert.equal(n.hands[hand].reach,4);
  }
  figure(bb,0,[21.46,21.43,1.03,1.18,9.78,10.1],['call','call','raise','raise','jam','jam']);
  figure(bb,1,[98.56,.08,.72,99.98,0,0,0,.01],'jam');
  figure(bb,2,[52.26,54.68,42,41],'raise',' 組');
  figure(bb,3,[.0035,-.00584,-.0025,.01149,-.0265,-.01785,-.02471,-.00962],'jam',ev);
  figure(bb,4,[.13492,.07597,.13842,.15124,.0893,.16273],['call','raise','jam','call','raise','jam'],ev);
  figure(bb,5,[6.42,74.62,100,99.5],'jam');
});

test('Blocked hands split between HJ raise-folds and calls on the ordinary table, with no PKO substitution',()=>{
  const id='fu-11601-HJ-BB-R15';
  assert.ok(lesson(bb).nodeIds.includes(id));
  assert.deepEqual(nodes[id].line,['F-F-F-R2-F-F-F-R15','','']);
  assert.equal(nodes[id].mode,'ICM');
  figure(bb,6,[38.04,15.71,28.3,10.71],['fold','call','fold','call'],' 組');
});

test('The visible BB examples distinguish the player holding A5s from the openers in both article formats',async()=>{
  const {articleText}=await import('./study/documents.js');
  const {readingPage}=await import('./study/reader.js');
  const entry=articleById.get(bb),md=articleText(entry),html=readingPage(entry.lesson);
  assert.ok(md.includes('A5s 對 LJ　98.56%')&&md.includes('A5s 對 HJ　0.08%'));
  assert.ok(html.includes('A5s 對 LJ')&&html.includes('A5s 對 HJ'));
  for(const [id,next] of [[ace,boundary],[lj,bb]]){
    const page=articleById.get(id);
    assert.equal(page.next.id,next);
    assert.ok(articleText(page).includes('/lesson/'+next+'.md'));
  }
});

const catches='prize-comparisons-queen-jack',blocked='prize-comparisons-called',extra='prize-comparisons-extra';
const answers=['LJ','HJ'].map(pos=>'pair-k11969-BB-'+pos+'-'+pos+'-R15');
const colors=['fold','call','fold','call','fold','call','fold','call'];
const units=' 組';
const rounded=(v,d=2)=>+v.toFixed(d);

test('Both PKO openers face 13 more after the SB folds, and the two new answers follow the older BB comparison',()=>{
  for(const [id,parent,actor,exact] of [
    [answers[0],'k11969-BB-LJ','LJ',69],[answers[1],'k11969-BB-HJ','HJ',62],
  ]){
    const n=nodes[id];
    assert.equal(n.actor,actor);
    assert.equal(n.parent,parent);
    assert.equal(n.line[0],nodes[parent].line[0]+'-R15');
    assert.equal(n.pot+13,31.5);
    assert.equal(n.bounties.at(-1),2.38);
    assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
    const open=nodes['k11969-'+actor];
    assert.equal(Object.keys(n.hands).length,exact);
    let missing=0;
    for(const [h,row] of Object.entries(open.hands)){
      const weight=row.reach*row.freq[1];
      if(!n.hands[h])missing+=weight;
      else assert.ok(Math.abs(weight-n.hands[h].reach)<.00001,h);
    }
    assert.equal(rounded(missing,4),actor==='LJ'?0:.0016);
  }
  for(const [prev,id,first,hole] of [
    [bb,catches,answers[0],'QsJs'],[catches,blocked,'k11969-BB-HJ','JsTs'],[blocked,extra,answers[1],'JsTd'],
  ]){
    const {controls}=lessonStudy(lesson(id));
    assert.equal(articleById.get(prev).next.id,id);
    assert.equal(controls.nodeIds[0],first);
    assert.equal(controls.holding,hole);
    controls.nodeIds.forEach((n,i)=>assert.ok(nodes[n].hands[controls.examples[i]]?.reach>0,n));
  }
});

test('QJs and KTs reverse their call order even though both openers have every suit of each',()=>{
  for(const id of answers)for(const h of ['QJs','KTs'])assert.equal(nodes[id].hands[h].reach,4);
  figure(catches,0,[26.29,25.34,33.09,32.14],'call');
  figure(catches,1,[99.93,16.71,17.36,28.64,100,100,16.21,.32],'call');
  figure(catches,2,[.01284,-.00436,-.00039,-.00022,-.00289,-.0052],'call',ev);
  figure(catches,3,[44.13,70.33,30.2,52.65]);
  figure(catches,5,[.3,0,100,62.74,100,100],'call');
  figure(catches,6,[19.52,0,99.81,95.94],'call');
  assert.equal(nodes[answers[1]].hands['55'].ev[1],-.00058);
});

test('Repricing both complete BB ranges without JTs or 22 crosses 13/31.5 only for HJ 55 against 22',()=>{
  for(const [i,id] of answers.entries()){
    const n=nodes[nodes[id].parent],jam=n.actions.findIndex(a=>a.code==='R15');
    assert.equal(Object.keys(n.hands).length,169);
    const total=Object.values(n.hands).reduce((s,h)=>s+h.reach*h.freq[jam],0);
    assert.equal(rounded(total),[129.68,133.92][i]);
    assert.equal(rounded(3*n.hands.JTs.freq[jam],4),[.0216,2.9994][i]);
    assert.equal(rounded(6*n.hands['22'].freq[jam],4),[0,4.5948][i]);
  }
  figure(catches,4,[39.03,39.02,40.74,39.96,40.73,40.73,42.30,40.91]);
  const rates=lesson(catches).sections[4].chart.rows.map(([,q])=>q);
  assert.deepEqual(rates.map(q=>q>100*13/31.5),[false,false,false,false,false,false,true,false]);
});

test('Opening mass is split once before blockers, including the three lost 55 combinations and the A5o folds',()=>{
  for(const id of answers){
    for(const h of ['A5o','JTo'])assert.deepEqual(nodes[id].hands[h].freq,[1,0]);
    const mass=Object.values(nodes[id].hands).reduce((s,row)=>s+row.reach*row.freq[1],0);
    assert.equal(rounded(mass),id===answers[0]?138.84:131.13);
  }
  figure(blocked,0,[30.21,22.05,33.92,20.76,25.83,16.17,25.67,15.33],colors,units);
  figure(blocked,1,[31.8,31.24,32.49,31.56,32.59,31.68],'call');
  figure(blocked,2,[3,1.88,6,3.76,6,3.76],'call',units);
  figure(blocked,3,[55.87,29.67,60.38,39.15,36.54,52.2]);
  figure(blocked,4,[35.64,34.42,34.69,34.51,36.89,36.22,36.69,36.2]);
  figure(blocked,5,[54.4,54.26,46.71,45.45]);
});

test('Three additional HJ calls can help or hurt a JTs shove. A better equity when called can still cost chips',()=>{
  const n=nodes[answers[1]];
  for(const h of ['KJo','JTo','T9s'])assert.deepEqual(n.hands[h].freq,[1,0]);
  figure(extra,0,[9,6,3],'fold',units);
  figure(extra,1,[31.94,52.51,70.15]);
  figure(extra,2,[4.5,-3.94,2.54,8.1],null,'bb');
  figure(extra,3,[36.69,36.57,37.09,37.53]);
  figure(extra,4,[2.309,2.24,2.293,2.339],null,'bb');
  const base=lesson(extra).sections[4].chart.rows.map(row=>row[1]);
  for(const [i,e] of [.3194,.5251,.7015].entries()){
    assert.ok(Math.abs((base[i+1]-base[0])-3*(31.5*e-14-4.5)/366.9444)<.001);
  }
  figure(extra,5,[.15124,.16273,.19326,.18364],['call','jam','call','jam'],ev);
  assert.equal(rounded(100*(4.5+14)/31.5),58.73);
});
