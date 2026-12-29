import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';

test('PKO 100bb BTN 全下，BB 的分母限於先前已 3bet 的組合',()=>{
  const node=nodes['course-pko-bb-100'];
  assert.equal(node?.parent,'k3254-BTN-BB3');
  assert.equal(node.actor,'BB');
  assert.deepEqual(node.actions.map(a=>a.code),['F','C']);
  assert.equal(node.actions[1].freq,.392102);
  assert.equal(Object.keys(node.hands).length,51);
  assert.equal(node.hands.AA.freq[1],1);
});

test('50bb LJ 反推，有 HJ 棄牌的證據才能讀取 BTN 單挑跟注率',()=>{
  const hj=nodes['course-sq50-hj'],btn=nodes['course-sq50-btn'];
  assert.equal(hj?.parent,'sq50-LJ-HJ-BTN-raise');
  assert.equal(hj.actor,'HJ');
  assert.equal(hj.actions[0].freq,.951164);
  assert.equal(btn.parent,'course-sq50-hj');
  assert.equal(btn.actor,'BTN');
  assert.equal(btn.line[0],hj.line[0]+'-F');
  assert.equal(btn.actions.find(a=>a.code==='C').freq,.488297);
});

test('CO 面對 50bb BB 轉牌 probe 的回應確實來自 7.6bb 這條線',()=>{
  const n=nodes['srp50-co-bb-Ks7d2h-X-X-9c-vs-R7p6'];
  assert.equal(n?.actor,'CO');
  assert.equal(nodes[n.parent].actor,'BB');
  assert.deepEqual(n.line.slice(1),['X-X','R7.6']);
  assert.equal(n.actions[0].freq,.518071);
  assert.equal(n.actions[1].freq,.412039);
});

test('30bb CO 對 BB，A74 彩虹面的五個下注尺寸都能沿著同一個過牌節點回查',()=>{
  const id='srp30-co-bb-As7d4h-X',co=nodes[id];
  assert.equal(co?.actor,'CO');
  assert.equal(co.depth,30);
  assert.equal(nodes[co.parent].actor,'BB');
  assert.equal(nodes[co.parent].actions[0].freq,1);
  assert.equal(co.actions.find(a=>a.code==='R4.75').freq,.265765);
  const expected=[.398861,.461308,.530265,.593763,.68954];
  const bets=co.actions.filter(a=>a.freq&&a.code.startsWith('R'));
  assert.equal(bets.length,5);
  for(const [i,a] of bets.entries()){
    const bb=nodes[id+'-vs-'+a.code.replace('.','p')];
    assert.equal(bb.actor,'BB');
    assert.equal(bb.parent,id);
    assert.equal(bb.line[1],'X-'+a.code);
    assert.equal(bb.actions[0].freq,expected[i]);
  }
});

test('50bb HJ 跟注全下後，BTN 的決策保留額外一家的投入',()=>{
  const multi=nodes['course-sq50-btn-multi'],headsUp=nodes['course-sq50-btn'];
  assert.equal(multi?.actor,'BTN');
  assert.equal(multi.parent,headsUp.parent);
  assert.equal(multi.line[0],nodes[multi.parent].line[0]+'-C');
  assert.equal(multi.actions[1].freq,.495396);
  assert.equal(+(multi.pot-headsUp.pot).toFixed(1),47.7);
});

test('PKO 與決賽桌的開池者分別回應 BB 3bet 與全下，兩張圖的分母一致',()=>{
  for(const [root,price,fold,jam,foldJam,size] of [
    ['p25-BB-HJ',8,.490454,34,.808152,77],
    ['ift-BB-UTG',7,.524413,30,.839208,43],
    ['ift-BB-HJ',7,.515503,30,.844164,60],
  ]){
    const [a,b]=[price,jam].map(p=>nodes['course-'+root+'-R'+p]);
    assert.equal(a?.parent,root);
    assert.equal(b?.parent,root);
    assert.equal(a.actor,root.split('-').at(-1));
    assert.equal(b.actor,a.actor);
    assert.equal(a.actions[0].freq,fold);
    assert.equal(b.actions[0].freq,foldJam);
    assert.equal(Object.keys(a.hands).length,size);
    assert.deepEqual(Object.keys(a.hands).sort(),Object.keys(b.hands).sort());
  }
});

test('轉牌 BB 打兩倍池和 BTN 加到 26.5bb，逐手回應只計入確實走到這個尺寸的範圍',()=>{
  for(const [key,actor,action,fold] of [
    ['xx-2h','BTN','R11.4',.628445],
    ['f80-co-btn-Ad6s2h-9c-B','CO','R26.5',.29561],
  ]){
    const s=nodes[key+'-vs-'+action.replace('.','p')];
    assert.equal(s?.parent,key);
    assert.equal(s.actor,actor);
    assert.equal(s.actions.find(a=>a.code==='F').freq,fold);
    const [pre,flop,turn]=nodes[key].line;
    assert.deepEqual(s.line,[pre,flop,[turn,action].filter(Boolean).join('-')]);
  }
});
test('非對稱碼量開池，前位到大盲之間全棄，面對 LJ 直接全下與最小加注有不同回應',()=>{
  for(const [parent,i,action] of [
    ['f7803-UTG+1',1,'R2'],['f7923-UTG+1',1,'R2'],
    ['f8055-LJ',2,'R2'],['f8055-LJ',2,'RAI'],
  ]){
    const s=nodes['course-'+parent+'-BB-'+action];
    assert.equal(s?.parent,parent);
    assert.equal(s.actor,'BB');
    assert.deepEqual(s.line[0].split('-'),Array.from({length:7},(_,j)=>j===i?action:'F'));
    assert.deepEqual(s.stacks,nodes[parent].stacks);
    assert.equal(s.actions.length>2,action!=='RAI');
  }
});

test('50bb K72 轉 9，下注同樣是 7.6bb，BB 防守只能來自 BB 再過牌、CO 下注的行動線',()=>{
  const probe=nodes['srp50-co-bb-Ks7d2h-X-X-9c-vs-R7p6'];
  const delay=nodes['srp50-co-bb-Ks7d2h-X-X-9c-X-vs-R7p6'];
  assert.equal(delay?.actor,'BB');
  assert.equal(nodes[delay.parent].actor,'CO');
  assert.deepEqual(delay.line.slice(1),['X-X','X-R7.6']);
  assert.equal(delay.actions[0].freq,.651336);
  assert.equal(delay.actions[1].freq,.300993);
  assert.notEqual(delay.parent,probe.parent);
});

test('40bb 盲戰 4bet 底池的 AA8，BB 對兩種價格的防守使用相同的翻前範圍',()=>{
  const root='f40-sb-bb-AdAc8h';
  const rows=['3p5','8p75'].map(price=>nodes[root+'-vs-R'+price]);
  for(const [i,n] of rows.entries()){
    assert.equal(n?.parent,root);
    assert.equal(n.actor,'BB');
    assert.equal(n.line[0].split('-').filter(a=>a.startsWith('R')).length,3);
    assert.equal(n.line[1],['R3.5','R8.75'][i]);
    assert.equal(n.actions[0].freq,[.490161,.565206][i]);
  }
  assert.deepEqual(Object.keys(rows[0].hands).sort(),Object.keys(rows[1].hands).sort());
});

test('3bet 底池翻牌回應要區分有位置與沒位置的 3bet 方，不能互換相同金額的下注',()=>{
  for(const [name,actor,action,fold] of [
    ['three20-utg-utg+1-Ah9h9d','UTG+1','R3.4',.167576],
    ['three20-btn-bb-Jd5h3h','BTN','R3.4',.239709],
    ['three20-utg+1-lj-4d3h2h-X','UTG+1','R1.35',.263081],
    ['three30-utg+1-lj-4d3h2h-X','UTG+1','R1.5',.184375],
  ]){
    const n=nodes[name+'-vs-'+action.replace('.','p')];
    assert.equal(n?.actor,actor);
    assert.equal(n.parent,name);
    assert.equal(n.actions[0].freq,fold);
    assert.equal(n.line[0].split('-').filter(a=>a.startsWith('R')).length,2);
    assert.equal(n.line[1],name.endsWith('-X')?'X-'+action:action);
  }
});

test('盲戰 A62 轉牌 9 對照兩個碼量時，分別沿用各自的翻前加注和翻牌下注尺寸',()=>{
  for(const [depth,open,bet,call,leadCheck,backCheck] of [
    [20,'R3','R2.1',.427174,.865878,.335746],
    [50,'R3.5','R1.6',.63414,.999216,.389511],
  ]){
    const board=`srp${depth}-sb-bb-Ad6s2h`,price=board+'-X-vs-'+bet.replace('.','p');
    const turn=price+'-C-9c',bb=nodes[turn+'-X'];
    assert.equal(bb?.actor,'BB');
    assert.equal(bb.parent,turn);
    assert.deepEqual(bb.line,[`F-F-F-F-F-F-${open}-C`,`X-${bet}-C`,'X']);
    assert.equal(bb.actions.find(a=>a.code==='X').freq,backCheck);
    assert.equal(nodes[turn].parent,price);
    assert.equal(nodes[turn].actions.find(a=>a.code==='X').freq,leadCheck);
    assert.equal(nodes[price].actions.find(a=>a.code==='C').freq,call);
    assert.equal(nodes[price].parent,board+'-X');
    assert.equal(nodes[board+'-X'].parent,board);
    assert.equal(nodes[board].actor,'SB');
  }
});

test('50bb UTG 4bet 後在 AA4 每次下注，LJ 只有面對 3.45bb 才有非全下加注',()=>{
  const k='f50-utg-lj-AhAd4h',root=nodes[k];
  assert.equal(root?.actor,'UTG');
  assert.equal(root.actions.find(a=>a.code==='X').freq,0);
  assert.equal(nodes[k+'-X'],undefined);
  for(const [bet,fold,raised] of [['R3.45',.304303,.081955],['R8.6',.409273,0]]){
    const child=nodes[k+'-vs-'+bet.replace('.','p')];
    assert.equal(child.actor,'LJ');
    assert.equal(child.parent,k);
    assert.deepEqual(child.line,[root.line[0],bet,'']);
    assert.equal(child.actions.find(a=>a.code==='F').freq,fold);
    assert.equal(child.actions.find(a=>a.code==='R17.1')?.freq??0,raised);
  }
});

test('同一手 77 到達 0.024 組，BB 棄牌與跟注以後，UTG 的最後一次選擇相反',()=>{
  const parent='sq25-BB-R8.1-UTG-C-RAI';
  for(const [edge,call,ev] of [['F',1,.992],['C',0,-1.362]]){
    const n=nodes[parent+'-'+edge];
    assert.equal(n.line[0],nodes[parent].line[0]+'-'+edge);
    assert.equal(n.actor,'UTG');
    const sevens=n.hands['77'];
    assert.equal(sevens?.reach,.024);
    assert.deepEqual(sevens.freq,[1-call,call]);
    assert.deepEqual(sevens.ev,[.044,ev]);
  }
});

test('小盲轉牌再過牌，兩桌底池同為 11.2bb，面對兩種尺寸的跟注範圍各自回接',()=>{
  for(const [d,bet,barrel,call] of [[20,'R2p1','R3.35',.541962],[50,'R1p6','R6.15',.600135]]){
    const id=`srp${d}-sb-bb-Ad6s2h-X-vs-${bet}-C-9c-X`,bb=nodes[id];
    const n=nodes[id+'-vs-'+barrel.replace('.','p')];
    assert.equal(bb.pot,11.2);
    assert.equal(n?.actor,'SB');
    assert.equal(n.parent,id);
    assert.deepEqual(n.line,[bb.line[0],bb.line[1],'X-'+barrel]);
    assert.equal(n.actions.find(a=>a.code==='C').freq,call);
  }
});

test('PKO 遇到反推，先前的投入與還在底池的玩家都會影響跟注率',()=>{
  for(const [name,parent,actor,action,call] of [
    ['hj-bb-20','k3226-BB-HJ','HJ','RAI',.281349],
    ['btn-bb-34','cold-11943-BTN-BB','BTN','R34',.090622],
    ['sb-bb-34','course-pko-btn-bb-34','SB','F',.320415],
    ['sb-bb-10','k11969-BB-SB','SB','R10',.408386],
    ['bb-btn-15','k11969-BTN-BB3','BB','R15',.448895],
    ['co-bb-15','k12471-BB-CO','CO','R15',.425712],
  ]){
    const n=nodes['course-pko-'+name];
    assert.equal(n?.parent,parent,name);
    assert.equal(n.actor,actor);
    assert.equal(n.line[0],nodes[parent].line[0]+'-'+action);
    assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
    assert.equal(n.actions[1].freq,call);
  }
});

test('PKO 決賽桌要分開看 BTN 的開池和 SB 的 limp，只有後者還會反加',()=>{
  const btn=nodes['course-pko-btn-bb-4'],sb=nodes['course-pko-sb-limp-3'];
  assert.equal(btn?.line[0],nodes['course-f17578-BTN-R2-BB'].line[0]+'-R4');
  assert.deepEqual(btn.actions.map(a=>[a.code,a.freq]),[['F',0],['C',1]]);
  assert.equal(sb?.line[0],nodes['course-f17598-SB-C-BB'].line[0]+'-R3');
  assert.deepEqual(sb.actions.map(a=>[a.code,a.freq]),
    [['F',.43701],['C',.36576],['R6',.11652],['R18',.08071]]);
});
