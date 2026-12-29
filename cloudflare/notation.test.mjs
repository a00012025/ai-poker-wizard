import {exampleId} from './study/course/library.js';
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

test('PKO 決賽桌 12bb 的 BTN 比較同一組碼量，選單指出 4bb 已棄牌還是在盲位',async()=>{
  const {tableChoices}=await import('./study/table.js');
  const rows=['f17572-BTN','f17578-BTN'].map(k=>nodes[k]);
  const labels=tableChoices(rows);
  assert.match(labels[0],/CO 4bb/);
  assert.match(labels[1],/BB 4bb/);
  assert.deepEqual(tableChoices([...rows].reverse()).reverse(),labels);
});

test('rotations identify the large stack that moved even when both blinds and the action match',async()=>{
  const {tableChoices}=await import('./study/table.js');
  const rotations=['t1053','t1377','t1560'];
  for(const [spot,top,tables] of [
    ['BTN',160,rotations],['BB-BTN',160,rotations.slice(1)],
    ['BTN-BB3-jam',160,rotations],['SB',24,['f17464','f17465']],
  ]){
    const rows=tables.map(key=>nodes[key+'-'+spot]);
    const labels=tableChoices(rows);
    for(const [i,n] of rows.entries()){
      const seat=n.positions[n.stacks.indexOf(top)];
      assert.ok(labels[i].includes(seat+' '+top+'bb'),labels[i]);
      if(spot.endsWith('jam'))assert.match(labels[i],/BB 全下/);
      assert.doesNotMatch(labels[i],/https?:|MTT|[0-9]{4,}/);
    }
  }
});

test('same-depth ChipEV books, ordinary ICM and bounty decisions have readable names independent of menu order',async()=>{
  const {tableChoices}=await import('./study/table.js');
  const rows=['c20-BTN','s17636-BTN','t17636-BTN','k17128-BTN'].map(k=>nodes[k]);
  const names=tableChoices(rows);
  for(const [i,mode] of [/Chip EV.*Multi Size/,/Chip EV.*Single Size/,/ICM/,/PKO/].entries()){
    assert.match(names[i],mode);
    assert.ok(names[i].includes(rows[i].actor+' '+rows[i].depth+'bb'));
  }
  assert.deepEqual(tableChoices([...rows].reverse()).reverse(),names);
});

test('same turn and check show the key flop action without repeating an entire identical preflop line',async()=>{
  const {tableChoices}=await import('./study/table.js');
  const names=tableChoices(['xx-2h-X','c30-BTN-7d6c5c2h-X','xr-2h-X'].map(k=>nodes[k]));
  assert.match(names[0],/BTN 過牌/);
  assert.match(names[1],/BTN 下注 1\.9bb/);
  assert.match(names[2],/BB 加到 7\.1bb/);
  for(const name of names)assert.doesNotMatch(name,/開到 2\.1bb/);
});

test('the changing card or seat is visible before details shared by every option',async()=>{
  const {tableChoices}=await import('./study/table.js');
  const {boardText}=await import('./study/notation.js');
  const turns=['xr-2h-X','xr-9c-X'].map(k=>nodes[k]);
  for(const [i,name] of tableChoices(turns).entries()){
    assert.ok(name.includes(boardText(turns[i].board)),name);
    assert.ok(!name.includes('BB 過牌')||name.indexOf(boardText(turns[i].board))<name.indexOf('BB 過牌'),name);
  }
  const rotations=['f17464-SB','f17131-SB','f17465-SB','f17132-SB'].map(k=>nodes[k]);
  for(const [i,name] of tableChoices(rotations).entries()){
    assert.ok(name.includes(rotations[i].mode)&&name.includes(i<2?'UTG 24bb':'HJ 24bb'),name);
    assert.ok(!name.includes('決賽桌')||name.indexOf('24bb')<name.indexOf('決賽桌'),name);
  }
});

test('four-color suits survive article sharing, rendered board selection and hand lookup',async()=>{
  const {boardText}=await import('./study/notation.js');
  assert.equal(boardText('AsKdQhJc'),'A♠️K🔷Q❤️J☘️');
  assert.ok(studyText('/study/board/7d6c5c').includes('7🔷 6☘️ 5☘️'));
  const {library}=await import('./study/catalog.js');
  for(const {id} of library){
    const doc=studyText('/study/lesson/'+exampleId(id));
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

test('較多籌碼的一方推到對手的碼量，範圍圖、重播和文字區分本人和對手的全下',async()=>{
  const {historyText}=await import('./study/notation.js');
  const {actionLabel}=await import('./study/evidence.js');
  const {sceneAt,tableMarkup}=await import('./study/table.js');
  const sb=nodes['bp25-C-R3.25'],bb=nodes['bp25-C-R3.25-R34'];
  assert.equal(sb.actor,'SB');
  assert.equal(actionLabel(sb.actions.find(a=>a.code==='R34'),sb),'全下有效籌碼 34bb');
  assert.match(historyText(bb),/SB 全下有效籌碼 34bb/);
  const seat=sceneAt(bb).seats.find(s=>s.name==='SB');
  assert.equal(seat.behind,2);
  assert.equal(seat.action.jam,true);
  assert.ok(tableMarkup([bb]).includes('推到34bb'));
  const open=nodes['i25a-BB-UTG'];
  assert.equal(actionLabel(open.actions.find(a=>a.code==='R22'),open),'全下有效籌碼 22bb');
  assert.equal(actionLabel({code:'R34',jam:true},open),'全下到 34bb');
});
