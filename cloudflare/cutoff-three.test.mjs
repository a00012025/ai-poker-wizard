import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import estimates from './study/content/pko/cutoff-three-equity.json' with {type:'json'};

function read(slug,node,focus){
  const entry=articleById.get('cutoff-three-'+slug);
  assert.ok(entry,slug);
  const l=entry.lesson,study=lessonStudy(l),text=articleText(entry,study);
  assert.equal(l.nodeIds[0],node);
  assert.equal(study.controls.nodeIds[0],node);
  assert.equal(study.controls.examples[0],focus);
  for(const id of l.nodeIds)assert.deepEqual(nodes[id].stacks,[22,26,28,38,24,32,36,34]);
  return l.sections.map(({chart:c})=>{
    assert.ok(text.includes(c.label)&&text.includes(c.insight));
    return c.rows.map(([,value])=>value);
  });
}
test('about the same overcall share masks the reversal between jacks and offsuit ace-king',()=>{
  const r=read('identity','response-9370-last','JJ');
  assert.deepEqual(r[0],[7.79,7.74]);
  assert.deepEqual(r[1],[1.13,100,86.48,4.52]);
  assert.deepEqual(r[2],[61.67,72.48,66.9,58.95]);
  assert.deepEqual(r[3],[36.5,40.47,37.36,33.84]);
  assert.deepEqual(r[4],[40.33,36.77,37.36,33.84]);
  assert.deepEqual(r[5],[-.76848,1.29645,-.04572,-.23295]);
  assert.deepEqual(r[6],[7.51,8.01,5.81,6.8]);
});
test('the two pots differ from the effective amount a 24bb player can win',()=>{
  assert.equal(estimates.samples,4_000_000);
  for(const table of Object.values(estimates.tables)){
    const [sb,bb,back,last]=table.ids.slice(-4).map(k=>nodes[k]);
    assert.equal(bb.pot,sb.pot+33.5);
    assert.equal(table.CO.C.mainPot,last.pot+22-20);
    assert.equal(table.CO.F.mainPot,back.pot+22-10);
    assert.equal(table.BB.C.mainPot+table.BB.C.sidePot,last.pot+22);
    for(const seat of ['BB','CO'])for(const action of ['F','C'])
      for(const {folded} of Object.values(table[seat][action].hands)){
        assert.ok(folded.margin95.main<.0005);
        assert.ok(Math.abs(1-folded.win-folded.split-folded.loss)<.00001);
        if(seat==='BB'&&action==='C')assert.ok(folded.side>=folded.main);
        else assert.equal(folded.side,undefined);
      }
  }
});
test('with 99, beating the small blind much more often is mainly a side pot gain once CO calls',()=>{
  const r=read('side','cold-9370-CO-jam-BB','88');
  assert.deepEqual(r[0],[8.01,6.8]);
  assert.deepEqual(r[1],[56.95,52.87]);
  assert.deepEqual(r[2],[20.16,24.49]);
  assert.deepEqual(r[3],[57.83,51.44]);
  assert.deepEqual(r[4],[35.74,23.93,45.92]);
  assert.deepEqual(r[5],[-6.72,-4.83,-3.69]);
  assert.deepEqual(r[6],[7.43,4.54,14.26]);
  assert.deepEqual(r[7],[19.89,23.19,21.25]);
});

test('next to the bubble, covered queens have more than the chip price at both tables but only call in PKO',()=>{
  const r=read('queen','response-11943-last','QQ');
  assert.deepEqual(r[0],[100,100,0,100]);
  assert.deepEqual(r[1],[.1,.12,.77,.51]);
  assert.deepEqual(r[2],[69.61,69.77,43.11,44.58]);
  assert.deepEqual(r[3],[8.72,11.86,9.47,10.54]);
  assert.deepEqual(r[4],[42.28,43.83,1.77,1.62,55.95,54.55]);
  assert.deepEqual(r[5],[.83582,2.81759,-.64055,.99864]);
  assert.deepEqual(r[6],[3.52,6,.97,2.23,.23,5.65]);
  assert.deepEqual(r[7],[.99864,-.44991,-.44182,-1.14089]);
});
