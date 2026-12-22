import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {readingPage} from './study/reader.js';

const start=p=>'srp80-'+p+'-bb-Ah6d3c-X-vs-R2-vs-R7p55';
const spot={from:start('btn'),to:start('lj'),hand:'K7s'};

function article(suitMix){
  const page=articleById.get('ace-branches');
  const sections=[{title:'花色怎麼加權？',suitMix,paragraphs:['先把四種花色拆開','大盲加到一樣大','再換一手牌']}];
  return {...page,lesson:{...page.lesson,sections}};
}

test('the displayed class rate weights each suit that bet 2bb, not the four suits equally',()=>{
  const page=article(spot);
  for(const body of [articleText(page),readingPage(page.lesson,page)]){
    const part=body.split('大盲加到一樣大')[1].split('再換一手牌')[0];
    for(const num of ['85.85%','74.35%','6.97%','13.41%','26.34%','7.55bb']){
      assert.ok(part.includes(num),num);
    }
  }
  const copy=articleText(article({...spot,hand:'KQs'}));
  assert.ok(copy.includes('40.36%')&&copy.includes('53.24%'));
});

test('price, flop and seat must match before comparing suits and all four must reach the bet',()=>{
  for(const change of [
    {to:spot.from},{to:spot.to.replace('7p55','5p35')},{to:spot.to.replace('6d3c','9d6c')},
    {to:spot.to.split('-vs-R7')[0]},{hand:'K7o'},{hand:'A7s'},
  ])assert.throws(()=>articleText(article({...spot,...change})));
});
