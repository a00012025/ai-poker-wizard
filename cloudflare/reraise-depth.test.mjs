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
import {deck} from './study/board.js';
import {riverOutcomes} from './study/runout.js';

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
const sixtyFour='br-d60-CO-BTN-2-R7.5-F-F-R17';

test('Every full-range comparison includes all classes taking the previous action, even classes absent from a small grid',()=>{
  function covered(id,previous,price){
    const hands=classes.filter(h=>handCombos(previous,h,price)>0);
    assert.deepEqual(hands.filter(h=>!nodes[id].hands[h]?.reach),[],id);
  }
  for(const d of [35,40,100]){
    const btn=nodes['d'+d+'-HJ-BTN-2'];
    assert.ok(classes.every(h=>btn.hands[h]?.reach>0));
  }
  covered(forty,'c40-HJ','R2.3');
  covered('br-d35-HJ-BTN-2-R6.6-F-F','c35-HJ','R2.2');
  covered('br-d100-HJ-BTN-2-R8-F-F','c100-HJ','R2.3');
  for(const [d,id,price] of [[60,sixtyFour,'R7.5'],[100,'br-d100-CO-BTN-2-R8-F-F-R21','R8']]){
    covered(nodes[id].parent,'c'+d+'-CO','R2.3');
    covered(id,'d'+d+'-CO-BTN-2',price);
  }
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
  assert.deepEqual(values('sevens',3),[7.15,29.19,17.17,21.43]);
  assert.deepEqual(values('sevens',4),[66.17,61.32,56.47,66.57]);
  assert.deepEqual(values('sevens',5),[37.58,24.34,11.11,10.33]);
  assert.deepEqual(values('sevens',6),[59.21,56.71,44.88,6.5]);
});

test('35bb offsuit A9 survives on BTN. Moving one rank and one suit separates the draw from the A9 blocker',()=>{
  paired('nine','br-d35-HJ-BTN-2-R6.6-F-F','oop','aceWet','Ah6d5h','Ah9d5h','HJ','AQs');
  assert.deepEqual(values('nine',0),[23.92,4.9,8.4,1.99]);
  assert.deepEqual(values('nine',1),[4.59,3.57,3.06,2.55]);
  assert.deepEqual(values('nine',2),[82.98,14.13,76.31,72.63]);
  assert.deepEqual(values('nine',3),[75.98,75.08]);
  assert.deepEqual(values('nine',4),[7.65,4.77,5.18,9.02]);
  assert.deepEqual(values('nine',5),[57.26,48.8,49.68,60.59]);
  assert.deepEqual(values('nine',6),[40.01,27.39,27.64,41.95]);
  assert.deepEqual(values('nine',7),[23.92,4.9,45.66,61.43]);
});

test('CO switches to big bets on JT7: AK gains a gutshot against AJ while QQ faces twice as many straight ranks against KQ',()=>{
  paired('royal',sixtyFour,'oop','gap2','Jh9h7d','JhTh7d','CO','AKs');
  assert.deepEqual(values('royal',0),[23.52,2.27,33.31,76.17]);
  assert.deepEqual(values('royal',1),[6.58,0,6.46,3.44]);
  assert.deepEqual(values('royal',2),[14.39,27.85,47.02,55.05]);
  assert.deepEqual(values('royal',3),[64.31,4.6,51.68,43.93]);
  assert.deepEqual(values('royal',4),[37.22,45.43,62.18,66.86]);
  assert.deepEqual(values('royal',5),[79.55,74.75,69.89,56.62]);
  assert.deepEqual(values('royal',6),[56.83,78.44,23.34,12.29]);
});

test('The broad gap-two average hides a 60bb JT7 outlier, including when the pot gets deeper',()=>{
  assert.deepEqual(values('royal',7),[17.88,22.61,26.26,31.59]);
});

test('KQ faces fewer AQ combos on Q42 than AK on K42. Only back-to-back kings beat top set',()=>{
  paired('kicker','br-d100-CO-BTN-2-R8-F-F-R21','ip','king','Kh4d2c','Qh4d2c','BTN','KQo');
  assert.deepEqual(values('kicker',0),[4,6.58,11.5,13.3]);
  assert.deepEqual(values('kicker',1),[0,0,1.94,4.428]);
  assert.deepEqual(values('kicker',2),[6.65,7.02,9.975,4.68]);
  assert.deepEqual(values('kicker',3),[12.59,12.73,49.44,60.65]);
  assert.deepEqual(values('kicker',4),[69.31,73.41,69.48,69.11]);
  assert.deepEqual(values('kicker',5),[0,3]);
  assert.deepEqual(values('kicker',6),[28.63,.09,52.87,4.07]);
  assert.deepEqual(values('kicker',7),[21.94,44.66,28.63,52.87]);
});

test('The reversal between two heart flops survives at 60 and 100bb. The button really can have the straight flush at both depths',()=>{
  paired('red','br-d100-CO-BTN-2-R8-F-F-R21','oop','mono','QhJhTh','JhTh9h','CO','AKs');
  assert.deepEqual(values('red',0),[99.45,56.62,98.63,54]);
  assert.deepEqual(values('red',1),[6.58,0,13.3,4.428]);
  assert.deepEqual(values('red',2),[2.88,4.8,3.3,5.9]);
  assert.deepEqual(values('red',3),[.624,.156,1.48,.37]);
  assert.deepEqual(values('red',4),[44,1,.5]);
  assert.deepEqual(values('red',5),[95.17,95.69,59.88,33.86]);
  assert.deepEqual(values('red',6),[75.28,53.02,23.35,.98]);
  assert.deepEqual(values('red',7),[25.06,.34,44.93,20.67]);
});

test('The only rescue for the ace-high flush against the straight flush is the queen of hearts on either street',()=>{
  const hands=lesson('red').nodeIds;
  for(const id of hands){
    const action=nodes[id].actor==='BTN'?'C':nodes[id].actions.find(a=>!a.jam&&a.code.startsWith('R')).code;
    assert.ok(handCombos(id,nodes[id].actor==='BTN'?'87s':'AKs',action)>0);
  }
  const board='JhTh9h',h='AhKh',v='8h7h';
  const turns=deck.filter(card=>!(board+h+v).includes(card));
  assert.equal(turns.length,45);
  for(const turn of turns){
    const outcomes=riverOutcomes(board+turn,h,v);
    assert.equal(outcomes.length,44);
    for(const {card,result} of outcomes)assert.equal(result,turn==='Qh'||card==='Qh'?1:-1,turn+card);
  }
});
