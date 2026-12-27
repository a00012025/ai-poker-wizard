import assert from 'node:assert/strict';
import test from 'node:test';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';
import nodes from './study/data.js';
import {seatOrder} from './study/notation.js';
import {classes} from './study/hand-classes.js';
import {bountyView} from './study/knockout-lab.js';
import {lessonStudy} from './study/lesson-study.js';
import {seats} from './study/content/final/index.js';
import {openingSeats} from './study/content/final/prize-open-evidence.js';

const lessons=seats.flatMap(t=>t.list).filter(l=>l.id.startsWith('prize-open-'));
const lesson=key=>lessons.find(l=>l.id==='prize-open-'+key);
const values=(key,i)=>lesson(key).sections[i].chart.rows.map(([,v])=>v);

test('a matched opening keeps all eight stacks in order, all prior folds and all 169 starting hands',()=>{
  const comparisons=openingSeats();
  assert.equal(new Set(comparisons.flatMap(r=>r.ids)).size,560);
  for(const {ids:[a,b]} of comparisons){
    const x=nodes[a],y=nodes[b],j=seatOrder.indexOf(x.actor);
    assert.equal(x.gametype,'MTTGeneral_ICM8m1000PTFT');
    assert.equal(y.gametype,'MTTGeneral_ICMPKO8m1000PTFT');
    assert.equal(y.actor,x.actor);
    assert.deepEqual(x.stacks,y.stacks);
    assert.equal(x.line[0],Array(j).fill('F').join('-'));
    assert.deepEqual(y.line,x.line);
    for(const n of [x,y])assert.ok(classes.every(h=>n.actions.every((_,i)=>Number.isFinite(n.hands[h]?.ev[i]))));
  }
  assert.equal(comparisons.filter(x=>!x.same&&x.sb).length,14);
  assert.equal(comparisons.filter(x=>!x.same&&!x.sb).length,19);
});

test('only the two 2bb hands widen among openers covered by every remaining player',()=>{
  const examples=openingSeats().filter(x=>!x.sb&&x.cover===0&&x.wider);
  assert.deepEqual(examples.map(r=>r.ids[1]).sort(),['f17125-LJ','f17129-CO']);
  assert.deepEqual(values('sevens',0),[44,5,77,70,2,42]);
  assert.deepEqual(values('deuces',0),[29.2,31.5,31.1,33.9]);
});

test('every opening article links the exact PKO decision, same ordinary table and acting hand',()=>{
  for(const l of lessons){
    const {id,hand,metric}=l.bountyStudy;
    const view=bountyView(['bounty',id,hand,metric]);
    assert.equal(view.current.pair,l.nodeIds[0],l.id);
    assert.equal(id,l.nodeIds[1],l.id);
    assert.equal(hand,l.focus);
    assert.ok(view.actions[metric]);
    for(const {chart,paragraphs} of l.sections){
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.equal(new Set(chart.rows.map(([k])=>k)).size,chart.rows.length,l.id);
      assert.ok(chart.rows.every(([k,v])=>k&&Number.isFinite(v)),l.id);
    }
  }
});

test('PKO introductions replay the bounty decision before its ordinary-table comparison',()=>{
  for(const slug of ['two-pictures','button-twelve','price-three']){
    const l=lesson(slug),{controls,bounty}=lessonStudy(l);
    const [first,second]=controls.nodeIds;
    assert.equal(nodes[first].mode,'PKO',slug);
    assert.equal(nodes[second].mode,'ICM',slug);
    assert.deepEqual(nodes[first].stacks,nodes[second].stacks,slug);
    assert.equal(first,l.bountyStudy.id,slug);
    assert.ok(bounty.includes(first),slug);
    assert.equal(controls.examples[0],l.focus,slug);
  }
});

test('18bb covers everyone but 76o disappears and 76s survives on the button',()=>{
  assert.deepEqual(values('sixteen',2),[100,0,100,100]);
  assert.deepEqual(values('eleven',0),[34.8,34.5,59.2,56.5]);
  assert.deepEqual(values('pair-price',0),[34.3,40.8,33.5,40.4,26.5,31.8]);
});

test('a middle size available in one format is not a jam even when the opener has 1bb left',()=>{
  assert.deepEqual(values('almost',0),[221,19,26,14]);
  assert.deepEqual(values('fives',0),[15.5,5.4,17.2,7.5]);
  assert.deepEqual(values('four-left',0),[27.8,24.8,23.4,19.3,35,32.4]);
  assert.deepEqual(values('missing',0),[.9,14.5,9.9,16.4,1.4,.0008]);
  const evidence=new Set(lessons.flatMap(l=>l.nodeIds));
  for(const row of openingSeats().filter(r=>!r.same&&!r.sb)){
    for(const id of row.ids)assert.ok(evidence.has(id),'missing size change '+id);
  }
});

test('a stable BTN entry rate can conceal two disjoint 15-combo changes, distinct from adding 2bb opens',()=>{
  assert.deepEqual(values('two-threes',0),[31.3,31.3,30.8,33.1,31.6,33.9]);
  assert.deepEqual(values('two-threes',1),[15.32,15.03,75.92,15.03]);
  assert.deepEqual(values('deeper',0),[48.2,55.8,53.1,57.8]);
  assert.deepEqual(values('deeper',1),[101.38,0,102.93,0]);
});

test('SB limp counts as entry, and effective all-in is capped by the lone big blind',()=>{
  assert.deepEqual(values('one-behind',0),[82.4,56.9,80,56.5]);
  assert.deepEqual(values('thirty',0),[100,95.9,47.6,45.2]);
  assert.deepEqual(values('nineteen',0),[80.6,64.9,91,78.2,74.7,76]);
  assert.deepEqual(values('lowest-king',0),[54.9,61.3,62.8,65.4]);
  assert.equal(nodes['f17578-SB'].actions.find(a=>a.jam).code,'R4');
  assert.ok(lesson('lowest-king').nodeIds.includes('f17578-SB'));
});

test('all forty draws have worked decisions including the smaller and larger SB raises',()=>{
  const coverage=new Set(lessons.flatMap(l=>l.nodeIds));
  for(const {ids:[id,pko],sb,same} of openingSeats()){
    if(!same&&sb)assert.ok(coverage.has(id)&&coverage.has(pko),pko);
    if(sb)assert.ok([...coverage].some(s=>s.split('-')[0]===pko.split('-')[0]),pko);
  }
  assert.deepEqual(values('suited-king',0),[77.6,78.3,83.1,82.8,90.1,89]);
  assert.deepEqual(values('price-three',0),[90.4,86.3,83.8,87.4]);
  assert.deepEqual(values('eight-two',0),[90.9,92.3,89.3,87.5]);
  assert.deepEqual(values('limp-six',0),[62.8,64.4,71.5,73.4,72.8,75.8]);
  assert.deepEqual(values('jack-three',0),[79.9,74.4,84,76.1,90.2,88]);
});

test('a rare all-in is distinguishable from a true zero in FT opening charts',()=>{
  assert.deepEqual(values('almost',1),[16.7538,.0095,.0004]);
  assert.equal(values('button-twelve',0)[0],.002);
  assert.equal(values('eleven',1)[4],.01);
  assert.equal(values('sixteen',2)[1],0);
});

test('ordinary and PKO bars distinguish all-ins, smaller opens and limps in each seat',()=>{
  const {call,raise,jam}=actionColors;
  const cases=[
    ['sixteen',0,[raise,raise,jam,jam]],['almost',1,[raise,raise,jam]],
    ['fives',1,[raise,jam,raise,jam]],['fives',3,[raise,raise,jam,raise,raise,jam]],
    ['four-left',0,[jam,raise,jam,raise,jam,raise]],['jack-eight',0,[jam,jam,raise,raise]],
    ['deeper',2,[raise,jam,raise,jam]],['thirty',3,[call,raise,jam,call,raise,jam]],
    ['deuces',0,jam],['two-pictures',2,raise],['button-twelve',0,jam],
    ['limp-six',1,call],['price-three',2,raise],['suited-king',2,jam],
    ['thirty',0,null],['sevens',0,null],
  ];
  for(const [key,i,want] of cases){
    const c=lesson(key).sections[i].chart;
    assert.deepEqual(c.rows.map((_,j)=>chartColor(c,j)),Array.isArray(want)?want:c.rows.map(()=>want),key);
  }
});

for(const [slug,id,hand,a,b] of [
  ['two-pictures','f17132-LJ','KQs','R8','R9'],
  ['thirty','f17570-SB','54s','C','R2.5'],
])test('the quoted small PKO EV gap matches both actions before rounding for '+hand,()=>{
  const {paragraphs,chart}=lesson(slug).sections[3];
  const words=[...paragraphs,chart.insight].join(' ');
  const n=nodes[id],ev=code=>n.hands[hand].ev[n.actions.findIndex(x=>x.code===code)];
  const amount=words.match(/0\.000\d+/)?.[0];
  assert.ok(amount);
  assert.equal(+amount,+(ev(a)-ev(b)).toFixed(amount.length-2));
});
