import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';
import nodes from './study/data.js';

function read(key){
  const entry=articleById.get('core-'+key);
  assert.ok(entry?.lesson,'Missing core-'+key);
  const {lesson}=entry;
  return {lesson,page:readingPage(lesson,entry),doc:articleText(entry),charts:lesson.sections.map(s=>s.chart).filter(Boolean)};
}

test('The 4bb blind calls a covering shove, paying only 3 of the final 9bb after six folds',()=>{
  const {lesson,page,doc,charts}=read('blind-last-three');
  const decision=nodes[lesson.nodeIds[0]];
  assert.equal(decision.actor,'BB');
  assert.equal(decision.pot,6);
  assert.equal(decision.depth,4);
  assert.match(page,/fc-hero[^>]*><b>BB<\/b>/);
  assert.match(page,/fc-jam[^>]*><b>SB<\/b>/);
  const {folds}=charts.find(c=>c.folds);
  const stages=folds['65o'];
  assert.deepEqual(stages.map(r=>r.count),[0,4,6]);
  assert.deepEqual(stages.map(r=>r.profit),[.329,.192,.069]);
  for(const r of stages){
    assert.equal(r.price,3/9);
    assert.ok(doc.includes(r.profit.toFixed(3)+'bb'));
  }
  assert.equal(folds.K5o.at(-1).profit,1.493);
  assert.ok(doc.includes('0.083'));
  assert.ok(page.includes('0.083'));
});

test('The bubble table preserves all eight stacks while switching prize units and the shove menu',()=>{
  const {lesson,charts}=read('blind-four');
  const decisions=lesson.nodeIds.map(k=>nodes[k]);
  for(const n of decisions)assert.deepEqual(n.stacks,[50,18,22,24,16,12,14,4]);
  assert.deepEqual(new Set(decisions.map(n=>n.unit)),new Set(['bb','GTOW EV']));
  const rows=charts.map(c=>c.rows.map(([,v])=>v));
  assert.deepEqual(rows[0],[81.9,100,86.12,42.86]);
  assert.ok(rows.some(a=>a.includes(-.141)&&a.includes(.2)));
  assert.ok(rows.some(a=>a.includes(-.141)&&a.includes(.077)));
});

test('Five average 40bb tables use effective blind stacks, even when a larger SB covers',()=>{
  const {lesson,charts}=read('blind-shove-depth');
  const opens=lesson.nodeIds.slice(0,5).map(k=>nodes[k]);
  for(const n of opens){
    assert.equal(n.actor,'SB');
    assert.equal(n.stacks.reduce((a,b)=>a+b),320);
  }
  assert.deepEqual(opens.map(n=>Math.min(...n.stacks.slice(-2))),[15,20,22,28,34]);
  assert.deepEqual(charts[0].rows.map(([,v])=>v),[24.43,10.95,8.41,3.74,.02]);
  const rows=charts.flatMap(c=>c.rows).map(([,v])=>v);
  assert.ok(rows.includes(80.66));
  assert.ok(rows.includes(62.35));
  assert.ok(rows.includes(1.83));
});
