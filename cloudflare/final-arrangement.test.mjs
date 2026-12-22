import test from 'node:test';
import assert from 'node:assert/strict';
import {comparison,finalSeats,strategyTables,strategyText} from './study/strategy-panel.js';

const table=id=>strategyTables().find(t=>t.id==='t'+id);
const read=(id,h,v,spot,hand='all',metric='raise')=>
  strategyText(['strategy','t'+id,String(h),String(v),spot,hand,metric]);
const plain=html=>html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');

test('the same-stack comparison follows the acting LJ, SB and BB even if BTN moves',()=>{
  for(const [h,v,spot,keep,skip] of [
    [2,7,'LJ','f17214-LJ','t1053-LJ'],
    [6,7,'SB','f17464-SB','t1053-SB'],
    [7,5,'BB-BTN','t17468-BB-BTN','t1053-BB-BTN']
  ]){
    const md=read(17636,h,v,spot);
    assert.ok(md.includes('/spot/'+keep+'.md'),keep);
    assert.ok(!md.includes('/spot/'+skip+'.md'),skip);
  }
});

test('a different field, opening price or earlier bet size cannot enter the seat comparison',()=>{
  for(const [id,h,v,spot,skip] of [
    [17658,5,7,'BTN','ft-19254-BTN'],
    [1053,7,6,'BB-SB','t1377-BB-SB'],
    [17636,5,7,'BTN-BB3','ift-BTN-BB3'],
    [17636,7,5,'BB-BTN4-jam','t17657-BB-BTN4-jam']
  ]){
    // The 200-player field has its own separate comparison below these rows.
    const main=read(id,h,v,spot).split('\n## ').find(s=>s.includes('/spot/'));
    assert.ok(main&&!main.includes('/spot/'+skip+'.md'),skip);
  }
  assert.ok(read(17636,7,5,'BB-BTN4-jam').includes('/spot/t17468-BB-BTN4-jam.md'));
  assert.deepEqual(finalSeats(table(17636),'BB-BTN4-jam',2),[7,5]);
  assert.deepEqual(finalSeats(table(17636),'BTN-BB3',2),[5,7]);
});

test('a fixed 25bb button sees its small blind change while BB stays at 45bb',()=>{
  const t=table(17214);
  for(const [hand,values] of [['',['1.84%','1.19%']],['KJs',['65.91%','0.00%']],['AJo',['11.33%','48.63%']]]){
    // As more tables arrive another valid peer may sort first.
    const html=comparison(t,5,7,true,{spot:'BTN',hand,metric:'jam',compared:'t17213'});
    const section=html.split('data-panel="seating"')[1]?.split('</details>')[0];
    assert.ok(section?.includes('data-review="f17213-BTN"'),hand||'all');
    const md=read(17214,5,7,'BTN',hand||'all','jam');
    for(const text of [plain(section),md]){
      assert.match(text,/SB.{0,15}15\s*→\s*20/);
      assert.match(text,/5\.48\s*→\s*7\.93/);
      assert.match(text,/7\.67\s*→\s*9\.51/);
      assert.match(text,/12\.50\s*→\s*12\.50/);
      assert.match(text,/SB[^。]*2\.44 個百分點/);
      for(const value of values)assert.ok(text.includes(value),value);
      if(hand==='AJo')assert.match(text,/1\.84%[^。]*1\.19%[^。]*AJo[^。]*更常全下/);
    }
    if(hand==='KJs')assert.doesNotMatch(plain(section),/KJs[^。]*更常全下/);
    assert.ok(md.includes('/spot/f17213-BTN'+(hand?'/'+hand:'')+'.md'));
  }
});

test('holding CO fixed counts only remaining rivals, including a player moving from UTG to BB',()=>{
  const html=comparison(table(17636),4,7,true,{spot:'CO',hand:'',metric:'raise'});
  const panel=html.split('data-panel="seating"')[1]?.split('</details>')[0];
  assert.ok(panel?.includes('data-review="f17638-CO"'));
  assert.match(plain(panel),/BB.{0,15}15\s*→\s*45/);
  assert.match(plain(panel),/4\.63\s*→\s*17\.77/);
  assert.match(plain(panel),/BB[^。]*13\.14 個百分點/);
  assert.doesNotMatch(plain(panel),/undefined|NaN|\bRAI\b|F-F-/);
});

test('a missing forward RP still shows the reverse, without claiming to know the largest change',()=>{
  const current=table(17214),peer=table(17213);
  const saved=peer.rp[5*8+6];
  try{
    peer.rp[5*8+6]=null;
    const html=comparison(current,5,7,true,{spot:'BTN',hand:'',metric:'jam',compared:'t17213'});
    const panel=plain(html.split('data-panel="seating"')[1].split('</details>')[0]);
    assert.match(panel,/5\.48\s*→\s*—/);
    assert.match(panel,/7\.67\s*→\s*9\.51/);
    assert.doesNotMatch(panel,/2\.44 個百分點|NaN|undefined/);
  }finally{
    peer.rp[5*8+6]=saved;
  }
});

test('A8o raises less often even as the full small-blind range uses more non-all-in raises',()=>{
  const md=read(17213,6,5,'SB-BTN','A8o','raise');
  const html=comparison(table(17213),6,5,true,{spot:'SB-BTN',hand:'A8o',metric:'raise',compared:'t1334'});
  for(const text of [plain(html),md]){
    assert.match(text,/5\.72%[^。]*12\.86%[^。]*A8o[^。]*下降/);
    assert.ok(text.includes('29.71%')&&text.includes('13.98%'));
  }
});
