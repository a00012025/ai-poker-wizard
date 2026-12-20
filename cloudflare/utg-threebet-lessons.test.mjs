import test from 'node:test';
import assert from 'node:assert/strict';
import {utgThreebetLessons as lessons} from './study/content/flop/utg-threebet-lessons.js';
import nodes from './study/data.js';
import {reportFor,pathFor,reportPreset,reportHash} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import {classify} from './study/board.js';
import {approximate} from './study/evidence.js';
import {boardText} from './study/notation.js';

const lesson=slug=>lessons.find(l=>l.id==='utg-threebet-'+slug);
const numbers=slug=>lesson(slug).sections.map(s=>s.chart.rows.map(([,v])=>v));

const examples=[
  ['nines','UTG+1',5,12.5,'oop','pairLow','A9s','Ah9h9d','Jh9h9d'],
  ['tens','LJ',5,12.5,'ip','gap2','88','Td9h6h','Td8h6h'],
  ['hearts','HJ',5,12.5,'oop','mono','KQs','Ah7h6h','AhKh6h'],
  ['straight','CO',5,12.5,'oop','gap1','JTs','Jh9d8c','9d8c6h'],
  ['nut-share','BTN',5,12.5,'oop','run','KQo','Th9d8c','JcTh9d'],
  ['top-pair','SB',5.5,13,'oop','jack','AJo','Jh4d3c','Th4d3c'],
  ['ten-pair','BB',6,13.5,'oop','pairHigh','ATo','AhThTd','ThTd5h'],
];
for(const [slug,defender,size,pot,role,family,hand,a,b] of examples){
  test(defender+' 3bet and UTG call lead to the correct conditional report, exact board and alternative',()=>{
    const {nodeIds,matchup,focus,sections,intro}=lesson(slug);
    const caller='d20-UTG-'+defender+'-3',n=nodes[caller],m=reportFor(caller);
    assert.equal(nodeIds[0],caller);
    assert.ok(nodeIds.includes(n.parent));
    assert.equal(pathFor(m),caller);
    assert.equal(focus,hand);
    assert.ok(n.hands[hand].reach>0);
    for(const key of nodeIds)assert.equal(nodes[key].depth,20,key);
    assert.equal(m.line,n.line[0]+'-C');
    assert.equal(m.line.split('-').filter(x=>x.startsWith('R')).join('/'),'R2/R'+size);
    assert.equal(m.potBb,pot);
    assert.equal(m.oop.actor,['SB','BB'].includes(defender)?defender:'UTG');
    assert.deepEqual(matchup,{depth:20,pot:'3bet',opener:'UTG',defender,role,family,spread:'matched'});
    assert.deepEqual(reportPreset(reportHash(m,role,family,'bet','matched').slice(1)),{...matchup,metric:'bet'});
    const dist=distribution(m,role,family,'matched');
    assert.equal(dist.peer.board,a);
    assert.equal(dist.item.board,b);
    const body=[intro,...sections.flatMap(s=>s.paragraphs)];
    for(const board of [a,b]){
      assert.equal(classify(board.match(/../g)),family);
      assert.ok(body.some(text=>text.includes(boardText(board))),board);
    }
    for(const {chart} of sections){
      assert.ok(chart.insight&&Object.getOwnPropertyDescriptor(chart,'rows')?.get);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5&&chart.rows.every(([k,v])=>k&&Number.isFinite(v)));
    }
  });
}

test('two remaining nines can be trips, a full house or one discounted quads combo',()=>{
  assert.deepEqual(numbers('nines'),[
    [5.43,0,0,0,3.56],[1.78,.92,1.95,1.72,.15],
    [42.17,42.57,58.12,1.31],[1956,204,120,24]
  ]);
  assert.deepEqual(nodes['d20-UTG-UTG+1-3'].hands['99'].freq,[0,0,1]);
  assert.equal(nodes['d20-UTG-UTG+1-2'].hands['99'].freq[1],.15);
  const other=distribution(reportFor('d20-UTG-HJ-3'),'oop','pairLow','matched');
  assert.deepEqual([other.peer.board,other.item.board,other.peer.bet,other.item.bet],['Ah9h9d','Jh9h9d',54.72,.1]);
  for(const [h,cost] of [['KK',.655],['99',.048]]){
    const [,call,jam]=nodes['d20-UTG-UTG+1-3'].hands[h].ev;
    assert.equal(+(jam-call).toFixed(3),cost);
  }
});

test('the LJ size shift is a share of every decision after a check, with 88 and 99 taking different routes',()=>{
  assert.deepEqual(numbers('tens'),[
    [55.75,55.57,66.67,95.78],[36.28,91.82,30.39,3.96],
    [6,0,3.84,0],[2,3,1.92,.51]
  ]);
  assert.equal(nodes['d20-UTG-LJ-3'].hands.T9s.freq[1],1);
  assert.equal(nodes['d20-UTG-LJ-2'].hands.T9s.freq[1],0);
  for(const h of ['87s','97s']){
    assert.equal(nodes['c20-UTG'].hands[h].freq[1],0);
    assert.equal(nodes['d20-UTG-LJ-2'].hands[h].freq[1],0);
  }
});

test('blocking every suited king removes made flushes without transferring set combinations',()=>{
  assert.deepEqual(numbers('hearts'),[
    [15.83,61.69,1.12],[1,1,1,.36],[3,3,3,0],[61.69,1.12,70.51,1.64]
  ]);
  const hj=nodes['d20-UTG-HJ-2'].hands;
  assert.deepEqual(Object.keys(hj).filter(h=>h.endsWith('s')&&!h.startsWith('A')&&hj[h].freq[1]>0),['KTs']);
  assert.equal(nodes['d20-UTG-HJ-3'].hands.AKs.freq[1],0);
  const d=distribution(reportFor('d20-UTG-HJ-3'),'oop','mono','matched');
  assert.equal(d.count,1144);
  assert.deepEqual(d.bins.slice(6),[4,0,0,0]);
  const alt=distribution(reportFor('d20-UTG-LJ-3'),'oop','mono','matched');
  assert.deepEqual([alt.peer.board,alt.item.board],['Ah7h6h','AhKh7h']);
});

test('the rare CO reraise leaves a made straight only on the J-high board, using the exact QTs call mass instead of the rounded grid',()=>{
  assert.deepEqual(numbers('straight'),[
    [3.51,.17,.06],[2.76,1.68,1.965,.045,3],[8.865,2.1,3],[44.43,43.74,38.06,.03]
  ]);
  const call=nodes['d20-UTG-CO-3'];
  assert.deepEqual(call.hands.QTs,{reach:4,freq:[.31,.69,0],ev:[0,.025,-1.074]});
  assert.deepEqual(approximate(call,'QTs'),[.3,.7,0]);
  for(const h of ['T7s','75s','T7o','75o'])assert.equal(nodes['c20-UTG'].hands[h].freq[1],0);
  for(const h of ['QTs','QTo','T7s','T7o','75s','75o'])assert.equal(nodes[call.parent].hands[h].freq[2],0);
});

test('the smallest KQo mass still has a similar share of the button’s tiny 3bet range',()=>{
  assert.deepEqual(numbers('nut-share'),[
    [4.38,.18,.06],[8.94,7.89,8.45],[4,0,4,3.3,.06],[47.38,40.22,51.82,0]
  ]);
  const button=nodes['d20-UTG-BTN-2'];
  assert.equal(Object.keys(button.hands).length,169);
  for(const h of ['QJs','QJo','J7s','J7o','76s','76o'])assert.equal(button.hands[h].freq[2],0);
  assert.deepEqual(nodes['d20-UTG-BTN-3'].hands.KQo.ev,[0,-.027,-.449]);
});

test('the same 9.5bb faces three prices, then identical ace blockers leave different top pairs',()=>{
  assert.deepEqual(numbers('top-pair'),[
    [24,26.92,29.63],[57.31,98.04,54.1,57.76],
    [8.505,1.08,.495,1.305],[4.725,.2,.6,1],[1.35,2.445,0,0]
  ]);
  for(const p of ['BTN','SB','BB'])assert.equal(nodes['d20-UTG-'+p+'-3'].pot,9.5);
  const hands=nodes['d20-UTG-SB-3'].hands;
  for(const [index,h] of ['J','T'].entries()){
    const ax=['h','d'].flatMap(a=>['s','d','c'].map(k=>'A'+a+h+k));
    const mass=ax.reduce((s,x)=>s+hands['A'+h+(x[1]===x[3]?'s':'o')].freq[1],0);
    const [offsuit,suited]=numbers('top-pair')[3].slice(index*2);
    assert.equal(+(offsuit+suited).toFixed(3),+mass.toFixed(3));
  }
});

test('the two suited AK blockers remove a different split of AT full houses on the same board',()=>{
  assert.deepEqual(numbers('ten-pair'),[
    [6,0,5.52,1.44],[3,3,2,1.84,.48],[3.84,2.38,2.92],[47.21,54.54,30.01,99.89]
  ]);
  const call=nodes['d20-UTG-BB-3'],raise=nodes[call.parent];
  assert.equal(raise.hands.AKs.freq[2],.24);
  assert.equal(raise.hands.ATs.freq[2],0);
  assert.equal(nodes['c20-UTG'].hands['55'].freq[1],0);
  const combos=['s','c','d'].flatMap(a=>['s','c'].map(t=>'A'+a+'T'+t));
  for(const [i,blocked] of ['','As','Ad'].entries()){
    const live=combos.filter(c=>!blocked||!c.startsWith(blocked));
    const mass=live.reduce((s,c)=>s+call.hands[c[1]===c[3]?'ATs':'ATo'].freq[1],0);
    assert.equal(numbers('ten-pair')[2][i],+mass.toFixed(3));
  }
});
