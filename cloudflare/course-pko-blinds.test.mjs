import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';

test('PKO 決賽桌換大盲碼量時，保留 BTN 的原始尺寸與小盲棄牌',()=>{
  for(const [id,size,depth] of [[17572,2,16],[17578,2,4],[17131,5,11],[17125,16,16],[17129,6,6]]){
    const parent='f'+id+'-BTN',edge='R'+size;
    const bb=nodes['course-'+parent+'-'+edge+'-BB'];
    assert.equal(bb?.parent,parent);
    assert.equal(bb.actor,'BB');
    assert.equal(bb.stacks.at(-1),depth);
    assert.equal(bb.line[0],nodes[parent].line[0]+'-'+edge+'-F');
    assert.deepEqual(bb.stacks,nodes[parent].stacks);
    assert.deepEqual(bb.bounties,nodes[parent].bounties);
    assert.equal(Object.keys(bb.hands).length,169);
    assert.ok(bb.actions[0].freq>0&&bb.actions[0].freq<1);
    if(size!==2)assert.deepEqual(bb.actions.map(a=>a.code),['F','C']);
  }
});

test('不同位置開池與盲戰只沿用同一桌的真實動作，補滿中間玩家的棄牌',()=>{
  for(const [parent,code,folds] of [
    ['f17565-UTG','R9',6],['f17570-CO','R14',2],['f17613-LJ','R2',4],
    ['f17435-BTN','R2.2',1],['f17598-SB','C',0],['f17598-SB','R3',0],
  ]){
    const n=nodes['course-'+parent+'-'+code.replace('.','p')+'-BB'];
    assert.equal(n?.parent,parent);
    assert.equal(n.actor,'BB');
    assert.equal(n.line[0],[nodes[parent].line[0],code].filter(Boolean).join('-')+'-F'.repeat(folds));
    assert.equal(n.gametype,nodes[parent].gametype);
    assert.deepEqual(n.stacks,nodes[parent].stacks);
    assert.deepEqual(n.bounties,nodes[parent].bounties);
    assert.equal(n.actions[0].code,code==='C'?'X':'F');
    assert.equal(Object.keys(n.hands).length,169);
  }
});
