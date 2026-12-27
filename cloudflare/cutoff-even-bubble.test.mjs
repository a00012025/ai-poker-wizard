import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {approachState,inspectApproach} from './study/approach-model.js';

const eight='fu-11594-CO-BB-R8-R30';
const ten='fu-11564-CO-BB-R10-R30';
const half='fu-9648-CO-BB-R7.5-R15';

function rows(slug,holding,first,tool=first){
  const entry=articleById.get('cutoff-even-'+slug);
  assert.ok(entry,slug);
  const l=entry.lesson,controls=lessonStudy(l).controls;
  assert.equal(controls.nodeIds[0],first);
  assert.equal(controls.holding,holding);
  assert.ok(nodes[first].hands[l.focus].reach>0);
  for(const k of controls.nodeIds){
    assert.deepEqual(nodes[k].stacks,Array(8).fill(30));
    assert.equal(nodes[k].board,'');
  }
  if(tool){
    const d=inspectApproach(approachState(l.approachStudy.split('/')));
    assert.equal(d.current.id,tool);
    assert.equal(d.hand,l.focus);
    assert.equal(d.track,'equal');
  }
  const text=articleText(entry);
  return l.sections.map(({chart})=>{
    assert.ok(text.includes(chart.label)&&text.includes(chart.insight));
    return chart.rows.map(([k,x])=>x);
  });
}

test('QQ still calls the shove at 160, but only a third of QQ got here',()=>{
  const r=rows('eight','QsQd',eight);
  assert.deepEqual(r[0],[32.72,29.65]);
  assert.deepEqual(r[1],[12.67,13.89]);
  assert.deepEqual(r[2],[0,100,0,58.92,32.07,9.01]);
  assert.deepEqual(r[3],[6,1.92,1.79,.18,1.03,0]);
  assert.deepEqual(r[4],[100,100,100,100]);
  assert.deepEqual(r[5],[99.49,59.55,22,21.92]);
  assert.deepEqual(r[6],[24.89,37.36,18.32,10.72]);
  assert.deepEqual(r[7],[65.78,61.97]);
  assert.deepEqual(r[8],[3.04501,1.74061,2.03303,1.61504]);
  assert.deepEqual(r[9],[.09477,-.00099,-.00156,-.0018]);
});

test('a different blind bet near the bubble restores more AK and QQ without a cheaper tournament',()=>{
  const r=rows('ten','AsKd',ten,'i15-BB-CO');
  assert.deepEqual(r[0],[13.89,13.91]);
  assert.deepEqual(r[1],[35.77,32.52]);
  assert.deepEqual(r[2],[29.65,32.45]);
  assert.deepEqual(r[3],[25.83,32.07]);
  assert.deepEqual(r[4],[7.73,11.97,1.92,4.1,.18,0]);
  assert.deepEqual(r[5],[64.38,35.62,99.75,.25]);
  assert.deepEqual(r[6],[.08717,.08229,.00294,-.03478]);
  assert.deepEqual(r[7],[12.94,18.59]);
  assert.deepEqual(r[8],[14.79,32.41,57.42,54.98]);
  assert.deepEqual(r[9],[2.43919,2.13921,1.74061,3.00607]);
});

test('15bb and 30bb use different ranges, and a tiny ChipEV line is separated from normal play',()=>{
  const r=rows('half','AsQd',half);
  assert.deepEqual(r[0],[.09,10.92,12.72,9.29]);
  assert.deepEqual(r[1],[.41,49.42]);
  assert.deepEqual(r[2],[24.57,.42,14.67,0,.02,15.34]);
  assert.deepEqual(r[3],[.41,11.59,11.58,.42]);
  assert.deepEqual(r[4],[57.64,.01,42.36]);
  assert.deepEqual(r[5],[1.04333,1.15762,2.15212]);
  assert.deepEqual(r[6],[46.59,50.76]);
  assert.deepEqual(r[7],[12.88,.01]);
  assert.deepEqual(r[8],[.41,.29,49.42,49.4]);
  assert.deepEqual(r[9],[8.69522,8.70032,1.04333,1.15762,-.19902,-.00363]);
});
test('a cutoff bluff picks a different last 15bb from the occasional AJo, with a fixed-range chip baseline',()=>{
  const r=rows('last','AsTd',half+'-R30','fu-9648-CO-BB-R7.5');
  assert.deepEqual(r[0],[75.12,4.3,47.16]);
  assert.deepEqual(r[1],[9.01,.52,5.66]);
  assert.deepEqual(r[2],[0,100,0]);
  assert.deepEqual(r[3],[24.39,28.85,30.26,29.67]);
  assert.deepEqual(r[4],[2.74,3.61,3.25]);
  assert.deepEqual(r[5],[-.22773,.07525,-.27714]);
  assert.deepEqual(r[6],[26.19,25.9,26.36,26.12]);
  assert.deepEqual(r[7],[30.65,42.99,28.38,30.54]);
  assert.deepEqual(r[8],[2.85,5.69,6,3]);
  assert.deepEqual(r[9],[.31,.87,7.49,9]);
  assert.deepEqual(r[10],[15.57,33.82]);
});
test('rare five-bet shoves separate removal, equity called, chips at risk and prize EV',()=>{
  const r=rows('five','5s4s',half);
  assert.deepEqual(r[0],[7.81,4.4,.72,29.61]);
  assert.deepEqual(r[1],[.3124,.176,.0432,3.5532]);
  assert.deepEqual(r[2],[100,0,100,0,100,0,32.55,0]);
  assert.deepEqual(r[3],[36.59,33.42,35.95,44.92]);
  assert.deepEqual(r[4],[15.57,33.82]);
  assert.deepEqual(r[5],[31.52,34.8,33.71,31.64,31.64]);
  assert.deepEqual(r[6],[34.03,27.11,28.3,28.26,27.72]);
  assert.deepEqual(r[7],[41.26,27.41,22.63,29.81]);
  assert.deepEqual(r[8],[34.03,28.42,28.26,29.05]);
  assert.deepEqual(r[9],[24,-1.57,6.49]);
  assert.deepEqual(r[10],[.52735,.5397,.29034,.28594,-.00363,-.0832]);
  assert.deepEqual(r[11],[1.66828,-.33923]);
});
