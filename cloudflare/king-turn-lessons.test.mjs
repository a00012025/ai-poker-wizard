import assert from 'node:assert/strict';
import test from 'node:test';
import deals from './study/deals.json' with {type:'json'};
import hands from './study/suit-decisions.json' with {type:'json'};
import {lessonEquity} from './study/equity-lines.js';
import {matching} from './study/learning.js';
import nodes from './study/data.js';
import {showdownRates} from './study/runout.js';

const dry='Ks7d2h',mono='Ks7s2s',depths=[20,30,50];
const flop=(i,board)=>'c'+depths[i]+'-BTN-'+board;
const facing=(i,board)=>flop(i,board)+'-X-vs-R'+['1p1','1p15','1p2'][i];
const check=(i,board)=>flop(i,board)+'-X-X-9c';
const call=(i,board)=>facing(i,board)+'-C-9c';
const last=(i,board)=>call(i,board)+'-X';
const round=(x,d=2)=>+x.toFixed(d);
const mass=rows=>rows.reduce((a,[,w])=>a+w,0);
const share=(rows,keep)=>round(100*mass(rows.filter(([c])=>keep(c)))/mass(rows));
function live(id,seat,hero){
  const cards=hero.match(/../g);
  return JSON.parse(deals[id].players[seat].rows).filter(([c])=>!cards.some(x=>c.includes(x)));
}
function action(id,combo,code){
  const {actions,rows}=hands[id],i=actions.indexOf(code);
  assert.ok(i>=0,code+' at '+id);
  const [,,eq,...rates]=JSON.parse(rows).find(([c])=>c===combo);
  return {eq:eq/10,freq:rates[i]/1000,ev:rates[i+actions.length]/100000};
}
const bet=(id,c)=>round(100-action(id,c,'X').freq);
const diff=(id,c,code)=>round(action(id,c,code).ev-action(id,c,'X').ev,3);
async function lesson(key){
  const {kingTurnLessons}=await import('./study/content/turn/king-turn-lessons.js');
  return kingTurnLessons.find(l=>l.id==='king-turn-'+key);
}
async function values(key){
  return (await lesson(key)).sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('board search distinguishes the probe, stack geometry and flush draw lessons by seat and topic',async()=>{
  for(const [key,query,position] of [
    ['value','K72 SPR 暗三條','BTN'],
    ['eight','K72 彩虹面 超池 T8','BB'],
    ['spade','K72 同花面 同花聽牌 TT','BTN']
  ]){
    assert.ok(matching(await lesson(key),nodes,{position,depth:'30',mode:'ChipEV',query}),query);
  }
});

test('each K72 turn tool opens the acting seat with the correct price, suit and original flop history',async()=>{
  const all=new Set();
  for(const [name,anchor,combo,hand,side] of [
    ['eight',check(1,dry),'Th8c','T8o','1'],
    ['value',last(2,dry),'7h7c','77','0'],
    ['spade',last(1,mono),'ThTd','TT','0']
  ]){
    const l=await lesson(name);
    assert.deepEqual(lessonEquity(l),[anchor,hand,'80','curve',side,combo]);
    assert.equal(l.nodeIds[0],anchor);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.ok(action(anchor,combo,'X').eq>0);
    for(const id of l.nodeIds){
      assert.deepEqual(Object.keys(deals[id].players).sort(),['BB','BTN']);
      all.add(id);
    }
    for(const {paragraphs,chart} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([label,n])=>label&&Number.isFinite(n)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
  for(const board of [dry,mono])for(const i of depths.keys()){
    for(const id of [check(i,board),call(i,board)]){
      assert.ok(all.has(id)&&all.has(id+'-X'),id);
    }
  }
});

test('the T8 comparison uses the one-fifth pot line and keeps the conditional flop call separate from prior reach',async()=>{
  const [turn,flopCalls,,,monoBets]=await values('eight');
  const t='Th8c',ids=[check(1,dry),call(1,dry)];
  assert.deepEqual(turn,[...ids.map(id=>action(id,t,'X').eq),...ids.map(id=>bet(id,t))]);
  assert.deepEqual(turn,[28.3,27.8,100,.6]);
  assert.deepEqual(flopCalls,depths.map((_,i)=>action(facing(i,dry),t,'C').freq));
  assert.deepEqual(flopCalls,[3.2,4.1,29.5]);
  const before=live(facing(2,dry),'BB','AsQc').find(([c])=>c===t)[1];
  assert.equal(round(before*flopCalls[2]/100,4),.2242);
  assert.equal(round(live(call(2,dry),'BB','AsQc').find(([c])=>c===t)[1],4),.2242);
  assert.deepEqual(monoBets,depths.map((_,i)=>bet(call(i,mono),'Ts8c')));
  assert.deepEqual(monoBets,[8,21.5,3.1]);
  assert.deepEqual(depths.map((_,i)=>bet(check(i,mono),'Ts8c')),[53.5,99.8,75]);
  assert.equal(action(facing(1,mono),t,'C').freq,0);
  assert.equal(action(facing(1,mono),'Ts8c','C').freq,66.1);
});

test('a premium hand still counts below 0.5%, and pure air cannot substitute for the open-ended draw',async()=>{
  const [,,shape,gains]=await values('eight');
  const ranges=[check(1,dry),call(1,dry)].map(id=>live(id,'BTN','Th8c'));
  const high=c=>c[0]==='Q'&&!['K','Q','9','7','2'].includes(c[2]);
  const strong=c=>['KJ','KQ','AK','AA'].includes(c[0]+c[2]);
  assert.deepEqual(shape,[...ranges.map(r=>share(r,high)),...ranges.map(r=>share(r,strong))]);
  assert.deepEqual(shape,[21.92,10.21,.31,9.02]);
  assert.equal(share(ranges[0].filter(([,w])=>w>=.005),strong),.1);
  assert.deepEqual(gains,['KcTh','Th8c','9s8h','6s4s'].map(c=>diff(check(1,dry),c,'R7.1')));
  assert.deepEqual(gains,[.089,.18,-.23,-.225]);
});

test('the same probe can be frequent at every depth while using different overbet prices',()=>{
  const ids=depths.map((_,i)=>check(i,dry));
  assert.deepEqual(ids.map(id=>bet(id,'Th8c')),[100,100,100]);
  const prices=[['R6.9','R11'],['R7.1','R11.4'],['R7.6','R12.2']];
  assert.deepEqual(ids.map((id,i)=>round(prices[i].reduce((s,k)=>s+action(id,'Th8c',k).freq,0))),
    [52.1,99.7,98]);
  assert.deepEqual(depths.map((_,i)=>bet(call(i,dry),'Th8c')),[.5,.6,0]);
});

test('river examples use opponents that actually passed both earlier actions and count only clean wins',()=>{
  for(const [id,hero,opponents,outs] of [
    [check(1,dry),'Th8c',['6s6c','QsQh','Qd8d','KdJd'],[12,8,11,7]],
    [last(1,mono),'ThTd',['JhTs','Kd4s','QsJh'],[27,1,29]],
    [last(1,mono),'9d6d',['JhTs','Td5s','Th5s'],[24,33,33]]
  ]){
    const other=live(id,id===check(1,dry)?'BTN':'BB',hero);
    for(const c of opponents)assert.ok(other.some(([x,w])=>x===c&&w>0),c);
    assert.deepEqual(Array.from(showdownRates(deals[id].board,hero,opponents),x=>round(x*44)),outs);
  }
});

test('the weakest K and a set cross over with depth, using the correct stacks behind before and after a call',async()=>{
  const [checks,spr,targets,gains,kings]=await values('value');
  const ids=[last(0,dry),last(2,dry)];
  assert.deepEqual(checks,['7h7c','Kc3c'].flatMap(c=>ids.map(id=>action(id,c,'X').freq)));
  assert.deepEqual(checks,[99.4,0,0,99.2]);
  const left=[20-2-1.1,30-2.1-1.15,50-2.3-1.2],pot=[7.7,8,8.5];
  assert.deepEqual(spr,[...left.map((x,i)=>round(x/pot[i])),
    round((left[0]-6.4)/(pot[0]+12.8)),round((left[2]-10.6)/(pot[2]+21.2))]);
  const pair=(id,c,r)=>share(live(id,'BB',c),x=>x.includes(r)&&!/[K972].*[K972]/.test(x));
  assert.deepEqual(targets,['Kc3c','7h7c'].map(c=>pair(ids[0],c,'7')).concat(
    ['Kc3c','7h7c'].map(c=>pair(ids[1],c,'K'))));
  assert.deepEqual(targets,[22.68,8.68,8.01,13.58]);
  assert.deepEqual(gains,['7h7c','Kc3c'].flatMap(c=>ids.map((id,i)=>diff(id,c,i?'R7.05':'R6.4'))));
  assert.deepEqual(gains,[-.522,.263,.082,-.109]);
  assert.equal(diff(ids[1],'KcQc','R7.05'),.229);
  assert.deepEqual(kings,[...depths.map((_,i)=>bet(check(i,dry)+'-X','KhKd')),bet(last(1,dry),'KhKd')]);
  assert.deepEqual(kings,[98.8,100,100,7.8]);
});

test('a single spade changes the price of a free river differently against top pair and a higher flush draw',async()=>{
  const [bets,shape,showdown,ev,depth]=await values('spade');
  const ids=[check(1,mono)+'-X',last(1,mono)];
  assert.deepEqual(bets,['ThTd','9d6d'].flatMap(c=>ids.map(id=>bet(id,c))));
  assert.deepEqual(bets,[97.8,15.7,10.6,99.4]);
  const ranges=ids.map(id=>live(id,'BB','ThTd'));
  const naked=c=>!/[K972s]/.test(c)&&c[0]!==c[2];
  const draw=c=>c.split('s').length===2;
  assert.deepEqual(shape,[...ranges.map(r=>share(r,naked)),...ranges.map(r=>share(r,draw))]);
  assert.deepEqual(shape,[37.33,7.3,25.66,44.16]);
  for(const c of ['Kd4s','QsJh'])assert.ok(ranges[1].some(([x,w])=>x===c&&w>.8));
  // vs Kd4s the lone non-spade ten becomes two tens plus eight live spades.
  // vs QsJh, blocking a spade releases a ten for the opponent's straight.
  assert.deepEqual(showdown,[1,2+8,44-(9+5+1),44-(8+5+2)].map(n=>round(n*100/44)));
  assert.deepEqual(ev,['ThTd','9d6d'].flatMap(c=>['R2.65','R6.65'].map(code=>diff(ids[1],c,code))));
  assert.deepEqual(ev,[-.005,-.346,.007,-.352]);
  assert.deepEqual(depth,[...depths.map((_,i)=>bet(last(i,mono),'ThTd')),
    ...[0,2].map(i=>bet(check(i,mono)+'-X','ThTd'))]);
  assert.deepEqual(depth,[25.9,15.7,9.2,99.9,93.6]);
  assert.deepEqual([last(2,mono),check(2,mono)+'-X'].map(id=>bet(id,'9d6d')),[71.3,6.6]);
  assert.equal(bet(last(2,mono),'TsTh'),42.3);
});
