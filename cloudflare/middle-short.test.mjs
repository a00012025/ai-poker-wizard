import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {readingPage} from './study/reader.js';
import {reportFor} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import {boardText} from './study/notation.js';
import {riverData} from './study/river-study.js';
import {riverStats} from './study/river-display.js';
import {handClass} from './study/hand-classes.js';
import nodes from './study/data.js';

const core='core-middle-short-kings';
function entry(id){
  const found=articleById.get(id);
  assert.ok(found,'Missing public lesson '+id);
  return found;
}
const values=(id,i)=>entry(id).lesson.sections[i].chart.rows.map(([,x])=>x);
const spots=[
  [core,10,'HJ','oop','king','Kh8d5c','Qh8d5c','KQo'],
  ['middle-short-kickers',10,'HJ','oop','king','Kh8d5c','Qh8d5c','87s'],
  ['middle-short-straights',10,'HJ','oop','run','8h7h6d','9d8h7h','65s'],
  ['middle-short-redraw',12,'LJ','ip','king','Kh9h8d','Kh8d4h','JTs'],
  ['middle-short-twos',12,'UTG+1','oop','run','6h5d4c','5d4c3h','22'],
  ['core-middle-short-aces',14,'HJ','ip','pairHigh','AhKdKc','KdKc6h','A9s'],
  ['middle-short-set',14,'UTG+1','ip','small','9d3h2h','7d3h2h','22'],
  ['middle-short-wheel',14,'HJ','ip','gap1','Ah4d2c','5h4d2c','86s'],
  ['middle-short-ladder',17,'LJ','oop','gap2','7h6d3c','Tc7h6d','76s'],
  ['middle-short-flush',17,'LJ','ip','mono','7h6h4h','Ah7h6h','53s'],
  ['middle-short-queen',25,'HJ','ip','broad','KhQh8d','AhQh8d','KQo'],
  ['middle-short-price',25,'LJ','ip','gap1','7h6h4d','9d7h6h','T9s']
];
for(const [id,d,opener,role,family,a,b,hand] of spots){
  test(id+' pairs a playable preflop example with the correct seat and both public boards',()=>{
    const address=entry(id),l=address.lesson;
    const {controls:{nodeIds,examples},report}=lessonStudy(l);
    const bb=nodes[l.nodeIds[0]];
    assert.equal(bb.actor,'BB');
    assert.equal(nodes[bb.parent].actor,opener);
    assert.equal(bb.depth,d);
    assert.ok(l.nodeIds.includes(bb.parent));
    const n=nodes[nodeIds[0]];
    assert.equal(examples[0],hand);
    const price=n.actor==='BB'?'C':bb.line[0].split('-').find(c=>c!=='F');
    assert.ok(n.hands[hand].freq[n.actions.findIndex(x=>x.code===price)]>0);
    assert.equal(report,'report/'+d+'/SRP/'+opener+'/BB/'+role+'/'+family+'/spread/matched');
    const pair=distribution(reportFor(l.nodeIds[0]),role,family,'matched');
    assert.deepEqual([pair.peer.board,pair.item.board],[a,b]);
    const md=articleText(address),html=readingPage(l,address).replace(/<[^>]*>/g,'');
    assert.ok(md.includes('/spot/'+nodeIds[0]+'/'+hand+'.md'));
    for(const board of [a,b]){
      assert.ok(html.includes(boardText(board))&&md.includes(boardText(board)),board);
    }
    for(const {paragraphs,chart} of l.sections){
      assert.ok(paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=6);
      for(const [label,value] of chart.rows)assert.ok(label&&Number.isFinite(value));
    }
  });
}

test('ten blinds: the HJ small open drops while entry rises and BB keeps KQo but not KQs',()=>{
  assert.equal(entry(core).unit.topic,'blinds_ip');
  assert.deepEqual(values(core,0),[19.05,22.06,27.05,2.59,2.6,.94]);
  assert.deepEqual(values(core,1),[17.51,17.41,25.49]);
  assert.deepEqual(values(core,2),[47.33,42.37,33.69,8.96,12.02,16.96]);
  assert.deepEqual(values(core,3),[.454,.433,.852,.89]);
  assert.deepEqual(values(core,4),[37.33,40.33,12.86,17]);
  assert.deepEqual(values(core,5),[36.61,0,42.55,96.63]);
});
test('removing blockers keeps one-pair top pair separate from K8s, KQo can flop either top pair',()=>{
  const id='middle-short-kickers';
  assert.deepEqual(values(id,0),[68.49,67.34,36.61,0]);
  assert.deepEqual(values(id,1),[14.88,13.52,4.16,10.17]);
  assert.deepEqual(values(id,2),[.495,1.2,.31,0]);
  assert.deepEqual(values(id,3),[57.47,52.75,74.65,21.62]);
  assert.deepEqual(values(id,4),[51.33,43.71,26.5,26.68]);
  assert.deepEqual(values(id,5),[67.13,96.63,42.55,96.63]);
});
test('65s can only chop at best against JTo on 987, even as the blind makes more straights',()=>{
  const id='middle-short-straights';
  assert.deepEqual(values(id,0),[35.46,2.31,27.99,50.22]);
  assert.deepEqual(values(id,1),[26.4,36,0,.9]);
  assert.deepEqual(values(id,2),[6.73,9.23,0,7.54]);
  assert.deepEqual(values(id,3),[64.04,.45,17.93,50]);
  assert.deepEqual(values(id,4),[82.15,88.93,71.36,75.78]);
  assert.deepEqual(values(id,5),[21.03,.01,14.43,2.3]);
});

function runouts(id){
  const l=entry(id).lesson;
  const paths=l.sections.flatMap(s=>s.riverStudy?[s.riverStudy]:[]);
  for(const spec of paths){
    const opener=l.nodeIds.map(k=>nodes[k]).find(n=>n.actor===spec.seats.find(s=>s!=='BB'));
    const blind=l.nodeIds.map(k=>nodes[k]).find(n=>n.actor==='BB'&&nodes[n.parent]===opener);
    const price=blind.line[0].split('-').find(c=>c!=='F');
    for(const [i,pos] of spec.seats.entries()){
      const n=pos==='BB'?blind:opener;
      const a=n.actions.findIndex(x=>x.code===(n===blind?'C':price));
      for(const combo of spec.hands[i])assert.ok(n.hands[handClass(combo)].freq[a]>0,combo);
    }
  }
  return paths.map(spec=>riverData(spec).games[0].map(game=>riverStats(game).slice(0,3)));
}
test('the unpaired 36 straight draws overlap three heart draws on K98, and two hearts make a straight flush redraw',()=>{
  const id='middle-short-redraw';
  assert.deepEqual(values(id,0),[63.32,62.64,67.95,96.86]);
  assert.deepEqual(values(id,1),[16.13,16.08,16.1,16.42]);
  assert.deepEqual(values(id,2),[36,40.96,3,73.96]);
  assert.deepEqual(values(id,3),[55.56,48.87,59.69,50.69]);
  assert.deepEqual(values(id,4),[56.26,38.69,52.12,33.54]);
  assert.deepEqual(runouts(id),[[[44,0,0],[39,0,5],[41,0,3],[44,0,0]]]);
  assert.deepEqual(values(id,5),[57.95,43.93,58.25,44.85]);
  assert.deepEqual(values(id,6),[66.24,94.15,44.71,84]);
});
test('turning a set on 543 puts AK ahead, whereas a six makes 22 the favourite against AK but drawing to a chop against A7',()=>{
  const id='middle-short-twos';
  assert.deepEqual(values(id,0),[16.71,5.84,24.32,8.4]);
  assert.deepEqual(values(id,1),[0,45.77,3.75,44.63]);
  assert.deepEqual(values(id,2),[52.77,61.8,53.9,62.03]);
  assert.deepEqual(runouts(id),[
    [[10,7,27],[10,3,31],[10,6,28],[34,8,2]],
    [[38,6,0],[0,3,41],[38,6,0],[38,6,0]]
  ]);
  assert.deepEqual(values(id,5),[39.48,57.93,35.41,53.24]);
});

test('on paired kings, betting less can coexist with higher range equity and less to deny to 87o',()=>{
  const id='core-middle-short-aces';
  assert.equal(entry(id).unit.topic,'ip_blinds');
  assert.deepEqual(values(id,0),[78.98,66.24,36.76,99.53]);
  assert.deepEqual(values(id,1),[17.21,.05,30.43,99.48]);
  assert.deepEqual(values(id,2),[34.49,42.03,10.98,14.54]);
  assert.deepEqual(values(id,3),[.66,26.01,16.21,26.21]);
  assert.deepEqual(runouts(id),[[[6,0,38],[38,0,6],[0,0,44],[35,6,3]]]);
  assert.deepEqual(values(id,4),[81.95,57.6,81.79,58.17]);
  assert.deepEqual(values(id,5),[39.62,99.17,36.76,99.53]);
});

test('the 14bb blind loses all 22 against HJ, not against UTG+1 or LJ even though LJ is nearly tied',()=>{
  const id='middle-short-set';
  assert.deepEqual(values(id,0),[100,100,100,100,100,0]);
  assert.deepEqual(values(id,1),[.644,.59,.641,.64,.61,.697]);
  assert.deepEqual(values(id,2),[51.88,53.24,53.15,32.77,32.7,33.39]);
  assert.deepEqual(values(id,3),[54.91,55.19,52.72]);
  assert.deepEqual(values(id,4),[18.18,50.35]);
  assert.deepEqual(values(id,5),[6,6,3,1.11]);
  assert.deepEqual(values(id,6),[90.29,92.17,98.35,68.6]);
});
test('only 0.12 combos separate blind straights on A42 and 542 but 86 can improve on two ranks on 542',()=>{
  const id='middle-short-wheel';
  assert.deepEqual(values(id,0),[99.99,52.33,66.22,56.62]);
  assert.deepEqual(values(id,1),[16,15.88,0,0]);
  assert.deepEqual(values(id,2),[45.07,73.02,72.44,70.4]);
  assert.deepEqual(values(id,3),[87.36,61.3,76.22,75.84]);
  assert.deepEqual(values(id,4),[52,16,16]);
  assert.deepEqual(values(id,5),[25.64,39.54,13.46,43.2]);
  assert.deepEqual(runouts(id),[[[41,3,0],[3,32,9],[4,40,0],[31,3,10]]]);
  assert.deepEqual(values(id,6),[50.42,26.51,49.57,25.82]);
});

test('overall blind leads rise from 762 to 764 even as its specific 76s loses showdown equity',()=>{
  const id='middle-short-ladder';
  assert.deepEqual(values(id,0),[32.8,56.12,72.79,35.48,55.1,75.49]);
  assert.deepEqual(values(id,1),[13,20,27,0,16,32]);
  assert.deepEqual(values(id,2),[1.51,4.17,6.86,2.24,2.25,2.25]);
  assert.deepEqual(values(id,3),[88.71,87.35,85.39,92.73,81.01,69.29]);
  assert.deepEqual(values(id,4),[13.81,25.94,31.31,4.53,7.63,12.51]);
  assert.deepEqual(values(id,5),[4.17,5,2.25,5.14]);
  assert.deepEqual(values(id,6),[1.87,12.88,2.32,14.41]);
  assert.deepEqual(values(id,7),[41.86,.03,55.1,.01,61.75,.01]);
});
test('changing only suits on 764 keeps 32 straights but leaves just two straight flushes and one is vulnerable',()=>{
  const id='middle-short-flush';
  assert.deepEqual(values(id,0),[75.49,.22,12.2,61.63]);
  assert.deepEqual(values(id,1),[32,30,0,2]);
  assert.deepEqual(values(id,2),[4.79,8.45,4.43,9.8]);
  assert.deepEqual(values(id,3),[27.07,27.07,28.33,51.72]);
  assert.deepEqual(values(id,4),[85.39,70.52,93.54,99.94,95.38,100]);
  assert.deepEqual(values(id,5),[0,4.44,4.44]);
  assert.deepEqual(runouts(id),[[[0,0,44],[44,0,0],[43,0,1],[43,0,1]]]);
  assert.deepEqual(values(id,6),[2.32,30.03,11.38,10.71]);
  assert.deepEqual(values(id,7),[61.77,99.06,57.27,99.25]);
});

test('KQo jams most at 12bb, disappears at 14bb and removes one extra KQs call at 25bb',()=>{
  const id='middle-short-queen';
  assert.deepEqual(values(id,0),[.94,7.46,12.66,21.63,26.01,28.27]);
  assert.deepEqual(values(id,1),[0,74.5,0,38.5,62.6,46.4]);
  assert.deepEqual(values(id,2),[100,.5,0,0,0,0]);
  assert.deepEqual(values(id,3),[1.51,1.509,2.113,2.054]);
  assert.deepEqual(values(id,4),[2,3,7,6]);
  assert.deepEqual(values(id,5),[66.32,66.02,38,41.28]);
  assert.deepEqual(values(id,6),[3,3,3.216,4.824]);
  assert.deepEqual(values(id,7),[83.58,56.57,84.35,58.55,61.4,91.59]);
});

test('a 25bb blind can 3bet both T9s and A9o yet only T9s reaches showdown against an HJ shove',()=>{
  const id='middle-short-price';
  assert.deepEqual(values(id,0),[100,100,18.4,47.5,0,0]);
  assert.deepEqual(values(id,1),[18.4,27,54.6,84.6,5.4,10]);
  assert.deepEqual(values(id,2),[46.86,49.78,21.8,19.49]);
  assert.deepEqual(values(id,3),[33.79,37.13,32.72]);
  assert.deepEqual(values(id,4),[40.4,25.79,19.78,28.06,45.37,64.04]);
  assert.deepEqual(values(id,5),[1.399,.467]);
  assert.deepEqual(values(id,6),[43.65,61.78,44.61,60.47]);
  assert.deepEqual(values(id,7),[30.54,63.72,43.82,60.28]);
  assert.deepEqual(values(id,8),[32,0,3,8]);
  assert.deepEqual(runouts(id),[[[41,3,0],[0,3,41],[32,3,9],[33,2,9]]]);
  const spec=entry(id).lesson.sections[8].riverStudy;
  assert.deepEqual(riverData(spec).games[1].map(r=>riverStats(r).slice(0,3)),
    [[0,44,0],[0,0,44],[0,8,36],[26,6,12]]);
});
