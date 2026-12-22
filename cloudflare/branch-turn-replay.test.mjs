import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {jointDeal} from './study/deal-mass.js';
import {riverData} from './study/river-study.js';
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
