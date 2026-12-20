import assert from 'node:assert/strict';
import test from 'node:test';
import deals from './study/deals.json' with {type:'json'};
import decisions from './study/suit-decisions.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};
import nodes from './study/data.js';
import {lessonEquity} from './study/equity-lines.js';
import {turnContext} from './study/turn-context.js';
import {turnView} from './study/turn-study.js';
import {madeCategory,showdownRates} from './study/runout.js';
import {branchTurnSeven} from './study/content/turn/branch-turn-seven.js';

const flop='c30-BTN-7d6c5c',lead=flop+'-vs-R1p9';
const [king,low,pair,ace,nine]=['Kd','2h','7s','Ac','9c'].map(c=>lead+'-C-'+c);
const called=flop+'Kd',freePair=flop+'-X-X-7s',ip=nine+'-X',price=ip+'-vs-R3p15';
const lessons=key=>{
  const l=branchTurnSeven.find(x=>x.id==='branch-turn-seven-'+key);
  assert.ok(l,'Missing 765 lesson '+key);
  return l;
};
const values=key=>lessons(key).sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=(x,d=2)=>+x.toFixed(d);
const pct=n=>round(100*n);
const rows=(id,seat)=>JSON.parse(deals[id].players[seat].rows);
const mass=rs=>rs.reduce((a,[,w])=>a+w,0);
const live=(h,rs)=>rs.filter(([c])=>!h.match(/../g).some(card=>c.includes(card)));
function holding(id,h){
  const {actions,rows}=decisions[id];
  const [,,,...stats]=JSON.parse(rows).find(([c])=>c===h);
  return code=>{
    const i=actions.indexOf(code);
    assert.ok(i>=0,id+' '+code);
    return {freq:stats[i]/1000,ev:stats[i+actions.length]/100000};
  };
}
const bet=(id,h)=>round(100-holding(id,h)('X').freq);
const margin=(id,h,a,b='X')=>round(holding(id,h)(a).ev-holding(id,h)(b).ev,3);
const equity=(id,h)=>pct(rows(id,nodes[id].actor).find(([c])=>c===h)[2]);
function share(id,hero,keep){
  const legal=live(hero,rows(id,nodes[id].actor==='BTN'?'BB':'BTN'));
  return pct(mass(legal.filter(([c])=>keep(c,madeCategory(nodes[id].board,c))))/mass(legal));
}

test('the five tools open the exact suit, seat and comparison axis from the same 1.9bb lead',()=>{
  for(const [key,anchor,combo,hand,axis,peer] of [
    ['king',king,'Kc9d','K9o','line',called],
    ['jam',low,'Qh7h','Q7s','card',pair],
    ['trips',pair,'Ac7h','A7o','line',freePair],
    ['flush',ace,'3c2c','32s','card',nine],
    ['threes',ip,'3h3d','33','line','xx-9c-X']
  ]){
    const l=lessons(key),last=anchor===ip;
    assert.equal(l.nodeIds[0],anchor);
    assert.deepEqual(nodes[anchor].line,['F-F-F-F-F-R2.1-F-C','R1.9-C',last?'X':'']);
    assert.equal(nodes[anchor].pot,9.5);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.deepEqual(lessonEquity(l),[anchor,hand,'80','curve',last?'0':'1',combo,...(last?[price]:[])]);
    const v=turnView(turnContext(l).path.split('/'));
    assert.deepEqual([v.current.id,v.axis,v.combo],[anchor,axis,combo]);
    assert.ok(v.rows.some(r=>r.id===peer)&&l.nodeIds.includes(peer));
    assert.ok(holding(peer,combo)('X').ev>0);
    for(const id of l.nodeIds){
      assert.equal(nodes[id].depth,30);
      assert.equal(nodes[id].mode,'ChipEV');
      assert.equal(nodes[id].board.slice(0,6),'7d6c5c');
      assert.deepEqual(Object.keys(deals[id].players).sort(),['BB','BTN']);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([label,v])=>label&&Number.isFinite(v)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

// Pair actual legal hands independently of the card-removal shortcut in jointDeal.
function straights(id,seat){
  const opponent=rows(id,seat==='BTN'?'BB':'BTN');
  let total=0,hits=0;
  for(const [c,w] of rows(id,seat)){
    const weight=w*mass(live(c,opponent));
    total+=weight;
    if(madeCategory('7d6c5cKd',c)===4)hits+=weight;
  }
  return pct(hits/total);
}

test('K9 keeps the bettor and caller distinct at the same price, including the two different sizing menus',()=>{
  const [frequency,flopRates,strong,kings,river,gains]=values('king'),h='Kc9d';
  assert.equal(nodes[called].line[1],'X-R1.9-C');
  assert.deepEqual(frequency,[king,called].flatMap(id=>[
    pct(1-nodes[id].actions.find(a=>a.code==='X').freq),bet(id,h)
  ]));
  assert.deepEqual(flopRates,[
    holding(flop,h)('R1.9').freq,holding(flop+'-XB',h)('C').freq,
    holding(lead,'9s8s')('C').freq,holding(flop+'-X','9s8s')('R1.9').freq
  ]);
  assert.deepEqual(strong,[king,called].flatMap(id=>['BB','BTN'].map(s=>straights(id,s))));
  assert.deepEqual(strong,[7.61,2.01,2.57,7.02]);
  assert.deepEqual(kings,[king,called,'xx-Kd'].map(id=>share(id,h,(c,k)=>k===1&&c.includes('K'))));
  assert.deepEqual(river,[39,34,9,1.5].map(w=>pct(w/44)));
  assert.deepEqual(gains,[margin(king,h,'R5.2'),margin(king,h,'R1.9'),margin(called,h,'R1.9')]);
  assert.ok(!decisions[called].actions.includes('R5.2'));
});

test('blank turn shoves are neither all the best made hands nor all the flush draws',()=>{
  const [jam,raw,versus,blockers,edge,other]=values('jam'),dry='Qh7h',draw='Qc7c';
  const hands=[dry,draw,'Jh8c','9h8s'];
  assert.equal(nodes[low].actions.find(a=>a.code==='RAI').jam,true);
  assert.deepEqual(jam,hands.map(h=>holding(low,h)('RAI').freq));
  assert.deepEqual(raw,hands.map(h=>equity(low,h)));
  assert.deepEqual(versus,[30,34,0,9].map(x=>pct(x/44)));
  assert.deepEqual(blockers,[dry,draw,'Jh8c'].map(h=>
    round(mass(live(h,rows(low,'BTN')).filter(([c])=>/^9.8./.test(c))))));
  assert.deepEqual(blockers,[7.45,7.45,5.7]);
  assert.deepEqual(edge,hands.map(h=>margin(low,h,'RAI','R7.9')));
  assert.deepEqual(other,[low,king,pair].map(id=>margin(id,dry,'RAI')));
  assert.ok(edge[0]>0&&edge[1]<-.7&&edge[3]<-2);
});

test('the J and A kickers remove different draws and different overpairs on a paired seven',()=>{
  const [first,blockers,river,stab,edge,free]=values('trips');
  const hands=['Ac7h','Jc7h'];
  assert.deepEqual(first,hands.flatMap(h=>[equity(pair,h),bet(pair,h)]));
  assert.deepEqual(blockers,hands.flatMap(h=>{
    const legal=live(h,rows(pair,'BTN'));
    return [/^A.A./,/^.c.c/].map(pattern=>round(mass(legal.filter(([c])=>pattern.test(c)))));
  }));
  assert.deepEqual(blockers,[3,21.06,6,20.96]);
  assert.deepEqual(river,[38,6,10,10].map(x=>pct(x/44)));
  assert.deepEqual(stab,['As6s','Ks7c','QcJc','Ac8c'].map(c=>bet(pair+'-X',c)));
  assert.deepEqual(edge,hands.flatMap(h=>['R5.2','R7.9'].map(a=>margin(pair,h,a))));
  assert.deepEqual(free,[pair,freePair].flatMap(id=>hands.map(h=>bet(id,h))));
});

test('the bottom flush compares the same fixed cards, counting straight flushes as flushes only',()=>{
  const [first,targets,river,stab,edge,top]=values('flush'),h='3c2c';
  const ids=[ace,nine];
  assert.deepEqual(first,ids.flatMap(id=>[equity(id,h),bet(id,h)]));
  assert.deepEqual(targets,ids.flatMap(id=>[share(id,h,(_,k)=>k===4),share(id,h,(_,k)=>k===5||k===8)]));
  assert.deepEqual(targets,[1.88,4.82,20.15,4.84]);
  assert.deepEqual(river,[44,38,34,1,0].map(x=>pct(x/44)));
  assert.deepEqual(stab,ids.flatMap(id=>['Ah7h','9h8h'].map(c=>bet(id+'-X',c))));
  assert.deepEqual(edge,ids.map(id=>margin(id,h,'R5.2')));
  assert.deepEqual(top,[h,'Kc2c','Qc2c'].map(c=>bet(ace,c)));
});

function weightedReply(hero){
  const {actions,rows:published}=decisions[price];
  const full=JSON.parse(published).map(([c,w,,...data])=>[c,w,...data.slice(0,actions.length).map(f=>f/1e5)]);
  const legal=live(hero,[...full,...thin[price].rows]);
  assert.equal(legal.some(([c])=>c[0]===c[2]),false,'an underpair need not beat the bettor');
  const rates=showdownRates(nodes[price].board,hero,legal.map(([c])=>c));
  const groups=[0,0,0],points=[0,0,0];
  let weak=0;
  for(const [i,[,w,...freq]] of legal.entries())for(const [j,code] of actions.entries()){
    const k=code==='F'?0:code==='C'?1:2;
    groups[k]+=w*freq[j];
    if(k===0&&madeCategory('7d6c5c9c',legal[i][0])===0)weak+=w*freq[j];
    points[k]+=w*freq[j]*rates[i];
  }
  const total=groups.reduce((s,r)=>s+r,0);
  return {shares:[weak,groups[0]-weak,...groups.slice(1)].map(x=>pct(x/total)),
    eq:points.map((x,i)=>pct(x/groups[i]))};
}

test('33 on 9c compares a checked-through flop and the checked-to caller with actual 3.15bb replies',()=>{
  const [first,targets,reply,edge,kept,betEV]=values('threes'),h='3h3d';
  assert.equal(nodes[price].parent,ip);
  assert.equal(nodes[price].line[2],'X-R3.15');
  assert.ok(holding(ip,h)('R3.15').freq>0);
  const ids=[ip,'xx-9c-X'];
  assert.deepEqual(first,ids.flatMap(id=>[equity(id,h),bet(id,h)]));
  assert.deepEqual(targets,ids.flatMap(id=>[share(id,h,(_,k)=>k===0),share(id,h,(_,k)=>k>=4)]));
  const {shares,eq}=weightedReply(h);
  assert.deepEqual(reply,shares);
  assert.deepEqual(shares,[9.02,21.22,56.14,13.63]);
  assert.deepEqual(edge,['Ah7s','7s4d','Qc7s'].map(c=>margin(price,c,'C','F')));
  assert.deepEqual(kept,eq);
  // With A7, two threes make a set. With 74, either three gives the caller
  // a straight and one of the bettor's fours is blocked. Four eights chop.
  assert.deepEqual([...showdownRates('7d6c5c9c',h,['Ah7s','7s4d'])],[8/44,5/44]);
  assert.ok(holding(price,'Ah7s')('F').freq>99&&holding(price,'7s4d')('C').freq>99);
  assert.ok(holding(price,'Ac3s')('C').freq<50&&holding(price,'Ac3s')('F').freq===0);
  assert.deepEqual(betEV,[margin(ip,h,'R3.15'),margin(ip,h,'R5.2'),margin(ids[1],h,'R3.15')]);
});
