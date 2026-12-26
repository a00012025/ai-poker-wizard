import assert from 'node:assert/strict';
import test from 'node:test';
import {gzipSync} from 'node:zlib';
import {actionOverlap} from './study/action-overlap.js';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {articleText} from './study/documents.js';
import {classes} from './study/hand-classes.js';
import {readerData,readingPage} from './study/reader.js';

const contrast={from:'c30-UTG',to:'t11618-CO',hand:'A9o'};
const mixed={from:'c20-BTN',to:'ai20-CO',hand:'A5s'};
const buttons={from:'t11618-BTN',to:'ai20-BTN',hand:'KQo'};
function examples(...specs){
  const entry=articleById.get('open-middle');
  const sections=specs.map(openingOverlap=>({
    title:'開池範圍',paragraphs:['先看兩個開池率。','把兩桌的牌攤開。','換一手牌。'],openingOverlap
  }));
  return {...entry,lesson:{...entry.lesson,openingStudy:undefined,sections}};
}

test('unopened hands start with every physical combo and include every open size, including a shove',()=>{
  const both=actionOverlap(nodes[mixed.from],nodes[mixed.to],'open');
  assert.ok(both);
  const at=key=>both.rows[classes.indexOf(key)];
  // BTN raises 17.5% and jams 82.5%. The other table opens all four 87s
  // even though its rounded raise and shove add up to only 99.99%.
  assert.equal(at('A5s').before,4);
  assert.equal(at('87s').after,4);
  assert.ok(Math.abs(at('65s').after-4*.0235/.9999)<1e-12);
  assert.ok(Math.abs(both.before-both.common-both.lost)<1e-10);
  assert.ok(Math.abs(both.after-both.common-both.added)<1e-10);
  const symmetric=actionOverlap(nodes[mixed.to],nodes[mixed.from],'open');
  assert.equal(symmetric.common,both.common);
  assert.equal(symmetric.lost,both.added);
});

test('an always-open hand cannot contribute a thirteenth combo when rounded actions add up to 100.01%',()=>{
  const result=actionOverlap(nodes[buttons.from],nodes[buttons.to],'open');
  for(const [hand,count] of [['KQo',12],['A7o',12],['99',6]]){
    const row=result.rows[classes.indexOf(hand)];
    assert.deepEqual([row.before,row.after],[count,count]);
  }
  assert.equal(result.lost,0);
  assert.ok(Math.abs(result.added-231.603095070493)<1e-10);
});

test('same seat and stack comparisons name the changed stacks and distinguish a raise from an all-in',()=>{
  const entry=examples(buttons);
  const copy=articleText(entry);
  const note=readingPage(entry.lesson,entry).replace(/<[^>]+>/g,' ');
  for(const text of [copy,note]){
    for(const term of ['BB 4bb','BB 16bb','CO 16bb','CO 4bb','11.9bb','全下 12bb','47.07%','52.93%']){
      assert.ok(text.includes(term),term);
    }
    assert.ok(!text.includes('12.0012'));
  }
  const line=copy.split('\n').find(s=>s.startsWith('KQo | '));
  assert.match(line,/全下 52\.93%.*全下 100%/);
});

test('the published lesson opens directly to a comparison of A9o at the two 19% tables',()=>{
  const entry=articleById.get('bubble-two-nineteens');
  assert.ok(entry);
  const html=readingPage(entry.lesson,entry);
  const fig=html.match(/<figure class="opening-overlap"[\s\S]*?<\/figure>/)?.[0];
  assert.ok(fig);
  assert.equal(readerData(entry.lesson).openingOverlaps[0].hand,'A9o');
  for(const text of [fig,articleText(entry)])for(const term of ['A9o','251.90','190.01','61.90'])assert.ok(text.includes(term));
});

test('sub-hundredth contributions remain in the intersection even when displayed hand rates look like zero',()=>{
  const model=actionOverlap(nodes[contrast.from],nodes[contrast.to],'open');
  assert.ok(model);
  const pair=model.rows[classes.indexOf('55')],king=model.rows[classes.indexOf('KTo')];
  assert.ok(Math.abs(pair.after-.0048)<1e-12);
  assert.ok(Math.abs(king.after-.0012)<1e-12);
  assert.ok(Math.abs(model.common-190.006)<1e-12);
});

test('a shove rounded away at table level remains a real action for a mixed pair',()=>{
  const from='i25-UTG';
  assert.equal(nodes[from].actions.find(a=>a.jam).freq,0);
  const entry=examples({from,to:contrast.from,hand:'QQ'});
  const note=readingPage(entry.lesson,entry).replace(/<[^>]+>/g,' ');
  const copy=articleText(entry);
  for(const text of [note,copy]){
    assert.ok(text.includes('全下 30bb'));
    assert.ok(text.includes('全下 0.01%'));
  }
});

test('changing the raise and shove split alone creates no extra combos in either direction',()=>{
  for(const [from,to,hand,mass] of [
    ['f7840-HJ','f17470-HJ','A5o',9.1776], // .7648 versus .5034 + .2614
    ['t12079-CO','f17541-CO','33',.0018], // .0003 versus .0001 + .0002
  ]){
    const {lesson}=examples({from,to,hand});
    const [overlap,left,right]=readerData(lesson).openingOverlaps[0].hands[hand];
    assert.ok(Math.abs(overlap-mass)<1e-12);
    assert.deepEqual([left,right],[0,0]);
  }
});

test('an opening comparison rejects a limp, a response, a missing decision or an unrecognised hand',()=>{
  for(const override of [{from:'c30-SB'},{to:'c30-BB-UTG'},{to:'no-such-table'},{hand:'9Ao'}]){
    const {lesson}=examples({...contrast,...override});
    assert.throws(()=>readerData(lesson),/opening overlap/i);
  }
});

test('a real reader and its Markdown agree on total mass, the default hand, and the two tiny mixed hands',()=>{
  const entry=examples(contrast);
  const html=readingPage(entry.lesson,entry);
  const fig=html.match(/<figure class="opening-overlap"[\s\S]*?<\/figure>/)?.[0];
  assert.ok(fig,'missing interactive opening overlap');
  assert.deepEqual([...fig.matchAll(/data-slot="(\w+)"/g)].map(m=>m[1]),classes);
  const note=fig.replace(/<[^>]+>/g,' ');
  const copy=articleText(entry);
  for(const text of [note,copy]){
    for(const term of ['UTG','30bb','Chip EV','2.1bb','CO','4bb','ICM','全下','19.02%','19%','252.18','251.90','190.01','62.17','61.90','A9o','12 組']){
      assert.ok(text.includes(term),term);
    }
  }
  for(const text of [html,copy]){
    const bounds=['把兩桌的牌攤開。','190.01','換一手牌。'].map(s=>text.indexOf(s));
    assert.ok(bounds.every((v,i)=>v>=0&&(!i||v>bounds[i-1])));
  }
  for(const [hand,rate,amount] of [['55','0.08%','0.0048'],['KTo','0.01%','0.0012'],['A5o','89.38%','10.73']]){
    assert.ok(copy.split('\n').some(row=>row.includes(hand)&&row.includes(rate)&&row.includes(amount)),hand);
  }
});

test('each inline range gets compact independent data and unrelated lessons carry none',()=>{
  const {lesson}=examples(contrast,mixed);
  const data=readerData(lesson).openingOverlaps;
  assert.ok(data);
  assert.deepEqual(data.map(d=>d.hand),['A9o','A5s']);
  const json=JSON.stringify(data);
  assert.ok(!json.includes('"ev"'));
  assert.ok(!json.includes('"stacks"'));
  assert.ok(gzipSync(json).length<gzipSync(JSON.stringify(nodes[contrast.from].hands)).length);
  assert.equal(readerData(examples().lesson).openingOverlaps,undefined);
});
