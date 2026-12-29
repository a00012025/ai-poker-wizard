import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {boardText} from './study/notation.js';
import {readingPage} from './study/reader.js';
import {studyText} from './study/documents.js';

const find=slug=>{
  const entry=articleById.get('ft-forty-'+slug);
  assert.ok(entry,'missing the '+slug+' comparison after moving 100bb out of CO');
  return entry;
};
const values=(slug,index)=>find(slug).lesson.sections[index].chart.rows.map(([,v])=>v);

test('the matched CO opens lead to BTN and then BB, with the two chip-only replies at their actual seats',()=>{
  const open=find('jack'),button=find('wheel'),blind=find('eights');
  assert.equal(open.chapter.key,'rotation-lojack');
  assert.equal(open.next,button.lesson);
  assert.equal(button.next,blind.lesson);
  for(const [i,[chip,prize]] of [[7941,17214],[7949,17213]].entries()){
    const x='f'+chip+'-CO',y='f'+prize+'-CO';
    assert.ok(open.lesson.nodeIds.includes(x)&&open.lesson.nodeIds.includes(y));
    assert.equal(nodes[y].stage,'FT');
    assert.deepEqual(nodes[x].stacks,nodes[y].stacks);
    assert.deepEqual(nodes[x].stacks.slice(4),i?[30,25,20,45]:[100,25,15,45]);
    for(const [entry,pos,line] of [[button,'BTN','F-F-F-F-R2'],[open,'SB','F-F-F-F-R2-F'],[blind,'BB','F-F-F-F-R2-F-F']]){
      const id='ft-'+chip+'-CO-'+pos+'-R2';
      assert.ok(open.lesson.nodeIds.includes(id));
      if(entry!==open)assert.equal(entry.lesson.nodeIds[i],id);
      const n=nodes[id];
      assert.deepEqual([n.mode,n.actor,n.line[0],n.pot],['ChipEV',pos,line,4.5]);
      assert.deepEqual(n.stacks,nodes[x].stacks);
    }
  }
});

test('CO open and BTN shove combo changes keep their action colours, equity and chip gains stay separate',()=>{
  for(const [slug,colors] of [
    ['jack',['raise','raise','fold','fold',null,'raise','fold']],
    ['wheel',[['call','raise','jam','call','raise','jam'],'jam',null,null,null,null]],
    ['eights',[['call','raise','jam','call','raise','jam'],null,null,null,null,null,null]]
  ])assert.deepEqual(find(slug).lesson.sections.map(s=>s.chart.colors),colors,slug);
});

test('the featured hands, RP seats and weighted comparisons survive replay and Markdown',()=>{
  for(const [slug,hand,hero,villain] of [['jack','J9o',4,7],['wheel','A5s',5,4],['eights','88',7,4]]){
    const {lesson:l}=find(slug);
    const {controls:{examples,nodeIds,pressure}}=lessonStudy(l);
    assert.equal(examples[0],hand);
    assert.deepEqual([pressure.id,pressure.hero,pressure.villain],['t17214',hero,villain]);
    assert.ok(l.intro.includes(boardText(l.holding)));
    nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[examples[i]]?.reach>0,id));
    const html=readingPage(l),doc=studyText('/study/lesson/'+exampleId(l.id));
    for(const {chart:c} of l.sections){
      assert.ok(html.includes(c.insight)&&doc.includes(c.insight),c.label);
      assert.equal(new Set(c.rows.map(([s])=>s)).size,c.rows.length,c.label);
      if(Array.isArray(c.colors))assert.equal(c.colors.length,c.rows.length,c.label);
    }
  }
});

test('CO J9o and 33 exchange opening weight, but the three players must fold on the same deal',()=>{
  const {controls}=lessonStudy(find('jack').lesson);
  assert.deepEqual(controls.examples.slice(4),['AJo','AJo','K9o','K9o','88','88','AJo','AJo','K9o','K9o','88','88']);
  for(const [i,id] of ['ft-7941-CO-SB-R2','ft-7949-CO-SB-R2'].entries()){
    const n=nodes[id];
    assert.equal(n.hands.K9o.freq[n.actions.findIndex(a=>a.code==='C')],[.3434,0][i]);
  }
  assert.deepEqual(values('jack',0),[7.64,100,66.68,56.81]);
  assert.deepEqual(values('jack',1),[7.08,4.76,3.74,2.83,-2.59]);
  assert.deepEqual(values('jack',2),[79.91,52.76,8.83,79.36,57.39,9.11]);
  assert.deepEqual(values('jack',3),[7.61,9.48,7.69,9.53]);
  assert.deepEqual(values('jack',4),[7.06,18.95,13.72,8.92]);
  assert.deepEqual(values('jack',5),[32.32,49.09,33.21,28.65]);
  assert.deepEqual(values('jack',6),[87.7,67.9,33.18,88.36,75.66,19.36]);
});

test('BTN has the same effective stack against CO, but a short SB call returns part of the shove',()=>{
  assert.deepEqual(values('wheel',0),[8.58,5.35,6.8,9.6,4.81,6.82]);
  assert.deepEqual(values('wheel',1),[3.16,2.19,-3.5,-.92]);
  assert.deepEqual(values('wheel',2),[-.0028,.00043,-.00867,.00365,-.00019,-.00113]);
  assert.deepEqual(values('wheel',3),[30.2,26.21,20.71,25.15]);
  assert.deepEqual(values('wheel',4),[-3.403,-4.596,-4.992,-6.536]);
  assert.deepEqual(values('wheel',5),[14.39,5.48,12.5,11.41,7.93,12.5]);
});

test('BB 88 faces a 45bb or 30bb cap, the assumed call range and the original shove EV stay separate',()=>{
  assert.deepEqual(values('eights',0),[77.97,22.03,0,0,.21,99.79]);
  assert.deepEqual(values('eights',1),[57.63,53.84,57.37,53.93]);
  assert.deepEqual(values('eights',2),[-11.388,-7.081]);
  assert.deepEqual(values('eights',3),[1.81,1.692,2.595,2.47]);
  assert.deepEqual(values('eights',4),[-.4201,-.42,.49544,.01121]);
  assert.deepEqual(values('eights',5),[.00044,.28093,-.02827,-.02935,.72931,-.00513]);
  assert.deepEqual(values('eights',6),[57.63,60.69,57.37,55.82]);
});

const prizeBtn=['pair-f17214-CO-BTN-R2','pair-f17213-CO-BTN-R2'];
const prizeBB=['pair-f17214-CO-BB-R2-F-F','pair-f17213-CO-BB-R2-F-F'];
const returnCO='pair-ft-7949-CO-BB-R2-CO-R30',chipBB='ft-7949-CO-BB-R2';
const checkChart=(slug,index,expected,colors=null,unit='%')=>{
  const {chart}=find(slug).lesson.sections[index];
  assert.deepEqual(values(slug,index),expected,chart.label);
  assert.deepEqual(chart.colors,colors,chart.label);
  assert.equal(chart.unit,unit,chart.label);
};

test('The ICM button acts before either blind. The last two lessons return to effective 30bb Chip EV',()=>{
  let previous=find('eights');
  for(const [slug,id,holding,mode] of [
    ['button-queen',prizeBtn[0],'QsJs','ICM'],['queen-five',prizeBB[0],'Qs5d','ICM'],
    ['jack-ten',returnCO,'JsTs','ChipEV'],['eights-called',chipBB,'8s8d','ChipEV'],
  ]){
    const entry=find(slug),l=entry.lesson;
    assert.equal(previous.next,l);
    assert.equal(entry.chapter.key,'rotation-lojack');
    assert.equal(nodes[id].mode,mode);
    const {controls}=lessonStudy(l);
    assert.equal(controls.nodeIds[0],id);
    assert.equal(controls.holding,holding);
    assert.ok(l.intro.includes(boardText(holding)));
    controls.nodeIds.forEach((k,i)=>assert.ok(nodes[k].hands[controls.examples[i]]?.reach>0,k));
    const html=readingPage(l),doc=studyText('/study/lesson/'+exampleId(l.id));
    for(const {chart:c} of l.sections){
      assert.ok(html.includes(c.insight)&&doc.includes(c.insight),c.label);
      assert.equal(new Set(c.rows.map(([s])=>s)).size,c.rows.length,c.label);
      if(Array.isArray(c.colors))assert.equal(c.colors.length,c.rows.length,c.label);
    }
    previous=entry;
  }
  for(const [i,id] of prizeBtn.entries()){
    assert.deepEqual(nodes[id].stacks,nodes[prizeBB[i]].stacks);
    assert.equal(nodes[id].line[0],'F-F-F-F-R2');
    assert.equal(nodes[prizeBB[i]].line[0],nodes[id].line[0]+'-F-F');
    assert.equal(nodes[id].actions[2].code,i?'R4.5':'R5');
    assert.equal(nodes[prizeBB[i]].actions[2].code,i?'R7':'R11');
  }
});

test('QJs loses four groups of nine dominated offsuit openers. A5s prefers the smaller reraise',()=>{
  const s='button-queen';
  checkChart(s,0,[.03,8.62,4.14,1.88,8.75,1.34],['call','raise','jam','call','raise','jam']);
  checkChart(s,1,[83.48,99.35,100,.13,91.03,.11,99.97,0],'jam');
  checkChart(s,2,[36,36,0,36],'raise',' 組');
  checkChart(s,3,[51.9,48.33,53.36,46.56,42.39,47.92]);
  checkChart(s,4,[.0198,.01384,.02598,.00012,-.00049,-.02742],['call','raise','jam','call','raise','jam'],' GTOW EV');
  checkChart(s,5,[.83,95.92,.04,99.96,13.61,78.75,99.95,0],Array(4).fill(['call','raise']).flat());
  checkChart(s,6,[67.5,98.63,0,92.03],'jam');
});

test('The short CO opens tighter, but BB defends Q5o and K2o, and flats all 88 despite a different price cap',()=>{
  const s='queen-five';
  checkChart(s,0,[17.33,48.35,16.18,24.85],'fold');
  checkChart(s,1,[100,0,0,0,.77,53.18,46.05,0],Array(2).fill(['fold','call','raise','jam']).flat());
  checkChart(s,2,[39.24,41.13,32.59,33.89,36.56,31.37]);
  checkChart(s,3,[.00021,-.00005,.00003,-.00003],'raise',' GTOW EV');
  checkChart(s,4,[100,99.99,99.98,100,47.48,0],'call');
  checkChart(s,5,[51.93,12.36,0,10.47,3.03,3.33],'jam');
});

test('The 30bb CO has already contributed 2bb. Six folds turn T9s around but leave JTs a call',()=>{
  const id='jack-ten',n=nodes[returnCO];
  assert.equal(n.line[0],'F-F-F-F-R2-F-F-R30');
  assert.equal(n.pot+28,61.5);
  assert.equal(n.parent,chipBB);
  assert.equal(n.actor,'CO');
  assert.equal(Object.keys(n.hands).length,73);
  checkChart(id,0,[100,0,72.93,0,100],'call');
  checkChart(id,1,[10.11,5.02,7.59,5.02,10.11,2.51],'jam',' 組');
  checkChart(id,2,[40.24,48.55,31.19,47.93,40.25,38.87]);
  checkChart(id,3,[46.64,46.93,44.69,45.09,45.84,45.21]);
  checkChart(id,4,[50.93,45.38,27.51,31.7]);
  checkChart(id,5,[.862,.881,-.271,-.235,-.193,-.208,-.042,.007],null,'bb');
  checkChart(id,6,[45.03,46.12,46.75,44.78,45.3,45.46]);
});

test('The 88 shove gets more calls than the old 68-hand model, with an independent check of the remaining gap',()=>{
  const id='eights-called';
  checkChart(id,0,[0,19.95,55.99,100,100],'call');
  checkChart(id,1,[46.95,46.01,45.43,47.02,46.12,45.51]);
  checkChart(id,2,[.56,-2.08,.59,-2.1,-.81,-1.65],null,' 個百分點');
  checkChart(id,3,[68,11.56,37.91],'call',' 組');
  checkChart(id,4,[28.41,29.86,28.41,29.88,26.42,27.37],'call');
  checkChart(id,5,[45.52,43.25,42.06,40,47.21,48.41]);
  checkChart(id,6,[2.936,2.439,2.47,2.331,1.841,1.876,3.321,3.479,3.513],null,'bb');
});

const prizeSB=['pair-f17214-CO-SB-R2-F','pair-f17213-CO-SB-R2-F'];
const prizeCO=prizeBB.map((id,i)=>'pair-'+id+'-CO-R'+(i?30:45));
test('The matched ICM blinds speak before the distinct 30bb and 45bb CO calls',()=>{
  for(const [i,id] of prizeCO.entries()){
    assert.equal(nodes[id].parent,prizeBB[i]);
    assert.equal(nodes[prizeSB[i]].parent,prizeBtn[i]);
    assert.equal(nodes[id].actor,'CO');
    assert.equal(nodes[id].mode,'ICM');
    assert.equal(nodes[id].unit,'GTOW EV');
    assert.deepEqual(nodes[id].stacks,nodes[prizeSB[i]].stacks);
    assert.equal(nodes[id].pot+(i?28:43),i?61.5:91.5);
    assert.equal(Object.keys(nodes[id].hands).length,i?68:100);
  }
  let prev=find('eights-called');
  for(const [slug,key,hole] of [
    ['small-jack',prizeSB[0],'JsTs'],['ace-queen',prizeCO[0],'AsQs'],['ace-king',prizeCO[0],'AsKd'],
  ]){
    const next=find(slug),l=next.lesson,{controls}=lessonStudy(l);
    assert.equal(prev.next,l);
    assert.equal(next.chapter.key,'rotation-lojack');
    assert.equal(controls.nodeIds[0],key);
    assert.equal(controls.holding,hole);
    assert.ok(l.intro.includes(boardText(hole)));
    for(const [i,n] of controls.nodeIds.entries())assert.ok(nodes[n].hands[controls.examples[i]]?.reach>0,n);
    const html=readingPage(l),doc=studyText('/study/lesson/'+exampleId(l.id));
    for(const {chart:c} of l.sections){
      assert.ok(html.includes(c.insight)&&doc.includes(c.insight),c.label);
      assert.equal(new Set(c.rows.map(([s])=>s)).size,c.rows.length,c.label);
      if(Array.isArray(c.colors))assert.equal(c.colors.length,c.rows.length,c.label);
    }
    prev=next;
  }
});

test('SB makes it 7bb with JTs but jams QJs at 15bb. At 20bb it nearly always jams both',()=>{
  const id='small-jack';
  checkChart(id,0,[12.85,.02,20.92,13.15,7.59,.04,18.36,9.45],['call','call','jam','jam','call','call','jam','jam']);
  checkChart(id,1,[1.24,8.03,4.94,.04],'raise');
  checkChart(id,2,[0,.47,100,99.54,99.75,99.8],'jam');
  checkChart(id,3,[.05823,.05438,.07336,.06202,.01136,-.02512,-.06612,.01866],
    ['call','raise','raise','jam','call','raise','raise','jam'],' GTOW EV');
  checkChart(id,4,[9,9,9,4.18,0,9],'raise',' 組');
  checkChart(id,5,[99.67,100,0,0,100,0],'jam');
  checkChart(id,6,[34.43,81.7,100,99.97,49.93,98.4],'jam');
});

test('AQs removes three AKo combinations, but the small aces make up a much bigger part of the shorter shove',()=>{
  const id='ace-queen',ev=' GTOW EV';
  checkChart(id,0,[8.65,0,0,17.1,80.34,39.52],'call');
  checkChart(id,1,[4.67,1.11,0,.94,2,.2],'jam',' 組');
  checkChart(id,2,[29.82,25.51,74.71,73.67]);
  checkChart(id,3,[38.51,38.16,34.83,34.62,58.19,58.28,55.93,56.15]);
  checkChart(id,4,[-1.22397,-1.4982,-1.22849,.01945,-.22969,-.02154],'call',ev);
  checkChart(id,5,[46.93,44.05,58.18,58.74]);
  checkChart(id,6,[55.8,4.96,39.24,58.54,.4,41.06]);
});

test('CO can chop far more often than win with AKo, and nines have different prize values despite good equity',()=>{
  const id='ace-king',ev=' GTOW EV';
  checkChart(id,0,[3.64,1.11,.73,2],'jam',' 組');
  checkChart(id,1,[17.23,76.71,6.07,50.83,29.47,19.7]);
  checkChart(id,2,[98,146.5,100.75,55,28,61.5,30.75,0],null,'bb');
  checkChart(id,3,[55.58,56.65,65.56,60.42]);
  checkChart(id,4,[.53402,.19301,1.32698,.12169],'call',ev);
  checkChart(id,5,[.02,.35,5.41,68.21,97.93,99.91],'call');
  checkChart(id,6,[13.69,4.51,7.55,22.47,34.36,82.21],'call');
});
