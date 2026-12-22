import assert from 'node:assert/strict';
import {test} from 'node:test';
import {core} from './study/catalog.js';
import nodes from './study/data.js';
import {suitDecision} from './study/suit-decisions.js';

function series(id,topic){
  const lesson=core.find(l=>l.id==='core-turn-'+id);
  assert.ok(lesson,id);
  assert.equal(lesson.topic,topic);
  const first=nodes[lesson.nodeIds[0]];
  assert.ok(first.hands[lesson.focus]?.reach>0);
  for(const key of lesson.nodeIds)assert.equal(nodes[key].mode,'ChipEV',key);
  return {lesson,values:lesson.sections.map(s=>s.chart.rows.map(([,n])=>n))};
}

test('the BB probe lesson compares the two actual 1.15bb prices and separates bare overcards from a club',()=>{
  const {lesson,values}=series('check-position','turn_xx');
  const [btn,lj]=lesson.nodeIds.map(k=>nodes[k]);
  assert.equal(btn.pot,5.7);
  assert.equal(lj.pot,5.7);
  assert.deepEqual(values[0],[23.7,74.8]);
  assert.deepEqual(values[1],[14.5,8.4]);
  assert.deepEqual(values[2],[.3,80]);
  assert.deepEqual(values[3],[89.1,2.2,29.3,69.5]);
  assert.deepEqual(values[4],[98.4,0,99.2,.1]);
  const decision='c30-LJ-7d6c5c-X-X-9c-vs-R1p15';
  assert.ok(lesson.nodeIds.includes(decision));
  assert.deepEqual(['KdQh','KcQd'].map(c=>suitDecision(decision,c).equity),[.226,.396]);
});

test('an apparent A-high probe trend is kept in context with its tiny flop reach and an on-path contrast',()=>{
  const {lesson,values}=series('check-reach','turn_xx');
  assert.deepEqual(lesson.nodeIds.slice(0,3).map(k=>nodes[k].depth),[20,30,50]);
  assert.deepEqual(values[0],[5.8,14.2,25.6]);
  assert.deepEqual(values[1],[1.4,2.07,2.23]);
  assert.deepEqual(values[2],[.057,.112,.135]);
  assert.deepEqual(values[3],[50.5,51.5,50.9]);
});

test('turn probes distinguish a spade blocker from a made pair that can check and realize',()=>{
  const {lesson,values}=series('check-spade','turn_xx');
  assert.deepEqual(lesson.nodeIds.slice(0,2).map(k=>nodes[k].board),['Ks7d2h9c','Ks7s2s9c']);
  assert.deepEqual(values[0],[44.1,44.2]);
  assert.deepEqual(values[1],[42.7,.1]);
  assert.deepEqual(values[2],[62.7,.1,6.1,5.8]);
  assert.deepEqual(values[3],[73.2,62.7,54.1]);
  assert.deepEqual(values[4],[1.071,-.614]);
  // Each bucket contributes points to equity against the whole bet, after
  // removing both cards of that particular 88 from the betting range.
  assert.deepEqual(values[5],[11.18,19.85,30.94,32.58,0,.39]);
});

test('same 8bb pot in both blind histories does not imply the same remaining range',()=>{
  const {lesson,values}=series('check-blinds','turn_xx');
  assert.deepEqual(lesson.nodeIds.slice(0,3).map(k=>[nodes[k].line[0].split('-').slice(6),nodes[k].pot]),[
    [['C','X'],3],[['C','R3.5','C'],8],[['R3.5','C'],8],
  ]);
  assert.deepEqual(values[0],[55.4,71.1,33.7]);
  assert.deepEqual(values[1],[15,20.7,15.8]);
  assert.deepEqual(values[2],[18.6,27.2,11.8]);
  assert.deepEqual(values[3],[98.2,53.1,41.4]);
  assert.deepEqual(values[4],[100,0,98.7,0]);
});

test('bet-call depth comparisons preserve the flop fraction and price each real turn continuation',()=>{
  const {lesson,values}=series('barrel-depth','turn_bc');
  assert.deepEqual(lesson.nodeIds.slice(0,3).map(k=>[nodes[k].pot,nodes[k].line[1]]),[
    [9.1,'X-R1.8-C'],[9.5,'X-R1.9-C'],[10.1,'X-R2-C']
  ]);
  assert.deepEqual(values[0],[74.5,61,53.2]);
  assert.deepEqual(values[1],[80.3,56.5,.6]);
  assert.deepEqual(values[2],[73,72.7,72.6]);
  assert.deepEqual(values[3],[0,57.9,74.4,86]);
  assert.deepEqual(values[4],[-.071,-.001,.043]);
});

test('calling and check-raising an open-ender move differently against LJ and BTN despite similar barrel rates',()=>{
  const {lesson,values}=series('barrel-position','turn_bc');
  assert.deepEqual(lesson.nodeIds.slice(0,2).map(k=>nodes[k].actor),['BTN','LJ']);
  assert.deepEqual(values[0],[61,60.8]);
  assert.deepEqual(values[1],[34.7,50.1]);
  assert.deepEqual(values[2],[68.9,22.8]);
  assert.deepEqual(values[3],[32.2,58.3,69.1,10.4]);
});

test('the 3bet example keeps the 26.9bb pot but separates calling a stab and betting the flop',()=>{
  const {lesson,values}=series('barrel-three','turn_bc');
  assert.deepEqual(lesson.nodeIds.slice(0,2).map(k=>[nodes[k].pot,nodes[k].line[1]]),[
    [26.9,'R4.5-C'],[26.9,'X-R4.5-C']
  ]);
  assert.deepEqual(values[0],[41.4,2.1]);
  assert.deepEqual(values[1],[18,31]);
  assert.deepEqual(values[2],[79.9,0,.4,0]);
  assert.deepEqual(values[3],[27.7,27.9,31.6]);
  assert.deepEqual(values[4],[-.315,2.222]);
});

test('on 7659 a single eight completes the straight, the board itself is gapped',()=>{
  for(const id of ['core-turn-xx','core-turn-check-position']){
    const chapter=core.find(l=>l.id===id);
    const body=[chapter.rule,...chapter.sections.flatMap(s=>s.paragraphs)].join(' ');
    assert.doesNotMatch(body,/四張(?:牌)?(?:相?連在一起|連張)|四連面/);
  }
});

test('the king-high check-raise compares identical 13.3bb pots and only the final board card changes',()=>{
  const {lesson,values}=series('raise-card','turn_xrc');
  assert.deepEqual(lesson.nodeIds.slice(0,3).map(k=>{
    const {board,pot,line}=nodes[k];return [board.slice(6),pot,line[1]];
  }),['7c','9c','Ac'].map(t=>[t,13.3,'X-R1.15-R3.8-C']));
  assert.deepEqual(values[0],[85.5,36.4,0]);
  assert.deepEqual(values[1],[18.4,7.4,6,29.3]);
  assert.deepEqual(values[2],[81,71.3,0]);
  assert.deepEqual(values[3],[98.7,90.5,84.7]);
  assert.deepEqual(values[4],[20.1,29,24.6]);
});

test('KQo misses the shallow flop after a preflop shove, while K9o and KJo reach all three turns',()=>{
  const {lesson,values}=series('raise-depth','turn_xrc');
  const [first,...rest]=lesson.nodeIds.slice(0,3).map(k=>nodes[k]);
  assert.equal(first.hands.KQo,undefined);
  assert.ok(rest.every(t=>t.hands.KQo.reach>0));
  assert.deepEqual(values[0],[0,50.5,55.5]);
  assert.deepEqual(values[1],[30.5,36.4,35.4]);
  assert.deepEqual(values[2],[59.1,85.8,96.7]);
  assert.deepEqual(values[3],[4.1,9,45.2]);
  assert.deepEqual(values[4],[93.1,93.3,93.1]);
});

test('the blind isolation turn separates an earlier limp and a 3.5bb raise from the two field opens',()=>{
  const {lesson,values}=series('raise-seats','turn_xrc');
  const a=lesson.nodeIds.slice(0,3).map(k=>nodes[k]);
  assert.deepEqual(a.map(t=>[t.actor,t.pot]),[['BB',13.3],['BB',13.3],['SB',19.9]]);
  assert.deepEqual(a.at(-1).line[0].split('-').slice(-3),['C','R3.5','C']);
  assert.deepEqual(values[0],[23.2,18.9,22.7]);
  assert.deepEqual(values[1],[36.4,38.7,83.1]);
  assert.deepEqual(values[2],[71.3,5.4]);
  assert.deepEqual(values[3],[31.1,36.3,41.3]);
  assert.deepEqual(values[4],[57,50.5,56.7]);
  assert.deepEqual(values[5],[91.6,92.1,1]);
});

test('the turn raise gets all of the button’s queens to fold, but the nines mostly play on',()=>{
  const {lesson,values}=series('barrel-position','turn_bc');
  assert.deepEqual(values.at(-1),[100,100,0,83.3]);
  for(const seat of ['BTN','LJ'])
    assert.ok(lesson.nodeIds.includes('c30-'+seat+'-Ad6s2h9c-X-vs-R7p9-vs-R16p25'));
});

test('two legal small bets draw different reactions from the same pair of jacks',()=>{
  const {values,lesson}=series('barrel-three','turn_bc');
  assert.deepEqual(values.at(-1),[91.9,0,85.7,100]);
  for(const size of ['2p7','6p7'])
    assert.ok(lesson.nodeIds.includes('c30-BB3-7d6c5c-B-C-9c-vs-R'+size));
});
