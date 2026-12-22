import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {readerData,readingPage} from './study/reader.js';
import {studyText} from './study/documents.js';
import {reportFor} from './study/links.js';
import {riverData} from './study/river-study.js';
import {range} from './study/content/flop/short-report-study.js';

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
  const html=readingPage(l),md=studyText('/study/lesson/'+l.id);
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
