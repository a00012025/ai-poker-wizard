import test from 'node:test';
import assert from 'node:assert/strict';
import {topics} from './study/content/flop/index.js';
import {readingPage,readerData} from './study/reader.js';
import {articleText} from './study/documents.js';
import {reportFor,reportPreset,reportHash} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import {boardText} from './study/notation.js';
import nodes from './study/data.js';

const chapter=topics.find(t=>t.key==='deep-seats-tens');
function bySlug(slug){
  const lesson=chapter.list.find(l=>l.id==='deep-seats-'+slug);
  assert.ok(lesson,'Missing lesson '+slug);
  return lesson;
}

function values(slug,index){
  const chart=bySlug(slug).sections[index]?.chart;
  assert.ok(chart,'Missing comparison '+index+' in '+slug);
  return chart.rows.map(([,value])=>value);
}

const cases=[
  ['tens',80,'UTG','ip','jack','T9o','Th7d3c'],
  ['connectors',35,'UTG','ip','gap2','54o','7h6d3c','Tc7h6d'],
  ['sixes',35,'CO','oop','pairLow','75s','7h6h6d','6h6d2h'],
  ['six-high',40,'UTG','oop','run','62s','6h5d4c','5d4c3h'],
  ['double-gutshot',40,'CO','ip','broad','JTo','KhQh8d','AhQh8d'],
  ['sets',60,'UTG','ip','aceDry','A6s','Ah8d7c','Ah8d2c'],
  ['wheel',60,'UTG','ip','mono','54s','7h3h2h','Ah3h2h'],
  ['hearts',100,'CO','ip','broad','QJs','AhKh2d','KhTh2d'],
];

for(const [slug,depth,opener,role,family,hand,a,b] of cases){
  test(slug+' links a real BB call to the right report and the same evidence in HTML and Markdown',()=>{
    const lesson=bySlug(slug);
    const {nodeIds,examples}=readerData(lesson).lesson;
    const first='c'+depth+'-BB-'+opener,node=nodes[first],report=reportFor(first);
    assert.equal(nodeIds[0],first);
    assert.equal(examples[0],hand);
    assert.ok(node.hands[hand].freq[node.actions.findIndex(x=>x.code==='C')]>0);
    assert.ok(lesson.nodeIds.includes(node.parent));
    assert.equal(lesson.nodeIds.length,new Set(lesson.nodeIds).size);
    const expected={depth,pot:'SRP',opener,defender:'BB',role,family,...(b?{spread:'matched'}:{})};
    assert.deepEqual(lesson.matchup,expected);
    assert.deepEqual(reportPreset(reportHash(report,role,family,'bet',expected.spread).slice(1)),{...expected,metric:'bet'});
    if(b){
      const {peer,item}=distribution(report,role,family,'matched');
      assert.deepEqual([peer.board,item.board],[a,b]);
    }
    const context={lesson,chapter,kind:'advanced',related:[],index:chapter.list.indexOf(lesson),back:'#advanced'};
    const html=readingPage(lesson,context).replace(/<[^>]+>/g,''),md=articleText(context);
    for(const board of [a,b].filter(Boolean))assert.ok(html.includes(boardText(board))&&md.includes(boardText(board)),board);
    assert.ok(md.includes('/spot/'+first+'/'+hand+'.md'));
    assert.ok(md.includes('/report/'+depth+'/SRP/'+opener+'/BB/'+role+'/'+family));
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      for(const [label,value] of chart.rows)assert.ok(label&&Number.isFinite(value));
    }
  });
}

test('T9 blocks another ten but leaves all 24 overpairs in the opening range',()=>{
  assert.deepEqual(values('tens',0),[1,1.53,2.07,2.05]);
  assert.deepEqual(values('tens',1),[5.54,8.18,12.85,6.14]);
  assert.deepEqual(values('tens',2),[65.85,69.43,72.45,72.59]);
  assert.deepEqual(values('tens',3),[42.82,24.55,16.13]);
  assert.deepEqual(values('tens',4),[86.51,85.23,63.01,45.79,68.85]);
  assert.deepEqual(values('tens',6),[19.6,29.04,33.76,76.26]);
  assert.deepEqual(values('tens',5),[33.58,59.18,62.04,63.01]);
});

test('changing one rank removes twelve straights against UTG and none against BTN at 35bb',()=>{
  assert.deepEqual(values('connectors',0),[100,100,100,0]);
  assert.deepEqual(values('connectors',1),[16,4,16,16]);
  assert.deepEqual(values('connectors',2),[4,9.856,16]);
  assert.deepEqual(values('connectors',3),[79.84,82.41,82.02,82.96]);
  assert.deepEqual(values('connectors',4),[16,16,0,4]);
  assert.deepEqual(values('connectors',5),[40.48,81.06,35.9,66.77]);
});

test('on the paired sixes leading changes despite similar trips, and the second nine counterfeits only the lower pair',()=>{
  assert.deepEqual(values('sixes',0),[15.72,1.61,9,9.53]);
  assert.deepEqual(values('sixes',1),[10,6,6,5]);
  assert.deepEqual(values('sixes',2),[13.99,7.02,7.34,1.31]);
  assert.deepEqual(values('sixes',3),[86.36,79.55]);
  assert.deepEqual(values('sixes',4),[75.96,70.91,48.89,46.26]);
  assert.deepEqual(values('sixes',5),[26,1.64,10.39,10.28]);
});

test('on 543 the same six-high straight is unbeatable on the flop against UTG but behind three live combinations against CO and BTN',()=>{
  assert.deepEqual(values('six-high',0),[0,3,3]);
  assert.deepEqual(values('six-high',1),[0,3,12]);
  assert.deepEqual(values('six-high',2),[96.11,84.44,83.69,64.49]);
  assert.deepEqual(values('six-high',3),[94.74,93.47,93.47]);
  assert.deepEqual(values('six-high',4),[45.95,27.81,55.9,43.99]);
  assert.deepEqual(values('six-high',5),[70.09,70.79,59.47,35.79]);
  assert.deepEqual(values('six-high',6),[8.25,9.79,17.22,8.27]);
});

test('JT wins equally often against the same AK on KQ8 and AQ8, until the eight becomes a seven',()=>{
  assert.deepEqual(values('double-gutshot',0),[28.69,28.69,28.69,14.34]);
  assert.deepEqual(values('double-gutshot',1),[28.69,28.69,52.73,52.73]);
  assert.deepEqual(values('double-gutshot',2),[1.015,7,5.25,1.715]);
  assert.deepEqual(values('double-gutshot',3),[36.6,36.07,42.86,41.69]);
  assert.deepEqual(values('double-gutshot',4),[57.29,80.5,42.17,55.55]);
  assert.deepEqual(values('double-gutshot',5),[56.91,57.29,89.74,80.5]);
});

test('on A87 a set of eights leaves three times as many single aces, with the initial pot excluded from the matched wagers',()=>{
  assert.deepEqual(values('sets',0),[93.03,92.45,96.66,96.13]);
  assert.deepEqual(values('sets',1),[22.622,67.866,25.428,76.284]);
  assert.deepEqual(values('sets',2),[4.03,3.08,8.48,15.84]);
  assert.deepEqual(values('sets',3),[11.42,7.26]);
  assert.deepEqual(values('sets',4),[12.39,5.38,7.47]);
  assert.deepEqual(values('sets',5),[77.63,98.87,34.06,79.88]);
});

test('moving the red ace onto the flop removes nut flushes and leaves a rare royal-flush redraw',()=>{
  assert.deepEqual(values('wheel',0),[58,60.86,98.61,48.14]);
  assert.deepEqual(values('wheel',1),[9.79,6.45,6.86,7.04]);
  assert.deepEqual(values('wheel',2),[9,5.26,6.994,6.874]);
  assert.deepEqual(values('wheel',3),[84.34,6.98,8.79,4.44]);
  assert.deepEqual(values('wheel',4),[903,1,0]);
  assert.deepEqual(values('wheel',5),[100,100,73.4,68.5,61.5]);
});

test('QJ gains against two pair on KT2 but loses against draws when eight ace-high hearts enter',()=>{
  assert.deepEqual(values('hearts',0),[3.17,59.91,40.8,25.42]);
  assert.deepEqual(values('hearts',1),[15,15,0,8.355]);
  assert.deepEqual(values('hearts',2),[38.49,46.79,84.93,66.43]);
  assert.deepEqual(values('hearts',3),[40.9,87,66.43]);
  assert.deepEqual(values('hearts',4),[66.26,41.72,37.27,89.6]);
  assert.deepEqual(values('hearts',5),[48.85,66.43,71.75]);
  assert.deepEqual(values('hearts',6),[56.5,56.08,38.49,45.11]);
  assert.deepEqual(values('hearts',7),[30.52,31.04,41.91,39.33]);
});
