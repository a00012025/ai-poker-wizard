import test from 'node:test';
import assert from 'node:assert/strict';
import {chapters,articleById,sourceOwners} from './study/course/library.js';
import {syllabus,chapterLinksByPath} from './study/course-map.js';
import {studyText} from './study/documents.js';
import {readingPage} from './study/reader.js';

test('原本指向小盲補盲後的書籤仍通到該決策，牌例可直接回完整分析',()=>{
  const key='chapter/1/bvb-preflop/bvb-limp-back';
  const id=chapterLinksByPath[key];
  assert.equal(id,'core-bvb-limp-back');
  const owner=sourceOwners.get(id);
  const html=readingPage(articleById.get(id).lesson);
  const txt=studyText('/study/lesson/'+id);
  assert.ok(html.includes('/study/lesson/'+owner+'"'));
  assert.ok(txt.includes('/study/lesson/'+owner+'.md)'));
  assert.ok(syllabus(0).includes('/study/lesson/core-bvb-preflop"'));
});

test('課程只列每個單元的主課，舊段落書籤仍可用且不會在目錄重複',()=>{
  for(const [i,c] of chapters.entries()){
    const html=syllabus(i);
    assert.deepEqual([...html.matchAll(/data-read="([^"]+)"/g)].map(m=>m[1]),c.list.map(l=>l.id));
    assert.deepEqual([...html.matchAll(/data-unit="([^"]+)"/g)].map(m=>m[1]),c.units.map(u=>u.key));
  }
  for(const [path,id] of Object.entries(chapterLinksByPath)){
    assert.equal(id,'core-'+path.split('/').at(-1));
    assert.ok(articleById.has(id),id);
  }
});
