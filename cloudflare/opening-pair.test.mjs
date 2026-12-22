import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {readerData,readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';
import {articleById} from './study/catalog.js';
import {classes} from './study/hand-classes.js';
import {openingHands} from './study/opening-codec.js';
import nodes from './study/data.js';

const button={multi:'c50-BTN',single:'ft-8033-BTN',hand:'43s'};
const early={multi:'c40-UTG',single:'ft-8032-UTG',hand:'65s'};
const cutoff={multi:'c20-CO',single:'ft-7927-CO',hand:'A6o'};
const blind={multi:'c20-SB',single:'ft-7927-SB',hand:'AJo'};
function example(...pairs){
  const entry=articleById.get('open-middle');
  const sections=pairs.map(openingPair=>({title:'比較開池',paragraphs:['兩桌都蓋到你。'],openingPair}));
  return {...entry,lesson:{...entry.lesson,openingStudy:undefined,sections}};
}

for(const [spec,prices,values,changes] of [
  [button,['2.3bb','2.1bb'],['99.83%','-0.035bb','+0.00906bb'],['11.96','8.81','3.15','Q7o','K5o']],
  [early,['2.3bb','2bb'],['73.45%','-0.033bb','+0.00119bb'],['24.69','4.61','20.08','QJo','65s']],
  [cutoff,['2bb','2bb'],['33%','97.81%','+0.00007bb'],['10.70','10.16','0.53','T9o','A6o']]
]){
  test(spec.hand+' shows both prices, close EVs, and examples moving in opposite directions before any click',()=>{
    const entry=example(spec);
    const {actor,depth}=nodes[spec.multi];
    const html=readingPage(entry.lesson,entry);
    const start=html.indexOf('<figure class="opening-pair"');
    assert.ok(start>=0,'missing inline opening comparison');
    const pair=html.slice(start,html.indexOf('</figure>',start));
    assert.deepEqual([...pair.matchAll(/data-slot="(\w+)"/g)].map(m=>m[1]),classes);
    const output=pair.match(/<output[^>]*>([\s\S]+?)<\/output>/);
    assert.ok(output&&/EV\s*[+−-]\d+(?:\.\d+)?bb/.test(output[1].replace(/<[^>]+>/g,'')),'mark hand EV against fold');
    const copy=articleText(entry);
    for(const text of [pair.replace(/<[^>]+>/g,''),copy]){
      for(const term of [actor,depth+'bb',spec.hand,...prices,...values,...changes]){
        assert.ok(text.replaceAll('−','-').includes(term),term);
      }
    }
    const path='/study/ladder/'+actor+'/'+depth+'/'+spec.hand;
    assert.ok(pair.includes('href="'+path+'"')&&pair.includes('href="'+path+'/single"'));
    const url='https://ai-poker-wizard.app'+path;
    assert.ok(copy.includes(url+'.md')&&copy.includes(url+'/single.md'));
  });
}

test('the pair follows the second paragraph and its chart before the explanation in both reading formats',()=>{
  const entry=example(button,early);
  const [first,second]=entry.lesson.sections;
  first.paragraphs=['固定位置','換一棵樹','拆解異同'];
  first.chart={after:1,label:'範圍先備圖',rows:[['BTN',54.04]],unit:'%',insight:'看完總量'};
  second.paragraphs=['只有一段'];
  for(const text of [readingPage(entry.lesson,entry),articleText(entry)]){
    const pieces=['固定位置','換一棵樹','範圍先備圖','看完總量','+0.00906bb','拆解異同','只有一段','+0.00119bb'];
    const positions=pieces.map(p=>text.indexOf(p));
    assert.ok(positions.every((p,i)=>p>=0&&(!i||p>positions[i-1])),positions.join(','));
  }
});

test('two sections retain distinct defaults, and both compact maps decode every frequency and fold-relative EV',()=>{
  const {lesson}=example(button,blind);
  const wire=readerData(lesson).openingPairs;
  assert.ok(wire,'missing reader projection');
  const packed=JSON.stringify(wire);
  const models=JSON.parse(packed);
  assert.deepEqual(models.map(x=>x.hand),['43s','AJo']);
  const full=[];
  for(const [i,spec] of [button,blind].entries()){
    for(const [k,key] of ['multi','single'].entries()){
      const {actions,hands}=nodes[spec[key]];
      full.push(hands);
      const series=models[i].books[k];
      const decoded=openingHands(series,classes);
      assert.deepEqual(series.actions.map(a=>a.code),actions.map(a=>a.code));
      const fold=actions.findIndex(a=>a.code==='F');
      for(const [j,h] of classes.entries()){
        assert.deepEqual(decoded[h].freq,hands[h].freq,h);
        const deltas=hands[h].ev.flatMap((value,a)=>a===fold?[]:[+(value-hands[h].ev[fold]).toFixed(5)]);
        assert.deepEqual(series.ev.slice(j*deltas.length,(j+1)*deltas.length),deltas,h);
      }
    }
  }
  const dense=JSON.stringify(full);
  assert.ok(Buffer.byteLength(packed)<Buffer.byteLength(dense)/2);
  assert.ok(gzipSync(packed).length<gzipSync(dense).length);
  assert.equal(readerData(example().lesson).openingPairs,undefined);
});

test('displayed opening volume is weighted by the actual reach rather than assuming twelve full combos',()=>{
  // In this source the mixed K5o row has 11.988 combos. Rounding a twelve-combo projection gives 8.83.
  const spec={multi:'c30-SB',single:'f7979-SB',hand:'K5o'};
  const entry=example(spec);
  const view=readingPage(entry.lesson,entry);
  const output=view.slice(view.indexOf('<figure class="opening-pair"')).match(/<output[^>]*>([\s\S]+?)<\/output>/);
  assert.ok(output&&output[1].includes('8.82')&&output[1].includes('2.52'));
  assert.ok(articleText(entry).includes('8.82'));
});

test('a 10bb cutoff without small opens on the first tree still jams, and has no missing negative examples',()=>{
  const entry=example({multi:'c10-CO',single:'ft-8065-CO',hand:'97s'});
  const html=readingPage(entry.lesson,entry);
  const pair=html.slice(html.indexOf('<figure class="opening-pair"')).split('</figure>')[0];
  const copy=articleText(entry);
  for(const text of [pair.replace(/<[^>]+>/g,''),copy]){
    for(const term of ['31.45%','31.2%','0.46%','0.22%','98.85%','6.07'])assert.ok(text.includes(term),term);
    assert.doesNotMatch(text,/[有、]\s*。/);
  }
  assert.deepEqual([...pair.matchAll(/data-pair-hand="(\w+)"/g)].map(m=>m[1]),['AA','K9o']);
});

test('an opening pair cannot silently substitute a different seat, stack, book or unknown hand',()=>{
  for(const spec of [
    {...button,single:'ft-8033-CO'}, {...early,single:'ft-8033-UTG'},
    {...cutoff,single:'c20-CO'}, {...early,hand:'56s'}
  ])assert.throws(()=>readerData(example(spec).lesson),/opening pair/i);
});
