import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {available,classes,classSize,handClass} from './study/hand-classes.js';
import equity from './study/showdown.json' with {type:'json'};
import {lessonStudy} from './study/lesson-study.js';
import {jamShiftData} from './study/jam-shift-study.js';
import {shiftRows} from './study/jam-shift-display.js';
import {priceToContinue} from './study/approach-returns.js';

const s='br-d60-UTG+1-SB-2-R9.7-F',m='d80-UTG+1-SB-3',d='br-d100-UTG+1-SB-2-R11-F';
const lower=[s+'-R19.4','d80-UTG+1-SB-4',d+'-R23'];
const allIn=[s+'-RAI','d80-UTG+1-SB-4jam',d+'-RAI'];
function read(key){
  const lesson=articleById.get('deep-reply-'+key)?.lesson;
  assert.ok(lesson,key);
  return lesson;
}
const values=(key,i)=>read(key).sections[i].chart.rows.map(([label,value])=>value);
function hypothetical(key,hand,rate){
  const spec=read(key).sections.find(section=>section.jamShift).jamShift;
  assert.equal(spec.id,m);
  const {reader}=jamShiftData(spec);
  return shiftRows(reader,reader.hands.find(h=>h.hand===hand),rate).map(row=>+(100*row.eq).toFixed(2));
}

test('UTG+1 faces the stated SB 3bet with BB out and each replay has a reachable example',()=>{
  for(const [key,first,holding] of [['blind-queen',lower[2],'AsQs'],['blind-ten',lower[0],'AhTh'],['blind-pairs',allIn[2],'QsQd'],['blind-six',d,'6s5s']]){
    const l=read(key),{controls:c}=lessonStudy(l);
    assert.equal(c.nodeIds[0],first);
    assert.equal(c.holding,holding);
    assert.equal(handClass(holding),c.examples[0]);
    assert.equal(new Set(c.nodeIds).size,c.nodeIds.length);
    for(const [i,id] of c.nodeIds.entries()){
      assert.ok(nodes[id].hands[c.examples[i]]?.reach>0,id);
      assert.equal(nodes[id].mode,'ChipEV');
    }
    for(const {chart:g,paragraphs,jamShift} of l.sections){
      if(jamShift){assert.ok(c.nodeIds.includes(jamShift.id));continue;}
      assert.ok(g.insight&&paragraphs[g.after]);
      assert.ok(g.rows.every(([k,v])=>k&&Number.isFinite(v)));
      if(Array.isArray(g.colors))assert.equal(g.rows.length,g.colors.length);
    }
  }
  for(const [i,id] of allIn.entries()){
    const p=nodes[id].parent;
    assert.equal(p,nodes[lower[i]].parent);
    assert.equal(nodes[p].actor,'UTG+1');
    assert.equal(nodes[p].line[0],'F-R2.3-F-F-F-F-R'+[9.7,10,11][i]+'-F');
    const {final,cost,closed}=priceToContinue(nodes[id]);
    assert.deepEqual([cost,final,closed],[[50.3,122,true],[70,162,true],[89,202,true]][i]);
    assert.equal(nodes[lower[i]].actor,'SB');
  }
});

test('every open hand behind the 60–100bb comparison has a decision, including the low-frequency 4bets',()=>{
  const missing=[s,m,d].flatMap(id=>classes.filter((h,i)=>nodes[id].mass[i]>0&&!nodes[id].hands[h]?.ev).map(h=>[id,h]));
  assert.deepEqual(missing,[]);
  const check=['ATs','AJs','AQs'].map(hero=>{
    const table=equity.matrix[classes.indexOf(hero)];
    let won=0,weight=0;
    for(const [h,{reach,freq}] of Object.entries(nodes[s].hands)){
      const w=reach*freq[2]*available(hero,h)/classSize(h);
      won+=w*table[classes.indexOf(h)]/10000;
      weight+=w;
    }
    return +(100*won/weight).toFixed(2);
  });
  assert.deepEqual(values('blind-ten',2),check);
});

test('100bb AQs compares both 4bet ranges, without turning the 23bb call into a forced showdown',()=>{
  const k='blind-queen';
  assert.deepEqual(values(k,0),[32.5,77,91]);
  assert.deepEqual(values(k,1),[2.717,1.672,-1.461]);
  assert.deepEqual(values(k,2),[.135,4.275,.48,2.22,.9,.18,4.025,0]);
  assert.equal(Object.values(nodes[d].hands).filter(h=>h.freq[2]>0).length,17);
  assert.deepEqual(Object.keys(nodes[d].hands).filter(h=>nodes[d].hands[h].freq[3]>0).sort(),['AA','AKo','KK']);
  assert.deepEqual(values(k,3),[29.82,31.82,12.57]);
  assert.deepEqual(values(k,4),[2.717,-.004,.675,-.002]);
  assert.deepEqual(values(k,5),[41.23,32.85,43.21,31.2,44.06,30.43]);
  assert.deepEqual(values(k,6),[14.4,.945,0,8.28,.12,0]);
  assert.deepEqual(read(k).sections[6].chart.colors,['call','raise','jam','call','raise','jam']);
  const flat=nodes[d].hands;
  assert.deepEqual(['A8s','A7s','A6s','QTs','QTo'].map(h=>flat[h].freq[1]),[.41,.18,0,.8,0]);
  assert.equal(nodes[lower[2]].hands.AQs.reach,3.64);
  assert.equal(nodes[allIn[2]].hands.AQs.reach,3.64);
  assert.equal(read(k).sections[0].chart.colors,'raise');
});

test('60bb ATs can reshove a small 4bet, but AQs profits more from calling than shoving',()=>{
  const k='blind-ten';
  assert.deepEqual(values(k,0),[65.5,0,0]);
  assert.deepEqual(values(k,1),[0,.015,.374,-.265,2.484,-.029]);
  assert.deepEqual(values(k,2),[32.86,34.79,40.5]);
  assert.deepEqual(values(k,3),[.315,.315,.36,.24,.09,.045]);
  assert.deepEqual(values(k,4),[.015,-.086,-1.198]);
  assert.deepEqual(values(k,5),[-11.665,-10.219,-18.751,-19.464,-26.624,-27.541]);
  assert.deepEqual(hypothetical(k,'AJo',.5),[46.11,36.64,31.27]);
  assert.deepEqual(hypothetical(k,'AJs',1),[41.23,35.98,30.97]);
  assert.equal(read(k).sections[0].chart.colors,'jam');
});

test('holding ATs leaves a few lower unpaired aces in the 80bb and 100bb small 4bet, none at 60bb',()=>{
  const lowerAces=[s,m,d].map(id=>Object.entries(nodes[id].hands)
    .filter(([h,r])=>/^A[2-9][so]$/.test(h)&&r.freq[2]>0));
  assert.deepEqual(lowerAces.map(rows=>rows.map(([h])=>h).sort()),[[],['A4s','A5s','A7s','A8s'],['A4s','A5s']]);
  const weights=lowerAces.map(rows=>+rows.reduce((sum,[h,r])=>sum+r.reach*.75*r.freq[2],0).toFixed(3));
  assert.deepEqual(weights,[0,.204,.42]);
  const text=read('blind-ten').sections[4].paragraphs.join('');
  for(const w of weights.slice(1))assert.ok(text.includes(w+' 組'));
});

test('the 100bb opener folds K9s but calls a previously opened 65s even though free showdown reverses the order',()=>{
  const key='blind-six',l=read(key);
  assert.equal(nodes[d].actor,'UTG+1');
  assert.deepEqual([nodes[d].pot,priceToContinue(nodes[d]).cost,priceToContinue(nodes[d]).final],[15.3,8.7,24]);
  assert.deepEqual(nodes[d].hands['65s'].freq,[0,1,0,0]);
  assert.deepEqual(nodes[d].hands.K9s.freq,[1,0,0,0]);
  assert.equal(nodes[d].hands['65s'].reach,1.36);
  assert.equal(nodes[d].hands['98s'].reach*nodes[d].hands['98s'].freq[1],1.64);
  assert.equal(nodes[d].hands['97s'].reach,.28);
  assert.equal(nodes[d].hands['97s'].freq[0],1);
  assert.deepEqual(values(key,0),[100,34,7]);
  assert.equal(l.sections[0].chart.colors,'raise');
  assert.deepEqual(values(key,1),[36.25,37.13,33.94,33.74]);
  assert.deepEqual(values(key,2),[.211,-.141,-.555,.093,-.601,-.137]);
  assert.deepEqual(values(key,3),[9.12,4.14,3,1.125,1.455]);
  assert.deepEqual(values(key,4),[-.001,-.137,.01,.055,.093]);
  assert.deepEqual(values(key,5),[.002,-.216,-2.058,-.002,-.019,-5.265,-.141,-.232,-6.601]);
  for(const id of [s,m,d]){
    assert.ok(l.nodeIds.includes(id));
    assert.ok(l.nodeIds.includes(nodes[id].parent));
  }
});

test('QQ is near indifferent at 100bb despite lower pairs calling, and changes when JJ enters the 80bb jam',()=>{
  const k='blind-pairs';
  assert.deepEqual(values(k,0),[100,100,62.47]);
  assert.deepEqual(values(k,1),[.116,.161,-.003]);
  assert.deepEqual(values(k,2),[11.22,5.7,4.77,0,1.35,0,.21,2.22,0,.36]);
  assert.deepEqual(values(k,3),[19,18.47,17.99]);
  assert.deepEqual(values(k,4),[19.144,.009,-.003]);
  assert.deepEqual(hypothetical(k,'JJ',.25),[40.91,44.23,48.92]);
  assert.deepEqual(hypothetical(k,'KK',0),[56.88,56.81,56.89]);
  assert.equal(read(k).sections[0].chart.colors,'call');
});
