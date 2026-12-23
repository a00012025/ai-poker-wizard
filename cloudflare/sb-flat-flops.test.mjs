import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {reportFor} from './study/links.js';
import {readerData} from './study/reader.js';
import {group,sample} from './study/content/flop/short-report-study.js';

function lesson(slug){
  const entry=articleById.get('core-sb-flat-'+slug);
  assert.equal(entry?.unit?.topic,'blinds_ip');
  return entry.lesson;
}
const values=l=>l.sections.map(section=>section.chart.rows.map(row=>row[1]));

test('T52 and T82 retain the same suits and two flop bets count per hundred deals, before and after a check',()=>{
  const l=lesson('eights');
  const {peer,item}=sample(l.matchup);
  assert.deepEqual([peer.board,item.board],['Th5d2c','Th8d2c']);
  const [first,strong,middle,draw,alone,against,deeper,lead]=values(l);
  assert.deepEqual(first,[2.73,43.46,60.28,28.73]);
  assert.deepEqual(strong,[0,2*.97,6,8]);
  assert.deepEqual(middle,[5.14,3.54,7.3,17.86]);
  assert.deepEqual(draw,[1.93,4.55,12.46,18.52]);
  assert.deepEqual(alone,[20.16,60.11]);
  assert.deepEqual(against,[76.26,61.52,15.2]);
  assert.deepEqual(deeper,[19.75,17.86,12.65,7.83,7.48]);
  assert.deepEqual(lead,[23.97,26.53,12.86,7.2,1.96]);
});

test('Ad3h2h is classified as a wheel. A heart wheel steals 53 boat or quads runouts from AsAc',()=>{
  const l=lesson('wheel');
  const family=group(l.matchup);
  assert.equal(family.board,'Ad3h2h');
  assert.equal(family.exampleBet,18.89);
  const [rates,nuts,strong,parts,redraw,outs,conditioned,comparison]=values(l);
  assert.deepEqual(rates,[2.06,1.92,3.02,5.94,13.34,19.29]);
  assert.deepEqual(nuts,[0,1.44,1.08,1.96,0,2.58]);
  assert.deepEqual(strong,[12.97,12.58,17,12.94]);
  assert.deepEqual(parts,[4.05,7.65,3.9,6.93]);
  const pct=won=>+(won*100/990).toFixed(2);
  // Seven cards pair the board. Ten off-board ranks make 54 more pairs.
  // All 44 Ah runouts and nine more 6h runouts lose to a straight flush.
  const won=990-38*37/2+54,split=9;
  assert.deepEqual(redraw,[pct(won+split/2),pct(won-44-9+split/2),pct(won+split/2+44.5),36.01]);
  assert.deepEqual(outs,[94.08,90.68,74.5,69.64]);
  assert.deepEqual(conditioned,[74.5,73.17,69.64,64.67]);
  assert.deepEqual(comparison,[5.94,9.79,13.34,10.54,19.29,12]);
});

for(const [slug,opener,depth,hand,pot] of [
  ['eights','CO',25,'87s',6.2],
  ['wheel','HJ',80,'54s',6.6],
]){
  test(slug+' begins at the small blind before a flat and the big blind folds',()=>{
    const l=lesson(slug);
    const {lesson:{nodeIds,examples}}=readerData(l);
    const first='d'+depth+'-'+opener+'-SB-2';
    assert.equal(nodeIds[0],first);
    assert.equal(examples[0],hand);
    const m=reportFor(first);
    assert.equal(m.line,nodes[first].line[0]+'-C-F');
    assert.equal(m.potBb,pot);
    nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[examples[i]]?.reach>0,id));
  });
}
