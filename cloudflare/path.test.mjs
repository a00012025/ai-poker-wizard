import test from 'node:test';
import assert from 'node:assert/strict';
import topics from '../src/training/daily_topics.json' with {type:'json'};
import * as catalog from './study/catalog.js';
import {studyText} from './study/documents.js';

test('the foundation route teaches every /today decision exactly once, in prerequisite order',()=>{
  const {chapters=[],core=[],library}=catalog;
  const syllabus={...topics.preflop,...topics.postflop,...topics.mixed};
  assert.deepEqual(core.map(l=>l.topic).sort(),Object.keys(syllabus).sort());
  assert.deepEqual(chapters.map(c=>c.list.length),[7,7,7,7,4]);
  assert.deepEqual(core,chapters.flatMap(c=>c.list));
  for(const [i,l] of core.entries()){
    const ctx=catalog.neighbors(l);
    assert.equal(ctx.number,i+1);
    assert.equal(ctx.next,core[i+1]);
    assert.equal(ctx.previous,core[i-1]);
    assert.ok(l.aim&&library.includes(l)&&ctx.chapter.list.includes(l));
    assert.ok(ctx.related.every(a=>a&&!a.topic&&!a.source));
    assert.ok(ctx.related.length>0);
  }
});
test('the public and AI reading orders start with RFI and put all comparisons after the core',()=>{
  const index=studyText('/study');
  const links=Array.from(index.matchAll(/\/study\/lesson\/([^\s)]+)\.md/g),r=>r[1]);
  assert.equal(links[0],'core-rfi');
  assert.deepEqual(links.slice(0,catalog.core.length),catalog.core.map(l=>l.id));
  assert.equal(new Set(links).size,links.length);
  assert.equal(links.length,catalog.library.length);
  for(const [i,l] of catalog.core.entries()){
    const page=studyText('/study/lesson/'+l.id);
    assert.ok(page.includes(l.aim));
    if(i+1<catalog.core.length) assert.ok(page.includes('/lesson/'+catalog.core[i+1].id+'.md'));
  }
});
test('a reader entering the last essay of an advanced topic is not directed to an unrelated track',()=>{
  assert.equal(catalog.neighbors?.(catalog.tracks[0].list.at(-1))?.next,undefined);
  assert.equal(catalog.neighbors?.(catalog.tracks[0].list[0])?.next,catalog.tracks[0].list[1]);
});
test('turn follow-ups stay with their matchup and open their actual board in public text',()=>{
  const postflop=catalog.collections.find(c=>c.title==='翻牌與轉牌');
  const lines=[
    ['turn-depth-price','turn-depth-lead','turn-depth-probe'],
    ['blind-turn-king-nine','blind-turn-ten-eight','blind-turn-jacks'],
    ['four-turn-aces','four-turn-king-high','four-turn-queens'],
    ['turn-position-six','turn-position-club'],
    ['limp-turn-gutter','limp-turn-kings','limp-turn-eight'],
    ['hijack-turn-queen-high','hijack-turn-jam','hijack-turn-flush'],
    ['king-turn-eight','king-turn-value','king-turn-spade']
  ];
  for(const line of lines){
    const track=postflop.topics.find(t=>t.list.some(l=>l.id===line[0]));
    assert.ok(track,line[0]);
    assert.deepEqual(track.list.map(l=>l.id),line);
    for(const lesson of track.list){
      const text=studyText('/study/lesson/'+lesson.id);
      assert.ok(text.includes('/study/equity/'+lesson.spectrum+'/'),lesson.id);
      assert.equal(catalog.neighbors(lesson).next,track.list[track.list.indexOf(lesson)+1]);
    }
  }
});
