import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {approachState,approachPath,moveApproach,approachIds} from './study/approach-model.js';
import {approachText} from './study/approach-text.js';
import {openerComparison} from './study/approach-shift.js';

const path='approach/near/SB-CO/152/98s/call/chip';
const parse=url=>approachState(url.split('/'));
const ids=url=>approachIds(url.split('/'));
const text=url=>approachText(url.split('/'));

test('the range comparison reads no extra decisions and a hand link adds only that seat at that stage',()=>{
  const s=parse(path);
  assert.deepEqual(ids(path),s.points.map(p=>p.id));
  const peerIds=['cold-11617-UTG-SB','od-11617-UTG+1-SB','od-11617-LJ-SB','od-11617-HJ-SB','ai30-SB','cold-11617-BTN-SB'];
  const hand=parse(path+'/hand');
  assert.ok(hand,'the separate hand view must have a direct address');
  assert.deepEqual(hand.openers.map(p=>p.opener),['UTG','UTG+1','LJ','HJ','CO','BTN']);
  assert.deepEqual(hand.openers.map(p=>p.id),peerIds);
  const want=[...new Set([...ids(path),...peerIds])];
  assert.deepEqual(ids(path+'/hand'),want);
  const moved=moveApproach(hand,{spot:'SB-UTG+1'});
  assert.equal(approachPath(moved),'approach/near/SB-UTG+1/152/98s/call/chip/hand');
  assert.equal(moved.current.node.actor,'SB');
  assert.equal(moved.current.node.line[0],'F-R2-F-F-F-F');
  assert.equal(approachPath(moveApproach(moved,{changes:true,hand:'AQo'})),
    'approach/near/SB-UTG+1/152/AQo/call/chip/changes/hand');
  assert.equal(approachPath(moveApproach(moved,{spot:'BB-CO'})),'approach/near/BB-CO/152/98s/call/chip');
});

test('the two views explain the price change and show real 98s frequencies, including the sparse jam',()=>{
  const url='approach/equal/SB-CO/152/98s/call/160';
  const full=text(url);
  assert.ok(full.includes('換開池位置'));
  const hand=text(url+'/hand');
  for(const [label,href,percentage] of [['CO',url,'99.99%'],['BTN',url.replace('SB-CO','SB-BTN'),'2.27%']]){
    const row=hand.split('\n').find(t=>t.includes('/'+href+'/hand)')&&t.includes(label));
    assert.ok(row?.includes(percentage),row);
  }
  assert.ok(hand.includes('7bb')&&hand.includes('6bb'));
  assert.ok(full.includes('0.0008%'));
  const state=parse(url+'/hand');
  const late=state.openers.filter(p=>['CO','BTN'].includes(p.opener));
  const message=openerComparison({...state,openers:late}).insight;
  assert.ok(message.includes('CO')&&message.includes('BTN')&&message.includes('97.7'));
  assert.ok(message.includes('整體')&&message.includes('棄牌'));
  assert.doesNotMatch(hand,/undefined|NaN|R2-F/);
});

test('explain T9s relative to the same action in the whole range even when both openers induce the same overall fold rate',()=>{
  const d=parse('approach/near/SB-CO/250/T9s/call/chip/hand');
  const openers=d.openers.filter(p=>['LJ','CO'].includes(p.opener));
  const comparison=openerComparison({...d,openers});
  assert.deepEqual(comparison.rows.map(r=>r.rates.call),[.9756,.0003]);
  for(const value of ['整體平跟','10.2%','4.5%','97.5 個百分點'])assert.ok(comparison.insight.includes(value),value);
  const fold=openerComparison({...d,openers,metric:'fold'});
  assert.ok(fold.insight.includes('整體棄牌'));
  assert.ok(fold.insight.includes('T9s')&&fold.insight.includes('97.5 個百分點'));
});

test('a few rounded frequencies above one do not imply a previous hand selection',()=>{
  const url='approach/far/SB-BTN/152/KJo/jam/250';
  const s=parse(url);
  const freq=s.current.node.hands.KJo.freq;
  assert.equal(+freq.reduce((a,b)=>a+b,0).toFixed(4),1.0001);
  const row=openerComparison({...s,byHand:true}).rows.find(p=>p.opener==='BTN');
  assert.ok(Math.abs(row.freq.reduce((a,b)=>a+b,0)-1)<1e-9);
  assert.doesNotMatch(text(url),/權重另含到達率/);
});

test('metadata alone draws range bars while a missing hand cannot display a zero or participate in the comparison',()=>{
  const s=parse(path);
  const openers=s.openers.map(p=>({...p,node:{...p.node,get hands(){throw Error('eager detail access')}}}));
  const range=openerComparison({...s,openers});
  assert.deepEqual(range.rows.map(r=>r.rates.call),[.1178,.118646,.155527,.193016,.090449,.158542]);
  const limited=[s.openers[0],{...s.openers[1],node:{...s.openers[1].node,hands:{}}}];
  const hand=openerComparison({...s,byHand:true,openers:limited});
  assert.equal(hand.rows[1].rates.call,null);
  assert.doesNotMatch(hand.insight,/\d+ 個百分點/);
});

test('leaving one tenth behind is a raise, with a separate comparison of how often the short blind commits at least 9.9bb',()=>{
  for(const [hand,expected] of [['KJo',.7334],['AA',.1897],['A7o',.8611]]){
    const url='approach/far/SB-CO/160/'+hand+'/raise/250/hand';
    const {rows,commitment,insight}=openerComparison(parse(url));
    const co=rows.find(p=>p.opener==='CO');
    assert.equal(co.rates.raise,co.freq[2]+co.freq[3]);
    assert.equal(co.rates.jam,co.freq[4]);
    assert.ok(commitment);
    assert.equal(+(commitment.rate.toFixed(4)),expected);
    assert.equal(commitment.left,.1);
    assert.equal(commitment.size,9.9);
    const md=text(url);
    assert.ok(md.includes(commitment.note));
    for(const value of ['4bb','9.9bb','10bb','0.1bb',+(expected*100).toFixed(1)+'%'])
      assert.ok(commitment.note.includes(value),value);
    assert.doesNotMatch(insight,/小 3bet/);
    assert.equal(openerComparison(parse(url.replace('/160/','/152/'))).commitment,undefined);
  }
  const overall=openerComparison(parse('approach/far/SB-CO/160/KJo/raise/250'));
  assert.equal(+overall.commitment.rate.toFixed(6),.196901);
});

test('a lone opener still resolves and non-defences do not acquire either an extra chart or a hand suffix',()=>{
  const solo='approach/near/UTG+1-UTG/152/JTo/call/chip';
  assert.ok(parse(solo+'/hand'));
  assert.deepEqual(ids(solo+'/hand'),ids(solo));
  assert.doesNotMatch(text(solo+'/hand'),/換開池位置/);
  for(const p of ['approach/near/BB-CO/152/98s/call/chip','approach/equal/BTN/250/AQo/raise/chip']){
    assert.doesNotMatch(text(p),/換開池位置/);
    assert.equal(parse(p+'/hand'),null);
  }
  for(const suffix of ['/changes/hand/hand','/hand/changes','/hands','/changes/other','/hand/'])assert.equal(parse(path+suffix),null);
});

test('name only openers with the selected responder, full action prefix, tournament and stack layout',()=>{
  for(const track of ['near','equal','far']){
    const root=parse('approach/'+track+'/HJ/250/33/raise/chip');
    for(const row of root.lines.values()){
      if(!row.defence)continue;
      for(const {node,step} of row.points){
        const s=moveApproach(root,{spot:row.spot,step,byHand:true});
        const actor=node.positions.indexOf(node.actor);
        const expected=node.positions.slice(0,actor).filter(o=>root.lines.get(node.actor+'-'+o)?.points.some(p=>p.step===step));
        assert.deepEqual(s.openers.map(r=>r.opener),expected);
        for(const p of s.openers){
          const n=nodes[p.id];
          assert.equal(n.actor,node.actor);
          assert.equal(n.gametype,node.gametype);
          assert.equal(n.stage,node.stage);
          assert.deepEqual(n.stacks,node.stacks);
          assert.deepEqual(n.line[0].split('-'),node.positions.slice(0,actor).map(o=>o===p.opener?'R2':'F'));
        }
      }
    }
  }
});
