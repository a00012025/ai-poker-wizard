import test from 'node:test';
import assert from 'node:assert/strict';
import {rangeData,rangeText} from './study/course/range-data.js';
import {rangeFigure} from './study/course/range-view.js';
import {jointDeal} from './study/deal-mass.js';
import reply from './study/course/flop/blind-akt-call.json' with {type:'json'};

const parent='f35-sb-bb-AhKdTc-X';
const compare=allInReply=>rangeData({
  label:'小盲面對大盲推 20bb',ids:[parent],labels:['SB 面對全下'],hand:'88',allInReply
});

test('35bb 盲戰 4bet，正確保留過牌後只剩約 0.019 組的 SB 跟注範圍',()=>{
  const model=compare(reply),s=model.spots[0];
  assert.equal(s.actor,'SB');
  assert.equal(s.combos.length,56);
  assert.equal(s.players,undefined,'不得沿用大盲全下前的 equity 分布');
  assert.equal(s.actions[1].label,'跟注全下');
  // GTO Wizard weights each seat in isolation. Removing the other seat’s
  // conflicting cards gives 33.56%, not this chart’s response frequency.
  assert.equal(+s.actions[1].freq.toFixed(6),.347141);
  const seat=jointDeal(parent).find(r=>r.pos==='SB');
  assert.ok(seat.rows.every(r=>r.reach<.005));
  assert.deepEqual(s.combos.map(([c])=>c).sort(),seat.rows.map(r=>r.combo).sort());
  const calls=['KK','TT','A8o','A9o','ATo','AJs','AKs'];
  const folds=['55','66','77','88'];
  assert.deepEqual(Object.keys(s.hands).sort(),[...calls,...folds].sort());
  for(const h of calls)assert.deepEqual(s.hands[h],[0,1],h);
  for(const h of folds)assert.deepEqual(s.hands[h],[1,0],h);
  for(const [,equity,fold,call] of s.combos){
    assert.equal(call+fold,100000);
    assert.equal(call===100000,equity*71>20);
  }
  assert.deepEqual(s.combos.find(([c])=>c==='8s8c'),['8s8c',.183173001,100000,0]);
  const page=rangeFigure(model),md=rangeText(model);
  assert.equal(page.match(/data-hand="/g).length,169);
  assert.equal(page.match(/data-combo="/g).length,6);
  assert.ok(md.includes('8♠️8☘️　equity 18.32%'));
  assert.ok(md.includes('占比'));
  for(const text of [page,md])assert.ok(!text.includes('0.005 組'),'補錄全部花色時沒有省略門檻');
  assert.ok(md.includes('跟注全下 34.71%'));
  assert.ok(md.includes('/spot/'+parent+'.md'));
  assert.ok(!md.includes('[SB 面對全下]('),'資料來源連結應指明原頁面是前一步的大盲決策');
});

test('回應證據必須同一節點、另一位玩家、逐組完整且不重複',()=>{
  const {rows}=reply;
  for(const invalid of [
    {parent:'f40-sb-bb-AhKdTc-X'},{actor:'BB'},
    {rows:rows.slice(1)},{rows:[...rows,rows[0]]},
    {rows:[['Ah8c',.5,1],...rows.slice(1)]},
    {rows:[['5d5c',.2,2],...rows.slice(1)]},
    {rows:[['5d5c',1.1,1],...rows.slice(1)]}
  ])assert.throws(()=>compare({...reply,...invalid}),/all-in reply/i);
});
