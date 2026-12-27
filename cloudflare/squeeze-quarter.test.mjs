import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {extraPreset} from './study/extra.js';
import nodes from './study/data.js';

const name='squeeze-quarter-';
const [co,sb,bb]=['F-R2.1-F-C','F-R2.1-F-F-C-F','R2.1-F-F-C-F-F-F'].map(line=>'x-MTTMRonlyGeneral-25.0-'+line);

function rows(slug,id,hand){
  const e=articleById.get(name+slug),l=e?.lesson;
  assert.ok(l,slug);
  assert.equal(lessonStudy(l).controls.nodeIds[0],id);
  assert.equal(l.focus,hand);
  const copy=articleText(e);
  for(const j of l.nodeIds){
    assert.equal(nodes[j].mode,'ChipEV');
    assert.deepEqual(nodes[j].stacks,Array(8).fill(25));
  }
  return l.sections.map(({chart:c})=>{
    assert.ok(copy.includes(c.label)&&copy.includes(c.insight));
    return c.rows.map(([,value])=>value);
  });
}

test('identical pot sizes differ by blind posted and by how many players can still raise',()=>{
  const r=rows('price',co,'AJo');
  const lesson=articleById.get(name+'price').lesson;
  assert.deepEqual(extraPreset(lesson.squeezeStudy.split('/')),{kind:'sq',id:co,hand:'AJo'});
  assert.deepEqual([co,sb,bb].map(k=>nodes[k].pot),[6.7,6.7,6.7]);
  assert.deepEqual(r[0],[23.86,19.28,14.1]);
  assert.deepEqual(r[1],[4.56,9.23,57.22]);
  assert.deepEqual(r[2],[8,54.5,75.4]);
  assert.deepEqual(r[3],[-.002,.333,.697]);
  assert.deepEqual(r[4],[0,-.002,-.002,-.468]);
  assert.deepEqual(r[5],[.333,.332,.33]);
  assert.deepEqual(r[6],[.697,.696,.158]);
  assert.deepEqual(r[7],[1.607,2.019,2.01]);
});
test('the flatter can have AQ more often than the opener even though he sometimes raises it',()=>{
  const r=rows('caller',bb,'AJo');
  assert.deepEqual(r[0],[100,55.8,100,100]);
  assert.deepEqual(r[1],[5.66,8.87,.33,14.2]);
  assert.deepEqual(r[2],[4.9,6.28,4.92,4.14,5.66,8.87]);
  assert.deepEqual(r[3],[4.88,0,4.9,0,5.64,0]);
  assert.deepEqual(r[4],[15.59,13.65,19.4]);
  assert.deepEqual(r[5],[10.98,8.24,8.93,6.67,14.2,10.72]);
  assert.deepEqual(r[6],[4.89,4.91,5.65]);
  assert.deepEqual(r[7],[15.46,13.22,15.04]);
});

test('isolate one changed seat at a time before crediting suitedness with extra aggression',()=>{
  const r=rows('ace-jack','sq-d25-UTG+1-HJ-SB','AJs');
  assert.deepEqual(r[0],[.69,.689,.651]);
  assert.deepEqual(r[1],[.877,.956,.953]);
  assert.deepEqual(r[2],[7.5,7.53,10.66]);
  assert.deepEqual(r[3],[19.37,15.57,13.65]);
  assert.deepEqual(r[4],[.69,.877,1.037]);
  assert.deepEqual(r[5],[.651,.953,1.261]);
  assert.deepEqual(r[6],[19.4,15.59,13.65]);
  assert.deepEqual(r[7],[.07,.69,.184,.877,.333,1.037]);
  assert.deepEqual(r[8],[-.439,-.039,-.196,.076,-.003,.224]);
  assert.deepEqual(r[9],[-.127,.076,-.041,.006,.224,.147]);
});

test('both suited kings have identical BB shove EV, but KQs saves a better flat and faces fewer AQ combinations',()=>{
  const r=rows('king-jack',bb,'KJs');
  assert.deepEqual(r[0],[100,0,100,1.2,77.6,28.6,42,0]);
  assert.deepEqual(r[1],[1.012,1.012,.924,1.262]);
  assert.deepEqual(r[2],[.924,1.015,1.012]);
  assert.deepEqual(r[3],[12,9,12,16]);
  assert.deepEqual(r[4],[14.704,11.028]);
  assert.deepEqual(r[5],[26.71,24.95]);
  assert.deepEqual(r[6],[40.8,29.52,38.22,28.53]);
  assert.deepEqual(r[7],[34.03,32.78,31.81,33.75]);
  assert.deepEqual(r[8],[57.2,83,.4,17]);
  assert.deepEqual(r[9],[.035,-.012,.04,-.01,.16,-.002,.088,-.25]);
});
