import assert from 'node:assert/strict';
import test from 'node:test';
import {gzipSync} from 'node:zlib';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {readerData,readingPage} from './study/reader.js';

function entry(...hands){
  const page=articleById.get('open-middle');
  const sections=hands.map(hand=>({title:'主池和邊池',paragraphs:['BTN 全下。','假設你跟注。','再看一次。'],
    chart:{after:0,label:'原本跟注率',unit:'%',rows:[['AKo',50]],insight:'先看大盲。'},
    threeWay:{hand}}));
  return {...page,lesson:{...page.lesson,sections}};
}

test('the two denominators stay distinct, and no notional side result affects a flat call',()=>{
  const page=entry('AQs');
  const doc=articleText(page);
  for(const row of [
    'AQs | 跟 12bb | 36.20% | 29.25% | 14.48% | 56.27% | 0.00%',
    'AQs | 推 14bb | 36.28% | 32.34% | 8.33% | 59.33% | 46.16%',
    'AQs | 跟 12bb | 0.00% | 100.00% | 0.00%',
    'AQs | 推 14bb | 77.80% | 7.07% | 15.13%',
    'AKo | 推 14bb | 63.70% | 14.61% | 21.69%',
    'JJ | 推 14bb | 79.74% | 1.29% | 18.97%',
    'TT | 推 14bb | 84.91% | 1.15% | 13.94%',
  ])assert.ok(doc.includes(row),row);
  assert.ok(!doc.includes('37.83%'));
});

test('the summary converts the conditional risk to a proportion of all calls',()=>{
  const page=entry('AQs');
  for(const text of [readingPage(page.lesson,page),articleText(page)]){
    const visible=text.replace(/<[^>]*>/g,'');
    assert.match(visible,/59\.33%\s*×\s*77\.80%\s*≈\s*46\.16%/);
  }
});

test('the selected hand is readable in HTML and Markdown between setup and the rest of the section',()=>{
  const page=entry('JJ');
  const html=readingPage(page.lesson,page),doc=articleText(page);
  for(const text of [html,doc]){
    const ordered=['BTN 全下。','原本跟注率','假設你跟注。','40.40%','44.00%','79.74%','再看一次。'].map(k=>text.indexOf(k));
    assert.ok(ordered.every((v,i)=>v>=0&&(!i||v>ordered[i-1])),ordered);
    for(const clue of ['37bb','前五家','400 萬','兩盲','邊池','獎金 EV'])assert.ok(text.includes(clue),clue);
  }
  assert.ok(doc.indexOf('JJ | 跟 12bb')<doc.indexOf('AQs | 跟 12bb'));
  assert.ok(!html.includes('R11.9-R14'));
  assert.ok(!html.includes('margin95'));
});

test('native comparisons have no boot data and stay confined to the four displayed hands',()=>{
  const page=entry('TT','AQs');
  const full=readingPage(page.lesson,page),data=readerData(page.lesson);
  for(const s of page.lesson.sections)delete s.threeWay;
  const plain=readingPage(page.lesson,page);
  assert.deepEqual(data,readerData(page.lesson));
  assert.equal((full.match(/<input data-native type="radio" name="three-way-/g)??[]).length,8);
  assert.ok(!plain.includes('three-way-'));
  assert.ok(gzipSync(full).length-gzipSync(plain).length<2500);
});

test('a typo cannot silently fall back to another holding',()=>{
  const page=entry('AK');
  assert.throws(()=>readingPage(page.lesson,page),/three-way/i);
  assert.throws(()=>articleText(page),/three-way/i);
});
