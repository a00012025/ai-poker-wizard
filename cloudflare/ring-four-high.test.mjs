import assert from 'node:assert/strict';
import test from 'node:test';
import {ringFourHigh} from './study/content/flop/ring-four-high.js';
import {lessonStudy} from './study/lesson-study.js';
import {actionColors} from './study/action-colors.js';
import {chartColor} from './study/chart-color.js';
import {riverData} from './study/river-study.js';
import {riverOutcomes,showdownRates} from './study/runout.js';
import {handClass} from './study/hand-classes.js';
import {boardText} from './study/notation.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import suits from './study/suit-decisions.json' with {type:'json'};

const pair=board=>[35,40].map(d=>'f'+d+'-sb-bb-'+board);
const kings=pair('AhKh8h'),kk='KsKd',ak='AsKs',aces='AdAc';
const hand=id=>boardText(nodes[id].board);
const sum=rows=>rows.reduce((s,[,w])=>s+w,0);
function legal(id,seat,hero=''){
  return JSON.parse(deals[id].players[seat].rows)
    .filter(([c])=>!hero||new Set((c+hero).match(/../g)).size===4);
}
function rate(id,h,code,ev=false){
  const {actions,rows}=suits[id],i=actions.indexOf(code);
  const row=JSON.parse(rows).find(([combo])=>combo===h);
  assert.ok(row&&i>=0&&row[1]>0,id+' '+h+' '+code);
  return ev?row[3+actions.length+i]/100000:row[3+i]/1000;
}
function share(id,h,select=()=>true){
  const other=nodes[id].actor==='SB'?'BB':'SB';
  const range=legal(id,other,h).filter(([c])=>select(handClass(c)));
  const points=showdownRates(nodes[id].board,h,range.map(([c])=>c));
  return +(100*range.reduce((s,[,w],i)=>s+w*points[i],0)/sum(range)).toFixed(2);
}
function lesson(slug,id,hero,refs){
  const found=ringFourHigh.find(l=>l.id==='ring-four-high-'+slug);
  assert.ok(found,'missing lesson '+slug);
  const {controls}=lessonStudy(found);
  assert.deepEqual([controls.nodeIds[0],controls.holding,controls.examples[0]],[id,hero,handClass(hero)]);
  assert.ok(found.intro.includes(hand(id))&&found.intro.includes(boardText(hero)));
  for(const key of refs)assert.ok(controls.nodeIds.includes(key),key);
  for(const [i,key] of controls.nodeIds.entries())assert.ok(nodes[key].hands[controls.examples[i]]?.reach>0,key);
  return found;
}
const values=l=>l.sections.map(s=>s.chart.rows.map(([,v])=>v));
const frequencies=(l,i)=>l.sections[i].chart.rows.map((_,k)=>chartColor(l.sections[i].chart,k));
const results=rows=>[1,0,-1].map(w=>rows.filter(r=>r[1]===w).length);

test('AK8 removes all two-heart holdings but leaves one or three AA combinations',()=>{
  const l=lesson('king',kings[1],kk,kings),v=values(l);
  assert.equal(l.matchup.family,'mono');
  for(const id of kings)for(const seat of ['SB','BB']){
    assert.ok(legal(id,seat).every(([c])=>c[1]!=='h'||c[3]!=='h'));
  }
  assert.deepEqual(v[0],kings.flatMap(id=>[kk,ak].map(h=>share(id,h))));
  assert.deepEqual(v[0],[81,78.42,74.96,76.12]);
  assert.deepEqual(v[1],kings.flatMap(id=>[kk,ak].map(h=>{
    const aa=legal(id,'BB',h).filter(([c])=>handClass(c)==='AA');
    assert.equal(aa.length,h===kk?3:1);
    return +sum(aa).toFixed(3);
  })));
  assert.deepEqual(v[1],[.978,.326,2.898,.966]);
  assert.deepEqual(v[3],[kk,ak].flatMap(h=>[share(kings[1],h),share(kings[1],h,key=>key!=='AA')]));
  assert.deepEqual(v[3],[74.96,86.48,76.12,80.59]);
});

test('against AA, the last king wins outright for one hand and the other hand needs both kings',()=>{
  const l=lesson('king',kings[1],kk,kings);
  const {board,hands,games}=riverData(l.sections[2].riverStudy);
  assert.equal(board,'AhKh8hKc');
  assert.deepEqual(hands,[[kk,ak],[aces]]);
  assert.deepEqual(values(l)[2],[6.62,2.37,97.73,2.27]);
  assert.deepEqual(games.map(([r])=>results(r)),[[43,0,1],[1,0,43]]);
  assert.equal(games[0][0].find(r=>r[1]===-1)[0],'As');
  assert.equal(games[1][0].find(r=>r[1]===1)[0],'Kd');
});

test('AK8 uses each actual ten-percent sizing and does not infer the cost of jamming from frequency',()=>{
  const id=kings[1],l=lesson('king',id,kk,kings),v=values(l);
  assert.deepEqual(v[4],[kk,ak].flatMap(h=>['X','R3.5'].map(code=>rate(id,h,code))));
  assert.deepEqual(frequencies(l,4),['call','raise','call','raise'].map(c=>actionColors[c]));
  assert.deepEqual(v[5],kings.flatMap((k,i)=>[kk,ak].map(h=>
    +(rate(k,h,i?'R3.5':'R3.1',true)-rate(k,h,'RAI',true)).toFixed(3))));
  assert.deepEqual(v[5],[.038,.032,.696,.017]);
});

const highPair=pair('AdAc8h'),smallBoat='8s8c',bigBoat='As8d';
const acesAndEights=[smallBoat,ak];
const boatLesson=()=>lesson('boat',highPair[1],smallBoat,highPair);

test('AA8 leaves a single pair of aces against 88 and none against AK, even after removing quads the ordering holds',()=>{
  const l=boatLesson(),v=values(l),id=highPair[1];
  assert.equal(l.matchup.family,'pairHigh');
  assert.deepEqual(v[0],highPair.flatMap(k=>acesAndEights.map(h=>share(k,h))));
  assert.deepEqual(v[0],[82.4,92.55,82.23,93.41]);
  assert.deepEqual(v[1],[k=>k==='AA',k=>k[0]==='A'&&k!=='AA'].flatMap(keep=>acesAndEights.map(h=>
    +sum(legal(id,'BB',h).filter(([c])=>keep(handClass(c)))).toFixed(3))));
  assert.deepEqual(v[1],[.966,0,4.56,2.28]);
  assert.deepEqual(acesAndEights.map(h=>share(id,h,k=>k!=='AA')),[87.12,93.41]);
  assert.deepEqual(v[2],[k=>k[0]==='A'&&k!=='AA',k=>k[0]!=='A']
    .flatMap(keep=>acesAndEights.map(h=>share(id,h,keep))));
  assert.deepEqual(v[2],[77.07,79.38,91.04,95.99]);
});

test('an AA8 holder with an ace can win the kicker battle or chop when the board pairs again',()=>{
  const l=boatLesson(),{board,hands,games}=riverData(l.sections[3].riverStudy);
  assert.equal(board,'AdAc8h2c');
  assert.deepEqual(hands,[[smallBoat,ak,bigBoat],['Ah9d','9s9d']]);
  for(const [i,h] of hands[0].entries()){
    const range=legal(highPair[1],'BB',h);
    for(const other of hands[1])assert.ok(range.some(([c])=>c===other));
    assert.deepEqual(results(games[i][0]),[[37,0,7],[35,6,3],[39,2,3]][i]);
  }
  const outcome=(k,river)=>games.map(g=>g[k].find(([card])=>card===river)[1]);
  assert.deepEqual(outcome(0,'2d'),[-1,0,1]);
  assert.deepEqual(outcome(1,'Ah'),[-1,1,1]);
  assert.deepEqual(values(l)[3],[84.09,86.36,90.91]);
});

test('changing the jack in AJ changes AK versus trips by 36 runouts without affecting a flopped full house',()=>{
  const id=highPair[1],v=values(boatLesson());
  for(const h of acesAndEights){
    const q=legal(id,'BB',h);
    for(const other of ['AhJd','AhJh'])assert.ok(q.some(([c])=>c===other));
  }
  assert.deepEqual(v[4],['AhJd','AhJh'].flatMap(other=>acesAndEights.map(h=>
    +(showdownRates('AdAc8h',h,[other])[0]*100).toFixed(2))));
  assert.deepEqual(v[4],[77.07,79.55,77.07,75.91]);
});

test('an exact zero check at 35bb and a very rare check at 40bb both require the SB initial action',()=>{
  const l=boatLesson(),v=values(l),id=highPair[1];
  assert.deepEqual(highPair.map(k=>nodes[k].actions.find(a=>a.code==='X').freq),[0,.000081]);
  assert.ok(!l.nodeIds.some(k=>highPair.some(i=>k===i+'-X')));
  const sizes=[smallBoat,ak,bigBoat,'As9d'];
  assert.deepEqual(v[5],sizes.map(h=>rate(id,h,'R8.75')));
  assert.deepEqual(v[6],sizes.map(h=>+(rate(id,h,'R3.5',true)-rate(id,h,'R8.75',true)).toFixed(3)));
  assert.deepEqual(v[6],[.254,.004,.514,.013]);
});

const checked=kings[1]+'-X',aq='AsQs',aj='AsJs',kickers=[aq,aj];
const bbLesson=()=>lesson('kicker',checked,aq,[kings[1]]);
const isExtra=c=>handClass(c)==='QQ'&&c.includes('Qs');

test('the 40bb BB responds to an actual check with two legal hands that see the same strong traps but different QQ',()=>{
  const l=bbLesson(),v=values(l);
  assert.equal(nodes[checked].actor,'BB');
  assert.equal(nodes[checked].parent,kings[1]);
  assert.deepEqual(v[0],kickers.flatMap(h=>[kings[1],checked].map(id=>
    +(100*legal(id,'BB').find(([c])=>c===h)[2]).toFixed(2))));
  assert.deepEqual(v[0],[53.56,54.96,55.12,59.83]);
  const shared=kickers.map(h=>legal(checked,'SB',h).filter(([c])=>!c.includes('Qs')&&!c.includes('Js')));
  assert.deepEqual(shared[0],shared[1]);
  assert.equal(+sum(shared[0]).toFixed(4),4.1615);
  assert.deepEqual(v[1],[54.74,53.88,54.96,59.83]);
  const ranges=kickers.map(h=>legal(checked,'SB',h));
  assert.deepEqual(ranges.map(r=>+sum(r).toFixed(3)),[4.197,5.159]);
  assert.deepEqual(ranges.map(r=>+(100*sum(r.filter(([c])=>handClass(c)==='KK'))/sum(r)).toFixed(2)),[24.1,19.61]);
  const extra=legal(checked,'SB',aj).filter(([c])=>isExtra(c));
  assert.equal(extra.length,3);
  assert.equal(+(100*sum(extra)/sum(ranges[1])).toFixed(2),18.14);
  assert.deepEqual(v[2],['QsQc','QsQd','QsQh'].map(c=>{
    const before=legal(kings[1],'SB').find(([h])=>h===c)[1];
    const mass=before*rate(kings[1],c,'X')/100;
    assert.ok(Math.abs(extra.find(([h])=>h===c)[1]-mass)<1e-7);
    return +mass.toFixed(3);
  }));
  assert.deepEqual(v[2],[.403,.403,.13]);
});

test('a queen kicker takes out one set out against both suits of QQ but also removes three weaker QQ checks',()=>{
  const l=bbLesson(),v=values(l),{board,games}=riverData(l.sections[3].riverStudy);
  assert.equal(board,'AhKh8h2c');
  assert.deepEqual(games.map(g=>g.map(results)),[[[43,0,1],[34,0,10]],[[42,0,2],[33,0,11]]]);
  assert.deepEqual(v[3],[97.73,95.45,77.27,75]);
  const legalRange=legal(checked,'SB',aj);
  const extra=legalRange.filter(([h])=>isExtra(h));
  const pocket=showdownRates('AhKh8h',aj,extra.map(([h])=>h));
  assert.equal(+(100*extra.reduce((s,[,w],i)=>s+w*pocket[i],0)/sum(extra)).toFixed(2),84.96);
  const after=legalRange.filter(([h])=>!isExtra(h));
  const eq=showdownRates('AhKh8h',aj,after.map(([h])=>h));
  const share=after.reduce((s,[,w],i)=>s+w*eq[i],0)/sum(after);
  assert.deepEqual(v[4],[54.96,+(100*share).toFixed(2),59.83]);
  assert.deepEqual(v[4],[54.96,54.27,59.83]);
});

test('jamming the better kicker after a check gives up more than a blind versus the small bet',()=>{
  const l=bbLesson(),v=values(l);
  assert.deepEqual(v[5],kickers.flatMap((h,i)=>(i?['X','R3.5','RAI']:['X','R3.5']).map(code=>rate(checked,h,code))));
  assert.deepEqual(frequencies(l,5),['call','raise','call','raise','jam'].map(c=>actionColors[c]));
  assert.deepEqual(v[6],kickers.flatMap(h=>['X','RAI'].map(code=>
    +(rate(checked,h,'R3.5',true)-rate(checked,h,code,true)).toFixed(3))));
  assert.deepEqual(v[6],[.033,1.116,.01,.012]);
});

test('a fourth board heart can force a chop against AA yet kills a broadway out against the red queen',()=>{
  const cards=(turn,hero,villain,score)=>riverOutcomes('AhKh8h'+turn,hero,villain)
    .filter(r=>r.result===score).map(r=>r.card).sort();
  assert.deepEqual(cards('Qh',kk,aces,1),['Kc']);
  assert.deepEqual(cards('Qh',ak,aces,1),[]);
  for(const h of [kk,ak]){
    const ties=cards('Qh',h,aces,0);
    assert.equal(ties.length,9);
    assert.ok(ties.every(c=>c.endsWith('h')));
  }
  assert.deepEqual(cards('Qd',aq,'QhQc',1),['Ac','Ad']);
  assert.deepEqual(cards('Qd',aj,'QhQc',1),['Tc','Td','Ts']);
});
