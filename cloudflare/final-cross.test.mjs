import test from 'node:test';
import assert from 'node:assert/strict';
import {finalCross} from './study/content/core/final-cross.js';
import {fieldLessons} from './study/content/final/field-lessons.js';
import {versus} from './study/content/final/seat-evidence.js';
import nodes from './study/data.js';
import {baseline,featuredStrategy,strategyLines,strategyTables} from './study/strategy-panel.js';
import {lessonExample,lessonSequence} from './study/learning.js';

const lessons=[...finalCross,...fieldLessons];
const cases=[
  ['core-final-cross-depth',18776,'BTN','22'],
  ['core-final-cross-position',19254,'CO','A3o'],
  ['ft-cross-queen',18776,'BTN','Q5s'],
  ['ft-cross-ten',18776,'HJ','AQo'],
  ['ft-cross-jack',18776,'SB','J4o'],
  ['ft-cross-nine',19254,'SB','93o'],
];
function lesson(key){
  const l=lessons.find(l=>l.id.endsWith('-'+key));
  assert.ok(l,'Missing FT lesson '+key);
  return l;
}
const values=(key,i)=>lesson(key).sections[i].chart.rows.map(([,v])=>v);

test('Comparisons start with a 200-entry opening, a matched ChipEV reference and a reachable replay',()=>{
  for(const [id,tid,actor,hand] of cases){
    const l=lessons.find(l=>l.id===id);
    const t=strategyTables().find(x=>x.id==='t'+tid);
    const ids=lessonSequence(l),group=ids.map(x=>nodes[x]);
    const example=lessonExample(l,group);
    assert.equal(ids[0],strategyLines(t)[actor]);
    assert.ok(ids.includes(baseline(t,actor)),id);
    assert.equal(group[0].gametype,'MTTGeneral_ICM8m200PTFT');
    assert.equal(example(group[0]),hand);
    assert.equal(featuredStrategy(l).link,l.strategyStudy);
    assert.equal(new Set(ids).size,ids.length);
    for(const [i,n] of group.entries()){
      assert.ok(n.hands[example(n)]?.reach>0,id);
      if(n.line[0].includes('R')||n.line[0].includes('C')){
        const players=ids[i].startsWith('ft-'+tid+'-')?200:1000;
        assert.equal(n.gametype,'MTTGeneral_ICM8m'+players+'PTFT',id);
      }
    }
  }
});

test('Equal risk premiums allow a depth reversal with offsetting entrants and exits',()=>{
  assert.deepEqual(values('depth',0),[13.74,13.74,13.13,13.13]);
  assert.deepEqual(values('depth',1),[38.27,42.2,48.7,41.53]);
  assert.deepEqual(values('depth',2),[36.84,27.96]);
  assert.deepEqual(values('depth',3),[.02169,.05474,.10867]);
  assert.deepEqual(values('depth',4),[38.55,29.4,29.86]);
  assert.deepEqual(values('depth',5),[40.03,83.65,85.13,85.13]);
  assert.deepEqual(values('depth',6),[37.87,32.73,39.46,33.69]);
  assert.deepEqual(values('depth',7),[-.01256,-.00125,.01071,.00539]);
});

test('A3o contributes more combinations than K2s despite the smaller frequency change',()=>{
  assert.deepEqual(values('position',0),[32.04,33.15,42.67,41.53]);
  assert.deepEqual(values('position',1),[4.19,2.04,-4.14,-2.01]);
  assert.deepEqual(values('position',2),[92.51,109.93,54.82,64.85]);
  assert.deepEqual(values('position',3),[90.43,90.38,.05,100]);
  assert.deepEqual(values('position',4),[5.72,10.49,2.41,4.67]);
  assert.deepEqual(values('position',5),[-.00178,-.00087,.00053,.00766]);
});

test('BTN shove rates can move opposite to the change in a single hand',()=>{
  assert.deepEqual(values('queen',0),[24.27,25.3,.01,93.67]);
  assert.deepEqual(values('queen',1),[-.00125,.00371,.00626,.00175,.01343]);
  assert.deepEqual(values('queen',2),[99.99,0,99.9,0]);
  assert.deepEqual(values('queen',3),[97.84,97.84,97.84,95.42]);
  assert.deepEqual(values('queen',4),[.01368,-.01854]);
  assert.deepEqual(values('queen',5),[3.75,3.54,5.68,-2.61]);
  const last=lesson('queen').nodeIds.find(id=>nodes[id].actor==='BB'&&nodes[id].line[0].endsWith('R4-R15'));
  const possible=h=>['F','C'].map(c=>versus(last,h,c,'weight'));
  assert.deepEqual(possible('Q5s'),[29.79,15.72]);
  assert.deepEqual(possible('Q7s'),[28.21,15.72]);
});

test('10bb is distinct from a shove and preserves a 5bb response over the BB',()=>{
  for(const actor of ['LJ','HJ','CO','BTN']){
    const n=nodes['ft-18776-'+actor];
    assert.equal(n.actions.find(a=>a.code==='R10').jam,false);
    assert.equal(n.actions.find(a=>a.code==='R15').jam,true);
  }
  assert.deepEqual(values('ten',0),[2.7,5.39,0,.48]);
  assert.deepEqual(values('ten',1),[10.53,3.34,3.42,3.27,0]);
  assert.deepEqual(values('ten',2),[41.27,15.87]);
  assert.deepEqual(values('ten',3),[93.88,0,100,0]);
  assert.deepEqual(values('ten',4),[34.68,42.73,31.33,31.88]);
  assert.deepEqual(values('ten',5),[.00247,-.00431,.05372,-.17485]);
});

test('15bb SB weak jacks switch between raise and shove with much less at stake than AA and 22',()=>{
  assert.deepEqual(values('jack',0),[48,.41,.17]);
  assert.deepEqual(values('jack',1),[23.38,95.69,90.06,0]);
  assert.deepEqual(values('jack',2),[100,0,99.91,0]);
  assert.deepEqual(values('jack',3),[28.9,29.65,29.51,31.7]);
  assert.deepEqual(values('jack',4),[-.0005,.00014,.00025,-.01379]);
  assert.deepEqual(values('jack',5),[-.42908,.23729,.09758]);
});

test('30bb SB can decline the raise with more than forty percent raw equity',()=>{
  assert.deepEqual(values('nine',0),[0,91.21,0]);
  assert.deepEqual(values('nine',1),[0,78.39,99.99,58.58]);
  assert.deepEqual(values('nine',2),[100,0,0,100,100]);
  assert.deepEqual(values('nine',3),[47.78,52.83,58.31,60.78]);
  assert.deepEqual(values('nine',4),[-.29623,-.13655,-.05465,.10361]);
  assert.deepEqual(values('nine',5),[-.00121,-.00399,-.00661,.00909]);
});

test('Q5s two blind fold estimates respect SB then BB order and identify field-specific passing hands',()=>{
  assert.deepEqual(values('queen',6),[42.7,41.71,85.34,86.2]);
  assert.deepEqual(values('queen',7),[56.47,0,80.72,4.63]);
  for(const key of ['queen','depth']){
    for(const sizing of [2,10,15])for(const seat of ['SB','BB']){
      assert.ok(lesson(key).nodeIds.includes('ft-18776-BTN-'+seat+'-R'+sizing));
    }
  }
});

test('The last 5bb after the 10bb HJ open still allow folds when BB shoves',()=>{
  assert.deepEqual(values('ten',6),[19.52,80.45,28.39,71.61]);
  assert.deepEqual(values('ten',7),[1.32607,.63917,.56098,.00315]);
  const last='ft-18776-HJ-BB-R10-R15';
  assert.ok(lesson('ten').nodeIds.includes(last));
  assert.equal(lesson('ten').focusByNode[last],'KQo');
  assert.equal(nodes[last].hands.KQo.freq[0],.7113);
});

test('The shorter field adds KJo calls despite a drop in total BB calls over a 15bb SB shove',()=>{
  assert.deepEqual(values('jack',6),[99.97,0,53.81,80.18]);
  assert.deepEqual(values('jack',7),[201.7,130.62,266.45,179.22]);
});

test('The 30bb BB uses three isolation sizes and the biggest one is the best showdown for 93o',()=>{
  assert.deepEqual(values('nine',6),[68.62,17.34,10.15,3.89]);
  assert.deepEqual(values('nine',7),[40.33,37.06,39.4,49.17]);
});
