import assert from 'node:assert/strict';
import test from 'node:test';
import {turnPriceDepth as lessons} from './study/content/turn/turn-price-depth.js';
import nodes from './study/data.js';
import decisions from './study/suit-decisions.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};
import {jointDeal} from './study/deal-mass.js';
import {lessonEquity,equityPath} from './study/equity-lines.js';
import {replyEquity} from './study/reply-equity.js';
import {showdownRates} from './study/runout.js';

// Each entry describes the visible action independently of the lesson's ids.
// Prices are bb totals for one street, never fractions of the previous pot.
const cases=[
  ['wheel','Ad6s2h9c','BTN','Ac9d','A9o',30,[
    [20,'X-R3-C',11.5,6.3],[30,'X-R3.15-C',12,6.6],
  ]],
  ['gutshot','Ks7d2h9c','BTN','Ts6s','T6s',20,[
    [20,'X-R1.1-C',7.7,6.4],[30,'X-R1.15-C',8,6.65],[50,'X-R1.2-C',8.5,10.6],
  ]],
  ['king','Ks7s2s9c','BB','KdTs','KTo',20,[
    [20,'X-X',5.5,4.55],[30,'X-X',5.7,4.75],[50,'X-X',6.1,5.05],
  ]],
  ['ace','Ks7s2s9c','BTN','As8d','A8o',50,[
    [20,'X-X',5.5,3],[30,'X-X',5.7,3.15],[50,'X-X',6.1,3.35],
  ]],
  ['aces','7d6c5c9c','BTN','AhAc','AA',20,[
    [20,'R1.8-C',9.1,1.8],[30,'R1.9-C',9.5,3.15],
  ]],
  ['straight','7d6c5c9c','BTN','Ac8d','A8o',50,[
    [20,'X-R1.8-C',9.1,1.8],[30,'X-R1.9-C',9.5,3.15],[50,'X-R2-C',10.1,3.35],
  ]],
];
const article=key=>lessons.find(l=>l.id==='turn-price-depth-'+key);
const responses=key=>article(key).nodeIds.filter(id=>nodes[id].line[2].includes('R'));
const response=(key,depth)=>responses(key).find(id=>nodes[id].depth===depth);
const rows=key=>article(key).sections.map(s=>s.chart.rows.map(([,value])=>value));
const round=(x,d=3)=>+x.toFixed(d);
const close=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);

test('all six selected suits open the right price, in the right seat, after the exact flop',()=>{
  assert.equal(lessons.length,cases.length);
  for(const [key,board,hero,c,h,depth,prices] of cases){
    const l=article(key),id=response(key,depth);
    assert.deepEqual(l.replyStudy,{id,combo:c});
    assert.deepEqual([l.spectrum,l.focus,l.nodeIds[0]],[nodes[id].parent,h,nodes[id].parent]);
    assert.deepEqual(lessonEquity(l),[l.spectrum,h,'80','curve',hero==='BTN'?'0':'1',c,id]);
    // Pair suits must use the canonical order to form an actual URL.
    assert.equal(equityPath(...lessonEquity(l)),['equity',...lessonEquity(l)].join('/'));
    assert.deepEqual(l.sections.flatMap(section=>section.followCombo||[]),[c]);
    assert.equal(responses(key).length,prices.length);
    for(const [d,flop,pot,size] of prices){
      const k=response(key,d),x=nodes[k],a=nodes[x.parent],pos=hero==='BTN'?'BB':'BTN';
      const open={20:2,30:2.1,50:2.3}[d];
      assert.ok(l.nodeIds.includes(x.parent));
      assert.deepEqual([x.mode,x.board,a.actor,x.actor,a.pot],['ChipEV',board,hero,pos,pot]);
      assert.deepEqual(x.line,['F-F-F-F-F-R'+open+'-F-C',flop,(hero==='BTN'?'X-':'')+'R'+size]);
      close(x.pot-pot,size);
    }
    for(const {paragraphs,chart} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length<=5&&chart.rows.every(([label,n])=>label&&Number.isFinite(n)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

// Decode raw physical decisions, restore the low-reach tail, and enumerate
// all 44 rivers per unblocked pair. No reply-equity rows enter the reference.
function independent(id,hero){
  const {actions,rows}=decisions[id];
  const physical=JSON.parse(rows).map(([cards,reach,,...values])=>
    [cards,reach,...values.slice(0,actions.length).map(v=>v/1e5)]);
  const legal=physical.concat(thin[id].rows).filter(([c])=>
    !c.includes(hero.slice(0,2))&&!c.includes(hero.slice(2)));
  const river=showdownRates(nodes[id].board,hero,legal.map(([cards])=>cards));
  const all=actions.map((code,i)=>{
    let mass=0,points=0;
    legal.forEach((row,k)=>{
      const w=row[1]*row[2+i];
      mass+=w;
      points+=w*river[k];
    });
    return {code,mass,points};
  });
  const total=all.reduce((n,a)=>n+a.mass,0);
  const actual=replyEquity(id,hero);
  assert.equal(actual.runouts,44);
  close(actual.total.mass,total);
  for(const {code,mass,points} of all){
    const a=actual.actions.find(a=>a.code===code);
    close(a.share,mass/total);
    close(a.mass,mass);
    if(mass)close(a.equity,points/mass,.00000501);
    else assert.equal(a.equity,null);
  }
  return actual;
}
function observed(id,c){
  const {actions,rows}=decisions[id];
  const [,reach,,...r]=JSON.parse(rows).find(([h])=>h===c);
  return {
    ev:code=>r[actions.length+actions.indexOf(code)]/1e5,
    freq:code=>r[actions.indexOf(code)]/1e5,
    reach,
  };
}
function prior(key,depth,c){
  const {parent,line}=nodes[response(key,depth)];
  const {ev,freq,reach}=observed(parent,c);
  const action=line[2].split('-').at(-1);
  return {mass:reach*freq(action),gap:round(ev(action)-ev('X')),ev};
}

test('A9 and A3 swap sizes, and the BB raises include an actual wheel draw',()=>{
  assert.deepEqual(rows('wheel'),[
    [100,1.8,10.7,98.2],[54.9,47.2,4.3,11.8],[0,22.7,4.7,81],
    [74.6,51.1,95.1,96.2],[.059,.156,.012,-.023],
  ]);
  for(const d of [20,30]){
    for(const c of ['Ac9d','Ah3d'])independent(response('wheel',d),c);
    assert.equal(prior('wheel',d,'Ac9d').gap,d===20?.059:.156);
  }
});

test('a gutshot beats the zero-equity bluff cutoff but can still prefer checking',()=>{
  assert.deepEqual(rows('gutshot'),[
    [.1,24.5,74.7],[45.4,52.3,55.5,59.1],[82.3,63,29.4],
    [13.7,13.5,12.8],[.18,-.049,-.008,-.007],
  ]);
  for(const d of [20,30,50]){
    const id=response('gutshot',d),x=independent(id,'Ts6s');
    assert.ok(x.fold.share>1-nodes[nodes[id].parent].pot/nodes[id].pot);
    const p=prior('gutshot',d,'Ts6s');
    if(d===30){
      assert.ok(p.mass>.005&&p.mass<.0052);
      close(p.ev('R10')-p.ev('X'),-.00758);
    }
    assert.equal(p.gap>0,d===20);
  }
});

test('on the monotone board the bigger turn bet receives a similar call rate but different mass',()=>{
  assert.deepEqual(rows('king'),[
    [98.7,51.1,7.9],[11.43,24.63,47.8],[78.6,79.7,76.4],
    [32.4,59,40.7],[.098,.008,-.008],
  ]);
  for(const d of [20,30,50]){
    const v=independent(response('king',d),'KdTs');
    assert.ok(v.call.share>.47&&v.call.share<.51);
    assert.equal(round(v.total.mass,2),{20:23.95,30:51.17,50:94.62}[d]);
  }
  const jamMass=c=>{
    const hand=observed(response('king',20),c);
    return round(hand.freq('RAI')*hand.reach);
  };
  assert.deepEqual(['7h7d','Ac3s'].map(jamMass),[.086,.079]);
  const jam=independent(response('king',20),'KdTh').actions.find(a=>a.code==='RAI');
  assert.ok(jam.equity>13.45/41.5);
  const outcomes=c=>Array.from(showdownRates('Ks7s2s9c',c,['7h7d','Ac3s']),p=>round(44*p));
  assert.deepEqual(outcomes('KdTs'),[8,42]);
  assert.deepEqual(outcomes('KdTh'),[0,33]);
});

test('one particular ace-high never bets at 20bb, not a zero-equity reply',()=>{
  assert.deepEqual(rows('ace'),[
    [88.8,9.9,10.6],[.055,.019,.035],[53,48.6,10.1,5.7],
    [12,11.2,31.7,31.1],[.009,.002,-.036,.004],
  ]);
  const wins=c=>Array.from(showdownRates('Ks7s2s9c',c,['6d5s','4s3s']),p=>round(44*p));
  assert.deepEqual(wins('Ad8d'),[28,0]);
  assert.deepEqual(wins('As8d'),[37,7]);
  assert.equal(prior('ace',20,'As8d').mass,0);
  assert.equal(replyEquity(response('ace',20),'As8d'),null);
  for(const d of [20,30,50]){
    assert.equal(round(prior('ace',d,'Ad8d').mass),{20:.055,30:.019,50:.035}[d]);
    independent(response('ace',d),'Ad8d');
    if(d>20)independent(response('ace',d),'As8d');
  }
});

test('after a flop lead the nut club changes the sign of calling the jam, not every raise',()=>{
  assert.deepEqual(rows('aces'),[
    [18.3,98.7,82,74.9],[53.4,40.3,67.3,55.8],[100,1.4,100,84.2],
    [34.7,28.4,47.2],[.005,.008,.322,.139],
  ]);
  for(const c of ['AsAh','AhAc']){
    const r=independent(response('aces',20),c);
    const jam=r.actions.find(a=>a.code==='RAI');
    const withClub=c==='AhAc';
    assert.equal(round(jam.equity*41.5-14.4),withClub?5.181:-2.604);
    const wins=Array.from(showdownRates('7d6c5c9c',c,['4c3h','Jc6d','8c7c']),p=>round(44*p));
    assert.deepEqual(wins,withClub?[9.5,37.5,0]:[1.5,28.5,0]);
    assert.ok(Math.abs(jam.equity-r.raise.equity)>.01);
    independent(response('aces',30),c);
  }
});

test('after a flop check-call, do not merge the two raise sizes or invent the missing club ace',()=>{
  assert.deepEqual(rows('straight'),[
    [25.5,13.1,11.6],[82.5,74.7,74.2],[50.9,38.4,64.4,52.5],
    [96.5,58.5,28],[.01,.008,.059,.044],
  ]);
  const turn=nodes[response('straight',20)].parent;
  assert.equal(jointDeal(turn)[0].rows.some(row=>row.combo==='Ac8d'),false);
  assert.equal(replyEquity(response('straight',20),'Ac8d'),null);
  const wins=c=>Array.from(showdownRates('7d6c5c9c',c,['8c5d','Td8c','7c2c']),p=>round(44*p));
  assert.deepEqual(wins('Ad8d'),[17.5,1,0]);
  assert.deepEqual(wins('Ac8d'),[25,8,6]);
  assert.throws(()=>showdownRates('7d6c5c9c','Ac8d',['Ac3h']));
  for(const d of [20,30,50]){
    independent(response('straight',d),'Ad8d');
    if(d>20)independent(response('straight',d),'Ac8d');
  }
});
