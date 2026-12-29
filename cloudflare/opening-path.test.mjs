import {articleById,exampleId,sourceOwners} from './study/course/library.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {core,neighbors,collections} from './study/catalog.js';
import {studyText} from './study/documents.js';
import {readingPage} from './study/reader.js';
import {courseMap} from './study/course-map.js';
import {openingCourse} from './study/content/preflop/opening-course.js';
import {depths} from './study/ladder.js';
import {matrixCells} from './study/evidence.js';
import {journeyIndex} from './study/journey.js';
import fields from './study/field-tables.json' with {type:'json'};
import nodes from './study/data.js';

const {starts}=journeyIndex();

test('the first chapter exposes the optional depth sequence without changing the required next topic',()=>{
  const path=collections[0].topics.find(t=>t.list.includes(openingCourse[0]));
  assert.ok(path);
  assert.equal(neighbors(core[0]).next,core[1]);
  for(const l of [core[0],...openingCourse]){
    const text=studyText('/study/lesson/'+exampleId(l.id));
    const html=readingPage(articleById.get(exampleId(l.id)).lesson);
    const preset=l.openingStudy||{seat:'UTG',depth:30,hand:'A9o'};
    const id='c'+preset.depth+'-'+preset.seat;
    assert.ok(nodes[id]?.hands[preset.hand]);
    const link='/study/ladder/'+preset.seat+'/'+preset.depth+'/'+preset.hand;
    assert.ok(text.includes(link+'.md'),l.id);
    assert.ok(html.includes(link),l.id);
    assert.equal((html.match(/data-bb="/g)||[]).length,depths.length,l.id);
    assert.match(html.match(/<div class="ribbon-body">[\s\S]*?<figcaption>(.*?)<\/figcaption>/)?.[1]||'',/Multi Size/,l.id);
  }
  const first=articleById.get('core-rfi');
  const intro=readingPage(first.lesson);
  const summary=studyText('/study/lesson/core-rfi');
  for(const {lesson} of first.related){
    assert.ok(intro.includes('/study/lesson/'+lesson.id+'"'));
    assert.ok(summary.includes('/study/lesson/'+lesson.id+'.md)'));
  }
  for(const l of openingCourse){
    const owner=sourceOwners.get(l.id);
    assert.ok(studyText('/study/lesson/'+owner).includes('/study/lesson/'+exampleId(l.id)+'.md)'),l.id);
  }
  assert.ok(courseMap().includes('/study/lesson/'+first.lesson.id+'"'));
  assert.equal(first.next.id,'core-short-rfi');
});

test('the tree exposes all 169 classes for both opening books and matched final-table seats',()=>{
  const seats=nodes['c30-UTG'].positions.slice(0,-1);
  const multi=new Set(depths.flatMap(depth=>seats.map(seat=>'c'+depth+'-'+seat)));
  const required=new Set(multi);
  const published=new Set(starts);
  for(const key of Object.keys(fields))required.add(key);
  // Some matched FT openings kept their old keys when upgraded from 45 hands.
  // Use the actual seat order, including SB roots reached by a BTN fold.
  const matched=new Set(starts.map(id=>nodes[id]).filter(n=>n.mode==='PKO'&&n.stage==='FT')
    .map(n=>n.stacks.join('/')));
  for(const key of starts){
    const node=nodes[key];
    if(node.mode==='ChipEV'||node.stage==='FT'&&matched.has(node.stacks.join('/')))required.add(key);
  }
  for(const key of required){
    assert.ok(published.has(key),key);
    const {hands,actions,mass}=nodes[key];
    assert.equal(Object.keys(hands).length,169,key);
    for(const [index,{name:hand}] of matrixCells(nodes[key]).entries()){
      const row=hands[hand];
      assert.equal(Math.round(row.reach*100),mass[index],key+' '+hand);
      assert.equal(row.freq.length,actions.length);
      const total=row.freq.reduce((a,b)=>a+b,0);
      if(multi.has(key))assert.ok(Math.abs(total-1)<.0001,key+' '+hand);
      else{
        // Single Size and matched FT rows retain the actual reaching weight.
        // f8024 BTN Q6s is 3.9996 combinations, so the actions sum to .9999.
        const combos=hand.length===2?6:hand[2]==='s'?4:12;
        assert.equal(Math.round(total*combos*1e5),Math.round(row.reach*1e5),key+' '+hand);
      }
      assert.equal(row.ev.length,actions.length);
      assert.ok(row.ev.every(Number.isFinite));
    }
  }
  // Solver weights carry through. Four suited combos can have a reported mass of 4.02.
  assert.equal(nodes['c4-UTG+1'].hands['92s'].reach,4.02);
  assert.equal(nodes['f8024-BTN'].hands.Q6s.reach,3.9996);
});

import {singleOpeningLessons} from './study/content/preflop/single-opening-lessons.js';
import {bookDepths,ladderPath} from './study/opening-book.js';

test('the Single Size sequence keeps the same solution and spot in its ribbon and article export',()=>{
  for(const l of singleOpeningLessons){
    assert.ok(collections[0].topics.some(t=>t.list.includes(l)),l.id);
    const {seat,hand,book,depth}=l.openingStudy;
    const link='/study/'+ladderPath(book,seat,depth,hand);
    const html=readingPage(articleById.get(exampleId(l.id)).lesson);
    assert.ok(html.includes(link+'"'),l.id);
    assert.equal((html.match(/data-bb="/g)||[]).length,bookDepths('single').length);
    const text=studyText('/study/lesson/'+exampleId(l.id));
    assert.ok(text.includes(link+'.md'));
    assert.ok(text.includes(nodes[l.nodeIds[0]].url));
    assert.doesNotMatch(text,/2bb 到 100bb/);
  }
});

test('the shareable RFI comparison names the hand, seat, and mixed actions at each depth',()=>{
  const text=studyText('/study/lesson/core-rfi');
  const caption='A9o · 位置與碼量';
  assert.ok(text.includes(caption));
  const data=text.split(caption)[1].split('##')[0];
  for(const depth of depths)assert.ok(data.includes('\n'+depth+'bb　'),String(depth));
  assert.match(data.split('\n').find(s=>s.startsWith('20bb　')),/BTN 開到 2bb 65%、全下 35%/);
  assert.match(data.split('\n').find(s=>s.startsWith('9bb　')),/UTG 開到 2bb 35%、全下 8.5%、棄牌 56.5%/);
});

test('the opening lesson isolates the check-down against two BB calls from the value of the whole 17bb tree',()=>{
  const lesson=core[0],bb='c17-BB-BTN',jam='d17-BTN-BB-2jam';
  const text=studyText('/study/lesson/'+exampleId(lesson.id));
  for(const id of [bb,jam]){
    assert.equal(nodes[id].parent,'c17-BTN');
    assert.ok(text.includes('/spot/'+id+'/Q9o.md'),id);
    const action=id===bb?'C':'F';
    for(const hand of ['JTo','Q9o']){
      const node=nodes[id];
      assert.equal(node.hands[hand].freq[node.actions.findIndex(a=>a.code===action)],1);
    }
  }
  const fig=lesson.sections.find(s=>['JTo','Q9o'].every(h=>s.chart?.rows.some(([label])=>label.includes(h))))?.chart;
  assert.equal(fig?.unit,'bb');
  assert.deepEqual(fig.rows.map(([,v])=>v),[1.99,1.07,2.5]);
  assert.deepEqual(nodes['c17-BTN'].hands.A9o.ev,[0,1.216,1.308]);
});
