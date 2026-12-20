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

test('street shortcuts and chip payments use the original decision clock, with no duplicate blinds or calls',async()=>{
  const {planReplay}=await import('./study/replay-motion.js');
  const {potHistory}=await import('./study/pot-history.js');
  const {streets,paid}=potHistory(planReplay(nodes['xr-2h']));
  assert.deepEqual(streets.map(s=>[s.street,s.step,s.pot,s.behind]),[
    [0,0,2.5,null],[1,5,5.7,27.9],[2,10,19.9,20.8]
  ]);
  assert.deepEqual(paid.map(p=>[p.street,p.seat,p.add,p.total,p.step]),[
    [0,'BTN',2.1,4.6,2],[0,'BB',1.1,5.7,4],
    [1,'BTN',1.9,7.6,7],[1,'BB',7.1,14.7,8],[1,'BTN',5.2,19.9,9],
  ]);
  const blind=potHistory(planReplay(nodes['bc80-C-R3.5-R11-R25-RAI']));
  assert.deepEqual(blind.paid.map(p=>p.add),[.5,2.5,10,21.5,69]);
  const open=potHistory(planReplay(nodes['c30-BTN']));
  assert.deepEqual(open.paid,[]);
});

test('pot histories pair the paid amount and street-start effective stack with the decision export',async()=>{
  const {studyText}=await import('./study/documents.js');
  for(const path of ['tree/xr-2h/76s','spot/xr-2h/76s']){
    const md=studyText('/study/'+path);
    assert.match(md,/BTN 跟注.*5\.2bb.*19\.9bb/);
    assert.match(md,/轉牌.*19\.9bb.*20\.8bb.*1\.05/);
    assert.doesNotMatch(md,/翻前.*SPR [\d.]+/);
  }
  assert.doesNotMatch(studyText('/study/spot/c30-UTG/76s'),/SPR|本次投入/);
});

test('the initial article markup places each possible decision maker in the bottom slot before hydration',()=>{
  for(const id of ['c30-UTG','c30-UTG+1','c30-LJ','c30-HJ','c30-CO','c30-BTN','c30-SB','xr-2h']){
    const n=nodes[id];
    const places=[...tableMarkup([n]).matchAll(/<li class="place p(\d)[^>]*>[\s\S]*?<b>([^<]+)<\/b>/g)];
    assert.equal(places.length,8);
    const fixed=places.find(([,slot])=>slot==='5');
    assert.equal(fixed[2],n.actor);
  }
});

test('the opening frame shows only this street, including the capped call and the two dead blinds',()=>{
  const n={...nodes['c30-UTG'],stacks:[30,8,30,30,30,30,30,30],actor:'LJ',line:['RAI-C','',''],pot:40.5};
  const stacks=node=>[...tableMarkup([node]).matchAll(/<i class="wager [^"]*posted" data-paid="([\d.]+)"[^>]*>(.*?)<\/i>/g)]
    .map(([,bb,pile])=>({paid:Number(bb),layers:pile.match(/class="token /g)?.length}));
  const opening=stacks(n);
  assert.deepEqual(opening.map(s=>s.paid),[30,8,.5,1]);
  const heights=opening.sort((a,b)=>a.paid-b.paid).map(s=>s.layers);
  assert.ok(heights.every((h,i)=>h>0&&(!i||h>heights[i-1])));
  assert.deepEqual(stacks(nodes['xr-2h']),[]);
  assert.match(tableMarkup([n]),/UTG\+1<\/b><span>跟到8bb/);
});
