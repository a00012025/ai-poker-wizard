import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {readerData,readingPage} from './study/reader.js';
import {studyText} from './study/documents.js';
import {reportFor} from './study/links.js';
import {riverData} from './study/river-study.js';
import {boardText} from './study/notation.js';
import {range,sample} from './study/content/flop/short-report-study.js';

const key=slug=>'reraise-depth-blind-'+slug;
function study(slug,depth,pot,role,family,hand){
  const article=articleById.get(key(slug));
  assert.equal(article?.kind,'advanced',slug);
  const l=article.lesson;
  const report=reportFor(l.nodeIds[0]);
  assert.deepEqual([report.depth,report.pot,report.opener,report.defender],[depth,pot,'SB','BB']);
  assert.deepEqual([l.matchup.role,l.matchup.family],[role,family]);
  assert.equal(nodes[l.nodeIds[0]].actor,pot==='3bet'?'SB':'BB');
  const {nodeIds,examples}=readerData(l).lesson;
  assert.deepEqual([nodes[nodeIds[0]].actor,examples[0]],[report[role].actor,hand]);
  for(let i=0;i<nodeIds.length;i++)assert.ok(nodes[nodeIds[i]].hands[examples[i]],nodeIds[i]);
  const html=readingPage(l),md=studyText('/study/lesson/'+exampleId(l.id));
  assert.ok(md.includes('/report/'+depth+'/'+pot+'/SB/BB/'+role+'/'+family));
  assert.doesNotMatch(html+md,/NaN|undefined|\[object Object\]/);
  assert.doesNotMatch(html.replace(/<[^>]+>/g,'')+md.replace(/\]\(https?:[^)]+\)/g,''),/F-F-F/);
  for(const {chart,paragraphs} of l.sections){
    assert.ok(paragraphs[chart.after]&&chart.insight&&md.includes(chart.insight));
    for(const [label,v] of chart.rows)assert.ok(label&&Number.isFinite(v));
  }
  return l;
}
const plot=(lesson,i)=>lesson.sections.at(i).chart.rows.map(([,v])=>v);

// Every pair in these turn experiments is a possible flop arrival. The
// fourth card is fixed for the exercise, independent of betting strategy.
function river(l){
  const spec=l.sections.find(s=>s.riverStudy).riverStudy;
  const {hands,seats,games,board}=riverData(spec);
  for(const [i,seat] of seats.entries()){
    const rows=range(l.matchup,seat,board.slice(0,6));
    for(const h of hands[i]){
      assert.ok(rows.some(r=>r.weight>0&&[h,h.slice(2)+h.slice(0,2)].includes(r.combo)),seat+' '+h);
    }
  }
  return (a,b,counts)=>{
    const run=games[hands[0].indexOf(a)][hands[1].indexOf(b)];
    assert.deepEqual([1,0,-1].map(x=>run.filter(r=>r[1]===x).length),counts);
    return c=>run.find(r=>r[0]===c)[1];
  };
}

test('the two J52 ranges have nearly equal J counts but converge in strength only after overpairs and sets',()=>{
  const l=study('jack',80,'3bet','oop','jack','AJo');
  assert.deepEqual(plot(l,0),[6.55,16.43,32.74,66.44]);
  assert.deepEqual(plot(l,1),[21.62,8.28,23.14,23.35]);
  assert.deepEqual(plot(l,2),[76.85,74.78,74.18,72.5,70.22,68.81]);
  assert.deepEqual(plot(l,3),[48.99,54.85,21.82,26.16]);
  assert.deepEqual(plot(l,4),[74.78,75.22,78.12]);
  assert.deepEqual(plot(l,5),[75.74,78.3]);
  const game=river(l);
  const club=game('AcJd','Kh2h',[0,0,44]),heart=game('AhJd','Kh2h',[7,0,37]);
  game('AcJd','KdKc',[5,0,39]);
  const kings=game('AhJd','KdKc',[14,0,30]);
  assert.deepEqual([club('9h'),heart('9h'),heart('Ac'),kings('Kh')],[-1,1,-1,1]);
});

test('the same five suited hands hurt AA but help KK relative to the actual 4bet flat',()=>{
  const l=study('middle',80,'4bet','oop','small','KK');
  assert.deepEqual(plot(l,0),[98.06,65.04,99.1,98.92]);
  assert.deepEqual(plot(l,1),[41.64,27.43,29.22,33.61]);
  assert.deepEqual(plot(l,2),[86.46,68.11,88,82.84]);
  assert.deepEqual(plot(l,3),[47.37,67.58,47.37,67.58]);
  assert.deepEqual(plot(l,4),[74.18,74.18,91.79,66.2]);
  const game=river(l);
  const draw=game('KhKd','8h7h',[9,0,35]);
  game('KsKd','8h7h',[4,0,40]);
  const spades=game('KhKd','8s7s',[38,0,6]);
  game('KsKd','8s7s',[36,0,8]);
  assert.deepEqual([draw('5h'),draw('Th'),draw('Ah'),draw('4s'),spades('5h')],[-1,-1,1,1,1]);
});

test('on A97 AK beats more single aces than A9, until the rest of the 4bet calls return',()=>{
  const l=study('ace-nine',80,'4bet','oop','aceDry','A9o');
  assert.deepEqual(plot(l,0),[98.79,77.14,.31,21.78]);
  assert.deepEqual(plot(l,1),[-1.488,-4.927,24.218,30.662]);
  assert.deepEqual(plot(l,2),[80.96,82.73,69.9,65.76]);
  assert.deepEqual(plot(l,3),[82.95,84.72,89.9,83.64]);
  assert.deepEqual(plot(l,4),[84.27,79.9]);
  const game=river(l);
  const low=game('Ac9h','AdQd',[38,0,6]),high=game('AcKs','AdQd',[41,0,3]);
  const house=game('Ac9h','Ts8s',[4,0,40]),drawn=game('AcKs','Ts8s',[0,0,44]);
  assert.deepEqual([low('Jh'),high('Jh'),house('9s'),drawn('9s')],[-1,1,1,-1]);
});

test('the rare 20bb non-all-in 3bet still reaches A97; pairing the board, a diamond or an ace has three different effects',()=>{
  const l=study('ace-flat',20,'3bet','ip','aceDry','AKs');
  assert.deepEqual(plot(l,0),[.52,13.1,13.38,0]);
  assert.deepEqual(plot(l,1),[550,12242]);
  assert.deepEqual(plot(l,2),[99.71,97.59,5.66,16.32]);
  assert.deepEqual(plot(l,3),[85.15,71.31,3.64,.2]);
  assert.deepEqual(plot(l,4),[85.83,81.93,82.9,79.28,70.39,61.94]);
  const game=river(l);
  const top=game('AdKd','AsTs',[42,0,2]),two=game('9h7d','AsTs',[36,0,8]);
  const set=game('AdKd','AsAc',[8,0,36]);
  game('9h7d','AsAc',[0,0,44]);
  assert.deepEqual([top('Td'),two('Td'),top('3s'),two('3s'),set('7d'),set('Td')],[1,-1,1,-1,-1,1]);
});

test('on the same 876 more straights can mean fewer nuts, and the lower straight flush can lose',()=>{
  const l=study('lower',80,'3bet','oop','run','54s');
  assert.deepEqual(plot(l,0),[34.4,38.37,16.3,26.27]);
  assert.deepEqual(plot(l,1),[5.6,6.59,4.1,2.13]);
  assert.deepEqual(plot(l,2),[6.712,1.104,0,1.72]);
  assert.deepEqual(plot(l,3),[4.95,.45,.45,.45]);
  assert.deepEqual(plot(l,4),[90.98,90.45,91.64]);
  assert.deepEqual(plot(l,5),[36.34,44.88,37.27,36.02]);
  const game=river(l);
  const eight=game('5h4h','Ts9s',[9,0,35]),ten=game('5h4h','Th9h',[0,0,44]);
  const full=game('5h4h','7s6s',[1,0,43]);
  game('5s4s','Ts9s',[0,0,44]);
  assert.deepEqual([eight('7h'),ten('7h'),full('7h'),full('Ah')],[1,-1,1,-1]);
});

test('A82 monotone leaves a single 94s flush at 30bb, but 54 can steal a flush out from AK',()=>{
  const l=study('wheel',30,'3bet','oop','mono','54s');
  assert.deepEqual(plot(l,0),[37.05,17.37,26.29,13.08]);
  assert.deepEqual(plot(l,1),[4.97,10.57,.07,1.57]);
  assert.deepEqual(plot(l,2),[0,1.13,4.56,10.53]);
  assert.deepEqual(plot(l,3),[97.17,97.17,72.73,68.38]);
  assert.deepEqual(plot(l,4),[88.86,87.93,89.26,87.69]);
  assert.deepEqual(plot(l,5),[88.86,88.36,89.04]);
  const game=river(l);
  const low=game('5h4h','AcKh',[34,0,10]),middle=game('6h4h','AcKh',[33,0,11]);
  game('6h4h','AcKs',[40,0,4]);
  assert.deepEqual([low('3h'),middle('3h'),low('8s'),middle('As')],[1,-1,-1,-1]);
});

test('K2 reaches the 4bet flop but pairing the deuce is bad and making two pair can still lose to AQ',()=>{
  const l=study('deuce',80,'4bet','ip','run','K2s');
  assert.deepEqual(plot(l,0),[1.422,-.723,.723,.493]);
  assert.deepEqual(plot(l,1),[54.66,59.97,42.46,44.58]);
  assert.deepEqual(plot(l,2),[34.43,21.48,37.47,39.25]);
  assert.deepEqual(plot(l,3),[42.29,78.83,36.01,24.88]);
  assert.deepEqual(plot(l,4),[15.91,93.18,4.55,11.36]);
  assert.deepEqual(plot(l,5),[67.66,21.66,19.57,67.56,92.94,34.56]);
  const game=river(l);
  const good=game('Kh2h','AcQd',[41,0,3]),bad=game('Kh2h','AcKd',[7,0,37]);
  const chop=game('AdTh','AcQd',[3,4,37]);
  game('AdTh','AcKd',[0,4,40]);
  assert.deepEqual([good('2d'),good('As'),bad('6s'),chop('2d')],[-1,1,1,0]);
});

// The anchor and the comparison must be the verified pair from the
// intended side of this particular report, not two neighbouring averages.
function paired(slug,depth,pot,role,family,hand,price,a,b){
  const l=study(slug,depth,pot,role,family,hand);
  const d=sample(l.matchup);
  assert.equal(l.matchup.spread,'matched');
  assert.deepEqual([d.arrivals.price,d.peer.board,d.item.board],[price,a,b]);
  assert.ok(d.arrivals.rows.find(r=>r[0]===hand)?.[role==='oop'?1:2]>0);
  const md=studyText('/study/lesson/'+exampleId(l.id));
  for(const x of [a,b])assert.ok(md.includes(boardText(x)));
  return l;
}

test('J9 reaches two blind 3bet flops in similar amounts, but only suited hearts beat AA by equity on QT4',()=>{
  const l=paired('suited',40,'3bet','oop','broad','J9s','9','JhTh5d','AhTh5d');
  assert.deepEqual(plot(l,0),[66.968,79.044,91.752,81.888,22.026,19.602]);
  assert.deepEqual(plot(l,1),[1.56,3.84,5.16,2.952]);
  assert.deepEqual(plot(l,2),[13.96,9.95,16.13,29.75]);
  assert.deepEqual(plot(l,3),[44.75,.44,27.82,66.94]);
  assert.deepEqual(plot(l,-3),[33.03,55.35]);
  assert.deepEqual(plot(l,-2),[15,10]);
  assert.deepEqual(plot(l,-1),[61.34,61.6,61.68,61.86]);
  const game=river(l);
  const nuts=game('Jh9h','AhKh',[10,0,34]),low=game('Js9d','AhKh',[8,0,36]);
  game('Jh9h','AsAc',[15,0,29]);
  assert.deepEqual([nuts('8h'),low('8h'),nuts('Jc'),nuts('9s')],[1,-1,-1,1]);
});

test('on A98J AT does better than A9 against TT and JJ separately but blocks half the weaker TT',()=>{
  const l=paired('tens',35,'3bet','oop','aceDry','A9o','9','Ah9d2c','Ah9d8c');
  assert.deepEqual(plot(l,0),[4.54,45.83,74.03,3.13]);
  assert.deepEqual(plot(l,1),[-.183,-.291,.582,.537]);
  assert.deepEqual(plot(l,2),[5.4,10.21,4.51,3.66]);
  assert.deepEqual(plot(l,3),[24.18,3.88,28.45,4.28]);
  assert.deepEqual(plot(l,4),[77.27,88.64,4.55,18.18]);
  assert.deepEqual(plot(l,5),[5.25,2.625,3,3]);
  assert.deepEqual(plot(l,6),[50.83,51.06,86.36,25,80.32,70.03]);
  const game=river(l);
  const pair=game('AcTs','TcTh',[35,8,1]),two=game('Ac9s','TcTh',[34,0,10]);
  game('Ac9s','JdJh',[2,0,42]);
  game('AcTs','JdJh',[8,0,36]);
  game('Ac9s','AsKd',[38,0,6]);
  game('AcTs','AsKd',[11,0,33]);
  assert.deepEqual([pair('7d'),two('7d'),pair('Td'),two('Ts')],[0,-1,-1,-1]);
});

test('T99 and TT9 share a high lead despite opposite quads; a 999 board can leave precisely one losing river',()=>{
  const l=paired('boats',40,'3bet','oop','pairLow','T9s','9','Th9h9d','9h9d3h');
  assert.deepEqual(plot(l,0),[71.69,.34,70.62,.2]);
  assert.deepEqual(plot(l,1),[10.45,11.54,11.88,12.85]);
  assert.deepEqual(plot(l,2),[4.078,2.865,4.876,.63]);
  assert.deepEqual(plot(l,3),[.84,.21,.574,.955]);
  assert.deepEqual(plot(l,4),[4.44,96.92,97.71]);
  assert.deepEqual(plot(l,5),[1,0]);
  assert.deepEqual(plot(l,6),[2.895,.965]);
  const game=river(l);
  const kicker=game('Ts9s','AhAd',[43,0,1]);
  game('As9s','AhAd',[44,0,0]);
  game('Ts9s','KdKs',[44,0,0]);
  assert.deepEqual([kicker('As'),kicker('Tc')],[-1,1]);
});

test('on JT9 the BB bet rate after a check rises but the first bet per deal falls; the king river may kill Q8 or save it',()=>{
  const l=paired('first',40,'3bet','ip','run','Q8o','9','Th9d8c','JcTh9d');
  assert.deepEqual(plot(l,0),[29.12,49.3,10.06,8.05]);
  assert.deepEqual(plot(l,1),[4.74,49.19,24.38,.11]);
  assert.deepEqual(plot(l,2),[10.024,4.32,14.48,2.4]);
  assert.deepEqual(plot(l,3),[85.19,54.05,47.79,83.6]);
  assert.deepEqual(plot(l,4),[3.41,87.5,50]);
  assert.deepEqual(plot(l,5),[3.31,79.1,58.78]);
  assert.deepEqual(plot(l,6),[10.17,51.59,99.93,40.34]);
  const game=river(l);
  const strong=game('Qs8d','KsQc',[0,3,41]),aces=game('Qs8d','AhAd',[37,3,4]);
  game('Qs8d','8c7c',[0,44,0]);
  game('Js7d','AhAd',[5,4,35]);
  assert.deepEqual([strong('Kc'),aces('Kc'),aces('8h')],[0,-1,0]);
});
