import test from 'node:test';
import assert from 'node:assert/strict';
import {publicTracks,aliases,routeByKey,topicURL,seriesByKey,articleById,sourceOwners} from './study/course/library.js';
import {seriesByKey as original} from './study/catalog.js';
import {topicData,topicHubPage} from './study/browse.js';
import {approachState} from './study/approach-model.js';

const {advanced,topics}=topicData();
const keys=['preflop','flop','turn','icm','final','pko','edges'];
const links=html=>Array.from(html.matchAll(/href="([^"]+)"/g),m=>m[1]);
const registered=publicTracks;
const course=registered.filter(t=>t.route==='icm').map(topicURL);

test('the static chapter index jumps to actual sections and keeps one series expanded for reading',()=>{
  for(const route of routeByKey.values()){
    const html=topicHubPage(route);
    const anchors=links(html).filter(link=>link.startsWith('#series-'));
    if(route.topics.some(t=>t.heading)){
      const expected=route.topics.filter((t,i)=>i===0||t.heading).map(t=>'#series-'+t.key);
      assert.deepEqual(anchors,expected);
      for(const start of anchors)assert.ok(html.includes('id="'+start.slice(1)+'"'),start);
    }
    const groups=[...html.matchAll(/<details class="hub-series"([^>]*)>([\s\S]*?)<\/details>/g)];
    assert.equal(groups.length,route.topics.length);
    for(const [i,topic] of route.topics.entries()){
      const [,attrs,group]=groups[i];
      assert.equal(/\bopen\b/.test(attrs),i===0);
      assert.deepEqual(links(group),topic.list.map(l=>'/study/lesson/'+l.id));
    }
  }
});

test('changing the first lesson preserves a series bookmark, including the special family destination',()=>{
  for(const t of registered){
    const edited={...t,list:t.list.toReversed()};
    assert.equal(topicURL(edited),topicURL(t),t.name);
  }
});

test('every public track occurs on one route in editorial order and links back to that route',()=>{
  const expected=registered.map(topicURL);
  const found=[];
  for(const key of keys){
    const path='#advanced/'+key;
    assert.ok(links(advanced).includes(path),path);
    const page=topics[key];
    const rows=links(page).filter(href=>expected.includes(href));
    assert.ok(rows.length>0,key);
    assert.deepEqual(rows,registered.filter(t=>t.route===key).map(topicURL),key);
    for(const href of rows){
      found.push(href);
      const id=href.split('/')[1];
      const track=registered.find(t=>t.key===id);
      assert.ok(links(topics[id]).includes(path),href);
      assert.deepEqual(links(topics[id]).filter(h=>h.startsWith('/study/lesson/')),
        [track.primer,...track.list].filter(Boolean).map(l=>'/study/lesson/'+l.id));
    }
  }
  assert.deepEqual(found.sort(),expected.sort());
  assert.ok(links(advanced).includes('#advanced/'+aliases['open-micro']));
});

test('the ICM sequence includes each approach track in teaching order and compares the same hand at five real stages',()=>{
  const grouped=links(topics.icm||'');
  assert.ok(course.includes('#advanced/'+aliases['cutoff-return-ten']));
  assert.deepEqual(grouped.filter(h=>course.includes(h)),course);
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
    for(const id of ids){
      const route=aliases[id];
      assert.ok(group.includes('#advanced/'+route),key+' / '+id);
      assert.equal(seriesByKey.get(route).route,key,id);
    }
  }
});

test('topic readers see lesson order instead of the same tournament tags on each lesson',()=>{
  const series=seriesByKey.get(aliases['approach-five-ace-ten']);
  const html=topics[series.key];
  assert.deepEqual([...html.matchAll(/class="lesson-no">(\d+)</g)].map(m=>Number(m[1])),series.list.map((l,i)=>i+1));
  for(const l of series.list)assert.ok(!html.includes(l.tags.slice(0,4).join('　')));
});

test('a CO open shove, a 9.9bb reraise and a limp reply sit outside the section on facing a 2bb open',()=>{
  const articleKey=id=>articleById.get(sourceOwners.get(id))?.chapter.key;
  const [open,shove,defend,blind,raise,squeeze,limp]=routeByKey.get('icm').topics;
  assert.deepEqual(course,[open,shove,defend,blind,raise,squeeze,limp].map(topicURL));
  assert.equal(articleKey('approach-open-ace'),open.key);
  assert.equal(articleKey('approach-blind-return-tens'),limp.key);
  for(const id of ['approach-last-tenth-aq','cutoff-return-ten','approach-blind-return-tens']){
    assert.ok(original.has(id));
    assert.notEqual(articleKey(id),defend.key,id);
    assert.ok(course.includes('#advanced/'+aliases[id]),id);
  }
  assert.match(open.name,/開池/);
  assert.match(shove.name,/短碼/);
  assert.match(defend.name,/面對開池/);
});
