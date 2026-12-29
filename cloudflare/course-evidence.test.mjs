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
