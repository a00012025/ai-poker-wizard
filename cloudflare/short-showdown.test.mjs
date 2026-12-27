import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText} from './study/documents.js';
import {gap} from './study/frequency.js';
import nodes from './study/data.js';

const bb='x-MTTMRonlyGeneral-8.0-F-F-F-F-R2-F-C';
const cases=[
  ['over','BB',bb,'JTs',['JTs','QTs','Q8s','K9s','A3o'],25,7],
  ['last','SB','tiny-flat-CO-C','QTs',['K9s','K6s','QTs','Q8s','JTs'],25,6],
  ['quarter','SB','tiny-flat-UTG-C','QJs',['A8s','QJs','KJs','JTs','44'],28,7],
];

for(const [slug,hero,id,hand,hands,pot,price] of cases){
  test(hero+' '+hand+' keeps the actual price and the GTOW result separate from the two redraws',async()=>{
    const entry=articleById.get('short-showdown-'+slug);
    assert.ok(entry,slug);
    const lesson=entry.lesson,{nodeIds,examples}=lessonStudy(lesson).controls;
    assert.equal(nodeIds[0],id);
    assert.equal(examples[0],hand);
    assert.equal(nodes[id].actor,hero);
    const data=(await import('./study/content/preflop/short-showdown-equity.json',{with:{type:'json'}})).default;
    const line=data.lines[nodes[id].depth+'-'+hero];
    assert.equal(line.decision,id);
    assert.deepEqual(new Set(nodeIds),new Set(line.ids));
    for(const [i,key] of nodeIds.entries())assert.ok(nodes[key].hands[examples[i]]?.reach>0,key);
    assert.equal(line.cost,price);
    assert.equal(line.mainPot,pot);
    const md=articleText(entry);
    const figures=lesson.sections.map(({chart})=>{
      assert.ok(md.includes(chart.label)&&md.includes(chart.insight));
      return chart.rows.map(([,v])=>v);
    });
    const model=mode=>hands.map(h=>+(pot*line.hands[h][mode].main-price).toFixed(3));
    const oracle=hands.map(h=>gap(id,h,hero==='BB'?'RAI':'C','F'));
    assert.deepEqual(figures[0],oracle);
    assert.deepEqual(figures[hero==='BB'?2:1],model('base'));
    assert.deepEqual(figures[hero==='BB'?3:2],model('folded'));
    for(const h of hands){
      const r=line.hands[h].folded;
      assert.ok(r.main>r.win&&r.main<=r.win+r.split/2+1e-7);
      assert.ok(Math.abs(r.ev-(pot*r.main-price))<1e-7);
    }
    assert.ok(md.includes(data.samples.toLocaleString('en-US'))||md.includes('400 萬'));
  });
}

function chart(slug,i){
  return articleById.get('short-showdown-'+slug).lesson.sections[i].chart.rows.map(([,v])=>v);
}

test('The BB can split with another A3o, but a split gives it far less than a full pot',()=>{
  assert.deepEqual(chart('over',1),[32,35.46,42.28,41.22,38.54]);
  assert.deepEqual(chart('over',4),[1.45,47.56,.46,25.39]);
  assert.deepEqual(chart('over',5),[.0106,.0115,.0103,.0111,.0065]);
});

test('The original 8bb and 9bb overcall gains cannot share a single cost or an error bar',()=>{
  assert.deepEqual(chart('last',3),[.0116,.0113,.0118,.0116,.0118]);
  assert.deepEqual(chart('quarter',3),[.0109,.0118,.0118,.0118,.0117]);
  assert.deepEqual(chart('quarter',4),[24.38,25.13,24.77,25.37,24.59,24.93]);
});
