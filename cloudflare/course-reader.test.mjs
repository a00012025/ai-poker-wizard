import test from 'node:test';
import assert from 'node:assert/strict';
import {courseMap} from './study/course-map.js';
import {readingPage,readerData} from './study/reader.js';
import {articleText,studyText} from './study/documents.js';
import {articleById,chapters} from './study/course/library.js';

test('第一輪從一個單元直接到下一個判斷，已收編的牌例不占用主課編號',()=>{
  const units=chapters.flatMap(c=>c.units);
  const html=courseMap();
  assert.equal(units.length,39);
  assert.ok(html.includes('39 課'),'課程地圖應用主課數計算，排除比較課與牌例');
  const current=readingPage(articleById.get(units[0].list[0].id).lesson);
  assert.equal(current.match(/class="next-read" href="([^"]+)"/)?.[1],'/study/lesson/'+units[1].list[0].id);
});
test('文字目錄先列出 39 個判斷，查詢牌例另有連結',()=>{
  const [start,more]=studyText('/study').split('## 進階專題');
  assert.equal(start.match(/\/lesson\//g).length,39);
  assert.ok(more.includes('/lesson/approach-open-small.md'));
});
test('BB 面對開池的課內能直接對照策略，複製文章也有相同手牌的理由',()=>{
  const source=articleById.get('core-bb');
  const page=readingPage(source.lesson);
  const doc=articleText(source);
  assert.ok(page.includes('data-decision-range'),'讀者可直接對照 BB 的 13×13 策略');
  assert.ok(doc.includes('13×13'));
  assert.ok(!doc.includes('## 換一個條件'));
  assert.ok(!page.includes('class="transfer"'));
  assert.ok(readerData(source.lesson).ranges?.length);
});

test('換獎金階段時，最常打的行動和各手的混合頻率用正確的分母',()=>{
  const l=articleById.get('core-icm-short-rfi').lesson;
  const range={label:'BB 對 BTN 最小加注',ids:['as20-BB-open','ai20-BB-open'],labels:['Chip EV','剩 152 人'],hand:'QJo'};
  const lesson={...l,sections:[{title:range.label,paragraphs:['BB 還有 4bb。'],range}]};
  const model=readerData(lesson).ranges?.[0];
  assert.ok(model,'翻前賽程對照應帶入整段範圍');
  const [first,last]=model.spots;
  assert.deepEqual(first.hands.QJo,[0,0,1]);
  assert.deepEqual(last.hands.QJo,[0,1,0]);
  assert.equal(last.actions[0].freq,.706685);
});

test('翻後範圍依花色到達權重彙總，兩家權益分布各自加總為一',()=>{
  const l=articleById.get('street-line-spade-queen').lesson;
  const range={label:'第二槍',ids:['c30-BTN-Ks7s2s-XB-C-9c-X'],labels:['同花面'],hand:'KQo'};
  const lesson={...l,sections:[{title:range.label,paragraphs:['BTN 拿 KQ。'],range}]};
  const model=readerData(lesson).ranges?.[0];
  assert.ok(model,'同花面應有可核對的分布');
  const [spot]=model.spots;
  assert.equal(spot.players.length,2);
  for(const p of spot.players)assert.ok(Math.abs(p.bands.reduce((a,b)=>a+b)-1)<.000001);
  assert.ok(Math.abs(spot.hands.KQs[3]-.17433)<.001);
  assert.equal(Object.keys(spot.hands).length,100);
  assert.equal(spot.combos.length,563,'應載入 563 個有逐手策略的花色組合');
  assert.ok(spot.combos.some(row=>row[0]==='KhQs'));
});

test('同一手牌各花色能針對同一尺寸比較，預設圖與複製文字都含實際組合',async()=>{
  const {rangeFigure}=await import('./study/course/range-view.js');
  const {rangeData,rangeText}=await import('./study/course/range-data.js');
  const m=rangeData({label:'KQ 打第二槍',ids:['c30-BTN-Ks7s2s-XB-C-9c-X'],labels:['9☘️'],hand:'KQo'});
  const html=rangeFigure(m);
  assert.ok(html.includes('data-compare-action'));
  assert.ok(html.includes('data-combo="KhQs"'));
  assert.ok(rangeText(m).includes('K❤️Q♠️'));
});

test('分布圖先用同一份未四捨五入的 equity 歸類，再顯示百分比',async()=>{
  const {rangeFigure}=await import('./study/course/range-view.js');
  const {rangeData}=await import('./study/course/range-data.js');
  const id='srp30-co-bb-As7d4h-X';
  const model=rangeData({label:'39.95% 不應歸在四成以上',ids:[id],labels:['CO'],hand:'Q9o'});
  const html=rangeFigure(model);
  assert.match(html,/data-combo="Qc9s" data-band="3"/);
  assert.match(html,/data-combo="Qd9h" data-band="3"/);
});

test('合併後保留的開池與盲戰牌例可以單獨重播和切換範圍',()=>{
  for(const id of ['core-rfi','core-bvb-preflop']){
    const e=articleById.get('case-'+id);
    const state=readerData(e.lesson);
    assert.ok(state[id==='core-rfi'?'opening':'blind'],id);
    assert.ok(readingPage(e.lesson).includes('/lesson/'+id));
    assert.ok(articleText(e).includes('/lesson/'+id+'.md'));
  }
});

test('K7s 三組花色只有兩組過牌，但兩者合計只占這格的 23.72%',async()=>{
  const {rangeFigure}=await import('./study/course/range-view.js');
  const {rangeData,rangeText}=await import('./study/course/range-data.js');
  const m=rangeData({label:'BTN 拿 K7s',ids:['three50-hj-btn-7d6c5c-X-vs-R4p1-C-9c-X'],labels:['50bb'],hand:'K7s'});
  const html=rangeFigure(m),md=rangeText(m);
  const cell=(c)=>html.split('data-combo="'+c+'"')[1].split('</button>')[0];
  for(const c of ['Ks7s','Kh7h'])assert.ok(cell(c).includes('11.86%'),c);
  assert.ok(cell('Kc7c').includes('76.28%'));
  assert.match(md,/K☘️7☘️[^\n]*占比 76\.28%/);
  assert.match(md,/K❤️7❤️[^\n]*占比 11\.86%/);
  assert.ok(md.includes('23.72%'));
});

test('一張圖只收錄部分花色時，分開標出整體和單一手牌的涵蓋比例',async()=>{
  const {rangeFigure}=await import('./study/course/range-view.js');
  const {rangeData,rangeText}=await import('./study/course/range-data.js');
  const m=rangeData({label:'UTG 拿 QQ',ids:['srp80-utg-bb-Ks7d2h-X-X-9c-X'],labels:['80bb'],hand:'QQ'});
  for(const body of [rangeText(m),rangeFigure(m)]){
    assert.ok(body.includes('1.93%'),'整段 UTG 範圍中的比重');
    assert.ok(body.includes('22.73%'),'一組 QQ 有明細，約 0.005 / 0.022');
    assert.ok(body.includes('0.005 組'));
  }
  const call=rangeData({label:'BTN 拿 TT',ids:['c30-BB3-7d6c5c-B-C-9c-vs-RAI'],labels:['30bb'],hand:'TT'});
  const md=rangeText(call);
  assert.match(md,/T🔷T☘️[^\n]*占比 62\.28%/);
  assert.ok(md.includes('97.66%'),'只用 0.334 組的明細，占全部 0.342 組的 97.66%');
});

test('逐手 EV 和 13×13 用同一組花色加權，不能把極少跟注顯示成從不跟注',async()=>{
  const {default:nodes}=await import('./study/data.js');
  const {strategyRows}=await import('./study/evidence.js');
  const {rangeData}=await import('./study/course/range-data.js');
  const {toolText}=await import('./study/tool-documents.js');
  for(const [id,hand] of [
    ['c30-BTN-Ks7d2h-X-vs-R1p15-vs-R3p8-C-7c-X-vs-R2p65','T9o'],
    ['c30-BTN-QhQd6h-X-vs-R1p15-C-9c','A3o']
  ]){
    const n=nodes[id];
    const grid=rangeData({ids:[id],labels:['30bb'],label:'轉牌',hand}).spots[0];
    const rows=strategyRows(n,hand);
    const frequency=rows.map(r=>r.freq);
    assert.ok(frequency.some(x=>x>0&&x<.000005));
    assert.deepEqual(frequency,grid.hands[hand]);
    assert.deepEqual(rows.map(r=>r.ev),n.hands[hand].ev);
    const md=toolText('/study/spot/'+id+'/'+hand);
    assert.ok(md.includes(hand+' ＜0.1%'));
    if(hand==='A3o')assert.ok(md.includes('A3o ＞99.9%'));
  }
});
