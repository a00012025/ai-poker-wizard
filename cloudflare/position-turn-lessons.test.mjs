import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import {lessonEquity,equityPath} from './study/equity-lines.js';
import {suitDecision} from './study/suit-decisions.js';
import {showdownRates} from './study/runout.js';
import {positionTurnLessons} from './study/content/turn/position-turn-lessons.js';

const ace='c30-LJ-Ad6s2h9c-X-vs-R7p9';
const low='c30-BTN-7d6c5c9c-X-vs-R3p15';
const subjects=[
  ['turn-position-six',ace,'65s','6d5d','X-R1.9-C','X-R7.9'],
  ['turn-position-club',low,'Q4o','Qc4d','X-R1.9-C','X-R3.15'],
];
const values=point=>positionTurnLessons.find(l=>l.spectrum===point).sections
  .map(s=>s.chart.rows.map(([,n])=>n));
const masses=rows=>rows.reduce((sum,[,reach])=>sum+reach,0);
const fraction=(rows,include)=>+(100*masses(rows.filter(([combo])=>include(combo)))/masses(rows)).toFixed(2);

test('both turn examples open BB’s actual suit after a checked, called flop and a second barrel',()=>{
  assert.deepEqual(positionTurnLessons.map(l=>l.id),subjects.map(([id])=>id));
  for(const [id,point,key,combo,flop,turn] of subjects){
    const lesson=positionTurnLessons.find(l=>l.id===id);
    assert.equal(lesson.nodeIds[0],point);
    assert.deepEqual(nodes[point].line.slice(1),[flop,turn]);
    assert.equal(nodes[point].actor,'BB');
    assert.deepEqual(lessonEquity(lesson),[point,key,'80','curve','1',combo]);
    assert.ok(equityPath(...lessonEquity(lesson)));
    assert.ok(suitDecision(point,combo).reach>.2);
    const seats=new Set();
    for(const k of lesson.nodeIds){
      assert.equal(nodes[k].mode,'ChipEV');
      assert.equal(nodes[k].depth,30);
      assert.ok(nodes[point].board.startsWith(nodes[k].board));
      const pair=Object.keys(deals[k].players);
      assert.equal(pair.length,2);
      assert.ok(pair.includes('BB'));
      seats.add(pair.find(pos=>pos!=='BB'));
    }
    assert.deepEqual(seats,new Set(['LJ','BTN']));
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([,n])=>Number.isFinite(n)));
    }
  }
});

test('65s reverses the aggregate fold order. Both the numerator and denominator lose blocked hands',()=>{
  const [folds,composition,call,duels,barrels]=values(ace);
  assert.deepEqual(folds,[46.66,48.92,99.1,11.9]);
  // A raise is a defence but not a call. The comparison quotes both gaps.
  const [lj,btn]=[ace,ace.replace('LJ','BTN')].map(id=>suitDecision(id,'6d5d').freq);
  const gaps=[btn[1]-lj[1],lj[0]-btn[0]].map(v=>+(v*100).toFixed(1));
  const {feedback}=positionTurnLessons.find(l=>l.spectrum===ace);
  assert.deepEqual(Array.from(feedback.matchAll(/([\d.]+) 個百分點/g),m=>+m[1]),gaps);
  const groups=[['LJ',ace],['BTN',ace.replace('LJ','BTN')]].map(([pos,id])=>
    JSON.parse(deals[id].players[pos].rows).filter(([c])=>!c.includes('5d')&&!c.includes('6d')));
  assert.deepEqual(composition,[...groups.map(rows=>fraction(rows,c=>c.includes('A'))),
    ...groups.map(rows=>fraction(rows,c=>c.includes('9')&&!c.includes('A')))]);
  // The kicker example depends on which suited aces actually bet this size.
  const suitedAces=rank=>groups[0].filter(([c])=>c[0]==='A'&&c[2]===rank&&c[1]===c[3]);
  assert.deepEqual(['5','3'].map(rank=>+masses(suitedAces(rank)).toFixed(2)),[.97,.25]);
  for(const card of ['As5s','As3s','Ac5c','Kc5c'])assert.ok(groups[0].some(([c])=>c===card));
  assert.deepEqual(call,[-.083,-.001,-.035,.226]);
  assert.equal(suitDecision(ace,'6d3d').freq[1],1);
  assert.equal(suitDecision(ace,'6d5d').ev[1],-.08253);
  assert.equal(suitDecision(ace,'5d2d').freq[0],.991);
  assert.equal(suitDecision(ace,'3d2d').freq[1],1);
  // Against the same kicker, only two sixes win. With a live kicker, add three outs.
  assert.deepEqual(duels,[2,5,5,2].map(outs=>+(100*outs/44).toFixed(2)));
  assert.deepEqual(barrels,[16.5,89.8,92.2,70.1]);
  for(const [flop,bet,pot] of [
    ['c30-LJ-Ad6s2h-X-vs-R1p15-C-9c-X',6.65,8],
    ['c30-LJ-Ad6s2h9c-X',7.9,9.5],
    ['c30-BTN-Ad6s2h9c-X',7.9,9.5],
    ['c30-BTN-Ad6s2h-X-vs-R3p15-C-9c-X',9.95,12]
  ]){
    assert.equal(nodes[flop].pot,pot);
    assert.ok(Math.abs(bet/pot-.83)<.002);
  }
});

test('a single club can lose every river to a straight. The sparse LJ branch includes all low reaches',()=>{
  const [prices,defense,rivers,club,ev]=values(low);
  assert.deepEqual(prices,[1.86,24.21,18.86,24]);
  assert.deepEqual(defense,[1.9,62.5,98.1,36.8]);
  assert.deepEqual(rivers,[8,0,9,9].map(outs=>+(100*outs/44).toFixed(2)));
  assert.equal(showdownRates('7d6c5c9c','Qc4d',['Tc8c'])[0],6/44);
  const first=low.replace('BTN','LJ');
  const raw=JSON.parse(deals[first].players.LJ.rows);
  assert.equal(raw.length,314);
  assert.equal(raw.filter(([,w])=>w<.005).length,106);
  assert.ok(Math.abs(masses(raw)-3.326789)<1e-6);
  const own=[raw,JSON.parse(deals[low].players.BTN.rows)];
  for(const card of ['Tc8s','Td8s','Tc8c'])assert.ok(own[1].some(([c])=>c===card));
  const legal=(hero,rows)=>rows.filter(([hand])=>!hand.includes(hero.slice(0,2))&&!hand.includes(hero.slice(2)));
  const higher=(hero,rows)=>fraction(legal(hero,rows),hand=>{
    const clubs=hand.match(/.c/g)??[];
    return clubs.length===1&&(hero==='Qc4d'?'AK':'AKQJT87').includes(clubs[0][0]);
  });
  assert.deepEqual(own.map(rows=>fraction(legal('Qd4c',rows),c=>c[1]==='c'&&c[3]==='c')),[15.81,9.58]);
  assert.deepEqual(club,['Qc4d','Qd4c'].flatMap(hero=>own.map(rows=>higher(hero,rows))));
  assert.deepEqual(ev,[1.214,2.033,-.23,.232]);
  const weak=suitDecision(first,'Qd4c');
  assert.ok(weak.freq[0]<.5&&weak.ev.slice(1).every(v=>v<weak.ev[0]));
  assert.equal(suitDecision(low,'Qd4c').ev[2],.23378);
});
