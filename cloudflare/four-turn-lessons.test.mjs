import test from 'node:test';
import assert from 'node:assert/strict';
import deals from './study/deals.json' with {type:'json'};
import actions from './study/suit-decisions.json' with {type:'json'};
import {lessonEquity} from './study/equity-lines.js';
import {showdownRates} from './study/runout.js';

const ace='f80-lj-sb-Ad6s2h',connected='f80-lj-sb-7d6c5c',cutoff='f80-co-btn-7d6c5c';
const afterChecks=base=>base+'-X-X-9c';
const afterBet=base=>base+'-9c';
const ip=turn=>turn+'-X';
const aces=[ip(afterChecks(ace)),ip(afterBet(ace))];
const kings=[afterChecks(connected),afterBet(connected)];
const queens=[ip(afterChecks(cutoff)),ip(afterBet(cutoff))];
const round=(n,d=2)=>+n.toFixed(d);
const mass=rows=>rows.reduce((sum,[,w])=>sum+w,0);
const share=(rows,match)=>round(100*mass(rows.filter(([c])=>match(c)))/mass(rows));

function range(id,seat,held=''){
  const cards=held.match(/../g)||[];
  return JSON.parse(deals[id].players[seat].rows).filter(([c])=>!cards.some(card=>c.includes(card)));
}

function hand(id,combo){
  const {rows,actions:codes}=actions[id];
  const [,,eq,...data]=JSON.parse(rows).find(([c])=>c===combo);
  const moves=Object.fromEntries(codes.map((code,i)=>[code,{pct:data[i]/1000,ev:data[i+codes.length]/100000}]));
  return {eq:eq/10,...moves};
}

async function lessons(){
  return (await import('./study/content/turn/four-turn-lessons.js')).fourTurnLessons;
}
async function values(key){
  const article=(await lessons()).find(l=>l.id==='four-turn-'+key);
  return article.sections.map(s=>s.chart.rows.map(([,n])=>n));
}

test('each turn example opens a legal hand on the intended street and side, with both prior lines available',async()=>{
  const items=await lessons();
  for(const [key,pair,anchor,combo,hand,side] of [
    ['aces',aces,0,'AsAh','AA','0'],['king-high',kings,0,'KdTd','KTs','1'],['queens',queens,1,'QsQh','QQ','0']
  ]){
    const article=items.find(l=>l.id==='four-turn-'+key);
    assert.deepEqual(lessonEquity(article),[pair[anchor],hand,'80','curve',side,combo]);
    assert.equal(article.nodeIds[0],pair[anchor]);
    assert.deepEqual(article.sections.flatMap(s=>s.followCombo||[]),[combo]);
    for(const id of pair){
      assert.ok(article.nodeIds.includes(id));
      assert.ok(deals[id].board.endsWith('9c'));
      assert.ok(JSON.parse(actions[id].rows).some(([c])=>c===combo));
    }
    for(const {chart,paragraphs} of article.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([label,n])=>label&&Number.isFinite(n)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('AA removes two live aces before measuring SB, including hands below the 0.5% display cutoff',async()=>{
  const [checks,calls,acesLeft,price,gains]=await values('aces');
  assert.deepEqual(checks,[22.9,92.1,23.7,63.9]);
  assert.deepEqual(calls,[0,18.6,4.4,96.7]);
  const reweighted=aces.flatMap(id=>['','AsAh'].map(held=>share(range(id,'SB',held),c=>c.includes('A'))));
  assert.deepEqual(acesLeft,reweighted);
  assert.deepEqual(acesLeft,[14.77,5.02,61.5,30.96]);
  const reached=range(aces[1],'SB','AsAh');
  assert.ok(reached.some(([c,w])=>c==='8h7h'&&w>0&&w<.005));
  assert.notEqual(share(reached.filter(([,w])=>w>=.005),c=>c.includes('A')),acesLeft[3]);
  assert.deepEqual(price,[126.09,96.74,96.74,72.36]);
  const [first,second]=aces.map(id=>hand(id,'AsAh'));
  assert.equal(first.eq,second.eq);
  assert.ok(second.X.pct>90&&second.X.ev<second['R5.5'].ev);
  assert.deepEqual(gains,[.079,-.179,.044,-2.709]);
  // The EV for the quarter-pot line is available even though this set
  // never bets it. Only the responses to LJ's actual range are observed.
  const reply=afterBet(ace)+'-B';
  assert.equal(second['R13.8'].pct,0);
  assert.equal(hand(reply,'TsTh').F.pct,100);
  assert.equal(hand(reply,'Ac5c').C.pct,100);
  assert.ok((await lessons()).find(l=>l.id==='four-turn-aces').nodeIds.includes(reply));
});

test('the player behind can still bet after a turn check, with a different choice on either flop line',async()=>{
  const items=await lessons(),dry='f80-co-btn-Ad6s2h';
  for(const [key,turns,combo,expected] of [
    ['aces',[afterChecks(dry),afterBet(dry)],'KsKh',[95.6,57.4]],
    ['king-high',kings,'KhQs',[18.8,0]]
  ]){
    const lesson=items.find(l=>l.id==='four-turn-'+key);
    assert.deepEqual(turns.map(id=>hand(ip(id),combo).X.pct),expected);
    assert.ok(turns.every(id=>lesson.nodeIds.includes(ip(id))),key);
  }
});

test('on a river eight, KT can win outright while KQ must share, and 8 of clubs admits a one-card flush',async()=>{
  const [leads,river,duels,defense]=await values('king-high');
  assert.deepEqual(leads,[85,5.8,57.2,1.4]);
  const [id,paid]=kings;
  const heroes=['KdTd','KdQd'];
  const eights=['8s','8c'].flatMap(card=>heroes.map(hero=>{
    const rows=range(id,'LJ',hero+card);
    // In these LJ ranges there is no JT to make a jack-high straight.
    assert.ok(!rows.some(([c])=>c[0]==='J'&&c[2]==='T'));
    const dry=rows.filter(([c])=>c.split('c').length<=(card==='8s'?2:1));
    const ten=mass(dry.filter(([c])=>c.includes('T')));
    const lower=mass(dry)-ten;
    return round(100*(hero==='KdTd'?lower+ten/2:lower/2)/mass(rows));
  }));
  assert.deepEqual(river,eights);
  assert.deepEqual(river,[91.22,43.32,58.36,27.85]);
  const king=(await lessons()).find(l=>l.id==='four-turn-king-high');
  // On 8s, KQ can never win outright. All its equity comes from splits.
  const rows=range(id,'LJ','KdQd8s');
  const ties=share(rows,c=>!c.includes('T')&&c.split('c').length<=2);
  assert.equal(ties,86.63);
  assert.match(king.sections[1].paragraphs.join(''),new RegExp(ties.toFixed(2).replace('.','\\.')+'% 平分'));
  assert.match(king.sections[4].chart.label,/權益/);
  assert.deepEqual(duels,[round(700/44),50,round(1000/44),round(500/44)]);
  const weighted=fn=>kings.map(k=>share(range(k,'LJ','KdTd'),fn));
  const over=weighted(c=>c[0]===c[2]&&'AKQJT'.includes(c[0]));
  const bare=weighted(c=>c[0]!==c[2]&&!/[98765c]/.test(c)&&!(c[0]==='4'&&c[2]==='3'));
  assert.deepEqual(defense,[...over,...bare]);
  assert.deepEqual(defense,[27.43,43.22,38.98,30.23]);
  const second=hand(paid,'KdTd');
  assert.ok(second.X.pct>90&&second.X.ev>second['R8.3'].ev);
  assert.equal(second['R11.5'],undefined);
});

test('BTN faces the CO check, not the shove. QQ with a club pays more EV for jamming instead of betting small',async()=>{
  const [prices,opposition,duels,gains]=await values('queens');
  assert.deepEqual(prices,[.4,99.6,99.6,0]);
  const ranges=queens.map(k=>range(k,'CO','QsQh'));
  assert.equal(hand(queens[1],'8c7c').eq,100);
  assert.equal(hand(queens[1],'8c7c')['R6.65'].pct,67.9);
  const draws=ranges.map(rows=>share(rows,c=>c[0]==='A'&&c[2]==='K'&&c!=='AcKc'));
  const made=ranges.map(rows=>share(rows,c=>c.includes('8')||c[1]+c[3]==='cc'||c[0]+c[2]==='43'));
  assert.deepEqual(opposition,[...draws,...made]);
  assert.deepEqual(opposition,[17.16,31.44,4.52,9.85]);
  // Count wins and half chops independently of the hand evaluator.
  assert.deepEqual(duels,[36,38.5,28.5,29.5].map(points=>round(100*points/44)));
  const [bare,club]=['QsQh','QhQc'].map(c=>hand(queens[1],c));
  assert.ok(bare.RAI.ev>bare['R16.7'].ev&&club.RAI.ev<club.X.ev);
  assert.deepEqual(gains,[.178,.29,.608,-.189]);
  assert.equal(hand(queens[0],'QsQh').X.pct,83.6);
  assert.equal(hand(queens[0],'QhQc')['R11.1'].pct,86);
});

test('every head-to-head illustration is present in the specified live opponent range and replays over 44 rivers',async()=>{
  for(const [key,id,seat,heroes,villains] of [
    ['king-high',kings[0],'LJ',['KdTd','KdQd'],['KhQs','AdQh']],
    ['queens',queens[1],'CO',['QsQh','QhQc'],['AsKh','AsKc']]
  ]){
    const pairs=villains.flatMap(c=>heroes.map(h=>{
      assert.ok(range(id,seat,h).some(([combo])=>combo===c));
      return round(100*showdownRates(deals[id].board,h,[c])[0]);
    }));
    assert.deepEqual((await values(key))[2],pairs);
    const {chart}=(await lessons()).find(l=>l.id==='four-turn-'+key).sections[2];
    assert.match(chart.label,/權益/,key+' includes half the split pots');
  }
});
