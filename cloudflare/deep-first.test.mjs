import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById,library} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {studyText} from './study/documents.js';
import {equityPath} from './study/equity-lines.js';
import nodes from './study/data.js';
import {suitDecision} from './study/suit-decisions.js';
import {riverData} from './study/river-study.js';
import {boardText} from './study/notation.js';

const boards={
  As7d2c:['50-co','80-co','80-utg','80-lj','80-btn','50-lj','50-btn'],
  Ks7d2h:['50-co','80-co','80-utg'],
  Ah6d3c:['80-lj','80-btn','80-utg+1','80-hj','50-lj','50-btn'],
  Ah9d6c:['80-lj','80-btn'],
};
const bb=Object.entries(boards).flatMap(([b,spots])=>spots.map(s=>'srp'+s+'-bb-'+b));
const hj='srp80-hj-bb-Ah6d3c-X';
const lesson=slug=>articleById.get('deep-first-'+slug).lesson;
const rows=(slug,index)=>lesson(slug).sections[index].chart.rows.map(([,n])=>n);

test('readers can open the BB first action in every deep dry flop and HJ decision after a check',()=>{
  const linked=new Set(library.flatMap(l=>[l.spectrum,...(l.nodeIds||[])]));
  assert.deepEqual([...bb,hj].filter(id=>!linked.has(id)),[]);
  for(const id of bb){
    assert.equal(nodes[id].actor,'BB');
    const lead=nodes[id].actions.find(a=>a.code==='R2');
    assert.ok(lead.freq>=0&&lead.freq<.001,id);
  }
  assert.equal(nodes[hj].actor,'HJ');
});

test('each opening replay shows the actual blind hand on that board, including the otherwise missing 76s',()=>{
  for(const slug of ['sevens','nine-four','seven-six','bottom','threes','nine-six']){
    const l=lesson(slug),{controls:{nodeIds,examples,spectrum}}=lessonStudy(l);
    assert.equal(l.spectrum,nodeIds[0]);
    assert.equal(nodes[l.spectrum].actor,'BB');
    assert.ok(l.intro.includes(boardText(l.holding)));
    assert.ok(l.intro.includes(boardText(nodes[l.spectrum].board)));
    assert.ok(suitDecision(l.spectrum,l.holding)?.reach>0);
    assert.equal(spectrum[5],suitDecision(l.spectrum,l.holding).combo);
    const doc=studyText('/study/lesson/'+exampleId(l.id));
    assert.ok(doc.includes('/study/'+equityPath(...spectrum)),l.id);
    nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[examples[i]]?.reach>0,id+' '+examples[i]));
    for(const {chart} of l.sections){
      assert.ok(chart.rows.every(([,n])=>Number.isFinite(n)));
      assert.ok(doc.includes(chart.insight),l.id);
    }
  }
});

test('an unused 2bb lead is priced, and the chance to raise 2bb includes how often it was offered',()=>{
  const key='sevens';
  assert.deepEqual(rows(key,0),[0,.0364,.0253,.0222]);
  assert.deepEqual(rows(key,1),[.164,.287,.228,.466]);
  assert.deepEqual(rows(key,2),[82.2,.2,46.8,0]);
  assert.deepEqual(rows(key,3),[4.33,12.88,3.31,9.72]);
  assert.deepEqual(rows(key,4),[-.006,.393,.07,.647]);
  assert.deepEqual(rows(key,5),[37.02,6.59,91.73,48.71]);
});

test('changing both the high card and the deuce suit reverses the 94s comparison against both openers',()=>{
  const key='nine-four';
  assert.deepEqual(rows(key,0),[14.79,11.04,11.52,15.42]);
  assert.deepEqual(rows(key,1),[.192,.387,.386,.235]);
  assert.deepEqual(rows(key,2),[88.47,2.47,67.83,26.08]);
  assert.deepEqual(rows(key,3),[.115,.27,.395,.19]);
  assert.deepEqual(rows(key,4),[27.27,6.82,9.09,6.82]);
  const {games}=riverData(lesson(key).sections[4].riverStudy);
  assert.deepEqual(games[0][1].filter(r=>r[1]===1).map(r=>r[0]).sort(),['3d','3h','3s']);
});

test('BB has no 76s flat at 80bb against BTN, and the 6 of clubs matters even after a flop check',()=>{
  const key='seven-six';
  assert.deepEqual(rows(key,0),[61,71,32.4,0]);
  assert.equal(suitDecision('srp80-btn-bb-As7d2c','7c6c'),null);
  assert.deepEqual(rows(key,1),[.055,.047,.167,.106]);
  assert.deepEqual(rows(key,2),[39.9,30.7,98.7,22.7]);
  assert.deepEqual(rows(key,3),[.01,.002,.077,-.016]);
  assert.deepEqual(rows(key,4),[31.82,70.45,11.36,68.18]);
});

test('leading loses more with T3 against LJ but more with A2 against BTN, also at 80bb',()=>{
  const key='bottom';
  assert.deepEqual(rows(key,0),[.379,.066,.128,.344]);
  assert.deepEqual(rows(key,1),[47.13,54.22,59.37,64.37]);
  assert.deepEqual(rows(key,2),[54.14,50.62,82.26,78.53]);
  assert.deepEqual(rows(key,3),[2.307,1.319,7.382,7.463]);
  assert.deepEqual(rows(key,4),[.226,.129,.128,.184]);
  assert.deepEqual(rows(key,5),[11.36,11.36,88.64,88.64]);
});

test('the HJ 2bb range contains more suited A2 than KK despite sometimes checking A2',()=>{
  const key='threes';
  assert.deepEqual(rows(key,0),[1.024,.932,.507,.398]);
  assert.deepEqual(rows(key,1),[.03,47.42,62.53,24.9]);
  assert.deepEqual(rows(key,2),[.00008,2.845,1.876,1.494]);
  assert.deepEqual(rows(key,3),[80.18,74.09,73.47,58.89]);
  assert.deepEqual(rows(key,4),[2.475,2.471,1.872,2.149]);
});

test('lower two pair keeps more one-pair aces in a pot bet and can redraw against turned top two',()=>{
  const key='nine-six';
  assert.deepEqual(rows(key,0),[100,27]);
  assert.deepEqual(rows(key,1),[.22,.238,.481,.472]);
  assert.deepEqual(rows(key,2),[48.13,10.88,75.95,1.96]);
  assert.deepEqual(rows(key,3),[38.43,28.11,29.85,22.12]);
  assert.deepEqual(rows(key,4),[1.426,-.006,.629,.062]);
  assert.deepEqual(rows(key,5),[84.09,29.55,86.36,4.55]);
});

test('7s7c on K72 cannot stand in for the three surviving sets of sevens',()=>{
  const l=lesson('sevens');
  const id='srp50-co-bb-Ks7d2h-X-vs-R2',node=nodes[id];
  const call=node.actions.findIndex(a=>a.code==='C');
  const raise=node.actions.findIndex(a=>a.code==='R5.35');
  const hands=['7s7c','7s7h','7c7h'],sets=hands.map(h=>suitDecision(id,h));
  const weight=sets.reduce((t,s)=>t+s.reach,0);
  const share=sets.reduce((t,s)=>t+s.reach*s.freq[call],0)/weight;
  assert.ok(Math.abs(share-node.hands['77'].freq[call])<.00001);
  assert.ok(sets[0].freq[call]-share>.15);
  assert.ok(sets[0].ev[raise]<sets[0].ev[call]&&sets[1].ev[raise]>sets[1].ev[call]);
  const price=l.sections[2].paragraphs.join(' ');
  for(const combo of hands.slice(0,2))assert.ok(price.includes(boardText(combo)),combo);
  for(const n of [share,sets[0].freq[call],sets[1].freq[call]]){
    assert.ok(price.includes((100*n).toFixed(1)+'%'),n);
  }
  const comparison=l.sections[4].paragraphs.join(' ');
  const delta=sets[1].ev[raise]-sets[1].ev[call];
  assert.ok(comparison.includes(boardText(hands[1]))&&comparison.includes(delta.toFixed(3)+'bb'));
});
