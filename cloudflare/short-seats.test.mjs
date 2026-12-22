import test from 'node:test';
import assert from 'node:assert/strict';
import {shortSeats} from './study/content/flop/short-seats.js';
import {articleText} from './study/documents.js';
import {readingPage,readerData} from './study/reader.js';
import {reportFor,reportPreset,reportHash} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import {boardText} from './study/notation.js';
import nodes from './study/data.js';

function course(slug){
  const key='short-seats-'+slug;
  const lesson=shortSeats.find(l=>l.id===key);
  assert.ok(lesson,'Missing short-stack comparison '+key);
  return lesson;
}
const values=(lesson,section)=>lesson.sections[section].chart.rows.map(([,value])=>value);

const spots=[
  ['pocket',25,'UTG','oop','gap2','7h6d3c','Tc7h6d','77','BB'],
  ['hearts',17,'CO','ip','mono','8h7h5h','Ah8h5h','KK','CO'],
  ['sevens',14,'CO','oop','pairLow','Kh7h7d','7h7d2h','KTo','BB'],
  ['run',14,'UTG','oop','run','7h6d5c','8c7h6d','76s','BB'],
  ['queen',12,'CO','ip','broad','KhQh2d','AhQh2d','QTo','CO'],
  ['tens',10,'UTG','ip','pairHigh','AhTdTc','TdTc8h','AJo','BB'],
  ['eight',12,'BTN','ip','small','8h5d3c','9h5d3c','98s','BB']
];
for(const [slug,depth,opener,role,family,a,b,hand,seat] of spots){
  test(slug+' follows the live hand and both flops into the public report and Markdown',()=>{
    const l=course(slug);
    const {lesson:{nodeIds,examples}}=readerData(l);
    const start=nodes[nodeIds[0]];
    assert.equal(start.actor,seat);
    assert.equal(examples[0],hand);
    const id=l.nodeIds[0],report=reportFor(id),bb=nodes[id];
    assert.equal(bb.actor,'BB');
    assert.equal(nodes[bb.parent].actor,opener);
    assert.equal(nodes[bb.parent].depth,depth);
    assert.ok(l.nodeIds.includes(bb.parent));
    const action=seat==='BB'?'C':bb.line[0].split('-').find(c=>c!=='F');
    assert.ok(start.hands[hand].freq[start.actions.findIndex(a=>a.code===action)]>0);
    const expected={depth,pot:'SRP',opener,defender:'BB',role,family,spread:'matched'};
    assert.deepEqual(l.matchup,expected);
    const url=reportHash(report,role,family,'bet','matched').slice(1);
    assert.deepEqual(reportPreset(url),{...expected,metric:'bet'});
    const d=distribution(report,role,family,'matched');
    assert.deepEqual([d.peer.board,d.item.board],[a,b]);
    const chapter={name:'短碼大盲',list:shortSeats};
    const context={lesson:l,kind:'advanced',chapter,index:shortSeats.indexOf(l),related:[],back:'#advanced'};
    const md=articleText(context),html=readingPage(l,context).replace(/<[^>]+>/g,'');
    assert.ok(md.includes('/spot/'+nodeIds[0]+'/'+hand+'.md'));
    assert.ok(md.includes('/report/'+depth+'/SRP/'+opener+'/BB/'+role+'/'+family));
    for(const board of [a,b]){
      assert.ok(html.includes(boardText(board))&&md.includes(boardText(board)),board);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5,chart.label);
      for(const [label,x] of chart.rows)assert.ok(label&&Number.isFinite(x));
    }
  });
}

test('98o loses value versus the later seat despite near-identical all-in equity at 12bb',()=>{
  const l=course('eight');
  assert.deepEqual(values(l,0),[.06,0,-.051]);
  assert.deepEqual(values(l,1),[63.3,60.4,56.59]);
  assert.deepEqual(values(l,2),[10.53,19.88,25.64]);
  assert.deepEqual(values(l,3),[58.71,54.61,61.35,60.13]);
  assert.deepEqual(values(l,4),[68.48,96.37,1.44,1.67]);
  assert.deepEqual(values(l,5),[.001,-.051,.052,.302,.406]);
});

test('AJ on ace-ten-ten removes two combinations of aces and can edge out a different holding with trips',()=>{
  const l=course('tens');
  assert.deepEqual(values(l,0),[80.54,42.67,79.56,91.97]);
  assert.deepEqual(values(l,1),[6,6,4.14,0,0.02]);
  assert.deepEqual(values(l,2),[1,3,1.035,1.035]);
  assert.deepEqual(values(l,3),[80.54,79.56,83.35,86.39]);
  assert.deepEqual(Object.fromEntries(l.sections[4].chart.rows),{
    'BB ATT':9.62,'UTG ATT':12.98,'BB TT8':8.86,'UTG TT8':5.91
  });
  assert.deepEqual(values(l,5),[30.67,0.14,27.07,99.47]);
  assert.deepEqual(values(l,6),[30.67,14.81,5.25]);
});

test('KQ2 versus AQ2 retains the same queen and blocker across both blind call ranges',()=>{
  const l=course('queen');
  assert.deepEqual(values(l,0),[34.17,84.06,18.79,12.81]);
  assert.deepEqual(values(l,1),[35.65,21.52,32.98,10.15]);
  assert.deepEqual(values(l,2),[6,12.945,16.93,17]);
  assert.deepEqual(values(l,3),[127.86,62.8,52.14,129.2]);
  assert.deepEqual(values(l,4),[67.97,73.92,78.58,78.28]);
  assert.deepEqual(values(l,5),[60.02,51.81,39.05,63.87]);
});

test('the blind keeps all 36 straights on each rainbow run while the early seat picks up eight-out draws',()=>{
  const l=course('run');
  assert.deepEqual(values(l,0),[58.6,15.95,16.01,35.41]);
  assert.deepEqual(values(l,1),[36,0,36,2.28]);
  assert.deepEqual(values(l,2),[2.27,8.45,4.5,8.33]);
  assert.deepEqual(values(l,3),[4.03,26.73,15.17,27.63]);
  assert.deepEqual(values(l,4),[72.12,72.12,61.21,51.11]);
  assert.deepEqual(values(l,5),[83.58,78.44,84.54,82.45]);
  assert.deepEqual(values(l,6),[58.6,27.4,76.33,53.51]);
  assert.deepEqual(values(l,7),[2.35,8.95,12.05,10.78,8.25]);
});

test('a constant pair of sevens can reverse the role of the unpaired kings against pocket queens',()=>{
  const l=course('sevens');
  assert.deepEqual(values(l,0),[32.1,0.37,30.38,98.18]);
  assert.deepEqual(values(l,1),[4.83,11.77,2.65,11.25]);
  assert.deepEqual(values(l,2),[75.01,38.01,35.15,46.84]);
  assert.deepEqual(values(l,3),[91.57,12.83,91.57,24.04]);
  assert.deepEqual(values(l,4),[64.68,77.75,76.88,76.06]);
  assert.deepEqual(values(l,5),[91.57,8.69,85.96,56.77]);
  assert.deepEqual(values(l,6),[9.46,0.32,16.97,0.37]);
});

test('kings with no heart gain equity on the ace even though more big blind hands have them beaten',()=>{
  const l=course('hearts');
  assert.deepEqual(values(l,0),[51.38,81.8,5.14,16.87]);
  assert.deepEqual(values(l,1),[4.84,4.62,4.08,5.07]);
  assert.deepEqual(values(l,2),[60.57,65.41,79.02,85.03]);
  assert.deepEqual(values(l,3),[13.36,16.08,56.52,37.83]);
  assert.deepEqual(values(l,4),[34.44,48.38,60.51,83.64]);
  assert.deepEqual(values(l,5),[61.4,66.4,78.22,84.29]);
  assert.deepEqual(values(l,6),[56.52,98.67,52.88,98.24]);
  assert.deepEqual(values(l,7),[97.06,90.13,85.23]);
});

test('at twenty five blinds fewer pairs survive the later open but the caller can still lead on seven six three',()=>{
  const l=course('pocket');
  assert.deepEqual(values(l,0),[-0.251,0.831,1.195]);
  assert.deepEqual(values(l,1),[32.42,33.73,33.13]);
  assert.deepEqual(values(l,2),[53.37,29.47,22.41]);
  assert.deepEqual(values(l,3),[35.17,45.64,49.02]);
  assert.deepEqual(values(l,4),[0.97,2.48,2.99]);
  assert.deepEqual(values(l,5),[22.14,45.84,4.92,0]);
  assert.deepEqual(values(l,6),[8.616,5.616,0,0]);
  assert.deepEqual(values(l,7),[40.88,0,45.84,0]);
  assert.deepEqual(values(l,8),[65.34,41.73,57.56,24.03]);
});
