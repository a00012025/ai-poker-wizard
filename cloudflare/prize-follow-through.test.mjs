import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import nodes from './study/data.js';

function lesson(slug,...ids){
  const entry=articleById.get(slug),l=entry.lesson;
  for(const k of ids){
    const n=nodes[k];
    assert.ok(l.nodeIds.includes(k),slug+' '+k);
    assert.equal(n.mass.filter(Boolean).length,Object.keys(n.hands).length,k);
  }
  const doc=articleText(entry);
  return (i)=>{
    const c=l.sections.at(i).chart;
    assert.ok(doc.includes(c.label)&&doc.includes(c.insight));
    return c.rows.map(([,v])=>v);
  };
}

test('an effective shove to 15 over 14.9 leaves a 0.1 decision with no folds',()=>{
  const id='response-9524-tenth',r=lesson('approach-short-btn',id);
  assert.equal(nodes[id].parent,'br-t9524-BTN-R14.9-F');
  assert.equal(nodes[id].pot,31.4);
  assert.equal(nodes[id].actions[0].freq,0);
  assert.deepEqual(r(3),['A2o','66','77','88'].map(h=>nodes[id].hands[h].ev[1]));
});
test('the fold and showdown effects of keeping A6o are distinct once K5o is also counted',()=>{
  const r=lesson('approach-blind-return-aces','response-10246-push','response-11623-push');
  assert.deepEqual(r(3),[6.4,4.98,5.83,7.77]);
  assert.deepEqual(r(4),[61.27,62.78,61.67,63.12]);
  assert.deepEqual(r(5),[26.31,26,24.89,24.58]);
});
test('Q5o raises much more frequently despite almost identical card-adjusted folds, and actually removes shoves from fives',()=>{
  const ids=['response-10246-nine','response-11623-ten','response-11617-ten'];
  const r=lesson('approach-blind-return-queen',...ids);
  assert.equal(nodes[ids[2]].parent,'ai30-limp-iso');
  assert.deepEqual(r(5),[36.53,88.94,90.65,0,0,0]);
  assert.deepEqual(r(6),[.43,.86,.86]);
  assert.deepEqual(r(7),[66.82,66.75,66.8,22.33,22.47,22.57]);
  assert.deepEqual(r(8),[-.00557,-.00013,.00056]);
});
test('BB can reshove K6o/K7o over the 16bb sizing but folds both when the button jams first',()=>{
  const b='response-12335-button',j='response-12335-knock',last='response-12335-final';
  const r=lesson('core-stage-ace',b,j,last,'response-12079-button','response-12079-knock');
  assert.deepEqual(r(4),[.07,.29,41.51,40.15]);
  assert.deepEqual(r(5),[0,0,99.78,0,99.65,0,100,100]);
  assert.deepEqual(r(6),[.6,.46,0,0]);
  assert.deepEqual(r(7),[50.58,48.99,34.9,32.53]);
  assert.deepEqual(r(8),[100,100,0,0]);
  assert.deepEqual(r(9),[58.49,62.21]);
  assert.equal(nodes[last].pot,49.5);
  assert.equal(nodes[last].hands.KJs,undefined);
  assert.equal(nodes[last].hands.AKo.ev[1],4.06517);
});

test('180 left, the 4bb route lets A2o stop for six more against the button unlike KJo',()=>{
  const last='response-9524-four-last';
  lesson('approach-far-late-ace','response-9524-R4-BB','response-9524-R4-BTN',
    last,'cold-9524-BTN-BB','cold-9524-BTN-back');
  const sb=nodes[last];
  assert.equal(sb.pot,16);
  assert.deepEqual(Object.keys(sb.hands).filter(h=>sb.hands[h].freq[0]>0),['A2o']);
  assert.equal(sb.hands.A3o,undefined);
});

test('BB slowplays aces as the small blind raises a limp, despite shoving all the queens',()=>{
  const row=lesson('blind-last-pair','response-10246-final','response-11623-final','response-11617-final');
  assert.deepEqual(row(0),[100,0,100,0,100,0]);
  assert.deepEqual(row(1),[.49455,.25785,.33265]);
  assert.deepEqual(row(2),[68.94,66.98,67.45]);
  assert.deepEqual(row(3),[7.76,2.03,7.77,5.25,8.44,5.33]);
  assert.deepEqual(row(4),[-2.85209,-3.89251,-2.90681,-3.78189,-2.55528,-3.47147]);
  assert.deepEqual(row(5),[25.25,26.6,26.22,29.44,26.59,28.54]);
  assert.deepEqual(row(6),[84.13,41.79,89.68,75.21]);
  assert.deepEqual(row(7),[50.95,49.1,49.74]);
  assert.deepEqual(row(8),[1.22883,1.05991,1.30185]);
});

test('AJo and AKo use different card removal yet both put SB to the test for six more after BB folds',()=>{
  const id='response-9524-R4-BTN';
  const n=nodes[id],index=n.actions.findIndex(a=>a.code==='R10');
  for(const h of ['AJo','AKo'])assert.equal(n.hands[h].freq[index],1,h);
  assert.ok(n.hands['66'].freq[index]<.2);
});

test('a nine blind three-bet leaves a different all-in price than an iso to three even with the same blind stacks',()=>{
  const row=lesson('blind-last-deuces','response-11617-eighteen','response-11617-eighteen-final','response-11617-ten','response-11617-final');
  assert.deepEqual(row(0),[0,100,0,100,0,99.29]);
  assert.deepEqual(row(1),[4.14,1.35,2.36,.58]);
  assert.deepEqual(row(2),[31,25,14.5,28]);
  assert.deepEqual(row(3),[65.05,39.94,68.5,48.2]);
  assert.deepEqual(row(4),[34.51,38.86,25.1,22.27]);
  assert.deepEqual(row(5),[6.92,12.27,5.62,8.5]);
  assert.deepEqual(row(6),[-.07162,1.02261,-.16065,.40454]);
  assert.deepEqual(row(7),[48.2,47.63,22.27,20.44]);
  assert.deepEqual(row(8),[.40454,-.06319]);
  assert.deepEqual(row(9),[23.5,16]);
  assert.deepEqual(row(10),[-1.25481,-.36028,.58681,4.16183]);
});
