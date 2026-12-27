import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {sceneAt} from './study/table.js';
import {articleText} from './study/documents.js';
import {readingPage,readerData} from './study/reader.js';
import deals from './study/deals.json' with {type:'json'};
import suits from './study/suit-decisions.json' with {type:'json'};

const pair=tail=>['lj','hj'].map(p=>'srp35-'+p+'-bb-'+tail+'-vs-RAI');
const ids=[...pair('7h5d4c-vs-R1p95-vs-R7p35'),...pair('9h7h3d-X-vs-R3p25-vs-R7p35')];
const round=(v,d=4)=>+v.toFixed(d);
const panels=ids.map((id,i)=>{
  const seat=i<2?['LJ','HJ'][i]:'BB';
  const equity=new Map(JSON.parse(deals[id].players[seat].rows).map(([c,,q])=>[c,q]));
  assert.deepEqual(suits[id].actions,['F','C']);
  return JSON.parse(suits[id].rows).map(([c,,,f,k,evF,evC])=>{
    const q=equity.get(c),ev=(evC-evF)/1e5,estimate=71.5*q-25.45;
    return {c,q,ev,estimate,call:k/1000,delta:ev-estimate,residual:ev-(71.7*q-25.55)};
  });
});
const get=(i,c)=>panels[i].find(r=>r.c===c);
const compare=cases=>cases.flatMap(([i,c])=>[round(get(i,c).estimate),round(get(i,c).ev)]);
const flips=panels.map(arr=>arr.filter(r=>r.ev*r.estimate<0));
const worst=flips.map(arr=>arr.reduce((a,r)=>Math.abs(a.ev)>Math.abs(r.ev)?a:r));
const figures=l=>l.sections.map(s=>s.chart.rows.map(([,v])=>v));

test('the two edge cases show the display calculation and the returned EV for the same hand and price',()=>{
  const queens=articleById.get('nines-small-last-queen').lesson;
  const kings=articleById.get('middle-deep-king-eight').lesson;
  assert.deepEqual(figures(queens)[5],compare([[2,'Qd9c'],[2,'Qc9c']]));
  assert.deepEqual(figures(kings)[8],compare([[0,'Kd8d'],[1,'Kh8h']]));
  for(const l of [queens,kings]){
    const copy=l.sections.flatMap(s=>s.paragraphs).join('');
    for(const word of ['25.45bb','71.5bb','25.55bb','71.7bb'])assert.ok(copy.includes(word),word);
    assert.doesNotMatch(copy,/35\.1bb/);
  }
});

test('the audit starts at the displayed shove on 754, then counts unweighted published combinations on both flops',()=>{
  const e=articleById.get('middle-deep-last-price');
  assert.ok(e);
  const l=e.lesson,{controls:c}=lessonStudy(l);
  assert.deepEqual([c.nodeIds[0],l.holding,c.spectrum[5]],[ids[0],'Kd8d','Kd8d']);
  const scene=sceneAt(readerData(l).rows[0]);
  assert.deepEqual([scene.board,scene.actor,scene.pot],['7h5d4c','LJ',46.05]);
  assert.deepEqual(scene.seats.filter(s=>!s.out).map(s=>s.behind),[25.45,0]);
  const doc=articleText(e),html=readingPage(l,e).replace(/<[^>]*>/g,'');
  for(const word of ['7❤️5🔷4☘️','K🔷8🔷','35bb','2.2bb','5.9bb','1.95bb','7.35bb','32.8bb','25.45bb'])
    assert.ok(l.intro.includes(word)&&doc.includes(word)&&html.includes(word),word);
  for(const word of ['1,025','71.5bb','71.7bb','25.55bb','35.5944%','35.6346%','19 筆'])
    assert.ok(doc.includes(word)&&html.includes(word),word);
  for(const id of ids)assert.ok(c.nodeIds.includes(id)&&doc.includes('/spot/'+id+'/'),id);
  for(const s of l.sections)assert.ok(s.paragraphs[s.chart.after]&&s.chart.insight&&doc.includes(s.chart.label));
  const rows=figures(l);
  assert.deepEqual(rows[0],compare([[0,'Kd8d'],[0,'Kh8h']]));
  assert.deepEqual(rows[1],panels.map(arr=>arr.length));
  assert.deepEqual(rows[1],[245,298,245,237]);
  assert.deepEqual(rows[2],[[0,'JhTh'],[0,'8s8c'],[2,'6s6d'],[2,'7s3s']].map(([i,h])=>round(get(i,h).delta)));
  assert.deepEqual(rows[3],panels.map(arr=>round(Math.max(...arr.map(r=>Math.abs(r.delta))))));
  assert.deepEqual(rows[4],compare([[2,'Qd9c'],[2,'Qc9c'],[2,'Jd9c']]));
  assert.ok(panels.flat().every(r=>Math.abs(r.residual)<.000017));
  assert.deepEqual(rows[5],flips.map(arr=>arr.length));
  assert.deepEqual(rows[5],[2,8,5,4]);
  assert.ok(flips.flat().every(r=>r.ev<0&&r.estimate>0));
  assert.deepEqual(worst.map(r=>r.c),['Kd8d','As8c','Th9d','Jd9c']);
  assert.deepEqual(rows[6],worst.map(r=>round(-r.ev)));
  assert.deepEqual(rows[7],[[0,'Kd8d'],[1,'As8c'],[2,'Jd9c'],[3,'Jd9c']].map(([i,c])=>get(i,c).call));
});
