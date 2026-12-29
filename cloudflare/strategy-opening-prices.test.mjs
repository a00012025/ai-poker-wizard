import test from 'node:test';
import assert from 'node:assert/strict';
import {comparison,strategyTables,strategyText} from './study/strategy-panel.js';

function compare(id,spot){
  const t=strategyTables().find(row=>row.id===id);
  const html=comparison(t,0,7,false,{spot,hand:'',metric:'raise'});
  const text=strategyText(['strategy',id,'0','7',spot,'all','raise']);
  function row(key){
    const after=html.split('data-review="'+key+'"')[1];
    assert.ok(after,key);
    const visible=after.slice(after.indexOf('>')+1,after.indexOf('</button>')).replace(/<[^>]+>/g,' ');
    const md=text.split('\n').find(line=>line.includes('/spot/'+key+'.md'));
    assert.ok(md,key);
    return [visible,md];
  }
  return {row,html,text};
}

test('30bb ICM comparison preserves the Multi Size UTG reference and identifies unequal prices',()=>{
  const {row,html,text}=compare('t11564','UTG');
  for(const s of row('c30-UTG'))assert.match(s,/開到 2\.1bb/);
  for(const s of row('i15-UTG'))assert.match(s,/開到 2bb/);
  for(const s of [html,text])assert.match(s,/尺寸不同[^。]*不能[^。]*ICM/);
  assert.match(row('i15-UTG')[0],/RP 13\.9%/);
  assert.match(text,/RP %/);
});

test('BB response shows both the open and the available non-all-in 3bet',()=>{
  const {row}=compare('t11564','BB-UTG');
  for(const s of row('c30-BB-UTG'))assert.match(s,/UTG 開到 2\.1bb.*加到 8\.2bb/);
  for(const s of row('i15-BB-UTG'))assert.match(s,/UTG 開到 2bb.*加到 7bb/);
});

test('the covered BTN has two opening sizes before the 15bb all-in and SB has an equal 3.5bb reference',()=>{
  const {row,html,text}=compare('t9524','BTN');
  for(const s of row('t9524-BTN'))assert.match(s,/開到 2bb、14\.9bb(?!、15bb)/);
  for(const s of [html,text])assert.match(s,/非全下加注[^。]*合計/);
  const blind=compare('t11564','SB');
  for(const key of ['c30-SB','i15-SB'])for(const s of blind.row(key))assert.match(s,/開到 3\.5bb/);
  for(const s of [blind.html,blind.text]){
    assert.doesNotMatch(s,/這兩列[^。]*尺寸不同/);
    assert.match(s,/其他階段[^。]*尺寸不同/);
  }
  for(const s of blind.row('t11594-SB'))assert.match(s,/開到 4\.5bb/);
});

test('the same 10bb SB shove in both trees is not a change of price',()=>{
  const {row,html,text}=compare('t12265','BB-SB-jam');
  for(const key of ['s17636-BB-SB-jam','t12265-BB-SB-jam'])
    for(const s of row(key))assert.match(s,/SB 全下/);
  for(const s of [html,text])assert.doesNotMatch(s,/這兩列[^。]*尺寸不同/);
});
