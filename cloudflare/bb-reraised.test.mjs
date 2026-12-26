import test from 'node:test';
import assert from 'node:assert/strict';
import {bbThreeRanges} from './study/content/core/bb-three-ranges.js';
import {bbCutoff} from './study/content/flop/bb-reraised-cutoff.js';
import {bbHijack} from './study/content/flop/bb-reraised-hijack.js';
import {bbStraights} from './study/content/flop/bb-reraised-straights.js';
import {bbButton} from './study/content/flop/bb-reraised-button.js';
import {bbShort} from './study/content/flop/bb-reraised-short.js';
import {articleText} from './study/documents.js';
import {readerData,readingPage} from './study/reader.js';
import {boardText} from './study/notation.js';
import {reportFor,reportHash,reportPreset,pathFor} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import nodes from './study/data.js';

const list=[...bbThreeRanges,...bbCutoff,...bbHijack,...bbStraights,...bbButton,...bbShort];
const byKey=key=>{
  const id=key==='ranges'?'core-bb-three-ranges':'reraise-depth-bb-'+key;
  const lesson=list.find(x=>x.id===id);
  assert.ok(lesson,'Missing '+id);
  return lesson;
};
const read=(key,idx)=>byKey(key).sections[idx].chart.rows.map(row=>row[1]);

const spots=[
  ['small-kicker',20,'BTN','6','oop','king','AA','Kh4d3c','Qh4d3c'],
  ['second-pair',20,'BTN','6','oop','broad','JTs','AdKh9h','AdTh9h'],
  ['ranges',40,'HJ','9.3','oop','pairLow','K9o','Th3h3d','9h3h3d'],
  ['kicker',35,'CO','8.8','oop','king','KQs','Kh9d5h','Kh7d5h'],
  ['fives',35,'CO','8.8','ip','pairLow','55','Ah5d5c','Th5d5c'],
  ['red-king',40,'HJ','9.3','oop','aceWet','KK','Ah6d5h','Ah6d2h'],
  ['jack-nine',40,'HJ','9.3','ip','gap1','J9s','JhTd8c','Td8c7h'],
  ['royal',60,'HJ','10.3','oop','mono','AKo','QhJhTh','QhJh6h'],
  ['wheel',60,'HJ','10.3','ip','run','55','4d3h2h','Ad3h2h'],
  ['eights',100,'BTN','11.5','oop','aceDry','AQs','Ah9d8c','Ah9d6c'],
  ['middle',100,'BTN','24','oop','run','T9s','8h7h6d','7h6d5h','4bet'],
  ['lead',100,'BTN','24','ip','king','JJ','Qh9d6h','Kh9d6h','4bet'],
];
for(const [key,depth,opener,size,role,family,hand,a,b,pot='3bet'] of spots){
  test(key+' matches the last raise, calling seat, article and linked two-board comparison',()=>{
    const lesson=byKey(key),{nodeIds,examples}=readerData(lesson).lesson;
    const matchup={depth,opener,defender:'BB',pot,role,family,spread:'matched'};
    assert.deepEqual(lesson.matchup,matchup);
    const report=reportFor(lesson.nodeIds[0]),call=pathFor(report),raise=nodes[call].parent;
    assert.equal(lesson.nodeIds[0],call);
    assert.equal(nodes[call].actor,pot==='3bet'?opener:'BB');
    assert.deepEqual(nodeIds.slice(0,2),role===(pot==='3bet'?'ip':'oop')?[call,raise]:[raise,call]);
    assert.equal(new Set(nodeIds).size,nodeIds.length);
    assert.equal(examples[0],hand);
    const {arrivals,peer,item}=distribution(report,role,family,'matched');
    assert.equal(arrivals.price,size);
    assert.ok(arrivals.rows.find(r=>r[0]===hand)?.[role==='oop'?1:2]>0);
    assert.deepEqual([peer.board,item.board],[a,b]);
    assert.deepEqual(reportPreset(reportHash(report,role,family,'bet','matched').slice(1)),{...matchup,metric:'bet'});
    const unit={name:'翻牌攻防',list:[lesson]};
    const context={lesson,index:0,chapter:unit,unit,kind:lesson.topic?'core':'advanced',related:[],back:'#advanced'};
    const html=readingPage(lesson,context).replace(/<[^>]+>/g,''),markdown=articleText(context);
    for(const board of [a,b])assert.ok(html.includes(boardText(board))&&markdown.includes(boardText(board)),board);
    assert.ok(markdown.includes('/spot/'+nodeIds[0]+'/'+hand+'.md'));
    assert.ok(markdown.includes('/report/'+depth+'/'+pot+'/'+opener+'/BB/'+role+'/'+family));
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      for(const [label,n] of chart.rows)assert.ok(label&&Number.isFinite(n));
    }
  });
}

test('a 9.3bb raise has its own K9 and AK mixes, and few checks on 933 reach HJ',()=>{
  assert.equal(byKey('ranges').topic,'three_oop');
  assert.deepEqual(read('ranges',0),[43.5,0,6,94]);
  assert.deepEqual(read('ranges',1),[93,16.5,0,0]);
  assert.deepEqual(read('ranges',2),[5.98,13.12,15.72,9.18]);
  assert.deepEqual(read('ranges',3),[23.47,68.22,67.76,25.49]);
  assert.deepEqual(read('ranges',4),[76.28,76.25,51.88,57.76]);
  assert.deepEqual(read('ranges',5),[38.73,49.24,20.55,50.55]);
  assert.deepEqual(read('ranges',6),[62.42,32.95,25.42,0.07]);
  assert.deepEqual(read('ranges',7),[78.48,93.02,59.28,99.79]);
});

test('a shared queen helps KQ against Q9, while AK plays better against the whole cutoff range',()=>{
  assert.deepEqual(read('kicker',0),[86.6,0,0,99.4]);
  assert.deepEqual(read('kicker',1),[48.99,56.62,57.07,48.38]);
  assert.deepEqual(read('kicker',2),[15.91,75,75,4.55]);
  assert.deepEqual(read('kicker',3),[72.37,71.8,84.12,76.43]);
  assert.deepEqual(read('kicker',4),[15.828,4.644,5.922,6.894]);
  assert.deepEqual(read('kicker',5),[76.53,80.58,72.5,75.14]);
  assert.deepEqual(read('kicker',6),[23.65,85.51,12.48,4.57]);
  assert.deepEqual(read('kicker',7),[36.13,90.08,39.86,5.04]);
});

test('A55 and T55 keep one legal quads combo but change the available second-best hands and check opportunities',()=>{
  assert.deepEqual(read('fives',0),[0.278,0.97,0.61,1]);
  assert.deepEqual(read('fives',1),[99.81,99.47,99.86,97.53]);
  assert.deepEqual(read('fives',2),[44,1,1,2]);
  assert.deepEqual(read('fives',3),[42.39,14.13,4.908,1.636]);
  assert.deepEqual(read('fives',4),[37.71,3.93,25.14,16.42]);
  assert.deepEqual(read('fives',5),[15.68,57.71,0.19,3.87]);
  assert.deepEqual(read('fives',6),[90.43,5.9,3.67]);
});

test('a single heart changes the backdoor draw even with both kings removed from the same HJ range',()=>{
  assert.deepEqual(read('red-king',0),[1.35,1.575,2.91,1.94]);
  assert.deepEqual(read('red-king',1),[8.79,13.33,8.79,8.79]);
  assert.deepEqual(read('red-king',2),[11.955,7.13]);
  assert.deepEqual(read('red-king',3),[53.5,57.87,51.48,54.55]);
  assert.deepEqual(read('red-king',4),[43.74,48.48,60.71,66.26]);
  assert.deepEqual(read('red-king',5),[60.77,79.19,75.5]);
  assert.deepEqual(read('red-king',6),[80.15,90.94,7.13,2.96]);
});

test('J9 and Q9 switch which makes the nuts and a lower conditional stab rate still generates more first bets',()=>{
  assert.deepEqual(read('jack-nine',0),[78.5,68.5,0,15.5]);
  assert.deepEqual(read('jack-nine',1),[2.58,3.14,0,2.74]);
  assert.deepEqual(read('jack-nine',2),[88.24,37.47,59.14,93.32]);
  assert.deepEqual(read('jack-nine',3),[93.18,54.55,3.41,93.18]);
  assert.deepEqual(read('jack-nine',4),[96.72,65.1,92.88,83.79]);
  assert.deepEqual(read('jack-nine',5),[66.22,51.58,22,25.58]);
  assert.deepEqual(read('jack-nine',6),[63.36,31.01,2.86,20.57]);
});

test('the king blocks the final possible straight flush, yet the red ace earns more against the whole HJ flat',()=>{
  assert.deepEqual(read('royal',0),[1.804,1.598,19.404,4.794]);
  assert.deepEqual(read('royal',1),[1.598,1,0]);
  assert.deepEqual(read('royal',2),[24.55,4.44,0]);
  assert.deepEqual(read('royal',3),[3.354,6.382,9.464]);
  assert.deepEqual(read('royal',4),[90.42,86.67,91.15,86.67]);
  assert.deepEqual(read('royal',5),[22.17,32.4,77.81,18.94]);
  assert.deepEqual(read('royal',6),[3.72,15,0,1.794]);
  assert.deepEqual(read('royal',7),[93.38,99.98,46.18,77.81]);
});

test('on 432 a five makes a losing set against AK, while an ace saves the underpair and a six makes another straight',()=>{
  assert.deepEqual(read('wheel',0),[4.428,6,6,3.78]);
  assert.deepEqual(read('wheel',1),[64.41,57.3,46.8,58.66]);
  assert.deepEqual(read('wheel',2),[64.41,46.8,65.42,48.62]);
  assert.deepEqual(read('wheel',3),[83.54,78.08,62.73,62.73]);
  assert.deepEqual(read('wheel',4),[97.73,30.68,97.73]);
  assert.deepEqual(read('wheel',5),[24.55,24.34,38.69,24.34]);
  assert.deepEqual(read('wheel',6),[64.41,41.72,58.66,44.16]);
  assert.deepEqual(read('wheel',7),[63.13,44.32,22.51,11.74]);
});

test('on A98 removing AK reverses the two pot equities for AQ, while bottom two pair barely moves',()=>{
  assert.deepEqual(read('eights',0),[2,1.15,1.98,0]);
  assert.deepEqual(read('eights',1),[80.58,83.62,42.92,22.58]);
  assert.deepEqual(read('eights',2),[45,68.48,20.86,19.12]);
  assert.deepEqual(read('eights',3),[11,38.5,50.5]);
  assert.deepEqual(read('eights',4),[80.58,71.66,80.79,81.88]);
  assert.deepEqual(read('eights',5),[79.63,71.28,79.66,70.81]);
  assert.deepEqual(read('eights',6),[65.86,7.82,12.85,56.67]);
  assert.deepEqual(read('eights',7),[33.94,51.05,4.21,14.55]);
});

test('the bottom end and top end of the 876 straights survive both preflop decisions at different rates',()=>{
  assert.deepEqual(read('middle',0),[100,71.5,100,100]);
  assert.deepEqual(read('middle',1),[6.86,4,0.18,0.04]);
  assert.deepEqual(read('middle',2),[93.34,27.85,95.73,52.17]);
  assert.deepEqual(read('middle',3),[47.32,42.27,62.58,27.02]);
  assert.deepEqual(read('middle',4),[64.1,70.97,70.97,75.19]);
  assert.deepEqual(read('middle',5),[38.34,36.88,38.78,8.49]);
  assert.deepEqual(read('middle',6),[60.35,59.5,13.81,32.51]);
});

test('on K43 K6s beats KJs against BB and keeps 32 straight runouts against kings, even as the opening bet changes seats',()=>{
  assert.deepEqual(read('small-kicker',0),[100,73,50,68.5]);
  assert.deepEqual(read('small-kicker',1),[96,0,0,1.5]);
  assert.deepEqual(read('small-kicker',2),[68.26,33.53,66.3,33.94]);
  assert.deepEqual(read('small-kicker',3),[0,0,1.62,3.23,4.85]);
  assert.deepEqual(read('small-kicker',4),[29.55,11.36,25,6.82]);
  assert.deepEqual(read('small-kicker',5),[19.08,8.25,13.32,2.85]);
  assert.deepEqual(read('small-kicker',6),[3.54,16.42,6.95,30.38]);
  assert.deepEqual(read('small-kicker',7),[26.03,72.26,62.28,17.72]);
  const {nodeIds,examples}=readerData(byKey('small-kicker')).lesson;
  for(const id of ['d20-BTN-BB-3','br-c17-BB-BTN-R6'])assert.equal(examples[nodeIds.indexOf(id)],'K6s');
});

test('AK9 has the same two-pair edge against UTG+1 and BTN but second pairs and missed hands reverse the betting order',()=>{
  assert.deepEqual(read('second-pair',0),[71.62,21.63,44.43,84.15]);
  assert.deepEqual(read('second-pair',1),[29.42,12.77,24.88,8.47]);
  assert.deepEqual(read('second-pair',2),[2.7,0,10.56,7.32]);
  assert.deepEqual(read('second-pair',3),[19.77,1.84,7.78,11.96]);
  assert.deepEqual(read('second-pair',4),[16.14,42.28,30.09,25.49]);
  assert.deepEqual(read('second-pair',5),[14.34,67.88,20.3,88.18]);
  assert.deepEqual(read('second-pair',6),[24.92,50.97,24.91,50.99]);
  assert.deepEqual(read('second-pair',7),[44.43,84.15,37.17,10.1]);
});

test('on Q96 JJ faces twice as many top pairs as on K96, and the same BB lead reverses on matched rainbow boards',()=>{
  assert.deepEqual(read('lead',0),[100,38.5,0,0]);
  assert.deepEqual(read('lead',1),[21.92,12.06,12.08,26.5]);
  assert.deepEqual(read('lead',2),[53.33,60.25,67.11,66.71]);
  assert.deepEqual(read('lead',3),[34.86,78.36,60.86,32.8]);
  assert.deepEqual(read('lead',4),[19.03,79.72,25.26,19.97]);
  assert.deepEqual(read('lead',5),[70.19,0,15.96,99.86]);
  assert.deepEqual(read('lead',6),[11.52,76.31,12.18]);
});

test('BB versus BTN distinguishes the 4bet call price from the 54s combos that reach the flop',()=>{
  const prose=byKey('middle').sections[0].paragraphs.join(' ');
  const [,raise54,,call54]=read('middle',0);
  const combos=4*raise54/100*call54/100;
  const price=24-11.5;
  const pot=24*2+0.5+1;
  assert.ok(prose.includes((100*price/pot).toFixed(2)+'%'));
  assert.ok(prose.includes(combos.toFixed(2)+' 組'));
});
