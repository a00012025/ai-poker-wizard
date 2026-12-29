import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {library,neighbors} from './study/catalog.js';
import {readingPage} from './study/reader.js';
import {studyText} from './study/documents.js';
import {measureTurns} from './study/turn-reading.js';
import {turnView} from './study/turn-study.js';
import {turnPriceBlinds} from './study/content/turn/turn-price-blinds.js';

function links(id){
  const lesson=library.find(l=>l.id===id)||turnPriceBlinds.find(l=>l.id===id);
  const context=library.includes(lesson)?neighbors(lesson):{chapter:{list:turnPriceBlinds},related:[]};
  const html=readingPage(lesson,context);
  return [...html.matchAll(/href="\/study\/(turns\/[^"]+)">([\s\S]*?)<\/a>/g)]
    .map(([,path,text])=>({path,label:text.replace(/<[^>]+>/g,'').trim()}));
}

test('the reader carries the article decision into a real comparison, even if the equity chart starts on the other seat',()=>{
  for(const [id,route] of [
    ['core-turn-xx','xx-2h/oop/card/KQo'],
    ['turn-air','c30-BTN-7d6c5c9c/ip/card/QJo'],
    ['turn-redraw','c30-BB3-7d6c5c9c/ip/line/88'],
    ['post-barrel','c30-BTN-7d6c5cKd/ip/card/QQ'],
    ['post-turn-blinds','c30-SB-7d6c5c9c/ip/line/76s'],
    ['four-ace','f80-lj-sb-Ad6s2h-9c/oop/line/QQ'],
    ['four-wet','f80-co-btn-7d6c5c-9c/oop/line/QQ/QdQc'],
    ['blind-turn-king-nine','c30-SB-Ad6s2h-B-C-9c/ip/line/K9o/Ks9h'],
    ['post-pair','c30-BTN-Ad6s2h6c/oop/card/KQo/KsQh'],
    ['turn-price-blinds-sevens','c30-SB-Ad6s2h-B-C-9c/ip/line/77/7h7c'],
    ['turn-price-blinds-gutshot','c30-SB-Ad6s2h-vs-R4-C-9c/oop/line/43s/4s3s'],
  ]){
    const result=links(id);
    assert.deepEqual(result.map(x=>x.path),['turns/'+route],id);
    const v=measureTurns(turnView(result[0].path.split('/')));
    assert.equal(v.current.status,'ready',id);
    assert.ok(v.rows.some(r=>r.id!==v.current.id&&r.status==='ready'),id);
    assert.ok(result[0].label.includes(v.current.actor),id);
  }
});

test('a paid turn reply can rewind the same player to their check, but cannot give their cards to the opponent',()=>{
  for(const [id,path,prior] of [
    ['turn-depth-price','c30-BTN-Ad6s2h9c/oop/line/KQo/KhQc',/BB 過牌前/],
    ['deal-shove','f80-co-btn-7d6c5c-9c/oop/line/all',/CO 全下前/],
    ['turn-depth-probe','xx-9c/oop/line/all',/BB 下注前/],
  ]){
    const result=links(id);
    assert.deepEqual(result.map(x=>x.path),['turns/'+path],id);
    assert.match(result[0].label,prior,id);
  }
});

test('copied lesson Markdown opens the same seat, comparison axis and cards as the direct article',()=>{
  for(const id of ['post-pair','deep-reply-rejam','deal-shove']){
    const text=studyText('/study/lesson/'+exampleId(id));
    const matches=[...text.matchAll(/\[([^\]]+)\]\(https:\/\/ai-poker-wizard\.app\/study\/(turns\/[^)]+)\.md\)/g)];
    assert.equal(matches.length,1,id);
    const [,label,path]=matches[0];
    assert.deepEqual(links(id),[{path,label}],id);
    assert.ok(studyText('/study/'+path),id);
  }
});

test('one recorded line, a different suit or a trace without an action is not a comparison',()=>{
  for(const id of ['limp-turn-kings','blind-turn-jacks','hijack-turn-queen-high','suitline-queen-eight',
    'post-blinds','turn-price-blinds-nine-four','turn-price-blinds-jam']){
    assert.deepEqual(links(id),[],id);
  }
});
