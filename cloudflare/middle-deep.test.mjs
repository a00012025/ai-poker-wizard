import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText} from './study/documents.js';
import {readingPage} from './study/reader.js';
import {reportFor} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import {boardText} from './study/notation.js';
import {riverData} from './study/river-study.js';
import {riverStats} from './study/river-display.js';
import {handClass} from './study/hand-classes.js';
import nodes from './study/data.js';

function entry(slug){
  const e=articleById.get('middle-deep-'+slug);
  assert.ok(e,'Missing public lesson '+slug);
  return e;
}
const values=slug=>entry(slug).lesson.sections.map(s=>s.chart.rows.map(([,x])=>x));
function rivers(slug){
  const games=entry(slug).lesson.sections.filter(s=>s.riverStudy).map(s=>riverData(s.riverStudy));
  for(const game of games){
    const l=entry(slug).lesson;
    for(const [i,seat] of game.seats.entries()){
      const id=l.nodeIds.find(k=>nodes[k].actor===seat&&nodes[k].depth===l.matchup.depth);
      for(const combo of game.hands[i])assert.ok(arrival(id,handClass(combo),l)>0,slug+' '+combo);
    }
  }
  return games.map(g=>g.games.map(h=>h.map(x=>riverStats(x).slice(0,3))));
}

function arrival(id,hand,l){
  const n=nodes[id],bb=nodes[l.nodeIds[0]];
  const action=id===l.nodeIds[0]?'C':bb.line[0].split('-').find(code=>code!=='F');
  return n.hands[hand]?.freq[n.actions.findIndex(x=>x.code===action)];
}

const reports=[
  ['fours',35,'UTG+1','oop','gap1','7h5d4c','5d4c2h','54s','BB'],
  ['kicker',35,'UTG+1','ip','pairHigh','AhQhQd','QhQd6h','99','UTG+1'],
  ['sixes',40,'LJ','oop','run','9h8d7h','8d7h6h','95s','BB'],
  ['hearts',40,'LJ','ip','aceWet','Ah8h7d','Ah7d2h','T9s','LJ'],
];
for(const [slug,d,opener,role,family,board,other,focus,actor] of reports){
  test(slug+' opens the stated price, cards, seat and two physical flops in reader and Markdown',()=>{
    const e=entry(slug),l=e.lesson;
    const {controls:{nodeIds,examples},report}=lessonStudy(l);
    const bb=nodes[l.nodeIds[0]];
    assert.deepEqual([bb.depth,bb.actor,nodes[bb.parent].actor],[d,'BB',opener]);
    assert.equal(e.chapter.route,'flop');
    assert.equal(report,'report/'+d+'/SRP/'+opener+'/BB/'+role+'/'+family+'/spread/matched');
    const pair=distribution(reportFor(l.nodeIds[0]),role,family,'matched');
    assert.deepEqual([pair.peer.board,pair.item.board],[board,other]);
    assert.deepEqual([examples[0],nodes[nodeIds[0]].actor],[focus,actor]);
    assert.ok(arrival(nodeIds[0],focus,l)>0,slug+' '+actor+' '+focus);
    for(const s of [articleText(e),readingPage(l,e).replace(/<[^>]*>/g,'')]){
      for(const b of [board,other])assert.ok(s.includes(boardText(b)),slug+' '+b);
    }
  });
}

test('one more straight on 542 coincides with ten fewer nut straights and an A-high effect on the same two pair',()=>{
  const [first,straight,draws,versus,all,switchSeat,buttons]=values('fours');
  assert.deepEqual(first,[36.56,3.75,30.63,44.62]);
  assert.deepEqual(straight,[18.44,19.68,14.44,4]);
  assert.deepEqual(draws,[85.92,83.48,14.44,83.48]);
  assert.deepEqual(versus,[93.43,82.53,98.94,99.55]);
  assert.deepEqual(rivers('fours'),[
    [[[36,4,4]],[[41,3,0]]],
    [[[4,7,33]],[[41,3,0]]]
  ]);
  assert.deepEqual(all,[83.44,82.35,80.58,82.75]);
  assert.deepEqual(switchSeat,[83.44,82.35,80.85,82.03]);
  assert.deepEqual(buttons,[36.56,3.75,40.63,11.38]);
});

test('AQQ and AK2 look almost alike for the range and 99 but K8 and Q8 trade places',()=>{
  const [range,small,trial,blockers,strong,third,sizes]=values('kicker');
  assert.deepEqual(range,[67.3,67.53,58.76,57.33]);
  assert.deepEqual(small,[49.04,5.15,9.72,52.18]);
  assert.deepEqual(trial,[59.5,59.17,73.94,8.79,7.53,84.75]);
  assert.deepEqual(blockers,[12,9,6,12]);
  assert.deepEqual(rivers('kicker'),[
    [[[2,4,38],[0,2,42]]],
    [[[2,0,42],[38,0,6]]]
  ]);
  assert.deepEqual(strong,[52.66,3]);
  assert.deepEqual(third,[58.76,99.99,59.5,75.5]);
  assert.deepEqual(sizes,[95.07,26.48,83.46,8.98,80.48,9.96]);
});

test('the same 876 separates LJ from HJ and changing the eight to a heart makes three different straights',()=>{
  const [lead,share,legal,eq,draw,mono,again]=values('sixes');
  assert.deepEqual(lead,[0,33.8,0,14.08]);
  assert.deepEqual(share,[5.2,5.84,5.54,1.27]);
  assert.deepEqual(legal,[4,8.44,3,5.16]);
  assert.deepEqual(eq,[53.98,87.03,54.53,86.73]);
  assert.deepEqual(draw,[68.79,65.1,56.97]);
  assert.deepEqual(mono,[95.56,100,.05]);
  assert.deepEqual(again,[33.8,11.44,14.08,3.65]);
  assert.deepEqual(rivers('sixes'),[
    [[[43,0,1]],[[44,0,0]],[[0,0,44]]],[[[0,1,43]]]
  ]);
});

test('on A87 the high flush draw loses to T9 against A5 and overtakes it against jack-high hearts',()=>{
  const [dry,larger,whole,matches,flush,mixture,seat]=values('hearts');
  assert.deepEqual(dry,[69.91,99.83,11.99,96.78]);
  assert.deepEqual(larger,[43.59,50.03,42.49,57.92]);
  assert.deepEqual(whole,[46.49,64.72,50.87,65.55]);
  assert.deepEqual(matches,[37.98,56.77,80.61,36.67]);
  assert.deepEqual(flush,[71.01,53.76]);
  assert.deepEqual(mixture,[42.24,54.76,50.77,50.74,59.29,46.72]);
  assert.deepEqual(seat,[80.82,86.5,95.69]);
  assert.deepEqual(rivers('hearts'),[
    [[[44,0,0],[44,0,0]],[[44,0,0],[0,0,44]]],
    [[[9,0,35],[13,0,31]],[[44,0,0],[37,0,7]]]
  ]);
});
