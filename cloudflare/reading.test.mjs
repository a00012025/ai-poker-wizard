import test from 'node:test';
import assert from 'node:assert/strict';
import {core,neighbors} from './study/catalog.js';
import * as reader from './study/reader.js';

const plainSuits=html=>html.replace(/<bdi class="(?:inline-cards|spade)">|<\/bdi>/g,'');

test('core lessons immediately include the full derivation, with an actual next link and no quiz gate',()=>{
  for (const [i,lesson] of core.entries()){
    const html=plainSuits(reader.readingPage(lesson,neighbors(lesson)));
    assert.ok(html.includes(lesson.sections.at(-1).paragraphs.at(-1)),lesson.id);
    assert.ok(html.includes(lesson.question)&&html.includes(lesson.rule));
    assert.doesNotMatch(html,/skip-quiz|class="choices"|class="challenge"/);
    const end=html.slice(html.indexOf('class="onward"'));
    assert.ok(end.includes(i+1<core.length?'/study/lesson/'+core[i+1].id:'#advanced'));
  }
});

test('each chart has an individual reading guide in the article and the AI copy',async()=>{
  const {library}=await import('./study/catalog.js');
  const {studyText}=await import('./study/documents.js');
  const seen=new Set();
  for(const lesson of library){
    const page=plainSuits(reader.readingPage(lesson,neighbors(lesson)));
    const doc=studyText('/study/lesson/'+lesson.id);
    assert.ok(doc.includes('## '+lesson.question+'\n\n'+lesson.feedback),lesson.id);
    for(const s of lesson.sections.filter(s=>s.chart)){
      const note=s.chart.insight;
      assert.ok(note?.trim()&&page.includes(note)&&doc.includes(note),lesson.id+' '+s.chart.label);
      assert.ok(!seen.has(note)&&!s.paragraphs.includes(note),lesson.id);
      seen.add(note);
    }
  }
});

test('the flop starts with both original ranges before a check changes the equity',async()=>{
  const {studyText}=await import('./study/documents.js');
  const lesson=core.find(l=>l.id==='core-ip-blinds');
  const page=plainSuits(reader.readingPage(lesson,neighbors(lesson)));
  const doc=studyText('/study/lesson/core-ip-blinds');
  assert.ok(page.includes('class="board-lens"'));
  for(const text of [page,doc]){
    const before=text.indexOf('50.4%');
    assert.ok(before>=0&&before<text.lastIndexOf('52.5%'));
  }
});
