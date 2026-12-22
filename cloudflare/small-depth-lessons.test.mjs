import test from 'node:test';
import assert from 'node:assert/strict';
import {smallDepthLessons} from './study/content/flop/small-depth-lessons.js';
import {smallDeepLessons} from './study/content/flop/small-depth-deep.js';
import {smallMiddleLessons} from './study/content/flop/small-depth-middle.js';
import {smallShortLessons} from './study/content/flop/small-depth-short.js';
import {readerData,readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';
import {reportFor} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import {reportSample} from './study/matchups.js';
import {boardText} from './study/notation.js';
import nodes from './study/data.js';
import {classes} from './study/hand-classes.js';

const lessons=[...smallDepthLessons,...smallDeepLessons,...smallMiddleLessons,...smallShortLessons];
const bySlug=slug=>lessons.find(l=>l.id==='small-depth-'+slug);
const values=(slug,index)=>bySlug(slug).sections[index].chart.rows.map(([,x])=>x);

test('the same 3.5bb open lets the BB transfer weight between the two ends of the pair range',()=>{
  assert.ok(bySlug('pairs'),'missing small-depth-pairs');
  assert.deepEqual(values('pairs',0),[100,67.5,3.5,0]);
  assert.deepEqual(values('pairs',1),[0,46.5,100,100]);
});

const scenes=[
  ['royal','c12-BB-SB','oop','mono','AhKhJh','AhKh7h','SB','QQ'],
  ['midpair','bc10-R2','oop','gap1','JhTd8c','KcJhTd','SB','J4o'],
  ['fives','c17-BB-SB','oop','pairLow','Qh5h5d','Ah5h5d','SB','99'],
  ['sevens','c14-BB-SB','oop','aceDry','Ah6d5c','Ah9c6d','BB','74o'],
  ['wheel','c25-BB-SB','oop','run','Ah3d2c','4h3d2c','SB','A5o'],
  ['house','c25-BB-SB','ip','pairHigh','QdQc6h','QdQcTh','BB','66'],
  ['nines','br-c35-SB-R3.5','oop','small','9h4d2c','9h8d2c','BB','K9o'],
  ['kings','br-c35-SB-R3.5','oop','king','Kh8h7d','Kh7d2h','SB','K8o'],
  ['density','br-c100-SB-R4','ip','gap1','AhKdJc','KdJcTh','BB','AQo'],
  ['jacks','br-c60-SB-R4','oop','jack','Jh6d2c','Th6d2c','BB','TT'],
  ['flush','br-c60-SB-R4','oop','mono','7h6h2h','Th7h6h','SB','98s'],
  ['check','br-c100-SB-R4','ip','run','6h5d4c','7c6h5d','BB','87s'],
  ['pairs','br-c40-SB-R3.5','ip','pairHigh','AdAcJh','AdAc2h','BB','22'],
  ['broadway','br-c40-SB-R3.5','oop','run','QhJdTc','KcQhJd','SB','AKo'],
  ['hearts','br-c40-SB-R3.5','oop','aceWet','Ad9h4h','Ad9h8h','SB','AKo'],
];

for(const [slug,first,role,family,left,right,seat,hand] of scenes){
  test(slug+' keeps the original SB price, actual call, focus hand and paired report in the page and copy',()=>{
    const lesson=bySlug(slug);
    assert.ok(lesson,'missing small-depth-'+slug);
    const m=reportFor(first),{depth}=m;
    assert.deepEqual(lesson.matchup,{depth,pot:'SRP',opener:'SB',defender:'BB',role,family,spread:'matched'});
    assert.equal(lesson.nodeIds[0],first);
    const flat=nodes[first],open=nodes[flat.parent],price=flat.line[0].split('-').at(-1);
    assert.equal(m.line,flat.line[0]+'-C');
    assert.equal(flat.line[0],open.line[0]+'-'+price);
    assert.equal(m.potBb,2*Number(price.slice(1))+1);
    assert.ok(lesson.nodeIds.includes(flat.parent));
    const {lesson:{nodeIds,examples}}=readerData(lesson);
    const actor=nodes[nodeIds[0]];
    assert.equal(actor.actor,seat);
    assert.equal(examples[0],hand);
    const code=seat==='BB'?'C':price;
    assert.ok(actor.hands[hand].freq[actor.actions.findIndex(a=>a.code===code)]>0);
    const d=distribution(m,role,family,'matched');
    assert.equal(d.count,reportSample(family).count);
    assert.deepEqual([d.peer.board,d.item.board],[left,right]);
    const chapter={name:'小盲開池',list:lessons};
    const context={lesson,kind:'advanced',chapter,related:[],index:lessons.indexOf(lesson),back:'#advanced'};
    const html=readingPage(lesson,context).replace(/<[^>]+>/g,''),md=articleText(context);
    for(const board of [left,right])assert.ok(html.includes(boardText(board))&&md.includes(boardText(board)),board);
    assert.ok(md.includes('/spot/'+nodeIds[0]+'/'+hand+'.md'));
    assert.ok(md.includes('/report/'+depth+'/SRP/SB/BB/'+role+'/'+family));
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      for(const [label,x] of chart.rows)assert.ok(label&&Number.isFinite(x));
    }
  });
}

test('AA2 gives the BB all three pairs of deuces, but reaching a check is still rare',()=>{
  assert.deepEqual(values('pairs',2),[1.41,.37,.78,.84]);
  assert.deepEqual(values('pairs',3),[39.74,93.14,42.1,57.67]);
  assert.deepEqual(values('pairs',4),[15.72,37.14,13.75,11.23]);
  assert.deepEqual(values('pairs',5),[90.9,90.94,2.68,4.38]);
});

test('AT replaces AK at the top of the straight range and a ten blocks the higher straight',()=>{
  assert.deepEqual(values('broadway',1),[11.2,0,10.96,13.32]);
  assert.deepEqual(values('broadway',2),[7.8,4.7,5.03,4.71]);
  assert.deepEqual(values('broadway',3),[55.42,7.83,86.5,17.83]);
  assert.deepEqual(values('broadway',4),[14.93,22.84,54.49,32.73]);
  assert.deepEqual(values('broadway',5),[5.86,5.98,9.76,11.48]);
});

test('A94 and A98 differ in open-ended draws, the heart blocker and the frequency of small bets',()=>{
  assert.deepEqual(values('hearts',0),[54.55,54.58]);
  assert.deepEqual(values('hearts',1),[25,100,21,91]);
  assert.deepEqual(values('hearts',2),[0,0,18.92,42.36]);
  assert.deepEqual(values('hearts',3),[5.96,32.42,33.43,52.02]);
  assert.deepEqual(values('hearts',4),[85.22,87.67,79.05,81.6]);
  assert.deepEqual(values('hearts',5),[59.32,37.47,20.32,18.77]);
});

test('opposite shifts for AKs and AKo leave nearly the same share of top two in the narrower range',()=>{
  assert.deepEqual(values('density',0),[16.35,12.62,9.94]);
  assert.deepEqual(values('density',1),[5,48,51.5,19]);
  assert.deepEqual(values('density',2),[2.07,2.12,2.12]);
  assert.deepEqual(values('density',3),[2.07,4.59,2.02,6.1]);
  assert.deepEqual(values('density',4),[80.74,8.91,91.81,67.41]);
  assert.deepEqual(values('density',5),[53.54,80.55,11.13,5.78]);
});

test('a ten opens new gutshots but the top set remains a tiny fraction of the opening range',()=>{
  assert.deepEqual(values('jacks',0),[0,44,7,65.5]);
  assert.deepEqual(values('jacks',1),[1.28,1.24,1.43,1.44]);
  assert.deepEqual(values('jacks',2),[1.68,7.75,2.24,7.97]);
  assert.deepEqual(values('jacks',3),[6.36,20.3,10.4,23.64]);
  assert.deepEqual(values('jacks',4),[69.11,95.45,65.92,65.93]);
  assert.deepEqual(values('jacks',5),[45.41,18.97,47.03,22.51]);
});

test('a heart blocks one straight-flush out and the royal still wins a single runout',()=>{
  assert.deepEqual(values('flush',0),[28,66,10,30]);
  assert.deepEqual(values('flush',1),[8.79,4.44,100,99.9]);
  assert.deepEqual(values('flush',2),[15.8,11.605]);
  assert.deepEqual(values('flush',3),[98.66,97.38,87.91,88.59]);
  assert.deepEqual(values('flush',4),[11.07,7.205]);
  assert.deepEqual(values('flush',5),[58.89,28.28,1.22,.59]);
});

test('the big blind only gets to act first after a check, not on every flop in a report',()=>{
  assert.deepEqual(values('check',0),[4.02,2.28,3.58,2.5]);
  assert.deepEqual(values('check',1),[2.26,2.21,9.63,9.59]);
  assert.deepEqual(values('check',2),[94.56,94.66,73.38,73.49]);
  assert.deepEqual(values('check',3),[21.09,2.66,43.95,57.33]);
  assert.deepEqual(values('check',4),[34.9,72.93,85.45,34.9]);
  assert.deepEqual(values('check',5),[16.98,10.98,41.92,41.63]);
});

test('each full-range blind estimate uses a complete starting hand grid before removing the public cards',()=>{
  const openers=new Set(lessons.flatMap(l=>l.nodeIds).filter(id=>nodes[id].actor==='SB'&&nodes[id].line[0]==='F-F-F-F-F-F'));
  for(const id of openers){
    const n=nodes[id],raise=n.actions.findIndex(a=>a.code.startsWith('R')&&!a.jam);
    assert.ok(classes.every(hand=>Number.isFinite(n.hands[hand]?.freq[raise])&&n.hands[hand].reach>0),id);
  }
});

test('the A5o and AKo ranking on A32 reverses when removing only the twelve offsuit wheels',()=>{
  assert.deepEqual(values('wheel',0),[100,29.5,51,94.5]);
  assert.deepEqual(values('wheel',1),[12,16,5.655,7.54]);
  assert.deepEqual(values('wheel',2),[87.86,87.74,86.46,87.5]);
  assert.deepEqual(values('wheel',3),[88.93,89.31,43.94,79.73]);
  assert.deepEqual(values('wheel',4),[87.86,91.46,87.74,61.01]);
  assert.deepEqual(values('wheel',5),[81.57,44.5,77.61,39.63]);
});

test('bottom full house has no redraw against the other full house or quads',()=>{
  assert.deepEqual(values('house',0),[27.5,93.5,89.5,55.5]);
  assert.deepEqual(values('house',1),[1.29,1.33,2.2,1.2]);
  assert.deepEqual(values('house',2),[93.53,72.51,0]);
  assert.deepEqual(values('house',3),[77.07,0,0]);
  assert.deepEqual(values('house',4),[1.92,14.04,1.92,.3]);
  assert.deepEqual(values('house',5),[44.4,18.68,7.74,13.3]);
});

test('the SB jam removes A9o and changes what a king kicker is worth specifically against top pair',()=>{
  assert.deepEqual(values('nines',0),[98.5,0,93,0]);
  assert.deepEqual(values('nines',1),[2.25,3.63,8.535,10.92]);
  assert.deepEqual(values('nines',2),[6.86,4.77,20.2,13.78]);
  assert.deepEqual(values('nines',3),[71.89,72.17,72.4,64.12]);
  assert.deepEqual(values('nines',4),[72.4,76.99,64.12,77.58]);
  assert.deepEqual(values('nines',5),[67.05,50.23,54.26,40.41]);
});

test('K8 and K7 unblock opposite two pairs in a pool where raising more often is not monotone with depth',()=>{
  assert.deepEqual(values('kings',0),[12,60,25,55.5]);
  assert.deepEqual(values('kings',1),[4,6,6,4]);
  assert.deepEqual(values('kings',2),[85.5,84.01,66.54,41.27]);
  assert.deepEqual(values('kings',3),[63.12,38.84,66.61,40.3]);
  assert.deepEqual(values('kings',4),[39.9,26.06,35.48]);
  assert.deepEqual(values('kings',5),[8.95,43.8,17.11,7.89]);
});

test('dealing the two blinds without replacement keeps only the non-shove branch and a genuine flat',()=>{
  const l=bySlug('fives');
  assert.ok(l);
  assert.deepEqual(values('fives',0),[1128.53,1004.6,516.54]);
  assert.deepEqual(values('fives',1),[0,50.5,0,100]);
  assert.deepEqual(values('fives',2),[15,17.14,5.7,2.92]);
  assert.deepEqual(values('fives',3),[82.22,81.92,59.66,70.29]);
  assert.deepEqual(values('fives',4),[73.56,39.89,90.17,90.86]);
  assert.deepEqual(values('fives',5),[36.45,86.44,.33,3.54]);
});

test('the same move of one club kills 74 but leaves 87 with two ways to make a straight',()=>{
  assert.deepEqual(values('sevens',0),[21.5,0,100,0]);
  assert.deepEqual(values('sevens',1),[.14,38.58,0,16]);
  assert.deepEqual(values('sevens',2),[34.24,6.36,34.24,34.24]);
  assert.deepEqual(values('sevens',3),[41.91,17.88,44.42,42.65]);
  assert.deepEqual(values('sevens',4),[19.68,73.31,26.11,12.31]);
  assert.deepEqual(values('sevens',5),[45.79,85.62,60.43,87.7]);
});

test('holding the queen of hearts removes nine made flushes on both monotone flops',()=>{
  assert.deepEqual(values('royal',0),[516.54,109.24,83.99]);
  assert.deepEqual(values('royal',1),[62.88,66.16,100]);
  assert.deepEqual(values('royal',2),[45,36,45,36]);
  assert.deepEqual(values('royal',3),[2.64,31.79,2.77,31.72]);
  assert.deepEqual(values('royal',4),[65.82,65.19,84.48,84.78]);
  assert.deepEqual(values('royal',5),[17.91,75.74,24.89,.89]);
});

test('taking out the BB eights reverses which of top and middle pair has more equity',()=>{
  assert.deepEqual(values('midpair',0),[100,0,100,0]);
  assert.deepEqual(values('midpair',1),[27.07,78.38,71.21,20]);
  assert.deepEqual(values('midpair',2),[14.46,8.38,18.81,5.88]);
  assert.deepEqual(values('midpair',3),[61.76,64.46,62.17,61.19]);
  assert.deepEqual(values('midpair',4),[87.21,43.84,57.52,94.63]);
  assert.deepEqual(values('midpair',5),[76.59,21.54,21.7,39.64]);
});
