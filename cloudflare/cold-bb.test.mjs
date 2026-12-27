import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import study from './study/content/preflop/cold-bb.json' with {type:'json'};

function read(slug,hand){
  const entry=articleById.get('cold-bb-'+slug);
  assert.equal(entry?.chapter.route,'preflop',slug);
  const {lesson}=entry,{controls}=lessonStudy(lesson);
  assert.equal(controls.nodeIds[0],study.decision);
  assert.equal(controls.examples[0],hand);
  assert.deepEqual(new Set(controls.nodeIds),new Set(study.keys));
  const md=articleText(entry);
  for(const {chart} of lesson.sections)assert.ok(md.includes(chart.label),chart.label);
  return (index,expected,colors=null)=>{
    const {chart}=lesson.sections[index];
    assert.deepEqual(chart.rows.map(row=>row[1]),expected,chart.label);
    assert.deepEqual(chart.colors,colors,chart.label);
  };
}

test('AJs outscores AQo despite winning the pot immediately less often',()=>{
  const chart=read('ace-jack','AJs');
  chart(0,[100,24.5,87.5,100],'jam');
  chart(1,[46.84,47.19,31.53,29.15]);
  chart(2,[2.64,2.64,.69,.345,.6,.4,.6,.45],'call');
  chart(3,[38.45,40.44,50.51,48.36,7.32,7.62,3.73,3.58]);
  chart(4,[31.79,29.46,28.93,29.08,15.32,9.89]);
  chart(5,[3.652,3.842,-2.691,-3.063,-.406,-.417,-.36,-.465]);
  chart(6,[.195,.244,-.103,-.014]);
});

test('TT beats 99 when called by SB but leaves fewer ace-ten bluffs',()=>{
  const chart=read('tens','TT');
  chart(0,[-.257,.008,.162,.037,.565],'jam');
  chart(1,[45.1,47.18,34.48,36.01]);
  chart(2,[1.74,.87,.45,.9,.14,.07,.34,.17,.08,.04],'fold');
  chart(3,[.05,.3,.69,.69,5.28,5.28],'call');
  chart(4,[34.32,31.35,52.4,55.14,7.5,7.47,5.77,6.04]);
  chart(5,[3.26,2.978,-2.033,-1.812,-.601,-.612,-.512,-.535]);
  chart(6,[.115,.162,.019,.037]);
});

test('the narrowest EV margins are sensitive to the five folds and to action rounding',()=>{
  const chart=read('limits','88');
  chart(0,[70,87.5,24.5,100,99.5],'jam');
  chart(1,[.008,.004,-.014,.162,.037],'jam');
  chart(2,[.427,-.026,.04,-.035,-.062,-.103,.559,.115,.43,.019]);
  chart(3,[.51,.504,.516,.63,.636,.636,.8,.8,.808]);
  chart(4,[.0026,-.0031,-.0017,-.0097,-.0654,-.0742,.1438,.138,.0466,.0414]);
  chart(5,[1.74,.87,.9,.675,.13,.26,.22,.44],'fold');
});

test('the 9.5bb pot can be won without a showdown, but aces earn more from callers',()=>{
  const chart=read('aces','AA');
  chart(0,[41.14,40.01,39.81,36.81]);
  chart(1,[.88,2.64,2.64,5.28],'raise');
  assert.equal(nodes['d20-UTG-SB-2'].actions.find(a=>a.code==='R5.5').jam,false);
  chart(2,[77.23,33.41,33.78,27.17,80.6,36.16,32.82,30.04,57.68,12.35,14.81,14.11]);
  chart(3,[44.19,66.28,40.86,61.29,31.15,46.72]);
  chart(4,[9.5,14.207,18.48,16.183]);
  chart(5,[12.709,12.703,.956,1.051,.943,.987,-1.107,-1.009]);
});

test('the UTG fold and call paths lead to different opponents and final pots',()=>{
  const [, , , , , , ,bb,utg,fold,call]=study.keys;
  assert.deepEqual([nodes[utg].parent,nodes[fold].parent,nodes[call].parent],[bb,utg,utg]);
  assert.deepEqual([bb,utg,fold,call].map(k=>nodes[k].pot),[9.5,28.5,28.5,46.5]);
  const {mass,share,gain}=study.hands.AJs.folded;
  for(const [line,pot] of [['FC',43],['CF',46.5],['CC',61]]){
    assert.equal(gain[line],share[line]*pot-19);
  }
  assert.ok(Math.abs(Object.values(mass).reduce((a,b)=>a+b)-1)<1e-9);
});
