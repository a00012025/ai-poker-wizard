import {test} from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {sceneAt,tableMarkup} from './study/table.js';

test('the replay caption keeps spades readable against the dark table',()=>{
  const markup=tableMarkup([nodes['c30-BTN-Ad6s2h-X']]);
  assert.match(markup,/table-line[^>]*>[^\n]*class="spade">♠️/);
});

test('a check-raise only charges BTN the missing 5.2bb and collecting the pot never adds a second payment',()=>{
  const n=nodes['xr-2h'];
  const raised=sceneAt(n,8);
  assert.equal(raised.pot,14.7);
  assert.equal(raised.seats.find(s=>s.name==='BB').paid,7.1);
  assert.equal(sceneAt(n,9).pot,19.9);
  const turn=sceneAt(n,10);
  assert.equal(turn.pot,19.9);
  assert.ok(turn.seats.every(s=>s.paid===0));
  assert.equal(turn.seats.find(s=>s.name==='BTN').behind,20.8);
});

test('the pot accounts for dead money, posted blinds and all-in contributions on prior streets',()=>{
  for(const [id,n] of Object.entries(nodes)){
    assert.equal(sceneAt(n).pot,n.pot,id);
  }
  assert.equal(sceneAt(nodes['bc80-C-R3.5-R11-R25-RAI'],1).pot,2.5);
  assert.equal(sceneAt(nodes['bc80-C-R3.5-R11-R25-RAI'],2).pot,3);
  assert.equal(sceneAt(nodes['f80-co-btn-7d6c5c-9c-B']).seats.find(s=>s.name==='CO').behind,0);
});

test('a short caller pays only the chips left behind before the next decision',()=>{
  const n={...nodes['c30-UTG'],stacks:[30,8,30,30,30,30,30,30],actor:'LJ',line:['RAI-C','',''],pot:40.5};
  const end=sceneAt(n);
  assert.equal(end.seats[1].paid,8);
  assert.equal(end.seats[1].behind,0);
  assert.equal(end.pot,40.5);
});

test('one slider step can replay a run of folds in seat order without revealing a later card',async()=>{
  const {planReplay}=await import('./study/replay-motion.js');
  const {beats,steps}=planReplay(nodes['xr-2h']);
  assert.deepEqual(beats.slice(0,5).map(b=>b.action.seat),['UTG','UTG+1','LJ','HJ','CO']);
  assert.equal(steps[1].actor,'BTN');
  assert.deepEqual(beats.slice(0,5).map(b=>b.to.seats.filter(s=>s.out).length),[1,2,3,4,5]);
  assert.deepEqual(beats.filter(b=>b.action.deal).map(b=>[b.from.board,b.to.board]),[['','7d6c5c'],['7d6c5c','7d6c5c2h']]);
});
