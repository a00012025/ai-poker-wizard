import test from 'node:test';
import assert from 'node:assert/strict';
import {ljThreebetLessons} from './study/content/flop/lj-threebet-lessons.js';
import {reportFor,reportHash,reportPreset} from './study/links.js';
import {reportArrivals} from './study/report-arrivals.js';
import {rankDraws} from './study/postcombo.js';
import {distribution} from './study/report-outliers.js';
import {boardText} from './study/notation.js';
import {lessonSequence,lessonExample} from './study/learning.js';
import nodes from './study/data.js';

const articles=ljThreebetLessons;
const rows=key=>articles.find(l=>l.id===key).sections.map(s=>s.chart.rows.map(([,x])=>x));
const cases=[
  ['lj-3bet-draws','LJ','HJ','ip','jack','Th9h5d','Th5d2h','KK','HJ',5,12.5],
  ['lj-3bet-top','LJ','CO','oop','king','Kh6d5c','Qh6d5c','KQo','LJ',5,12.5],
  ['lj-3bet-trace','LJ','BTN','ip','pairHigh','KhKdTh','KhKd9h','A9s','BTN',5,12.5],
  ['lj-3bet-kicker','LJ','SB','oop','broad','KhTh7d','AhTh7d','ATo','LJ',5.5,13],
  ['lj-3bet-nines','LJ','BB','oop','aceDry','Ah9d8c','Ah8c5d','98s','LJ',6,13.5],
];
for(const [id,opener,defender,role,family,a,b,hand,seat,price,pot] of cases){
  test(id+' starts with the right hand and opens the priced heads-up comparison',()=>{
    const l=articles.find(l=>l.id===id);
    assert.ok(l,id);
    const group=lessonSequence(l).map(key=>nodes[key]);
    assert.equal(group[0].actor,seat);
    assert.equal(lessonExample(l,group)(group[0]),hand);
    const key='d20-'+opener+'-'+defender+'-3',m=reportFor(key);
    const n=nodes[key],r=nodes[n.parent];
    assert.ok(l.nodeIds.includes(key)&&l.nodeIds.includes(n.parent));
    assert.equal(m.line,n.line[0]+'-C');
    assert.equal(m.potBb,pot);
    assert.equal(reportArrivals(m,n,r).price,String(price));
    assert.deepEqual(l.matchup,{depth:20,pot:'3bet',opener,defender,role,family,spread:'matched'});
    const link=reportHash(m,role,family,'bet','matched');
    assert.deepEqual(reportPreset(link.slice(1)),{...l.matchup,metric:'bet'});
    const d=distribution(m,role,family,'matched');
    assert.deepEqual([d.peer.board,d.item.board],[a,b]);
    const body=[l.intro,l.question,l.feedback,...l.sections.flatMap(s=>s.paragraphs)];
    for(const board of [a,b])assert.ok(body.some(p=>p.includes(boardText(board))),board);
    for(const {chart} of l.sections){
      assert.ok(chart.insight&&Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5&&chart.rows.every(([label,x])=>label&&Number.isFinite(x)));
    }
  });
}

test('T95 has two extra open-enders and can charge more even if T52 bets more often',()=>{
  assert.deepEqual(rows('lj-3bet-draws'),[
    [0,4,.32,4],[1.605,0,3,3],[29.47,92.09,52.42,6.01],
    [16.67,27.27,27.94,17.65],[52.42,69.42,6.01]
  ]);
  for(const [h,outs] of [['QJs',['8','K']],['87s',['6','J']]]){
    assert.deepEqual(rankDraws('Th9h5d',h).next,outs);
    assert.deepEqual(rankDraws('Th5d2h',h).next,[]);
    assert.equal(nodes['d20-LJ-HJ-3'].hands[h].freq[1],1);
  }
  assert.equal(distribution(reportFor('d20-LJ-HJ-3'),'ip','jack','mean').item.board,'Jh9h6d');
  assert.equal(nodes['d20-LJ-HJ-3'].hands['87s'].ev[1],.208);
  assert.equal(nodes['d20-UTG+1-HJ-3'].hands.QJs.ev[1],-.003);
});

test('KQ makes the same pair relative to the board but blocks different overpairs or sets',()=>{
  assert.deepEqual(rows('lj-3bet-top'),[
    [1.05,.21,6.84,7.53],[13.89,2.72,3.54,.84],[.14,.075,.42,.025],
    [34.62,.96,25.23,.46],[29.87,.04,66.3,99.04]
  ]);
  const c=nodes['d20-LJ-CO-3'].hands,r=nodes['d20-LJ-CO-2'].hands;
  assert.deepEqual([c.KK.freq[1],c.QQ.freq[1],c.KQo.freq[1]],[0,.53,.405]);
  assert.deepEqual([r.KK.freq[2],r.QQ.freq[2]],[.14,.025]);
  for(const [seat,role,a,b] of [['HJ','oop','Kd7h6h','Qd7h6h'],['CO','ip','Kh8d7h','Qh8d7h']]){
    const d=distribution(reportFor('d20-LJ-'+seat+'-3'),role,'king','matched');
    assert.deepEqual([d.peer.board,d.item.board],[a,b]);
  }
});

test('per 100,000 opportunities keeps the rare BTN price visible and aligns the reversed board order',()=>{
  assert.deepEqual(rows('lj-3bet-trace'),[
    [76,1.8],[.02,.02,.27,0],[4.05,64.68,38.98,12.05],
    [94.53,20.95,61.61,100],[.003,.001]
  ]);
  const n=nodes['d20-LJ-BTN-2'];
  assert.equal(n.actions[2].freq,.000018);
  assert.equal(Object.keys(n.hands).length,169);
  assert.deepEqual(Object.keys(n.hands).filter(h=>n.hands[h].freq[2]>0),['A9s']);
  assert.deepEqual(n.hands.A9s.ev,[0,.263,.26,.261]);
  assert.deepEqual(n.hands.KK.ev,[0,7.27,7.269,7.104]);
  const peer=distribution(reportFor('d20-UTG+1-BTN-3'),'ip','pairHigh','matched');
  assert.deepEqual([peer.peer.board,peer.item.board],['KhKd9h','KhKdTh']);
});

test('AJo moves from flat to jam against SB and ATo makes more top two than ATs',()=>{
  assert.deepEqual(rows('lj-3bet-kicker'),[
    [8.82,3.42,5.34,12],[.52,.72,1.2,.84,.36],[6,1.74,9,1.74],
    [49.76,54.89,55.97,99.83],[39.46,.01,77.98,29.91]
  ]);
  const c=nodes['d20-LJ-SB-3'].hands;
  assert.deepEqual([c.AJo.freq[2],c.ATo.freq[2],c.ATs.freq[2]],[.715,0,.42]);
  assert.deepEqual([c.AJo.ev,c.ATo.ev],[[0,1.508,1.51],[0,.303,.254]]);
  assert.equal(rankDraws('KhTh7d','ATo').made,'一對');
  assert.equal(rankDraws('AhTh7d','ATo').made,'兩對');
  const d=distribution(reportFor('d20-LJ-SB-3'),'ip','broad','matched');
  assert.deepEqual([d.peer.board,d.item.board],['KhTh4d','AhTh4d']);
  assert.ok(100-d.item.other<.02);
});

test('the dearer BB flat keeps suited 98 and the two A98 samples have different reaches',()=>{
  assert.deepEqual(rows('lj-3bet-nines'),[
    [26.92,29.63,62,95],[.08,1.9,3.12,4.875],
    [52.39,99.98,32.53,97.71],[70.85,52.39,63.55,63.83],
    [65.51,42.14,84.45,84.49]
  ]);
  for(const o of ['LJ','UTG+1']){
    const m=reportFor('d20-'+o+'-BB-3');
    for(const [f,board] of [['aceDry','Ah9d8c'],['run','Th9d8c']])
      assert.equal(distribution(m,'ip',f,'high').item.board,board);
    assert.equal(nodes['c20-'+o].hands['98o'].freq[1],0);
  }
  const m=reportFor('d20-LJ-BB-3'),d=distribution(m,'oop','aceWet','matched');
  assert.deepEqual([d.peer.board,d.item.board],['Ah9d8h','Ah8h5d']);
  for(const [seat,ev] of [['BB',.008],['SB',.002]]){
    const n=nodes['d20-LJ-'+seat+'-3'];
    assert.equal(n.pot,9.5);
    assert.equal(n.hands['98s'].ev[1],ev);
  }
});
