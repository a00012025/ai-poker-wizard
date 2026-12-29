import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import data from './study/equity.json' with {type:'json'};
import selected from './study/selected-flops.json' with {type:'json'};
import {boardText} from './study/notation.js';
import deals from './study/deals.json' with {type:'json'};
import {studyText} from './study/documents.js';
import {equityTrail,orderedPlayers,sceneChoices} from './study/equity-lines.js';

test('fixed seats, physical board, betting line and street decision are independent',()=>{
  const choices=sceneChoices('xx-2h-X');
  const signature=n=>[n.depth,n.line[0]].join('/');
  const main=new Set(Object.entries(data)
    .filter(([id])=>!Object.hasOwn(selected,id)&&data[id].board==='Ad6s2h'&&!data[id].line[1])
    .map(([,n])=>signature(n)));
  assert.equal(main.size,12);
  const expected=new Set([...main,...Object.values(selected).map(signature)]);
  assert.equal(choices.matches.length,expected.size);
  assert.deepEqual(new Set(choices.matches.map(m=>signature(data[m.id]))),expected);
  assert.equal(choices.cards.filter(c=>c.board==='7d6c5c2h').length,1);
  assert.equal(choices.cards.find(c=>c.board==='7d6c5c9c').id,'xx-9c-X');
  assert.equal(choices.cards.find(c=>c.board==='7d6c5c').id,'c30-BTN-7d6c5c');
  assert.equal(choices.matches.find(c=>c.id.startsWith('c20-BTN')).id,'c20-BTN-7d6c5c');
  const lanes=choices.lanes.map(r=>r.id).sort();
  assert.deepEqual(lanes,['c30-BTN-7d6c5c-vs-R1p9-C-2h-X','c30-BTN-7d6c5c2h-X','xr-2h-X','xx-2h-X']);
  for(const {id} of choices.lanes)assert.deepEqual(orderedPlayers(data[id]).map(([pos])=>pos),['BTN','BB']);
  assert.deepEqual(orderedPlayers(data['xr-call']).map(([pos])=>pos),['BTN','BB']);
});

test('selecting a position with a different flop discloses the actual board before switching',()=>{
  for(const id of ['xx-2h-X',...Object.keys(selected)]){
    for(const target of sceneChoices(id).matches){
      if(!data[target.id].board.startsWith(data[id].board.slice(0,6))){
        assert.ok(target.label.includes(boardText(data[target.id].board)),target.label);
      }
    }
  }
});

test('limped, isolated and open-raised pots stay separate despite identical active positions and depth',()=>{
  const choices=sceneChoices('limp-7d6c5c');
  const blinds=choices.matches.filter(m=>m.label.includes('SB')&&m.label.includes('BB'));
  const lines=blinds.map(({id})=>[data[id].depth,data[id].line[0].split('-').slice(6).join('-')]);
  assert.deepEqual(lines.toSorted(),[
    [20,'R3-C'],[30,'C-X'],[30,'C-R3.5-C'],[30,'R3.5-C'],
    [35,'R3.5-R9-R15-C'],[40,'R3.5-R9-R17-C'],[50,'R3.5-C'],
  ].sort());
  for(const {id,label} of blinds)assert.ok(label.startsWith(data[id].depth+'bb '),label);
  assert.ok(choices.cards.every(b=>b.id.startsWith('limp-')));
});

test('the equity movement compares consecutive actions with neither card nor previous street changing',()=>{
  const trail=equityTrail('xx-2h-X','QQ',0);
  assert.equal(trail.seat,'BTN');
  const precise=v=>+v.toFixed(5);
  assert.deepEqual(trail.steps.map(r=>[r.id,...[r.equity,r.hand,r.mass].map(precise)]),[
    ['xx-2h',46.50088,77.77983,2.13],
    ['xx-2h-X',55.57526,82.04074,2.13],
    ['xx-2h-X-vs-R7p1',58.15473,82.04241,1.18752],
  ]);
  const checked=equityTrail('c30-BTN-7d6c5c2h-X','QQ',0);
  assert.deepEqual(checked.steps.map(r=>[r.id,precise(r.equity)]),[
    ['c30-BTN-7d6c5c2h',48.60747],
    ['c30-BTN-7d6c5c2h-X',48.68648],
    ['c30-BTN-7d6c5c2h-X-vs-R7p9',56.19754],
  ]);
  const raised=equityTrail('xr-call','QQ',0,'QsQc');
  assert.deepEqual(raised.steps.map(r=>r.id),['c30-BTN-7d6c5c','c30-BTN-7d6c5c-X','c30-BTN-7d6c5c-XB','xr-call']);
  assert.equal(precise(raised.steps.at(-1).hand),52.08898);
});

test('a rare BB lead keeps the exact low reach in the action rail, without inventing a holding when it is absent',()=>{
  const id='c30-BB3-Ad6s2h9c-vs-R4p05';
  const step=equityTrail(id,'KQs',1,'KsQs').steps.at(-1);
  assert.equal(step.id,id);
  assert.ok(Math.abs(step.mass-.00315456025928)<1e-14);
  assert.ok(Math.abs(step.hand-31.9020212)<1e-7);
  assert.equal(equityTrail(id,'KQs',0,'KsQs').steps.at(-1).hand,null);
  const avg=equityTrail(id,'KQs',1).steps.at(-1);
  assert.ok(Math.abs(avg.hand-33.09490574186)<1e-7);
  assert.ok(Math.abs(avg.equity-54.0585538257)<1e-6);
});

test('all equity decisions remain individually reachable with distinct, reader-facing labels',()=>{
  for(const [id,row] of Object.entries(data)){
    const {matches,cards,lanes}=sceneChoices(id);
    for(const list of [matches,cards,lanes]){
      assert.ok(list.some(x=>x.id===id),id);
      assert.equal(new Set(list.map(x=>x.label)).size,list.length,id);
      for(const {label} of list)assert.doesNotMatch(label,/\b[RX]-|R\d|F-F-|undefined/);
    }
    const {steps}=equityTrail(id,'QQ',1);
    assert.ok(steps.some(r=>r.id===id));
    assert.ok(steps.every(s=>data[s.id].board===row.board));
  }
});

test('Markdown uses the same stable player and shows the before and after numbers and alternative lines',()=>{
  const md=studyText('/study/equity/xx-2h-X/QQ/80');
  assert.ok(md.includes('BTN 矩陣')&&md.includes('46.5%')&&md.includes('55.6%'));
  assert.ok(md.includes('/equity/xx-2h/QQ/80.md')&&md.includes('/equity/xr-2h-X/QQ/80.md'));
  assert.match(md,/BB 過牌，輪到 BTN/);
});

test('a lead and a check at the same decision are alternatives, never sequential actions',()=>{
  const root='c30-BB3-7d6c5c';
  const lead=equityTrail(root+'-B','QQ',0);
  const jam=root+'-B-vs-RAI';
  assert.deepEqual(lead.steps.map(s=>s.id),[root,root+'-B',jam]);
  assert.deepEqual(lead.steps.map(s=>data[s.id].line[1]),['','R4.5','R4.5-RAI']);
  assert.deepEqual(equityTrail(jam,'QQ',0).steps,lead.steps);
  assert.deepEqual(lead.branches.map(s=>s.id),[root+'-X']);
  const checked=equityTrail(root+'-XB','QQ',0);
  assert.deepEqual(checked.steps.map(s=>s.id),[root,root+'-X',root+'-XB']);
  assert.deepEqual(checked.branches.map(s=>s.id),[root+'-B']);
  assert.deepEqual(equityTrail(root,'QQ',0).steps,checked.steps);
  const doc=studyText('/study/equity/'+root+'-B/QQ/80');
  assert.ok(doc.includes('/'+root+'-X/QQ/80.md'));
  assert.ok(doc.includes('/'+jam+'/QQ/80.md'));
  assert.ok(!doc.includes('/'+root+'-XB/QQ/80.md'));
});

test('changing lanes counts the same high-equity combinations before and after the observed action',()=>{
  const lines=['xx-2h-X','c30-BTN-7d6c5c2h-X','xr-2h-X'];
  const effects=lines.map(k=>equityTrail(k,'QQ',0).effect);
  assert.deepEqual(effects.map(e=>e.actor),['BB','BB','BB']);
  assert.deepEqual(effects.map(e=>e.freq),[0.300636,0.984465,0.353889]);
  function verifyBand(id,effect){
    const before=JSON.parse(deals[id.slice(0,-2)].players.BB.rows);
    const after=JSON.parse(deals[id].players.BB.rows);
    const keep=new Set(before.filter(([,,eq])=>eq>=.7).map(([c])=>c));
    const mass=rows=>rows.reduce((a,[,w])=>a+w,0);
    for(const [name,rows] of [['before',before],['after',after]]){
      const p=mass(rows.filter(([c])=>keep.has(c)))/mass(rows);
      assert.ok(Math.abs(effect[name]-p)<1e-12,id+' '+name);
    }
  }
  lines.forEach((id,i)=>verifyBand(id,effects[i]));
  assert.equal(equityTrail('xx-2h-X','98o',1).effect.text,effects[0].text);
  assert.ok(studyText('/study/equity/xx-2h-X/QQ/80').includes(effects[0].text));
  const kings=equityTrail('c30-BTN-KhKdKc','QQ',0);
  assert.deepEqual(kings.steps.map(s=>s.id),['c30-BTN-KhKdKc','c30-BTN-KhKdKc-X','c30-BTN-KhKdKc-X-vs-R1p9']);
  assert.equal(kings.effect.actor,'BB');
  assert.equal(kings.effect.freq,.999996);
  verifyBand('c30-BTN-KhKdKc-X',kings.effect);
  assert.ok(kings.effect.after>kings.effect.before,'rounding reach first flattens this small increase');
  for(const id of Object.keys(data)){
    const {steps,branches,effect}=equityTrail(id,'QQ',1);
    for(const s of steps.slice(1)){
      const parent=steps[steps.indexOf(s)-1].id;
      const i=data[id].board.length===6?1:2;
      assert.equal(data[s.id].line[i].split('-').slice(0,-1).join('-'),data[parent].line[i],id);
    }
    assert.ok(!branches.some(b=>steps.some(s=>s.id===b.id)),id);
    if(steps.length>1)assert.ok(effect?.text&&!/NaN|undefined|R\d|F-F-/.test(effect.text),id);
  }
});

test('a board with only a first action cannot provide evidence about the next range',async()=>{
  // Remove the whole continuation, including any prices after the check.
  const first='c30-BTN-KhKdKc',root=data[first];
  const missing=Object.entries(data).filter(([id,n])=>id!==first&&
    n.board===root.board&&n.depth===root.depth&&n.line[0]===root.line[0]);
  assert.ok(missing.some(([id])=>id===first+'-X'));
  for(const [id] of missing)delete data[id];
  try{
    const {equityTrail:partial}=await import('./study/equity-lines.js?first-only');
    const line=partial(first,'QQ',0);
    assert.deepEqual(line.steps.map(s=>s.id),[first]);
    assert.equal(line.effect,null);
  }finally{
    Object.assign(data,Object.fromEntries(missing));
  }
});

test('a lesson opens the same decision maker in its chart and the copied matrix',()=>{
  for(const [id,expected] of [['equity-draw','BB'],['equity-middle','BTN'],['equity-four','CO'],['core-three-oop','BB'],['turn-club','SB'],['family-king','BTN']]){
    const doc=studyText('/study/lesson/'+exampleId(id));
    assert.ok(doc?.includes(expected+' 矩陣 · 勝率門檻'),id);
  }
});

test('each worked example lets a reader follow its exact suits beside the relevant graph',async()=>{
  const {library,neighbors}=await import('./study/catalog.js');
  const {readingPage}=await import('./study/reader.js');
  for(const [id,combo,side] of [['middle','Ac6d',0],['blinds','As7h',0],['cold','KdQh',0],['draw','5d4d',1],['depth','8s7s',1],['four','AcKc',1]]){
    const lesson=library.find(l=>l.id==='equity-'+id);
    const page=readingPage(lesson,neighbors(lesson));
    const at=page.indexOf('data-material="equity"');
    assert.ok(at>page.indexOf('class="passage"')&&at<page.indexOf('class="transfer"'),id);
    assert.equal(at,page.lastIndexOf('data-material="equity"'));
    assert.ok(studyText('/study/lesson/'+exampleId(lesson.id)).includes('/curve/'+side+'/'+combo+')'),id);
  }
});

test('the strategy and its document link to the same actor’s chart only when the deal is present',async()=>{
  const {renderPostcombo}=await import('./study/postcombo.js');
  const {default:nodes}=await import('./study/data.js');
  for(const [id,hand,tail] of [['xx-2h-X','A6o',''],['c30-LJ-Ad6s2h-XB','54s','/curve/1'],['f80-lj-sb-7d6c5c-X','QQ',''],['d30-CO-SB-2','66',null]]){
    const el={querySelectorAll:()=>[]};
    renderPostcombo(el,nodes[id],hand,()=>{});
    const url='/study/equity/'+id+'/'+hand+'/80'+(tail||'');
    assert.equal(el.innerHTML.includes('href="'+url+'"'),tail!=null,id);
    assert.equal(studyText('/study/spot/'+id+'/'+hand).includes(url+'.md)'),tail!=null,id);
  }
});
