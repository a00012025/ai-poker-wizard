import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';

const parent='srp50-btn-bb-Ah6d3c-X';
const prices=['R3p35','R1p2','R2'].map(r=>parent+'-vs-'+r);

function entry(denial){
  const page=articleById.get('ace-branches');
  const sections=[{title:'大盲棄牌',denial,paragraphs:['先固定兩手牌','比較三個尺寸','把跟注的牌放回來']}];
  return {...page,lesson:{...page.lesson,sections}};
}

test('the gain from folds uses the pot before betting, weighted by each exact hand’s fold frequency',()=>{
  const page=entry({prices,combos:['JdTc','QdTc']});
  const html=readingPage(page.lesson,page);
  const md=articleText(page);
  for(const source of [html,md]){
    const part=source.split('比較三個尺寸')[1].split('把跟注的牌放回來')[0];
    for(const x of ['46.89%','50.04%','1.431bb','46.86%','35.50%','1.015bb','0.561bb','1.171bb']){
      assert.ok(part.includes(x),x);
    }
  }
  assert.equal((html.match(/name="denial-0"/g)??[]).length,3);
  assert.ok(md.includes('J🔷T☘️')&&md.includes('Q🔷T☘️'));
});

test('a comparison rejects price changes that also change stacks, board or player, missing bets, and duplicate suits',()=>{
  for(const bad of [
    {prices:[prices[0],prices[0]]},
    {prices:[prices[1],prices[1].replace('btn','lj')]},
    {prices:[prices[2],prices[2].replace('50','80')]},
    {prices:[prices[1],prices[1].replace('Ah6d3c','As7d2c')]},
    {prices:[parent]},
    {combos:['KhKd','7h7d']},
    {combos:['TcJd','JdTc']},
    {combos:['JdTc']},
  ]){
    const page=entry({prices,combos:['KdQd','7h7d'],...bad});
    assert.throws(()=>articleText(page),/Invalid fold comparison/);
  }
});
