import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {studyText} from './study/documents.js';
import {sevenPathGroups as topics} from './study/content/turn/seven-path-groups.js';
import {lessonStudy} from './study/lesson-study.js';
import {replySizes} from './study/reply-sizes.js';
import {equityPath} from './study/equity-lines.js';
import {replay} from './study/notation.js';
import {suitDecision} from './study/suit-decisions.js';
import nodes from './study/data.js';

const lessons=topics.flatMap(group=>group.list).filter(l=>l.id.startsWith('seven-path-'));
const values=(key,section)=>lessons.find(l=>l.id==='seven-path-'+key).sections[section].chart.rows.map(([,v])=>v);

test('after BB raises the flop and shoves Kd, BTN must distinguish two A9s and the lower diamond draw',()=>{
  const lesson=lessons.find(l=>l.spectrum==='xr-Kd-vs-RAI');
  assert.ok(lesson,'Missing BTN response to the 20.8bb jam');
  assert.equal(lessonStudy(lesson).controls.spectrum[5],'Ad9d');
  assert.deepEqual(values('king-jam',1),[100,0,0,100]);
  assert.deepEqual(values('king-jam',2),[14,6,14,36,34,14]);
  assert.deepEqual(values('king-jam',3),[3.29,-5.49,-1.16,.42]);
});

test('the opening hand can be replayed at its own seat and the figures have finite values',()=>{
  for(const lesson of lessons){
    const {controls}=lessonStudy(lesson);
    const {spectrum:[id,hand,,,,combo]}=controls;
    const n=nodes[id];
    assert.equal(controls.nodeIds[0],id);
    assert.equal(n.actor,replay(n).next);
    assert.ok(n.hands[hand].reach>0);
    assert.equal(suitDecision(id,combo)?.combo,combo,lesson.id);
    const entry=articleById.get(lesson.id);
    assert.equal(entry?.chapter.route,'turn',lesson.id);
    const text=studyText('/study/lesson/'+exampleId(lesson.id));
    const path=equityPath(...controls.spectrum);
    assert.ok(path&&text.includes('/study/'+path),lesson.id);
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]&&text.includes(chart.insight),lesson.id);
      for(const [label,value] of chart.rows)assert.ok(label&&Number.isFinite(value),lesson.id+' '+label);
    }
  }
});

test('paired introductions present the replayed stack, pot or first turn bet before its alternative',()=>{
  const bet=n=>Number(replay(n).events.find(a=>a.street===2&&a.code.startsWith('R')).code.slice(1));
  const depth=n=>n.depth;
  for(const [name,amount] of Object.entries({
    'depth-pair':depth,pot:depth,short:bet,lead:bet,balance:bet,over:n=>n.pot,fifth:bet,
  })){
    const l=lessons.find(l=>l.id==='seven-path-'+name);
    const choices=lessonStudy(l).controls.nodeIds.slice(0,2).map(id=>amount(nodes[id]));
    const stated=[...l.intro.matchAll(/([\d.]+)bb/g)].map(m=>Number(m[1])).filter(x=>choices.includes(x));
    assert.deepEqual([...new Set(stated)],choices,l.id);
  }
});
test('a paired seven and a third club leave the same QQ combinations with different reasons to bet',()=>{
  const paired=lessons.find(l=>l.spectrum==='c30-BTN-7d6c5c-X-X-7s-X');
  assert.ok(paired?.nodeIds.includes('c30-BTN-7d6c5c-X-X-Ac-X'));
  assert.deepEqual(values('paired',0),[.599,.013]);
  assert.deepEqual(values('paired',1),[0,0,98.7,0]);
  assert.deepEqual(values('blank',2),[41,38,30,0]);
});
test('a nine-high straight can have greater incentive to shove than ten-high, depending on who led',()=>{
  // 4c3c is only in the flush row, unlike the other 43 hands.
  assert.deepEqual(values('club-raise',0),[19.17,36.92,13.45,30.46]);
  assert.deepEqual(values('club-raise',1),[43,44,26.5,41.5,0,0]);
  assert.deepEqual(values('club-raise',3),[100,100,100]);
  assert.deepEqual(values('depth-pair',0),[98.8,25.7,18.7]);
  assert.deepEqual(values('depth-bluff',2),[38.65,29.7,12.18,14.46]);
});

test('BTN versus the first bet, a second barrel or a turn lead uses the right price and opposing range',()=>{
  assert.deepEqual(values('pot',1),[10,2,3,1.5]);
  assert.deepEqual(values('short',2),[1.5,0,7,3,1.5,10]);
  assert.deepEqual(values('lead',2),[33,36,1.5,10]);
  assert.deepEqual(values('charge',1),[39.43,51.94,69.76]);
});

test('the rare 4bb bet points to BTN, preserving all thin BB hands and separating calls from jams',()=>{
  assert.deepEqual(values('rare',0),[.020815,.001652]);
  assert.deepEqual(values('rare',2),[94.8,97.1,99.9,76]);
  assert.deepEqual(values('rare',3),[100,100,51.3,99.6]);
});
test('turn cards are scored against legal hands in LJ and HJ pots, including ties and single-club backdoors',()=>{
  assert.deepEqual(values('late',2),[17,10,8,7]);
  assert.deepEqual(values('barrel',2),[28.5,37.5,1.5,8.5]);
  assert.deepEqual(values('ten',1),[42.5,22,44,42.5]);
  assert.deepEqual(values('queens',2),[30,39,2.5,3.5]);
  assert.deepEqual(values('three',1),[37,39,30.5,39.5]);
  assert.deepEqual(values('three',2),[18.38,16.02,23.13,17.46,25.02]);
  assert.deepEqual(values('four',1),[39,40.5,1,8]);
});

test('BB 3bet lines keep who bet the flop and deduct the bet already committed before calling a shove',()=>{
  assert.deepEqual(values('tenth',1),[10,17,3,11]);
  assert.deepEqual(values('trap',2),[0,9,1.5,10]);
  assert.deepEqual(values('eights',1),[1,0,26.5,22]);
  assert.deepEqual(values('balance',0),[23.74,17.24]);
  assert.deepEqual(values('balance',3),[7.4,9.06,-5.73,-2.72]);
});

test('blind pots retain the original raiser, paired decisions and the straight-flush exception on 7c',()=>{
  assert.deepEqual(values('swap',2),[10,10,8,1]);
  assert.deepEqual(values('half',2),[0,6,1.5,10]);
  assert.deepEqual(values('over',0),[98.6,.4]);
  assert.deepEqual(values('fifth',2),[33,1.5,5.5]);
  assert.deepEqual(values('limp',1),[36,1.5]);
  assert.deepEqual(values('iso',2),[36,27,10,3]);
  assert.deepEqual(values('deuce',2),[1.5,8.5,10,10]);
});


test('after a limp the three A6 continuations are close to each other, all comfortably above folding',()=>{
  const l=lessons.find(l=>l.id==='seven-path-limp');
  const id=l.replyStudy.id,{ev}=suitDecision(id,'As6s');
  const value=code=>ev[nodes[id].actions.findIndex(a=>a.code===code)];
  const gains=['C','R3.5','R6'].map(code=>value(code)-value('F'));
  assert.ok(Math.min(...gains)>.26&&Math.max(...gains)-Math.min(...gains)<.02);
  assert.deepEqual(values('limp',3),[.29,1.15,.27,1.25]);
  assert.doesNotMatch(l.sections[3].paragraphs.join(''),/接近打平/);
});

test('BB chooses the quarter-pot bet with QQ after calling the flop, never after two checks',()=>{
  const lesson=lessons.find(l=>l.id==='seven-path-over');
  const {controls:{spectrum:[id,,,,,combo,price]}}=lessonStudy(lesson);
  const menu=replySizes(id,'BB',combo,price);
  assert.equal(menu.current.reason,'');
  assert.ok(menu.current.rate>.98);
  assert.equal(menu.current.id,'c30-SB-7d6c5c-B-C-9c-X-vs-R3');
  const hypothetical=replySizes('c30-SB-7d6c5c-X-X-9c-X','BB',combo,'R2');
  assert.equal(hypothetical.current.reason,'zero');
  assert.equal(hypothetical.current.rate,0);
});
