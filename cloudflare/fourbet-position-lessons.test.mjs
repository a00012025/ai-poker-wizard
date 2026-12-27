import test from 'node:test';
import assert from 'node:assert/strict';
import {fourbetPositionLessons as lessons} from './study/content/flop/fourbet-position-lessons.js';
import {pathFor,reportFor,reportHash,reportPreset} from './study/links.js';
import nodes from './study/data.js';
import {suitDecision,suitDecisions} from './study/suit-decisions.js';
import {classify} from './study/board.js';

const lesson=id=>lessons.find(l=>l.id==='fourbet-position-'+id);
const values=(id,i)=>lesson(id).sections[i].chart.rows.map(([,n])=>n);
const round=(n,d=2)=>+n.toFixed(d);

test('each report goes back to its actual 80bb flat, price, actor and family',()=>{
  const expected=[
    ['aces','UTG+1','CO',20.9,'ip','jack','AA'],
    ['connectors','UTG+1','BTN',20.9,'oop','run','76s'],
    ['jacks','LJ','HJ',20,'oop','jack','KJs'],
    ['price','LJ','CO',21,'oop','broad','QQ'],
    ['low-pair','LJ','BTN',21,'oop','pairLow','77'],
    ['ace-kick','HJ','CO',21.8,'ip','aceDry','AKs'],
    ['eights','HJ','BTN',20.7,'oop','small','88'],
    ['offsuit','CO','BTN',21,'oop','run','KQo'],
  ];
  assert.equal(lessons.length,expected.length);
  for(const [id,opener,defender,size,role,family,hand] of expected){
    const {matchup,nodeIds,focus,sections}=lesson(id);
    const caller='d80-'+opener+'-'+defender+'-4';
    const report=reportFor(caller);
    assert.equal(nodeIds[0],caller);
    assert.equal(pathFor(report),caller);
    assert.equal(focus,hand);
    assert.ok(nodes[caller].hands[hand]);
    for(const key of nodeIds)assert.equal(nodes[key].depth,80,key);
    assert.equal(report.line,nodes[caller].line[0]+'-C');
    assert.ok(report.line.endsWith('-R'+size+'-C'));
    assert.equal(report.potBb,2*size+2.5);
    assert.equal(report[role].actor,role==='ip'?defender:opener);
    assert.ok(report[role].groups[family]);
    assert.deepEqual(matchup,{depth:80,pot:'4bet',opener,defender,role,family});
    assert.deepEqual(reportPreset(reportHash(matchup,role,family).slice(1)),{...matchup,metric:'bet'});
    for(const {chart} of sections){
      assert.ok(chart.insight&&Object.getOwnPropertyDescriptor(chart,'rows')?.get,id);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5&&chart.rows.every(([k,v])=>k&&Number.isFinite(v)),id);
    }
  }
});

test('AA really arrives through a flat and the EV comparison excludes the earlier 3bet',()=>{
  assert.deepEqual(values('aces',0),[5.28,.04,2.8]);
  assert.deepEqual(values('aces',1),[0,.013,-.012,.089]);
  assert.deepEqual(values('aces',2),[6,4.38,4,2.69]);
  assert.deepEqual(values('aces',3),[44.22,61.09,43.55,61]);
});

test('equal 4bet calls start with different weights, even after removing the flop',()=>{
  const title=lesson('connectors').title;
  assert.doesNotMatch(title,/多了五倍/);
  assert.match(title,/BTN.*CO.*五倍/);
  assert.deepEqual(values('connectors',0),[5.2,26.2,15.2,12.6]);
  assert.deepEqual(values('connectors',1),[.21,1.05,0,.26]);
  assert.deepEqual(values('connectors',2),[.104,.524,.252,.378]);
  assert.deepEqual(values('connectors',3),[67.87,60.78,89.19,96.04]);
  for(const seat of ['CO','BTN']){
    const n=nodes['d80-UTG+1-'+seat+'-4'];
    assert.equal(n.hands['76s'].freq[n.actions.findIndex(a=>a.code==='C')],1);
  }
});

test('LJ against HJ bets less on the higher-equity family and gives up KJs against BTN',()=>{
  assert.deepEqual(values('jacks',0),[94.97,58.32,95.02,58.4]);
  assert.deepEqual(values('jacks',1),[2.64,0,2.12,.36]);
  assert.deepEqual(values('jacks',2),[1.48,.06,7.7,3.94]);
  assert.deepEqual(values('jacks',3),[.002,-.143,.001,.002]);
  const {jack,aceWet}=reportFor('d80-LJ-HJ-4').oop.groups;
  assert.equal(jack.board,'Th8d5h');
  assert.equal(aceWet.board,'Ah9h4d');
  assert.ok(jack.eq<aceWet.eq);
});

test('the same broadway total hides a change in sizes, with two explicit sizing experiments',()=>{
  assert.deepEqual(values('price',0),[94.16,94.38,58.9,58.95]);
  assert.deepEqual(values('price',1),[75.36,63.9,18.8,30.48]);
  assert.deepEqual(values('price',2),[1.88,2.75,5.63,5.71]);
  const pot=44.5;
  assert.deepEqual(values('price',3),[.25,.5].map(f=>round(100*(59-pot*f)/(pot+2*pot*f))));
  assert.deepEqual(values('price',4),[7.84,11.68,11.21]);
  const broad=(opener,other)=>reportFor('d80-'+opener+'-'+other+'-4').oop.groups.broad;
  assert.deepEqual(['UTG+1','LJ','HJ'].map(op=>round(broad(op,'BTN').bet-broad(op,'CO').bet)),[-.51,.22,-.25]);
});

test('changing one rank removes set combinations but creates trips for other hands',()=>{
  assert.deepEqual(values('low-pair',0),[63.58,82.85,91.7]);
  assert.deepEqual(values('low-pair',1),[1.69,.66,1.12,1.82]);
  assert.deepEqual(values('low-pair',2),[.846,.33,.11,.56]);
  assert.deepEqual(values('low-pair',3),[55.45,76.26,8.13,6.59]);
  const comparisons=lessons.map(l=>reportFor(l.nodeIds[0]).oop.groups);
  const difference=(a,b)=>comparisons.map(g=>round(g[a].bet-g[b].bet));
  assert.deepEqual(difference('pairLow','small'),[14.35,18,5.16,14.41,19.27,20.72,12.42,5.72]);
});

test('CO and BTN face different live prices and carry very different suited AK to the flop',()=>{
  assert.deepEqual(values('ace-kick',0),[round(100*13.8/46.1),round(100*12.7/43.9)]);
  assert.deepEqual(values('ace-kick',1),[.24,2.28,1.03,1.03]);
  assert.deepEqual(values('ace-kick',2),[10.5,8.22,5.58,7.68]);
  assert.deepEqual(values('ace-kick',3),[45.72,42.39,49.37,38.85]);
  const beforeCheck=lessons.map(l=>reportFor(l.nodeIds[0]).oop.groups);
  assert.deepEqual(beforeCheck.map(g=>round(g.aceDry.bet-g.aceWet.bet)),[11.95,10.8,7.27,11.65,13.54,12.05,13.01,4.95]);
});

test('comparing HJ on low boards uses both ranges and separates connected flops',()=>{
  assert.deepEqual(values('eights',0),[67.05,81.38,75.59,72.84]);
  assert.deepEqual(values('eights',1),[1.8,1.62,1.06,.58]);
  assert.deepEqual(values('eights',2),[.87,1.5,0,.36]);
  assert.deepEqual(values('eights',3),[.92,1.36,1.06,.4]);
  const groups=reportFor('d80-HJ-BTN-4').oop.groups;
  for(const [key,board,bet] of [['small','8h6d3c',82.07],['gap2','7h6h3d',72.56]]){
    assert.equal(classify(board.match(/../g)),key);
    assert.equal(groups[key].board,board);
    assert.equal(groups[key].exampleBet,bet);
  }
});

test('KQo changes decisions at the same 21bb price, then faces an actual flop bet',()=>{
  assert.deepEqual(values('offsuit',0),[0,4.99,.22,5.5]);
  const id='f80-co-btn-7d6c5c-B',n=nodes[id],m=reportFor('d80-CO-BTN-4');
  assert.equal(n.line[0],m.line);
  assert.equal(n.line[1],'R11.1');
  assert.equal(n.actor,'BTN');
  assert.deepEqual(values('offsuit',1),[m.oop.groups.run.bet,71.25,39.03]);
  const hands=['KhQs','KcQd','KdQc','KhQc'];
  assert.deepEqual(values('offsuit',2),[0,65.7,17.5,86.3]);
  assert.deepEqual(values('offsuit',3),[.81,.113,2.311,2.042]);
  const i=n.actions.findIndex(a=>a.code==='C'),j=n.actions.findIndex(a=>a.code==='F');
  const combos=suitDecisions(id,'KQo');
  assert.equal(combos.length,12);
  for(const {combo,freq} of combos){
    assert.equal(freq[i]>0,combo.includes('c'),combo);
    assert.equal(freq[j]===1,!combo.includes('c'),combo);
  }
  assert.deepEqual(hands.map(h=>suitDecision(id,h).equity),[.208,.232,.238,.239]);
  assert.deepEqual(values('offsuit',4),hands.map(h=>{
    const {ev}=suitDecision(id,h);
    return round(ev[i]-ev[j],3);
  }));
  assert.deepEqual(values('offsuit',4),[-.931,.047,-.021,-.025]);
});
