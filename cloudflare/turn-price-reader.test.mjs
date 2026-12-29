import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {collections,library,neighbors} from './study/catalog.js';
import {readerData} from './study/reader.js';
import {equityPath} from './study/equity-lines.js';
import {studyText} from './study/documents.js';
import {replySizes} from './study/reply-sizes.js';
import nodes from './study/data.js';

test('turn lessons carry the same suit pair and price from topic to article, range and copy',()=>{
  const topics=collections.flatMap(c=>c.topics);
  const lessons=library.filter(l=>l.id.startsWith('turn-price-'));
  const kinds=new Set();
  for(const l of lessons){
    const chapter=neighbors(l).chapter;
    assert.ok(topics.includes(chapter),l.id);
    kinds.add(l.id.split('-')[2]);
    const {id,combo}=l.replyStudy;
    const args=readerData(l).lesson.spectrum;
    assert.equal(args[5],combo,l.id);
    const path=equityPath(...args);
    assert.ok(path,l.id);
    const seat=nodes[l.nodeIds[0]].actor;
    const menu=replySizes(args[0],seat,args[5],args[6]);
    assert.equal(menu?.current.id,id,l.id);
    const article=studyText('/study/lesson/'+exampleId(l.id));
    assert.ok(article.includes('/study/'+path),l.id+' '+path);
    assert.ok(studyText('/study/'+path),l.id);
  }
  for(const group of ['depth','seats','blinds','reraised'])assert.ok(kinds.has(group),group);
});
