import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {jointDeal} from './study/deal-mass.js';
import {riverData} from './study/river-study.js';
import {branchTurnKings} from './study/content/turn/branch-turn-kings.js';
import {branchTurnSuits} from './study/content/turn/branch-turn-suits.js';
import {branchTurnSeven} from './study/content/turn/branch-turn-seven.js';
import {branchTurnMovement} from './study/content/turn/branch-turn-movement.js';
import {branchTurnLinks} from './study/content/turn/branch-turn-links.js';
import {branchTurnPaired} from './study/content/turn/branch-turn-paired.js';
import {branchTurnDraws} from './study/content/turn/branch-turn-draws.js';
import {branchTurnWheel} from './study/content/turn/branch-turn-wheel.js';
import {seatedSeven} from './study/content/turn/seated-seven.js';
import {seatedCutoff} from './study/content/turn/seated-cutoff.js';
import {seatedBlind} from './study/content/turn/seated-blind.js';
import {riverOutcomes} from './study/runout.js';
import {branchTurnAce} from './study/content/turn/branch-turn-ace.js';

const lastPlot=l=>l.sections.at(-1).chart.rows.map(r=>r[1]);
const body=l=>l.sections.flatMap(s=>s.paragraphs).join(' ');

// Validate the actual replay offered to readers. Two hands possible on a
// board need not be live after bets, calls and card removal on this line.
function compare(l,hero,villain,counts,id=l.spectrum){
  const spec=l.sections.find(s=>s.riverStudy)?.riverStudy;
  assert.ok(spec,l.id);
  assert.ok(l.nodeIds.includes(id),l.id);
  const {board,hands,seats,games}=riverData(spec);
  assert.equal(board,nodes[id].board);
  for(const [i,seat] of seats.entries()){
    const rows=jointDeal(id).find(r=>r.pos===seat).rows;
    for(const c of hands[i])assert.ok(rows.some(r=>r.combo===c&&r.reach>0),l.id+' '+seat+' '+c);
  }
  const run=games[hands[0].indexOf(hero)][hands[1].indexOf(villain)];
  assert.deepEqual([1,0,-1].map(res=>run.filter(r=>r[1]===res).length),counts);
  return card=>run.find(r=>r[0]===card);
}

const ace=key=>branchTurnAce.find(l=>l.id==='branch-turn-ace-'+key);
test('53 still has one pure out against a full house only with the two heart cards',()=>{
  const l=ace('lead');
  const result=compare(l,'5h3h','6s4s',[1,0,43]);
  compare(l,'5c3c','6s4s',[0,0,44]);
  assert.equal(result('2h')[2],8);
  assert.deepEqual(lastPlot(l),[8,14,0,1].map(x=>+(100*x/44).toFixed(2)));
});

test('a lower flush blocks the river needed by a checked straight',()=>{
  const l=ace('flush');
  compare(l,'6h5h','5c3h',[44,0,0]);
  const result=compare(l,'9h8h','5c3h',[43,0,1]);
  assert.equal(result('5h')[4],8);
  assert.deepEqual(lastPlot(l),[86.36,100,96.87,99.34]);
});

test('a trip kicker changes the trip-against-trip share, hardly the share against two pair',()=>{
  const l=ace('trips');
  compare(l,'6s5s','Qd6h',[3,10,31]);
  compare(l,'Ks6s','Qd6h',[35,6,3]);
  compare(l,'6s5s','6h2h',[6,27,11]);
  assert.deepEqual(lastPlot(l),[98.45,18.99,98.4,70.99]);
});

test('a guaranteed floor for a nut straight flush does not transfer to 65 of hearts',()=>{
  const l=ace('check');
  compare(l,'5h3h','8h7h',[44,0,0]);
  compare(l,'6h5h','8h7h',[1,0,43]);
  assert.ok(body(l).includes('0.67bb'));
});

const kings=key=>branchTurnKings.find(l=>l.id==='branch-turn-kings-'+key);
test('only the queens that call 5.2bb pay on quad kings, excluding forced river splits',()=>{
  const l=kings('nuts');
  compare(l,'Ac8d','QhJd',[41,3,0]);
  compare(l,'AdAc','QhJd',[42,2,0]);
  compare(l,'AcQd','As6s',[0,44,0]);
  // 13.701 / 42.279, 10.235 / 38.319 and 14.127 / 40.492 are the
  // respective shares of the checked range that pay with a Q kicker.
  assert.deepEqual(lastPlot(l),[1.57,1.29,1.73]);
});

test('two extra weighted eights are insufficient to reverse the 66-QQ order, three are enough',()=>{
  const l=kings('pairs');
  compare(l,'6d6c','QhJd',[34,4,6]);
  compare(l,'QdQc','QhJd',[39,5,0]);
  assert.ok(!jointDeal(l.spectrum).find(p=>p.pos==='BB').rows.some(r=>r.key==='88'));
  assert.deepEqual(lastPlot(l),[49.43,47.65,48.32,49.33]);
  assert.ok(body(l).includes('假設'));
});

test('in the same group of unpaired hands an ace protects the second pair on a river king',()=>{
  const l=kings('deuce');
  const a=compare(l,'Ad2d','QhJd',[38,0,6]);
  const b=compare(l,'4s2s','QhJd',[35,0,9]);
  assert.equal(a('Kd')[1],1);
  assert.equal(b('Kd')[1],-1);
  const split=compare(l,'Ad2d','Ah8h',[36,5,3]);
  const lose=compare(l,'4s2s','Ah8h',[35,0,9]);
  for(const card of ['As','Kd'])assert.deepEqual([split(card)[1],lose(card)[1]],[0,-1]);
  const explanation=l.sections.at(-1).paragraphs.find(p=>p.includes('A❤️8❤️'));
  assert.match(explanation,/[九9]張/);
  assert.deepEqual(lastPlot(l),[64.32,86.75,65.15,79.77]);
});

test('K2 has the same two winning cards against K3 and K9 but loses 23 of the former chops',()=>{
  const l=kings('kicker');
  compare(l,'Kd2d','Kh3h',[2,42,0]);
  compare(l,'Kd2d','Kh9d',[2,19,23]);
  compare(l,'Kd2d','7s6c',[2,0,42]);
  assert.deepEqual(lastPlot(l),[95.45,43.18,0]);
});

test('moving only the folded fours to call lowers the draw EV and increases top-pair EV',()=>{
  const l=kings('probe');
  compare(l,'Ts8h','4d4c',[14,0,30]);
  compare(l,'Kc8s','4d4c',[42,0,2]);
  assert.deepEqual(lastPlot(l),[-.112,.106]);
  assert.ok(body(l).includes('0.92 組'));
});

const suits=key=>branchTurnSuits.find(l=>l.id==='branch-turn-suits-'+key);
test('a river five of spades beats the nut flush only when both wheel spades survive',()=>{
  const l=suits('queen');
  const game=compare(l,'QsJs','4s3s',[43,0,1]);
  assert.equal(game('5s')[4],8);
  compare(l,'Qs8c','Ac7d',[40,0,4]);
  compare(l,'Qs8c','Ts8h',[44,0,0]);
});

test('moving the spade from four to jack beats T8 on eight more cards but never the nut draw',()=>{
  const l=suits('four'),id=l.nodeIds[1];
  compare(l,'Jc4s','Tc8s',[28,3,13],id);
  compare(l,'Js4c','Tc8s',[36,3,5],id);
  compare(l,'Jc4s','AsTc',[5,0,39],id);
  compare(l,'Js4c','AsTc',[5,0,39],id);
});

test('the low extra spade makes a difference against 54 suited even though both opponents flopped flushes',()=>{
  const l=suits('seven'),id=l.nodeIds[1];
  compare(l,'7d6d','5s4s',[10,0,34],id);
  compare(l,'7d6s','5s4s',[17,0,27],id);
  compare(l,'7d6s','QsJs',[10,0,34],id);
});

test('a river king counterfeits bottom two but gives the other two pair a full house',()=>{
  const l=suits('two');
  const a=compare(l,'5d2d','AdTc',[36,0,8]);
  const b=compare(l,'Kd2d','AdTc',[39,0,5]);
  assert.equal(a('Ks')[1],-1);
  assert.equal(b('Ks')[2],6);
  compare(l,'5d2d','Kc2c',[2,0,42]);
});

test('the gap between the two heart draws narrows against a pair without a heart',()=>{
  const l=suits('heart');
  compare(l,'Ah6d','QhTc',[11,0,33]);
  compare(l,'Ad6h','QhTc',[2,0,42]);
  compare(l,'Ah6d','6c5s',[12,0,32]);
  compare(l,'Ad6h','6c5s',[11,0,33]);
});

test('if all naked tens called at the same price, the swing from a fold changes sign for K2',()=>{
  const l=suits('five');
  compare(l,'9d5d','QdTc',[5,0,39]);
  compare(l,'Kc2c','QdTc',[35,0,9]);
  assert.deepEqual(lastPlot(l),[-12.41,3.31]);
  assert.ok(body(l).includes('假設'));
});

const seven=key=>branchTurnSeven.find(l=>l.id==='branch-turn-seven-'+key);
test('with top pair versus aces a lower kicker gains clean outs, but only ties a made straight',()=>{
  const l=seven('king');
  compare(l,'Kc9d','AsAh',[9,0,35]);
  compare(l,'Kc8d','AsAh',[13,0,31]);
  compare(l,'KcQd','AsAh',[5,0,39]);
  const nine=compare(l,'Kc9d','9s8s',[0,3,41]);
  const eight=compare(l,'Kc8d','9s8s',[0,3,41]);
  assert.deepEqual([nine('8h')[1],eight('8h')[1],nine('9h')[1],eight('9h')[1]],[0,-1,-1,0]);
  const note=l.sections.find(s=>s.riverStudy).chart.insight;
  assert.match(note,/K☘️9🔷/);
  assert.match(note,/K☘️8🔷/);
});

test('protection against a fold and actually wanting a call at 26bb are distinct questions',()=>{
  const l=seven('jam');
  compare(l,'Qh7h','As8s',[30,0,14]);
  compare(l,'Qc7c','As8s',[34,0,10]);
  compare(l,'Jh8c','As8s',[3,8,33]);
  assert.deepEqual(lastPlot(l),[30,34,7].map(w=>+(w/44*61.5-26-9.5).toFixed(2)));
  assert.ok(body(l).includes('假設'));
});

test('changing the trip kicker moves the probability of a bet with clubs more than the overall bet rate',()=>{
  const l=seven('trips');
  compare(l,'Ac7h','Ks7c',[35,6,3]);
  compare(l,'Jc7h','Ks7c',[3,6,35]);
  compare(l,'Jc7h','As6s',[44,0,0]);
  assert.deepEqual(lastPlot(l),[54.03,32.62,53.96,38.49]);
});

test('a small flush can beat 98 of clubs on a fourth club but not 87',()=>{
  const l=seven('flush');
  const win=compare(l,'3c2c','9c8c',[1,0,43]);
  const loss=compare(l,'3c2c','8c7c',[0,0,44]);
  assert.equal(win('4c')[2],8);
  assert.equal(loss('4c')[4],8);
  const turn=l.nodeIds.find(k=>nodes[k].board==='7d6c5c9c');
  const nine=riverOutcomes(nodes[turn].board,'3c2c','8c7c');
  assert.ok(nine.every(r=>r.villain.category===8&&r.result===-1));
  const grouping=l.sections[1].paragraphs.find(p=>p.includes('8☘️7☘️'));
  assert.match(grouping,/9☘️[^。]*同花順/);
  assert.deepEqual(lastPlot(l),[99.97,51.59,89.01,42.11]);
});

test('33 with the low club wins a formerly chopped board, unless the caller holds the higher club',()=>{
  const l=seven('threes');
  const split=compare(l,'3h3d','7s4d',[3,4,37]);
  const win=compare(l,'3h3c','7s4d',[11,3,30]);
  const loss=compare(l,'3h3c','Qc7s',[5,3,36]);
  assert.deepEqual([split,win,loss].map(game=>game('8c')[1]),[0,1,-1]);
  assert.deepEqual(lastPlot(l),[30.24,12.34,31.17,24.15]);
});

const movement=key=>branchTurnMovement.find(l=>l.id==='branch-turn-movement-'+key);
const groups=l=>l.sections.at(-2).chart.rows.map(r=>r[1]);
test('a nine-high straight chops with 87 but already beats the small straights in the calling range',()=>{
  const l=movement('flush'),id=l.nodeIds[1];
  compare(l,'8s5s','4d3d',[41,3,0],id);
  compare(l,'8s5s','8h7s',[0,44,0],id);
  compare(l,'Ac2c','8h7s',[44,0,0],id);
  compare(l,'Ac2c','8c7c',[0,0,44],id);
  assert.deepEqual(groups(l),[45.73,6.53,27.46,.79]);
});

test('the same check-call by a pocket pair can leave sevens with 42 winners or two',()=>{
  const l=movement('sevens');
  compare(l,'7s7h','4s4h',[42,0,2]);
  compare(l,'7s7h','KdKc',[2,0,42]);
  compare(l,'Tc8c','KdKc',[4,0,40]);
  assert.deepEqual(groups(l),[30.67,12.03,.73,19.78]);
});

test('against T9 the low straight is over half of the shove mass and it blocks no winning eights',()=>{
  const l=movement('raise');
  compare(l,'Td9d','4h3c',[4,0,40]);
  compare(l,'Ks6s','4h3c',[0,0,44]);
  compare(l,'Td9d','Tc8h',[37,0,7]);
  compare(l,'Ks6s','Tc8h',[30,0,14]);
  assert.deepEqual(groups(l),[28.62,16.55,.59,54.24]);
});

test('AQ overbet calls contain more unpaired 87 and other high cards combined than one-pair Ax',()=>{
  const l=movement('limp'),id=l.nodeIds[1];
  compare(l,'AsQh','8h7s',[36,0,8],id);
  compare(l,'AsQh','Ks9s',[39,0,5],id);
  const game=compare(l,'AsQh','9h6h',[8,0,36],id);
  assert.equal(game('2s')[1],1);
  compare(l,'Kc7c','Ks9s',[0,0,44],id);
  assert.deepEqual(groups(l),[9.85,28.09,23.65,14.37,14.63]);
});

const links=key=>branchTurnLinks.find(l=>l.id==='branch-turn-links-'+key);
test('the club draw improves six rank outs rather than drawing to a winning flush versus AcJc',()=>{
  const l=links('draw');
  const clubs=compare(l,'KcQc','AcJc',[6,0,38]);
  const hearts=compare(l,'KhQh','AcJc',[4,0,40]);
  assert.equal(clubs('9c')[1],-1);
  assert.equal(hearts('Kc')[1],-1);
  assert.deepEqual(lastPlot(l),[13.64,47.55,8.85,45.16]);
});

test('holding T9 improves equity against Tx but T7 has more equity versus J9',()=>{
  const l=links('pair');
  compare(l,'Td7d','Qs8h',[2,0,42]);
  compare(l,'Td9d','Qs8h',[10,0,34]);
  compare(l,'Td7d','Jc9c',[5,0,39]);
  compare(l,'Td9d','Jc9c',[3,3,38]);
  assert.deepEqual(lastPlot(l),[41.33,13.55,68.32,12.38]);
});

test('the lower diamond straight has nine wins versus QTo but only one against QT of diamonds',()=>{
  const l=links('low');
  const game=compare(l,'6d5d','QdTd',[1,0,43]);
  compare(l,'6d5d','QcTs',[9,0,35]);
  compare(l,'6s5s','QcTs',[0,0,44]);
  assert.equal(game('7d')[2],8);
  assert.deepEqual(lastPlot(l),[0,2.8,18.2,21.01]);
});

test('a redrawing king takes twelve former chops versus T8 and eleven wins versus QT',()=>{
  const l=links('ten');
  compare(l,'Th8h','KsTc',[0,40,4]);
  compare(l,'Th8h','KdTd',[0,32,12]);
  compare(l,'QsTs','KdTd',[33,0,11]);
  assert.deepEqual(lastPlot(l),[42.06,30.12,90.39,67.41]);
});

test('the high-card hand wants a nine to fold much more often than the made pair',()=>{
  const l=links('ace');
  const g=compare(l,'Ks8s','QcJc',[5,0,39]);
  compare(l,'Ks8s','Qh9h',[7,0,37]);
  compare(l,'Ks9c','Qh9h',[35,6,3]);
  assert.equal(g('Tc')[1],-1);
  assert.deepEqual(lastPlot(l),[8.29,13.63,11.36,78.87]);
});

const paired=key=>branchTurnPaired.find(l=>l.id==='branch-turn-paired-'+key);
test('on QQ66 the ace kicker crosses a price threshold without changing the assumed bettor mix',()=>{
  const l=paired('six');
  compare(l,'7c6c','As8d',[42,2,0]);
  compare(l,'Tc9d','As8d',[6,4,34]);
  assert.deepEqual(lastPlot(l),[15.1,28.57]);
  assert.ok(body(l).includes('假設'));
});

test('on JJ88 a weak full house improves the price available against a mix of KJ and T9',()=>{
  const l=paired('jack');
  compare(l,'Tc9d','Ad6s',[14,4,26]);
  compare(l,'KcJs','Ad6s',[44,0,0]);
  compare(l,'Tc9d','As8s',[0,2,42]);
  compare(l,'KcJs','As8s',[43,0,1]);
  compare(l,'Js8c','As8s',[44,0,0]);
  assert.deepEqual(lastPlot(l),[39.29,23.81]);
  assert.ok(body(l).includes('假設'));
});

test('the low heart saves one loss versus a higher heart but converts five chops against A8',()=>{
  const l=paired('kicker');
  compare(l,'Ac5d','7h6c',[33,0,11]);
  compare(l,'Ac5h','7h6c',[34,0,10]);
  compare(l,'Ac5d','As8d',[0,22,22]);
  compare(l,'Ac5h','As8d',[9,17,18]);
  assert.deepEqual(lastPlot(l),[92.32,33.97,93.89,45.97]);
});

test('the same ten gives the villain a straight, or ours instead with KQ',()=>{
  const l=paired('heart');
  const win=compare(l,'KhQd','Qs9c',[38,4,2]);
  const loss=compare(l,'QdTh','Qs9c',[14,27,3]);
  assert.deepEqual([win('Tc')[2],loss('Tc')[4]],[4,4]);
  assert.deepEqual(lastPlot(l),[90.48,15.6,61.5,12.4]);
});

test('under a fixed passive river the same extra A6 call hurts 77 but rewards 99',()=>{
  const l=paired('pair');
  compare(l,'7s7d','As6c',[2,4,38]);
  compare(l,'9s9c','As6c',[39,2,3]);
  compare(l,'9s9c','8s5c',[4,0,40]);
  assert.deepEqual(lastPlot(l),[-6.74,1.04]);
  assert.ok(body(l).includes('假設'));
});

const draws=key=>branchTurnDraws.find(l=>l.id==='branch-turn-draws-'+key);
test('versus the same two hand classes AA improves on JJ by changing how often each is encountered',()=>{
  const l=draws('jacks');
  const small=compare(l,'JsJc','Ah4h',[9,0,35]);
  const big=compare(l,'JsJc','6d4s',[10,0,34]);
  assert.deepEqual([small,big].map(g=>g('2h')[1]),[-1,1]);
  compare(l,'AsAc','Ah4h',[0,3,41]);
  assert.deepEqual(lastPlot(l),[90.37,22.41,84.44,1.02]);
  assert.ok(body(l).includes('假設'));
});

test('a naked draw has more equity against one pair but less against unpaired hands',()=>{
  const l=draws('diamond');
  compare(l,'Qd2d','6d4c',[31,0,13]);
  compare(l,'6s4s','6d4c',[0,44,0]);
  compare(l,'6s4s','Jh8c',[6,0,38]);
  assert.deepEqual(lastPlot(l),[35.85,5.85,26.45,15.57]);
});

test('a check-back with K6 on Kh is not representative of all unblocked top pairs',()=>{
  const l=draws('wheel'),id=l.nodeIds[1];
  compare(l,'Jh8h','Ac4c',[9,0,35],id);
  compare(l,'Jh8h','Ah4h',[0,0,44],id);
  compare(l,'6d4s','Ah4h',[33,2,9],id);
  assert.deepEqual(lastPlot(l),[51.7,48.24,69.66]);
});

test('on Ts an ordinary high hand may crack the weaker straight and lose to the draw',()=>{
  const l=draws('exchange');
  const straight=compare(l,'8s6s','Qc8c',[37,3,4]);
  const draw=compare(l,'KdQh','Qc8c',[37,0,7]);
  assert.deepEqual([straight,draw].map(g=>g('Jh')[1]),[-1,1]);
  assert.deepEqual(lastPlot(l),[95.93,3.41,20.19,6.82]);
});

test('86 hearts can have more winners than J8 against QJ hearts while trailing versus BB straights',()=>{
  const l=draws('straight');
  compare(l,'Jd8c','QhJh',[30,0,14]);
  const draw=compare(l,'8h6h','QhJh',[33,0,11]);
  assert.deepEqual(['5h','Th'].map(c=>draw(c)[2]),[8,8]);
  assert.deepEqual(lastPlot(l),[49.47,95.59,22.46,60.23]);
});

test('JT has four additional clean eights against KT, three ties versus J8 and three wins versus 86',()=>{
  const l=draws('ten'),id=l.nodeIds[1];
  compare(l,'QdTd','KdTh',[3,0,41],id);
  compare(l,'JdTd','KdTh',[7,0,37],id);
  compare(l,'JdTd','Jc8s',[0,3,41],id);
  compare(l,'JdTd','8s6s',[3,0,41],id);
  assert.deepEqual(lastPlot(l),[59.43,0,61.6,5.49]);
});

const wheel=key=>branchTurnWheel.find(l=>l.id==='branch-turn-wheel-'+key);
test('a pocket pair can still outdraw A6 because the full house uses three sixes',()=>{
  const l=wheel('lead');
  const g=compare(l,'As6h','8d8c',[42,0,2]);
  compare(l,'As6h','Ah8d',[43,1,0]);
  compare(l,'6h5d','Ah8d',[42,0,2]);
  compare(l,'5h3h','Ah8d',[4,0,40]);
  assert.equal(g('8h')[1],-1);
  assert.deepEqual(lastPlot(l),[95.45,95.64,98.86,96.7]);
});

test('the weighted 53 contribution to the check-down difference is only about one hundredth of a big blind',()=>{
  const l=wheel('straight');
  compare(l,'7h5h','5d3c',[14,0,30]);
  compare(l,'8h5h','5d3c',[12,2,30]);
  compare(l,'7h5h','Ah9h',[6,0,38]);
  assert.deepEqual(lastPlot(l),[.134,.124]);
});

test('one diamond cannot win the diamond ten versus 65 of diamonds',()=>{
  const l=wheel('diamond');
  const flush=compare(l,'QdJd','6d5d',[16,0,28]);
  const single=compare(l,'QdJh','6d5d',[8,0,36]);
  compare(l,'Td9d','6d5d',[13,0,31]);
  assert.equal(flush('Td')[2],8);
  assert.equal(single('Td')[1],-1);
  assert.deepEqual(lastPlot(l),[43.45,24.3,31.59]);
});

test('isolating the response to 14.9bb preserves the rare jam fold and changes the T8 estimate more than J8',()=>{
  const l=wheel('club');
  compare(l,'Jd8h','As8d',[0,0,44]);
  compare(l,'Td8h','As8d',[4,0,40]);
  compare(l,'Jd8h','5d3c',[34,0,10]);
  assert.deepEqual(lastPlot(l),[1.436,1.427,2.628,2.997]);
  assert.ok(body(l).includes('假設'));
});

const seated=key=>seatedSeven.find(l=>l.id==='seated-turn-'+key);
test('KQ folds the flop every time without a club, and almost always folds the same price after a free turn',()=>{
  const l=seated('button'),id=l.nodeIds[1];
  const a=compare(l,'AdTc','KhQs',[40,0,4],id);
  const b=compare(l,'Ah9d','KhQs',[34,4,6],id);
  const c=compare(l,'AdTc','KhQc',[31,0,13],id);
  compare(l,'Ah9d','KhQc',[27,3,14],id);
  assert.deepEqual([a('8c')[1],b('8c')[1],c('8c')[1]],[1,0,-1]);
  assert.deepEqual(lastPlot(l),[100,99.8,.2,0]);
  assert.ok(!body(l).includes('翻牌若面對 3.8bb，卻有 99.8% 會棄'));
});

test('the club queen appears much more often in a barrel than in a uniform deal of queens',()=>{
  const l=seated('ace-ten');
  compare(l,'AdTd','QsQh',[7,0,37]);
  compare(l,'AdTd','QsQc',[5,0,39]);
  compare(l,'AdTc','QsQh',[14,0,30]);
  compare(l,'AdTc','QsQc',[5,0,39]);
  compare(l,'AcTd','QsQh',[15,0,29]);
  compare(l,'AcTd','QsQc',[14,0,30]);
  const qq=jointDeal(l.spectrum).find(p=>p.pos==='BTN').rows.filter(r=>r.key==='QQ');
  const mass=rs=>rs.reduce((s,r)=>s+r.reach,0);
  const withClub=mass(qq.filter(r=>r.combo.includes('Qc')))/mass(qq);
  assert.equal(+(100*withClub).toFixed(1),88.5);
  assert.deepEqual(lastPlot(l),[[7,5],[14,5],[15,14]].map(([x,y])=>
    +(100*((1-withClub)*x+withClub*y)/44).toFixed(2)));
});

const cutoff=key=>seatedCutoff.find(l=>l.id==='seated-turn-'+key);
test('moving the club to the ace removes more calls than just the flushes in the 4bet pot',()=>{
  const l=cutoff('ace-queen');
  const q=compare(l,'AhQc','KsKc',[2,3,39]);
  const a=compare(l,'AcQh','KsKc',[11,3,30]);
  for(const hero of ['AhQc','AcQh'])compare(l,hero,'9d8d',[9,2,33]);
  assert.deepEqual([q('8c')[1],a('8c')[1]],[-1,1]);
  assert.deepEqual(lastPlot(l),[1.05,6.03,2.92,2.64]);
});

test('adding equal mass of AQ or AT to the jam can move Q9 to opposite sides of the calling price',()=>{
  const l=cutoff('queen-nine');
  const q=compare(l,'Qd9d','AcQh',[29,3,12]);
  const t=compare(l,'Qd9d','AcTd',[27,0,17]);
  compare(l,'Kh9h','AcQh',[27,3,14]);
  assert.deepEqual([q('8d')[1],t('8d')[1]],[0,-1]);
  const mass=(id,c)=>jointDeal(id).find(p=>p.pos==='CO').rows.find(r=>r.combo===c).reach;
  for(const c of ['AcQh','AcTd'])assert.ok(mass(nodes[l.spectrum].parent,c)-mass(l.spectrum,c)>.024);
  assert.ok(mass(l.spectrum,'AcTd')<.005);
  assert.deepEqual(lastPlot(l),[-.208,.022,-.024]);
});

const blind=key=>seatedBlind.find(l=>l.id==='seated-turn-'+key);
test('a higher kicker does not remove any AK from the LJ barrel but restores AJ',()=>{
  const l=blind('ace-jack'),id=l.nodeIds[8];
  const j=compare(l,'AhJh','AsJd',[0,44,0],id);
  const q=compare(l,'AhQh','AsJd',[41,0,3],id);
  for(const h of ['AhJh','AhQh'])compare(l,h,'AsKs',[3,0,41],id);
  assert.deepEqual([j('Js')[1],q('Js')[1]],[0,-1]);
  assert.deepEqual(lastPlot(l),[.536,.536,.089,.139]);
});

test('the nut flush wins all 44 rivers against every live LJ barrel, but the straight does not',()=>{
  const l=blind('straight'),id=l.nodeIds[7];
  compare(l,'9d8d','KsKc',[33,2,9],id);
  compare(l,'8h7h','KsKh',[41,3,0],id);
  compare(l,'AcQc','KsKc',[44,0,0],id);
  const live=jointDeal(id).find(p=>p.pos==='LJ').rows.filter(r=>!r.combo.includes('Ac')&&!r.combo.includes('Qc'));
  assert.equal(live.length,85);
  for(const {combo} of live)assert.ok(riverOutcomes(nodes[id].board,'AcQc',combo).every(r=>r.result===1),combo);
  assert.deepEqual(lastPlot(l),[25.71,21.67]);
});
