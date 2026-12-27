import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText} from './study/documents.js';
import {riverData} from './study/river-study.js';
import nodes from './study/data.js';

const root='srp35-lj-bb-9h7h3d-X-vs-R1p95-C-';
const [qd,qc,eight]=['Qd','Qc','8d'].map(t=>root+t);

function inspect(slug,first,holding){
  const e=articleById.get('nines-diamond-'+slug);
  assert.ok(e,slug);
  const l=e.lesson,{spectrum}=lessonStudy(l).controls;
  assert.equal(spectrum[0],first);
  assert.equal(spectrum[5],holding);
  const doc=articleText(e);
  for(const key of l.nodeIds){
    assert.equal(nodes[key].mode,'ChipEV',key);
    assert.equal(nodes[key].depth,35,key);
  }
  const rows=l.sections.map(({chart:c})=>{
    assert.ok(doc.includes(c.label)&&doc.includes(c.insight),c.label);
    return c.rows.map(x=>x[1]);
  });
  return {rows,rivers:l.sections.filter(s=>s.riverStudy).map(s=>riverData(s.riverStudy).games)};
}

test('an eight adds straight outs against kings but JT is already there',()=>{
  const {rows:r,rivers}=inspect('six',eight,'Ad5d');
  assert.deepEqual(r[0],[26.77,41.7,46.4]);
  assert.deepEqual(r[1],[3,12,15]);
  assert.deepEqual(r[2],[30,34,9]);
  assert.deepEqual(r[3],[34.09,22.73,20.45]);
  assert.deepEqual(r[4],[0,0,5.75]);
  assert.deepEqual(r[5],[25.27,43.88,78.09]);
  assert.deepEqual(r[6],[.244,2.562,3.977]);
  assert.deepEqual(r[7],[3.977,3.933,3.842,2.506]);
  assert.deepEqual(r[8],[2.23,5.38,2.22,5.36,2.15,5.2]);
  assert.equal(rivers.length,2);
  const six=rivers[1][0].map(g=>g.filter(([card])=>card[0]==='6').map(([card,res])=>[card,res]));
  assert.ok(six[0].every(row=>row[1]===1));
  assert.deepEqual(six[1].filter(row=>row[1]===1),[['6d',1]]);
});
test('a second barrel before and after 8d, kings see made straights where JT sees value',()=>{
  const {rows:r}=inspect('kings',qd+'-X','KhKc');
  assert.deepEqual(r[0],[20.28,20.29,49.77]);
  assert.deepEqual(r[1],[78.72,69.42,13.31]);
  assert.deepEqual(r[2],[.27,9.51,36.68]);
  assert.deepEqual(r[3],[82.91,80.88,70.08]);
  assert.deepEqual(r[4],[0,0,8.09]);
  assert.deepEqual(r[5],[99.6,99.2,0]);
  assert.deepEqual(r[6],[.594,.66,-.053]);
  assert.deepEqual(r[7],[40.62,39.71,94.22]);
  assert.deepEqual(r[8],[61.7,38.2,0,0,94.9,4.9]);
  assert.deepEqual(r[9],[.001,-.053,1.23,1.236]);
});
test('only a real second barrel locks in these prices, including the raise with Ad5d',()=>{
  const {rows:r}=inspect('price',qd+'-X-vs-R8p15','Ad5d');
  assert.deepEqual(r[0],[52.13,52.13,45.26]);
  assert.deepEqual(r[1],[99.8,0,0]);
  assert.deepEqual(r[2],[27.83,41.67,44.75]);
  assert.deepEqual(r[3],[-.886,2.725,3.529]);
  assert.deepEqual(r[4],[-3.304,1.898,2.224]);
  assert.deepEqual(r[5],[0,48.35,4.1,47.55]);
  assert.deepEqual(r[6],[-.035,-.77]);
  assert.deepEqual(r[7],[3.621,3.052,3.529,2.224]);
});
test('same aggregate folding can still let KdJd check more with a flush draw',()=>{
  const {rows:r}=inspect('back',qd+'-X','KdJd');
  assert.deepEqual(r[0],[37.36,50.14]);
  assert.deepEqual(r[1],[2.3,57.5]);
  assert.deepEqual(r[2],[96.6,35.9]);
  assert.deepEqual(r[3],[51.63,53.25]);
  assert.deepEqual(r[4],[21.36,38.47]);
  assert.deepEqual(r[5],[5.92,9.89]);
  assert.deepEqual(r[6],[0,.0009]);
  assert.deepEqual(r[7],[46,47.55,93.5,95.5]);
});

test('an extra draw takes KJ through the price, while a larger share of two pair hurts KK',()=>{
  const {rows:r,rivers}=inspect('facing',qd+'-X-vs-R8p15-vs-RAI','KdJd');
  assert.deepEqual(r[0],[22.7,71.5]);
  assert.deepEqual(r[1],[4,12]);
  assert.deepEqual(r[2],[4,11]);
  assert.deepEqual(r[3],[12.73,35.43]);
  assert.deepEqual(r[4],[9.09,24.22]);
  assert.deepEqual(r[5],[31.39,34.46]);
  assert.deepEqual(r[6],[.6,100]);
  assert.deepEqual(r[7],[-.296,1.909]);
  assert.equal(rivers.length,2);
});
test('the KQ share collapses even though the same check-shove price is offered',()=>{
  const {rows:r}=inspect('overpair',qd+'-X-vs-R8p15-vs-RAI','KhKc');
  assert.deepEqual(r[0],[78.28,55.84]);
  assert.deepEqual(r[1],[42,8]);
  assert.deepEqual(r[2],[24.5,9.22]);
  assert.deepEqual(r[3],[13.07,37.89]);
  assert.deepEqual(r[4],[18.08,16.37]);
  assert.deepEqual(r[5],[33.328,17.24]);
});

const last=eight+'-X-vs-R8p15-vs-RAI';
test('the smallest made straight occupies most straight shoves, not the nuts',()=>{
  const {rows:r,rivers}=inspect('aces',last,'AsAh');
  assert.deepEqual(r[0],[70.71,70.79]);
  assert.deepEqual(r[1],[16.1,28.2]);
  assert.deepEqual(r[2],[49.02,48.99]);
  assert.deepEqual(r[3],[42.07,5.62,1.34]);
  assert.deepEqual(r[4],[0,30,27,0,29,27]);
  assert.deepEqual(r[5],[70.04,69.15]);
  assert.deepEqual(r[6],[32.27,31.88]);
  assert.deepEqual(r[7],[94.4,17.2]);
  assert.deepEqual(r[8],[.338,.061]);
  assert.equal(rivers.length,1);
});
test('similar folds leave A5 much more equity than A4 when called on 8d',()=>{
  const {rows:r}=inspect('shove',eight+'-X-vs-R8p15','Ad4d');
  assert.deepEqual(r[0],[47.55,95.5,.4,.3]);
  assert.deepEqual(r[1],[47.71,47.8,44.67,44.37]);
  assert.deepEqual(r[2],[25.29,25.28,26.62,22.35]);
  assert.deepEqual(r[3],[-12.765,-12.772,-11.817,-14.87]);
  assert.deepEqual(r[4],[1.889,1.912,1.48,-.307]);
  assert.deepEqual(r[5],[1.863,1.886,1.454,-.338]);
  assert.deepEqual(r[6],[1.898,1.838,2.224,1.368]);
  assert.deepEqual(r[7],[-.035,.048,-.77,-1.706]);
});
