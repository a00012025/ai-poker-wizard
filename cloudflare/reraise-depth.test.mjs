import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {readerData,readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';
import {reportFor} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import {reportSample} from './study/matchups.js';
import {boardText} from './study/notation.js';
import {classes} from './study/hand-classes.js';
import {handCombos} from './study/frequency.js';

function lesson(slug){
  const entry=articleById.get('reraise-depth-'+slug);
  assert.ok(entry,'Missing lesson '+slug);
  return entry.lesson;
}
const values=(slug,i)=>lesson(slug).sections[i].chart.rows.map(([,value])=>value);

function paired(slug,id,role,family,left,right,seat,hand){
  const l=lesson(slug),m=reportFor(id);
  const {opener,defender,pot,depth}=m;
  assert.deepEqual(l.matchup,{depth,pot,opener,defender,role,family,spread:'matched'});
  assert.equal(l.nodeIds[0],id);
  assert.equal(nodes[id].line[0]+'-C',m.line);
  assert.ok(l.nodeIds.includes(nodes[id].parent));
  const {lesson:{nodeIds,examples}}=readerData(l);
  assert.equal(nodes[nodeIds[0]].actor,seat);
  assert.equal(examples[0],hand);
  nodeIds.forEach((k,i)=>assert.ok(nodes[k].hands[examples[i]]?.reach>0,k));
  const d=distribution(m,role,family,'matched');
  assert.equal(d.count,reportSample(family).count);
  assert.deepEqual([d.peer.board,d.item.board],[left,right]);
  const html=readingPage(l).replace(/<[^>]+>/g,''),md=articleText(articleById.get(l.id));
  for(const board of [left,right])assert.ok(html.includes(boardText(board))&&md.includes(boardText(board)),board);
  assert.ok(md.includes('/report/'+depth+'/'+pot+'/'+opener+'/'+defender+'/'+role+'/'+family));
  for(const {chart,paragraphs} of l.sections){
    assert.ok(paragraphs[chart.after]&&chart.insight);
    assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
    for(const [label,x] of chart.rows)assert.ok(label&&Number.isFinite(x));
  }
}

const forty='x-MTTGeneral-40.0-F-F-F-R2.3-F-R6.8-F-F';

test('The 40bb caller and all three button ranges cover every hand eligible for the showdown comparisons',()=>{
  for(const d of [35,40,100]){
    const btn=nodes['d'+d+'-HJ-BTN-2'];
    assert.ok(classes.every(h=>btn.hands[h]?.reach>0));
  }
  const opened=classes.filter(h=>handCombos('c40-HJ',h,'R2.3')>0);
  assert.deepEqual(opened.filter(h=>!nodes[forty].hands[h]?.reach),[]);
});

test('40bb BTN keeps broadway but HJ has all 16 KQ on JT9. Removing KQ narrows the gap between AA and KK',()=>{
  paired('broadway',forty,'ip','run','QhJdTc','JdTc9h','BTN','AA');
  assert.deepEqual(values('broadway',0),[0,15.3,16,2.16]);
  assert.deepEqual(values('broadway',1),[4.54,19.44,13.48,5.09]);
  assert.deepEqual(values('broadway',2),[74.51,61.54,80.92,69.87]);
  assert.deepEqual(values('broadway',3),[61.54,68.4,69.87,73.19]);
  assert.deepEqual(values('broadway',4),[68.26,56.62,31.73,1.43]);
});

test('Deep BTN bets more after a check and yet opens fewer JT9 flops',()=>{
  assert.deepEqual(values('broadway',5),[58.05,56.71,62.78,52.35]);
});

test('TT cuts into the open ender on 982. Two pair or better rises for both seats, as does the small continuation bet',()=>{
  paired('tens',forty,'ip','small','8h5d2c','9d8h2c','BTN','TT');
  assert.deepEqual(values('tens',0),[2.6,.76,2.96,1.78]);
  assert.deepEqual(values('tens',1),[63.91,63.91,63.91,73.99]);
  assert.deepEqual(values('tens',2),[86.8,83.61,75.58,76.81]);
  assert.deepEqual(values('tens',3),[65.65,90.11,10.8,6.51]);
});

test('Moving up from 40bb, fewer bets does not imply fewer big bets, even on the same rainbow 982',()=>{
  assert.deepEqual(values('tens',4),[5.02,25.22,40.25,47.78,52.68]);
  assert.deepEqual(values('tens',5),[29.14,21.12,61.13,63.13]);
});


test('At 100bb HJ leads more often on 654 and retains more overpairs despite facing more straights',()=>{
  paired('sevens','br-d100-HJ-BTN-2-R8-F-F','oop','run','6h5h4d','7d6h5h','HJ','77');
  assert.deepEqual(values('sevens',0),[15.25,4.22,68.46,85.52]);
  assert.deepEqual(values('sevens',1),[4,0,3.72,1.26]);
  assert.deepEqual(values('sevens',2),[13.59,28.74,24.09,25.83]);
  assert.deepEqual(values('sevens',3),[66.17,61.32,56.47,66.57]);
  assert.deepEqual(values('sevens',4),[37.58,24.34,11.11,10.33]);
  assert.deepEqual(values('sevens',5),[59.21,56.71,44.88,6.5]);
});


test('35bb offsuit A9 survives on BTN. Moving one rank and one suit separates the draw from the A9 blocker',()=>{
  paired('nine','br-d35-HJ-BTN-2-R6.6-F-F','oop','aceWet','Ah6d5h','Ah9d5h','HJ','AQs');
  assert.deepEqual(values('nine',0),[23.92,4.9,8.4,1.99]);
  assert.deepEqual(values('nine',1),[4.59,3.57,3.06,2.55]);
  assert.deepEqual(values('nine',2),[82.98,14.13,76.31,72.63]);
  assert.deepEqual(values('nine',3),[75.98,75.08]);
  assert.deepEqual(values('nine',4),[57.26,48.8,49.68,60.59]);
  assert.deepEqual(values('nine',5),[40.01,27.39,27.64,41.95]);
  assert.deepEqual(values('nine',6),[23.92,4.9,45.66,61.43]);
});
