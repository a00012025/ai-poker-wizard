import {deck} from './study/board.js';
import {showdownHands} from './study/runout.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {boardText,replay} from './study/notation.js';
import {suitDecision} from './study/suit-decisions.js';
import {jointDeal} from './study/deal-mass.js';
import {riverData} from './study/river-study.js';
import nodes from './study/data.js';

const flop='7d6c5c',ninety='Jh9d7c',paired='Jh8h8d';
const low=b=>'hj-'+b+'-vs-R1p35',third=b=>'hj-'+b+'-vs-R2p2';
const checked=b=>'hj-'+b+'-X-vs-R1p35';
const nines=third(flop),fours='hj-'+flop+'-X-vs-R2p2-vs-R5p85';
const draws=[
  ['nines','9s9h',[nines],['raise',null,null,'raise',null,null,['fold','raise','fold','raise']]],
  ['fours','4s4c',[fours,nines],['raise','jam',null,null,null]],
  ['wheel','5s4s',[low('Ad6s2h'),low('Ah6d4h')],['raise',null,null,null,null]],
  ['deuce','Ah2h',[low('Jd5h3h'),low(paired)],['raise',null,null,'fold',null]],
];
function lesson(slug){
  const entry=articleById.get('hj-priced-'+slug);
  assert.ok(entry,slug);
  return entry.lesson;
}
function groupChecks(group){
  for(const [slug,h,ids,tones] of group)test(slug+' replays the faced bet with real seats, reaches, examples and action colours',()=>{
    const l=lesson(slug),{nodeIds,examples,spectrum,holding}=lessonStudy(l).controls;
    const id=ids[0],n=nodes[id];
    assert.ok(l.intro.includes(boardText(n.board))&&l.intro.includes(boardText(h)));
    assert.deepEqual([nodeIds[0],spectrum[0],spectrum[4],spectrum[5],holding],[id,id,n.actor==='BTN'?'0':'1',h,h]);
    assert.equal(new Set(nodeIds).size,nodeIds.length);
    for(const [i,k] of nodeIds.entries()){
      assert.ok(nodes[k].hands[examples[i]]?.reach>0,k);
      assert.equal(replay(nodes[k]).next,nodes[k].actor,k);
    }
    for(const key of ids){
      const node=nodes[key];
      assert.ok(nodeIds.includes(key)&&nodeIds.includes(node.parent));
      assert.equal(node.line[0],'F-F-F-R2.1-F-C-F-F');
      assert.equal(node.pot,key===fours?14.75:key.endsWith('R2p2')?8.9:8.05);
      assert.ok(suitDecision(key,h)?.reach>0,key+h);
      for(const {riverStudy:s} of l.sections){
        if(!s||!s.board.startsWith(node.board)||s.seats[0]!==node.actor)continue;
        for(const [j,pos] of s.seats.entries())for(const combo of s.hands[j]){
          const seat=jointDeal(key).find(p=>p.pos===pos);
          assert.ok(seat.rows.some(r=>r.combo===combo&&r.reach>0),key+' '+pos+' '+combo);
        }
      }
    }
    assert.deepEqual(l.sections.map(s=>s.chart.colors),tones);
    assert.ok(l.sections.every(s=>s.chart.rows.every(([label,v])=>label&&Number.isFinite(v))));
  });
}
function examples(slug){
  const {sections}=lesson(slug);
  const counts=sections.filter(s=>s.riverStudy).map(s=>riverData(s.riverStudy).games.map(group=>
    group.map(rows=>[1,0,-1].map(v=>rows.filter(row=>row[1]===v).length))));
  return {counts,values:sections.map(s=>s.chart.rows.map(r=>r[1]))};
}

groupChecks(draws);

test('88 has more equity but raises less, and the board straight may chop or lose to T9',()=>{
  const {counts,values}=examples('nines');
  assert.deepEqual(values[0],[100,51.67,45.93,21.1]);
  assert.deepEqual(values[1],[60.57,64.89,25.15,38.69]);
  assert.deepEqual(counts,[[[[6,4,34],[33,4,7]],[[42,2,0],[42,0,2]]]]);
  assert.deepEqual(values[3],[8.1,37.4,72.7,81.2]);
  assert.deepEqual(values[4],[.0753,-.0063,-.0178,-.0161,-.0128]);
});

test('after the BTN raise, HJ owes only 3.65 and folds AsKd but calls AdKd',()=>{
  const id=nines+'-vs-R5p85',n=nodes[id],l=lesson('nines');
  assert.ok(l.nodeIds.includes(id));
  assert.deepEqual(l.replyStudy,{id,combo:'9s9h'});
  assert.equal(n.actor,'HJ');
  assert.equal(n.line[1],'R2.2-R5.85');
  assert.equal(n.pot,14.75);
  const ix=nodes[nines].actions.findIndex(a=>a.code==='R5.85');
  assert.deepEqual(['9s9h','8s8h'].map(h=>suitDecision(nines,h).freq[ix]),[1,.081]);
  assert.deepEqual(['AsKd','AdKd','AcKc'].map(h=>suitDecision(id,h).freq[1]),[0,1,1]);
  const rows=examples('nines').values;
  assert.deepEqual(rows[5],[-.51409,.4028,8.04795]);
  assert.deepEqual(rows[6],[27.06,19.21,29.99,16.55]);
});

test('44 is reweighted by the BTN bet before the check-raise, and only the club can beat 99 on 8c',()=>{
  const {counts,values}=examples('fours');
  assert.deepEqual(values[0],[48.5,51.6,18.5,15.1]);
  assert.deepEqual(values[1],[74.6,65.5,0,0,53.81]);
  assert.deepEqual(values[2],[47.43,45.39,14,15.25]);
  assert.deepEqual(counts,[[[[9,1,34],[39,5,0]],[[0,2,42],[38,6,0]]]]);
  assert.deepEqual(values[4],[.001,-.0001,-.2688]);
});

test('54 loses its immediate wheel draw on A64 even as its equity versus unpaired hands improves',()=>{
  const {counts,values}=examples('wheel');
  assert.deepEqual(values[0],[51.28,12.17,31.5,19.37]);
  assert.deepEqual(values[1],[29.54,41.77,22.14,20.69,39.28,68]);
  assert.deepEqual(values[2],[23.64,22.12,39.29,71.11]);
  assert.deepEqual(counts,[[[[44,0,0],[44,0,0]]],[[[13,0,31],[38,0,6]]]]);
  assert.deepEqual(values[4],[.0013,-.0037,-.0076,-.0037]);
});

test('A2 has the same heart draw but a different straight and full-house redraw on J88',()=>{
  const {counts,values}=examples('deuce');
  assert.deepEqual(values[0],[63.15,59.58,100,100,53.5,53.1]);
  assert.deepEqual(values[1],[61.8,54.59,54.14,42.63,80.91,78.54]);
  assert.deepEqual(counts,[[[[44,0,0]],[[44,0,0]]],[[[40,0,4]],[[3,0,41]]]]);
  assert.deepEqual(values[3],[0,39.4,.1,.1]);
  assert.deepEqual(values[4],[.06,.0381,-.0008,.0027]);
});

const pairs=[
  ['queens','QsQh',[third(ninety)],['raise',null,null,'raise',null]],
  ['kings','KsKh',[third(paired+'-X'),low(paired)],['raise',null,null,'call',null]],
  ['quads','Ks6s',[checked('KhKdKc'),third('KhKdKc')],['raise',null,null,null,'raise',null]],
  ['black-ace','AsAh',[checked('Ks7s2s'),checked('Ks7d2h')],['raise',null,null,null,null]],
  ['bottom','Ad2d',[checked('Ks7s2s'),checked('Ks7d2h')],['raise',null,null,null,null,null]],
];
groupChecks(pairs);

test('QQ on J97 retains three winning tens against JT, AA only chops, and three sizes are EV-near',()=>{
  const {counts,values}=examples('queens');
  assert.deepEqual(values[0],[95.53,94.47,52.35,81.33,8.83,43.57]);
  assert.deepEqual(values[1],[65.37,68.73,70.69,75.94,84.14,96.58]);
  assert.deepEqual(counts,[[[[3,0,41],[38,0,6]],[[0,3,41],[40,4,0]]]]);
  assert.deepEqual(values[3],[20.4,39.3,38.1,32.7,57.7,4.6]);
  assert.deepEqual(values[4],[-.0041,-.002,-.0053,-.0069,-.0083,-.0091]);
});

test('J88 check-raises rely on the actual BTN bet, not the HJ bet when seats are reversed',()=>{
  const {counts,values}=examples('kings');
  assert.deepEqual(values[0],[97.32,69.07,25.9,10.08,68.64,37.58]);
  assert.deepEqual(values[1],[4.53,2.38,.71,1.6]);
  assert.deepEqual(counts,[[[[2,0,42],[2,0,42]],[[44,0,0],[43,0,1]]]]);
  assert.deepEqual(values[3],[.1,100,100,99.8]);
  assert.deepEqual(values[4],[.0196,-.0063,.1028,-.3006,-.427,-.2906]);
});

test('KKK faces rare higher quads and straight flushes, and KQ removes QQ and AQ from both bets',()=>{
  const {counts,values}=examples('quads');
  assert.deepEqual(values[0],[99.8,26,99.8,7.7,58.2,1]);
  assert.deepEqual(values[1],[7.2,4.91,7.1,4.85]);
  assert.deepEqual(values[2],[99.9,99.8,100]);
  assert.deepEqual(counts,[[[[43,0,1],[44,0,0]]],[[[42,0,2],[44,0,0]]]]);
  assert.deepEqual(values[4],[81.89,12.73,78.05,1.13,11.94,0]);
  assert.deepEqual(values[5],[.0746,-.0389,-.0091,-.0492]);
});

test('single spade and made flush are disjoint when the HJ holds an ace of spades',()=>{
  const {counts,values}=examples('black-ace');
  assert.deepEqual(values[0],[72.6,99.9,68.33,9.2,99.6,13.3,99.6,8.8]);
  assert.deepEqual(values[1],[4.16,7.96,6.51,7.96]);
  assert.deepEqual(values[2],[31.62,2.35,16.09,2.75,93.28,58.35,81.64,54.34]);
  assert.deepEqual(counts,[[[[11,0,33]],[[4,0,40]]]]);
  assert.deepEqual(values[4],[.1301,-.0098,-.0116,-.0091]);
});

test('a bottom pair has fewer ways to win at showdown but raises more than the nut draw',()=>{
  const {counts,values}=examples('bottom');
  assert.deepEqual(values[0],[94.46,.4,30.28,72.1]);
  assert.deepEqual(values[1],[60.34,73.91,60.24,48.95,51.4,38.58]);
  assert.deepEqual(values[2],[83.54,47.88,47.88,51.62,21.57,21.57]);
  assert.deepEqual(counts,[[[[39,0,5],[14,0,30]],[[30,0,14],[5,0,39]],[[30,0,14],[5,0,39]]]]);
  assert.deepEqual(values[5],[-.2567,-.0202,.0095,-.4595,-.1762,.003]);
});

test('33 through 66 are part of the BTN small bet and distinguish A7 and A2 despite their same equity against QcJs',()=>{
  const {values}=examples('bottom');
  assert.deepEqual(values[4],[91.21,94.36,91.21,75.53,25.15,18.85]);
  assert.deepEqual(values[3],[39,30,30,14,5,5]);
  const {nodeIds}=lesson('bottom');
  assert.ok(nodeIds.includes('c30-HJ'));
  assert.ok(nodeIds.includes('d30-HJ-BTN-2'));
});

test('the only higher quads require two aces and the only straight flushes use Td with Ad or 9d',()=>{
  const {values}=examples('quads');
  const flop='KhKdKc',hero='Ks6s';
  assert.deepEqual(values[3],[2,1,1]);
  for(const [i,villain,losses] of [[0,'AhAd',['AcAs']],[1,'QdJd',['9dTd','AdTd']],[2,'QhQd',[]]]){
    const cards=deck.filter(c=>!(flop+hero+villain).includes(c));
    const losing=[];
    for(const [j,t] of cards.entries())for(const r of cards.slice(0,j)){
      const {a,b}=showdownHands(flop+t+r,{a:hero,b:villain});
      assert.notEqual(a.value,b.value);
      if(a.value<b.value)losing.push([t,r].sort().join(''));
    }
    assert.deepEqual(losing.sort(),losses);
    assert.equal(values[2][i],+(100*(1-losing.length/990)).toFixed(2));
  }
});
