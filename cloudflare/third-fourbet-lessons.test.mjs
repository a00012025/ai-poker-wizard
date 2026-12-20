import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {thirdFourbetLessons} from './study/content/icm/third-fourbet-lessons.js';
import {thirdIds,thirdText} from './study/third.js';
import {readingPage,readerData} from './study/reader.js';
import {classes} from './study/hand-classes.js';
import showdown from './study/showdown.json' with {type:'json'};

const lesson=slug=>thirdFourbetLessons.find(l=>l.id==='third-fourbet-'+slug);
const series=slug=>lesson(slug).sections.map(s=>s.chart.rows.map(([,v])=>v));
const get=(table,price)=>nodes['fu-'+table+'-cold-BTN-'+price];
const two=x=>+x.toFixed(2);

// Independent suit enumeration for the article's conditional ranges.
// All rows are reached hands, and their frequencies already sum to one
// within the solver's rounding precision.
function confront(n,hero,action,select=()=>true){
  const i=n.actions.findIndex(a=>a.code===action);
  assert.ok(i>=0);
  const held=[hero[0]+'s',hero[1]+(hero[2]==='s'?'s':'h')];
  let weight=0,won=0;
  for(const [h,d] of Object.entries(n.hands)){
    if(!select(h))continue;
    let total=0,legal=0;
    for(const a of 'sdhc')for(const b of 'sdhc'){
      if(h.length===2?a>=b:h[2]==='s'?a!==b:a===b)continue;
      total++;
      if(!held.includes(h[0]+a)&&!held.includes(h[1]+b))legal++;
    }
    const w=d.reach*d.freq[i]*legal/total;
    weight+=w;
    won+=w*showdown.matrix[classes.indexOf(hero)][classes.indexOf(h)]/10000;
  }
  return {weight:two(weight),equity:weight?two(100*won/weight):null};
}

test('every study opens the same button decision twice with identical earlier investments and a real hand',()=>{
  const cases=[
    ['cover','KQo',9765,8011,'R24','RAI',6,32.5],
    ['nines','99',11617,10246,'R24','R24',4.5,31],
    ['induce','A4s',9648,7979,'R11','R11',5.5,19],
    ['queen','AQo',11594,10237,'R10','R10',5,17.5],
    ['ace-nine','A9s',11601,11588,'R9','R9',4.5,16],
  ];
  assert.deepEqual(thirdFourbetLessons.map(l=>l.id),cases.map(([key])=>'third-fourbet-'+key));
  for(const [key,h,t1,t2,a,b,paid,pot] of cases){
    const l=lesson(key),parts=l.thirdStudy.split('/'),ids=thirdIds(parts);
    assert.equal(l.focus,h);
    assert.equal(parts[3],h);
    assert.deepEqual(ids,['fu-'+t1+'-cold-BTN-'+a,'fu-'+t2+'-cold-BTN-'+b]);
    assert.deepEqual(l.nodeIds.slice(0,2),ids);
    const [left,right]=ids.map(id=>nodes[id]);
    assert.deepEqual(left.stacks,right.stacks);
    for(const n of [left,right]){
      assert.equal(n.actor,'BTN');
      assert.equal(n.pot,pot);
      assert.ok(n.hands[h].reach>0);
      assert.ok(n.line[0].startsWith('F-F-F-F-R2-R'+paid+'-F-F-'));
    }
    for(const id of l.nodeIds)assert.deepEqual(nodes[id].stacks,left.stacks,id);
  }
});

test('a lower call rate has more combos, and two suited kings account for only part of the equity change',()=>{
  const [rate,count,equity,ev,first]=series('cover');
  assert.deepEqual(rate,[4.34,11.37,71.67,53.7]);
  const expected=[get(8011,'RAI'),get(9765,'R24')].flatMap(n=>{
    const hands=Object.values(n.hands);
    return [two(hands.reduce((x,h)=>x+h.reach,0)),two(hands.reduce((x,h)=>x+h.reach*h.freq[1],0))];
  });
  assert.deepEqual(count,expected);
  assert.deepEqual(count,[57.58,41.26,150.73,80.94]);
  const jam=nodes[get(9765,'R24').parent];
  assert.deepEqual(equity,[36.88,40.6,38.79]);
  assert.equal(equity.at(-1),confront(jam,'KQo','R24',h=>!['KJs','KTs'].includes(h)).equity);
  assert.deepEqual(ev,[-.48951,-.07861,.07544,.46362]);
  assert.deepEqual(first,[55.05,43.88,42.36,57.64]);
});

test('opposite risk premiums and lower pairs are measured from the correct seats after the 4.5bb 3bet',()=>{
  const [first,risk,base,pairs,eq]=series('nines');
  assert.deepEqual(first,[92.57,58.24,48.34]);
  assert.deepEqual(risk,[8.51,12.74,4.81,14.93]);
  assert.deepEqual(base,[355.29,124.29,264.12,85.87]);
  const parents=[10246,11617].map(t=>nodes[get(t,'R24').parent]);
  assert.deepEqual(pairs,parents.flatMap(n=>['2345678','TJQKA'].map(ranks=>
    confront(n,'99','R24',h=>h.length===2&&ranks.includes(h[0])).weight)));
  assert.deepEqual(pairs,[25.94,24,12.12,24]);
  assert.deepEqual(eq,[52.94,48.52,47.65,42.99]);
});

test('CO holding AA leaves only half the suited ace combinations and can lose some calls by inviting a 5bet',()=>{
  const [aces,four,ev,all,target]=series('induce');
  assert.deepEqual(aces,[98.23,1.77,.01,99.99]);
  assert.deepEqual(four,[100,0,18.13,81.87]);
  assert.deepEqual(ev,[.07419,.07094,-1.32808]);
  assert.deepEqual(all,[49.81,53.2,8.14]);
  assert.deepEqual(target,['A3s A4s A5s','88 99'].flatMap(set=>
    [['R11','R30'],['R30','C']].map(([price,action])=>
      confront(get(9648,price),'AA',action,h=>set.split(' ').includes(h)).weight)));
  assert.deepEqual(target,[4.72,0,5.67,7.02]);
});

test('raw showdown equity cannot price a live 5bet option; count only the AQo that first 3bet',()=>{
  const [actions,eq,gaps,kickers,mass]=series('queen');
  assert.deepEqual(actions,[75.39,24.61,18.2,81.8]);
  assert.deepEqual(eq,[51.81,51.71,52.24,52.29]);
  assert.deepEqual(gaps,[.1017,-.03419,.0848,.08437]);
  const co=nodes[get(11594,'R10').parent];
  assert.deepEqual(kickers,['AQo','A2s'].map(h=>confront(co,h,'R10',x=>['AJo','ATo'].includes(x)).equity));
  assert.deepEqual(kickers,[73.75,32.38]);
  assert.deepEqual(mass,[3.67,3.66,7.23,1.78]);
});

test('filtering four specified offsuit hands is a range experiment, never the actual reply to a shove',()=>{
  const [choices,jam,ev,parts,experiment]=series('ace-nine');
  assert.deepEqual(choices,[100,10.17,89.83]);
  assert.deepEqual(jam,[51.06,51.81,54.24]);
  assert.deepEqual(ev,[-.0382,-.15256,.02138,.04413]);
  assert.deepEqual(parts,[.83,20.54,20.35,24.55]);
  const low=['K4o','K5o','J5o','J8o'];
  assert.deepEqual(experiment,[11588,11601].flatMap(t=>[false,true].map(remove=>
    confront(nodes[get(t,'R9').parent],'A9s','R9',h=>!remove||!low.includes(h)).equity)));
  assert.deepEqual(experiment,[43.01,42.73,47.6,41.88]);
});

test('printable lessons expose every chart insight, the selected reply and its Markdown comparison',()=>{
  const chapter={name:'按鈕位面對 4bet',list:thirdFourbetLessons};
  for(const l of chapter.list){
    const html=readingPage(l,{chapter,related:[]});
    assert.equal(html.match(/data-material="third"/g)?.length,1);
    const {thirdStudy}=readerData(l).lesson;
    assert.ok(thirdText(thirdStudy.split('/')).includes('/study/'+thirdStudy+')'));
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.after<paragraphs.length&&chart.insight&&html.includes(chart.insight),l.id);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([,v])=>Number.isFinite(v)),chart.label);
    }
  }
});
