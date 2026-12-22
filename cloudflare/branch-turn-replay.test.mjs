import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {jointDeal} from './study/deal-mass.js';
import {riverData} from './study/river-study.js';
import {branchTurnKings} from './study/content/turn/branch-turn-kings.js';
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
test('the queen kicker pays on quad kings only when the river does not force a split',()=>{
  const l=kings('nuts');
  compare(l,'Ac8d','QhJd',[41,3,0]);
  compare(l,'AdAc','QhJd',[42,2,0]);
  compare(l,'AcQd','As6s',[0,44,0]);
  assert.deepEqual(lastPlot(l),[2.52,2.12,2.86]);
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
