import test from 'node:test';
import assert from 'node:assert/strict';
import {readingPage,readerData} from './study/reader.js';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';

function lesson(board='Ah6d3c',depth=80,hand='KQs'){
  const entry=articleById.get('open-middle');
  const [from,to]=['lj','btn'].map(seat=>'srp'+depth+'-'+seat+'-bb-'+board+'-X');
  const section={title:'換掉同一手的下注率',paragraphs:['先看組數','再看頻率','把結果加總'],rangeSwap:{from,to,hand}};
  return {...entry,lesson:{...entry.lesson,openingStudy:undefined,sections:[section]}};
}

test('HTML and copied Markdown place three steps and five signed examples between the setup and the deduction',()=>{
  const entry=lesson();
  const html=readingPage(entry.lesson,entry);
  const copy=articleText(entry);
  for(const text of [html,copy]){
    const a=text.indexOf('再看頻率'),b=text.indexOf('把結果加總');
    assert.ok(b>a&&a>0);
    const middle=text.slice(a,b);
    for(const term of ['A❤️6🔷3☘️','80bb','6.1bb','BB','56','266.624','114','652.848',
      '71.40%','86.22%','86.67%','+14.82','+0.45','試算','重新求解','百分點',
      '30.375%','95.325%','72.37%','71.57%','72.54%','70.58%','+0.974','0.576','+0.172','+1.144','−0.467','−0.816']){
      assert.ok(middle.includes(term),term);
    }
    assert.doesNotMatch(middle,/srp80-|F-F-|R2\.3|NaN|undefined/);
  }
  const exampleHands=[...copy.matchAll(/^(\w{3}) \| /gm)].map(m=>m[1]);
  assert.deepEqual(exampleHands.slice(0,5),['KQs','A9o','KQo','K7s','QJo']);
  const without={...entry.lesson,sections:[]};
  assert.deepEqual(readerData(entry.lesson),readerData(without));
});

test('a new board chooses its own exceptions, keeps the author’s first hand, and distinguishes a very small last step',()=>{
  const e=lesson('Ah9d6c',80,'KQo');
  e.lesson.sections[0].paragraphs=['只看這一張牌'];
  const copy=articleText(e);
  assert.ok(copy.indexOf('A❤️9🔷6☘️')>copy.indexOf('只看這一張牌'));
  assert.deepEqual([...copy.matchAll(/^(\w{2,3}) \| /gm)].map(m=>m[1]).slice(0,5),['KQo','K6s','77','33','44']);
  const short=articleText(lesson('As7d2c',50));
  assert.ok(short.includes('99.90%')&&short.includes('99.98%'));
  assert.doesNotMatch(short,/100\.001%|[+−]0\.00(?:\s|$)/);
  assert.throws(()=>articleText(lesson('Ah6d3c',80,'72o')),/72o/);
});
