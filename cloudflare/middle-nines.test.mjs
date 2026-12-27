import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';
import {rate} from './study/content/turn/seated-evidence.js';

const lj='srp35-lj-bb-9h7h3d-X',hj='srp35-hj-bb-9h7h3d-X';
function inspect(slug,id,h){
  const l=articleById.get('middle-nines-'+slug)?.lesson;
  assert.ok(l,slug);
  const {spectrum}=lessonStudy(l).controls;
  assert.deepEqual([spectrum[0],spectrum[5]],[id,h]);
  for(const k of l.nodeIds)assert.ok(nodes[k],k);
  return l.sections.map(s=>s.chart.rows.map(r=>r[1]));
}
test('both openers slow down with top set but bottom set keeps more top and middle pairs in play',()=>{
  const s=inspect('block',lj,'9s9c');
  assert.deepEqual(s[0],[90.76,90.52,89.79]);
  assert.deepEqual(s[1],[57.4,41.1,0]);
  assert.deepEqual(s[2],[24.046,72.138,72.138,82.938,27.646,82.938]);
  assert.deepEqual(s[3],[0,2.2,.1,0,5.2,38.2]);
  assert.deepEqual(s[4],[7.6,100]);
  assert.deepEqual(s[5],[55.9,29.6,0]);
  assert.deepEqual(s[6],[-.113,-.002,.248,-.163,-.002,.217]);
});

import {riverData} from './study/river-study.js';

const ljSmall=lj+'-vs-R1p95',ljMedium=lj+'-vs-R3p25',ljBig=lj+'-vs-R4p9';
test('diamond backdoors supply nine winners when one overcard is insufficient on 973, even versus the same c-bet',()=>{
  const s=inspect('backdoor',ljSmall,'Ad5d');
  assert.deepEqual(s[0],[37.2,40.52,19.9]);
  assert.deepEqual(s[1],[0,97.5,0,96.7]);
  assert.deepEqual(s[2],[1.695,2.021,-.296,.287]);
  assert.deepEqual(s[3],[6.82,0,27.27,15.91]);
  const {sections:parts}=articleById.get('middle-nines-backdoor').lesson;
  const r=riverData(parts[3].riverStudy).games;
  assert.deepEqual(r.map(row=>row.map(cards=>cards.filter(c=>c[1]===1).length)),[[3,0],[12,7]]);
  assert.deepEqual(s[4],[6.82,6.82,15.91,34.09]);
  const [spade,diamond]=riverData(parts[4].riverStudy).games;
  assert.deepEqual([spade,diamond].map(([cards])=>cards.filter(c=>c[1]===1).length),[7,15]);
  assert.deepEqual(s[5],[19.9,26.21,31.21]);
  assert.deepEqual(s[6],[40.52,41.87,41.56]);
  assert.deepEqual(s[7],[.287,-.002,-.506,.203,-.068,-.535]);
  assert.deepEqual(s[8],[-.296,-.734,-1.443,-.343,-.841,-1.408]);
});

test('55 has the higher unconditional share but 65 has more equity against pairs, and two unequal gutshots',()=>{
  const s=inspect('two-ends',ljBig,'6s5s');
  assert.deepEqual(s[0],[45.42,38.2,26.92,31.21]);
  assert.deepEqual(s[1],[2.231,1.097,-1.237,1.12]);
  assert.deepEqual(s[2],[65.94,41.79,10.73,32.28,11.59,32.74]);
  assert.deepEqual(s[3],[4.55,18.18,9.09]);
  assert.deepEqual(s[4],[100,100,79.55,90.91]);
  assert.deepEqual(s[5],[100,90.91,79.55,0]);
  const {sections:parts}=articleById.get('middle-nines-two-ends').lesson;
  const count=i=>riverData(parts[i].riverStudy).games[0].map(cards=>cards.filter(c=>c[1]===1).length);
  assert.deepEqual(count(4),[44,44,35,40]);
  assert.deepEqual(count(5),[44,40,35,0]);
  assert.deepEqual(s[6],[.565,-.249,-1.237,1.92,1.472,1.12]);
  assert.deepEqual(s[7],[.448,-.135,-.886,.401,-.141,-.86]);
  assert.deepEqual(s[8],[-1.237,1.12,-1.404,1.155]);
});
test('same pair has different reasons to continue with one heart, two kings cannot be treated as one draw',()=>{
  const rows=inspect('heart',ljMedium,'6h6d');
  assert.deepEqual(rows[0],[99.9,.1,.1,99.5]);
  assert.deepEqual(rows[1],[51.63,49.33,51.33,48.87]);
  assert.deepEqual(rows[2],[25,4.55,4.55,2.27]);
  assert.deepEqual(rows[3],[6.177,6.854,6.296,7.62]);
  assert.deepEqual(rows[4],[.495,.009,.451,.04]);
  assert.deepEqual(rows[5],[-.044,.031,-.018,.045]);
  assert.deepEqual(rows[6],[.009,.04,-.033,.012]);
  assert.deepEqual(rows[7],[1.358,.934,.495,.009,-.486,-1.047]);
});
test('bottom two leaves top pair unblocked but loses all 44 river chances to Q9 on a paired nine',()=>{
  const rows=inspect('twopair',ljMedium,'7s3s');
  assert.deepEqual(rows[0],[80.26,79.65,79.78,79.16]);
  assert.deepEqual(rows[1],[0,100,0,100]);
  assert.deepEqual(rows[2],[5.881,8.721,7.522,11.178]);
  assert.deepEqual(rows[3],[2.943,2.001,4.747,3.254]);
  assert.deepEqual(rows[4],[95.45,9.09,9.09,95.45]);
  assert.deepEqual(rows[5],[87.5,0,17.05,95.45]);
  assert.deepEqual(rows[6],[-.196,.06,-.291,.027]);
  assert.deepEqual(rows[7],[24.2,60.9,0,.3,28,0]);
  assert.deepEqual(rows[8],[100,95.3,100,100]);
  assert.deepEqual(rows[9],[-.493,.001,-.782,-.17]);
});
test('the open-ended straight draw and the two overcards change leaders against a single pair',()=>{
  const rows=inspect('redraw',ljBig,'JhTh');
  assert.deepEqual(rows[0],[54.39,59.05,54.7,58.85]);
  assert.deepEqual(rows[1],[100,0,100,0]);
  assert.deepEqual(rows[2],[59.53,55.23,59.4,55]);
  assert.deepEqual(rows[3],[14.975,19.548,16.076,20.67]);
  assert.deepEqual(rows[4],[47.06,52.61,46.89,52.6]);
  assert.deepEqual(rows[5],[31.59,40.98,32.37,41.3]);
  assert.deepEqual(rows[6],[.341,-.31,.339,-.332]);
  assert.deepEqual(rows[7],[18,15,15,15]);
  assert.deepEqual(rows[8],[12,15,10,14]);
});

const large=lj+'-vs-R4p9',smallRaise=large+'-vs-R10p1';
test('the two combo draws induce similar folding but leave different value in the fold range',()=>{
  const r=inspect('fold-equity',large,'JhTh');
  assert.deepEqual(r[0],[39.06,38.48,39.58,38.48]);
  assert.deepEqual(r[1],[56.5,65.56,56.96,65.13]);
  assert.deepEqual(r[2],[24.756,29.84,26.6,31.969]);
  assert.deepEqual(r[3],[4.366,6.981,4.655,6.422]);
  assert.deepEqual(r[4],[0,1.411,0,1.996]);
  assert.deepEqual(r[5],[23.84,24.56,26.4,26.65]);
  assert.deepEqual(r[6],[49.52,51.68,50.29,52.22]);
  assert.deepEqual(r[7],[.341,-.31,.339,-.332]);
});


test('Ah removes nut draws, helps shoving in isolation and helps the smaller A9 raise even more',()=>{
  const r=inspect('ace-nine',large,'As9s');
  assert.deepEqual(r[0],[94,0,74.2,0]);
  assert.deepEqual(r[1],[3.859,0,4.096,0]);
  assert.deepEqual(r[2],[54.83,58.59,55.05,58.47]);
  assert.deepEqual(r[3],[41.37,43.47,44.36,46.86]);
  assert.deepEqual(r[4],[-3.22,-1.72,-1.083,.703]);
  assert.deepEqual(r[5],[4.46,5.611,5.454,6.604]);
  assert.deepEqual(r[6],[25.87,22.81,27.12,24.07]);
  assert.deepEqual(r[7],[4.461,5.913,5.454,6.816]);
  assert.deepEqual(r[8],[-.001,-.303,0,-.211]);
});


test('blocking heart check-raises improves JJ but retaining flat calls can be more valuable',()=>{
  const r=inspect('jacks',smallRaise,'JhJd');
  assert.deepEqual(r[0],[71.66,75.27,73.09,76.25]);
  assert.deepEqual(r[1],[99.9,5.9,100,23.7]);
  assert.deepEqual(r[2],[8.167,6.866,7.423,6.551]);
  assert.deepEqual(r[3],[27.5,22.91,23.2,19.95]);
  assert.deepEqual(r[4],[53.6,56.78,56.23,57.63]);
  assert.deepEqual(r[5],[0,93.9,0,76.3]);
  assert.deepEqual(r[6],[.233,-.004,.179,-.011]);
  assert.deepEqual(r[7],[21.9,23.67,22.02,24.01]);
  assert.deepEqual(r[8],[69.36,73.22,71.3,74.67]);
});

test('ThTc takes the extra raise size at both seats and flat calls replace shoves',()=>{
  for(const key of [large,hj+'-vs-R4p9']){
    assert.equal(rate(key,'JhTh','R10.1'),100);
    assert.ok(rate(key,'QhTh','R10.1')>80);
    assert.equal(rate(key,'Th8h','R10.1'),0);
  }
  const r=inspect('tens',smallRaise,'ThTc');
  assert.deepEqual(r[0],[48.25,99.9,22.7,99.7]);
  assert.deepEqual(r[1],[37.76,.1,44.6,.3]);
  assert.deepEqual(r[2],[26.61,26.19]);
  assert.deepEqual(r[3],[26.48,25.69]);
  assert.deepEqual(r[4],[7.82,18.34]);
  assert.deepEqual(r[5],[65.7,55.98]);
  assert.deepEqual(r[6],[74.1,75.49]);
  assert.deepEqual(r[7],[74.11,75.38]);
  assert.deepEqual(r[8],[-.0048,.1688,-.0005,.1302]);
});

test('a nonterminal KT call at the same apparent price cannot lock in either river or the final call value',()=>{
  const last=smallRaise+'-vs-R18p7-vs-RAI';
  const rows=inspect('king-ten',smallRaise,'KhTc');
  assert.deepEqual(rows[0],[77.7,0,20,2.3]);
  assert.deepEqual(rows[1],[19.92,19.72]);
  assert.deepEqual(rows[2],[31.29,28.46]);
  assert.deepEqual(rows[3],[2.967,-.113,6.249,6.206]);
  assert.deepEqual(rows[4],[100,100,0,0]);
  assert.deepEqual(rows[5],[26.19,7.42,66.39]);
  assert.deepEqual(rows[6],[6.206,-7.594]);
  assert.deepEqual(rows[7],[5.473,-5.042,-.408]);
  assert.deepEqual(rows[8],[0,-.113,.024,.018]);
  assert.ok(articleById.get('middle-nines-king-ten').lesson.nodeIds.includes(last));
  assert.equal(rate(last,'KhTc','C'),100);
});


test('removing the same two aces from the response almost erases the AT shove gap, but AQ still prefers to flat in HJ',()=>{
  const r=inspect('ace-ten',smallRaise,'AdTh');
  assert.deepEqual(r[0],[.2,97.4,.2,46]);
  assert.deepEqual(r[1],[55.2,.2,49,25]);
  assert.deepEqual(r[2],[82.9,58.4,13.4,5.8]);
  assert.deepEqual(r[3],[.385,.829,.768,.999]);
  assert.deepEqual(r[4],[20,18.89]);
  assert.deepEqual(r[5],[26.61,26.21,27.22,27.02]);
  assert.deepEqual(r[6],[.475,.475,.592,.591]);
  assert.deepEqual(r[7],[.276,.038,.234,.103]);
  assert.deepEqual(r[8],[.067,-.024,.072,.017]);
  assert.deepEqual(r[9],[.024,.01,-.068,-.094]);
});

test('AT calls the second shove at both seats, while the increase in flats cannot by itself explain the first raise value',()=>{
  const r=inspect('ten-price',hj+'-vs-R4p9-vs-R10p1','AdTh');
  assert.deepEqual(r[0],[44.6,50.7]);
  assert.deepEqual(r[1],[26.48,26.71]);
  assert.deepEqual(r[2],[8.81,19.27]);
  assert.deepEqual(r[3],[35.9,1.8,87.1,42.6]);
  assert.deepEqual(r[4],[64.71,54.02]);
  assert.deepEqual(r[5],[28.73,27.93]);
  assert.deepEqual(r[6],[6.398,5.823]);
  assert.deepEqual(r[7],[-7.402,-7.977]);
  assert.deepEqual(r[8],[5.535,-4.79,-.51,5.582,-4.309,-1.115]);
  assert.deepEqual(r[9],[.235,.158]);
  const l=articleById.get('middle-nines-ten-price').lesson;
  for(const id of [lj,hj]){
    const last=id+'-vs-R4p9-vs-R10p1-vs-R18p7-vs-RAI';
    assert.equal(rate(last,'AdTh','C'),100);
    assert.ok(l.nodeIds.includes(last));
  }
});


test('a controlled AT comparison uses unrounded equity for the remaining calls',async()=>{
  const {shoveResult}=await import('./study/content/turn/turn-responses.js');
  const both=c=>!c.includes('Ac')&&!c.includes('Ad');
  const r=shoveResult(smallRaise+'-vs-RAI','AcTh',both);
  assert.ok(Math.abs(r.call.mass-19.617986)<.000001,r.call.mass);
  assert.ok(Math.abs(r.total-.474525)<.000001,r.total);
});
