import {test} from 'node:test';
import assert from 'node:assert/strict';
import {equityCourse} from './study/content/flop/equity-course.js';
import equity from './study/equity.json' with {type:'json'};
import nodes from './study/data.js';
import {gap,pct} from './study/frequency.js';
import {suitDecision} from './study/suit-decisions.js';
import {showdownRates} from './study/runout.js';
import {boardText} from './study/notation.js';

const lesson=id=>equityCourse.find(l=>l.id==='equity-'+id);
const values=id=>lesson(id).sections.map(s=>s.chart.rows.map(row=>row[1]));
const colors=id=>lesson(id).sections.map(s=>s.chart.colors);

test('each example opens the matching heads-up ChipEV decision with the hand still in range',()=>{
  const examples=[
    ['middle','xx-2h-X','BTN','A6o'],['blinds','iso-7d6c5c-X','BB','A7o'],
    ['cold','hj3-Ad6s2h-X','BTN','KQo'],['draw','c30-LJ-Ad6s2h-XB','BB','54s'],
    ['depth','c30-BTN-7d6c5c-XB','BB','87s'],['four','f80-co-btn-7d6c5c-9c','CO','AKs']
  ];
  assert.equal(equityCourse.length,examples.length);
  const notes=new Set();
  for(const [id,hero,actor,hand] of examples){
    const article=lesson(id);
    assert.deepEqual([article.spectrum,article.nodeIds[0],article.focus],[hero,hero,hand]);
    assert.ok(nodes[hero].actor===actor&&nodes[hero].hands[hand]?.reach>0,id);
    for(const k of article.nodeIds){
      const spot=equity[k];
      assert.equal(spot.mode,'ChipEV',k);
      assert.equal(Object.keys(spot.players).length,2,k);
      assert.equal(spot.board,nodes[k].board,k);
      assert.deepEqual(spot.line,nodes[k].line,k);
    }
    for(const {paragraphs,chart} of article.sections){
      assert.ok(paragraphs[chart.after??0]&&chart.label&&chart.insight&&!notes.has(chart.insight),id);
      notes.add(chart.insight);
    }
  }
});

test('turn checks filter three different ranges before BTN chooses an action with A6o',()=>{
  const ids=['xx-2h','c30-BTN-7d6c5c2h','xr-2h'];
  assert.deepEqual(ids.map(id=>equity[id].line[1]),['X-X','X-R1.9-C','X-R1.9-R7.1-C']);
  assert.deepEqual(ids.map(id=>equity[id].players.BTN.rows.find(([c])=>c==='Ac6d')[1]),[69,66,44]);
  assert.deepEqual(values('middle'),[[30.1,98.4,35.4],[79,66,60],[0.21,4.12,0.37],[93.6,91.1,63.5]]);
  assert.deepEqual(ids.map((id,i)=>+gap(id+'-X','A6o',['R7.1','R7.9','RAI'][i],'X').toFixed(2)),[0.12,-0.82,0.22]);
  assert.equal(+gap('xx-2h-X','A6o','R4.75','R7.1').toFixed(2),0.01);
  assert.ok(equity['xr-2h-X'].players.BB.rows.some(([c])=>c==='KcTd'));
  assert.deepEqual(colors('middle'),['call',null,'call',['raise','call','jam']]);
});

test('blind battle compares two eight-blind pots only after including the unraised baseline',()=>{
  assert.deepEqual(values('blinds'),[[100,78.5,64.9],[64,62,63],[0.88,0.22,5.79,4.35],[66.2,0.1,5.2,64.6]]);
  assert.deepEqual(['iso','c30-SB'].map(id=>+gap(id+'-7d6c5c-X','A7o','R8','R4').toFixed(3)),[0.02,-0.046]);
  assert.deepEqual(colors('blinds'),['call',null,'call','raise']);
});

test('KQo class weights, exact equity and betting frequencies answer three distinct questions',()=>{
  assert.deepEqual(values('cold'),[[10.9,1.1,1.74,1.26],[51.3,62.3,47,43],[21.9,89.7],[89.7,14.4,97.7,93.5]]);
  const bets=['hj','hj3'].map(prefix=>{
    const k=prefix+'-Ad6s2h-X',n=nodes[k],h=n.hands.KQo;
    return +(h.reach*(1-h.freq[n.actions.findIndex(a=>a.code==='X')])).toFixed(2);
  });
  assert.deepEqual(bets,[2.39,0.99]);
  assert.deepEqual(colors('cold'),[null,null,'raise','raise']);
});

test('against LJ the draw raises more and the pair less, changing the mix that sees the turn',()=>{
  assert.deepEqual(values('draw'),[[0.83,3.7,5.9,2.96],[61,53,33,32],[17.1,8.2,36.4,65.5],[2.54,1.38,5.42,0.11]]);
  const pairShares=['BTN','LJ'].map(seat=>{
    const id='c30-'+seat+'-Ad6s2h-XB';
    const {rows}=equity[id].players[seat];
    const total=rows.reduce((s,[,,w])=>s+w,0);
    const top=rows.reduce((s,[c,,w])=>s+(c[0]==='A'&&!'A62'.includes(c[2])?w:0),0);
    return Math.round(100*top/total);
  });
  assert.deepEqual(pairShares,[16,28]);
  assert.deepEqual(['BTN','LJ'].map(p=>pct('c30-'+p+'-Ad6s2h-XB',a=>a.code.startsWith('R'),'A6o')),[10.5,98.2]);
  assert.deepEqual(colors('draw'),['raise',null,'raise',null]);
});

test('87s reaches the small c-bet unevenly and can also raise without shoving',()=>{
  assert.deepEqual(values('depth'),[[82.6,79.6,4.1],[10,18.9,2],[66,65,66],[63.7,91.8,92.9]]);
  const ids=[20,30,50].map(depth=>'c'+depth+'-BTN-7d6c5c-XB');
  assert.deepEqual(ids.map(id=>+gap(id,'87s','RAI','C').toFixed(2)),[0.31,-0.07,-0.44]);
  assert.deepEqual(ids.map(id=>equity[id].players.BB.rows.find(([c])=>c==='8c7c')?.[1]),[undefined,77,78]);
  assert.ok(Math.abs(gap(ids[0],'87s','RAI','R4.8'))<0.01);
  assert.deepEqual(colors('depth'),['raise','raise',null,['jam','raise','call']]);
});

test('the four-bet comparison keeps different flop bet sizes and the straight flush exception',()=>{
  const dry='f80-co-btn-Ad6s2h-9c',wet='f80-co-btn-7d6c5c-9c';
  assert.deepEqual([dry,wet].map(id=>equity[id].line[1]),['R4.45-C','R11.1-C']);
  assert.deepEqual(equity[wet].players.BTN.rows.find(([c])=>c==='8c7c'),['8c7c',100,23]);
  // Even if every single AKs bet came from AcKc, that combo mostly checks.
  // Use the bottom edge of its rounded reach to bound the possible bet rate.
  const aks=nodes[wet].hands.AKs;
  const aceWeight=equity[wet].players.CO.rows.find(([c])=>c==='AcKc')[2];
  assert.equal(aceWeight,42);
  const nonchecks=aks.reach*(1-aks.freq[nodes[wet].actions.findIndex(a=>a.code==='X')]);
  assert.equal(+nonchecks.toFixed(2),0.05);
  assert.ok(nonchecks/((aceWeight-0.5)/100)<0.12);
  assert.deepEqual(values('four'),[[60.8,50.2,87,46],[46,50,51,68],[29,42,49,97],[2.2,96,2,97.6]]);
  assert.deepEqual(colors('four'),[null,null,null,'call']);
});

test('on 765, KdQh only chops against the flopped straight, yet has real outs against top pair',()=>{
  const l=lesson('cold'),id='hj3-7d6c5c',n=nodes[id],hero='KdQh';
  const hands=['9s8s','8s7s'],check=n.actions.findIndex(a=>a.code==='X');
  const prose=l.sections[3].paragraphs.join(' ');
  assert.ok(l.nodeIds.includes(id));
  const eq=showdownRates(n.board,hero,hands);
  assert.equal(eq[0],3*3/2/990);
  assert.ok(eq[1]>.18&&eq[1]<.19);
  for(const [i,c] of hands.entries()){
    const opp=suitDecision(id,c);
    assert.ok(opp.reach>0&&opp.freq[check]>.9);
    for(const value of [boardText(c),(100*opp.freq[check]).toFixed(1).replace(/\.0$/,'')+'%',(100*eq[i]).toFixed(2)+'%']){
      assert.ok(prose.includes(value),value);
    }
  }
  assert.ok(prose.includes(boardText(hero))&&prose.includes('990')&&/平分|分池/.test(prose));
});
