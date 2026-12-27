import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {reportFor} from './study/links.js';
import {readerData} from './study/reader.js';
import {group,sample} from './study/content/flop/short-report-study.js';

function lesson(slug,topic='blinds_ip'){
  const entry=articleById.get('core-sb-flat-'+slug);
  assert.equal(entry?.unit?.topic,topic);
  return entry.lesson;
}
const values=l=>l.sections.map(section=>section.chart.rows.map(row=>row[1]));

test('T52 and T82 retain the same suits and two flop bets count per hundred deals, before and after a check',()=>{
  const l=lesson('eights');
  const {peer,item}=sample(l.matchup);
  assert.deepEqual([peer.board,item.board],['Th5d2c','Th8d2c']);
  const [first,strong,middle,draw,alone,against,,,deeper,lead]=values(l);
  assert.deepEqual(first,[2.73,43.46,60.28,28.73]);
  assert.deepEqual(strong,[0,2*.97,6,8]);
  assert.deepEqual(middle,[5.14,3.54,7.3,17.86]);
  assert.deepEqual(draw,[1.93,4.55,12.46,18.52]);
  assert.deepEqual(alone,[20.16,60.11]);
  assert.deepEqual(against,[76.26,61.52,15.2]);
  assert.deepEqual(deeper,[19.75,17.86,12.65,7.83,7.48]);
  assert.deepEqual(lead,[23.97,26.53,12.86,7.2,1.96]);
});

test('T82 gives 8s7s no backdoor flush. Its lead is below both the suited class and the board average',()=>{
  const l=lesson('eights');
  const {lesson:{holding,nodeIds}}=readerData(l);
  const roots=['srp25-co-sb-Th5d2c','srp25-co-sb-Th8d2c'];
  assert.equal(holding,'8s7s');
  for(const root of roots)assert.ok(nodeIds.includes(root));
  const [bets,gains]=values(l).slice(6,8);
  assert.deepEqual(bets,[2.25,.4,33.4,22.4,38.6,39.2]);
  assert.deepEqual(gains,[-.15274,-.00935,-.00961,-.00602,-.00469,-.00297]);
  assert.equal(l.sections[7].chart.unit,'bb');
});

test('CO holds the same spades after a check. Its larger c-bet is more common on T52 despite less equity',()=>{
  const l=lesson('same-eight','ip_blinds');
  const {lesson:{holding,nodeIds,examples}}=readerData(l);
  const [equity,third,all,rainbow,diff,one]=values(l);
  assert.equal(holding,'8s7s');
  assert.equal(nodeIds[0],'srp25-co-sb-Th5d2c-X');
  assert.equal(examples[0],'87s');
  assert.equal(nodes[nodeIds[0]].actor,'CO');
  assert.deepEqual(equity,[20.16,20.6,60.11,59.48]);
  assert.deepEqual(third,[.4,55,22.4,14.7]);
  assert.deepEqual(all,[30.2,69.8,68.5,31.5]);
  assert.deepEqual(l.sections[2].chart.colors,['call','raise','call','raise']);
  assert.deepEqual(rainbow,[9.7,55,45.1,.5,35.2,2.1,34.5,2]);
  assert.deepEqual(diff,[.01396,-.00824,-.00542,-.0063]);
  assert.deepEqual(one,[24.75,61.52,24.95,83.84]);
});

test('after the lead AK is below the price against pairs alone but wins against air. Conditional suits exclude the bettor blockers',()=>{
  const l=lesson('bet-eight');
  const {lesson:{holding,nodeIds,examples}}=readerData(l);
  const t82='srp25-co-sb-Th8d2c', t52='srp25-co-sb-Th5d2c';
  assert.deepEqual([holding,nodeIds[0],examples[0]],['8s7s',t82,'87s']);
  assert.deepEqual(l.replyStudy,{id:t82+'-vs-R2p05',combo:'8s7s'});
  for(const root of [t82,t52]){
    const answer=root+'-vs-R2p05';
    assert.equal(examples[nodeIds.indexOf(answer)],'AKo');
    assert.equal(nodes[answer].actor,'CO');
    assert.equal(nodes[answer].parent,root);
  }
  const [known,parts,costs,calls,actions,equity,veryRare]=values(l);
  assert.deepEqual(known,[23.74,44.43,38.48,38.72,84.8,55.64]);
  assert.deepEqual(parts,[71.31,17.67]);
  assert.deepEqual(costs,[2.526,.83508,1.938,2.24842,3.681,3.87774]);
  assert.deepEqual(calls,[98.2,100,97.3,94.4,74.9,100]);
  assert.deepEqual(actions,[16.5,71.65,11.85]);
  assert.deepEqual(equity,[84.69,57.33,42.67]);
  assert.deepEqual(veryRare,[2.73,.4,12.6,43.46,22.4,16.5]);
});

test('CO 8s7s changes which hands it folds out and rarely faces the same check-raise when T82 replaces T52',()=>{
  const l=lesson('same-eight','ip_blinds');
  const [qj,split,denied]=values(l).slice(6);
  for(const name of ['Th5d2c','Th8d2c']){
    const reply='srp25-co-sb-'+name+'-X-vs-R2p05';
    assert.equal(nodes[reply].actor,'SB');
    const {lesson:{examples,nodeIds}}=readerData(l);
    assert.equal(examples[nodeIds.indexOf(reply)],'QJo');
  }
  assert.deepEqual(l.replyStudy,{id:'srp25-co-sb-Th5d2c-X-vs-R2p05',combo:'8s7s'});
  assert.deepEqual(qj,[49.1,19.1,31.8,0,0,54.6,34.8,10.6]);
  assert.deepEqual(split,[34.47,27.65,37.88,0,30.21,51.54,15.06,3.2]);
  for(const section of l.sections.slice(6,8))assert.deepEqual(section.chart.colors,
    ['fold','call','raise','jam','fold','call','raise','jam']);
  assert.deepEqual(denied,[74.39,17.02,21.43,52.07]);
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
