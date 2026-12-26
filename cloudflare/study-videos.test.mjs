import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {studyText} from './study/documents.js';
import {readingPage} from './study/reader.js';

test('lesson links after the exercise and copied Markdown agree on the clip, range and playback mode',()=>{
  for(const [id,source,seek] of [
    ['core-bubble-one-blind','1e9a562b-7981-4fb0-93c9-735328cc0607',false],
    ['bubble-blind-switch','5hPtmftNxTg',true],
    ['core-pko','fvngjiZgZxY',true],
    ['core-bubble-short-blind','d8304b4f-d8a0-41d6-9372-0189af480354',false],
  ]){
    const page=readingPage(articleById.get(id).lesson);
    const card=page.match(/<aside class="lesson-video"[\s\S]*?<\/aside>/)?.[0];
    assert.ok(card,id);
    assert.ok(page.slice(0,page.indexOf(card)).includes('class="takeaway"'));
    const url=card.match(/href="([^"]+)"/)[1].replaceAll('&amp;','&');
    const [range,m,s]=card.match(/(\d+):(\d\d)–\d+:\d\d/);
    assert.ok(url.includes(source));
    if(seek)assert.equal(new URL(url).searchParams.get('t'),(60*Number(m)+Number(s))+'s');
    else assert.ok(card.includes('手動'));
    const doc=studyText('/study/lesson/'+id);
    assert.ok(doc.includes(']('+url+')')&&doc.includes(range));
    if(id==='core-bubble-one-blind')assert.ok(card.includes('HJ')&&card.includes('CO'));
  }
});

test('an unrelated lesson gets no video suggestion',()=>{
  assert.doesNotMatch(readingPage(articleById.get('core-rfi').lesson),/lesson-video/);
  assert.doesNotMatch(studyText('/study/lesson/core-rfi'),/延伸影片/);
});
