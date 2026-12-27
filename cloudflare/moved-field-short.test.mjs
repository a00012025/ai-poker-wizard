import test from 'node:test';
import assert from 'node:assert/strict';
import {movedFieldTopics} from './study/content/preflop/moved-field-topics.js';
import {lessonStudy} from './study/lesson-study.js';
import {handClass} from './study/hand-classes.js';
import {searchText} from './study/notation.js';
import nodes from './study/data.js';

function chartValues(slug,lead,hero){
  const article=movedFieldTopics.flatMap(g=>g.list).find(l=>l.id==='moved-field-'+slug);
  assert.ok(article,slug);
  const {nodeIds,holding,examples}=lessonStudy(article).controls;
  assert.equal(nodeIds[0],lead);
  assert.equal(handClass(holding),hero);
  for(const [i,id] of nodeIds.entries()){
    assert.equal(nodes[id].mode,'ChipEV');
    assert.equal(nodes[id].stacks.reduce((a,b)=>a+b)/8,20);
    assert.ok(nodes[id].hands[examples[i]]?.reach>0,id);
  }
  return article.sections.map(s=>s.chart.rows.map(r=>r[1]));
}

test('the nominal R16 and the price of a 12bb call stay fixed but the range and the seats after BTN change',()=>{
  const r=chartValues('twelve-fours','ft-7972-HJ-BTN-R16','44');
  assert.deepEqual(r[0],[-.31916,.28881]);
  assert.deepEqual(r[1],[23.3,2.01,14.72,10.66]);
  assert.deepEqual(r[2],[0,3.11,5.92,16]);
  assert.deepEqual(r[3],[47.42,50.06]);
  assert.deepEqual(r[4],[.567,-.319,1.267,.289]);
  assert.deepEqual(r[5],[-.73557,.71199,-2.65315,.17984]);
  assert.deepEqual(r[6],[0,0,0,22.55,0,20.01,73.32,99.24]);
  assert.deepEqual(r[7],[-.05569,-.00232,-.00095,.00414,.00003,.00144,.10711,.17231]);
});

test('CO can flat with four blinds when directly shoving 98s loses chips, while 44 can raise',()=>{
  const r=chartValues('half-stack','ft-7965-LJ-CO-R2','98s');
  assert.deepEqual(r[0],[99.99,100,100,99.95]);
  assert.deepEqual(r[1],[.02156,-.18442,.05462,-.16135,.09051,-.11137,.00575,-.19761]);
  assert.deepEqual(r[2],[39.64,40.69,21.99,37.19]);
  assert.deepEqual(r[3],[100,0,100,0,0,100]);
  assert.deepEqual(r[4],[.09051,-.11137,.48683,.40898,.44166,.45219]);
  assert.deepEqual(r[5],[36.55,37.39,38.4,38.6,36.75,36.96,37.59,36.61]);
  assert.deepEqual(r[6],[-.12935,-.14128,-.15361,-.21078]);
});

test('the two aces shown against 99 are the suited nine and offsuit queen used in the equity comparison',()=>{
  const l=movedFieldTopics.flatMap(g=>g.list).find(l=>l.id==='moved-field-nines-open');
  const text=searchText(l.sections[2].paragraphs.join(' '));
  const examples=text.match(/a[sdhc][9q][sdhc]/g);
  assert.deepEqual(examples.map(cards=>handClass(cards.replace(/[aq]/g,r=>r.toUpperCase()))),['A9s','AQo']);
});

test('the 50bb stack can jam 18 or 22 effective while a 22bb LJ can wager its full stack',()=>{
  const r=chartValues('nines-open','ft-7972-UTG+1-LJ-R2','99');
  assert.deepEqual(r[0],[0,95.53,2.99,97.55]);
  assert.deepEqual(r[1],[1.03161,.92676,1.3463,1.35203,.92778,.92536,1.34509,1.35444]);
  assert.deepEqual(r[2],[54.6,55.78,54.36,55.08]);
  assert.deepEqual(r[3],[79.86,0,0,78.66,2.99,0]);
  assert.deepEqual(r[4],[24,18,22,24,18,22]);
  assert.deepEqual(r[5],[0,100,47.33,0,100,98.25]);
  assert.deepEqual(r[6],[1.60747,1.60739,1.65326,1.7266]);
});

test('AJo jams from the 8bb seat facing UTG while KQo often folds despite removing QQ and KK',()=>{
  const r=chartValues('eight-jack','ft-7992-UTG-UTG+1-R2','AJo');
  assert.deepEqual(r[0],[.72131,-.06136,.94161,-.01275]);
  assert.deepEqual(r[1],[51.45,44.63,51.21,44.42,51.24,44.16]);
  assert.deepEqual(r[2],[27,24,26.98,29.98]);
  assert.deepEqual(r[3],[26.12,25.41,68.82,38.22]);
  assert.deepEqual(r[4],[0,26.12,95.13,0,0]);
  assert.deepEqual(r[5],[95.76,0,100,34.77,0]);
  assert.deepEqual(r[6],[100,0,0,1.02,89.19]);
  assert.deepEqual(r[7],[-.44659,.00011,.27311,-.2257,-.06559]);
});

test('A5s and A9s block AK equally but at 17bb only the lower kicker jams against UTG+1',()=>{
  const r=chartValues('low-ace','ft-8003-UTG+1-CO-R2','A5s');
  assert.deepEqual(r[0],[85.43,0,69.05,0]);
  assert.deepEqual(r[1],[13.12,13.12,27,27]);
  assert.deepEqual(r[2],[42.82,46.96,43.89,47.5]);
  assert.deepEqual(r[3],[31.76,30.03,39.93,66.6,34.11,33.47]);
  assert.deepEqual(r[4],[.03491,.037,.03412,-.03191,.04396,.04466,.15362,-.04417]);
  assert.deepEqual(r[5],[3.97,25.96,0,0,8.38,66.07,3.67,13.01]);
  assert.deepEqual(r[6],[2.51,0,.1,0]);
});

test('A9s can call the HJ jam from BTN but folds to LJ even with heads-up equity above pot odds',()=>{
  const r=chartValues('nine-next','ft-8012-LJ-BTN-RAI','A9s');
  assert.deepEqual(r[0],[-.18115,-.18213,.86253,.86131]);
  assert.deepEqual(r[1],[16.45,3.55,12.96,11.56]);
  assert.deepEqual(r[2],[42.26,12.52,0,129.06,30.14,11.37]);
  assert.deepEqual(r[3],[31.1,60.21,49.02]);
  assert.deepEqual(r[4],[47.23,50.79]);
  assert.deepEqual(r[5],[-.2829,-.39347,-.18115,.59328,.86253]);
  assert.deepEqual(r[6],[27.52,0,97.51,0,100,0,42.7,0,.05,98.29]);
  assert.deepEqual(r[7],[0,0,26.36,73.6]);
});

test('KQo and 55 favor different CO all-ins after capping the two smaller calls',()=>{
  const r=chartValues('king-stack','ft-8012-CO-BTN-RAI','KQo');
  assert.deepEqual(r[0],[.00051,-.04856,.10041,.74493]);
  assert.deepEqual(r[1],[47.31,46.58,45.9,45.28]);
  assert.deepEqual(r[2],[47.64,50.34,47.43,50.12,46.68,49.39,49.47,52.03]);
  assert.deepEqual(r[3],[1.29162,1.04153,1.01261,1.56547]);
  assert.deepEqual(r[4],[4.51,.19,17.86,11.14,15.21,8.52,9.87,19.99]);
  assert.deepEqual(r[5],[58.29,54.71,56.03,51.88]);
  assert.deepEqual(r[6],[3.11863,1.39921,1.71776,.54666]);
  assert.deepEqual(r[7],[65.9,.01,61,50.31,100,100,100,99.98]);
});

test('changing LJ to HJ shifts CO tens but the larger pair prefers the small 3bet on both opens',()=>{
  const r=chartValues('jacks-more','ft-7992-LJ-CO-R2','JJ');
  assert.deepEqual(r[0],[10.99,56.31,32.7,2.03,97.97,0]);
  assert.deepEqual(r[1],[2.44503,2.44779,2.44876,3.84563,3.85848,3.65786]);
  assert.deepEqual(r[2],[57.01,69.46,56.52,56.51,61.29,82.18]);
  assert.deepEqual(r[3],[48,21.61,24,43.21]);
  assert.deepEqual(r[4],[60.52,65.17,62,66.38,60.99,65.47]);
  assert.deepEqual(r[5],[32.7,0,69.81,0,100,100,100,100]);
  assert.deepEqual(r[6],[100,100,100,99.66,100,77,61.11,0,32.7,0,100,100]);
  assert.deepEqual(r[7],[.00097,-.20062,-2.15454]);
});

test('two almost unused 8bb min-opens must retain their nonzero weight when estimating AA and conditional decisions',()=>{
  const r=chartValues('rare-eight','ft-7992-UTG+1-LJ-R2','88');
  assert.deepEqual(r[0],[.0036,24.0804,.0011,31.295]);
  assert.deepEqual(r[1],[.25,99.75,.09,99.91]);
  assert.deepEqual(r[2],[.0472,.015,.0148,.0054]);
  assert.deepEqual(r[3],[33.19,20.05,39.71,24.32]);
  assert.deepEqual(r[4],[48.2,62.48,45.42,62.51]);
  assert.deepEqual(r[5],[42.99,17.31,0,0,0,0]);
  assert.deepEqual(r[6],[-.05198,-.0412,-.1291,-.01517,.0092,.00425]);
  assert.deepEqual(r[7],[.21411,.15727,.35272,.39826,.41025,.39122,.38131,.40554]);
  assert.deepEqual(r[8],[48.2,55.79,45.42,57.91]);
});
