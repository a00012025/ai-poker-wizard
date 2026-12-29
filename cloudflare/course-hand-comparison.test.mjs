import assert from 'node:assert/strict';
import test from 'node:test';
import {rangeData,rangeText} from './study/course/range-data.js';

const sample={
  label:'比較雙方的範圍',labels:['BTN','BB'],
  ids:['c20-BTN-7d6c5c-vs-R1p8-C-9c-X','c20-BTN-7d6c5c-vs-R1p8-C-9c-X-vs-R1p8'],
  hand:'43o',index:1,handsBySpot:['AA','43o']
};

test('轉牌過牌後 BTN 的範圍沒有 43o，圖文保留空格，也顯示另一手可供比較的牌',()=>{
  const model=rangeData(sample);
  const md=rangeText(model);
  assert.equal(model.spots[0].hands['43o'],undefined);
  assert.match(md,/43o　未收錄或未到達/);
  assert.match(md,/AA　.*%/);
  assert.match(md,/43o　.*%/);
});

test('替代範例必須出現在對應的範圍內',()=>{
  assert.throws(()=>rangeData({...sample,handsBySpot:['43o','43o']}),/43o/);
});

test('行動 EV 指向當下選牌的明細，空格、近似格和反推算的範圍都不會連錯原本下注者',async()=>{
  const {rangeFigure}=await import('./study/course/range-view.js');
  const model=rangeData(sample);
  const active=model.spots[model.index];
  const original=rangeFigure(model);
  assert.ok(original.includes('href="/study/spot/'+active.id+'/43o"'));
  assert.ok(original.includes('跟注 <b>1.31%</b>'));
  assert.ok(original.includes('全下 <b>98.69%</b>'));
  assert.ok(original.split('data-combo="4h3d"')[1].split('</button>')[0].includes('跟注 100%'));
  const doc=rangeText(model);
  assert.ok(doc.includes('/study/spot/'+active.id+'/43o.md)'));
  assert.ok(doc.includes('/study/spot/'+model.spots[0].id+'/AA.md)'));
  assert.ok(!doc.includes('/study/spot/'+model.spots[0].id+'/43o.md)'));
  for(const change of [{hands:{}},{approx:['43o']},{sourceLabel:'原本下注方'}]){
    const single={...model,index:0,spots:[{...active,...change}]};
    const text=rangeText(single);
    assert.ok(!text.includes('/study/spot/'+active.id+'/43o.md)'));
    if(change.hands)assert.doesNotMatch(text,/4❤️3🔷　equity/);
    const html=rangeFigure(single);
    assert.ok(!html.includes('/study/spot/'));
    if(change.hands)assert.doesNotMatch(html,/data-combo=|data-compare-action/);
    else assert.match(html,/data-combo="4h3d"/);
  }
});

test('54s 全部花色都不到 0.005 組時，保留缺漏原因及另一個情境的頻率',async()=>{
  const {rangeFigure}=await import('./study/course/range-view.js');
  const m=rangeData({label:'BB 過牌加注後 BTN 回應',ids:['xr-call','c30-BTN-7d6c5c-XB'],
    labels:['BTN 回應','BB 面對下注'],hand:'54s'});
  const html=rangeFigure(m),md=rangeText(m);
  for(const text of [html,md]){
    assert.ok(text.includes('54s 的每種花色都低於 0.005 組'));
    assert.ok(text.includes('41.04%'));
    assert.ok(!text.includes('/study/spot/xr-call/54s'));
  }
  assert.ok(!html.includes('data-combo='));
  assert.ok(!html.includes('data-compare-action'));
  assert.ok(md.includes('/study/spot/c30-BTN-7d6c5c-XB/54s.md'));
});
