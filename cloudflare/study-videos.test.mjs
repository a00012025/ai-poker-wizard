import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById,exampleId} from './study/course/library.js';
import {studyText} from './study/documents.js';
import {readingPage} from './study/reader.js';
import clips from './study-videos.json' with {type:'json'};

test('lesson and copied Markdown explain the example and its limits before the source link',()=>{
  for(const [id,source,seek,anchors] of [
    ['core-bubble-one-blind','1e9a562b-7981-4fb0-93c9-735328cc0607',false,['HJ','CO','JTo']],
    ['bubble-blind-switch','5hPtmftNxTg',true,['15bb','10bb','BTN']],
    ['core-pko','fvngjiZgZxY',true,['54s','9bb']],
    ['core-bubble-short-blind','d8304b4f-d8a0-41d6-9372-0189af480354',false,['10bb','15bb','20bb']],
    ['core-rfi-lojack-fours','2GghU5jzQys',true,['LJ','44','0.067bb','3.882bb']],
    ['core-bubble-nine','1e9a562b-7981-4fb0-93c9-735328cc0607',false,['66.7%','A9o','77','15.75bb']],
    ['core-middle-deep-overpair','dVZ1CdESSTw',true,['9❤️7❤️3🔷','49.91%','17.64%','0.004bb']],
    ['ft-depth-six','c92249fd-65bd-4b51-a6ef-d61b374aaf6d',false,['A6o','K6o','T9o','9.73 組']],
    ['ft-raise-sixes','1344e4cc-23d9-41c9-b4be-bb20045bc92a',false,['2.5bb','14bb','22','66']],
  ]){
    const page=readingPage(articleById.get(exampleId(id)).lesson);
    const card=page.match(/<aside class="lesson-video"[\s\S]*?<\/aside>/)?.[0];
    assert.ok(card,id);
    assert.ok(page.slice(0,page.indexOf(card)).includes('class="takeaway"'));
    const doc=studyText('/study/lesson/'+exampleId(id));
    const html=card.slice(0,card.indexOf('<a '));
    const md=doc.slice(doc.indexOf('## 帶回實戰'),doc.indexOf('[原片 · '));
    const {concept,takeaway,example,boundary,application,at_sec,end_sec}=clips[id];
    for(const text of [...anchors,concept,takeaway,example,boundary,application]){
      assert.ok(text&&html.includes(text)&&md.includes(text),id+' '+text);
    }
    const article=doc.slice(0,doc.indexOf('## 帶回實戰'));
    const units=/\d+(?:\.\d+)?(?:bb|%| 組)/g;
    const amounts=article.match(units);
    for(const amount of application.match(units))assert.ok(amounts.includes(amount),id+' '+amount);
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
