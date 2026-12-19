import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {studyText} from './study/documents.js';

test('a shared spot narrates actual positions without leaking the solver action encoding',()=>{
  const doc=studyText('/study/spot/d30-CO-SB-2/66').replace(/https:\/\/\S+/g,'');
  assert.doesNotMatch(doc,/F-F-|RAI|R7\.5|MTTGeneral/);
  assert.match(doc,/CO 開到 2\.1bb/);
  assert.match(doc,/BTN 棄牌/);
  assert.match(doc,/輪到 SB/);
});

test('replay is still on the player whose range is being evaluated, even on a later street',async()=>{
  const {replay,events,historyText}=await import('./study/notation.js');
  for(const [key,n] of Object.entries(nodes)){
    const {next,board}=replay(n);
    assert.equal(next,n.actor,key);
    assert.equal(board,n.board,key);
  }
  const actions=events(nodes['xr-2h']);
  assert.deepEqual(actions.slice(-4).map(a=>[a.seat,a.verb]),[['BB','過牌'],['BTN','下注 1.9bb'],['BB','加到 7.1bb'],['BTN','跟注']]);
  assert.match(historyText(nodes['xr-2h']),/7🔷6☘️5☘️.*2❤️.*輪到 BB/);
  assert.match(historyText(nodes['ai30-BTN-sq-jam']),/SB 全下.*CO 棄牌/);
});

test('a turn replay reveals the raiser, then the call, without exposing the turn card early',async()=>{
  const {sceneAt}=await import('./study/table.js');
  const n=nodes['xr-2h'];
  const start=sceneAt(n,0);
  assert.equal(start.board,'');
  assert.equal(start.actor,'UTG');
  const raise=sceneAt(n,start.count-2);
  assert.equal(raise.board,'7d6c5c');
  assert.equal(raise.seats.find(s=>s.name==='BB').action.code,'R7.1');
  assert.equal(raise.actor,'BTN');
  assert.equal(sceneAt(n,start.count-1).board,'7d6c5c');
  assert.equal(sceneAt(n,start.count).board,'7d6c5c2h');
});

test('a caller is kept live across the squeeze, with a player waiting behind',async()=>{
  const {sceneAt}=await import('./study/table.js');
  const scene=sceneAt(nodes['as30-SB-sq']);
  assert.equal(scene.actor,'SB');
  assert.deepEqual(scene.seats.filter(s=>!s.out).map(s=>s.name),['CO','BTN','SB','BB']);
  assert.equal(scene.seats.find(s=>s.name==='BTN').action.verb,'跟注');
  assert.equal(scene.seats.find(s=>s.name==='BB').action,undefined);
});

test('table menus distinguish otherwise identical positions when a raise size, stack or previous street differs',async()=>{
  const {tableChoices}=await import('./study/table.js');
  const {library}=await import('./study/catalog.js');
  for(const lesson of library){
    const all=lesson.nodeIds?.map(k=>nodes[k])??[];
    if(all.length<=1)continue;
    const labels=tableChoices(all);
    assert.equal(labels.length,all.length,lesson.id);
    assert.equal(new Set(labels).size,new Set(all.map(n=>n.url)).size,lesson.id);
    for(const label of labels)assert.doesNotMatch(label,/undefined|F-F-|RAI|R\d|\b[A-Z2-9][sdch][A-Z2-9][sdch]/);
  }
});

test('four-color suits survive article sharing, rendered board selection and hand lookup',async()=>{
  const {boardText}=await import('./study/notation.js');
  assert.equal(boardText('AsKdQhJc'),'A♠️K🔷Q❤️J☘️');
  assert.ok(studyText('/study/board/7d6c5c').includes('7🔷 6☘️ 5☘️'));
  const {library}=await import('./study/catalog.js');
  for(const {id} of library){
    const doc=studyText('/study/lesson/'+id);
    assert.doesNotMatch(doc,/[♦♥♣]|[♠❤☘](?!\uFE0F)|\uFE0F\uFE0F/u,id);
  }
});

test('search understands copied cards, compact solver notation and plain ranks',async()=>{
  const {matching}=await import('./study/learning.js');
  const l={title:'A♠️K🔷 走到轉牌',nodeIds:['example'],tags:[]};
  const pool={example:{board:'7d6c5c2h'}};
  for(const q of ['AsKd','A♠K♦','A♠️K🔷','7🔷6☘️5☘️2❤️','7652']){
    assert.ok(matching(l,pool,{query:q}),q);
  }
  assert.ok(!matching(l,pool,{query:'7🔷6❤️5☘️'}));
});
