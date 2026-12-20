import test from 'node:test';
import assert from 'node:assert/strict';
import deals from './study/deals.json' with {type:'json'};
import source from './study/suit-decisions.json' with {type:'json'};
import {lessonEquity} from './study/equity-lines.js';

const aces=['hj-Ad6s2h-X-X-9c','hj3-Ad6s2h-X-X-9c'];
const barrels=['hj-Ad6s2h-X-vs-R1p35-C-9c-X','hj3-Ad6s2h-X-vs-R1p5-C-9c-X'];
const first=['hj-7d6c5c-X-vs-R2p2-C-9c','hj3-7d6c5c-X-vs-R3p8-C-9c'];
const last=first.map(id=>id+'-X');
const read=id=>JSON.parse(source[id].rows);
const round=(x,d=2)=>+x.toFixed(d);
const mass=rows=>rows.reduce((v,[,w])=>v+w,0);
const share=(rows,fn)=>round(100*mass(rows.filter(([c])=>fn(c)))/mass(rows));
const sameSuit=c=>c[1]==='c'&&c[3]==='c';
const straight=c=>!sameSuit(c)&&(c.includes('8')||c[0]+c[2]==='43');

function range(id,seat,held){
  const blocker=held.match(/../g);
  return JSON.parse(deals[id].players[seat].rows).filter(([c])=>blocker.every(card=>!c.includes(card)));
}

function move(id,c,code){
  const {actions}=source[id],i=actions.indexOf(code);
  const [,,eq,...values]=read(id).find(([combo])=>combo===c);
  assert.notEqual(i,-1);
  return {eq:eq/10,rate:values[i]/1000,ev:values[i+actions.length]/100000};
}

async function chapters(){
  return (await import('./study/content/turn/hijack-turn-lessons.js')).hijackTurnLessons;
}
async function numbers(key){
  const l=(await chapters()).find(l=>l.id==='hijack-turn-'+key);
  return l.sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('deep links retain the actual role and live physical hand, with both flop lines at both preflop prices',async()=>{
  const lessons=await chapters(),ids=new Set();
  for(const [name,id,combo,focus,side] of [
    ['queen-high',aces[1],'QdTd','QTs','1'],['jam',first[1],'AhJc','AJo','1'],['flush',last[1],'Kc7c','K7s','0']
  ]){
    const l=lessons.find(l=>l.id==='hijack-turn-'+name);
    assert.deepEqual(lessonEquity(l),[id,focus,'80','curve',side,combo]);
    assert.equal(l.nodeIds[0],id);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.ok(read(id).some(([c])=>c===combo));
    for(const k of l.nodeIds){
      ids.add(k);
      assert.equal(deals[k].depth,30);
      assert.deepEqual(Object.keys(deals[k].players).sort(),['BTN','HJ']);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([name,n])=>name&&Number.isFinite(n)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
  for(const b of ['hj-Ad6s2h','hj3-Ad6s2h','hj-7d6c5c','hj3-7d6c5c']){
    for(const id of [b+'-X-X-9c',b+'-X-X-9c-X'])assert.ok(ids.has(id),id);
  }
  for(const id of [...first,...barrels.map(k=>k.slice(0,-2))]){
    assert.ok(ids.has(id)&&ids.has(id+'-X'),id);
  }
});

test('A62 flat and 3bet have similar overall checks but different opponents for QT, including the sub-0.5% tail',async()=>{
  const [checks,flop,composition,ev,follow]=await numbers('queen-high');
  assert.deepEqual(checks,[67.24,66.62,.8,99]);
  assert.deepEqual(flop,[89,27.5,81,3.5]);
  const ranges=aces.map(id=>range(id,'BTN','QdTd'));
  const big=c=>['AA','KK','QQ'].includes(c[0]+c[2]);
  const king=c=>c[0]==='K'&&!'K962'.includes(c[2]);
  assert.deepEqual(composition,[...ranges.map(r=>share(r,big)),...ranges.map(r=>share(r,king))]);
  assert.deepEqual(composition,[5.51,50.47,31.08,16.91]);
  assert.deepEqual(ranges.map(rows=>round(mass(rows))),[96.23,1.63]);
  assert.equal(share(ranges[1].filter(([,w])=>w>=.005),big),55.54);
  assert.deepEqual(ev,[.023,.016,-.872,.225]);
  assert.deepEqual(follow,[15.83,32.1,30.8,22.37]);
  assert.deepEqual(barrels.map(id=>move(id,'KdTh','X').rate),[98,.8]);
});

test('the price of bluffing and the price of calling use different pots and both subtract the actual flop bet',async()=>{
  const [price]=await numbers('jam');
  const bets=[2.2,3.8];
  const invested=[2.1,6.3].map((x,i)=>x+bets[i]);
  const foldNeeded=invested.map(x=>round(100*(30-x)/(2.5+2*x+30-x)));
  const callNeeded=invested.map(x=>round(100*(30-x)/62.5));
  assert.deepEqual(price,[...foldNeeded,...callNeeded]);
  assert.deepEqual(price,[69.84,46.71,41.12,31.84]);
});

test('jam composition uses reach times action, separates the straight flush, and counts small fractions of mixed hands',async()=>{
  const [,groups,choices]=await numbers('jam');
  const id=first[1],i=source[id].actions.indexOf('RAI');
  const rows=read(id).map(([c,w,,...values])=>[c,w*values[i]/100000]);
  const buckets=[0,0,0,0,0];
  for(const [c,w] of rows){
    const pair=c[0]===c[2];
    const group=sameSuit(c)?4:straight(c)?1:pair&&'9765'.includes(c[0])?2:
      !pair&&!/[56789]/.test(c)&&c.includes('c')?0:3;
    buckets[group]+=w;
  }
  assert.deepEqual(groups,buckets.map(x=>round(x)));
  assert.deepEqual(groups,[4.53,4.46,1.59,.78,0]);
  assert.deepEqual(choices,[90.1,85.3,0,0,0]);
  const missing=mass(JSON.parse(deals[id].players.HJ.rows))-mass(read(id));
  assert.ok(missing>0&&missing<.017);
  assert.equal(move(id,'8c7c','X').eq,100);
  for(const c of ['Ah8h','Kh8h']){
    assert.equal(round(mass(range(id,'BTN',c).filter(([hand])=>sameSuit(hand))),4),.5273);
  }
});

test('the queen of clubs kills AJ flush outs only when its club is the jack',async()=>{
  const [,,,showdown,changes]=await numbers('jam');
  // Fixed overpair, 44 legal rivers. A board straight chops only when
  // neither player made a flush. Win = 1 pot, split = 1/2 pot.
  assert.deepEqual(showdown,[12.5,13.5,3.5,12.5].map(points=>round(100*points/44)));
  const difference=(id,c)=>round(move(id,c,'RAI').ev-move(id,c,'X').ev,3);
  assert.deepEqual(changes,first.flatMap(id=>['AhJc','AcJh'].map(c=>difference(id,c))));
  assert.deepEqual(changes,[-1.077,-1.285,.027,.023]);
});

test('K7 follows physical flop frequency, then counts the straights that survive the first turn decision',async()=>{
  const [frequency,straights,duels]=await numbers('flush');
  assert.deepEqual(frequency,[0,92.9,0,81.8]);
  const start=first.map(id=>id.split('-vs-')[0]);
  const reach=start.map((id,i)=>move(id,'Kc7c',i?'R3.8':'R2.2').rate/100*read(id).find(([c])=>c==='Kc7c')[1]);
  assert.deepEqual(reach.map(x=>round(x,4)),[.2774,.0421]);
  assert.deepEqual(straights,first.flatMap((id,i)=>[id,last[i]]).map(k=>round(mass(range(k,'HJ','Kc7c').filter(([c])=>straight(c))))));
  assert.deepEqual(straights,[17,15.06,9.47,4.63]);
  assert.deepEqual(duels,[0,round(100/44),round(3500/44),100]);
  assert.equal(move(last[1],'Kc7c','X').eq,94.2);
});

test('conditional losses use every legal opponent in the denominator, with 7c removing one board-pairing card',async()=>{
  const [,,,losses,river]=await numbers('flush');
  const rows=last.map(id=>range(id,'HJ','Kc7c'));
  // An ace-high flush loses to K7cc only on 8c, if still available.
  // Each flopped or turned set has nine cards for quads or a full house.
  const contribution=fn=>rows.map(group=>round(100*group.reduce((s,[c,w])=>s+w*fn(c),0)/(44*mass(group))));
  const flush=contribution(c=>sameSuit(c)&&c.includes('Ac')?(c.includes('8c')?44:43):0);
  const sets=contribution(c=>c[0]===c[2]&&'7659'.includes(c[0])?9:0);
  assert.deepEqual(losses,[...flush,...sets]);
  assert.deepEqual(losses,[3.83,2.95,.37,1.46]);
  assert.deepEqual(river,[231.53,119.84,87.67,41.64]);
});
