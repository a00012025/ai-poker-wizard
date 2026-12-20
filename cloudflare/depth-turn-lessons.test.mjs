import assert from 'node:assert/strict';
import test from 'node:test';
import {depthTurnLessons as lessons} from './study/content/turn/depth-turn-lessons.js';
import nodes from './study/data.js';
import {jointDeal} from './study/deal-mass.js';
import {lessonEquity} from './study/equity-lines.js';
import {suitDecision} from './study/suit-decisions.js';
import {showdownRates} from './study/runout.js';

const ace='c30-BTN-Ad6s2h9c-X-vs-R7p9';
const lead='c30-BTN-7d6c5c-vs-R1p9-C-9c';
const probe='xx-9c-vs-R1p15';
const example=[
  ['turn-depth-price',ace,'KQo','1','KhQc'],
  ['turn-depth-lead',lead,'KQs','1','KcQc'],
  ['turn-depth-probe',probe,'JTo','0','JhTd'],
];
function charts(id){
  const lesson=lessons.find(l=>l.spectrum===id);
  assert.ok(lesson,'missing turn decision '+id);
  return lesson.sections.map(s=>s.chart.rows.map(([,value])=>value));
}

test('turn articles open the actual decision, seat and suits in the equity explorer',()=>{
  assert.deepEqual(lessons.map(l=>l.id),example.map(([id])=>id));
  for(const [id,spot,hand,side,combo] of example){
    const l=lessons.find(l=>l.id===id);
    assert.equal(l.nodeIds[0],spot);
    assert.deepEqual(lessonEquity(l),[spot,hand,'80','curve',side,combo]);
    assert.ok(suitDecision(spot,combo));
    assert.deepEqual([...new Set(l.nodeIds.map(k=>nodes[k].depth))].sort(),[20,30,50]);
    for(const k of l.nodeIds){
      assert.equal(nodes[k].mode,'ChipEV',k);
      assert.equal(nodes[k].board.slice(0,6),nodes[spot].board.slice(0,6),k);
      assert.deepEqual(jointDeal(k).map(r=>r.pos),['BTN','BB'],k);
    }
    for(const {chart} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get,id);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5,id);
      assert.ok(chart.rows.every(([,x])=>Number.isFinite(x)),id);
    }
  }
});

test('one third pot followed by 7.9bb: the price if action ends differs from raw call EV',()=>{
  const price=nodes[ace].pot-nodes[nodes[ace].parent].pot;
  const kq=jointDeal(ace)[1].rows.find(r=>r.combo==='KhQc');
  assert.ok(kq.equity>price/(price+nodes[ace].pot));
  assert.equal(suitDecision(ace,kq.combo).ev[1],-2.15992);
  const outs=showdownRates(nodes[ace].board,kq.combo,['AsJs','Kd9d']);
  assert.deepEqual([...outs].map(x=>x*44),[0,3]);
  const [eq,composition,gain,depth,thin]=charts(ace);
  assert.deepEqual(eq,[31.23,37.41,42.26,52.76]);
  assert.deepEqual(composition,[37.65,17.04,5.96,39.35]);
  assert.deepEqual(gain,[1.566,-2.16,2.792,-.006]);
  assert.deepEqual(depth,[74.5,60.96,53.18]);
  assert.deepEqual(thin,[.0567,.1118,.1351]);
  for(const d of [20,30,50]){
    const [btn]=jointDeal('c'+d+'-BTN-Ad6s2h-X-X-9c');
    assert.equal(btn.shownShare,0);
    assert.ok(btn.mass>0);
  }
});

test('hypothetical check-down gains agree with every legal river and weighted betting hand',()=>{
  for(const [id,hands] of [[ace,['KhQc','Qd6d']],[probe,['QdJh','JhTd']]]){
    const n=nodes[id],price=n.pot-nodes[n.parent].pot;
    const values=charts(id)[id===ace?2:3];
    const opponent=jointDeal(id).find(a=>a.pos!==n.actor);
    for(const [i,combo] of hands.entries()){
      const live=opponent.rows.filter(r=>!r.combo.includes(combo.slice(0,2))&&!r.combo.includes(combo.slice(2)));
      const rates=showdownRates(n.board,combo,live.map(r=>r.combo));
      const total=live.reduce((s,r)=>s+r.reach,0);
      const equity=live.reduce((s,r,j)=>s+rates[j]*r.reach,0)/total;
      assert.equal(values[2*i],+((n.pot+price)*equity-price).toFixed(3));
    }
  }
});

test('equal pots after swapping the flop bettor retain different straights, including the low end 43',()=>{
  const called='c30-BTN-7d6c5c9c';
  assert.equal(nodes[lead].pot,nodes[called].pot);
  assert.notEqual(nodes[lead].line[1],nodes[called].line[1]);
  const [bet,strong,roles,blockers,draw]=charts(lead);
  assert.deepEqual(bet,[54.04,1.61,35.53,.01]);
  assert.deepEqual(strong,[33.07,25.83,24.9,28.01]);
  const bb=jointDeal(lead)[1].rows;
  const low=bb.filter(r=>r.key.startsWith('43')&&r.combo!=='4c3c');
  assert.equal(+(100*low.reduce((s,r)=>s+r.p,0)).toFixed(2),3.35);
  assert.deepEqual(roles,[92.4,100,99.9,.2]);
  assert.deepEqual(blockers,[3.26,21.55,5.64,17.53]);
  assert.deepEqual(draw,[.0135,-.2348,.0386]);
});

test('the same ranks can be a losing straight or a winning flush. A king-high flush also faces better hands',()=>{
  const [btn,bb]=jointDeal(lead);
  const hero=['4d3d','4c3c'];
  assert.ok(hero.every(c=>bb.rows.some(r=>r.combo===c)));
  assert.ok(btn.rows.some(r=>r.combo==='Th8h'));
  assert.deepEqual(hero.map(c=>showdownRates(nodes[lead].board,c,['Th8h'])[0]),[0,1]);
  const sections=lessons.find(l=>l.spectrum===lead).sections;
  for(const c of ['4🔷3🔷','4☘️3☘️','T❤️8❤️'])assert.ok(sections[1].chart.insight.includes(c),c);
  const flushes=btn.rows.filter(r=>/^.c.c$/.test(r.combo)&&!/[KQ]/.test(r.combo));
  const totals=[flushes,flushes.filter(r=>r.combo.startsWith('Ac')),flushes.filter(r=>r.combo==='8c7c')]
    .map(rows=>+rows.reduce((sum,r)=>sum+r.reach,0).toFixed(2));
  assert.ok(totals[1]+totals[2]>totals[0]/2);
  const groups=Array.from(sections[3].chart.insight.matchAll(/([\d.]+) 組/g),m=>+m[1]);
  assert.deepEqual(groups,totals);
});

test('the same tiny turn bet reverses the equity order of QJ and JT when river play is included',()=>{
  const [rates,tails,equity,call,suits]=charts(probe);
  assert.deepEqual(rates,[27.48,23.69,49.73]);
  assert.deepEqual(tails,[15.86,18.08,21.07,7.8]);
  assert.deepEqual(equity,[14.38,19.36,17.41]);
  assert.deepEqual(call,[.398,-.059,.243,.593]);
  assert.deepEqual(suits,[-.059,1.854,.593,2.117]);
  assert.equal(nodes[probe].parent,'xx-9c');
  for(const [combo,wins] of [['QdJh',[1.5,1,0]],['JhTd',[3,2,0]],['QcJh',[10,1,6]]]){
    const opp=['8h2h','Ac8d','8c2c'];
    assert.ok(opp.every(c=>suitDecision('xx-9c',c).freq[1]>0));
    const rates=showdownRates(nodes[probe].board,combo,opp);
    assert.deepEqual([...rates].map(x=>x*44),wins);
  }
});
