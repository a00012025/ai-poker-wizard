import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {suitTrace,suitComparison} from './study/suit-trail.js';

test('comparing Q8s keeps suit frequencies and the EV of the same two actions, regardless of suit order',()=>{
  const view=suitComparison('xr-call','Q8s','BTN','8cQc');
  assert.equal(view.current.combo,'Qc8c');
  assert.equal(view.peer.combo,'Qs8s');
  assert.equal(view.current.equity,.579);
  assert.equal(view.current.freq[view.first],.99);
  assert.equal(view.peer.freq[view.second],1);
  assert.equal(nodes['xr-call'].actions[view.first].code,'RAI');
  assert.equal(nodes['xr-call'].actions[view.second].code,'C');
  assert.equal(view.currentGap,.01222);
  assert.equal(view.peerGap,-1.14083);
  const group=suitComparison('xr-call','Q8s','BTN');
  assert.deepEqual([group.current.combo,group.peer.combo],['Qc8c','Qs8s']);
  assert.equal(group.pinned,false);
  assert.equal(view.pinned,true);
});

test('a checked turn never substitutes the other side, a different hand or the class average',()=>{
  const other=suitComparison('xr-call','Q8s','BB','Qc8c');
  assert.equal(other.reason,'opponent');
  assert.equal(other.current,null);
  assert.equal(other.actor,'BTN');
  assert.equal(suitComparison('xr-9c-X','Q8s','BTN','Qc8c').current,null);
  assert.equal(suitComparison('xr-call','Q9s','BTN','Qc8c').current,null);
  assert.equal(suitComparison('c30-CO','Q8s','CO'),null);
  assert.equal(suitTrace('c30-CO','Qc8c'),null);
});

test('keep the actor across check-raise and deal, explaining a 1% call below the next sample cutoff',()=>{
  const view=suitTrace('xr-call','Qc8c');
  assert.equal(view.previous.id,'c30-BTN-7d6c5c-X');
  assert.equal(view.previous.path,'equity/c30-BTN-7d6c5c-X/Q8s/80/curve/0/Qc8c');
  assert.equal(view.previous.row.freq[view.previous.index],.281);
  const checks=view.next.filter(s=>nodes[s.id].line[2]==='X');
  assert.deepEqual(checks.map(s=>s.id).sort(),['xr-2h-X','xr-9c-X','xr-Kd-X']);
  const shoves=view.next.filter(s=>nodes[s.id].line[2]==='RAI');
  assert.deepEqual(shoves.map(s=>s.id).sort(),['xr-2h-vs-RAI','xr-Kd-vs-RAI']);
  for(const step of view.next){
    assert.equal(nodes[step.id].actor,'BTN');
    assert.equal(nodes[step.id].parent,'xr-'+step.card);
    assert.equal(step.path,null);
    assert.equal(step.reason,'thin');
    assert.equal(step.freq,.01);
    assert.ok(Math.abs(step.estimate-.00281)<1e-8);
  }
  const x=view.next.find(s=>s.id==='xr-9c-X');
  assert.equal(x.label,'BTN 跟注 → 轉牌 9☘️ → BB 過牌');
  const back=suitTrace(x.id,'Qc8c');
  assert.equal(back.previous.id,'xr-call');
  assert.equal(back.previous.path,'equity/xr-call/Q8s/80/curve/0/Qc8c');
  assert.equal(back.previous.reason,'thin');
});

test('a legal hand follows only its own branch, and a card on the board never gets a destination',()=>{
  const {next}=suitTrace('xr-call','Qs8s');
  for(const [card,eq] of [['Kd',.264],['2h',.284]]){
    const id='xr-'+card+'-vs-RAI';
    const shove=next.find(s=>s.id===id);
    assert.equal(shove.path,'equity/'+id+'/Q8s/80/curve/0/Qs8s');
    assert.equal(shove.row.equity,eq);
    assert.equal(shove.freq,1);
  }
  const x=next.find(s=>s.id==='xr-9c-X');
  assert.equal(x.path,'equity/xr-9c-X/Q8s/80/curve/0/Qs8s');
  assert.equal(x.row.equity,.691);
  assert.equal(x.row.freq[2],.677);
  const bad=suitTrace('xr-call','Td9c').next.find(s=>s.id==='xr-9c-X');
  assert.equal(bad.reason,'board');
  assert.equal(bad.path,null);
  assert.equal(bad.card,'9c');
  const bb=suitTrace('c30-BTN-7d6c5c-XB','As7c');
  assert.equal(bb.next.length,6);
  for(const move of bb.next)assert.equal(nodes[move.id].actor,'BB');
  assert.deepEqual([...new Set(bb.next.map(m=>m.freq))].sort(),[0]);
});

test('position can reverse two choices even with half a percentage point between the equities',()=>{
  const a=suitComparison('c30-BTN-7d6c5c-XB','A7o','BB','As7c');
  const b=suitComparison('c30-LJ-7d6c5c-XB','A7o','BB','As7c');
  assert.equal(a.current.freq[a.first],.998);
  assert.equal(b.current.freq[b.first],.993);
  assert.equal(nodes['c30-BTN-7d6c5c-XB'].actions[a.first].code,'RAI');
  assert.equal(nodes['c30-LJ-7d6c5c-XB'].actions[b.first].code,'C');
});

test('the public document carries the decision, a comparable suit, the cost and why a missing turn cannot be followed',async()=>{
  const {studyText}=await import('./study/documents.js');
  const base='/study/equity/';
  const html=studyText(base+'xr-call/Q8s/80/curve/0/Qc8c');
  assert.match(html,/Q☘️8☘️.*57\.9%/);
  assert.match(html,/Q♠️8♠️.*37\.1%/);
  assert.match(html,/9\.34244/);
  assert.match(html,/9\.33022/);
  assert.match(html,/0\.01222bb/);
  assert.match(html,/1\.14083bb/);
  assert.match(html,/0\.281%.*0\.5%/);
  assert.doesNotMatch(html,/\/xr-9c-X\/Q8s\/80\/curve\/0\/Qc8c\.md/);
  const other=studyText(base+'xr-call/Q8s/80/curve/1/Qc8c');
  assert.match(other,/輪到 BTN/);
  assert.doesNotMatch(other,/9\.34244/);
  const gone=studyText(base+'xr-9c-X/Q8s/80/curve/0/Qc8c');
  assert.match(gone,/0\.281%.*0\.5%/);
  assert.match(gone,/xr-call\/Q8s\/80\/curve\/0\/Qc8c\.md/);
  const to=studyText(base+'xr-call/Q8s/80/curve/0/Qs8s');
  assert.match(to,/xr-9c-X\/Q8s\/80\/curve\/0\/Qs8s\.md/);
});

test('the postflop curriculum links to the full seven-lesson series and preserves the first suit in its tool',async()=>{
  const {tracks}=await import('./study/catalog.js');
  const {followUps}=await import('./study/content/core/index.js');
  const {suitlineLessons}=await import('./study/content/flop/suitline-lessons.js');
  const {lessonEquity}=await import('./study/equity-lines.js');
  const topic=tracks.find(t=>t.list.includes(suitlineLessons[0]));
  assert.ok(topic);
  assert.deepEqual(topic.list.map(l=>l.id),suitlineLessons.map(l=>l.id));
  assert.ok(followUps.turn_xrc.includes('suitline-queen-eight'));
  for(const lesson of topic.list){
    const point=lesson.sections.find(s=>s.followCombo).followCombo;
    assert.equal(lessonEquity(lesson).at(-1),point);
  }
});
