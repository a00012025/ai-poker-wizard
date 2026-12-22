import test from 'node:test';
import assert from 'node:assert/strict';
import {core,neighbors} from './study/catalog.js';
import {boardViews,boardLessonText} from './study/board-lesson.js';
import {readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';

const lesson=k=>core.find(l=>l.id==='core-mixed-'+k);
function lens(l){
  const setting=l.sections.find(s=>s.boardLesson).boardLesson;
  assert.ok(setting);
  const views=boardViews(setting);
  for(const item of Object.values(views)){
    for(const bins of item.bins)assert.ok(Math.abs(bins.reduce((a,b)=>a+b,0)-1)<1e-6);
    for(const e of item.examples)assert.ok(e.values.every(v=>Number.isFinite(v)&&v>=0&&v<=100));
  }
  return views;
}
const columns=l=>l.sections.filter(s=>s.chart).map(s=>s.chart.rows.map(([,v])=>v));

test('on A62, the same pair can gain for the button and lose for HJ when BTN reraises preflop',()=>{
  const l=lesson('eights');
  assert.ok(l);
  const view=lens(l);
  const [defend,aces,checks,raises,paid]=columns(l);
  assert.deepEqual(defend,[63.6,18.6,17.8]);
  assert.deepEqual(aces,[23.2,35.6]);
  assert.deepEqual(checks,[49.1,98.9]);
  assert.deepEqual(raises,[14.7,.2,26.2,92.5]);
  assert.deepEqual(paid,[2.155,.175]);
  assert.deepEqual(Object.keys(view),['HJ','BTN']);
  assert.deepEqual(view.HJ.examples.find(r=>r.key==='8h8d').values,[54.9,29.1]);
  assert.deepEqual(view.BTN.examples.find(r=>r.key==='8h8d').values,[52,57.6]);
  assert.deepEqual(view.HJ.averages,['50.4%','38.0%']);
  assert.deepEqual(view.HJ.bins.map(row=>+((row[0]+row[1]+row[2])*100).toFixed(1)),[28.7,56.5]);
  const md=boardLessonText(l.sections.find(s=>s.boardLesson).boardLesson);
  assert.ok(articleText(neighbors(l)).includes(md));
  assert.ok(readingPage(l).includes('class="board-lens"'));
  assert.ok(md.includes('54.9%')&&md.includes('29.1%'));
});

test('on 765 the player with the higher range average loses the very top of the distribution',()=>{
  const l=lesson('overpairs');
  assert.ok(l);
  const view=lens(l);
  assert.deepEqual(view.BTN.averages,['50.0%','52.1%']);
  assert.deepEqual(view.BTN.examples.find(e=>e.key==='AsAh').values,[76.4,70.8]);
  assert.deepEqual(view.HJ.examples.find(e=>e.key==='AsAh').values,[74.2,82.2]);
  const [over,high,wet,play,shove]=columns(l);
  const delta=columns(l).at(-1);
  assert.deepEqual(over,[4.2,18.5]);
  assert.deepEqual(high,[99.2,.8,99.4,.6]);
  assert.deepEqual(wet,[5.2,10.3,7.8,1]);
  assert.deepEqual(play,[55.6,57]);
  assert.deepEqual(shove,[80.4,.3,0]);
  assert.deepEqual(delta,[.569,-.12,-.808]);
});

test('in a 4bet pot only the acting range is filtered by the first flop action',()=>{
  const l=lesson('club-ten');
  assert.ok(l);
  const view=lens(l);
  assert.deepEqual(view.BTN.averages,['54.5%','48.3%']);
  assert.deepEqual(view.BTN.examples.find(x=>x.key==='ThTd').values,[59,50]);
  assert.deepEqual(view.CO.examples.find(x=>x.key==='AsAh').values,[73.2,73.2]);
  const [reraise,big,all,pairs,profit]=columns(l);
  assert.deepEqual(reraise,[31.5,29.5,52,95,100]);
  assert.deepEqual(big,[14.9,26.7]);
  assert.deepEqual(all,[34,87,55.4,7.4,0]);
  assert.deepEqual(pairs,[38,31.9,82.2,100,19.1,92.5]);
  assert.deepEqual(profit,[-.003,.151,-.006,.149]);
});

test('the same suited ace can dominate a specific AK yet have less equity against the whole bet',()=>{
  const l=lesson('ace-five');
  assert.ok(l);
  const view=lens(l);
  const [arrive,kick,composition,wet,raise,delta]=columns(l);
  assert.deepEqual(arrive,[52,80.7,85.6,100]);
  assert.deepEqual(kick,[17,92,83.5,22.6]);
  assert.deepEqual(composition,[41.9,54.4]);
  assert.deepEqual(wet,[83.5,51.7,15.9,8.8]);
  assert.deepEqual(raise,[1.4,99.1,96.3,.5]);
  assert.deepEqual(delta,[-.138,.167,-.121,-.483]);
  assert.deepEqual(view.SB.examples[0].values,[62.6,50.3]);
  assert.deepEqual(view.LJ.examples[0].values,[89.2,47.7]);
});

test('the BB price comparison follows two real bets after SB check-raises and catches a nine',()=>{
  const article=core.find(l=>l.id==='core-turn-raise-seats');
  const pre='iso-Ks7d2h-X-vs-R2-vs-R5p95-C-9c-vs-R';
  for(const price of ['5','9p95'])assert.ok(article.nodeIds.includes(pre+price));
  assert.deepEqual(columns(article).at(-1),[57.6,0,100,100]);
});

test('after checking, only a specific part of the original BTN betting range remains on 765',()=>{
  const replies=columns(lesson('overpairs')).at(-2);
  assert.deepEqual(replies,[3.24,0]);
});

test('after the flop raise, very few top pairs but almost all K9 and K7 check into the turn bet',()=>{
  const l=core.find(l=>l.id==='core-turn-raise-trap');
  assert.ok(l);
  const view=lens(l);
  assert.deepEqual(view.BB.examples.find(x=>x.key==='KhJd').values,[80.9,72.1]);
  assert.deepEqual(view.BB.examples.find(x=>x.key==='Kh9d').values,[93.3,93.9]);
  assert.deepEqual(view.BTN.examples.find(x=>x.key==='AhKd').values,[85.1,83.2]);
  const [checks,arrivals,shoves,delta,defend,river]=columns(l);
  assert.deepEqual(checks,[5.1,14.2,91,97.1]);
  assert.deepEqual(arrivals,[.137,.823,3.934,3.683]);
  assert.deepEqual(shoves,[100,100,0,.2]);
  assert.deepEqual(delta,[.492,.275,-.534,-.167]);
  assert.deepEqual(defend,[100,100,100,83.3,0,0]);
  assert.deepEqual(river,[49.3,42.4,54.4,50.2]);
  for(const seat of ['BTN','LJ']){
    const thru='c30-'+seat+'-Ks7d2h-X-vs-R1p15-vs-R3p8-C-9c-X-vs-R7p3';
    assert.ok([thru,thru+'-vs-RAI'].every(id=>l.nodeIds.includes(id)));
  }
});

test('follow the actual responses to a flop raise with both preflop paths preserved',()=>{
  const eights=lesson('eights'),over=lesson('overpairs');
  assert.deepEqual(columns(eights)[5],[99.8,78.5,35.7,99.8]);
  assert.deepEqual(columns(eights)[6],[50.9,0,31.8,0]);
  assert.deepEqual(columns(over)[5],[0,0,100,100]);
  assert.ok(eights.nodeIds.includes('hj3-Ad6s2h-X-vs-R1p5-vs-R7p45'));
  assert.ok(over.nodeIds.includes('hj3-7d6c5c-X-vs-R3p8-vs-RAI'));
});

test('a club in TT has distinct effects on how often CO calls and how much TT wins in those calls',()=>{
  const ten=lesson('club-ten'),five=lesson('ace-five');
  assert.deepEqual(columns(ten)[5],[24.6,26.3,42,43.9]);
  assert.deepEqual(columns(ten)[6],[100,100,.2,.2]);
  assert.equal(ten.sections.filter(s=>s.chart)[6].chart.unit,'%');
  assert.deepEqual(columns(five).at(-1),[0,30.8,0,0]);
  assert.ok(ten.nodeIds.includes('f80-co-btn-7d6c5c-B-vs-RAI'));
  assert.ok(five.nodeIds.includes('f80-lj-sb-7d6c5c-B-vs-R22p8'));
});
