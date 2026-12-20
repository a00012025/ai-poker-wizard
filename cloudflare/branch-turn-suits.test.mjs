import assert from 'node:assert/strict';
import test from 'node:test';
import deals from './study/deals.json' with {type:'json'};
import decisions from './study/suit-decisions.json' with {type:'json'};
import nodes from './study/data.js';
import {studyText} from './study/documents.js';
import {lessonEquity} from './study/equity-lines.js';
import {readerData} from './study/reader.js';
import {turnContext} from './study/turn-context.js';
import {turnView} from './study/turn-study.js';
import {madeCategory,showdownRates} from './study/runout.js';
import {branchTurnSuits} from './study/content/turn/branch-turn-suits.js';

const spade='c30-BTN-Ks7s2s',heart='c30-BTN-KhTd5h';
const paid=s=>s+'-X-vs-R1p15';
const ace=paid(spade)+'-C-As',seven=paid(spade)+'-C-7c',two=paid(heart)+'-C-2h';
const freeAce=spade+'-X-X-As-X',freeSeven=spade+'-X-X-7c',freeTwo=heart+'-X-X-2h';
const btnAce=ace+'-X',btnTwo=two+'-X',btnHigh=paid(heart)+'-C-As-X';
const lesson=key=>{
  const l=branchTurnSuits.find(l=>l.id==='branch-turn-suits-'+key);
  assert.ok(l,'Missing K-high comparison '+key);
  return l;
};
const charts=key=>lesson(key).sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=(n,d=2)=>+n.toFixed(d);
const pct=x=>round(x*100);
const wins=(...counts)=>counts.map(x=>pct(x/44));
const rows=(id,pos)=>JSON.parse(deals[id].players[pos].rows);
const mass=rs=>rs.reduce((sum,[,w])=>sum+w,0);
function legal(hero,rs){
  const [a,b]=hero.match(/../g);
  return rs.filter(([c])=>!c.includes(a)&&!c.includes(b));
}
const other=pos=>pos==='BB'?'BTN':'BB';
const equity=(id,hero)=>pct(rows(id,nodes[id].actor).find(([c])=>hero===c)[2]);
function holding(id,hero,code){
  const {actions,rows}=decisions[id],i=actions.indexOf(code);
  assert.ok(i>=0,id+' '+code);
  const data=JSON.parse(rows).find(([c])=>c===hero);
  return {freq:round(data[i+3]/1000),ev:data[i+3+actions.length]/100000};
}
const frequency=(id,hero,code)=>holding(id,hero,code).freq;
const bet=(id,hero)=>round(100-frequency(id,hero,'X'));
const gap=(id,c,a,b='X')=>round(holding(id,c,a).ev-holding(id,c,b).ev,3);
const stats=(id,hero)=>[equity(id,hero),bet(id,hero)];
const rangeBet=id=>pct(1-nodes[id].actions.find(a=>a.code==='X').freq);
function share(id,hero,test){
  const rs=legal(hero,rows(id,other(nodes[id].actor)));
  return pct(mass(rs.filter(([c])=>test(c,madeCategory(nodes[id].board,c))))/mass(rs));
}
// Direct enumeration checks that the chart weights a hand by all legal
// opponents only when both players' ranges are still unknown.
function paired(id,pos,type){
  const replies=rows(id,other(pos));
  let all=0,hits=0;
  for(const [c,r] of rows(id,pos)){
    const w=r*mass(legal(c,replies));
    all+=w;
    if(Math.min(6,madeCategory(nodes[id].board,c))===type)hits+=w;
  }
  return pct(hits/all);
}

test('each replay and linked turn tool land on the same suit, price, seat and comparison',()=>{
  for(const [key,id,peer,hand,hero,axis,flop,btn] of [
    ['queen',btnAce,freeAce,'QJs','QsJs','line',spade,true],
    ['four',ace,seven,'J4o','Jc4s','card',spade,false],
    ['seven',freeSeven,seven,'A7o','Ac7d','line',spade,false],
    ['two',freeTwo,two,'52s','5d2d','line',heart,false],
    ['heart',btnTwo,freeTwo+'-X','A6o','Ah6d','line',heart,true],
    ['five',btnHigh,btnTwo,'95s','9d5d','card',heart,true]
  ]){
    const l=lesson(key),free=id===freeSeven||id===freeTwo;
    assert.equal(l.nodeIds[0],id);
    assert.equal(l.spectrum,id);
    assert.equal(l.focus,hand);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[hero]);
    assert.deepEqual(nodes[id].line,['F-F-F-F-F-R2.1-F-C',free?'X-X':'X-R1.15-C',btn?'X':'']);
    assert.equal(nodes[id].pot,free?5.7:8);
    assert.deepEqual(lessonEquity(l),[id,hand,'80','curve',btn?'0':'1',hero]);
    const data=readerData(l);
    assert.deepEqual([data.lesson.nodeIds[0],data.rows[0].actor,data.lesson.examples[0]],[id,btn?'BTN':'BB',hand]);
    const {path}=turnContext(l);
    const view=turnView(path.split('/'));
    assert.deepEqual([view.current.id,view.combo,view.axis],[id,hero,axis]);
    assert.ok(view.rows.some(r=>r.id===peer)&&l.nodeIds.includes(peer));
    assert.ok(holding(peer,hero,'X').ev>0);
    const md=studyText('/study/'+path);
    const links=Array.from(md.matchAll(/\[GTO Wizard 原解\]\(([^)]+)\)/g),m=>new URL(m[1]).searchParams);
    for(const x of [id,peer]){
      const n=nodes[x];
      assert.ok(links.some(p=>p.get('flop_actions')===n.line[1]&&p.get('board')===n.board),x);
    }
    for(const x of l.nodeIds){
      assert.equal(nodes[x].board.slice(0,6),nodes[flop].board);
      assert.equal(nodes[x].depth,30);
      assert.equal(nodes[x].mode,'ChipEV');
      assert.deepEqual(Object.keys(deals[x].players).sort(),['BB','BTN']);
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

// The two values for Qs8c (opponent call rate and equity against calls)
// happen to round to the same number. Rebuild equity from the actual callers.
function againstCallers(hero){
  const id=paid(spade),{rows:matrix,actions}=decisions[id];
  const entries=JSON.parse(matrix);
  assert.equal(entries.length,rows(id,'BB').length);
  const callers=legal(hero,entries).map(r=>[r[0],r[1]*r[3+actions.indexOf('C')]]);
  const results=showdownRates('Ks7s2s',hero,callers.map(([c])=>c));
  return pct(callers.reduce((s,[,w],i)=>s+w*results[i],0)/mass(callers));
}

test('the same nut flush can remove every second nut while leaving different smaller flushes',()=>{
  const [call,removal,jacks,size,margin,history]=charts('queen');
  const both=['QsJs','Qs8c'],hands=['QsJs','QsJd','Qs8c'];
  assert.deepEqual(call,both.flatMap(c=>[againstCallers(c),equity(btnAce,c)]));
  assert.deepEqual(call,[95.91,99.52,52.75,99.52]);
  assert.deepEqual(removal,[seven,ace].flatMap(id=>both.map(h=>
    round(mass(legal(h,rows(id,'BB')).filter(([c])=>c.includes('As')))))));
  assert.deepEqual(jacks,hands.map(h=>round(mass(legal(h,rows(btnAce,'BB')).filter(([c])=>c.includes('Js'))))));
  assert.deepEqual(jacks,[0,12.1,11.86]);
  assert.deepEqual(size,both.flatMap(h=>['R1.6','R6.65'].map(a=>frequency(btnAce,h,a))));
  assert.deepEqual(margin,hands.map(h=>gap(btnAce,h,'R6.65','R1.6')));
  assert.deepEqual(history,[freeAce,btnAce].flatMap((id,i)=>[
    share(id,'QsJd',(_,m)=>m===5),frequency(id,'QsJd',i?'R6.65':'R4.75')
  ]));
});

test('a small spade has redraws on a paired board, but rarely beats another made flush on the ace',()=>{
  const [contrast,parts,rivers,prices,flushes,lines]=charts('four'),hero='Jc4s';
  assert.deepEqual(contrast,[ace,seven].flatMap(id=>stats(id,hero)));
  assert.deepEqual(parts,[/^[^s]+$/,/3s/,/[5-9TJQ]s/].map((re,i)=>share(ace,hero,c=>
    re.test(c)&&(i!==1||!/[5-9TJQ]s/.test(c)))));
  assert.deepEqual(rivers,wins(44,0,14,5));
  assert.deepEqual(prices,[ace,seven].flatMap(id=>['R1.6','R4'].map(a=>gap(id,hero,a))));
  assert.deepEqual(flushes,['8s7d','Js3c'].flatMap(c=>stats(ace,c)));
  assert.deepEqual(lines,[freeSeven,seven].flatMap((id,i)=>[
    bet(id,hero),frequency(id,hero,i?'R1.6':'R7.1')
  ]));
});

test('a check-call keeps trips but filters out most boats, even when one thin K7 still gets there',()=>{
  const [rates,filter,trips,boats,draw,rivers]=charts('seven'),ids=[freeSeven,seven];
  assert.deepEqual(rates,ids.flatMap(id=>[rangeBet(id),bet(id,'Ac7d')]));
  assert.deepEqual(filter,['Ac7d','7d6s','7d6d','Kc7d'].map(c=>frequency(paid(spade),c,'C')));
  assert.deepEqual(trips,ids.flatMap(id=>['BB','BTN'].map(s=>paired(id,s,3))));
  assert.deepEqual(boats,ids.flatMap(id=>['BB','BTN'].map(s=>paired(id,s,6))));
  assert.deepEqual(boats,[0.59,1.12,0.01,1.77]);
  assert.deepEqual(draw,['7d6d','7d6s'].flatMap(c=>[
    share(seven,c,(_,m)=>m===5),frequency(seven,c,'R4')
  ]));
  assert.deepEqual(rivers,wins(10,10,8,15.5));
});

test('bottom two face different opposing pairs with comparable overall equity after two different flop lines',()=>{
  const [contrast,high,targets,rivers,edge]=charts('two'),ids=[freeTwo,two],hero='5d2d';
  assert.deepEqual(contrast,ids.flatMap(id=>stats(id,hero)));
  assert.deepEqual(high,ids.flatMap(id=>['BB','BTN'].map(pos=>paired(id,pos,0))));
  assert.deepEqual(targets,ids.flatMap(id=>[
    share(id,hero,(c,m)=>m===1&&c.includes('K')),share(id,hero,(_,m)=>m>=2)
  ]));
  assert.deepEqual(rivers,wins(36,28,4,2));
  assert.ok(!decisions[two].actions.includes('R7.1'));
  assert.deepEqual(edge,ids.flatMap((id,i)=>(i?['R1.6','R4']:['R4.75','R7.1']).map(a=>gap(id,hero,a))));
});

test('a lone heart can deny a possible nut flush while retaining seven or zero winning hearts',()=>{
  const [range,blockers,rivers,betting,line,aceTurn]=charts('heart');
  const hands=['Ah6d','Ad6h','Ad6d','Ah3h'];
  assert.deepEqual(range,hands.map(c=>equity(btnTwo,c)));
  assert.deepEqual(blockers,hands.slice(0,2).flatMap(c=>[
    share(btnTwo,c,(_,m)=>m===5),share(btnTwo,c,(h,m)=>m===5&&h.includes('Ah'))
  ]));
  assert.deepEqual(rivers,wins(7,0,11,2));
  assert.deepEqual(betting,hands.map(c=>gap(btnTwo,c,'R4.4')));
  assert.deepEqual(line,[freeTwo+'-X',btnTwo].flatMap(id=>stats(id,'Ah6d')));
  assert.deepEqual(aceTurn,hands.slice(0,3).map(c=>bet(btnHigh,c)));
});

test('the ace converts QJ to straights but the weak pair and K2 take opposite turns',()=>{
  const [inverse,shift,targets,versus,ev,free]=charts('five');
  const ids=[btnTwo,btnHigh],hero='9d5d',hands=[hero,'Kc2c'];
  assert.deepEqual(inverse,ids.flatMap(id=>hands.map(c=>bet(id,c))));
  assert.deepEqual(shift,ids.flatMap(id=>['BB','BTN'].map(s=>paired(id,s,0))));
  assert.deepEqual(targets,ids.flatMap(id=>[
    share(id,hero,(c,m)=>m===1&&c.includes('T')),share(id,hero,(_,m)=>m===4||m===5)
  ]));
  assert.deepEqual(versus,wins(31,5,0,5));
  assert.deepEqual(ev,ids.flatMap(id=>hands.map(c=>gap(id,c,'R6.65'))));
  assert.deepEqual(free,[freeTwo+'-X',btnTwo].flatMap(id=>stats(id,hero)));
});
