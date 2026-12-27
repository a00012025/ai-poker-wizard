import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById,library} from './study/catalog.js';
import {lessonEquity} from './study/equity-lines.js';
import {jointDeal} from './study/deal-mass.js';
import {riverData} from './study/river-study.js';
import {suitDecision} from './study/suit-decisions.js';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';
import nodes from './study/data.js';
import {boardText} from './study/notation.js';

function lesson(slug){
  const item=articleById.get('priced-three-'+slug);
  assert.ok(item,slug+' missing from reading list');
  return item.lesson;
}
const values=(slug,i)=>lesson(slug).sections[i].chart.rows.map(([,v])=>v);

test('the 30bb T8s comparison separates four arrivals from the one heart draw and keeps 973 jams off the heart combo',()=>{
  const slug='ten-eight',l=lesson(slug);
  assert.deepEqual(lessonEquity(l),['c30-BB3-Jd5h3h-vs-R4p5','T8s','80','deal','0','Th8h','c30-BB3-Jd5h3h-vs-R4p5-vs-RAI']);
  assert.deepEqual(values(slug,0),[62.98,0,75,20.88,.05,14.95]);
  assert.deepEqual(values(slug,1),[99.7,52.5,0,100,100,0]);
  assert.deepEqual(values(slug,2),[25.6,8.6,0]);
  assert.deepEqual(values(slug,3),[38.89,54.55,18.18,69.7,43.33]);
  assert.deepEqual(values(slug,4),[9.186,8.523,8.898,8.903,17.349,16.863]);
  assert.deepEqual(values(slug,5),[47.73,31.82,34.09]);
  const c=l.sections[0].chart;
  assert.deepEqual(c.rows.map((_,j)=>chartColor(c,j)),Array.from({length:3},()=>[actionColors.fold,actionColors.jam]).flat());
});

test('after checking 973, the BB can check-raise AK without hearts while the nut draw flats',()=>{
  const slug='check-draw';
  assert.deepEqual(values(slug,0),[27.29,12.12]);
  assert.deepEqual(values(slug,1),[25.5,19.6,11.4,.5]);
  assert.deepEqual(values(slug,2),[18.66,47.3,42.65,63.21]);
  assert.deepEqual(values(slug,3),[41.2,20.4,0]);
  assert.deepEqual(values(slug,4),[49.39,28.38,34.24]);
});

test('on J97, T8s is virtually absent from the shoves against QQ despite the frequency of all-ins',()=>{
  const slug='straight';
  assert.deepEqual(values(slug,0),[33.2,15.99,50.81]);
  assert.deepEqual(values(slug,1),[0,97.4,100]);
  assert.deepEqual(values(slug,2),[3.998,.002,6,0,3.801,2.199]);
  assert.deepEqual(values(slug,3),[40.31,66.43,32.09,25.64]);
  assert.deepEqual(values(slug,4),[87.4,46.7,.7]);
  assert.deepEqual(values(slug,5),[92.84,92.97,89.31,89.21,78.35,56.39]);
});

test('JT makes different pairs but earns nearly identical shares when the big blind only calls',()=>{
  const slug='jack-ten';
  assert.deepEqual(values(slug,0),[.5,54,45.5,100,0,0]);
  assert.deepEqual(values(slug,1),[51.49,53.62,88.16,99.78]);
  assert.deepEqual(values(slug,2),[1.5,91.7,84,14.5]);
  assert.deepEqual(values(slug,3),[65.85,45.5,65.05,40.51]);
  assert.deepEqual(values(slug,4),[3.03,.51,.15,2.13]);
});

test('a larger bet on KKK leaves fewer quads against AA and gives the checked AQ a different raise size',()=>{
  const slug='fourth-king';
  assert.deepEqual(values(slug,0),[28.84,28.67]);
  assert.deepEqual(values(slug,1),[97.8,.1,53,34.2,34.7,49.6]);
  assert.deepEqual(values(slug,2),[10.341,1.14,12.294,20.61]);
  assert.deepEqual(values(slug,3),[77.57,96.54,72.87,90.07]);
  assert.deepEqual(values(slug,4),[91.8,76.7,0]);
  assert.deepEqual(values(slug,5),[46.12,35.53,20.63]);
});

test('rainbow and monotone K72: compare the checked blind, the opposite direction and which queen can still flush',()=>{
  const slug='spade-queen';
  assert.deepEqual(values(slug,0),[22.51,46.06,91.86]);
  assert.deepEqual(values(slug,1),[51.63,51.52]);
  assert.deepEqual(values(slug,2),[31.37,16.86,29.75,15.41,29.05,14.52]);
  assert.deepEqual(values(slug,3),[94.5,97.9,.7,72.6]);
  assert.deepEqual(values(slug,4),[19.33,20.76,44.4,47.47,92.6,94.43]);
});

test('all positive check weights are needed for T8s on A64, even when a reply is too rare for a hand picker',()=>{
  const slug='rare-check';
  assert.deepEqual(values(slug,0),[1.08,.57,6.55]);
  assert.deepEqual(values(slug,1),[.822,.425,4.727]);
  assert.deepEqual(values(slug,2),[2.83,6.84,.03,2.87,30.2,28.94]);
  assert.deepEqual(values(slug,3),[21.67,17.4,16.08,14.65,22.71,18.91]);
  assert.deepEqual(values(slug,4),[-.099,-.419,.436]);
});

test('before a c-bet the smaller 765 lead has more two pair while the jam includes small pocket pairs',()=>{
  const slug='ahead';
  assert.deepEqual(values(slug,0),[7.76,2.7,2.74]);
  assert.deepEqual(values(slug,1),[38,37.89,42.57,75]);
  assert.deepEqual(values(slug,2),[2.881,.371,1.282,0,0,1.429,0,.833]);
  assert.deepEqual(values(slug,3),[22.07,24.65,78.38,92.32]);
  assert.deepEqual(values(slug,4),[.546,0,.454,0]);
  assert.deepEqual(values(slug,5),[.145,-.312,11.739,13.865]);
});

test('the 3.8bb c-bet changes the call price to 31.84%, compared with 37.92% when HJ jams first',()=>{
  const slug='already-in';
  assert.deepEqual(values(slug,0),[34.19,17.76,33.93,17.31]);
  assert.deepEqual(values(slug,1),[99.5,0,0,79,0,53.4,0,93.7]);
  assert.deepEqual(values(slug,2),[2.832,0,4,0]);
  assert.deepEqual(values(slug,3),[31.82,32.55,31.54,34.08]);
  assert.deepEqual(values(slug,4),[-.012,.442,-.191,1.397]);
});

test('the suited ten-eight example keeps the very small 973 lead separate from the common check',()=>{
  const slug='ten-seats';
  assert.deepEqual(values(slug,0),[.708,.016]);
  assert.deepEqual(values(slug,1),[93.18,99.82]);
  assert.deepEqual(values(slug,2),[-.197,6.975,5.107,13.915]);
  assert.deepEqual(values(slug,3),[55.5,96.9]);
  assert.deepEqual(values(slug,4),[4.28,.17]);
  assert.deepEqual(values(slug,5),[93.9,0,.1,0]);
});

test('the same pocket queens can lose a quarter of a pot in equity when a jack-high bet becomes a king-high bet',()=>{
  const slug='queens';
  assert.deepEqual(values(slug,0),[91.7,74.4,32.8,45.9]);
  assert.deepEqual(values(slug,1),[68.99,75.03,54.2,31.78]);
  assert.deepEqual(values(slug,2),[2.649,2.633,4.887,4.203]);
  assert.deepEqual(values(slug,3),[-.036,.103]);
  assert.deepEqual(values(slug,4),[1.96,1.31]);
  assert.deepEqual(values(slug,5),[56.1,11]);
});

test('the lead on K72 is ten times rarer on the rainbow flop and the one-spade queens still call on monotone',()=>{
  const slug='lead-queen';
  assert.deepEqual(values(slug,0),[.39,3.78,1.34,3.4]);
  assert.deepEqual(values(slug,1),[.656,6.306,2.301,5.727]);
  assert.deepEqual(values(slug,2),[57.84,11.53,29.81,18.39]);
  assert.deepEqual(values(slug,3),[58.78,59.13,67.46,47.68]);
  assert.deepEqual(values(slug,4),[99.6,99.3,71,44.3]);
});

test('KKK: the bettor with 99 has opposite responses to the opposing raise according to his seat',()=>{
  const slug='nines';
  assert.deepEqual(values(slug,0),[17.39,15.74]);
  assert.deepEqual(values(slug,1),[.594,.06]);
  assert.deepEqual(values(slug,2),[49.79,37.75,52.58,36.84]);
  assert.deepEqual(values(slug,3),[94.5,68,31.8]);
  assert.deepEqual(values(slug,4),[54.67,76.95]);
});

test('on AKK a larger lead can lower AQ equity and raise QQ equity without making QQ profitable to call',()=>{
  const slug='half';
  assert.deepEqual(values(slug,0),[18.62,23.51,2.31]);
  assert.deepEqual(values(slug,1),[44.12,17.72,27.09,32,10.14,42]);
  assert.deepEqual(values(slug,2),[34.39,64.65,39.42,56.44,43.92,49.74]);
  assert.deepEqual(values(slug,3),[.009,-.294,-.016]);
  assert.deepEqual(values(slug,4),[18.9,81.5,0]);
});

test('AKK facing a tenth pot separates the rare 22 from the more frequent 88',()=>{
  const slug='deuces';
  assert.deepEqual(values(slug,0),[57.18,70.91,96.15,100]);
  assert.deepEqual(values(slug,1),[48.46,37.52,28.86,29.12]);
  assert.deepEqual(values(slug,2),[18.93,23.03,22.72,21.29]);
  assert.deepEqual(values(slug,3),[.131,.895,1]);
  assert.deepEqual(values(slug,4),[59,40.1,21.8,38.1,24.7,17.5]);
  assert.deepEqual(values(slug,5),[-.092,.018,.005,-.006]);
});

test('the heart queen and jack have similar equities but only check-raise frequently against the KK9 bet',()=>{
  const slug='red-queen';
  assert.deepEqual(values(slug,0),[58.98,19.18,25.47,28.72]);
  assert.deepEqual(values(slug,1),[53.29,52.09,53.45,52.73]);
  assert.deepEqual(values(slug,2),[.74,4.72,8.23,7.25]);
  assert.deepEqual(values(slug,3),[99.3,0,0,6.4]);
  assert.deepEqual(values(slug,4),[31.97,32.69,33.7,32.73]);
  assert.deepEqual(values(slug,5),[33.84,6.36,84.44,4.44,62.98,84.49]);
});

test('the third heart on 543 creates a made flush but both ends of six of hearts remain live',()=>{
  const slug='wheel';
  assert.deepEqual(values(slug,0),[2.32,41.78,47.15,15.76]);
  assert.deepEqual(values(slug,1),[47.82,51.91,50.76,68.81,42.24,68.87,59.37,98.6]);
  assert.deepEqual(values(slug,2),[37.7,9.8,50.8,9.8]);
  assert.deepEqual(values(slug,3),[26.8,0,0]);
  assert.deepEqual(values(slug,4),[0,97.73,95.45,97.73,100]);
});

test('J53 BTN jam with T8hh makes BB fold many queens and most 44 but no AK. Against the entire jam range 44 must fold',()=>{
  const slug='tens-four',l=lesson(slug);
  const id='c30-BB3-Jd5h3h-vs-R4p5-vs-RAI';
  assert.equal(l.spectrum,id);
  assert.equal(l.holding,'4s4c');
  assert.equal(nodes[id].pot,44.2);
  assert.deepEqual(values(slug,0),[43.43,23.39,45.45,28.94,81.82,56.45]);
  assert.deepEqual(values(slug,1),[8.437,8.114,8.437,6.022,8.437,6.296]);
  assert.deepEqual(values(slug,2),[10.74,12.15,25.5,15.03,54.03,47.41]);
  const games=riverData(l.sections[3].riverStudy).games;
  assert.deepEqual(games.map(g=>g.map(r=>r.filter(v=>v[1]===1).length)),[[1,2],[7,10],[16,18]]);
  assert.equal(games[0][0].find(r=>r[0]==='4h')[1],-1);
  assert.deepEqual(values(slug,4),[-2.917,-1.099,.499,17.417]);
  assert.deepEqual(values(slug,5),[6.585,0,1.385,.002,0,7.668,0,14.15]);
  assert.deepEqual(values(slug,6),[29.83,70.17,57.12,40.6]);
});

test('973 A6o sees exactly the same BTN shove combos after swapping one six. Neither T8hh nor a hand containing a six jams',()=>{
  const slug='tens-six',l=lesson(slug);
  const id='c30-BB3-9h7h3d-vs-R4p5-vs-RAI';
  assert.equal(l.spectrum,id);
  assert.equal(l.holding,'As6h');
  const rows=jointDeal(id).find(p=>p.pos==='BTN').rows;
  assert.ok(rows.every(r=>!r.combo.includes('6')&&r.combo!=='Th8h'));
  assert.deepEqual(values(slug,0),[25.07,0,28.42,60.3,28.83,100]);
  assert.deepEqual(values(slug,1),[.256,.256,.086]);
  assert.deepEqual(values(slug,2),[53.63,42.55,55.65,45.28]);
  const games=riverData(l.sections[3].riverStudy).games;
  assert.deepEqual(games.map(g=>g.map(r=>r.filter(v=>v[1]===1).length)),[[31,3,0],[34,11,0]]);
  assert.deepEqual(games.map(g=>g[0].find(r=>r[0]==='Jh')[1]),[-1,1]);
  assert.deepEqual(values(slug,4),[0,1.957,2.48,0,2.878,.801,0,1.555]);
  assert.deepEqual(values(slug,5),[2.492,0,.891,.385,.413,.504]);
  assert.deepEqual(values(slug,6),[27.97,38.83,28.08,41.43]);
});

test('each 3bet replay starts with the live suit and board shown in the introduction and links the bettor',()=>{
  for(const l of library.filter(l=>l.id.startsWith('priced-three-'))){
    const {id,combo}=l.dealStudy;
    assert.equal(l.nodeIds[0],id,l.id);
    assert.equal(l.holding,combo,l.id);
    assert.ok(l.intro.includes(boardText(combo))&&l.intro.includes(boardText(nodes[id].board)),l.id);
    assert.ok(suitDecision(id,combo)?.reach>0,l.id);
    for(const reply of l.nodeIds.filter(key=>key.includes('vs-R'))){
      assert.ok(l.nodeIds.includes(nodes[reply].parent),l.id+' omits bettor for '+reply);
    }
  }
});
