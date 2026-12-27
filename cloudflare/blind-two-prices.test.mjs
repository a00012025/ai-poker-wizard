import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

const mini=['br-c6-SB-R2','br-c8-SB-R2','bc9-R2'];
function rows(name,anchor,focus){
  const entry=articleById.get('blind-two-'+name),l=entry?.lesson;
  assert.ok(l,name);
  const intro=lessonStudy(l).controls;
  assert.equal(intro.nodeIds[0],anchor);
  assert.equal(intro.focus,focus);
  const doc=articleText(entry);
  for(const id of mini){
    assert.ok(l.nodeIds.includes(id)&&l.nodeIds.includes(id+'-RAI'));
    const bb=nodes[id],sb=nodes[id+'-RAI'];
    assert.equal(bb.actor,'BB');
    assert.equal(bb.pot,4);
    assert.equal(sb.actor,'SB');
    assert.equal(sb.parent,id);
    assert.equal(sb.pot,bb.depth+3);
  }
  return l.sections.map(({chart:c})=>{
    assert.ok(doc.includes(c.label)&&doc.includes(c.insight));
    return c.rows.map(([,v])=>v);
  });
}
test('22 cannot win uncontested over 6bb SB’s minraise, even though it has higher equity when called',()=>{
  const r=rows('deuces',mini[0],'22');
  assert.deepEqual(r[0],[.22,.08,.16]);
  assert.deepEqual(r[1],[-.045,-.165,.397,.514,.573,.66]);
  assert.deepEqual(r[2],[100,55.14,44.95]);
  assert.deepEqual(r[3],[2.9,1.07,2.18]);
  assert.deepEqual(r[4],[36.4,34.15,26.07]);
  assert.deepEqual(r[5],[38.46,41.18,42.11]);
  assert.deepEqual(r[6],[0,41.58,55.05]);
  assert.deepEqual(r[7],[6.28,22.99,43.24]);
  assert.deepEqual(r[8],[-.268,-.165,.966,.514,.832,.66]);
});
test('J8s and J4o can both minraise but only J8s continues against a shove',()=>{
  const r=rows('jacks',mini[2]+'-RAI','J8s');
  assert.deepEqual(r[0],[93.5,6.5,96.5,3.5]);
  assert.deepEqual(r[1],[35.29,36.84]);
  assert.deepEqual(r[2],[1.003,-.243,.881,-.521]);
  assert.deepEqual(r[3],[45.82,24.99,30.41,34.62,49.48,30.67]);
  assert.deepEqual(r[4],[100,100,18]);
  assert.deepEqual(r[5],[42.4,35.39,43.42,36.37]);
  assert.deepEqual(r[6],[100,0,100,0]);
  assert.deepEqual(r[7],[.42,.3,.26,.54,.42,.18,.06]);
  assert.deepEqual(r[8],[100,0,0,4.5]);
});
test('conditioning on six folds changes runouts for 75s and the small blind’s range for 22',()=>{
  const r=rows('seven',mini[0]+'-RAI','75s');
  assert.deepEqual(r[0],[37.5,62.5,2.5,97.5,12.5,87.5]);
  assert.deepEqual(r[1],[.241,.242,.022,.024,3.515,3.515]);
  assert.deepEqual(r[2],[.599,.29,5.51]);
  assert.deepEqual(r[3],[38.49,35.16,76.07]);
  assert.deepEqual(r[4],[38.49,36.86,35.43]);
  assert.deepEqual(r[5],[-.03,-3.023,-.115,-2.021,-1.086,-1.741]);
  assert.deepEqual(r[6],[.606,.599,.293,.29,5.522,5.51]);
  assert.deepEqual(r[7],[40,47.59]);
  assert.deepEqual(r[8],[-.286,-.591,-.165]);
});
test('fixing both hands distinguishes a hit on the board from winning the pot',async()=>{
  const {default:b}=await import('./study/content/preflop/blind-two-folds.json',{with:{type:'json'}});
  assert.equal(nodes[b.jam].hands.AKo.freq.at(-1),1);
  for(const h of ['75s','QQ']){
    const f=b.duel[h],v=b.overcards?.[h];
    assert.ok(v,h);
    const end=f.steps.at(-1);
    assert.ok(Math.abs(1-end.equity-v.equity)<3*(end.margin+v.margin));
    assert.ok(v.hits.rate>v.hits.base+v.hits.margin);
    assert.ok(end.equity<f.base);
  }
  const r=rows('seven',b.decision,'75s');
  assert.deepEqual(r[9],[50.32,47.8,19.95,20.67]);
  assert.deepEqual(r[10],['75s','QQ'].map(h=>Math.round(b.overcards[h].hits.rate*10000)/100));
  assert.deepEqual(r[11],[40.31,35.46,56.76,51.43]);
});
