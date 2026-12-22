import test from 'node:test';
import assert from 'node:assert/strict';
import {sb25Lessons} from './study/content/flop/sb25-lessons.js';
import {articleText} from './study/documents.js';
import {readerData,readingPage} from './study/reader.js';
import nodes from './study/data.js';
import {classes} from './study/hand-classes.js';
import {reportFor} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import {boardText} from './study/notation.js';
import {handCombos} from './study/frequency.js';

function lesson(slug){
  const entry=sb25Lessons.find(l=>l.id==='sb25-'+slug);
  assert.ok(entry,'Missing 25bb SB 3bet lesson for '+slug);
  return entry;
}

const values=(slug,i)=>lesson(slug).sections[i].chart.rows.map(([,value])=>value);

test('SB barely widens at 25bb but moves 77 from flat or raise against UTG+1 to a shove against LJ',()=>{
  assert.deepEqual(values('sevens',0),[23.61,24.11,24.16,25.50,25.18]);
  assert.deepEqual(values('sevens',1),[0,100,100,90,100]);
  assert.deepEqual(values('sevens',2),[37.44,40.38,44.47,46.69,49.92]);
});

test('when LJ responds to 7.1bb an ace removes several shoves but also calls, so the shove share barely moves',()=>{
  assert.deepEqual(values('offsuit',0),[0,0,.507,.504]);
  assert.deepEqual(values('offsuit',1),[24.04,22.70,25.63,25.58]);
  assert.deepEqual(values('offsuit',2),[48,100,56,100]);
  assert.deepEqual(values('offsuit',3),[-.644,0,1.41,3.156]);
});

test('CO calls all offsuit A9 at 6.6bb but folds it to a shove, which helps ATs and A8s in opposite ways',()=>{
  assert.deepEqual(values('nines',0),[16.5,100,100,0]);
  assert.deepEqual(values('nines',1),[34.8,52.49,73.26]);
  assert.deepEqual(values('nines',2),[.061,-.011,-.016]);
  assert.deepEqual(values('nines',3),[0,100,100,100,100]);
});

test('KJo on the button excludes three combos of each offsuit rival before removing either end of SB shoves',()=>{
  assert.deepEqual(values('jack',0),[9,9,9,5.265,5.355]);
  assert.deepEqual(values('jack',1),[43.76,46.20,42.31,44.67]);
  assert.deepEqual(values('jack',2),[-1.581,-.074,.001,1.384]);
  assert.deepEqual(values('jack',3),[17.5,24,58.5]);
});

const scenes=[
  ['sevens','UTG+1','77',7.1,'run','JhTd9c','Td9c8h'],
  ['offsuit','LJ','A9o',7.1,'aceDry','Ah9d6c','Ah9d8c'],
  ['kings','LJ','AA',7.1,'pairHigh','KdKcTh','KdKc9h'],
  ['nines','CO','ATs',6.6,'aceWet','Ad8h4h','Ad9h4h'],
  ['jack','BTN','QJo',6,'jack','Jd7h6h','Jd6h3h'],
  ['low','CO','JJ',6.6,'small','9d6h2h','8d6h2h'],
];
for(const [slug,opener,focus,price,family,left,right] of scenes){
  test(slug+' replays the small blind and opens the two matching flops in the page and Markdown',()=>{
    const l=lesson(slug),first=l.nodeIds[0],report=reportFor(first);
    assert.equal(report.line,nodes[first].line[0]+'-C');
    assert.equal(report.potBb,2*price+2);
    assert.deepEqual(l.matchup,{opener,defender:'SB',depth:25,pot:'3bet',role:'oop',family,spread:'matched'});
    const {lesson:{nodeIds,examples}}=readerData(l);
    assert.equal(nodeIds[0],nodes[first].parent);
    assert.equal(nodes[nodeIds[0]].actor,'SB');
    assert.equal(examples[0],focus);
    assert.ok(handCombos(nodeIds[0],focus,'R'+price)>0);
    nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[examples[i]]?.reach>0,id));
    const detail=distribution(report,'oop',family,'matched');
    assert.deepEqual([detail.peer.board,detail.item.board],[left,right]);
    const chapter={name:'25bb 小盲 3bet',list:sb25Lessons};
    const context={lesson:l,kind:'advanced',chapter,related:[],index:sb25Lessons.indexOf(l),back:'#advanced'};
    const html=readingPage(l,context).replace(/<[^>]+>/g,''),md=articleText(context);
    assert.ok(md.includes('/report/25/3bet/'+opener+'/SB/oop/'+family));
    for(const board of [left,right])assert.ok(html.includes(boardText(board))&&md.includes(boardText(board)),board);
    for(const {chart,paragraphs} of l.sections){
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      for(const [label,x] of chart.rows)assert.ok(label&&Number.isFinite(x));
    }
  });
}

test('77 completes a straight on either a jack or six on T98 but only the six beats KQo',()=>{
  assert.deepEqual(values('sevens',3),[2.753,.393,-.468,-1.353]);
  assert.deepEqual(values('sevens',4),[14.22,7.15,4.52,6.26]);
  assert.deepEqual(values('sevens',5),[25.38,49.64,55.88,63.93]);
  assert.deepEqual(values('sevens',6),[65.92,0,84.31,88.64]);
  assert.deepEqual(values('sevens',7),[45.29,1.07,6.53,81.75]);
});

test('losing 66 reduces LJ set density yet makes flopping top two against a set more costly',()=>{
  assert.deepEqual(values('offsuit',4),[15.60,9.16,10.03,9.25]);
  assert.deepEqual(values('offsuit',5),[11.84,4.44]);
  assert.deepEqual(values('offsuit',6),[83.03,84.63,46.92,52.02]);
  assert.deepEqual(values('offsuit',7),[53.47,98.25,0,.34]);
});

test('on paired kings the caller gains boats on the nine, while the small blind gains many more two pair',()=>{
  assert.deepEqual(values('kings',0),[.81,3.32,6.28]);
  assert.deepEqual(values('kings',1),[2.19,3.72,5.88,2.88]);
  assert.deepEqual(values('kings',2),[74.97,72.34,70.40,74.31]);
  assert.deepEqual(values('kings',3),[15.97,1.51,4.88,13.85]);
  assert.deepEqual(values('kings',4),[22.72,54.9,69.29,65.19]);
  assert.deepEqual(values('kings',5),[27.68,74.74,3.63,22.1]);
  assert.deepEqual(values('kings',6),[78.94,75.72,69.62,73.14]);
});

test('TT enters a priced 3bet at 30bb but shoves at 25bb. Removing the same pocket pairs tests how much of the 982 gap survives',()=>{
  assert.deepEqual(values('low',0),[0,0,55.5,47.5]);
  assert.deepEqual(values('low',1),[5.04,.15,2.16,0]);
  assert.deepEqual(values('low',2),[64.74,72.63,65.23,71.26]);
  assert.deepEqual(values('low',3),[64.74,69.49,72.63,72.70]);
});

test('a nine gives A9o two pair on A94. Changing hearts swings the exposed fight much more than the full range',()=>{
  assert.deepEqual(values('nines',4),[81.03,13.95,88.99,44.49]);
  assert.deepEqual(values('nines',5),[77.15,75.18,88.05,87.07]);
  assert.deepEqual(values('nines',6),[29.4,42.08,28.15,42.45]);
  assert.deepEqual(values('nines',7),[91.37,93.14,2.7,6.11]);
});

test('the strong J kicker matters equally on both flops but changing the seven moves sets and combo draws',()=>{
  assert.deepEqual(values('jack',4),[13.40,66.01,13.40,72.91]);
  assert.deepEqual(values('jack',5),[1.62,25.45,43.74,65.76]);
  assert.deepEqual(values('jack',6),[7.16,1.77,3.21,3.15]);
  assert.deepEqual(values('jack',7),[39.53,88.95,22.08,10.93]);
});

test('the large size difference on low flops at 30bb uses family means, separate from the single 25bb rainbow and two-tone boards',()=>{
  assert.deepEqual(values('low',4),[38.1,68.34,15.62,25.71]);
  assert.deepEqual(values('low',5),[68.10,71.16,75.65,75.65]);
  assert.deepEqual(values('low',6),[16.95,5.57,4.93,8.13]);
  assert.deepEqual(values('low',7),[54.92,86.59,0,11.28]);
});

test('all hands opened to 2.1bb have real weights at both 3bet sizes before comparing ranges',()=>{
  const all=[...new Set(sb25Lessons.flatMap(l=>l.nodeIds))];
  for(const seat of ['UTG+1','LJ','HJ','CO','BTN']){
    const opening='c25-'+seat,raise='d25-'+seat+'-SB-2';
    assert.ok(classes.every(h=>nodes[raise].hands[h]?.reach>0),seat);
    const ids=all.filter(id=>nodes[id].actor===seat&&nodes[id].parent===raise);
    const opened=classes.filter(h=>handCombos(opening,h,'R2.1')>0);
    assert.equal(ids.length,2,seat);
    for(const id of ids)assert.deepEqual(opened.filter(h=>!nodes[id].hands[h]?.reach),[],id);
  }
});
