import test from 'node:test';
import assert from 'node:assert/strict';
import {comparison,strategyText} from './study/strategy-panel.js';
import tables from './study/icm.json' with {type:'json'};
import {seats} from './study/pair-grid.js';

const at=id=>tables.find(t=>t.id===id);
const parts=(id,h,hand='all',v=7)=>['strategy',id,String(h),String(v),seats[h],hand,'jam'];
const compare=(id,seat,hand='',final=true)=>comparison(at(id),4,7,final,{spot:seat,hand,metric:'jam'});
const panel='data-panel="opening-formats"';

test('a 40bb cutoff risking 20bb with deuces goes from shoving to folding and back',()=>{
  const html=compare('t17636','CO','22');
  assert.ok(html.includes(panel));
  const md=strategyText(parts('t17636',4,'22'));
  for(const [title,id] of [['Chip EV','s17636-CO'],['一般賽','t17636-CO'],['PKO','k17128-CO']]){
    assert.ok(md.includes('['+title+'](https://ai-poker-wizard.app/study/spot/'+id+'/22.md)'));
    assert.ok(html.includes('href="/study/spot/'+id+'/22"'));
  }
  assert.match(md,/全下有效籌碼 20bb \| 100% \| 0% \| 93\.03%/);
  assert.match(md,/加到 2bb \| 0% \| 0% \| 6\.97%/);
  assert.match(md,/Chip EV → 一般賽[^\n]*全下[^\n]*蓋牌/);
  assert.match(md,/一般賽 → PKO[^\n]*蓋牌[^\n]*全下/);
  assert.doesNotMatch(md,/PKO[^\n]*\d+\.\d+%的 RP/);
  assert.ok(html.includes('data-format-hand='));
});

test('a small blind has a limp and three different raise sizes, absent sizes stay blank',()=>{
  const md=strategyText(parts('t17657',6,'A9o'));
  assert.match(md,/limp \| 33\.65% \| 82\.92% \| 47\.89%/);
  assert.match(md,/加到 3bb \| 66\.3% \| — \| —/);
  assert.match(md,/加到 4bb \| — \| 17\.08% \| —/);
  assert.match(md,/加到 5bb \| — \| — \| 52\.11%/);
  assert.match(md,/全下有效籌碼 34bb \| 0\.05% \| 0% \| 0%/);
  const visible=md.replace(/\]\([^)]*\)/g,']');
  assert.doesNotMatch(visible,/\b(?:R\d+|RAI|MTTGeneral)\b|F-F/);
});

test('new field IDs join by ordered stacks, including a 2bb all-in and a separate 11bb non-all-in',()=>{
  const short=strategyText(parts('t17310',2,'22'));
  assert.match(short,/全下 2bb \| 100% \| 0\.01% \| 100%/);
  assert.doesNotMatch(short,/加到 2bb \|/);
  for(const key of ['f8080-LJ','f17310-LJ','f17125-LJ'])assert.ok(short.includes('/spot/'+key+'/22.md'));
  const big=strategyText(parts('t17467',0));
  assert.match(big,/加到 11bb \| — \| — \| 0\.01%/);
  assert.match(big,/全下 12bb \| 10\.4% \| 8\.58% \| ＜0\.01%/);
  assert.match(big,/\/spot\/f17129-UTG\.md/);
});

test('tables without a triple, BB replies and the timeline do not claim a three-format comparison',()=>{
  for(const sample of [
    compare('t1053','BTN'),compare('t17636','BB-BTN'),compare('t17636','BTN','22',false)
  ])assert.ok(!sample.includes(panel));
  assert.doesNotMatch(strategyText([...parts('t17636',5,'22'),'timeline']),/spot\/k17128-BTN\/22/);
});

test('a different field, stage, seat order or actor cannot borrow the matching configuration',()=>{
  const t=at('t17636');
  for(const sample of [
    {...t,field:200},{...t,stage:'T2'},{...t,remaining:16},
    {...t,stacks:at('t17638').stacks},{...t,lines:{CO:t.lines.BTN}},
    {...t,lines:{CO:t.lines['BB-CO']}}
  ]){
    const html=comparison(sample,4,7,true,{spot:'CO',hand:'22',metric:'jam'});
    assert.ok(!html.includes(panel));
  }
});

test('source rounding never invents a button limp or a zero-point transfer',()=>{
  const md=strategyText(parts('t17531',5,'97s')).split('## 同桌開池比較')[1];
  assert.match(md,/99\.99% \| 100% \| 100%/);
  assert.doesNotMatch(md,/limp|少 0 個|多 0 個/);
  assert.match(md,/四捨五入/);
  const onset=strategyText(parts('t17467',0)).split('## 同桌開池比較')[1];
  assert.doesNotMatch(onset,/前面都蓋牌/);
});
