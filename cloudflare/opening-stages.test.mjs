import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById,seriesByKey} from './study/catalog.js';
import {readingPage,readerData} from './study/reader.js';
import {studyText} from './study/documents.js';
import {openingHands} from './study/opening-codec.js';
import {classes} from './study/hand-classes.js';
import nodes from './study/data.js';

const chapters=[
  ['ace',['UTG']],
  ['connectors',['UTG','UTG+1','LJ','HJ']],
  ['button',['HJ','CO','BTN']],
  ['small',['SB']],
];
const ids=chapters.map(([key])=>'approach-open-'+key);
const stages=['f7979','i25','t10237','t11594','i15'];

test('the equal-stack series connects the UTG baseline to every first-in position, including SB',()=>{
  const series=seriesByKey.get(ids[0]);
  assert.deepEqual(series.list.map(l=>l.id),ids);
  for(const [i,id] of ids.entries()){
    const entry=articleById.get(id);
    assert.equal(entry.next?.id,ids[i+1]);
    const html=readingPage(entry.lesson,entry);
    const text=studyText('/study/lesson/'+id);
    if(entry.next)for(const body of [html,text])assert.ok(body.includes('/study/lesson/'+entry.next.id));
    assert.ok(html.includes('<table'),id);
    assert.doesNotMatch(html,/data-material=|class="example-table"|<select|<details/,id);
    assert.doesNotMatch(text,/比較相鄰牌型|頻率和 EV 怎麼看|非全下加注|第一個說話|可開可不開/,id);
  }
});

for(const [i,[key,seats]] of chapters.entries())test(key+' shows an inline 13×13 range with the exact five opening strategies, even before scripts run',()=>{
  const entry=articleById.get(ids[i]);
  assert.ok(entry,ids[i]);
  const html=readingPage(entry.lesson,entry);
  assert.equal((html.match(/data-slot="/g)||[]).length,169);
  assert.ok(html.indexOf('data-slot="AA"')<html.indexOf('class="passage"'));
  const {stageRange,rows}=readerData(entry.lesson);
  assert.equal(rows,undefined);
  assert.deepEqual(Object.keys(stageRange.books),seats);
  for(const s of seats){
    assert.equal(stageRange.books[s].length,stages.length);
    for(const [j,book] of stageRange.books[s].entries()){
      const id=stages[j]+'-'+s,n=nodes[id];
      assert.ok(entry.lesson.nodeIds.includes(id),id);
      assert.deepEqual(book.actions,n.actions,id);
      const decoded=openingHands(book,classes);
      for(const h of classes)assert.deepEqual(decoded[h].freq,n.hands[h].freq,id+' '+h);
    }
  }
  assert.ok(html.includes('data-slot="'+stageRange.hand+'" tabindex="0" aria-pressed="true"'));
  const visible=stageRange.books[stageRange.seat][stageRange.index];
  assert.deepEqual(visible.actions,nodes[entry.lesson.nodeIds[0]].actions);
});

test('the last opening article continues into the BB response and SB follow-up with no extra exercise',()=>{
  const entry=articleById.get(ids.at(-1));
  const pages=[readingPage(entry.lesson,entry),studyText('/study/lesson/'+entry.lesson.id)];
  for(const id of ['approach-blind-queens','approach-blind-return-tens']){
    assert.equal(articleById.get(id).kind,'advanced');
    for(const page of pages)assert.ok(page.includes('/study/lesson/'+id),id);
  }
});

test('the linked research view calls a sole 2bb first-in raise a minraise without mislabelling 3bets, 2.1bb or 4.5bb opens',async()=>{
  const {metricName}=await import('./study/approach-model.js');
  for(const id of ['f7979-UTG','i25-LJ','t10237-CO','i15-BTN'])assert.equal(metricName('raise',nodes[id]),'最小加注',id);
  for(const id of ['c30-UTG','t10237-SB','i25-BB-UTG','i15-BB-limp'])assert.notEqual(metricName('raise',nodes[id]),'最小加注',id);
});

test('the Markdown appendix preserves the initial matrix, including mixed actions, without repeating unrelated EVs',()=>{
  for(const id of ids){
    const text=studyText('/study/lesson/'+id);
    const {lesson}=articleById.get(id);
    const n=nodes[lesson.nodeIds[0]];
    const appendix=text.slice(text.indexOf('## 解庫證據'));
    const rows=appendix.split('\n').filter(line=>/^\| [AKQJT2-9] \| /.test(line));
    assert.equal(rows.length,13,id);
    const cells=rows.flatMap(line=>line.split(' | ').slice(1).map(x=>x.replace(/ \|$/,'')));
    const fmt=x=>(+(100*x).toFixed(2))+'%';
    const actions=n.actor==='SB'?[2,1,3]:[1];
    const hand='A9o';
    assert.equal(cells[classes.indexOf(hand)],actions.map(i=>fmt(n.hands[hand].freq[i])).join(' / '),id);
    assert.equal(cells.length,169);
    assert.doesNotMatch(appendix,/GTOW EV/);
  }
});

test('a timeline cannot label a combined or larger opening size at another stage as a minraise',()=>{
  for(const [params,label] of [
    ['equal/UTG/250/A9o/raise/chip','最小加注'],
    ['far/BTN/250/33/raise/180','非全下加注'],
    ['far/SB/250/33/raise/160','非全下加注'],
  ]){
    const md=studyText('/study/approach/'+params);
    assert.ok(md.includes('比較'+label+'頻率'),params);
  }
});
