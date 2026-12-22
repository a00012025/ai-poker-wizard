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
  ['eights',40,'HJ','oop','gap2','7h6d3c','Tc7h6d','88','BB'],
  ['boats',60,'LJ','oop','pairLow','8d8c7h','8d8c3h','65s','BB'],
  ['deuces',60,'UTG+1','ip','pairLow','5h2d2c','Ah2d2c','A2s','UTG+1'],
  ['broadway',100,'UTG+1','ip','gap1','KhJdTc','JdTc8h','AKo','BB'],
  ['heartblock',100,'LJ','oop','mono','Ah9h7h','9h7h4h','K8s','BB'],
  ['sevens',100,'HJ','ip','gap2','6h5d2c','6h3d2c','87s','HJ'],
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

test('99 stops shoving before it starts flatting, while 88 has a different set of redraws as a smaller pair',()=>{
  const [flat,ev,over,lead,range,headsUp,turn]=values('eights');
  assert.deepEqual(flat,[0,0,4.08,5.7]);
  assert.deepEqual(ev,[.213,.002,.022,0,-.001,.075]);
  assert.deepEqual(over,[8.16,3,1.08,12.96,9.9]);
  assert.deepEqual(lead,[7.13,22.11,17.7,19.86,20.94]);
  assert.deepEqual(range,[64.41,60.01,66.57,61.3,66.8,61.02]);
  assert.deepEqual(headsUp,[13.23,25.56,13.23,25.96,55.35,8.33]);
  assert.deepEqual(turn,[3.41,95.45,97.73,50]);
  assert.deepEqual(values('eights')[7],[25.22,38.64,35.02,33.88,31.53,32.34]);
  assert.deepEqual(rivers('eights'),[[[[0,3,41],[42,0,2],[42,2,0],[0,44,0]]]]);
});

test('holding the paired eights fixed leaves trips or better almost unchanged, yet the two open enders have different outs',()=>{
  const [lead,big,draw,matches,nine,six,other]=values('boats');
  assert.deepEqual(lead,[30.82,4.26,41.43,56.69]);
  assert.deepEqual(big,[56.56,61.81,8.625,4,66.185,66.81]);
  assert.deepEqual(draw,[14.72,7.36,5.24,1.47]);
  assert.deepEqual(matches,[30.1,30.1,39.49,16.16,43.99,35.4]);
  assert.deepEqual(nine,[0,85.23,90.91]);
  assert.deepEqual(six,[89.77,0,90.91]);
  assert.deepEqual(other,[30.68,2.07,30.82,4.26,29.67,1.33]);
  assert.deepEqual(rivers('boats'),[
    [[[0,0,44],[34,7,3],[40,0,4]]],
    [[[38,3,3],[0,0,44],[40,0,4]]]
  ]);
});

test('the stronger A22 checks more often, and removing big blind aces actually reverses the 99 ranking',()=>{
  const [whole,trips,aceTwo,versus,vary,collision,again]=values('deuces');
  assert.deepEqual(whole,[60.09,64.74,99.97,69.65]);
  assert.deepEqual(trips,[.41,0,20,20]);
  assert.deepEqual(aceTwo,[2,7.99,8,1,5.995,6]);
  assert.deepEqual(versus,[94.4,98.48,64.01,90.71,79.21,68.01]);
  assert.deepEqual(vary,[79.77,81.4,77.38,8.19]);
  assert.deepEqual(collision,[4.65,91.82,8.69,89.65,81.11,4.29]);
  assert.deepEqual(rivers('deuces'),[
    [[[3,0,41],[44,0,0],[43,1,0]],[[2,0,42],[2,0,42],[1,0,43]]]
  ]);
  assert.deepEqual(again,[99.97,69.65,99.95,73.79,60.52,46.65]);
  assert.deepEqual(values('deuces')[7],[69.65,32.12,34.69,37,68.01,67.94]);
});

test('AKo can arrive only against the earlier opens, and a queen kicker redraws differently on KJT',()=>{
  const [flat,calls,straights,frequency,hands,versus,queen,ace]=values('broadway');
  assert.deepEqual(flat,[5.52,3.12,0]);
  assert.deepEqual(calls,[1.26,3.6,6.88]);
  assert.deepEqual(straights,[9.55,4.64,1.95,4.71]);
  assert.deepEqual(frequency,[99.95,49.85,52.53,2.01]);
  assert.deepEqual(hands,[68.67,68.94,43.6,42.27]);
  assert.deepEqual(versus,[16.36,29.8,15.15,27.07,50,27.93]);
  assert.deepEqual(queen,[50,50,10.23,10.23]);
  assert.deepEqual(ace,[50,10.23,89.77,50]);
  assert.deepEqual(rivers('broadway'),[
    [[[0,44,0],[0,44,0]],[[3,3,38],[3,3,38]]],
    [[[0,44,0],[3,3,38]],[[38,3,3],[0,44,0]]]
  ]);
});

test('nine new ace-high flushes explain why the king-high flush can retain 93% overall but just one third versus flushes',()=>{
  const [first,made,holding,flush,compare,outcomes,seats]=values('heartblock');
  assert.deepEqual(first,[7.34,.05,35.97,62.41]);
  assert.deepEqual(made,[40.645,10.005,38.445,19.005]);
  assert.deepEqual(holding,[49.73,42.11,20.31,96.45]);
  assert.deepEqual(flush,[99.99,32.36,25.64,10.35,1.62,.77]);
  assert.deepEqual(compare,[100,99.9,100,95.56]);
  assert.deepEqual(outcomes,[97.73,95.45,97.73]);
  assert.deepEqual(rivers('heartblock'),[[[[43,0,1],[44,0,0]],[[42,0,2],[44,0,0]],[[43,0,1],[0,0,44]]]]);
  assert.deepEqual(seats,[10.72,.05,7.34,.05,1.27,.2]);
  assert.deepEqual(values('heartblock')[7],[32.36,34.02,65.56]);
});

test('on 652 eight-high outdraws a made straight nine times as often as aces, with just 37 runouts on 632',()=>{
  const [sizes,straight,baseline,nuts,first,second,swap,depth]=values('sevens');
  assert.deepEqual(sizes,[38.89,55.68,37.43,17.15]);
  assert.deepEqual(straight,[4.18,0,14.14,2.02]);
  assert.deepEqual(baseline,[45.09,82.87,23.26,84.71]);
  assert.deepEqual(nuts,[28.99,3.28,3.74,3.28]);
  assert.deepEqual(first,[100,90.91,77.27]);
  assert.deepEqual(second,[9.09,6.82,9.09]);
  assert.deepEqual(swap,[38.89,43.24,36.92,32.65]);
  assert.deepEqual(depth,[57.1,35.83,24.49]);
  assert.deepEqual(rivers('sevens'),[
    [[[44,0,0],[40,0,4],[34,0,10]],[[0,3,41],[3,4,37],[0,4,40]]],
    [[[4,0,40],[3,0,41],[4,0,40]],[[6,4,34],[0,3,41],[0,4,40]]]
  ]);
});
