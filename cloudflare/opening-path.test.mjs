import {test} from 'node:test';
import assert from 'node:assert/strict';
import {core,neighbors,collections} from './study/catalog.js';
import {studyText} from './study/documents.js';
import {readingPage} from './study/reader.js';
import {courseMap} from './study/course-map.js';
import {openingCourse} from './study/opening-course.js';
import {depths} from './study/ladder.js';
import {matrixCells} from './study/evidence.js';
import nodes from './study/data.js';

test('the first chapter exposes the optional depth sequence without changing the required next topic',()=>{
  const path=collections[0].topics.find(t=>t.list.includes(openingCourse[0]));
  assert.ok(path);
  assert.equal(neighbors(core[0]).next,core[1]);
  for(const l of [core[0],...openingCourse]){
    const text=studyText('/study/lesson/'+l.id);
    const html=readingPage(l,neighbors(l));
    const preset=l.openingStudy||{seat:'UTG',depth:30,hand:'A9o'};
    const id='c'+preset.depth+'-'+preset.seat;
    assert.ok(nodes[id]?.hands[preset.hand]);
    const link='/study/ladder/'+preset.seat+'/'+preset.depth+'/'+preset.hand;
    assert.ok(text.includes(link+'.md'),l.id);
    assert.ok(html.includes(link),l.id);
    assert.equal((html.match(/data-bb="/g)||[]).length,depths.length,l.id);
  }
  const intro=readingPage(core[0],neighbors(core[0]));
  const summary=studyText('/study/lesson/core-rfi');
  for(const l of openingCourse){
    assert.ok(intro.includes('/study/lesson/'+l.id));
    assert.ok(summary.includes('/study/lesson/'+l.id+'.md'));
  }
  assert.ok(courseMap().includes('/study/lesson/'+openingCourse[0].id));
});

test('each first-in seat preserves the solver weights and unbucketed decisions of all 169 hand classes',()=>{
  for(const depth of depths)for(const seat of nodes['c30-UTG'].positions.slice(0,-1)){
    const key='c'+depth+'-'+seat;
    const {hands,actions,mass}=nodes[key];
    assert.equal(Object.keys(hands).length,169,key);
    for(const [index,{name:hand}] of matrixCells(nodes[key]).entries()){
      const row=hands[hand];
      assert.equal(Math.round(row.reach*100),mass[index],key+' '+hand);
      assert.equal(row.freq.length,actions.length);
      assert.ok(Math.abs(row.freq.reduce((a,b)=>a+b,0)-1)<.0001,key+' '+hand);
      assert.equal(row.ev.length,actions.length);
      assert.ok(row.ev.every(Number.isFinite));
    }
  }
  // Solver weights carry through. Four suited combos can have a reported mass of 4.02.
  assert.equal(nodes['c4-UTG+1'].hands['92s'].reach,4.02);
});
