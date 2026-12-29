import test from 'node:test';
import assert from 'node:assert/strict';
import topics from '../src/training/daily_topics.json' with {type:'json'};
import * as catalog from './study/course/library.js';
import * as sources from './study/catalog.js';
import {studyText} from './study/documents.js';

test('each /today decision owns one foundation unit, with its lessons in prerequisite order',()=>{
  const {chapters,core,articleById}=catalog;
  const syllabus={...topics.preflop,...topics.postflop,...topics.mixed};
  const units=chapters.flatMap(c=>c.units);
  const families=units.filter(u=>!['final_table','pko','fourbet'].includes(u.topic));
  assert.deepEqual(families.map(u=>u.topic).sort(),Object.keys(syllabus).sort());
  assert.deepEqual(chapters.map(c=>c.key),['1','2','3','final-table','pko','4','5']);
  assert.deepEqual(chapters.filter(c=>/^\d/.test(c.key)).map(c=>c.units.length),[7,7,7,8,4]);
  const pots=units.filter(u=>u.topic==='fourbet');
  assert.equal(pots.length,1);
  assert.equal(chapters[5].units.at(-1),pots[0]);
  assert.equal(pots[0].id,'core-fourbet');
  for(const id of ['core-fourbet-aces','core-board-four-lead','core-board-four-jam'])assert.equal(articleById.get(catalog.sourceOwners.get(id))?.chapter.route,'flop');
  for(const [i,topic] of [[3,'final_table'],[4,'pko']]){
    assert.ok(chapters[i].units.length>=2);
    assert.ok(chapters[i].list.every(l=>l.topic===topic));
  }
  assert.deepEqual(core,units.flatMap(u=>u.list));
  for(const unit of units){
    assert.ok(unit.name&&unit.list.length);
    if(families.includes(unit))assert.equal(unit.list[0].id,'core-'+unit.topic.replaceAll('_','-'));
    assert.equal(unit.list.length,1,unit.key);
    assert.ok(unit.list.every(l=>l.topic===unit.topic));
  }
  assert.deepEqual(core,chapters.flatMap(c=>c.list));
  for(const [i,l] of core.entries()){
    const ctx=catalog.neighbors(l);
    assert.equal(ctx.number,i+1);
    assert.equal(ctx.unit.topic,l.topic);
    assert.ok(ctx.unit.list.includes(l));
    assert.equal(ctx.back,'#chapter/'+ctx.chapter.key+'/'+ctx.unit.list[0].id.slice(5));
    assert.equal(ctx.next,core[i+1]);
    assert.equal(ctx.previous,core[i-1]);
    assert.ok(l.aim&&articleById.get(l.id).lesson===l&&ctx.chapter.list.includes(l));
    assert.ok(ctx.related.every(({lesson:a,via})=>a&&a.topic===ctx.unit.topic&&!a.source&&via));
    assert.ok(ctx.related.length>0);
  }
});
test('core RFI examples retain their own position and depth without copying the 30bb primer',()=>{
  const primers=sources.core.filter(l=>l.topic==='rfi');
  assert.ok(primers.length>1);
  for(const l of primers.slice(1)){
    const page=studyText('/study/lesson/'+catalog.exampleId(l.id));
    assert.ok(!page.includes('/ladder/UTG/30/all.md'),l.id);
    assert.ok(page.includes(l.title)&&page.includes('/study/lesson/'+catalog.sourceOwners.get(l.id)+'.md)'));
  }
});

test('the public and AI reading orders start with RFI and put all comparisons after the core',()=>{
  const index=studyText('/study');
  const links=Array.from(index.matchAll(/\/study\/lesson\/([^\s)]+)\.md/g),r=>r[1]);
  assert.equal(links[0],'core-rfi');
  assert.deepEqual(links.slice(0,catalog.core.length),catalog.core.map(l=>l.id));
  assert.equal(new Set(links).size,links.length);
  assert.equal(links.length,catalog.core.length+catalog.readingTracks.flatMap(t=>t.list).length);
  for(const [i,l] of catalog.core.entries()){
    const page=studyText('/study/lesson/'+l.id);
    assert.ok(page.includes(l.aim));
    if(i+1<catalog.core.length) assert.ok(page.includes('/lesson/'+catalog.core[i+1].id+'.md'));
  }
});
test('a reader entering the last essay of an advanced topic is not directed to an unrelated track',()=>{
  assert.equal(catalog.neighbors?.(catalog.readingTracks[0].list.at(-1))?.next,undefined);
  assert.equal(catalog.neighbors?.(catalog.readingTracks[0].list[0])?.next,catalog.readingTracks[0].list[1]);
});
test('turn follow-ups stay with their matchup and open their actual board in public text',()=>{
  const postflop=sources.collections.find(c=>c.title==='翻牌與轉牌');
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
      const text=studyText('/study/lesson/'+catalog.exampleId(lesson.id));
      assert.ok(text.includes('/study/equity/'+lesson.spectrum+'/'),lesson.id);
      assert.equal(catalog.articleById.get(catalog.exampleId(lesson.id)).parent.id,catalog.sourceOwners.get(lesson.id));
    }
  }
});

test('the replay opens on the hand in the introduction even when a chart starts with the comparison',async()=>{
  const {lessonSequence}=await import('./study/learning.js');
  for(const [name,spot] of Object.entries({
    'turn-check-blinds':'iso-7d6c5c-X-X-9c',
    'defence-squeeze-twos':'c50-BB-BTN','defence-squeeze-cutoff':'d30-CO-BB-3',
    'chip-bb':'s17636-BB-UTG','chip-threebet':'s17636-BTN-BB3-jam','icm-squeeze':'ai30-SB',
    'board-suits':'c30-BTN-Ks7d2h-X','board-three-suits':'hj3-Ks7d2h-X'
  })){
    const lesson=catalog.articleById.get(catalog.exampleId('core-'+name)).lesson;
    assert.equal(lessonSequence(lesson)[0],spot,name);
  }
});

test('the ICM opening unit covers earlier fields before the bubble and payouts after it',()=>{
  const ids=sources.chapters.find(c=>c.key==='3').units[0].list.map(l=>l.id);
  const phases=['core-stage-button','core-bubble-early','core-stage-cutoff'].map(k=>ids.indexOf(k));
  assert.ok(phases[0]>0 && phases[1]>phases[0] && phases[2]>phases[1]);
  assert.ok(studyText('/study').includes(catalog.chapters.length+' 章'));
});
