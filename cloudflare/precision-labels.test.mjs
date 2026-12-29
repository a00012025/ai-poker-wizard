import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {classes} from './study/hand-classes.js';
import {renderComposition} from './study/composition.js';
import {renderOpposition} from './study/opposition.js';
import {comparison,strategyTables} from './study/strategy-panel.js';
import {toolText} from './study/tool-documents.js';

const coarse=/5% (?:一格|分配|為單位|為一格)|未附 EV|未列精細|概略頻率/;
const read=path=>toolText('/study/'+path);
const section=(text,id)=>text.split('## ').find(s=>s.includes('/spot/'+id+'.md'));

// Exercise the original rounded-only displays even after all source rows arrive.
function withoutDetail(id,hand,check){
  const n=nodes[id],hands=n.hands;
  assert.ok(n.mass[classes.indexOf(hand)]>0);
  n.hands={...hands};
  delete n.hands[hand];
  try{check(n)}finally{n.hands=hands}
}

test('牌局、位置對照與盲戰只解釋該頁用到的頻率，翻後仍說明加權方式',()=>{
  for(const path of ['spot/d30-CO-SB-2/66','extra/b/c30-BB-limp/A5s',
    'pair/30/BTN/BB/2/opener/shove/ATo','spot/c30-BTN-7d6c5c-X/88']){
    const md=read(path);
    assert.ok(md?.includes('EV'),path);
    assert.doesNotMatch(md,coarse,path);
    if(path.includes('7d6c5c'))assert.match(md,/加權/);
  }
});

test('CO 開池後只剩 81 種牌能回應，其他 88 格不需要估算',()=>{
  const id='d30-CO-SB-3',n=nodes[id],host={};
  assert.equal(n.mass.filter(Boolean).length,81);
  renderComposition(host,n,'QQ');
  assert.match(host.innerHTML,/QQ/);
  assert.doesNotMatch(host.innerHTML,coarse);
  const md=read('spot/'+id+'/22');
  assert.match(md,/未收錄|沒有到達/);
  assert.doesNotMatch(md,coarse);
  assert.doesNotMatch(md,/22 (?:約 )?100%(?:\s|$)/);
});

test('同桌中有原解的 AA 與只有概略頻率的 A8s，逐手與整段計算分開標示',()=>{
  const id='br-d40-HJ-SB-2-R7.8';
  withoutDetail(id,'A8s',n=>{
    const host={};
    const exact=read('extra/cold/'+id+'/AA'),partial=read('extra/cold/'+id+'/A8s');
    assert.doesNotMatch(exact,coarse);
    assert.match(partial,coarse);
    assert.match(partial,/約 100/);
    const direct=read('spot/'+id+'/AA');
    assert.doesNotMatch(direct.split('## 各類手牌')[0],coarse);
    assert.match(direct.split('## 各類手牌')[1],coarse);
    assert.match(read('spot/'+id+'/A8s').split('## 各類手牌')[0],coarse);
    renderComposition(host,n,'AA');
    assert.match(host.innerHTML,coarse);
    const previous=read('spot/'+n.parent+'/AA');
    assert.match(section(previous,id),coarse);
    assert.doesNotMatch(section(previous,'br-d40-HJ-SB-2-RAI-F'),coarse);
  });
});

test('CO 面對 8.6bb 的 QTs 尚缺明細，不影響前一步 BB 的原解',()=>{
  const id='br-d40-CO-SB-2-R8.6';
  withoutDetail(id+'-F','QTs',()=>{
    const parts=read('extra/cold/'+id+'/QTs').split('## ');
    const bb=parts.find(s=>s.startsWith('選取節點'));
    assert.match(bb,/1\.96%.*-0\.004/);
    assert.doesNotMatch(bb,coarse);
    assert.match(parts.find(s=>s.startsWith('BB 棄牌後')),coarse);
  });
});

test('ICM 只在選到概略頻率時提示，切回全範圍和有逐手 EV 的牌就不再顯示',()=>{
  const id='br-t12265-CO-R20-F-F';
  withoutDetail(id,'A8s',()=>{
    const table=strategyTables().find(x=>x.id==='t12265'),spot='BB-CO-jam';
    for(const hand of ['A8s','AA','']){
      const html=comparison(table,7,4,false,{spot,hand,metric:'call'}).split('<details')[0];
      const md=read('strategy/t12265/7/4/'+spot+'/'+(hand||'all')+'/call');
      for(const output of [html,md]){
        assert.equal(coarse.test(output),hand==='A8s',hand||'全範圍');
        assert.equal(output.includes('約 100.'),hand==='A8s');
      }
    }
  });
});

test('單格缺漏只改變該手的分配與使用它的回應範圍，補回後估算提示消失',()=>{
  const id='d30-CO-SB-3';
  const pair=hand=>read('pair/30/CO/SB/3/defender/flat/'+hand);
  const response=()=>section(read('spot/d30-CO-SB-2/AA'),id);
  assert.ok(nodes[id].hands.A8s);
  assert.doesNotMatch(pair('A8s'),coarse);
  assert.doesNotMatch(response(),coarse);
  withoutDetail(id,'A8s',()=>{
    assert.match(pair('A8s'),coarse);
    assert.doesNotMatch(pair('AA'),coarse);
    assert.match(response(),coarse);
  });
  assert.doesNotMatch(pair('A8s'),coarse);
  assert.doesNotMatch(response(),coarse);
});

test('有逐手資料但極少採取的行動，在牌型表和扣牌後的回應圖都不能顯示為零',()=>{
  const byHand={},reply={};
  const bb=nodes['i25-BB-UTG'];
  assert.equal(bb.hands['65o'].freq[0],.0004);
  renderComposition(byHand,bb,'T8o');
  assert.match(byHand.innerHTML,/65o　＜0\.1%/);
  assert.doesNotMatch(byHand.innerHTML,/--width:[＜＞]/);
  const host={parentElement:{open:true},replaceChildren(){},querySelector(){return reply}};
  renderOpposition(host,nodes['i25-LJ'],'AA');
  assert.match(reply.innerHTML,/全下[^\n]*＜0\.1%/);
  assert.doesNotMatch(reply.innerHTML,/width:[＜＞]/);
  assert.doesNotMatch(reply.innerHTML,coarse);
  assert.match(section(read('spot/i25-LJ/AA'),'i25-BB-LJ'),/全下[^\n]*＜0\.1%/);
});
