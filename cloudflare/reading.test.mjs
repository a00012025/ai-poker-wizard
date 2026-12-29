import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById,core,chapters,neighbors,exampleId} from './study/course/library.js';
import {readingPage} from './study/reader.js';
import {articleText,studyText} from './study/documents.js';

const plainSuits=html=>html.replace(/<bdi class="(?:inline-cards|spade)">|<\/bdi>/g,'');

test('core lessons immediately include the full derivation, with an actual next link and no quiz gate',()=>{
  for(const [i,l] of core.entries()){
    const html=plainSuits(readingPage(l));
    assert.ok(html.includes(l.sections.at(-1).paragraphs.at(-1)),l.id);
    assert.ok(html.includes(l.rule),l.id);
    if(l.question)assert.ok(html.includes(l.question)&&html.includes(l.feedback),l.id);
    assert.doesNotMatch(html,/skip-quiz|class="choices"|class="challenge"/);
    const end=html.slice(html.indexOf('class="onward"'));
    assert.ok(end.includes(i+1<core.length?'/study/lesson/'+core[i+1].id:'#advanced'),l.id);
  }
});

test('the article and AI copy share the explanation next to each figure without unrelated prompts',()=>{
  for(const entry of articleById.values()){
    const {lesson:l}=entry;
    const page=plainSuits(readingPage(l,entry)),doc=articleText(entry);
    if(l.question)assert.ok(doc.includes('## '+l.question+'\n\n'+l.feedback),l.id);
    if(l.transfer){
      assert.ok(page.includes('<h2>'+l.transfer+'</h2>'),l.id);
      assert.ok(doc.includes(l.transfer+'\n\n'+l.resolution),l.id);
    }else assert.doesNotMatch(page,/class="transfer"/);
    const seen=new Set();
    for(const s of l.sections.filter(s=>s.chart)){
      const note=s.chart.insight;
      assert.ok(note?.trim()&&page.includes(note)&&doc.includes(note),l.id+' '+s.chart.label);
      assert.ok(!seen.has(note)&&!s.paragraphs.includes(note),l.id);
      seen.add(note);
    }
  }
});

test('the original flop replay shows both ranges before a check changes the equity',()=>{
  const key=exampleId('core-ip-blinds');
  const page=plainSuits(readingPage(articleById.get(key).lesson));
  const doc=studyText('/study/lesson/'+key);
  assert.ok(page.includes('class="board-lens"'));
  for(const text of [page,doc]){
    const before=text.indexOf('50.4%');
    assert.ok(before>=0&&before<text.lastIndexOf('52.5%'));
  }
});

test('the counter resets at a chapter boundary while lesson numbers and the actual next label agree between formats',()=>{
  for(const [i,chapter] of chapters.entries()){
    for(const [j,lesson] of chapter.list.entries()){
      const entry=neighbors(lesson),html=readingPage(lesson,entry),copy=articleText(entry);
      const position=chapter.name+' · '+(j+1)+' / '+chapter.list.length;
      assert.ok(html.includes(position)&&copy.includes(position),lesson.id);
      if(!entry.next)continue;
      const action=j+1<chapter.list.length?'下一課 · '+chapter.units[j+1].name:'下一章 · '+chapters[i+1].name;
      assert.ok(html.includes('<small>'+action+'</small>')&&copy.includes(action+'　['),lesson.id);
    }
  }
});
