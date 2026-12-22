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
