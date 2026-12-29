import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {thirdIds} from './study/third.js';
import {bountyView} from './study/knockout-lab.js';
import {studyText} from './study/documents.js';
import {boardText} from './study/notation.js';
import {riverOutcomes} from './study/runout.js';

const key='pko-cold-';
function lesson(name){
  const entry=articleById.get(key+name);
  assert.equal(entry?.chapter.route,'pko',key+name);
  return entry.lesson;
}
function figure(name,index,values,colors=null,unit='%'){
  const {chart}=lesson(name).sections[index];
  assert.deepEqual(chart.rows.map(([,v])=>v),values,chart.label);
  assert.deepEqual(chart.colors,colors,chart.label);
  assert.equal(chart.unit,unit);
}

test('A BTN 3bet, not a flat or a squeeze, reaches SB, BB and CO in that order only after the preceding folds',()=>{
  for(const [name,seat,hand,cards,folds,cap] of [
    ['jack','SB','QJs','QsJs',0,34],['five','BB','A5s','As5s',1,32],['return','CO','QJs','QsJs',2,24],
  ]){
    const l=lesson(name),{controls}=lessonStudy(l);
    const ids=['11943','11617'].map(key=>'cold-'+key+'-cold-'+seat);
    assert.deepEqual(thirdIds(l.thirdStudy.split('/')),ids);
    assert.deepEqual(controls.nodeIds.slice(0,2),ids);
    assert.equal(controls.examples[0],hand);
    assert.equal(controls.holding,cards);
    for(const id of ids){
      const n=nodes[id];
      assert.equal(n.line[0],'F-F-F-F-R2-R4.5'+'-F'.repeat(folds));
      assert.deepEqual(n.stacks,[22,26,28,38,24,32,36,34]);
      assert.equal(n.pot,9);
      assert.equal(n.actions.find(a=>a.jam).code,'R'+cap);
      assert.equal(n.actions.some(a=>a.code==='C'),seat==='CO');
    }
  }
});

test('SB distinguishes the same BTN size from its very different hand mix and counts a joint strong range only once',()=>{
  figure('jack',0,[0,99.89,100,26.15,.01,41.12,0,45.67],'raise');
  figure('jack',1,[0,97.36,0,0,0,0,46.04,99.57],'jam');
  figure('jack',2,[2.51,8.07,7.94,15.59,21.66,11.48],'raise',' 組');
  figure('jack',3,[11.95,19.81,1.96,29.8,31.71]);
  figure('jack',4,[38.58,39.24,35.17,35.87,37.61,37.35]);
  figure('jack',5,[-.04732,-.05365,.00708,.03787],['raise','jam','raise','jam'],' GTOW EV');
});

test('BB chooses between two cold 4bet sizes, even when both candidates block an ace',()=>{
  figure('five',0,[.21,94.54,99.26,1.08,100,11.31,0,88.69],
    ['raise','raise','jam','jam','raise','raise','jam','jam']);
  figure('five',1,[26.84,26.23,25.34,25.21]);
  figure('five',2,[15.22,8.61,7.94,15.59,18.67,19.21],'raise',' 組');
  figure('five',3,[33.36,73.48,33.69,44.11,31.36,25.26]);
  figure('five',4,[.01266,-.05448,-.06624,.00609],'jam',' GTOW EV');
});

test('CO pays 2.5bb more, then compares the value of calling versus putting all 24bb in with a shorter stack',()=>{
  figure('return',0,[100,100,4.9,37.74,54.05,35.06],'raise');
  figure('return',1,[2.49,20.39,0,77.12,0,99.98,0,.02],
    ['fold','call','raise','jam','fold','call','raise','jam']);
  figure('return',2,[.82,4,2.43,11.96,.02,3.53,.61,4.95],'call',' 組');
  figure('return',3,[0,0,99.63,34.12,100,100],'fold');
  figure('return',4,[-.0003,-.01549,-.00052,.00081,.0994,.16642],'jam',' GTOW EV');
});

test('The first BTN response belongs to the ordinary tournament. The PKO link compares CO before the jam',()=>{
  const l=lesson('denial');
  const {bounty,controls}=lessonStudy(l);
  assert.equal(controls.nodeIds[0],'cold-11617-cold-CO');
  const {current}=bountyView(bounty.split('/'));
  assert.equal(current.id,'cold-11943-cold-CO');
  assert.equal(current.pair,'cold-11617-cold-CO');
  const reply='fu-11617-cold-BTN-R24';
  assert.ok(l.nodeIds.includes(reply));
  assert.equal(nodes[reply].pot,31);
  assert.equal(nodes[reply].depth,32);
  assert.equal(nodes[reply].line[0],'F-F-F-F-R2-R4.5-F-F-R24');
  figure('denial',0,[77.12,0,20.39,100],['jam','jam','call','call']);
  figure('denial',1,[102.08,49.5,89.41,45.52],['fold','call','fold','call'],' 組');
  figure('denial',2,[41.66,67.16,32.22,32.31]);
  figure('denial',4,[-.0003,-.09093,.0994],'jam',' GTOW EV');
});

test('Within BTN folds, leading more than half the time and average equity are different statistics of the same hands',()=>{
  const l=lesson('denial');
  const estimate=l.sections[3].chart;
  // Keep the unrounded counts. Rounding both sides to two digits gives 93.86%.
  figure('denial',3,[+(100*95.80975984/102.08425984).toFixed(2),+(100*2.17245984/89.40685984).toFixed(2)]);
  const qjsMean=100-l.sections[2].chart.rows[0][1];
  assert.ok(estimate.insight.includes(qjsMean.toFixed(2)+'%'));
  assert.doesNotMatch(estimate.insight,/分母不同|不同分母/);
});


const pairing=(seat,line)=>[11617,11943].map(number=>'pair-cold-'+number+'-cold-'+seat+'-BTN-'+line);
const vsSB=pairing('SB','R34-F-F'),vsBB=pairing('BB','R32-F');
const vsCO=['fu-11617-cold-BTN-R24','pair-cold-11943-cold-CO-BTN-R24'];
const money=' GTOW EV',count=' 組';

function response(slug,ids,hand,cards,pot){
  const l=lesson(slug),{controls,bounty}=lessonStudy(l);
  assert.deepEqual(controls.nodeIds.slice(0,2),ids.toReversed());
  assert.equal(controls.examples[0],hand);
  assert.equal(controls.holding,cards);
  const {current,metric,hand:choice}=bountyView(bounty.split('/'));
  assert.deepEqual([current.id,current.pair,metric,choice],[ids[1],ids[0],'call',hand]);
  assert.equal(nodes[ids[0]].line[0],nodes[ids[1]].line[0]);
  for(const id of ids){
    const n=nodes[id];
    assert.deepEqual([n.actor,n.depth,n.pot,n.unit],['BTN',32,pot,'GTOW EV']);
    assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
  }
  const doc=studyText('/study/lesson/'+exampleId(l.id));
  assert.ok(doc.includes(l.rule));
  assert.ok(doc.includes('/spot/'+ids[1]+'/'));
  for(const section of l.sections)assert.ok(doc.includes(section.chart.label));
}

test('QJs and A5s re-sort the original BTN 3bet range into actual calls and folds after the other seats fold',()=>{
  assert.ok(lesson('jack').nodeIds.includes(vsSB[1]));
  assert.ok(lesson('five').nodeIds.includes(vsBB[1]));
  assert.ok(lesson('denial').nodeIds.includes(vsCO[1]));
  const mix=['fold','call','fold','call','fold','call'];
  figure('jack',6,[8.07,0,4.39,11.2,6.8,1.79],mix,count);
  figure('five',5,[19.21,0,4.62,10.97,0,12],mix,count);
  figure('denial',5,[67.34,59.03,66.26,58.3],'fold');
});

test('CO keeps identical AJ kickers or a dominated KJ in the pot by flatting',()=>{
  const section=lesson('denial').sections[4], hero='AhJh', turn='Js7h2h3c';
  const example=section.paragraphs.join(' ');
  for(const cards of [hero,turn.slice(0,6),turn.slice(6)])
    assert.ok(example.includes(boardText(cards)),cards);
  for(const [holding,key,wins,ties] of [['AsJd','AJo',9,35],['KsJd','KJo',42,0]]){
    const btn=nodes[vsCO[0]].hands[key];
    assert.ok(btn.reach>0);
    assert.equal(btn.freq[0],1);
    const rivers=riverOutcomes(turn,hero,holding);
    assert.deepEqual([1,0].map(v=>rivers.filter(r=>r.result===v).length),[wins,ties]);
    const passage=section.paragraphs.find(s=>s.includes(boardText(holding)));
    assert.ok(passage?.includes(wins+' 張'),holding);
    if(ties)assert.ok(passage.includes(ties+' 張'));
    else assert.deepEqual(rivers.filter(r=>r.result<0).map(r=>r.card).sort(),['Kc','Kd']);
  }
});

test('BTN can win the CO bounty despite having lower equity with KJs in PKO',()=>{
  response('king-jack',vsCO,'KJs','KsJs',31);
  figure('king-jack',0,[31.25,10.33,28.46,58.74,100,99.71],'raise');
  figure('king-jack',1,[38.61,35.8]);
  figure('king-jack',2,[5.15,1.99,7.24,1.05,21,21],'jam',count);
  figure('king-jack',3,[41.34,38.86,39.13,37.84]);
  figure('king-jack',4,[-.40417,.05376,-.25312,.17557,-.68266,-.41387],'call',money);
  figure('king-jack',5,[.4132,2.3496,.608,.038,2.2644],'call',count);
});

test('BTN contestable pot returns 2bb to SB after BB folds. Neither blind can be eliminated',()=>{
  response('nines',vsSB,'99','9c9d',42.5);
  assert.equal(nodes[vsSB[1]].line[0],'F-F-F-F-R2-R4.5-R34-F-F');
  assert.equal(nodes[vsBB[1]].line[0],'F-F-F-F-R2-R4.5-F-R32-F');
  figure('nines',0,[50.5,68,67.5],null,'bb');
  figure('nines',1,[38.61,40.44,40.74]);
  figure('nines',2,[100,100,6.41,100,.36,99.97],'call');
  figure('nines',3,[47.65,44.04,54.65,51.35,53.61,51.71]);
  figure('nines',4,[10.91,19.97,13.63,16.29,8.6,1.66]);
  figure('nines',5,[4.81,13.6,13.59],null,' 個百分點');
  figure('nines',6,[.19701,.70551,-.10994,.22656,-.40396,.22861],'call',money);
});

test('AQo facing the BB does not inherit the fold rate of A5s or the equity of all uncalled AJ and AT',()=>{
  response('big-queen',vsBB,'AQo','AsQd',40);
  figure('big-queen',0,[0,31.72,23.39,100],'call');
  figure('big-queen',1,[4.4,0,6.54,.03,0,6.21,8.5,4.55],'jam',count);
  figure('big-queen',2,[51.83,49.12,54.17,51.63]);
  figure('big-queen',3,[-.58235,-.00925,-.04124,.51953],'call',money);
  figure('big-queen',4,[66.59,66.86],'fold');
  figure('big-queen',5,[47.98,66.46,31.43,33.77]);
  figure('big-queen',6,[33.47,43.7,31.36,25.26,31.39,48.77]);
  figure('big-queen',7,[2.73,3.3],null,'bb');
});

test('BTN holds AQs versus a SB shove and QJs faces only the called part of the BTN range at showdown',()=>{
  response('small-queen',vsSB,'AQs','AsQs',42.5);
  // AJs flats 100% in the ordinary tournament. It has no call decision here.
  assert.equal(nodes[vsSB[0]].hands.AJs,undefined);
  figure('small-queen',0,[0,99.99,0,20.89,0,0,0],'call');
  figure('small-queen',1,[69.95,68.81,70.69,69.75]);
  figure('small-queen',2,[51.52,49.02,44.3,45.03,50.36,47.77,42.73,43.48]);
  figure('small-queen',3,[.60556,.00036,-1.27352,-1.0892],'call',money);
  figure('small-queen',4,[66.59,66.5],'fold');
  figure('small-queen',5,[42.11,38.91,33.5,29.81]);
  figure('small-queen',6,[3.08,2.22],null,'bb');
});
