import test from 'node:test';
import assert from 'node:assert/strict';
import {branchTurnPaired} from './study/content/turn/branch-turn-paired.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import actions from './study/suit-decisions.json' with {type:'json'};
import {lessonEquity} from './study/equity-lines.js';
import {readerData} from './study/reader.js';
import {studyText} from './study/documents.js';
import {turnContext} from './study/turn-context.js';
import {showdownRates} from './study/runout.js';

const [q,j]=['QhQd6h','Jh8h8d'].map(board=>'c30-BTN-'+board+'-X');
const paid=x=>x+'-vs-R1p15';
const turns=(x,card)=>[paid(x)+'-C-'+card,paid(x)+'-C-Ah',x+'-X-'+card,x+'-X-Ah'];
const qb=turns(q,'6d'),jb=turns(j,'Jc');
const qt=qb.map(id=>id+'-X'),jt=jb.map(id=>id+'-X');
const facingSix=qb[0]+'-vs-R1p6',facingJack=jb[0]+'-vs-R4';
const find=key=>branchTurnPaired.find(l=>l.id==='branch-turn-paired-'+key);
const values=key=>find(key).sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=(x,d=2)=>+x.toFixed(d),pct=x=>round(x*100);
const raw=(id,seat)=>JSON.parse(deals[id].players[seat].rows);
const legal=(c,h)=>!c.includes(h.slice(0,2))&&!c.includes(h.slice(2));
const weight=rows=>rows.reduce((total,[,reach])=>total+reach,0);

function action(id,c,code){
  const i=actions[id].actions.indexOf(code);
  assert.ok(i>=0,code);
  const row=JSON.parse(actions[id].rows).find(([card])=>card===c);
  assert.ok(row?.[1]>=.005,id+' '+c);
  return {pct:row[3+i]/1000,ev:row[3+i+actions[id].actions.length]/100000};
}
const bet=(id,c)=>round(100-action(id,c,'X').pct);
const gain=(id,c,a,b='X')=>round(action(id,c,a).ev-action(id,c,b).ev,3);
const eq=(id,c)=>pct(raw(id,nodes[id].actor).find(row=>row[0]===c)[2]);

// Reconstruct the joint distribution and keep quads out of both kinds of full house.
function boats(id,seat,large,small){
  const opp=raw(id,seat==='BTN'?'BB':'BTN');
  let total=0,high=0,low=0;
  for(const [combo,w] of raw(id,seat)){
    const paired=w*weight(opp.filter(([c])=>legal(c,combo)));
    total+=paired;
    if(combo[0]===combo[2])continue;
    if(combo.includes(large))high+=paired;
    else if(combo.includes(small))low+=paired;
  }
  return [pct(high/total),pct(low/total)];
}

function remaining(id,hero,filter){
  const opp=raw(id,nodes[id].actor==='BB'?'BTN':'BB').filter(([c])=>legal(c,hero));
  const live=weight(opp.filter(([c])=>filter(c)));
  return [round(live),pct(live/weight(opp))];
}

function rivers(id,hero,others){
  const seat=nodes[id].actor==='BB'?'BTN':'BB';
  action(id,hero,'X');
  const opponents=raw(id,seat);
  for(const other of others)assert.ok(opponents.some(([c,w])=>c===other&&w>0),other);
  return Array.from(showdownRates(nodes[id].board,hero,others),x=>round(44*x));
}

test('each lesson opens the correct decision, pins both turn cards on one flop line and links to those solves in Markdown',()=>{
  assert.equal(branchTurnPaired.length,5);
  const covered=new Set();
  for(const [key,ids,roots,i,who,combo,hand] of [
    ['six',qb,qb,0,'BB','7c6c','76s'],['jack',jb,jb,0,'BB','Tc9d','T9o'],
    ['kicker',qt,qb,1,'BTN','Ac6s','A6o'],['heart',jt,jb,1,'BTN','KhQd','KQo'],
    ['pair',jt,jb,2,'BTN','7s7d','77'],
  ]){
    const l=find(key),{rows,lesson}=readerData(l),free=i===2;
    assert.equal(rows[0].actor,who);
    assert.equal(lesson.nodeIds[0],ids[i]);
    assert.equal(lesson.examples[0],hand);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.deepEqual(lessonEquity(l),[ids[i],hand,'80','curve',who==='BB'?'1':'0',combo]);
    for(const id of ids.slice(free?2:0,free?4:2)){
      assert.ok(l.nodeIds.includes(id),id);
      assert.equal(nodes[id].pot,free?5.7:8);
      assert.equal(nodes[id].line[2],who==='BB'?'':'X');
      action(id,combo,'X');
    }
    for(const id of l.nodeIds){
      const n=nodes[id];
      assert.equal(n.depth,30);
      assert.equal(n.mode,'ChipEV');
      assert.equal(n.line[0],'F-F-F-F-F-R2.1-F-C');
      if(n.street==='turn')covered.add(id);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([k,n])=>k&&Number.isFinite(n)));
    }
    const {path}=turnContext(l);
    assert.deepEqual(path.split('/'),['turns',roots[i],who==='BB'?'oop':'ip','card',hand,combo,'vs',roots[i^1]]);
    const md=studyText('/study/'+path);
    const urls=Array.from(md.matchAll(/\[GTO Wizard 原解\]\(([^)]+)\)/g),m=>m[1]);
    // The additional nine stays in the comparison table, but the lesson
    // must still open with the two runouts in the text selected.
    const nine=ids[i].replace(/-(?:6d|Jc|Ah)(-X)?$/,'-9c$1');
    const expected=[...ids.slice(free?2:0,free?4:2),nine].map(id=>nodes[id].url);
    assert.deepEqual(urls.toSorted(),expected.toSorted());
    for(const url of urls)assert.equal(new URL(url).searchParams.get('flop_actions'),free?'X-X':'X-R1.15-C');
    assert.doesNotMatch(md.replaceAll(/\]\(https?:[^)]+\)/g,''),/undefined|NaN|R1\.15-C/);
  }
  assert.deepEqual(covered,new Set([...qb,...jb,...qt,...jt,facingSix,facingJack]));
});

test('on the six BB has many small full houses, but A6 removes the ace kickers a small bet targets',()=>{
  const [switches,flop,split,outs,available,ev]=values('six');
  const id=qb[0];
  assert.deepEqual(switches,[56.21,50.22,92.04,.0004]);
  assert.deepEqual(flop,['7c6c','Ac6c','Qs9c','Qs6c'].map(c=>action(paid(q),c,'C').pct));
  const [bb,btn]=['BB','BTN'].map(p=>boats(id,p,'Q','6'));
  assert.deepEqual(split,[bb[0],btn[0],bb[1],btn[1]]);
  assert.deepEqual(split,[9.14,11.81,20.7,4.25]);
  assert.deepEqual(outs,rivers(id,'7c6c',['As8d','6s5s','Ac6s','Qs9d']));
  assert.deepEqual(outs,[43,22,20.5,1]);
  assert.deepEqual(rivers(id,'Tc9d',['As8d']),[8]);
  assert.deepEqual(available,['7c6c','Ac6c'].map(c=>remaining(id,c,x=>x[0]==='A'&&!/[AQ6]/.test(x[2]))[1]));
  assert.deepEqual(available,[30.17,24.37]);
  assert.deepEqual(ev,['7c6c','Ac6c','Qs6c','Tc9d'].map(c=>gain(id,c,'R4','R1.6')));
  assert.deepEqual(ev,[-.037,-.25,-.147,-.014]);
});

test('the jack promotes top pair, but J8 removes half the smaller full houses and T9 cannot beat a jack',()=>{
  const [prices,draw,split,blocked,outs,ev]=values('jack');
  const id=jb[0];
  assert.deepEqual(prices,[85.67,6.38,33.96,57.98]);
  assert.deepEqual(draw,[32.62,22.08,98.9,0]);
  const [bb,btn]=['BB','BTN'].map(p=>boats(id,p,'J','8'));
  assert.deepEqual(split,[bb[0],btn[0],bb[1],btn[1]]);
  assert.deepEqual(split,[27.57,9.05,5.98,11.25]);
  assert.deepEqual(blocked,['KcJs','Js8c'].map(c=>remaining(id,c,x=>x.includes('8')&&!x.includes('J')&&x[0]!==x[2])[0]));
  assert.deepEqual(blocked,[39.78,20.84]);
  assert.deepEqual(['KcJs','Js8c','9s8c'].map(c=>action(id,c,'R4').pct),[95.1,1.7,9.4]);
  assert.deepEqual(outs,rivers(id,'Tc9d',['Ad6s','As8s','AcJd']));
  assert.deepEqual(outs,[16,1,0]);
  assert.deepEqual(rivers(id,'Js8c',['As8s']),[44]);
  assert.deepEqual(rivers(id,'KcJs',['As8s']),[43]);
  assert.deepEqual(ev,['Tc9d','KcJs'].flatMap(c=>['R1.6','R4'].map(k=>gain(id,c,k))));
  assert.deepEqual(ev,[.091,.079,-.035,-.015]);
});

test('the board kicker puts A5 and A6 level on the ace, but the six removes worse two pairs',()=>{
  const [checks,comparison,blocked,outs,chops,ev]=values('kicker');
  const id=qt[1],heroes=['Ac5d','Ac6s'];
  assert.deepEqual(checks,[7.96,100,11.7,32.9]);
  assert.deepEqual(comparison,[...heroes.map(c=>eq(id,c)),...heroes.map(c=>bet(id,c))]);
  assert.deepEqual(comparison,[66.02,66.33,98.7,32.9]);
  assert.deepEqual(blocked,heroes.map(c=>remaining(id,c,x=>x.includes('6')&&!/[AQ]/.test(x)&&x[0]!==x[2])[1]));
  assert.deepEqual(blocked,[29.6,22.46]);
  assert.deepEqual(outs,['7c6c','7h6c'].flatMap(v=>heroes.map(c=>rivers(id,c,[v])[0])));
  assert.deepEqual(outs,[42,44,33,35]);
  assert.deepEqual(chops,[...heroes,'Ac5h','Ac9d'].map(c=>rivers(id,c,['As8d'])[0]));
  assert.deepEqual(chops,[11,13,17.5,35]);
  assert.deepEqual(ev,heroes.flatMap(c=>['R2.65','R4.4'].map(k=>gain(id,c,k))));
  assert.deepEqual(ev,[.003,-.085,-.001,-.098]);
});

test('after the ace, the ten removes more flushes than the king and beats fewer no-pair draws if checked down',()=>{
  const [draw,flushes,outs,field,royal,ev]=values('heart');
  const id=jt[1],heroes=['KhQd','QdTh'];
  assert.deepEqual(draw,[jt[0],id].flatMap(k=>heroes.map(c=>bet(k,c))));
  assert.deepEqual(draw,[2.2,66.6,.6,99.8]);
  assert.deepEqual(flushes,['QdTc',...heroes,'KhQh'].map(c=>remaining(id,c,x=>x[1]==='h'&&x[3]==='h')[0]));
  assert.deepEqual(flushes,[11.76,10.07,8.76,8.49]);
  assert.deepEqual(outs,['Ad6s','Qh9h'].flatMap(v=>heroes.map(c=>rivers(id,c,[v])[0])));
  assert.deepEqual(outs,[12,15,6,0]);
  const byRange=(h,keep)=>{
    const rows=raw(id,'BB').filter(([x])=>legal(x,h)&&keep(x));
    const rates=showdownRates('Jh8h8dAh',h,rows.map(([c])=>c));
    return pct(rows.reduce((u,[,w],i)=>u+w*rates[i],0)/weight(rows));
  };
  assert.deepEqual(field,[
    ...heroes.map(c=>byRange(c,x=>!/[J8A]/.test(x)&&x[0]!==x[2]&&!(x[1]==='h'&&x[3]==='h'))),
    ...heroes.map(c=>byRange(c,x=>x.includes('J')&&!/[8A]/.test(x)&&x[0]!==x[2])),
  ]);
  assert.deepEqual(field,[83.43,57.75,37.25,36.69]);
  assert.deepEqual(royal,['Js8c','As8s'].flatMap(v=>['KhQd','KhQh'].map(c=>rivers(id,c,[v])[0])));
  assert.deepEqual(royal,[0,1,0,1]);
  assert.deepEqual(rivers(id,'Kh8c',['KcJs']),[42]);
  assert.equal(gain(qt[1],'KhJd','R2.65'),.127);
  assert.deepEqual(ev,[...heroes,'KhQh','Kh8c'].map(c=>gain(id,c,'R4.4')));
  assert.deepEqual(ev,[-.019,.044,-.02,.409]);
});

test('a seven-kicker often bluffs after two checks, while nines still play above the eights',()=>{
  const [leads,compare,outs,share,freq,back]=values('pair');
  const id=jt[2],heroes=['7s7d','9s9c'];
  assert.deepEqual(leads,[37.55,17.36,20.33,21.51]);
  assert.deepEqual(compare,[id,jt[3]].flatMap(k=>heroes.map(c=>eq(k,c))));
  assert.deepEqual(compare,[24.79,79.18,52.75,59.7]);
  assert.deepEqual(outs,['As6c','8s5c'].flatMap(v=>heroes.map(c=>rivers(id,c,[v])[0])));
  assert.deepEqual(outs,[4,40,1,4]);
  const high=x=>!/[J8]/.test(x)&&/[AK]/.test(x)&&x[0]!==x[2];
  assert.deepEqual(share.slice(0,2),heroes.map(c=>remaining(id,c,high)[1]));
  assert.deepEqual(share,[33.14,32.05,11.87,88.57]);
  assert.deepEqual(freq,[id,jt[3]].flatMap(k=>heroes.map(c=>bet(k,c))));
  assert.deepEqual(freq,[74.8,59.7,21.4,0]);
  assert.deepEqual([id,jt[3]].flatMap(k=>heroes.map(c=>gain(k,c,'R1.9'))),[.011,.002,-.017,-.29]);
  assert.deepEqual(back,[qt[2],qt[3],id,jt[3]].map(k=>eq(k,'5s5c')));
  assert.deepEqual(back,[17.63,48.35,19.42,50]);
  assert.equal(round(eq(jt[1],'7s7d'),1),21.3);
  assert.deepEqual([qt[3],jt[3]].map(k=>bet(k,'5s5c')),[24.7,68.3]);
});

test('QQ66 的 A 踢腳要乘上 BTN 實際跟注率。大盲拿走一張 A 就少約 31 組跟注',async()=>{
  const {paired}=await import('./study/course/turn/paired.js');
  const [main]=paired;
  const spot=main.sections.find(s=>s.range?.ids.includes(facingSix));
  assert.ok(spot);
  assert.equal(spot.range.hand,'A8o');
  assert.equal(nodes[facingSix].actor,'BTN');
  assert.equal(nodes[facingSix].pot,9.6);
  assert.equal(action(facingSix,'As8d','C').pct,98.7);
  const expected=['7c6c','Ac6c'].flatMap(h=>{
    const combos=raw(facingSix,'BTN').filter(([c])=>legal(c,h)&&/^A.[^AQ6]/.test(c));
    const called=combos.reduce((n,[c,w])=>n+w*action(facingSix,c,'C').pct/100,0);
    return [round(weight(combos)),round(called)];
  });
  assert.deepEqual(expected,[138.35,122.86,105.24,91.92]);
  assert.deepEqual(spot.chart.rows.map(([,n])=>n),expected);
  assert.deepEqual(values('six')[6],expected);
});

test('J88J 轉牌面對半池，77 失去第二對，T9 的跟注 EV 反而高過 KQ',async()=>{
  const {paired}=await import('./study/course/turn/paired.js');
  const main=paired[1];
  const across=main.sections.find(s=>s.range?.ids.includes(facingJack));
  assert.deepEqual(across?.range.ids,[facingSix,facingJack]);
  assert.equal(across.range.hand,'QJo');
  assert.equal(nodes[facingJack].pot,12);
  assert.equal(nodes[facingSix].hands['77'].freq[2],.56101);
  assert.equal(nodes[facingJack].hands['77'].freq[0],1);
  assert.equal(nodes[facingJack].hands['99'].freq[1],1);
  const has=['KcQd','Ts9d','Ad6s','As8s'];
  const ev=has.map(c=>gain(facingJack,c,'C','F'));
  assert.deepEqual(ev,[-.14,.072,.003,3.385]);
  assert.deepEqual(values('jack')[6],ev);
  assert.ok(main.sections.some(s=>s.chart?.rows.every(([,n],i)=>ev[i]===n)&&s.chart.rows.length===ev.length));
  assert.deepEqual(has.map(c=>action(facingJack,c,'C').pct),[0,100,70.5,100]);
  assert.ok(eq(facingJack,has[0])>eq(facingJack,has[1]));
  const vsAce=has.slice(0,2).map(c=>showdownRates('Jh8h8dJc',c,['Ad6s'])[0]*44);
  assert.deepEqual(vsAce,[8,16]);
  const direct=has.slice(0,2).map(c=>16*raw(facingJack,'BTN').find(([h])=>h===c)[2]-4);
  assert.deepEqual(direct.map(x=>round(x)),[1.16,.25]);
  assert.deepEqual(direct.map((x,i)=>round(x-ev[i])),[1.3,.18]);
});

test('同一組 QJ 兩桌都是大葫蘆，不能拿大盲全部牌的分布解釋領打以後的加注',async()=>{
  const {paired}=await import('./study/course/turn/paired.js');
  const hero='QsJd';
  const both=[[facingSix,'Q','6'],[facingJack,'J','8']];
  const groups=both.flatMap(([id,top,low])=>{
    const live=raw(id,'BB').filter(([h])=>legal(h,hero));
    const upper=live.filter(([h])=>h[0]!==h[2]&&h.includes(top));
    const lower=live.filter(([h])=>h[0]!==h[2]&&h.includes(low)&&!h.includes(top));
    return [lower,upper].map(g=>pct(weight(g)/weight(live)));
  });
  assert.deepEqual(groups,[21.13,4.94,1.18,21.93]);
  assert.deepEqual(values('jack')[7],groups);
  const view=paired[1].sections.find(s=>s.range?.ids.includes(facingJack));
  assert.deepEqual(view.chart.rows.map(([,n])=>n),groups);
  assert.equal(action(facingSix,hero,'R5.3').pct,96.6);
  assert.equal(action(facingJack,hero,'C').pct,100);
  assert.equal(gain(facingJack,hero,'R9.3','C'),-1.73);
  assert.deepEqual(both.map(([id])=>nodes[id].hands.QJo.freq[1]),[.05443,1]);
});
