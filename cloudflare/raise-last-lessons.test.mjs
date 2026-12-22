import assert from 'node:assert/strict';
import {test} from 'node:test';
import {raiseLastLessons as lessons} from './study/content/flop/raise-last-lessons.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {equityPath} from './study/equity-lines.js';
import {replySizes} from './study/reply-sizes.js';
import {suitDecision} from './study/suit-decisions.js';
import {showdownRates} from './study/runout.js';
import {jointDeal} from './study/deal-mass.js';

const values=slug=>{
  const lesson=lessons.find(l=>l.id==='raise-last-'+slug);
  assert.ok(lesson,slug);
  return lesson.sections.map(s=>s.chart.rows.map(([,x])=>x));
};

const dry='f80-lj-sb-Ad6s2h-B-vs-R22p8';
const wet='f80-lj-sb-7d6c5c-B-vs-R22p8';
const hj='hj3-7d6c5c-X-vs-R3p8-vs-R16p3';
const co='f80-co-btn-7d6c5c-B-vs-R33p1';
const jam=id=>id+'-vs-RAI';

test('each comparison opens a live raise or re-shove and leads to the actual last caller',()=>{
  const expected=[
    ['six',dry,'7d6d'],['ace',dry,'AcQc'],['five',wet,'As5s'],['jack',hj,'AdJc'],['king',jam(hj),'AhKh']
  ];
  assert.equal(lessons.length,expected.length);
  for(const [i,[slug,id,combo]] of expected.entries()){
    const lesson=lessons[i],{controls}=lessonStudy(lesson);
    const {nodeIds,examples,spectrum}=controls;
    assert.equal(lesson.id,'raise-last-'+slug);
    assert.equal(nodeIds[0],nodes[id].parent);
    assert.equal(new Set(nodeIds).size,nodeIds.length);
    assert.deepEqual(lesson.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.ok(equityPath(...spectrum));
    const {current}=replySizes(spectrum[0],nodes[nodeIds[0]].actor,spectrum[5],spectrum[6]);
    assert.deepEqual([current.id,current.reason],[id,'']);
    for(const [j,key] of nodeIds.entries()){
      assert.equal(nodes[key].mode,'ChipEV');
      assert.ok(nodes[key].hands[examples[j]]?.reach>0,key+' '+examples[j]);
    }
    for(const child of i===4?[hj,co,wet]:[id]){
      for(const step of [nodes[child].parent,child,jam(child)])assert.ok(nodeIds.includes(step),step);
      assert.deepEqual(nodes[jam(child)].actions.map(a=>a.code),['F','C']);
      assert.ok(nodes[jam(child)].pot>nodes[child].pot);
    }
  }
});

test('on A62 a runner-runner flush lifts only two of the 76s combos over the price',()=>{
  const rows=values('six');
  assert.deepEqual(rows[0],[43.8,40,70.1]);
  assert.deepEqual(rows[1],[22.7,22.51,18.37,8.77]);
  assert.deepEqual(rows[2],[227,226,182]);
  assert.deepEqual(rows[3],[44.26,38.36,7.69]);
  assert.deepEqual(rows[4],[1.57,1.26,-5.45,-21]);
  assert.deepEqual(rows[5],[.09,.06,.24]);
});

test('the club AQ blocks the frequent jam and gains equity only after the raise',()=>{
  const rows=values('ace');
  assert.deepEqual(rows[0],[21.74,22.08,43.47]);
  assert.deepEqual(rows[1],[13.4,13.51,6.43]);
  assert.deepEqual(rows[2],[2.2,2.2,77.6]);
  assert.deepEqual(rows[3],[.35,.194,.02,.187]);
  assert.deepEqual(rows[4],[35.15,54.28,48.56]);
  assert.deepEqual(rows[5],[36.54,36.53,33.83]);
});

// Independent reweighting from exact joint rows without rounding the response
// equity. Keep the other player's own reach once the calling hand is fixed.
function noNutClubs(id,hero){
  const rows=jointDeal(jam(id)).find(s=>s.pos==='LJ').rows.filter(r=>
    r.combo!=='AcKc'&&!r.combo.includes(hero.slice(0,2))&&!r.combo.includes(hero.slice(2)));
  const eq=showdownRates(nodes[id].board,hero,rows.map(r=>r.combo));
  const total=rows.reduce((s,h)=>s+h.reach,0);
  const share=rows.reduce((s,r,i)=>s+r.reach*eq[i],0)/total;
  return +(162*share-35.2).toFixed(2);
}

test('on 765 only TT loses its profitable call when a single club combo leaves the LJ shove',()=>{
  const rows=values('five');
  assert.deepEqual(rows[0],[99.1,57.3,32.9]);
  assert.deepEqual(rows[1],[22.63,15.86,25.15]);
  assert.deepEqual(rows[2],[4.5,14.06,14.01]);
  assert.deepEqual(rows[3],[13.24,4.33,17.94]);
  assert.deepEqual(rows[4],['As5s','TsTc','9h9d'].map(c=>noNutClubs(wet,c)));
  assert.deepEqual(rows[4],[7.95,-.47,15.01]);
  assert.deepEqual(rows[5],[-.62,-12.42,4.49]);
});

test('AJ needs fold equity for its check-raise but needs only 7.4bb to call the shove',()=>{
  const rows=values('jack');
  assert.deepEqual(rows[0],[0,1.7,19.9,25.97]);
  assert.deepEqual(rows[1],[34.91,13.59,51.5]);
  assert.deepEqual(rows[2],[0,68.3,92.6]);
  assert.deepEqual(rows[3],[21.48,20.89]);
  assert.deepEqual(rows[4],[6.6,-.14,-5.29]);
  const pick=suitDecision(nodes[hj].parent,'AdJc');
  assert.deepEqual(rows[5],[1.198,1.143,1.161,1.162]);
  assert.ok(Math.abs(rows[4].reduce((n,x)=>n+x,0)-pick.ev[3])<.01);
});

test('HJ and BTN always call the last raise but the 80bb blind still folds versus a red AK',()=>{
  const rows=values('king');
  assert.deepEqual(rows[0],[6.17,2.28,17.83]);
  assert.deepEqual(rows[1],[11.84,15.94,21.73]);
  assert.deepEqual(rows[2],[0,0,10.09]);
  assert.deepEqual(rows[3],[31.836,29.555,27.86]);
  assert.deepEqual(rows[4],[7.41,-7.43]);
  assert.deepEqual(rows[5],[13.97,44.13,35.49]);
  assert.deepEqual(rows[6],[.8,5.96,39.31,44.13]);
});
