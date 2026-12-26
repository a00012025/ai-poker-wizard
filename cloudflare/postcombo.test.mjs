import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {shapes,rankDraws,branches,breakdown,renderPostcombo} from './study/postcombo.js';

test('separate board-only possibilities from the exact suit weights that arrived',()=>{
  const base=nodes['c30-BTN-Ks7s2s'];
  const suited=shapes(base,'QJs');
  assert.equal(suited.length,4);
  assert.equal(suited.find(s=>s.combo==='QsJs').equity,95);
  assert.equal(suited.filter(s=>s.flush).length,1);
  assert.equal(shapes(base,'QJo').filter(s=>s.draw).length,6);
  const flop=shapes(nodes['c30-BTN-Ks7s2s-X'],'QQ');
  assert.equal(flop.find(s=>s.combo==='QhQs').equity,84);
  const deep=nodes['f80-lj-sb-7d6c5c-X'];
  assert.equal(shapes(deep,'QQ').find(s=>s.combo==='QhQs').equity,71);
  const physical=shapes({...deep,url:'unpublished'},'QQ');
  assert.ok(physical.length&&physical.every(s=>s.equity==null));
  assert.equal(shapes(nodes['c30-BTN-7d6c5c9c'],'QJs').length,1);
  assert.equal(shapes(nodes['c30-BTN-7d6c5c9c'],'98s').some(s=>s.combo==='9c8c'),false);
});

test('wheel, made straight, paired turn and two-ended draw',()=>{
  assert.deepEqual(rankDraws('Ad6s2h','54s').next,['3']);
  assert.deepEqual(rankDraws('7d6c5c','88').next,['4','9']);
  assert.equal(rankDraws('7d6c5c9c','88').straight,true);
  assert.equal(rankDraws('Ad6s2h6c','A6s').made,'葫蘆');
});

test('opponent reaction stays on the exact board and never substitutes the next street',()=>{
  const n=nodes['c30-BTN-7d6c5c-X'];
  const replies=branches(n);
  assert.deepEqual(replies.map(({id,code})=>[id,code]),[
    ['c30-BTN-7d6c5c-XB','R1.9'],
    ['c30-BTN-7d6c5c-X-vs-R3p15','R3.15'],
  ]);
  for(const {node,code} of replies){
    assert.equal(node.board,n.board);
    assert.equal(node.actor,'BB');
    assert.equal(node.line[1],'X-'+code);
  }
  assert.deepEqual(branches(nodes['c30-BTN-7d6c5c-XB']).map(b=>b.id),['xr-call']);
  assert.equal(nodes['xr-9c'].parent,'xr-call');
  assert.deepEqual(branches(nodes['xr-call']),[]);
  const d=breakdown(nodes['c30-BTN-Ad6s2h-XB'],'62s');
  assert.equal(d.choice.code,'R5.05');
  assert.ok(Math.abs(d.gap-.01146)<1e-6);
});

test('each published postflop hand has an inspectable alternative without invented strategy',()=>{
  for(const n of Object.values(nodes).filter(n=>n.board)){
    for(const k of Object.keys(n.hands)){
      const el={querySelectorAll:()=>[]};
      renderPostcombo(el,n,k,()=>{});
      assert.doesNotMatch(el.innerHTML,/undefined|NaN|Infinity/);
      const d=breakdown(n,k);
      if(Object.keys(n.hands).length>1)assert.ok(n.hands[d.peer]&&d.peer!==k);
      assert.ok(d.comboCount>0);
    }
  }
});

test("count removal separately for actual suit combinations and unblocked rank pairs",async()=>{
  const {interaction}=await import('./study/postcombo.js');
  assert.equal(interaction('Ks7s2s','QsJs').remaining,28);
  assert.equal(interaction('Ks7s2s','QsJd').remaining,36);
  assert.equal(interaction('Ks7s2s','QdJd').remaining,45);
  assert.equal(interaction('7d6c5c','8h8s').remaining,8);
  assert.equal(interaction('7d6c5c9c','8h8s').remaining,8);
  assert.equal(interaction('7d6c5c2h','9h8s').remaining,9);
  assert.equal(interaction('Ad6s2h6c','Ac6h').remaining,2);
});

test('the first postflop bet and the responding raise use distinct labels with no solver codes',()=>{
  const el={querySelectorAll:()=>[]};
  renderPostcombo(el,nodes['c30-BTN-Ad6s2h-X'],'AKs',()=>{});
  const text=el.innerHTML.replace(/<[^>]*>/g,' ');
  assert.match(text,/下注 1\.9bb/);
  assert.match(text,/加到 5\.05bb/);
  assert.doesNotMatch(text,/R1\.9|Ad6s2h/);
});

test('a flush draw must use a hole card, even when a five-card board flush can run out',()=>{
  const mono=shapes(nodes['c30-BTN-Ks7s2s'],'A2o');
  assert.equal(mono.find(c=>c.combo==='Ah2d').back,false);
  assert.equal(mono.find(c=>c.combo==='As2d').draw,true);
  const rainbow=shapes(nodes['c30-BTN-Ks7d2h'],'QJs');
  assert.deepEqual(rainbow.filter(c=>c.back).map(c=>c.combo),['QsJs','QhJh','QdJd']);
  const turn=shapes({board:'Ks7s2s9s'},'QJo');
  assert.equal(turn.some(c=>c.draw),false);
  assert.ok(turn.some(c=>c.flush));
});

test('new flop families count hands that actually connect with that board',async()=>{
  const {interaction}=await import('./study/postcombo.js');
  for(const [board,target,pre,post] of [
    ['KhKdKc','AK',4,3],['QhQd6h','Q6',6,6],['Jh8h8d','J8',6,6],
    ['Th8d7c','J9',16,16],['Jh9d7c','T8',16,16],['KhTd5h','KT',9,9],
    ['Ah6d4h','A6',9,6],['Jd5h3h','J5',9,9],['9h7h3d','97',9,9],
  ]){
    const n=nodes['c30-BTN-'+board];
    assert.equal(n.board,board);
    assert.deepEqual(interaction(board,'Ac2s'),{target,initial:pre,remaining:post});
    const el={querySelectorAll:()=>[]};
    renderPostcombo(el,n,'A2o',()=>{});
    assert.doesNotMatch(el.innerHTML,/98 已經做成|9 高順/);
  }
});

test('physical removal and weighted arrival stay separate, including an empty target class',async()=>{
  const {removal}=await import('./study/postcombo.js');
  for(const [id,key,target,rival,initial,remaining] of [
    ['c30-BTN-KhKdKc','A2o','AK','BTN',4,3],
    ['c30-BTN-Ad6s2h-X','AKo','A6','BB',9,6],
  ]){
    const n=nodes[id],first=shapes(n,key)[0].combo;
    const d=removal(n,first);
    assert.equal(d.target,target);
    assert.equal(d.opponent,rival);
    assert.deepEqual([d.initial,d.remaining],[initial,remaining]);
    assert.ok(d.weight>=0&&d.after>=0&&d.after<=d.weight);
    if(target==='AK')assert.deepEqual([d.weight,d.after],[4,3]);
    else assert.ok(d.weight<9);
  }
  const allin=nodes['f80-co-btn-7d6c5c-9c-B'];
  assert.equal(removal(allin,'5s5h').weight,0);
  assert.equal(removal({...allin,url:'unpublished'},'5s5h').weight,null);
});

test('pocket pairs link by canonical suit order and every suit link focuses the acting seat',async()=>{
  const {rangeText}=await import('./study/range-text.js');
  for(const [id,key,side] of [['c30-BTN-Ad6s2h-X','33',0],['c30-BTN-KhKdKc','A2o',1]]){
    const n=nodes[id],el={querySelectorAll:()=>[]};
    renderPostcombo(el,n,key,()=>{});
    const markdown=rangeText(n,key);
    const combos=shapes(n,key);
    if(key==='33')assert.ok(combos.some(c=>c.sourceCombo==='3s3h'&&c.combo==='3h3s'));
    for(const c of combos){
      const path='/study/equity/'+id+'/'+key+'/80/curve/'+side+'/'+c.sourceCombo;
      assert.ok(el.innerHTML.includes('href="'+path+'"'),path);
      assert.ok(markdown.includes(path+'.md'),path);
    }
    assert.match(markdown,/扣掉公共牌/);
  }
});

test('calling an all-in cannot turn into a raise and thin hands do not lead peer comparisons',()=>{
  const el={querySelectorAll:()=>[]};
  renderPostcombo(el,nodes['f80-co-btn-7d6c5c-9c-B'],'55',()=>{});
  assert.doesNotMatch(el.innerHTML,/改成加注/);
  assert.match(el.innerHTML,/接全下|跟到全下/);
  const n=nodes['c30-BTN-7d6c5c2h'];
  assert.ok(n.hands[breakdown(n,'A7o').peer].reach>=0.1);
  renderPostcombo(el,n,'87s',()=>{});
  assert.match(el.innerHTML,/0\.019/);
});

test('mixed suits compare all actions for convergence notes even when the passive line has lower EV',async()=>{
  const {rangeText}=await import('./study/range-text.js');
  const el={querySelectorAll:()=>[]};
  const n=nodes['c20-BTN-7d6c5c-XB'];
  renderPostcombo(el,n,'J2s',()=>{});
  assert.match(el.innerHTML,/收斂/);
  assert.match(rangeText(n,'J2s'),/收斂/);
  renderPostcombo(el,nodes['c30-BTN-Ks7s2s-XB'],'QTo',()=>{});
  assert.doesNotMatch(el.innerHTML,/QTo 最常選棄牌|QTo 最常選 棄牌/);
  assert.match(el.innerHTML,/並列|各占/);
});

test('bare links still lead to familiar examples when integer pair keys precede them',async()=>{
  const {studyText}=await import('./study/documents.js');
  for(const [id,hand] of [['c30-BTN-Ad6s2h-X','55'],['c30-BB3-Ad6s2h','AA']]){
    const first=studyText('/study/spot/'+id).split('\n')[0];
    assert.ok(first.endsWith(' · '+hand),first);
  }
});

test('shared trips and counterfeit two pair name the kickers that actually play in the best five',async()=>{
  const {rankStory}=await import('./study/postcombo.js');
  assert.match(rankStory('KhKdKc','A2o'),/公共牌.*三條.*A.*2.*踢腳/);
  assert.match(rankStory('KhKdKc','22'),/葫蘆/);
  assert.match(rankStory('KhKdKc','K2s'),/四條/);
  assert.match(rankStory('Ad6s2h6c','A2o'),/A.*6.*兩對.*踢腳.*2/);
  assert.match(rankStory('Ad6s2h6c','AKo'),/A.*6.*兩對.*踢腳.*K/);
  assert.match(rankStory('Ad6s2h6c','99'),/9.*6.*兩對.*踢腳.*A/);
  assert.match(rankStory('QhQd6h','AKo'),/公共牌.*Q.*踢腳/);
  assert.match(rankStory('Ad6s2h','AJo'),/頂對.*踢腳.*J/);
  assert.match(rankStory('7d6c5c9c','T8s'),/T 高順/);
  assert.match(rankStory('7d6c5c9c','84o'),/9 高順/);
  assert.match(rankStory('As2h4d','53s'),/5 高順/);
  assert.match(rankStory('Ad6s2h','77'),/A.*大於|小於.*A|A.*高於|輸給.*A/);
  const {rangeText}=await import('./study/range-text.js');
  const node=nodes['c30-BTN-KhKdKc'];
  const el={querySelectorAll:()=>[]};
  renderPostcombo(el,node,'A2o',()=>{});
  const line=rankStory(node.board,'A2o');
  assert.ok(el.innerHTML.includes(line));
  assert.ok(rangeText(node,'A2o').includes(line));
});

test('switching hands at the same board does not import the reference seat or another action history',()=>{
  const pre=nodes['c30-BTN-Ad6s2h'],after=nodes['c30-BTN-Ad6s2h-X'];
  const hand='A2o';
  assert.notEqual(pre.actor,after.actor);
  const left=breakdown(pre,hand),right=breakdown(after,hand);
  assert.notDeepEqual(left.combos,right.combos);
  assert.deepEqual(breakdown(pre,hand),left);
});

test('a rank playing the board is not a private straight out, unless the hole cards improve the high end',async()=>{
  const {rankStory}=await import('./study/postcombo.js');
  const board='7d6c5c9c';
  const kings=rankDraws(board,'KK');
  assert.deepEqual(kings.next,[]);
  assert.deepEqual(kings.shared,['8']);
  const tens=rankDraws(board,'TT');
  assert.deepEqual(tens.next,['8']);
  assert.deepEqual(tens.shared,[]);
  assert.match(rankStory(board,'KK'),/8.*公共牌.*平分/);
  assert.doesNotMatch(rankStory(board,'TT'),/平分/);
  assert.deepEqual(rankDraws('2h3s4c5h','KQs').shared,['A','6']);
  assert.deepEqual(rankDraws('2h3s4c5h','77').shared,['A']);
  assert.deepEqual(rankDraws('2h3s4c5h','77').next,['6']);
});

test('the turn suit comparison separates the shared straight from an actual club draw',async()=>{
  const {suitPanel}=await import('./study/suit-action.js');
  const id='f80-co-btn-7d6c5c-9c';
  const html=suitPanel(id,'KK','CO','KdKc');
  assert.match(html,/8.*公共牌.*平分/);
  assert.match(html,/同花聽牌/);
  assert.doesNotMatch(html,/兩手都等 8/);
  assert.match(suitPanel(id,'TT','CO','TdTc'),/等 8 成順/);
});
