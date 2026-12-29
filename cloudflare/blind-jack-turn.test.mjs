import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {riverData} from './study/river-study.js';
import {suitDecision} from './study/suit-decisions.js';
import nodes from './study/data.js';

const iso='iso-Jh9d7c-X-vs-R2-C-',open='c30-SB-Jh9d7c-X-vs-R2-C-';
function sections(slug,point,combo){
  const page=articleById.get('blind-jack-'+slug);
  assert.ok(page,slug);
  const {lesson}=page;
  assert.equal(lesson.spectrum,point);
  assert.deepEqual(lessonStudy(lesson).controls.spectrum.slice(3,6),['deal',nodes[point].actor==='SB'?'1':'0',combo]);
  for(const key of lesson.nodeIds)assert.ok(nodes[key],key);
  return lesson.sections;
}
const values=s=>s.chart.rows.map(r=>r[1]);

test('on a turn ace the flopped straight prefers half pot while AT and AJ mostly bet three quarters',()=>{
  const s=sections('straight',iso+'Ad-X','Tc8h');
  assert.deepEqual(values(s[0]),[30.9,33,55.5]);
  assert.deepEqual(values(s[1]),[93.13,82.41,85.85]);
  assert.deepEqual(values(s[2]),[100,.7,.5,0,90.1,97.8]);
  const r=riverData(s[3].riverStudy).games;
  assert.deepEqual(r[0][0].map(c=>c[1]).sort(),[...Array(9).fill(-1),...Array(35).fill(0)]);
  assert.deepEqual(values(s.at(-1)),[.298,-.049,-.095]);
});

test('a single queen of diamonds removes live calls when bluffing and live bluffs when catching',()=>{
  const b=sections('diamond-queen',iso+'Ad-X','Qd2c');
  assert.deepEqual(values(b[0]),[43.9,.5,76.8,.6,65.3,.5]);
  assert.deepEqual(values(b[1]),[98,0,100,0,97.6,0]);
  assert.deepEqual(values(b[2]),[40.86,37.88,41.47,38.52,40.93,37.94]);
  assert.deepEqual(values(b[3]),[.024,-.223,.048,-.123,.032,-.197]);
  const s=sections('queen-nine',iso+'Ad-X-vs-R9','Qd9s');
  assert.deepEqual(values(s[0]),[2.2,50.2,51.7]);
  assert.deepEqual(values(s[1]),[42.38,43.11,43.14]);
  assert.deepEqual(values(s[2]),[.012,.901,.751,1.107]);
  assert.deepEqual(values(s[3]),[-.112,.003,.007]);
  assert.deepEqual(values(s[4]),[42.38,43.11,42.32,42.59,42.09,41.81]);
});

test('both blind raise orders cede 2bb at similar frequencies, but the extra suited and offsuit aces switch seats',()=>{
  const s=sections('ace-lead',open+'Ad','AsQd');
  assert.deepEqual(values(s[0]),[24.64,24.26,63.47,62.77]);
  assert.deepEqual(values(s[1]),[100,73.69,0,23.98]);
  assert.deepEqual(values(s[2]),[12.33,19.29,24.93,8.86]);
  assert.deepEqual(values(s[3]),[5.02,.63,2.37,4.88]);
  assert.deepEqual(values(s[4]),[53.4,58.25]);
  assert.deepEqual(values(s[5]),[75.8,45.7,20.2,.2]);
});

test('the same QTo checks back or bets a quarter, and a river queen can lose to KT',()=>{
  const s=sections('queen-ten',open+'8s-X','QdTh');
  assert.deepEqual(values(s[0]),[24.6,100,7.7,35.7]);
  assert.deepEqual(values(s[1]),[4.16,.43,3.04,3.38]);
  assert.deepEqual(values(s[2]),[96.79,96.18,98.7,.3,0,97.6]);
  assert.deepEqual(values(s[3]),[96.59,93.18,77.27,50]);
  const [r]=riverData(s[3].riverStudy).games;
  assert.deepEqual(r.map(rows=>rows.find(x=>x[0]==='Qs')[1]),[0,-1,1,0]);
  assert.deepEqual(values(s[4]),[2.82,1.97,12.62,14.39,0,.8]);
  assert.deepEqual(values(s.at(-1)),[-.117,.114]);
});

test('J978 大盲面對半池，K9 和 A9 遇到的順子一樣多，河牌 K 的結果卻相反',async()=>{
  const {lessons}=await import('./study/course/turn/index.js');
  const {rangeData}=await import('./study/course/range-data.js');
  const {jointDeal}=await import('./study/deal-mass.js');
  const {riverOutcomes}=await import('./study/runout.js');
  const id=iso+'8s-vs-R6',n=nodes[id];
  const section=lessons.find(l=>l.id==='blind-jack-queen-ten').sections.find(s=>s.range?.ids.includes(id));
  const defence=rangeData(section.range).spots.find(s=>s.id===id);
  assert.equal(defence.example,'K9o');
  for(const [i,h] of ['Kd9h','Ad9h'].entries()){
    const decision=suitDecision(id,h),call=n.actions.findIndex(a=>a.code==='C');
    assert.equal(decision.freq[call],[.989,.419][i]);
    assert.equal(+decision.ev[call].toFixed(3),[.109,-.053][i]);
    const live=jointDeal(id).find(p=>p.pos==='SB').rows.filter(r=>!r.combo.includes(h.slice(0,2))&&!r.combo.includes('9h'));
    const mass=rs=>rs.reduce((t,r)=>t+r.reach,0);
    const share=p=>+(100*mass(live.filter(r=>p.test(r.key)))/mass(live)).toFixed(2);
    assert.equal(share(/T|65/),[43.74,43.77][i]);
    assert.equal(share(/^K[Q2-6]/),[13.38,16.42][i]);
    assert.ok(live.some(r=>r.combo==='Kc6c'&&r.reach>.18));
    assert.equal(riverOutcomes(n.board,h,'Kc6c').find(r=>r.card==='Kh').result,[1,-1][i]);
  }
});

test('after betting 3bb with QT, distinguish raises by weaker Tx from raises per full checked range',()=>{
  const lesson=articleById.get('blind-jack-queen-ten').lesson;
  for(const [line,freq] of [[iso,0],[open,.976]]){
    const id=line+'8s-X',price=id+'-vs-R3';
    assert.ok(lesson.nodeIds.includes(price));
    assert.equal(nodes[price].actor,'SB');
    assert.equal(nodes[price].pot,15);
    const i=nodes[id].actions.findIndex(a=>a.code==='R3');
    assert.equal(suitDecision(id,'QdTh').freq[i],freq);
  }
  const s=lesson.sections.at(-2);
  assert.deepEqual(values(s),[50.67,45.38,49.32,54.61,6.23,7.86]);
  assert.match(s.paragraphs.join(''),/假設|假如/);
});

test('on a deuce the same KJ has similar raw equity but faces different sets, straights and sizes',()=>{
  const s=sections('king-jack',iso+'2c-X','KsJs');
  assert.deepEqual(values(s[0]),[100,99.93,41.52,39.17]);
  assert.deepEqual(values(s[1]),[2.71,25.77,33.03,33.38,22.74,1.22]);
  assert.deepEqual(values(s[2]),[80.12,79.18,5.21,2.43,0,2.77]);
  assert.deepEqual(values(s[3]),[.8,30.17,63.74,68.53,35.47,1.1]);
  const games=riverData(s[4].riverStudy).games;
  assert.deepEqual(games.map(p=>p.map(g=>g.filter(c=>c[1]===1).length)),[[0,29],[9,38]]);
  assert.deepEqual(values(s[5]),[13.41,9.3,80.12,85.88,35.47,0]);
  assert.deepEqual(values(s[6]),[.012,.044,.096,.003]);
});

test('three jack-high straights differ in blocked two-pair holdings and the value of a river queen',()=>{
  const s=sections('heart-ten',iso+'8s-X','Th8c').slice();
  const [answer]=s.splice(4,1);
  assert.deepEqual(values(answer),[4.872,4.872,3.354,.646,.646,.447]);
  assert.deepEqual(values(s[0]),[85.84,86.71,86.61]);
  assert.deepEqual(values(s[1]),[84.2,71.9,0,5.7,0,99]);
  assert.deepEqual(values(s[2]),[87.5,87.5,89.77]);
  assert.deepEqual(values(s[3]),[5.518,5.518,3.801]);
  assert.deepEqual(values(s[4]),[3.41,6.82,3.41,45.45,50,45.45]);
  const games=riverData(s[4].riverStudy).games;
  assert.deepEqual(games.map(row=>row[0].filter(([,v])=>v===1).length),[0,3,0]);
  assert.deepEqual(values(s[5]),[.024,.167,-.262]);
  assert.deepEqual(values(s[6]),[99,59,0,13.3]);
  assert.deepEqual(values(s[7]),[-.262,-.033]);
});

test('six and nine interact with the lead very differently even with the same ten of hearts',()=>{
  const s=sections('six-lead',iso+'8s','Th6h').slice();
  const [reply]=s.splice(4,1);
  assert.deepEqual(values(reply),[8.94,5.905,2.965,1.694,.853,1.238]);
  assert.deepEqual(values(s[0]),[87.3,87.34,99.5,4.7]);
  assert.deepEqual(values(s[1]),[12.023,7.99,2.981,1.702]);
  assert.deepEqual(values(s[2]),[73.86,76.14,87.5,89.77]);
  const games=riverData(s[2].riverStudy).games;
  assert.deepEqual(games.map(row=>row.map(g=>g.filter(c=>c[1]===-1).length)),[[10,4],[9,3]]);
  assert.deepEqual(values(s[3]),[.853,1.238,.362,.362]);
  assert.deepEqual(values(s[4]),[.37,2.8,.87,.16]);
  assert.deepEqual(values(s[5]),[99.5,6.2,4.7,.4]);
  assert.deepEqual(values(s[6]),[.1,-.047,-.021,-.171]);
});

test('KJ against a check-jam clears 15.5 into 61, but removing only T9 crosses the calling boundary',()=>{
  const s=sections('king-call',iso+'Ad-X-vs-R9-vs-RAI','KsJs');
  assert.deepEqual(values(s[0]),[94.3,99.1]);
  assert.deepEqual(values(s[1]),[25.41,27.37]);
  assert.deepEqual(values(s[2]),[43.88,26.74,20.19,9.2]);
  assert.deepEqual(values(s[3]),[11.36,4.55,61.36,79.55]);
  assert.deepEqual(values(s[4]),[4.99,1.22,14.85,6.32]);
  assert.deepEqual(values(s[5]),[1.198,.376,-.377,-1.493]);
  assert.deepEqual(values(s[6]),[27.37,32.8,46.16]);
  assert.deepEqual(values(s[7]),[1.198,4.51,12.656]);
});

test('having a diamond in T8 removes draws that would call the shove but leaves the same Ax calls',()=>{
  const s=sections('diamond-eight',iso+'Ad-X-vs-R6-vs-R13p9','Tc8d');
  assert.deepEqual(values(s[0]),[84.5,99.7,85.41,69.8,84.3]);
  assert.deepEqual(values(s[1]),[93.74,95.12,95.25]);
  assert.deepEqual(values(s[2]),[15.58,9.08,7.92]);
  assert.deepEqual(values(s[3]),[1.215,.667,.573,3.73,3.73,3.73]);
  assert.deepEqual(values(s[4]),[88.16,87.43,85.11,93.26,94.8,94.98]);
  assert.deepEqual(values(s[5]),[37.589,38.782,38.879,37.623,38.397,38.317]);
  assert.deepEqual(values(s[6]),[.034,-.385,-.562]);
});
test('A2 facing a turn bet, checkraise and jam has zero equity against sets but enough bluff catchers',()=>{
  const s=sections('ace-deuce',iso+'Ad-X-vs-R6-vs-R13p9-vs-RAI','Ac2c');
  assert.deepEqual(values(s[0]),[17.38,44.14]);
  assert.deepEqual(values(s[1]),[0,0,68.18,86.36,95.45]);
  assert.deepEqual(values(s[2]),[99.3,0,100,73.5,99.5]);
  assert.deepEqual(values(s[3]),[34.41,35.68,6.4,23.51]);
  assert.deepEqual(values(s[4]),[0,30.85,5.53,7.77]);
  assert.deepEqual(values(s[5]),[44.14,20.67,13.41]);
  assert.deepEqual(values(s[6]),[16.328,2.008,-2.421]);
});

test('both half-pot bets have the same price but the range with more two-pair hands also has the weakest bluffs',()=>{
  const s=sections('queen-seat',open+'Ad-X-vs-R6','Qd9s');
  assert.deepEqual(values(s[0]),[12,12,6,6]);
  assert.deepEqual(values(s[1]),[99.8,.7,0,93.9]);
  assert.deepEqual(values(s[2]),[19.56,35.87,48.85,26.45,31.59,37.68]);
  assert.deepEqual(values(s[3]),[99.3,.8,92.4,.3,94.3]);
  assert.deepEqual(values(s[4]),[81.82,75,100]);
  assert.deepEqual(values(s[5]),[78.61,90.45,24.83,34.08]);
  assert.deepEqual(values(s[6]),[34.13,41.33]);
  assert.deepEqual(values(s[7]),[-.339,.161]);
});

test('85 has much less chance of winning at showdown than Q9 but benefits from chips behind',()=>{
  const s=sections('two-gaps',open+'Ad-vs-R6','8h5h');
  assert.deepEqual(values(s[0]),[34.13,20.71,35]);
  assert.deepEqual(values(s[1]),[2.191,-1.029,2.399]);
  assert.deepEqual(values(s[2]),[-.339,1.839,5.928]);
  assert.deepEqual(values(s[3]),[18.18,18.18,13.64]);
  assert.deepEqual(values(s[4]),[34.09,31.82,30.68]);
  assert.deepEqual(values(s[5]),[94.11,84.61,25.8,4.46,91.41,70.31,35.59,2.62]);
  const [r]=riverData(s[3].riverStudy).games;
  assert.deepEqual(r.map(cards=>cards.find(c=>c[0]==='Tc')[1]),[1,1,0]);
  const [d]=riverData(s[4].riverStudy).games;
  assert.deepEqual(d.map(cards=>cards.find(c=>c[0]==='7d')[1]),[1,-1,1]);
});

test('87 blocks a boat out against T8, and small raises find fewer one-pair callers in the opened pot',()=>{
  const s=sections('bottom-two',iso+'8s-X-vs-R3','8h7s');
  assert.deepEqual(values(s[0]),[59.83,56.19]);
  assert.deepEqual(values(s[1]),[53.3,100,42.9,0]);
  assert.deepEqual(values(s[2]),[0,97.6,26.8,53.2]);
  assert.deepEqual(values(s[3]),[.019,4.641,7.334,11.929]);
  assert.deepEqual(values(s[4]),[38.5,29.07,40.94,46.74]);
  assert.deepEqual(values(s[5]),[12.5,9.09,10.23]);
  const [r]=riverData(s[5].riverStudy).games;
  assert.deepEqual(r.map(g=>g.map(c=>c[1]).filter(x=>x===0).length),[3,0,3]);
  assert.deepEqual(values(s[6]),[48.68,39.92]);
  assert.deepEqual(values(s[7]),[-.015,-.485]);
});

test('with 65 a raise loses in a forced river checkdown and wins with actual river play, unlike QT',()=>{
  const s=sections('nine-high',open+'8s-X-vs-R6','6d5d');
  assert.deepEqual(values(s[0]),[96.11,81.27,57.26]);
  assert.deepEqual(values(s[1]),[0,99.3,100]);
  assert.deepEqual(values(s[2]),[93.86,70.66,36.93]);
  assert.deepEqual(values(s[3]),[86.36,3.41,72.73]);
  assert.deepEqual(values(s[4]),[34.67,63.33,1.99]);
  assert.deepEqual(values(s[5]),[7.743,7.138]);
  assert.deepEqual(values(s[6]),[4.179,2.442,-.605]);
  assert.deepEqual(values(s[7]),[-.553,.09,.252]);
  assert.deepEqual(values(s[8]),[25.65,25.097,4.427,4.679]);
  const [r]=riverData(s[3].riverStudy).games;
  assert.equal(r[1].filter(c=>c[1]===0).length,3);
  assert.equal(r[1].filter(c=>c[1]===1).length,0);
});

test('on J978, KT unblocks calls and overjams from 8x and can win on a queen where T8 chops',()=>{
  const s=sections('higher-straight',open+'8s-X-vs-R3','KdTh');
  assert.deepEqual(values(s[0]),[79,78.63]);
  assert.deepEqual(values(s[1]),[1,97.3,68.4,1.1]);
  assert.deepEqual(values(s[2]),[6.82,54.55,3.41,50]);
  const r=riverData(s[2].riverStudy).games;
  assert.deepEqual(r.flatMap(g=>g.map(cards=>cards.find(c=>c[0]==='Qc')[1])),[1,1,0,0]);
  assert.deepEqual(values(s[3]),[1.642,1.121,3.49,3.49]);
  assert.deepEqual(values(s[4]),[87.5,89.77]);
  assert.deepEqual(values(s[5]),[45.38,48.46,51.09,48.71,3.53,2.84]);
  assert.deepEqual(values(s[6]),[70.57,68.78,63.15,60.54]);
  assert.deepEqual(values(s[7]),[.141,.002,.145,-.115]);
});

const nineBig=open+'8s-X-vs-R6-vs-R13p9',nineSmall=open+'8s-X-vs-R3-vs-R12p9';
const nineIso=iso+'8s-X-vs-R3-vs-R8p95';

test('the BB does not fold out Tx, and receives three smaller sets with JJ but only one with 88',()=>{
  const s=sections('jam-sets',nineBig,'JsJd');
  assert.deepEqual(values(s[0]),[72.23,49.36,46.57,33.62]);
  assert.deepEqual(values(s[1]),[.9,100,100,1.4]);
  assert.deepEqual(values(s[2]),[12.727,0,2.889,5.71]);
  assert.deepEqual(values(s[3]),[26.14,23.86,12.5,10.23]);
  assert.deepEqual(values(s[4]),[.306,.626,.21,.306,0,.21]);
  assert.deepEqual(values(s[5]),[33.67,29.95,15.81]);
  assert.deepEqual(values(s[6]),[8.541,1.491,10.032,9.891]);
  assert.deepEqual(values(s[7]),[8.523,-.17,8.353,8.252]);
  assert.deepEqual(values(s[8]),[-.017,.141,.101,-.147]);
});

test('Q6 and Q5 have eight winners versus JJ and only three versus KT, while a cheaper call needs less equity',()=>{
  const s=sections('queen-draw',nineBig+'-vs-RAI','Qh6d');
  assert.deepEqual(values(s[0]),[0,0,67.1,66.6]);
  assert.deepEqual(values(s[1]),[4.55,9.09,18.18,18.18]);
  const a=riverData(s[1].riverStudy).games;
  assert.deepEqual(a.map(([cards])=>cards.filter(c=>c[1]===1).length),[0,4,8,8]);
  assert.deepEqual(values(s[2]),[18.18,6.82]);
  const [v]=riverData(s[2].riverStudy).games;
  assert.deepEqual(v.map(cards=>cards.filter(c=>c[1]===1).length),[8,3]);
  assert.deepEqual(values(s[3]),[9.17,8.94,17.32,17.32,17.38]);
  assert.deepEqual(values(s[4]),[-5.006,-5.147,-.032,-.032]);
  assert.deepEqual(values(s[5]),[7.55,.28,17.32,18.77]);
  assert.deepEqual(values(s[6]),[17.38,19.02]);
  assert.deepEqual(values(s[7]),[67.1,27.4]);
  assert.deepEqual(values(s[8]),[-.032,-.149]);
});

test('J9 blocks fewer calls from 87 than J7, and removing those calls makes a close jam lose to flatting',()=>{
  const s=sections('jack-push',nineIso,'Jd9s');
  assert.deepEqual(values(s[0]),[70.42,57.74,48.16,48.09]);
  assert.deepEqual(values(s[1]),[0,0,99.8,36.1]);
  assert.deepEqual(values(s[2]),[42.92,20.61,43.13,19.66]);
  assert.deepEqual(values(s[3]),[.791,.553,.288,.359]);
  assert.deepEqual(values(s[4]),[86.36,90.91,90.91,86.36]);
  assert.deepEqual(values(s[5]),[10.28,-5.095,5.185,5.146]);
  assert.deepEqual(values(s[6]),[23.95,31.182]);
  // Keep the same check-raise range. Calling only Tx is a different
  // adjustment from removing 87 alone, even though both favor a flat.
  assert.deepEqual(values(s[7]),[5.185,4.822,4.637,5.146]);
  assert.deepEqual(values(s[8]),[-1.704,-.718,.039,-.043]);
});

test('87 suit differences follow the weight of J7 even on a rainbow turn, without inferring the price from frequency',()=>{
  const s=sections('seven-block',nineIso+'-vs-RAI','8d7d');
  assert.deepEqual(values(s[0]),[67.9,76.3]);
  assert.deepEqual(values(s[1]),[22.16,24.76,25.49]);
  assert.deepEqual(values(s[2]),[13.64,9.09,77.27,13.64,9.09,77.27]);
  const [g]=riverData(s[2].riverStudy).games;
  assert.deepEqual(g.map(cards=>cards.find(c=>c[0]==='7s')[1]),[1,-1,1]);
  assert.deepEqual(values(s[3]),[.09962,.06422,.07799,.07799]);
  assert.deepEqual(values(s[4]),[83.26,79.92]);
  assert.deepEqual(values(s[5]),[11.09,11.58,77.21,77.21]);
  assert.deepEqual(values(s[6]),[16.74,21.78,20.08,21.19]);
  assert.deepEqual(values(s[7]),[-2.035,-.445]);
});
