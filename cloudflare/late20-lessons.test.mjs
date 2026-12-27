import test from 'node:test';
import assert from 'node:assert/strict';
import {ljThreebetLessons} from './study/content/flop/lj-threebet-lessons.js';
import {lateThreebetLessons} from './study/content/flop/late-threebet-lessons.js';
import {reportFor,reportHash,reportPreset} from './study/links.js';
import {reportArrivals} from './study/report-arrivals.js';
import {rankDraws} from './study/postcombo.js';
import {distribution} from './study/report-outliers.js';
import {boardText} from './study/notation.js';
import {lessonSequence,lessonExample} from './study/learning.js';
import nodes from './study/data.js';

const articles=[...ljThreebetLessons,...lateThreebetLessons];
const rows=key=>articles.find(l=>l.id===key).sections.map(s=>s.chart.rows.map(([,x])=>x));
const cases=[
  ['lj-3bet-draws','LJ','HJ','ip','jack','Th9h5d','Th5d2h','KK','HJ',5,12.5],
  ['lj-3bet-top','LJ','CO','oop','king','Kh6d5c','Qh6d5c','KQo','LJ',5,12.5],
  ['lj-3bet-trace','LJ','BTN','ip','pairHigh','KhKdTh','KhKd9h','A9s','BTN',5,12.5],
  ['lj-3bet-kicker','LJ','SB','oop','broad','KhTh7d','AhTh7d','ATo','LJ',5.5,13],
  ['lj-3bet-nines','LJ','BB','oop','aceDry','Ah9d8c','Ah8c5d','98s','LJ',6,13.5],
  ['late-3bet-broadway','HJ','CO','ip','run','JhTh9d','QdJhTh','KQo','HJ',5,12.5],
  ['late-3bet-fours','HJ','SB','oop','jack','Th9d5h','Th5h4d','44','HJ',5.5,13],
  ['late-3bet-wheel','HJ','BB','oop','small','9h8h2d','8h5h2d','A2s','HJ',6,13.5],
  ['late-3bet-jack-ten','BTN','BB','oop','gap2','AhKdTh','KdTh9h','JTs','BB',6,13.5],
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

test('the second pair of bars is IP betting after a check, not a check-back rate',()=>{
  for(const [slug,section,actors] of [['top',4,['CO','CO']],['nines',3,['UTG+1','LJ']],['nines',4,['UTG+1','LJ']]]){
    const l=articles.find(l=>l.id==='lj-3bet-'+slug);
    const {rows}=l.sections[section].chart;
    for(const [i,actor] of actors.entries()){
      const [label]=rows[i+2];
      assert.ok(label.includes(actor),label);
      assert.match(label,/下注|先打/,label);
    }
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

test('KQ loses the nuts but is a heavily represented pair on QJT, with KK suits changing the live count',()=>{
  assert.deepEqual(rows('late-3bet-broadway'),[
    [951,206,26.2],[7.12,8.86,14.608],[14.608,10.956,7.304,5.58,5.376],
    [0,0,4,3.216,10.956],[34.46,76.96,16.05,16.29]
  ]);
  const n=nodes['d20-HJ-CO-3'],r=nodes[n.parent];
  const rarer=nodes['d20-HJ-BTN-3'].parent;
  assert.ok(articles.find(l=>l.id==='late-3bet-broadway').nodeIds.includes(rarer));
  assert.equal(nodes[rarer].actions.find(a=>a.code==='R5').freq,.000018);
  assert.deepEqual(n.hands.KQo.ev,[0,.029,-.234]);
  assert.deepEqual(n.hands.KQs.ev,[0,.725,.765]);
  assert.deepEqual([n.hands.KQo.freq[1],n.hands.KQs.freq[1]],[.964,.76]);
  assert.equal(r.hands.KK.freq[2],.016);
  assert.equal(rankDraws('JhTh9d','KQo').made,'順子');
  assert.deepEqual(rankDraws('QdJhTh','KQo').next,['9','A']);
  assert.equal(rankDraws('QdJhTh','98s').made,'順子');
  assert.equal(rankDraws('QdJhTh','K9s').made,'順子');
  const flat=n.hands.K9s.freq[n.actions.findIndex(a=>a.code==='C')];
  assert.deepEqual([n.hands.K9s.reach,flat],[4,.804]);
  const {sections}=articles.find(l=>l.id==='late-3bet-broadway');
  assert.doesNotMatch(sections[0].chart.insight,/次數.*換算的 EV/);
  assert.ok(sections[3].chart.rows.some(([label,x])=>label.includes('K9s')&&x===4*flat));
  assert.ok(sections[3].chart.insight.includes(String(2*flat)));
  assert.doesNotMatch(sections[3].paragraphs.join(''),/沒有逐手明細/);
  for(const h of ['AKo','AKs'])assert.deepEqual([n.hands[h].freq.at(-1),r.hands[h].freq.at(-1)],[1,1]);
  const {peer,item}=distribution(reportFor('d20-HJ-CO-3'),'ip','run','matched');
  assert.deepEqual([peer.other,item.other],[14.341,.002]);
});

test('HJ cannot recover either blind price from flopping a four alone, even if paid in full',()=>{
  assert.deepEqual(rows('late-3bet-fours'),[
    [37.4,100,8.56],[2.244,.192,4.176,3.828],[11.76,12.23,12.73,14.55],
    [1.848,2.088,3,1.122],[22.14,94.23,46.67,5.29]
  ]);
  const sb=nodes['d20-HJ-SB-3'],bb=nodes['d20-HJ-BB-3'];
  assert.deepEqual([sb.pot,bb.pot],[9.5,9.5]);
  assert.deepEqual([sb.hands['44'].reach,bb.hands['44'].reach],[2.244,2.244]);
  assert.deepEqual(sb.hands['44'].ev,[0,.217,-.848]);
  assert.deepEqual(bb.hands['44'].ev,[0,-.005,-.838]);
  const remaining=48;
  const hit=(2*46*45/2+46)/(remaining*47*46/6);
  assert.ok(hit*24-(1-hit)*3.5<-.13);
  assert.equal(nodes['c20-HJ'].hands['44'].ev[1],0);
  assert.equal(rankDraws('Th9d5h','44').made,'口袋對');
  assert.deepEqual(rankDraws('Th9d5h','QJs').next,['8','K']);
  assert.deepEqual(rankDraws('Th5h4d','76s').next,['3','8']);
  assert.equal(nodes[sb.parent].hands.A7o.freq[2],.008);
});

test('A2s calls more at the worse price while 44 has higher raw showdown equity at both prices',()=>{
  assert.deepEqual(rows('late-3bet-wheel'),[
    [26.92,29.63,.4,99.6],[59.81,39.15,21.64,27.02],[35.8,39.14,39.79,40.24],
    [2.85,2.844,0,3],[99.36,52.11,90.19,99.98]
  ]);
  const sb=nodes['d20-HJ-SB-3'],bb=nodes['d20-HJ-BB-3'];
  for(const n of [sb,bb])assert.equal(Object.keys(nodes[n.parent].hands).length,169);
  assert.deepEqual([sb.hands.A2s.ev,bb.hands.A2s.ev],[[0,-.033,-.273],[0,.036,.01]]);
  assert.deepEqual([sb.hands.A2s.reach,bb.hands.A2s.reach],[4,4]);
  assert.deepEqual(bb.hands.A5s.freq,[0,.152,.848]);
  assert.deepEqual(bb.hands.A5s.ev,[0,.592,.589]);
  assert.equal(nodes[bb.parent].hands.Q5o.freq[2],.016);
  const older=distribution(reportFor('d20-LJ-BB-3'),'oop','small','mean');
  assert.equal(older.item.board,'9h8h2d');
  assert.equal(nodes['c20-LJ'].hands.A2s.freq[1],0);
  assert.equal(nodes['c20-HJ'].hands['85s'].freq[1],0);
  assert.equal(rankDraws('9h8h2d','98s').made,'兩對');
  assert.equal(rankDraws('8h5h2d','98s').made,'頂對');
});

test('JTs changes side at the same 6bb price, with BB facing a 14bb call on the all-in fork',()=>{
  assert.deepEqual(rows('late-3bet-jack-ten'),[
    [4,.248,1.28,2.96],[1.954,1.202,1.062,1.099],[18,0,0,18],
    [4,8.86,3,6.645],[80.76,16.65,82.81]
  ]);
  const c=nodes['d20-BTN-BB-3'],r=nodes[c.parent],push=nodes['d20-BTN-BB-4jam'];
  assert.equal(push.parent,'d20-BTN-BB-3');
  assert.deepEqual([push.actor,push.pot,push.hands.JTs.freq[1]],['BB',27.5,1]);
  assert.deepEqual(nodes['c20-BTN'].hands.JTs.freq,[0,.32,.68]);
  assert.deepEqual(r.hands.JTs.freq,[0,0,.74,.26]);
  assert.deepEqual(r.hands.JTs.ev,[0,1.51,1.513,1.513]);
  assert.equal(r.hands.J5o.freq[2],.15);
  assert.equal(+(c.hands.AA.ev[1]-c.hands.AA.ev[2]).toFixed(3),.866);
  assert.equal(distribution(reportFor('d20-HJ-BB-3'),'oop','gap2','mean').item.board,'AhKdTh');
  for(const board of ['AhKdTh','KdTh9h']){
    assert.equal(rankDraws(board,'QJo').made,'順子');
    assert.deepEqual(rankDraws(board,'JTs').next,['Q']);
  }
  for(const h of ['QJs','QJo'])assert.equal(r.hands[h].freq[2],0);
  assert.deepEqual(rankDraws('KdTh9h','87s').next,['6','J']);
  assert.equal(rankDraws('KdTh9h','T9s').made,'兩對');
});
