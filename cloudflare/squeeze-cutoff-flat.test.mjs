import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

const btn='br-d50-UTG-CO-2-C',sb=btn+'-F';
function inspect(slug,id,h){
  const e=articleById.get('squeeze-cutoff-'+slug),l=e?.lesson;
  assert.ok(l,slug);
  assert.equal(lessonStudy(l).controls.nodeIds[0],id);
  assert.equal(l.focus,h);
  const doc=articleText(e);
  for(const i of l.nodeIds){
    assert.equal(nodes[i].mode,'ChipEV');
    assert.deepEqual(nodes[i].stacks,Array(8).fill(50));
  }
  return l.sections.map(({chart:c})=>{
    assert.ok(doc.includes(c.label)&&doc.includes(c.insight));
    return c.rows.map(([,x])=>x);
  });
}
test('the CO flat gets tougher for QJs as the LJ open weakens, and two-player premiums include removal once',()=>{
  const s=inspect('queen',btn,'QJs');
  assert.deepEqual(s[0],[0,0,100]);
  assert.deepEqual(s[1],[12.59,12.41,12.62]);
  assert.deepEqual(s[2],[1.602,1.26,0,5.76,.732,6.096]);
  assert.deepEqual(s[3],[47.04,46.71,46.34]);
  assert.deepEqual(s[4],[42.48,43.74,46.08]);
  assert.deepEqual(s[5],[19.09,16.08,13.43]);
  assert.deepEqual(s[6],[.054,.312,.634]);
  assert.deepEqual(s[7],[.341,.34,.37,.369,.551,.481]);
  assert.deepEqual(s[8],[-.287,-.058,.083]);
});
test('a jump in SB shove frequency can be a tie, while JTs loses more than QJs at the same table',()=>{
  const s=inspect('blind',sb,'QJs');
  assert.deepEqual(s[0],[0,5.01,0,78,100,100]);
  assert.deepEqual(s[1],[-.287,-.009,-.058,.004,.083,.139]);
  assert.deepEqual(s[2],[.37,.414]);
  assert.deepEqual(s[3],[.312,.418]);
  assert.deepEqual(s[4],[.37,.369,.312,.414,.396,.418]);
  assert.deepEqual(s[5],[16.08,17.47]);
  assert.deepEqual(s[6],[-.058,-.832,.004,-.645]);
  assert.deepEqual(s[7],[-.001,.204]);
});

test('拿 QJs 推，CO 原本平跟的 AQs 改成全跟，對 CO 跟注範圍的勝率反而下降',()=>{
  const l=articleById.get('squeeze-cutoff-queen').lesson;
  const table=l.sections[6].comparison;
  assert.ok(table);
  assert.deepEqual(table.rows.map(([h,v])=>[h,...v.map(n=>+(n*100).toFixed(1))]),[
    ['開池者',29.3,31.8],['CO',43.6,42.4]
  ]);
});

test('LJ 開、CO 跟，不能把小盲 KJs 推較多解讀成 CO 的 AQo 更常棄牌',()=>{
  const l=articleById.get('squeeze-cutoff-blind').lesson;
  const table=l.sections[7].comparison;
  assert.ok(table);
  assert.deepEqual(table.rows.map(([h,v])=>[h,...v.map(n=>+(n*100).toFixed(1))]),[
    ['LJ',2.4,22.6],['CO',29.3,100]
  ]);
});
