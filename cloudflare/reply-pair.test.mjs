import test from 'node:test';
import assert from 'node:assert/strict';
import {readingPage,readerData} from './study/reader.js';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';

const pair=(depth=80,board='Ah6d3c',price='R2')=>{
  const [from,to]=['lj','btn'].map(p=>'srp'+depth+'-'+p+'-bb-'+board+'-X-vs-'+price);
  return {from,to,combos:['KdQd','Ks7s']};
};

function lesson(spec=pair(),paragraphs=['先扣掉手牌','鎖住同樣的價格','再來看哪些牌留下']){
  const entry=articleById.get('open-middle');
  const section={title:'大盲會怎麼接？',paragraphs,replyPair:spec};
  return {...entry,lesson:{...entry.lesson,openingStudy:undefined,sections:[section]}};
}

test('the same two physical cards and 2bb wager condition all six branches in the figure and the copied lesson',()=>{
  const entry=lesson();
  const html=readingPage(entry.lesson,entry);
  const copy=articleText(entry);
  for(const content of [html,copy]){
    const start=content.indexOf('鎖住同樣的價格'),end=content.indexOf('再來看哪些牌留下');
    assert.ok(end>start&&start>0);
    const part=content.slice(start,end);
    // The stored equity is exactly 67665/100000. Discarding the third
    // decimal via binary toFixed would incorrectly print 67.66%.
    for(const text of ['A❤️6🔷3☘️','80bb','6.1bb','2bb','BB','K🔷Q🔷','22.8%','96.7%','權益','攤牌',
      '43.03%','80.64%','44.76%','28.84%','12.22%','36.65%','48.74%','40.06%',
      '80.8%','26.1%','43.07%','67.67%','36.04%','75.98%','21.34%','29.65%','33.91%','38.72%','多 7.8 個百分點','多 0.8 個百分點','多 12.6 個百分點','多 9.1 個百分點']){
      assert.ok(part.includes(text),text);
    }
    assert.doesNotMatch(part,/srp80-|RAI|F-F-|R2\.3|NaN|undefined/);
  }
  assert.equal(html.match(/class="reply-fan"/g).length,4);
  for(const action of ['BB 棄牌','BB 跟注','BB 加注'])assert.ok(html.includes(action),action);
  assert.match(copy,/K♠️7♠️/);
  assert.match(copy,/LJ .*?跟注 .*?257\.679 .*?44\.76% .*?28\.84%/);
  assert.match(copy,/BTN .*?加注 .*?99\.794 .*?14\.80% .*?38\.72%/);
  assert.deepEqual(readerData(entry.lesson),readerData({...entry.lesson,sections:[]}));
});

test('a smaller wager follows its own conditional branches even with reversed card order and one paragraph',()=>{
  const entry=lesson({...pair(50,'Ah6d3c','R1p2'),combos:['QdKd']},['比較這個尺寸']);
  const copy=articleText(entry);
  const start=copy.indexOf('比較這個尺寸');
  assert.ok(start>0&&copy.indexOf('1.2bb')>start);
  for(const text of ['50bb','K🔷Q🔷','76.8%','44.8%','48.53%','35.37%','51.23%','45.86%','多 5.0 個百分點','少 2.6 個百分點']){
    assert.ok(copy.includes(text),text);
  }
});

test('reject unrelated boards, prices and any hand missing from one branch rather than silently substituting',()=>{
  const p=pair(),small=pair(50,'Ah6d3c','R1p2');
  for(const spec of [
    {...p,to:p.from},{...p,to:pair(50).to},{...p,to:pair(80,'As7d2c').to},{...small,to:pair(50).to},
    {...p,to:p.to.split('-vs-')[0]}, {...p,combos:[]}, {...p,combos:['KdQd','QdKd']},
    {...p,combos:['Ks7s','8s4s']}, {...p,combos:['AhKh']}, pair(80,'Ah9d6c','R6p1')
  ]){
    assert.throws(()=>articleText(lesson(spec)),/reply pair/i,JSON.stringify(spec));
  }
});
