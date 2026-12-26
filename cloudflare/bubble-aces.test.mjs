import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {opposition} from './study/opposition.js';
import {rate} from './study/third-weights.js';
import {jointActions} from './study/preflop-joint.js';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {readerData,readingPage} from './study/reader.js';

const co='ai20-CO',btn='br-ai20-CO-R14',sb=btn+'-C',bb=sb+'-C';
const line=[[co,'R14'],[btn,'C'],[sb,'C']];
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b);
const cards=(r,h)=>r.hands.BTN===h&&r.hands.SB===h;

test('one opponent reproduces the single-seat blocker tool, including the tiny JJ call',()=>{
  const onlySB=jointActions('KsKd',line.slice(2));
  const expected=opposition(nodes[sb],'KK').find(a=>a.code==='C');
  close(onlySB.mass,expected.weight);
  for(const {name,w} of expected.kept)close(onlySB.rows.find(r=>r.hands.SB===name).weight,w);
  close(onlySB.rows.find(r=>r.hands.SB==='JJ').weight,.0006);
});

test('two pairs of aces exhaust all four aces, with no collision and no lost mixed actions',()=>{
  const {rows}=jointActions('KsKd',line);
  const both=rows.filter(r=>cards(r,'AA'));
  assert.equal(both.find(r=>r.hands.CO==='77').count,6*6);
  assert.ok(both.every(r=>!r.hands.CO.includes('A')));
  const mixed=rows.find(({hands:h})=>h.CO==='88'&&h.BTN==='ATo'&&h.SB==='JJ');
  assert.equal(mixed.count,6*12*6);
  close(mixed.weight,6*12*6*.9366*.2134*.0001);
  assert.ok(!rows.some(r=>cards(r,'KK')));
});

test('three ranges agree with independent exhaustive counts with each pocket pair fixed',()=>{
  // Cross-checked by independently dealing three unordered pairs from 50 cards
  // and summing their original per-combo action weights, without any folds.
  for(const [hole,count,mass,btnAA,sbAA,bothAA] of [
    ['KsKd',263524,129214.96694983,7837.04972622,44140.32901045,874.5996],
    ['AsAd',202388,107639.55381537,1815.56718624,4776.8052,0],
    ['QsQd',294440,151134.03166464,8995.47622212,46917.98340948,940.872],
  ]){
    const result=jointActions(hole,line);
    const sum=predicate=>result.rows.filter(predicate).reduce((s,r)=>s+r.weight,0);
    assert.equal(result.count,count);
    close(result.mass,mass);
    close(sum(r=>r.hands.BTN==='AA'),btnAA);
    close(sum(r=>r.hands.SB==='AA'),sbAA);
    close(sum(r=>cards(r,'AA')),bothAA);
    close(sum(r=>r.hands.CO==='AA'),0);
  }
});

test('repeated cards and a second action by the same seat cannot fabricate a deal',()=>{
  assert.throws(()=>jointActions('KsKs',line));
  assert.throws(()=>jointActions('KK',line));
  assert.throws(()=>jointActions('KsKd',[...line,line[0]]));
  assert.throws(()=>jointActions('KsKd',[[btn,'R14']]));
});

test('the published lesson distinguishes the chance of seeing aces from the EV of calling',()=>{
  const entry=articleById.get('bubble-aces'),l=entry.lesson;
  const data=readerData(l);
  assert.equal(data.lesson.nodeIds[0],bb);
  assert.deepEqual(data.lesson.examples,['KK','AA','AJo','A9o']);
  assert.equal(l.holding,'KsKd');
  assert.equal(rate(bb,'C','KK'),.03);
  assert.equal(rate(bb,'C','AA'),100);
  const charts=l.sections.map(s=>s.chart.rows.map(([,v])=>v));
  assert.deepEqual(charts[1],[40.19,60.42,26.21,11.15]);
  assert.deepEqual(charts[2],[40.19,34.17,34.16]);
  assert.deepEqual(charts[3],[6.07,34.16,.68,39.55]);
  assert.deepEqual(charts[4],[39.55,36.37,6.12,73.66]);
  assert.deepEqual(charts.at(-1),[-2.23543,-.67507,2.41467]);
  for(const output of [articleText(entry),readingPage(l)]){
    for(const amount of ['263,524','6.07%','0.68%','39.55%','73.66%','6.12%'])
      assert.ok(output.includes(amount),amount);
  }
});
