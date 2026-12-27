import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import decisions from './study/suit-decisions.json' with {type:'json'};
import {readerData,readingPage} from './study/reader.js';
import {studyText} from './study/documents.js';
import {turnContext} from './study/turn-context.js';
import {turnView} from './study/turn-study.js';
import {showdownRates} from './study/runout.js';
import {branchTurnAce} from './study/content/turn/branch-turn-ace.js';

const flop='c30-BTN-Ah6d4h-X',call=flop+'-vs-R3p15';
const [red,paired]=['2h','6c'].map(card=>call+'-C-'+card);
const flush=red+'-X',trips=paired+'-X';
const free=['2h','6c'].map(card=>flop+'-X-'+card);
const article=key=>{
  const lesson=branchTurnAce.find(l=>l.id==='branch-turn-ace-'+key);
  assert.ok(lesson,'Missing turn comparison '+key);
  return lesson;
};
const charts=key=>article(key).sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=(x,n=2)=>Number(x.toFixed(n)),pct=x=>round(100*x);
const raw=(id,seat=nodes[id].actor)=>JSON.parse(deals[id].players[seat].rows);
const mass=rs=>rs.reduce((total,[,w])=>total+w,0);
const live=(rs,h)=>rs.filter(([c])=>!c.includes(h.slice(0,2))&&!c.includes(h.slice(2)));
const eq=(id,h)=>pct(raw(id).find(([c])=>h===c)[2]);
function action(id,h,code){
  const {actions,rows}=decisions[id],i=actions.indexOf(code);
  const row=JSON.parse(rows).find(([c])=>c===h);
  assert.ok(i>=0&&row?.[1]>=.005,id+' '+h+' '+code);
  return {prob:row[3+i]/1e5,ev:row[3+i+actions.length]/1e5};
}
const bet=(id,h)=>pct(1-action(id,h,'X').prob);
const gain=(id,h,price)=>round(action(id,h,price).ev-action(id,h,'X').ev,3);
function river(id,h,others){
  const pool=live(raw(id,nodes[id].actor==='BB'?'BTN':'BB'),h);
  for(const c of others)assert.ok(pool.some(([combo,w])=>combo===c&&w>.005),id+' '+c);
  return Array.from(showdownRates(nodes[id].board,h,others),pct);
}
test('four lessons replay the stated suit and seat, always changing the turn along one priced flop line',()=>{
  assert.equal(branchTurnAce.length,4);
  const chapter={name:'轉牌',list:branchTurnAce};
  for(const [key,start,combo,hand,line,peers] of [
    ['lead',paired,'5c3c','53s','X-R3.15-C',[red]],
    ['flush',flush,'6h5h','65s','X-R3.15-C',[trips]],
    ['trips',trips,'6h5h','65s','X-R3.15-C',[flush]],
    ['check',free[0],'5h3h','53s','X-X',[free[1]]],
  ]){
    const l=article(key),{lesson,rows}=readerData(l);
    const ip=key==='flush'||key==='trips';
    assert.equal(lesson.nodeIds[0],start);
    assert.equal(lesson.examples[0],hand);
    assert.equal(rows[0].actor,ip?'BTN':'BB');
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.deepEqual(lesson.spectrum,[start,hand,'80','curve',ip?'0':'1',combo]);
    for(const id of l.nodeIds){
      const n=nodes[id];
      assert.equal(n.depth,30);
      assert.equal(n.mode,'ChipEV');
      assert.equal(n.board.slice(0,6),'Ah6d4h');
      assert.equal(n.line[0],'F-F-F-F-F-R2.1-F-C');
      if(n.street==='turn')assert.equal(n.line[1],line);
    }
    const path=turnContext(l).path;
    const v=turnView(path.split('/'));
    assert.deepEqual([v.current.id,v.axis,v.hand,v.combo],[start,'card',hand,combo]);
    for(const id of peers){
      assert.ok(l.nodeIds.includes(id)&&v.rows.some(r=>r.id===id));
      action(id,combo,'X');
    }
    const html=readingPage(l,{chapter,related:[]});
    assert.ok(html.includes('/study/'+path));
    const md=studyText('/study/'+path);
    const solutions=Array.from(md.matchAll(/\[GTO Wizard 原解\]\(([^)]+)\)/g),m=>m[1]);
    assert.deepEqual(solutions,v.rows.filter(r=>r.id).map(r=>nodes[r.id].url));
    for(const id of [start,...peers])assert.ok(solutions.includes(nodes[id].url));
    assert.ok(solutions.every(url=>new URL(url).searchParams.get('flop_actions')===line));
    for(const {chart,paragraphs} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([label,n])=>label&&Number.isFinite(n)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

// Re-pair the raw deals both ways instead of assuming the two BB ranges
// weigh every possible BTN holding equally.
function rangeStat(id,seat,read){
  const peer=raw(id,seat==='BB'?'BTN':'BB');
  let total=0,points=0;
  for(const [c,w,e] of raw(id,seat)){
    const p=w*mass(live(peer,c));
    points+=p*read(c,e);
    total+=p;
  }
  return pct(points/total);
}
const seatEquity=(id,seat)=>rangeStat(id,seat,(_,e)=>e);
const rangeBet=id=>pct(1-nodes[id].actions.find(a=>a.code==='X').freq);
const rate=(id,h,code)=>pct(action(id,h,code).prob);

test('BB leads much more often on a paired six even though its overall equity barely changes',()=>{
  const [overall,top,arrive,play,cost]=charts('lead');
  const cards=[red,paired],draw='5c3c';
  assert.deepEqual(overall,cards.flatMap(id=>[seatEquity(id,'BB'),rangeBet(id)]));
  assert.deepEqual(overall,[56.83,36.34,56.72,85.06]);
  assert.deepEqual(top,cards.flatMap(id=>['BB','BTN'].map(seat=>rangeStat(id,seat,
    c=>id===red?/^5.3|^.h.h$/.test(c):c.includes('6')||/^A.A|^4.4/.test(c)))));
  assert.deepEqual(top,[14.49,7.7,21.95,7.09]);
  assert.deepEqual(arrive,[draw,'5h3h','8s7s','KsQh'].map(h=>rate(call,h,'C')));
  assert.deepEqual(play,cards.flatMap(id=>[eq(id,draw),bet(id,draw)]));
  assert.deepEqual(cards.flatMap(id=>river(id,draw,['AsKs','KhQh'])),[44,0,8,11.5].map(n=>pct(n/44)));
  assert.deepEqual(cost,[draw,'5h3h','8s7s','KsQh'].map(h=>gain(paired,h,'R2.4')));
  assert.ok(cost[1]>.15&&cost[2]>0&&cost[3]<0);
});

test('BTN facing 2.4bb after a 3.15bb flop call separates the 6c bluff from the 2h straight',()=>{
  const id=card=>card+'-vs-R2p4',l=article('lead');
  for(const card of [paired,red]){
    assert.ok(l.nodeIds.includes(id(card)));
    assert.deepEqual(nodes[id(card)].line.slice(1),['X-R3.15-C','R2.4']);
    assert.equal(nodes[id(card)].pot,14.4);
    assert.equal(nodes[id(card)].actor,'BTN');
  }
  assert.deepEqual([paired,red].map(k=>action(k,'5c3c','R2.4').prob),[.912,.459]);
  const [fold,raise,shares]=charts('lead').slice(5,8);
  assert.deepEqual(fold,[98.3,0,0,98.4]);
  assert.deepEqual(raise,[99.1,25.3,23,99.8]);
  assert.deepEqual(shares,[85.68,70.45,100,100]);
  assert.deepEqual(river(red,'5c3c',['AsKs','KhQh']),[100,0]);
  assert.deepEqual(river(red,'5h3h',['AsKs','KhQh']),[100,100]);
});

test('the small flush removes weaker hearts and a straight flush, which must not count as a lower flush',()=>{
  const [choice,hits,weaker,targets,cost]=charts('flush');
  const low='6h5h',mid='9h8h',hands=[low,'8h7h',mid,'KhQh'];
  const bb=raw(flush,'BB');
  assert.deepEqual(choice,[low,mid].flatMap(h=>[eq(flush,h),bet(flush,h)]));
  assert.deepEqual(hits,river(flush,low,['KhQh','Qh3h','KhQs','5c3h']));
  assert.deepEqual(hits,[1,0,38,44].map(n=>pct(n/44)));
  assert.ok(bb.some(([c,w])=>c==='5h3h'&&w>.1));
  assert.deepEqual(weaker,hands.map(h=>round(mass(live(bb,h).filter(([c])=>
    /^.h.h$/.test(c)&&c!=='5h3h'&&'23456789TJQKA'.indexOf(c[0])<'23456789TJQKA'.indexOf(h[0]))))));
  assert.deepEqual(weaker,[0,.09,.2,8.56]);
  assert.deepEqual(targets,[low,mid].flatMap(h=>[/6/,/^5.3/].map(pat=>
    round(mass(live(bb,h).filter(([c])=>pat.test(c)&&c.includes('h')&&
      !/^.h.h$/.test(c)&&!/[A42]/.test(c)))))));
  assert.deepEqual(targets,[8.55,1.06,19.89,1.97]);
  assert.deepEqual(cost,hands.map(h=>gain(flush,h,'R3.95')));
  assert.ok(cost[0]<0&&cost[2]>.33);
});

test('on the paired six, compare the same physical kicker against the same live Q6 and price',()=>{
  const [shift,targets,duels,size,boats]=charts('trips');
  const h='6h5h',pool=live(raw(trips,'BB'),h);
  assert.deepEqual(shift,[flush,trips].flatMap(id=>[rate(id,h,'X'),rate(id,h,'R3.95')]));
  assert.deepEqual(shift,[95.5,.9,0,98.2]);
  assert.deepEqual(targets,[/^(?!.*6).*A/,/^(?!.*[A6]).*4/,/6/,/^(?!.*[A64]).h.h$/].map(pat=>
    round(mass(pool.filter(([c])=>pat.test(c))))));
  assert.deepEqual(targets,[7.41,14.76,2.92,3.99]);
  assert.deepEqual(duels,river(trips,h,['Kc4c','As7c','KhQh','Kd6s','6s4s']));
  assert.deepEqual(duels,[44,42,37,14,5.5].map(n=>pct(n/44)));
  const noHeart=['6s5s','Ks6s'];
  assert.deepEqual(size,noHeart.flatMap(c=>['R3.95','R6.6'].map(a=>rate(trips,c,a))));
  assert.deepEqual(noHeart.flatMap(c=>river(trips,c,['Qd6h'])),[8,38].map(n=>pct(n/44)));
  assert.deepEqual(boats,[h,'As6h','4s4c','6s4s'].map(c=>bet(trips,c)));
  assert.deepEqual([flush,trips].map(id=>gain(id,h,'R3.95')),[-.011,.276]);
});

test('double check preserves BTN equity even though not a single physical hand reaches the display threshold',()=>{
  const [lead,flopEV,max,shares,values]=charts('check');
  const h='KcJc';
  assert.deepEqual(lead,free.map(rangeBet));
  assert.equal(nodes[flop].actions.find(a=>a.code==='X').freq,.000236);
  assert.deepEqual(flopEV,['X','R1.15','R1.9','R3.15'].map(a=>round(action(flop,h,a).ev,3)));
  assert.equal(action(flop,h,'X').prob,.002);
  assert.equal(action(flop,'6h5h','X').prob,0);
  assert.deepEqual(max,[...free.map(id=>pct(Math.max(...raw(id,'BTN').map(([,w])=>w)))),.5]);
  assert.deepEqual(max,[.2,.2,.5]);
  assert.deepEqual(shares,free.flatMap(id=>['BTN','BB'].map(seat=>seatEquity(id,seat))));
  assert.deepEqual(free.map(id=>raw(id,'BTN').length),[134,132]);
  for(const id of free){
    assert.ok(raw(id,'BTN').every(([c,w])=>w>0&&w<.005&&c!=='6h5h'));
    assert.equal(nodes[id+'-X'],undefined);
  }
  assert.deepEqual(values,['X','R1.15','R7.1','RAI'].map(a=>round(action(free[0],'5h3h',a).ev,3)));
  assert.equal(action(free[0],'5h3h','RAI').prob,0);
  const possible=live(raw(free[0],'BTN'),'5h3h').map(([c])=>c);
  assert.equal(possible.length,127);
  assert.ok(showdownRates(nodes[free[0]].board,'5h3h',possible).every(p=>p===1));
  assert.ok(values[0]<nodes[free[0]].pot&&values[3]-values[0]>10);
});
