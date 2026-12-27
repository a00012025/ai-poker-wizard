import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText} from './study/documents.js';
import folds from './study/content/preflop/short-open-folds.json' with {type:'json'};
import nodes from './study/data.js';

function rows(slug,depth,hand){
  const entry=articleById.get('short-open-'+slug),l=entry?.lesson;
  assert.ok(l,slug);
  const controls=lessonStudy(l).controls;
  assert.deepEqual(controls.openingStudy,{seat:'UTG+1',depth,hand});
  assert.equal(l.nodeIds[0],'c'+depth+'-UTG+1');
  const doc=articleText(entry);
  return l.sections.map(({chart:c})=>{
    assert.ok(doc.includes(c.label)&&doc.includes(c.insight));
    return c.rows.map(([,v])=>v);
  });
}

test('a shove wins uncontested only after six consecutive folds at the corresponding depth',()=>{
  const r=rows('twos',5,'22');
  assert.deepEqual(r[0],[-.035,.043,.07,-.109]);
  assert.deepEqual(r[1],[65.74,42.25]);
  assert.deepEqual(r[2],[4.88,6.93,13.56,16.98]);
  assert.deepEqual(r[3],[.122,.173,.339,.425]);
  assert.deepEqual(r[4],[-.157,-.13,-.269,-.534]);
  assert.deepEqual(r[5],[-.165,-.14,-.311,-.643]);
  assert.deepEqual(r[6],[52.6,23.79,52.86,25.84,18.21,30.72]);
  assert.deepEqual(r[7],[.07,.115,.137,.115,.035]);
  assert.deepEqual(r[8],[28.57,39.02]);
  for(const group of Object.values(folds.hands)){
    for(const [d,p] of Object.entries(group)){
      const n=nodes['c'+d+'-UTG+1'];
      assert.equal(n.pot,2.5);
      assert.ok(p.win>=0&&p.win<=1&&p.margin>0&&p.margin<.0006);
      assert.equal(n.actor,'UTG+1');
    }
  }
});


test('the returning shove with 98s beats T8s despite the latter blocking more of BB’s calls',()=>{
  const r=rows('nine',7,'98s');
  assert.deepEqual(r[0],[100,0,74.5,100,100,100]);
  assert.deepEqual(r[1],[.006,-.013,.001,.022,.018,.002]);
  assert.deepEqual(r[2],[.214,.24,.116,.133]);
  assert.deepEqual(r[3],[30.24,30.69]);
  assert.deepEqual(r[4],[.756,.767,-.734,-.767]);
  assert.deepEqual(r[5],[44.86,45.93,40.08,39.5]);
  assert.deepEqual(r[6],[100,0,100,0,100,100]);
  assert.deepEqual(r[7],[40.57,32.45,39.61,31.12]);
  assert.deepEqual(r[8],[32,24]);
  assert.deepEqual(r[9],[40.08,39.5,40.14,40.11]);
});

test('A6o is ahead of A5o versus the big blind but behind against five other seats',()=>{
  const r=rows('six',7,'A6o');
  assert.deepEqual(r[0],[.04,-.026,.113]);
  assert.deepEqual(r[1],[35.1,35.11,35.25]);
  assert.deepEqual(r[2],[-1.291,-1.392,-1.187]);
  assert.deepEqual(r[3],[42.9,43.18,45.25]);
  assert.deepEqual(r[4],[33.86,33.17,34.3,33.54,34.33,33.57,35.05,34.59,38.46,38.01]);
  assert.deepEqual(r[5],[29.89,28.64,28.91,27.22,27.41,26.16]);
  assert.deepEqual(r[6],[100,100,100,100,100]);
  assert.deepEqual(r[7],[42.9,43.18,41.38,40.94]);
  assert.deepEqual(r[8],[-.045,-.117,0,.143,-.131,-.215,-.098,.028]);
  assert.deepEqual(r[9],[.101,.295,-.131,.028]);
});
