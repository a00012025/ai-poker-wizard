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

test('questions and chart guidance survive the article layout and the AI copy',async()=>{
  const {library}=await import('./study/catalog.js');
  const {studyText}=await import('./study/documents.js');
  const seen=new Set();
  for(const lesson of library){
    const page=plainSuits(reader.readingPage(lesson,neighbors(lesson)));
    const doc=studyText('/study/lesson/'+lesson.id);
    assert.ok(doc.includes('## '+lesson.question+'\n\n'+lesson.feedback),lesson.id);
    // Wrapping cards with punctuation must not add hidden characters to the text.
    assert.ok(page.includes('<h2>'+lesson.transfer+'</h2>'),lesson.id);
    assert.ok(doc.includes(lesson.transfer+'\n\n'+lesson.resolution),lesson.id);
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

test('course position resets per unit, and the next link names a new unit or chapter in HTML and copied text',async()=>{
  const {chapters}=await import('./study/catalog.js');
  const {articleText}=await import('./study/documents.js');
  const [chapter,next]=chapters;
  const [start,second]=chapter.units;
  for(const [unit,i,action] of [
    [start,1,'下一課'],
    [start,start.list.length-1,'下一單元 · '+second.name],
    [second,0,'下一課'],
    [chapter.units.at(-1),chapter.units.at(-1).list.length-1,'下一章 · '+next.name]
  ]){
    const lesson=unit.list[i],entry=neighbors(lesson);
    const html=reader.readingPage(lesson,entry),copy=articleText(entry);
    const position='本單元 '+(i+1)+' / '+unit.list.length;
    assert.ok(html.includes(position)&&copy.includes(position),lesson.id);
    assert.ok(html.includes('<small>'+action+'</small>')&&copy.includes(action+'　['),lesson.id);
  }
});
