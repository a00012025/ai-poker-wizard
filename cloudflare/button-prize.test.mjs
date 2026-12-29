import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {readerData,readingPage} from './study/reader.js';
import {buttonPrize} from './study/button-prize-study.js';
import sample from './study/content/icm/button-reshove-folds.json' with {type:'json'};

function entry(...options){
  const source=articleById.get('open-middle');
  const sections=options.map(buttonPrize=>({title:'重算名次',paragraphs:['前五家都棄牌。','你在按鈕開到 2bb。','再看不同的分法。'],buttonPrize}));
  return {...source,lesson:{...source.lesson,sections}};
}

test('each article has native, independent seat and payout controls without extra reader data',()=>{
  const page=entry({seat:'BB',top:100},{});
  const html=readingPage(page.lesson,page);
  const groups=new Map();
  for(const element of html.match(/<input [^>]*data-native[^>]*>/g)??[]){
    const {name,value}=Object.fromEntries(['name','value'].map(key=>[key,element.match(new RegExp(key+'="([^"]+)"'))?.[1]]));
    const group=groups.get(name)??{values:[],checked:[]};
    group.values.push(value);
    if(/\bchecked\b/.test(element))group.checked.push(value);
    groups.set(name,group);
  }
  assert.equal(groups.size,4);
  assert.deepEqual([...groups.values()].map(g=>g.values.length),[2,6,2,6]);
  assert.deepEqual([...groups.values()].map(g=>g.checked),[['BB'],['100'],['SB'],['27']]);
  const state=readerData(page.lesson);
  for(const s of page.lesson.sections)delete s.buttonPrize;
  assert.deepEqual(state,readerData(page.lesson));
});

test('both the article and LLM copy keep the two branches, signed point differences and method',()=>{
  const page=entry({seat:'BB',top:100});
  for(const rendered of [readingPage(page.lesson,page),articleText(page)]){
    const text=rendered.replace(/<[^>]*>/g,'');
    const start=text.indexOf('你在按鈕開到 2bb。'),end=text.indexOf('再看不同的分法。');
    assert.ok(start>=0&&end>start);
    const values=text.slice(start,end);
    for(const clue of ['K5s','A9o','4bb','4.5bb','差距（%）','獨贏','平分','出局',
      '0.428%','12.26%','−0.13','−32.53','99.12%','67.39%','12.75bb',
      '3.505%','+0.799','3.502%','+0.795','99.999%','99.998%']){
      assert.ok(values.includes(clue),clue);
    }
  }
  const copied=articleText(page);
  assert.ok(!/foldKnown|winVsCalls|margin95|<input/.test(copied));
});

test('an unsupported prize cut or blind cannot silently show another comparison',()=>{
  for(const spec of [{seat:'BTN',top:27},{seat:'SB',top:151},{seat:'BB',top:'27'}]){
    const page=entry(spec);
    assert.throws(()=>readingPage(page.lesson,page),/button prize/i);
    assert.throws(()=>articleText(page),/button prize/i);
  }
});

test('winner-take-all follows chip share while a split earns the ICM of the split stack',()=>{
  for(const [seat,called] of [['SB',26],['BB',25.5]])for(const hand of ['K5s','A9o']){
    const {foldKnown:f,equityVsCalls:eq}=sample[seat.toLowerCase()].hands[hand];
    const result=buttonPrize(seat,hand,1);
    assert.ok(Math.abs(result.fold*3041-10)<1e-7);
    assert.ok(Math.abs(result.jam*3041-(f*18+(1-f)*called*eq))<1e-7);
  }
  // Independently weighted from the four ending stacks. Half the payout
  // after a win would understate the value of keeping 12.75bb in the field.
  for(const [seat,hand,n,fold,jam] of [
    ['SB','K5s',27,.0987794453,.1226050160],
    ['SB','A9o',100,.5110875486,.4991008193],
    ['BB','A9o',100,.5111707475,.5098642237],
    ['BB','A9o',150,.9911634453,.6918487935],
  ]){
    const result=buttonPrize(seat,hand,n);
    for(const [key,value] of Object.entries({fold,jam,delta:jam-fold}))assert.ok(Math.abs(result[key]-value)<1e-9,key);
  }
  assert.throws(()=>buttonPrize('BB','K5o',27),/button prize/i);
});
