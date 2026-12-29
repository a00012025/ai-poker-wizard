import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {studyText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {equityPath} from './study/equity-lines.js';
import {suitDecision} from './study/suit-decisions.js';
import nodes from './study/data.js';

const start=pos=>'srp80-'+pos+'-bb-Ah6d3c-X-vs-R2-vs-R10p4';
const prices=['lj','btn'].flatMap(pos=>['19p3','25p2'].map(size=>start(pos)+'-vs-R'+size));
function lesson(key){
  const article=articleById.get('ace-reprice-'+key);
  assert.equal(article?.chapter.route,'flop',key);
  return article.lesson;
}
const values=(name,section)=>lesson(name).sections[section].chart.rows.map(([,v])=>v);

test('AKs arrival distinguishes an absent LJ diamond raise from a very rare BTN one',()=>{
  const {nodeIds}=lesson('arrival');
  assert.ok(prices.every(k=>nodeIds.includes(k)));
  assert.deepEqual(values('arrival',3),[.305804,.57412,.389986,0,.266866,.005226,.106267,.003484]);
});

test('AKs block the weighted calls and jams of BB, including both offsuit A6 and A3',()=>{
  assert.deepEqual(values('removal',0),[3.6352,3.6547,.3909,.3921]);
  assert.deepEqual(values('removal',1),[1.326,1.3587,2.5974,2.6019,.0498,.0514,.1385,.1481]);
  assert.deepEqual(values('removal',2),[2.3477,2.3422,1.0802,1.0928,.4191,.4167,.3119,.3019]);
  assert.deepEqual(values('removal',3),[36.27,39.49,36.55,39.63]);
  assert.deepEqual(values('removal',4),[36.27,32.52,36.55,33.67]);
});

test('K6o is present only at BTN and conditions what can fold to a flop 3bet',()=>{
  assert.deepEqual(values('middle',1),[1.72,.2,0,4.06,1.48,.44]);
  assert.deepEqual(values('middle',2),[81.39,49.09,35.04]);
  assert.deepEqual(values('middle',3),[31.27,61.34,7.38,51.36,26.52,22.12]);
  assert.deepEqual(values('middle',4),[63.95,95.85,37.26,48.67]);
});

test('63 cannot count the last two sixes as outs against K6 on Kh, and leaves more top pairs than A6',()=>{
  assert.deepEqual(values('two',0),[11,13]);
  assert.deepEqual(values('two',2),[64.18,70.57,36.9,43.28]);
  assert.deepEqual(values('two',3),[60.7,100,9.5,41.9]);
});

test('BB first faces the button’s 19.3bb raise with 63s, then compares A6s against LJ at 25.2bb',()=>{
  const {nodeIds,examples,spectrum}=lessonStudy(lesson('two')).controls;
  assert.equal(nodeIds[0],prices[2]);
  assert.equal(examples[0],'63s');
  assert.ok(suitDecision(nodeIds[0],'6h3h').reach>0);
  assert.equal(spectrum[0],prices[1]);
  assert.equal(examples[nodeIds.indexOf(prices[1])],'A6s');
});

test('75 and 54 can both win fifteen rivers on 9c, but have different jam EVs on the flop',()=>{
  assert.deepEqual(values('draw',0),[8,8,15,15]);
  assert.deepEqual(values('draw',2),[-2.96,-3.2,.21,.25]);
  assert.deepEqual(values('draw',4),[-1.39,.04,-3.19,-2.68]);
});

test('the Markdown links select the actual actor, exact combo and corresponding re-raise price',()=>{
  for(const [key,spot,combo,price] of [
    ['arrival',start('lj'),'AsKs',prices[0]],
    ['removal',start('btn'),'AsKs',prices[3]],
    ['middle',start('btn'),'Ks6h',prices[2]],
    ['two',prices[1],'As6s'],
    ['draw',prices[3],'7c5c'],
  ]){
    const l=lesson(key);
    const {controls:{spectrum}}=lessonStudy(l);
    const text=studyText('/study/lesson/'+exampleId(l.id));
    assert.equal(spectrum[0],spot);
    assert.equal(spectrum[4],nodes[spot].actor==='BB'?'1':'0');
    assert.equal(spectrum[5],suitDecision(spot,combo).combo);
    assert.equal(spectrum[6],price);
    assert.ok(text.includes('/study/'+equityPath(...spectrum)));
    for(const {chart} of l.sections){
      assert.ok(text.includes(chart.insight));
      assert.ok(chart.rows.every(([label,value])=>label&&Number.isFinite(value)));
    }
  }
});
