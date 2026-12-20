import test from 'node:test';
import assert from 'node:assert/strict';
import {collections,familyTrack} from './study/catalog.js';
import {topicData} from './study/browse.js';
import {approachState} from './study/approach-model.js';

const {advanced,topics}=topicData();
const keys=['preflop','flop','turn','icm','final','pko','edges'];
const links=html=>Array.from(html.matchAll(/href="([^"]+)"/g),m=>m[1]);

test('every public track occurs on one route, keeps the old destination and links back to the right route',()=>{
  const registered=collections.flatMap(section=>section.topics);
  const expected=registered.map(t=>t===familyTrack?'#families':'#advanced/'+t.list[0].id);
  const found=[];
  for(const key of keys){
    const path='#advanced/'+key;
    assert.ok(links(advanced).includes(path),path);
    const page=topics[key];
    const rows=links(page).filter(href=>expected.includes(href));
    assert.ok(rows.length>0,key);
    for(const href of rows){
      found.push(href);
      if(href==='#families')continue;
      const id=href.split('/')[1];
      const track=registered.find(t=>t.list[0].id===id);
      assert.ok(links(topics[id]).includes(path),href);
      assert.deepEqual(links(topics[id]).filter(h=>h.startsWith('/study/lesson/')),
        track.list.map(l=>'/study/lesson/'+l.id));
    }
  }
  assert.deepEqual(found.sort(),expected.sort());
  assert.ok(links(advanced).includes('#advanced/open-micro'));
});

test('the ICM sequence includes each approach track in teaching order and compares the same hand at five real stages',()=>{
  const grouped=links(topics.icm||'');
  const tracks=collections.flatMap(c=>c.topics).filter(t=>t.list[0].approachStudy);
  assert.deepEqual(grouped.filter(h=>h.startsWith('#advanced/approach-')),tracks.map(t=>'#advanced/'+t.list[0].id));
  assert.ok(grouped.includes('/study/lesson/approach-open-ace'));
  const steps=grouped.filter(h=>h.startsWith('/study/approach/')).map(h=>approachState(h.slice(7).split('/')));
  assert.deepEqual(steps.map(s=>s.step),['chip','250','180','160','152']);
  for(const [i,s] of steps.entries()){
    assert.deepEqual([s.track,s.spot,s.hand,s.metric],['equal','UTG','A9o','raise']);
    assert.equal(s.ref,i===0?'250':steps[i-1].step);
    assert.ok(s.current.node.hands[s.hand].reach>0);
  }
});

test('routes keep the street or prize model distinct even when a title also mentions another stage',()=>{
  for(const [key,ids] of Object.entries({
    flop:['deep-reply-kings','bvb-trips','report-first-size'],
    turn:['limp-turn-gutter','turn-price-reraised-queens'],
    icm:['bubble-clock','return-even-fives','late-lj'],
    final:['coverage-seats','ft-cover','third-final-even-king'],
    pko:['short-bounty-cover','third-pko-jacks','ko-button-coverage'],
    edges:['edge-connectors']
  })){
    const group=links(topics[key]||'');
    for(const id of ids)assert.ok(group.includes('#advanced/'+id),key+' / '+id);
  }
});

test('topic readers see lesson order instead of the same tournament tags on each lesson',()=>{
  const series=collections.flatMap(c=>c.topics).find(t=>t.list[0].id==='approach-five-ace-ten');
  const html=topics[series.list[0].id];
  assert.deepEqual([...html.matchAll(/class="lesson-no">(\d+)</g)].map(m=>Number(m[1])),[1,2]);
  for(const l of series.list)assert.ok(!html.includes(l.tags.slice(0,4).join('　')));
});

test('the ICM route separates opening and blind play, first responses, later reraises and the other comparisons',()=>{
  const course=collections.flatMap(c=>c.topics).filter(t=>t.list[0].approachStudy);
  const afterBlinds=course.findIndex(t=>t.list[0].id==='approach-short-sb')+1;
  const threeBets=course.findIndex(t=>t.list[0].id==='approach-back-connectors');
  const primary=course.slice(0,afterBlinds);
  const middle=course.slice(afterBlinds,threeBets);
  const late=course.slice(threeBets);
  const blocks=topics.icm.split('<h3>').slice(1);
  const rows=blocks.map(section=>links(section).filter(l=>l.startsWith('#advanced/approach-')));
  assert.deepEqual(rows,[primary,middle,late].filter(t=>t.length).map(group=>group.map(t=>'#advanced/'+t.list[0].id)).concat([[]]));
  assert.match(blocks[0].split('</h3>')[0],/開池/);
});
