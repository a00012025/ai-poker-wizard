import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {readerData} from './study/reader.js';
import {studyText} from './study/documents.js';
import {equityPath} from './study/equity-lines.js';
import nodes from './study/data.js';
import decisions from './study/suit-decisions.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};
import {riverOutcomes} from './study/runout.js';

const co='srp50-co-bb-Ks7d2h-X-X-',utg='srp80-utg-bb-Ks7d2h-X-X-';
const button='c50-BTN-Ks7d2h-X-X-9c-X';
const entry=id=>{
  assert.ok(articleById.has(id),id);
  return articleById.get(id);
};
const chart=(id,section)=>entry(id).lesson.sections[section].chart.rows.map(([,v])=>v);
const pool=(id,seat)=>JSON.parse(deals[id].players[seat].rows);
const percent=v=>+(v*100).toFixed(2);

test('the K72 check-through sequence keeps its exact card, role, turn and price in print and on screen',()=>{
  for(const [name,id,combo,reply] of [
    ['core-turn-king-probe',co+'9c','KdTh'],
    ['core-turn-king-queens',utg+'9c-X','QsQh'],
    ['king-check-nines',utg+'9c','9s9h'],
    ['king-check-sets',co+'9c','7s7h'],
    ['king-check-wheel',co+'Ac','4s3s'],
    ['king-check-tens',co+'9c-X','TdTc'],
    ['king-check-price',button,'TdTc',button+'-vs-R7p6'],
    ['king-check-tail',co+'Ac-X','6c5c']
  ]){
    const {lesson,chapter,unit}=entry(name);
    if(name.startsWith('core-'))assert.equal(unit.topic,'turn_xx');
    else assert.equal(chapter.route,'turn');
    const {lesson:{nodeIds,spectrum},rivers}=readerData(lesson);
    assert.deepEqual([nodeIds[0],spectrum[0],spectrum[5],lesson.replyStudy?.id],[id,id,combo,reply]);
    assert.ok(JSON.parse(decisions[id].rows).some(([c])=>c===combo));
    const doc=studyText('/study/lesson/'+name);
    assert.ok(doc.includes('/study/'+equityPath(...spectrum)));
    for(const ref of nodeIds){
      const node=nodes[ref];
      assert.equal(node.mode,'ChipEV');
      if(node.street==='turn')assert.equal(node.line[1],'X-X');
      assert.ok(node.hands[lesson.focusByNode?.[ref]??lesson.focus]?.reach>0,name+' '+ref);
    }
    assert.ok(rivers?.length);
    for(const game of rivers){
      assert.equal(game.board,nodes[id].board);
      for(const [i,seat] of game.seats.entries()){
        const actual=pool(id,seat);
        for(const hand of game.hands[i])assert.ok(actual.some(([c])=>c===hand),name+' '+seat+' '+hand);
      }
    }
  }
});

function wins(name){
  const {board,hands:[first,second]}=entry(name).lesson.sections.find(s=>s.riverStudy).riverStudy;
  return first.map(h=>second.map(v=>riverOutcomes(board,h,v).filter(o=>o.result>0).length));
}

test('a T can take away a straight out on the 9 but does not keep a king in top pair on the ace',()=>{
  const id='core-turn-king-probe';
  assert.deepEqual(chart(id,1),[15,94.9,19.8,99.6]);
  assert.deepEqual(wins(id),[[41,41,43],[41,40,42]]);
});

test('one UTG strategy row must never stand in for the other 192 or 181 weighted combinations',()=>{
  const id='core-turn-king-queens';
  const turns=['9c','Ac'].map(turn=>utg+turn+'-X');
  const denominator=turns.map(k=>pool(k,'UTG'));
  assert.deepEqual(denominator.map(rows=>rows.length),[193,182]);
  assert.deepEqual(turns.map(k=>JSON.parse(decisions[k].rows).map(([c])=>c)),[['QsQh'],['QsQh']]);
  assert.deepEqual(chart(id,1),denominator.map(rows=>percent(rows.find(([c])=>c==='QsQh')[1]/rows.reduce((s,[,w])=>s+w,0))));
  assert.deepEqual(chart(id,2),[81.68,71.33,48.21,92.13,64.61,70.13]);
  assert.deepEqual(chart(id,4),[.00041,.00027]);
  assert.ok(!entry(id).lesson.replyStudy);
});

test('a flop flat is still weighted after the turn 9 removes half the available pairs',()=>{
  const id='king-check-nines';
  assert.deepEqual(chart(id,0),[98.2,.2,0,100,36,13]);
  assert.deepEqual(chart(id,1),[3,.006,0]);
  assert.deepEqual(wins(id),[[42,44,1],[42,44,1]]);
});

test('holding sevens removes both suited 97s, but not the four winning rivers of K9',()=>{
  const id='king-check-sets';
  assert.deepEqual(chart(id,2),[1.78,5.69,.85,.16]);
  assert.deepEqual(wins(id),[[40,40,1],[40,40,1]]);
});

test('T in the opener’s hand removes a Broadway out, while a wheel needs a different rank',()=>{
  assert.deepEqual(wins('king-check-wheel'),[[4,4,4],[4,3,10],[4,4,10],[0,0,0]]);
});

test('broadway gutters can pair their way past tens and still lose to queens',()=>{
  assert.deepEqual(chart('king-check-tens',0),[82.23,82.89]);
  assert.deepEqual(wins('king-check-tens'),[[36,33,38,39],[40,38,41,39]]);
});

test('the 50bb response is against BTN’s 7.6bb wager, with cards in TdTc removed',()=>{
  const id='king-check-price';
  const facing=entry(id).lesson.replyStudy.id;
  const {actor,board,line,pot,parent}=nodes[facing];
  assert.deepEqual([actor,nodes[parent].actor,pot,line],['BB','BTN',13.7,['F-F-F-F-F-R2.3-F-C','X-X','X-R7.6']]);
  assert.deepEqual(chart(id,0),[1.97,.54,2.16,-.97]);
  const examples=['TdTc','Kd8c','9s7h'];
  for(const c of examples)assert.ok(pool(facing,'BTN').some(([h])=>h===c));
  assert.deepEqual(['Ah6h','QdJh'].map(c=>examples.map(v=>
    riverOutcomes(board,c,v).filter(o=>o.result>0).length)),[[3,3,0],[8,4,4]]);
  assert.deepEqual(chart(id,1),[67.51,29.11,3.38]);
  assert.deepEqual(chart(id,2),[94.09,69.72,41.58]);
  assert.deepEqual(wins(id),[[41,36,39,39,2],[41,40,39,39,2]]);
});

// Reconstruct the low-equity tail from legal pairs, including hands below the
// strategy display cutoff. A one-seat histogram weights the examples differently.
test('equal mean equities after the BB check hide substantially different tails',()=>{
  const id='king-check-tail';
  const expected=['9c','Ac'].map(turn=>{
    const scene=co+turn+'-X',bb=pool(scene,'BB');
    let total=0,tail=0;
    for(const [h,w,e] of pool(scene,'CO')){
      const [a,b]=h.match(/../g);
      for(const [v,t] of bb){
        if(v.includes(a)||v.includes(b))continue;
        total+=w*t;
        if(e<.25)tail+=w*t;
      }
    }
    return percent(tail/total);
  });
  assert.deepEqual(chart(id,0),[56.67,56.7]);
  assert.deepEqual(chart(id,1),expected);
  assert.deepEqual(wins(id),[[0,3,6],[4,38,38],[4,38,38]]);
});
