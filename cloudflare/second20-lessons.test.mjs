import test from 'node:test';
import assert from 'node:assert/strict';
import {second20Lessons as lessons} from './study/content/flop/second20-lessons.js';
import nodes from './study/data.js';
import {reportFor,reportHash,reportPreset,pathFor} from './study/links.js';
import {distribution} from './study/report-outliers.js';
import {boardText} from './study/notation.js';
import {rankDraws} from './study/postcombo.js';
import {lessonSequence,lessonExample} from './study/learning.js';

const get=slug=>lessons.find(l=>l.id==='second20-'+slug);
const rows=slug=>get(slug).sections.map(({chart})=>chart.rows.map(([,v])=>v));
const examples=[
  ['aces','LJ',5,12.5,'oop','aceWet','AJs','Ad7h6h','Ad9h7h'],
  ['menu','HJ',5,12.5,'ip','broad','KK','KhQh6d','QhTh6d'],
  ['fives','CO',5,12.5,'ip','jack','55','Jh8d5c','Jh6d5c'],
  ['straights','BTN',5,12.5,'oop','run','JTs','9h8h7d','8h7d6h'],
  ['hearts','SB',5.5,13,'oop','mono','AA','Ah7h6h','7h6h4h'],
  ['kings','BB',6,13.5,'oop','gap2','KK','AhJdTh','AhKdTh'],
];
for(const [slug,seat,size,pot,role,family,focus,a,b] of examples){
  test(slug+' opens the priced UTG+1 flat with both flops, proper actor and complete data',()=>{
    const l=get(slug),id='d20-UTG+1-'+seat+'-3',n=nodes[id],m=reportFor(id);
    assert.equal(l.focus,focus);
    assert.ok(l.nodeIds.includes(id)&&l.nodeIds.includes(n.parent));
    const group=lessonSequence(l).map(key=>nodes[key]);
    assert.equal(group[0].actor,['menu','hearts','kings'].includes(slug)?seat:'UTG+1');
    assert.equal(lessonExample(l,group)(group[0]),focus);
    for(const key of l.nodeIds){
      assert.equal(nodes[key].depth,20,key);
      assert.equal(nodes[key].gametype,n.gametype);
    }
    assert.equal(pathFor(m),id);
    assert.equal(m.line,n.line[0]+'-C');
    assert.equal(m.line.split('-').filter(c=>c.startsWith('R')).join('/'),'R2/R'+size);
    assert.equal(m.potBb,pot);
    assert.equal(m.oop.actor,['SB','BB'].includes(seat)?seat:'UTG+1');
    assert.deepEqual(l.matchup,{depth:20,pot:'3bet',opener:'UTG+1',defender:seat,role,family,spread:'matched'});
    assert.deepEqual(reportPreset(reportHash(m,role,family,'bet','matched').slice(1)),{...l.matchup,metric:'bet'});
    const d=distribution(m,role,family,'matched');
    assert.deepEqual([d.peer.board,d.item.board],[a,b]);
    const seen=[l.intro,l.feedback,...l.sections.flatMap(s=>s.paragraphs)];
    for(const board of [a,b])assert.ok(seen.some(t=>t.includes(boardText(board))),board);
    for(const {chart} of l.sections){
      assert.ok(chart.insight&&Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5&&chart.rows.every(([name,v])=>name&&Number.isFinite(v)));
    }
  });
}

test('the wider opening loses suited aces facing LJ, but not nearly as many facing HJ',()=>{
  assert.deepEqual(rows('aces'),[
    [43.5,95,30.5,55],[8.44,3.8,11.7,12.3],[2.11,.95,1.145,.995],
    [73.87,51.21,62.59,56.05],[42.12,20.55,32.27,27.88]
  ]);
  for(const p of ['LJ','HJ'])for(const o of ['UTG','UTG+1']){
    const id='d20-'+o+'-'+p+'-3',m=reportFor(id);
    const d=distribution(m,'oop','aceWet','matched');
    assert.deepEqual([d.peer.board,d.item.board],['Ad7h6h','Ad9h7h']);
    for(const h of ['QJo','A9o'])assert.equal(nodes[id].hands[h].freq[0],1);
  }
  const {AJs,ATs}=nodes['d20-UTG+1-LJ-3'].hands;
  assert.deepEqual([AJs.freq[2],ATs.freq[2]],[.73,.615]);
  assert.deepEqual(AJs.ev,[0,.899,.9]);
});

test('HJ gains a real flat branch and retains a similar share of QQ+ inside the smaller raise',()=>{
  assert.deepEqual(rows('menu'),[
    [3.51,1.64,4.67],[46.54,21.68,17.19,7.8],
    [12.89,7.47,12.89,18.68],[91.94,91.76,8.08,11.06],[63.7,96.15,23.32,48.94]
  ]);
  const before=nodes['d20-UTG-HJ-2'],after=nodes['d20-UTG+1-HJ-2'];
  assert.ok(!before.actions.some(a=>a.code==='C'));
  assert.equal(after.hands.AA.freq[1],.73);
  assert.equal(after.hands.KK.freq[1],.325);
  assert.ok([before,after].every(n=>Object.keys(n.hands).length===169));
  assert.deepEqual([before.hands.KQo.freq[1],after.hands.KQo.freq[2]],[.315,.18]);
  const flat=nodes['d20-UTG+1-HJ-3'].hands;
  assert.deepEqual([flat.KQs.freq[1],flat.KQo.freq[1]],[1,.35]);
  for(const h of ['AA','KK'])assert.equal(after.hands[h].ev[1],after.hands[h].ev[2]);
});

test('55 is a partial open even if all the openers left at 5bb call, and 654 changes sizes across seats',()=>{
  assert.deepEqual(rows('fives'),[
    [0,48.5],[2.916,.984,0],[6.22,13.83,78.27,98.89],
    [2.985,1.458,0,0],[99.66,99.98,.37,17.15],[97.67,50.54,1.62,31.03]
  ]);
  const [c,r]=['d20-UTG+1-CO-3','d20-UTG+1-CO-2'].map(id=>nodes[id].hands);
  assert.deepEqual([c['88'].freq[1],c['66'].freq[1],c.JJ.freq[1]],[.19,1,.08]);
  assert.deepEqual([r['88'].freq[2],r['66'].freq[2],r.JJ.freq[2]],[0,.105,.015]);
  assert.deepEqual(nodes['c20-UTG+1'].hands['55'].ev,[0,0,-.203]);
  assert.deepEqual(['SB','BB'].map(seat=>nodes['d20-UTG+1-'+seat+'-3'].hands['55'].ev[1]),[.002,-.156]);
  const lj=distribution(reportFor('d20-UTG+1-LJ-3'),'ip','run','matched');
  assert.deepEqual([lj.peer.board,lj.item.board],['6h5d4c','5d4c3h']);
  for(const seat of ['LJ','HJ','CO','BTN']){
    const h=nodes['d20-UTG+1-'+seat+'-3'].hands['55'];
    assert.deepEqual([h.reach,h.freq[1]],[2.916,1]);
  }
  for(const o of ['UTG','UTG+1']){
    const m=reportFor('d20-'+o+'-HJ-3');
    assert.equal(distribution(m,'ip','run','high').item.board,'6h5d4c');
  }
  assert.deepEqual(rankDraws('6h5d4c','77').next,['3','8']);
  assert.deepEqual(rankDraws('5d4c3h','77').next,['6']);
});

test('987 to 876 adds a set, loses two pair and has more nut straights against both 5bb ranges',()=>{
  assert.deepEqual(rows('straights'),[
    [.95,.08,6.49,6.72],[2.76,3.28,4,3.94],
    [9.33,9.76,10.57,10.42],[3.63,5.04,.48,2.34],[38.57,39.34,2.08,11.87]
  ]);
  for(const p of ['CO','BTN']){
    const id='d20-UTG+1-'+p+'-3',n=nodes[id],r=nodes[n.parent];
    assert.deepEqual([n.hands['99'].freq[1],n.hands['66'].freq[1],n.hands['98s'].freq[1]],[0,1,1]);
    const d=distribution(reportFor(id),'oop','run','matched');
    assert.deepEqual([d.peer.board,d.item.board],['9h8h7d','8h7d6h']);
    for(const h of ['JTs','T9s','JTo','T9o','98s','65s','54s','T6s','95s'])assert.equal(r.hands[h].freq[2],0);
    assert.equal(r.hands.TT.freq[3],1);
  }
  for(const h of ['97s','87s','86s','76s','98o','JTo','T9o'])
    assert.equal(nodes['c20-UTG+1'].hands[h].freq[1],0);
  assert.deepEqual(rankDraws('9h8h7d','TT').next,['6','J']);
  assert.deepEqual(rankDraws('8h7d6h','TT').next,['9']);
});

test('SB still has half its aces with the ace of hearts on 764, while on A76 nobody can hold it',()=>{
  assert.deepEqual(rows('hearts'),[
    [55.1,55.21,38.22,99.05],[1,0,1,.2],
    [2.82,3,2.82,3],[.165,.375,.39,.405],[63.33,75.65,46.4,38.22]
  ]);
  const n=nodes['d20-UTG+1-SB-3'],r=nodes[n.parent];
  assert.equal(r.hands.AA.freq[2],.94);
  assert.equal(n.hands.AA.freq[1],1);
  for(const o of ['UTG','UTG+1']){
    const m=reportFor('d20-'+o+'-SB-3');
    for(const [family,board] of [['aceWet','Ad7h6h'],['mono','Ah7h6h']])
      assert.equal(distribution(m,'oop',family,'low').item.board,board);
  }
});

test('BB blocks half of KQ with KK, but does not block QJ and can still bet more with no possible straight',()=>{
  assert.deepEqual(rows('kings'),[
    [41.5,50.2,6.98,61.84],[6.7,0,4,.12],[3,.09,1.11,3],
    [6.7,3.35,4,4],[32.33,21.63,68.29,71.62]
  ]);
  const m=nodes['d20-UTG+1-BB-3'],b=nodes[m.parent];
  assert.equal(b.hands.KK.freq[2],1);
  assert.deepEqual([m.hands.KQo.freq[1],m.hands.QJo.freq[1]],[.225,0]);
  assert.deepEqual([m.hands.KQo.ev[1],m.hands.QJo.ev[1]],[-.001,-.603]);
  assert.deepEqual(rankDraws('AhJdTh','KK').next,['Q']);
  for(const o of ['UTG','UTG+1']){
    const d=distribution(reportFor('d20-'+o+'-BB-3'),'oop','broad','matched');
    assert.deepEqual([d.peer.board,d.item.board],['AhTd9h','AhKd9h']);
  }
});
