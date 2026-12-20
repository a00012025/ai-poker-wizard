import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import thin from './study/thin-replies.json' with {type:'json'};
import {jointDeal} from './study/deal-mass.js';
import {equityPath,equityTrail} from './study/equity-lines.js';
import {handClass} from './study/hand-classes.js';
import {replyFlow} from './study/reply-flow.js';
import {replyChild,replySizes} from './study/reply-sizes.js';
import {showdownRates} from './study/runout.js';
import {suitDecision} from './study/suit-decisions.js';
import {suitTrace} from './study/suit-trail.js';

const lines=[
  ['f80-hj-co-Qh8d7h','HJ','CO',11.5,58.2,'Kh9h',.847],
  ['f80-hj-co-Kh8d7h','HJ','CO',11.5,58.2,'Ks9s',.435],
  ['f80-lj-btn-9h8d7h','LJ','BTN',11.1,59,'KhTh',1],
];
const afterBet=(root,size)=>root+'-vs-R'+String(size).replace('.','p');
const close=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b);

test('a lead and shove preserve each seat, earlier investment and exact hands',()=>{
  for(const [root,oop,ip,bet,jam,combo,freq] of lines){
    const at=afterBet(root,bet),id=at+'-vs-RAI';
    assert.equal(replyChild(at,ip,'RAI'),id);
    assert.equal(replyChild(at,oop,'R'+bet),at);
    assert.equal(replyChild(at,oop,'RAI'),undefined);
    const n=nodes[id];
    assert.deepEqual(n.line,[nodes[root].line[0],'R'+bet+'-RAI','']);
    assert.equal(n.parent,at);
    assert.equal(n.actor,oop);
    assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
    close(n.pot,nodes[root].pot+bet+jam);
    const seats=jointDeal(id),before=jointDeal(at);
    assert.deepEqual(seats.map(p=>p.pos),[ip,oop]);
    // The OOP range is exactly the lead, including frequencies below the
    // hand display cutoff. Only the IP seat has taken another action.
    const weights=p=>new Map(p.rows.map(r=>[r.combo,r.reach]));
    assert.deepEqual(weights(seats[1]),weights(before[1]));
    const original=suitDecision(at,combo);
    const row=seats[0].rows.find(r=>r.combo===combo);
    close(row.reach,original.reach*freq,1e-7);
    const trail=equityTrail(at,handClass(combo),0,combo,id);
    assert.deepEqual(trail.steps.map(s=>s.id),[root,at,id]);
    assert.equal(trail.next,ip);
    close(trail.steps.at(-1).mass,row.reach);
  }
});

function tally(id,combo,opponents){
  const extra=new Map(thin[id].rows.map(([cards,,f,c])=>[cards,[f,c]]));
  const legal=opponents.rows.filter(r=>!r.combo.includes(combo.slice(0,2))&&!r.combo.includes(combo.slice(2)));
  assert.ok(legal.some(r=>extra.has(r.combo)));
  assert.ok(legal.length<opponents.rows.length);
  const rates=showdownRates(nodes[id].board,combo,legal.map(r=>r.combo));
  const mass=[0,0],points=[0,0];
  for(const [i,r] of legal.entries()){
    const strategy=suitDecision(id,r.combo)?.freq??extra.get(r.combo);
    for(const j of [0,1]){
      const part=r.reach*strategy[j];
      mass[j]+=part;
      points[j]+=part*rates[i];
    }
  }
  return {mass,points};
}

test('block each actual shove against every fold and call, including the low-reach tail',()=>{
  for(const [root,oop,ip,bet,jam,combo,freq] of lines){
    const at=afterBet(root,bet),id=at+'-vs-RAI';
    const flow=replyFlow(at,ip,combo,id);
    assert.ok(flow?.shove,id);
    assert.equal(flow.rate,freq);
    assert.deepEqual([flow.hero,flow.actor],[ip,oop]);
    const [hero,opponents]=jointDeal(id);
    const {mass,points}=tally(id,combo,opponents);
    for(const [j,result] of [flow.fold,flow.call].entries()){
      close(result.mass,mass[j]);
      close(result.share,mass[j]/(mass[0]+mass[1]));
      close(result.equity,points[j]/mass[j],.00000501);
    }
    close(flow.total.equity,hero.rows.find(r=>r.combo===combo).equity,.0000055);
    // No later betting decisions. OOP adds only the outstanding chips,
    // whereas the IP player risks their whole remaining stack at this node.
    const final=nodes[id].pot+jam-bet;
    const ev=flow.fold.share*nodes[at].pot+flow.call.share*(final*points[1]/mass[1]-jam);
    close(ev,suitDecision(at,combo).ev.at(-1),.001);
  }
});

test('a single K9s follows the HJ bet to the actual call decision; the CO price stays shareable',async()=>{
  const {studyText}=await import('./study/documents.js');
  for(const [root,oop,ip,bet,jam,combo] of lines.slice(0,2)){
    const at=afterBet(root,bet),id=at+'-vs-RAI';
    const hand=suitDecision(id,combo);
    const step=suitTrace(root,combo).next.find(s=>s.id===id);
    assert.equal(step.row.combo,combo);
    close(hand.reach,step.estimate,1e-7);
    const reach=jointDeal(id)[1].rows.find(r=>r.combo===combo);
    const call=jam-bet;
    close(hand.ev[1],reach.equity*(nodes[id].pot+call)-call,.00004);
    const link=equityPath(at,'K9s',80,'curve',0,combo,id);
    assert.ok(link?.endsWith('/'+id));
    const doc=studyText('/study/'+link);
    assert.ok(doc.includes(ip+' 全下 '+jam+'bb'));
    assert.ok(doc.includes(oop+' 的回應'));
    assert.ok(doc.includes('/study/equity/'+id+'/K9s/80/curve/0/'+combo+'.md'));
    assert.ok(studyText('/study/'+step.path).includes('/study/equity/'+root+'/K9s/80/curve/1/'+combo+'.md'));
  }
});

test('on Q87 HJ calls with the heart draw and folds diamond K9s; on K87 all three remaining suits call',()=>{
  for(const [i,combo,eq,call] of [
    [0,'Kh9h',.4558042,1],[0,'Kd9d',.2411486,0],
    [0,'TsTc',.2875533,.842],
    [1,'Kd9d',.4260797,1],[1,'Ks9s',.4007732,1],[1,'Kc9c',.4007732,1],
  ]){
    const [root,,,bet,jam]=lines[i];
    const at=afterBet(root,bet),id=at+'-vs-RAI';
    // Recompute against the IP shoving range, never the union of the
    // non-all-in raise and jam from the opening bettor's preview.
    const ip=jointDeal(id)[0].rows.filter(r=>!r.combo.includes(combo.slice(0,2))&&!r.combo.includes(combo.slice(2)));
    const rates=showdownRates(nodes[root].board,combo,ip.map(r=>r.combo));
    const total=ip.reduce((sum,r)=>sum+r.reach,0);
    const replay=ip.reduce((sum,r,j)=>sum+r.reach*rates[j],0)/total;
    close(replay,eq,.0000002);
    const choice=suitDecision(id,combo);
    assert.equal(choice.freq[1],call);
    close(choice.ev[1],replay*162.5-(jam-bet),.00004);
  }
});

test('987 distinguishes a tiny JTs shove from the three nut straights that never shove',()=>{
  const [root,,,bet]=lines[2],at=afterBet(root,bet),id=at+'-vs-RAI';
  const [btn,lj]=jointDeal(id);
  assert.equal(lj.rows.some(r=>r.key==='JTs'),false);
  const nuts=btn.rows.filter(r=>r.key==='JTs');
  assert.deepEqual(nuts.map(r=>r.combo),['JdTd']);
  close(nuts[0].reach,.000338,1e-9);
  // This runout calculation is possible offline even though the bettor's
  // weight is below the public reply chart's display threshold.
  const {mass:[fold,call],points}=tally(id,'JdTd',lj);
  close(call/(fold+call),.77095193,1e-8);
  close(points[1]/call,.91296571,1e-8);
  const ev=(fold*55.6+points[1]*162.5-call*59)/(fold+call);
  close(ev,suitDecision(at,'JdTd').ev.at(-1),.00002);
  close(suitDecision(at,'JdTd').ev[1],83.79856);
  for(const [combo,reason] of [['JdTd','thin'],['JhTh','zero'],['JsTs','zero'],['JcTc','zero']]){
    assert.equal(replySizes(at,'BTN',combo,id).current.reason,reason);
    assert.equal(replyFlow(at,'BTN',combo,id),null);
  }
});
