import {exampleId,aliases,articleById,sourceOwners} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {familyLessons} from './study/content/flop/family-lessons.js';
import {library,neighbors} from './study/catalog.js';
import {advanced} from './study/browse.js';
import {readingPage,readerData} from './study/reader.js';
import {studyText} from './study/documents.js';
import {turnContext} from './study/turn-context.js';
import {turnView} from './study/turn-study.js';
import nodes from './study/data.js';
import {familyTurnGuide,familyTurnGuideText} from './study/family-turn-guide.js';

test('the turn path has every series and can open each article on its own observed holding',()=>{
  const route=advanced('turn');
  for(const key of ['wheel','seven','suits','paired','links','ace','draws','kings','movement']){
    const lessons=library.filter(l=>l.id.startsWith('branch-turn-'+key+'-'));
    assert.ok(lessons.length,key);
    const track=neighbors(lessons[0]).chapter;
    assert.deepEqual(track.list.map(x=>x.id),lessons.map(x=>x.id));
    const id=lessons[0].id;
    assert.ok(route.includes('#advanced/'+aliases[track.key]),id);
    for(const l of lessons){
      const parent=articleById.get(sourceOwners.get(l.id));
      assert.ok(advanced(parent.chapter.key).includes('/study/lesson/'+parent.lesson.id),l.id);
      const page=readingPage(articleById.get(exampleId(l.id)).lesson);
      const doc=studyText('/study/lesson/'+exampleId(l.id));
      const [anchor,hand,,,,cards]=readerData(l).lesson.spectrum;
      assert.ok(page.includes('data-material="equity"'),l.id);
      assert.deepEqual([anchor,hand],[l.spectrum,l.focus]);
      assert.ok(doc.includes(l.title),l.id);
      const body=doc.replace(/\]\((https?:\/\/[^\s)]+)\)/g,(_,url)=>{
        if(url.includes('F-F-'))assert.equal(new URL(url).hostname,'app.gtowizard.com',l.id);
        return ']';
      });
      assert.doesNotMatch(body,/F-F-|R(?:AI|\d)|X-X|undefined|NaN/,l.id);
      const combo=l.sections.find(s=>s.followCombo).followCombo;
      assert.equal(cards,combo);
      assert.ok(doc.includes('/'+combo),l.id);
      const pair=turnContext(l);
      const view=turnView(pair.path.split('/'));
      const other=view.rows.find(r=>r.rootId===view.against);
      assert.ok(other&&l.nodeIds.includes(other.id)&&other.id!==anchor,l.id);
      assert.equal(view.combo,combo);
      const range=turnView(pair.rangePath.split('/'));
      assert.deepEqual([range.hand,range.combo,range.current.id,range.against,range.axis],
        ['all','',anchor,view.against,view.axis],l.id);
      for(const path of [pair.path,pair.rangePath]){
        assert.ok(page.includes('href="/study/'+path+'"'),l.id);
        assert.ok(doc.includes('/study/'+path+'.md)'),l.id);
      }
    }
  }
});

test('all family recommendations lead to real lessons on that exact flop and street',()=>{
  for(const l of familyLessons){
    const page=readingPage(articleById.get(exampleId(l.id)).lesson);
    const doc=studyText('/study/lesson/'+exampleId(l.id));
    const html=familyTurnGuide(l);
    assert.ok(page.includes(html),l.id);
    const guide=familyTurnGuideText(l,'https://ai-poker-wizard.app/study');
    assert.ok(doc.includes(guide),l.id);
    const ids=[...html.matchAll(/data-read="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,2);
    for(const id of ids){
      const lesson=articleById.get(id)?.lesson;
      assert.ok(lesson,id);
      const board=nodes[l.spectrum].board;
      assert.equal(nodes[lesson.spectrum].board.slice(0,6),board,id);
      assert.equal(nodes[lesson.spectrum].street,'turn');
      assert.ok(guide.includes('/lesson/'+id+'.md'));
      assert.ok(studyText('/study/lesson/'+id).includes(lesson.title));
    }
  }
});
