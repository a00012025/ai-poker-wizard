import test from 'node:test';
import assert from 'node:assert/strict';
import {smallDepthLessons} from './study/content/flop/small-depth-lessons.js';
import {readerData,readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';
import {reportFor} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import {reportSample} from './study/matchups.js';
import {boardText} from './study/notation.js';
import nodes from './study/data.js';

const lessons=smallDepthLessons;
const bySlug=slug=>lessons.find(l=>l.id==='small-depth-'+slug);
const values=(slug,index)=>bySlug(slug).sections[index].chart.rows.map(([,x])=>x);

test('the same 3.5bb open lets the BB transfer weight between the two ends of the pair range',()=>{
  assert.ok(bySlug('pairs'),'missing small-depth-pairs');
  assert.deepEqual(values('pairs',0),[100,67.5,3.5,0]);
  assert.deepEqual(values('pairs',1),[0,46.5,100,100]);
});

const scenes=[
  ['pairs','br-c40-SB-R3.5','ip','pairHigh','AdAcJh','AdAc2h','BB','22'],
  ['broadway','br-c40-SB-R3.5','oop','run','QhJdTc','KcQhJd','SB','AKo'],
  ['hearts','br-c40-SB-R3.5','oop','aceWet','Ad9h4h','Ad9h8h','SB','AKo'],
];

for(const [slug,first,role,family,left,right,seat,hand] of scenes){
  test(slug+' keeps the original SB price, actual call, focus hand and paired report in the page and copy',()=>{
    const lesson=bySlug(slug);
    assert.ok(lesson,'missing small-depth-'+slug);
    const m=reportFor(first),{depth}=m;
    assert.deepEqual(lesson.matchup,{depth,pot:'SRP',opener:'SB',defender:'BB',role,family,spread:'matched'});
    assert.equal(lesson.nodeIds[0],first);
    const flat=nodes[first],open=nodes[flat.parent],price=flat.line[0].split('-').at(-1);
    assert.equal(m.line,flat.line[0]+'-C');
    assert.equal(flat.line[0],open.line[0]+'-'+price);
    assert.equal(m.potBb,2*Number(price.slice(1))+1);
    assert.ok(lesson.nodeIds.includes(flat.parent));
    const {lesson:{nodeIds,examples}}=readerData(lesson);
    const actor=nodes[nodeIds[0]];
    assert.equal(actor.actor,seat);
    assert.equal(examples[0],hand);
    const code=seat==='BB'?'C':price;
    assert.ok(actor.hands[hand].freq[actor.actions.findIndex(a=>a.code===code)]>0);
    const d=distribution(m,role,family,'matched');
    assert.equal(d.count,reportSample(family).count);
    assert.deepEqual([d.peer.board,d.item.board],[left,right]);
    const chapter={name:'小盲開池',list:lessons};
    const context={lesson,kind:'advanced',chapter,related:[],index:lessons.indexOf(lesson),back:'#advanced'};
    const html=readingPage(lesson,context).replace(/<[^>]+>/g,''),md=articleText(context);
    for(const board of [left,right])assert.ok(html.includes(boardText(board))&&md.includes(boardText(board)),board);
    assert.ok(md.includes('/spot/'+nodeIds[0]+'/'+hand+'.md'));
    assert.ok(md.includes('/report/'+depth+'/SRP/SB/BB/'+role+'/'+family));
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      for(const [label,x] of chart.rows)assert.ok(label&&Number.isFinite(x));
    }
  });
}

test('AA2 gives the BB all three pairs of deuces, but reaching a check is still rare',()=>{
  assert.deepEqual(values('pairs',2),[1.41,.37,.78,.84]);
  assert.deepEqual(values('pairs',3),[39.74,93.14,42.1,57.67]);
  assert.deepEqual(values('pairs',4),[15.72,37.14,13.75,11.23]);
  assert.deepEqual(values('pairs',5),[90.9,90.94,2.68,4.38]);
});

test('AT replaces AK at the top of the straight range and a ten blocks the higher straight',()=>{
  assert.deepEqual(values('broadway',1),[11.2,0,10.96,13.32]);
  assert.deepEqual(values('broadway',2),[7.8,4.7,5.03,4.71]);
  assert.deepEqual(values('broadway',3),[55.42,7.83,86.5,17.83]);
  assert.deepEqual(values('broadway',4),[14.93,22.84,54.49,32.73]);
  assert.deepEqual(values('broadway',5),[5.86,5.98,9.76,11.48]);
});

test('A94 and A98 differ in open-ended draws, the heart blocker and the frequency of small bets',()=>{
  assert.deepEqual(values('hearts',0),[54.55,54.58]);
  assert.deepEqual(values('hearts',1),[25,100,21,91]);
  assert.deepEqual(values('hearts',2),[0,0,18.92,42.36]);
  assert.deepEqual(values('hearts',3),[5.96,32.42,33.43,52.02]);
  assert.deepEqual(values('hearts',4),[85.22,87.67,79.05,81.6]);
  assert.deepEqual(values('hearts',5),[59.32,37.47,20.32,18.77]);
});
