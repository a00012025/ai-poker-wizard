import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {readingPage} from './study/reader.js';

const spot={id:'srp80-btn-bb-Ah6d3c-X-vs-R2-vs-R10p4',hands:['Kd7d','KdQd'],turns:['7s','Qs','9d','9s']};
const article=impact=>{
  const page=articleById.get('ace-branches');
  const sections=[{title:'轉牌影響',impact,paragraphs:['先打小注','接了加注','發出河牌']}];
  return {...page,lesson:{...page.lesson,sections}};
};

test('actual raise and physical cards govern the next-card equity in both formats',()=>{
  const a=article(spot);
  for(const text of [articleText(a),readingPage(a.lesson,a)]){
    const part=text.split('接了加注')[1].split('發出河牌')[0];
    for(const n of ['10.4bb','43.97%','43.66%','46.99%','28.50%','46.62%','64.24%','53.53%','54.19%']){
      assert.ok(part.includes(n),n);
    }
  }
  const smaller=articleText(article({...spot,id:spot.id.replace('10p4','7p55')}));
  assert.ok(smaller.includes('51.51%')&&smaller.includes('27.25%'));
});

test('an impossible or repeated comparison never publishes a fallback range',()=>{
  for(const override of [
    {id:spot.id.replace('-vs-R10p4','')},{id:spot.id.replace('10p4','20')},
    {hands:['Kd7d','7dKd']},{hands:['Kd7d','AhQs']},{turns:['Ah','7s']},
    {turns:['7d','7s']},{turns:['Qd','7s']},{turns:['7s','7s']},
  ])assert.throws(()=>articleText(article({...spot,...override})));
});
