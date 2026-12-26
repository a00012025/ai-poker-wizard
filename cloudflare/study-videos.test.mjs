import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {studyText} from './study/documents.js';
import {readingPage} from './study/reader.js';
import clips from './study-videos.json' with {type:'json'};

test('lesson and copied Markdown explain the example and its limits before the source link',()=>{
  for(const [id,source,seek,anchors] of [
    ['core-bubble-one-blind','1e9a562b-7981-4fb0-93c9-735328cc0607',false,['HJ','CO','JTo']],
    ['bubble-blind-switch','5hPtmftNxTg',true,['15bb','10bb','BTN']],
    ['core-pko','fvngjiZgZxY',true,['54s','9bb']],
    ['core-bubble-short-blind','d8304b4f-d8a0-41d6-9372-0189af480354',false,['10bb','15bb','20bb']],
  ]){
    const page=readingPage(articleById.get(id).lesson);
    const card=page.match(/<aside class="lesson-video"[\s\S]*?<\/aside>/)?.[0];
    assert.ok(card,id);
    assert.ok(page.slice(0,page.indexOf(card)).includes('class="takeaway"'));
    const doc=studyText('/study/lesson/'+id);
    const html=card.slice(0,card.indexOf('<a '));
    const md=doc.slice(doc.indexOf('## 帶回實戰'),doc.indexOf('[原片 · '));
    const {concept,takeaway,example,boundary,application,at_sec,end_sec}=clips[id];
    for(const text of [...anchors,concept,takeaway,example,boundary,application]){
      assert.ok(text&&html.includes(text)&&md.includes(text),id+' '+text);
    }
    const article=doc.slice(0,doc.indexOf('## 帶回實戰'));
    const amounts=article.match(/\d+(?:\.\d+)?bb/g);
    for(const amount of application.match(/\d+(?:\.\d+)?bb/g))assert.ok(amounts.includes(amount),id+' '+amount);
    const url=card.match(/href="([^"]+)"/)[1].replaceAll('&amp;','&');
    const [range,m,s,n,t]=card.match(/(\d+):(\d\d)–(\d+):(\d\d)/);
    assert.equal(60*Number(m)+Number(s),at_sec);
    assert.equal(60*Number(n)+Number(t),end_sec);
    assert.ok(url.includes(source));
    if(seek)assert.equal(new URL(url).searchParams.get('t'),at_sec+'s');
    else assert.ok(card.includes('手動')&&doc.includes('手動'));
    assert.ok(doc.includes('[原片 · ')&&doc.includes(']('+url+')')&&doc.includes(range));
  }
});

test('an unrelated lesson gets no video suggestion',()=>{
  assert.doesNotMatch(readingPage(articleById.get('core-rfi').lesson),/lesson-video/);
  assert.doesNotMatch(studyText('/study/lesson/core-rfi'),/\[原片 · /);
});
