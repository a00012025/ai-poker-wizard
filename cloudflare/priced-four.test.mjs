import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {riverData} from './study/river-study.js';
import {suitDecision} from './study/suit-decisions.js';
import {replyLine} from './study/reply-weights.js';
import nodes from './study/data.js';

function article(slug,hero,...replies){
  const item=articleById.get('priced-four-'+slug);
  assert.ok(item,slug);
  const {lesson}=item;
  const {controls}=lessonStudy(lesson);
  assert.equal(controls.holding,hero);
  assert.equal(lesson.dealStudy.combo,hero);
  assert.equal(lesson.dealStudy.id,replies[0]);
  for(const id of replies){
    assert.ok(controls.nodeIds.includes(id),id);
    assert.ok(suitDecision(id,hero)?.reach>0,'missing '+hero+' at '+id);
    const {from,index}=replyLine(id,nodes);
    assert.ok(nodes[from].actions[index].freq>0,id);
  }
  return lesson.sections;
}
const values=s=>s.chart.rows.map(row=>row[1]);
const games=sections=>riverData(sections.find(s=>s.riverStudy).riverStudy).games;
const scores=matrix=>matrix.map(group=>group.map(rows=>[1,0].map(x=>rows.filter(r=>r[1]===x).length)));

test('one tenth pot on A64 meets different small pairs when SB checks and when BTN acts directly',()=>{
  const s=article('two-jacks','JsJc','f80-lj-sb-Ah6d4h-X-vs-R4p6','f80-co-btn-Ah6d4h-vs-R4p45');
  assert.deepEqual(values(s[0]),[81.47,17.63,0,98.5]);
  assert.deepEqual(values(s[1]),[19.34,30.84,8.33,8.33]);
  assert.deepEqual(values(s.at(-1)),[-.28,.133,4.555,7]);
});

test('against the same quarter-pot lead a straight flush takes one of the redraws away from top set',()=>{
  const s=article('six-hearts','AsKs','f80-lj-sb-Ah6d4h-vs-R11p5','f80-lj-sb-Ad6s2h-vs-R11p5');
  assert.deepEqual(scores(games(s)),[[[0,0]],[[9,0]]]);
  assert.deepEqual(values(s.at(-1)),[.083,-.047,7.335,6.423]);
});
test('a ten of hearts retains seven heart rivers against a smaller made flush',()=>{
  const s=article('under-the-ace','TsTc','f80-co-btn-Ah6d4h-X-vs-R11p1','f80-co-btn-Ad6s2h-X-vs-R4p45');
  assert.deepEqual(scores(games(s)),[[[0,0]],[[7,0]]]);
  assert.deepEqual(values(s[0]),[1.15,8.8,7.66,41.1]);
});
test('a paired queen can be the only winning royal flush redraw',()=>{
  const s=article('one-ten','TsTc','f80-lj-btn-AhKhQd-vs-R11p1');
  const table=games(s);
  assert.deepEqual(scores(table),[[[32,2]],[[33,2]]]);
  assert.deepEqual(table.map(([rows])=>rows.find(r=>r[0]==='Qh')[1]),[-1,1]);
});

test('with three kings exposed, fewer combinations can mean more quads given a bet',()=>{
  const s=article('one-king','AsAc','f80-co-btn-KhKdKc-vs-R11p1','f80-co-btn-KhKdKc-X-vs-R4p45');
  assert.deepEqual(values(s[1]),[2.74,.908,26.642,4.707]);
  assert.deepEqual(scores(games(s)),[[[1,0],[0,0]]]);
});
test('the relevant spade switches between the two 4.6bb bets on three kings',()=>{
  const s=article('ace-or-queen','AsQd','f80-lj-sb-KhKdKc-X-vs-R4p6','f80-lj-sb-KhKdKc-vs-R4p6');
  assert.deepEqual(values(s[1]),[7.54,19.01,19.85,11.7]);
  assert.deepEqual(values(s[2]),[38.64,34.04,25.83,31.44]);
});

test('a queen of spades on K72 faces only ace-high made flushes at SB but many lower flushes at CO',()=>{
  const s=article('spade-queen','QsQc','f80-lj-sb-Ks7s2s-X-vs-R11p5','f80-co-btn-Ks7s2s-X-vs-R4p45','f80-lj-sb-Ks7d2h-vs-R4p6');
  assert.deepEqual(values(s[0]),[40.34,43.41,51.44,30.77]);
  assert.deepEqual(values(s.at(-1)),[16.828,-.018,27.879,5.579]);
});
test('a quarter pot after a check is not the original CO lead on KT5',()=>{
  const s=article('queen-between','QsQc','f80-lj-sb-KhTd5h-X-vs-R11p5','f80-co-btn-KhTd5h-vs-R11p1','f80-co-btn-KhTd5h-X-vs-R11p1');
  assert.deepEqual(values(s[1]),[33.95,48.4,41.5]);
  assert.deepEqual(values(s.at(-1)),[-2.016,.175,16.331,20.861,2.301,6.59]);
});
test('on KT5 the ace of hearts leaves all three suited AK combos',()=>{
  const s=article('heart-or-club','AhQc','f80-lj-sb-KhTd5h-X-vs-R11p5','f80-co-btn-KhTd5h-vs-R11p1');
  assert.deepEqual(values(s[0]),[.9,65.3,60.7,40.5]);
  assert.deepEqual(values(s.at(-1)),[-.627,.664,.076,-.09]);
});

test('one ten makes either of two straight flushes on J88, neither on J53',()=>{
  const s=article('two-tens','ThTc','f80-co-btn-Jh8h8d-vs-R11p1','f80-co-btn-Jd5h3h-vs-R11p1','f80-lj-sb-Jh8h8d-X-vs-R4p6','f80-lj-sb-Jd5h3h-X-vs-R11p5');
  assert.deepEqual(scores(games(s)),[[[4,0]],[[6,0]]]);
  assert.deepEqual(values(s[0]),[32.2,16.2,100,100]);
});
test('the ace of hearts needs a clean river and a price, not just a higher raw equity',()=>{
  const s=article('lead-or-check','AsQc','f80-co-btn-Jd5h3h-X-vs-R11p1','f80-co-btn-Jh8h8d-X-vs-R11p1','f80-lj-sb-Jd5h3h-vs-R4p6','f80-lj-sb-Jh8h8d-vs-R4p6');
  assert.deepEqual(scores(games(s)),[[[0,0]],[[8,0]]]);
  assert.deepEqual(values(s.at(-1)),[.075,4.581,.032,4.821,2.097,5.922,2.123,5.447]);
});

test('a ten on J97 leaves KQ unbeaten but AQ still needs an eight or king',()=>{
  const s=article('ten-comes','KsQc','f80-co-btn-Jh9d7c-vs-R22p25','f80-co-btn-Jh9d7c-X-vs-R4p45');
  assert.deepEqual(scores(games(s)),[[[44,0]],[[8,0]]]);
  assert.deepEqual(values(s.at(-1)),[-.042,-1.811,7.705,.111]);
});
test('on J97 and T87 a nine is common in the caller’s bets but nearly absent from LJ',()=>{
  const s=article('missing-nines','AsAc','f80-lj-sb-Jh9d7c-X-vs-R4p6','f80-lj-sb-Jh9d7c-vs-R4p6','f80-lj-sb-Th8d7c-X-vs-R4p6','f80-co-btn-Th8d7c-X-vs-R11p1');
  assert.deepEqual(values(s[0]),[67.8,83.54]);
  assert.deepEqual(values(s.at(-1)),[-.13,.454,-.106,-.015]);
});
test('two queen boards keep the same trip kicker while the effective raise size changes',()=>{
  const s=article('six-pairs','AsQc','f80-co-btn-QhQd6h-X-vs-R4p45','f80-lj-sb-QhQd6h-vs-R4p6');
  assert.deepEqual(values(s[0]),[87.73,87.68]);
  assert.deepEqual(values(s.at(-1)),[.223,.264]);
});

test('one six on 987 makes tens a straight and splits only two rivers against aces',()=>{
  const s=article('the-six','TsTc','f80-lj-btn-9h8d7h-X-vs-R4p45','f80-hj-co-Qh8d7h-X-vs-R4p6');
  assert.deepEqual(scores(games(s)),[[[42,2]],[[6,4]]]);
  assert.deepEqual(values(s.at(-1)),[-.668,.162,-1.128,-.844]);
});

test('the value of shoving a black pair on 973 changes most for a checked CO and a leading small blind',()=>{
  const s=article('black-tens','TsTc','f80-co-btn-9h7h3d-vs-R11p1','f80-co-btn-9h7h3d-X-vs-R11p1','f80-lj-sb-9h7h3d-vs-R11p5','f80-lj-sb-9h7h3d-X-vs-R4p6');
  assert.deepEqual(values(s.at(-1)),[-.021,-.014,1.687,1.945,-1.486,-.026,-.199,-.05]);
});

test('facing a half pot or a jam on 765, comparing ace and king with the same queen of clubs',()=>{
  const s=article('queen-clubs','AsQc','f80-co-btn-7d6c5c-vs-RAI','f80-co-btn-7d6c5c-vs-R22p25');
  assert.deepEqual(values(s[1]),[82.18,25.26,26.28,25.35]);
  assert.deepEqual(values(s.at(-1)),[2.764,-1.625,1.127,-17.449]);
});

test('after a 4.6 bet a check-shove charges 53.4, while a lead of 11.5 carries further betting',()=>{
  const s=article('fifty-three','AsKs','f80-lj-sb-7d6c5c-B-vs-RAI','f80-lj-sb-7d6c5c-vs-R11p5','f80-co-btn-7d6c5c-X-vs-R4p45');
  assert.deepEqual(values(s[0]),[32.96,32.96,52.24]);
  assert.deepEqual(values(s.at(-1)),[.003,31.225,.392,32.506,5.936,34.985]);
});
