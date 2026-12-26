import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {suitDecision} from './study/suit-decisions.js';
import {replay} from './study/notation.js';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';
import {riverData} from './study/river-study.js';

function read(slug,first,combo){
  const article=articleById.get('blind-connected-'+slug)?.lesson;
  assert.ok(article,slug);
  const {controls}=lessonStudy(article);
  assert.equal(controls.holding,combo);
  assert.equal(controls.spectrum[5],combo);
  assert.equal(controls.nodeIds[0],first);
  assert.ok(suitDecision(first,combo)?.reach>0);
  for(const id of controls.nodeIds){
    const node=nodes[id];
    assert.equal(node.depth,30);
    assert.equal(node.mode,'ChipEV');
    assert.equal(replay(node).next,node.actor);
    if(id.includes('-vs-')){
      assert.ok(controls.nodeIds.includes(node.parent),node.parent);
      if(node.actor==='SB')assert.ok(controls.nodeIds.includes(nodes[node.parent].parent));
    }
  }
  return article.sections.map(s=>s.chart.rows.map(r=>r[1]));
}

test('defending and equity stay neutral next to explicit calls and raises, checks share the call color',()=>{
  function paint(slug,index){
    const chart=articleById.get('blind-connected-'+slug).lesson.sections[index].chart;
    return chart.rows.map((_,i)=>chartColor(chart,i));
  }
  assert.deepEqual(paint('king-seven',0),[null,null,actionColors.call,actionColors.call]);
  assert.deepEqual(paint('fifty-four',1),Array(4).fill(actionColors.call));
  assert.deepEqual(paint('double-high',0),[null,null,actionColors.raise,actionColors.raise]);
});

test('initial river choices reveal the difference between the hands without asking the reader to guess',()=>{
  const cases=[
    ['king-seven','9h',[-1,-1,1]],
    ['overpairs','2h',[1,-1]],
    ['double-gutshot','Jh',[1,0]],
    ['fifty-four','2c',[-1,1]],
    ['ace-six','2d',[-1,1]],
    ['double-high','2s',[1,0]],
    ['ace-heart','2h',[-1,-1,1]],
  ];
  for(const [slug,card,expected] of cases){
    const section=articleById.get('blind-connected-'+slug).lesson.sections.find(s=>s.riverStudy);
    assert.ok(section,slug);
    const {initial,games}=riverData(section.riverStudy);
    assert.equal(initial,card,slug);
    assert.deepEqual(games.flat().map(deal=>deal.find(r=>r[0]===initial)[1]),expected,slug);
  }
});

test('T87 turns a call into a fold at the same price. Only compatible SB betting combinations count',()=>{
  const rows=read('king-seven','iso-Th8d7c-vs-R6','Ks7h');
  assert.deepEqual(rows[0],[59.42,57.32,100,0]);
  assert.deepEqual(rows[1],[8.51,3.18,35.09,22.58,0,24.37]);
  assert.deepEqual(rows[2],[22.87,20.69,82.45,72.26]);
  assert.deepEqual(rows[3],[3.061,.402,1.896,-.108]);
  assert.deepEqual(rows[4],[-.089,.946,.907]);
});

test('T87 allows both blind raise orders, but pocket jacks and queens trade the shove',()=>{
  const rows=read('overpairs','c30-SB-Th8d7c-vs-R6','JsJd');
  assert.deepEqual(rows[0],[0,100,100,0]);
  assert.deepEqual(rows[1],[36.31,26.82,15.56,4.49,70.2,54.75]);
  assert.deepEqual(rows[2],[74.58,66.42,64.37,62.14]);
  assert.deepEqual(rows[3],[1.82,9.48,9.97,1.71]);
  assert.deepEqual(rows[4],[-.095,.327,.081,-.135]);
});

test('Q6 and 64 in the unraised pot count the extra 5, and a J on the board can win instead of chopping',()=>{
  const rows=read('double-gutshot','limp-Th8d7c-X-vs-R2','6h4h');
  assert.deepEqual(rows[0],[37.59,34.71,41.91,36.94]);
  assert.deepEqual(rows[1],[.263,1.072,-.208,.517]);
  assert.deepEqual(rows[2],[6.82,3.41,15.91,90.91]);
  assert.deepEqual(rows[3],[.517,.247,-.283,.123]);
  assert.deepEqual(rows[4],[34,64.1,0,10.4]);
});

test('a single suit can account for most folds when the other suits bet first',()=>{
  const rows=read('fifty-four','c30-SB-Th8d7c-X-vs-R2','5s4s');
  assert.deepEqual(rows[0],[99.9,0,.1,0]);
  assert.deepEqual(rows[1],[99.2,23.9,28.7,19.8]);
  assert.deepEqual(rows[2],[57.81,13.93,16.72,11.54]);
  assert.deepEqual(rows[3],[6.18,1.19,17.16,9.68]);
  assert.deepEqual(rows[4],[-.207,.104,-.002,.243]);
});

test('A6 can fold less often without delivering more calling combinations to the turn',()=>{
  const rows=read('ace-six','c30-SB-Jh9d7c-X-vs-R2','As6d');
  assert.deepEqual(rows[0],[61.18,36.05,18.04,71.17]);
  assert.deepEqual(rows[1],[7.152,6.774,2.442,1.032,1.015,.722]);
  assert.deepEqual(rows[2],[13.95,8.46,5.9,10.79]);
  assert.deepEqual(rows[3],[2.629,-.001,2.493,.019]);
  assert.deepEqual(rows[4],[-.0033,.00424,.01126,.05744]);
});

test('QT and KT both complete on an 8 but only one can expect much more than a chop with T8',()=>{
  const rows=read('double-high','limp-Jh9d7c-X-vs-R1','QsTc');
  assert.deepEqual(rows[0],[57.37,60.75,46.9,4.7]);
  assert.deepEqual(rows[1],[45.06,79.88,30.38,27.99]);
  assert.deepEqual(rows[2],[96.59,54.55,96.59,96.59]);
  assert.deepEqual(rows[3],[16.6,11,46.9,4.7]);
  assert.deepEqual(rows[4],[-.0011,-.00015,.00145,-.00101]);
});

test('J53 separates the ace of hearts from a low heart, and retains hands with no flush blocker in the small pot',()=>{
  const rows=read('ace-heart','iso-Jd5h3h-vs-R6','Ah6d');
  assert.deepEqual(rows[0],[.163,.336,.71,-.626,-.008,.363]);
  assert.deepEqual(rows[1],[14.58,40.35,7.1,0]);
  assert.deepEqual(rows[2],[2.78,1.95,2.78]);
  assert.deepEqual(rows[3],[0,0,15.91]);
  assert.deepEqual(rows[4],[100,42.7,0]);
});
