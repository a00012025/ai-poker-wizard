import {articleById as articles,sourceOwners} from './study/course/library.js';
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
  const initial=html.match(/<figure class="stage-range[^"]*"[^>]*>([\s\S]*?)<\/figure>/)?.[1];
  assert.equal((initial.match(/data-slot="/g)||[]).length,169);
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
  const entry=articles.get(ids.at(-1));
  const pages=[readingPage(entry.lesson,entry),studyText('/study/lesson/'+entry.lesson.id)];
  for(const id of ['approach-blind-queens','approach-blind-return-tens']){
    assert.equal(articleById.get(id).kind,'advanced');
    for(const page of pages)assert.ok(page.includes('/study/lesson/'+sourceOwners.get(id)),id);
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
    const appendix=text.slice(text.indexOf('## 解庫證據')).split('### ')[1];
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

const replies=[
  ['ace','UTG','BB','AKo',2,['ap-7979-UTG-BB-R2','i25-BB-UTG','t10237-BB-UTG','t11594-BB-UTG','i15-BB-UTG']],
  ['connectors','UTG+1','LJ','A4s',1,[7979,9648,10237,11594,11564].map(t=>'od-'+t+'-UTG+1-LJ')],
  ['button','BTN','BB','96o',3,['ap-7979-BTN-BB-R2','i25-BB-BTN','t10237-BB-BTN','t11594-BB-BTN','i15-BB-BTN']],
  ['small','SB','BB','A7o',0,['t10237-BB-SB','t11594-BB-SB']],
];
for(const [key,opener,seat,hand,index,ids] of replies)test(key+' compares only direct replies at the same price, including rare jams',()=>{
  const lesson=articleById.get('approach-open-'+key).lesson;
  const {reply}=readerData(lesson).stageRange;
  assert.ok(reply,'opponent range missing');
  const sb=opener==='SB';
  assert.deepEqual([reply.opener,reply.seat,reply.hand,reply.index,reply.price],[opener,seat,hand,index,sb?4.5:2]);
  assert.deepEqual(reply.labels,sb?['18%','16%']:['Chip EV','25%','18%','16%','15.2%']);
  assert.equal(reply.books.length,ids.length);
  for(const [i,id] of ids.entries()){
    const n=nodes[id],book=reply.books[i];
    assert.ok(lesson.nodeIds.includes(id),id);
    assert.equal(n.actor,seat);
    const line=n.positions.slice(0,n.positions.indexOf(seat)).map(p=>p===opener?'R'+reply.price:'F');
    assert.equal(n.line[0],line.join('-'),id);
    assert.deepEqual(book.actions,n.actions);
    const decoded=openingHands(book,classes);
    for(const h of classes){
      const {freq,reach}=n.hands[h];
      const amount=freq.reduce((x,y)=>x+y);
      const combos=h.length===2?6:h.endsWith('s')?4:12;
      assert.ok(Math.abs(amount-reach/combos)<.00005,id+' '+h);
      const conditional=Math.abs(amount-1)>.00005?freq.map(x=>x/amount):freq;
      assert.deepEqual(decoded[h].freq,conditional,id+' '+h);
    }
  }
  const html=readingPage(lesson),md=studyText('/study/lesson/'+lesson.id);
  const opponent=html.match(/<figure class="reply-range[^"]*"[^>]*>([\s\S]*?)<\/figure>/)?.[1];
  assert.ok(opponent,'response must be visible before JS');
  assert.ok(opponent.includes(opener)&&opponent.includes(seat));
  assert.equal((opponent.match(/data-slot="/g)||[]).length,169);
  assert.ok(opponent.includes('data-slot="'+hand+'" tabindex="0" aria-pressed="true"'));
  assert.doesNotMatch(opponent,/limp|開到 0bb|open jam|R[0-9]+-F/);
  const appendix=md.split('## 解庫證據')[1];
  const opponentTable=appendix.split('### ').find(section=>section.split('\n')[0].includes('回應範圍'));
  assert.ok(opponentTable,'response matrix missing from copy');
  const cells=opponentTable.split('\n').filter(row=>/^\| [AKQJT2-9] \| /.test(row))
    .flatMap(row=>row.split(' | ').slice(1).map(x=>x.replace(/ \|$/,'')));
  assert.equal(cells.length,169);
  const freq=openingHands(reply.books[index],classes)[hand].freq;
  assert.equal(cells[classes.indexOf(hand)],freq.map(x=>(+(100*x).toFixed(2))+'%').join(' / '));
});
