import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import priced from './study/priced-replies.json' with {type:'json'};
import choices from './study/suit-decisions.json' with {type:'json'};
import results from './study/reply-equity.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};
import {lessonEquity} from './study/equity-lines.js';
import {replySizes} from './study/reply-sizes.js';
import {openBoundaryLessons} from './study/content/flop/open-boundary-lessons.js';

const king=['c30-LJ-Ks7d2h-X-vs-R1p15','c30-BTN-Ks7d2h-X-vs-R1p15'];
const queens=['c30-LJ-QhQd6h-X-vs-R1p15','c30-BTN-QhQd6h-X-vs-R1p15'];
const connected='c30-BTN-Jh9d7c-X-vs-R1p15',mono='c30-LJ-Ks7s2s-X-vs-R1p15';
const lesson=board=>openBoundaryLessons.find(l=>l.id==='open-boundary-'+board);
const charts=board=>lesson(board).sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=x=>+x.toFixed(2);
const legal=(c,held)=>held.match(/../g).every(card=>!c.includes(card));
const sum=rows=>rows.reduce((v,[,mass])=>v+mass,0);
const bets=(id,held)=>JSON.parse(deals[id].players[results[id].hero].rows).filter(([c])=>legal(c,held));
const raw=(id,c)=>JSON.parse(choices[id].rows).find(([combo])=>combo===c);
const ev=(id,c,code)=>raw(id,c)[3+choices[id].actions.length+choices[id].actions.indexOf(code)]/100000;

// Aggregate every counter-raise price before taking shares. A different number
// of actions is offered against LJ, so the last column has no fixed meaning.
function weighted(id,held,action){
  const rows=JSON.parse(choices[id].rows).map(([c,w,,...values])=>[
    c,w,...values.slice(0,choices[id].actions.length).map(v=>v/100000)
  ]).concat(thin[id].rows);
  return rows.filter(([c])=>legal(c,held)).map(([c,w,...freq])=>[
    c,w*freq.reduce((v,f,i)=>v+(choices[id].actions[i].startsWith(action)?f:0),0)
  ]);
}

test('the two lesson links start with an available physical bettor hand and retain the exact 1.15bb child',()=>{
  for(const [key,ids,extra,combo,hand] of [
    ['k72',king,connected,'AhJh','AJs'],['qq6',queens,mono,'TsTc','TT']
  ]){
    const l=lesson(key),id=key==='k72'?ids[1]:ids[0];
    const parent=priced[id].parent;
    assert.deepEqual(l.replyStudy,{id,combo});
    assert.equal(l.nodeIds[0],parent);
    assert.deepEqual(lessonEquity(l),[parent,hand,'80','curve','0',combo,id]);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    for(const child of [...ids,extra])assert.ok(l.nodeIds.includes(child));
    for(const child of ids){
      const menu=replySizes(priced[child].parent,results[child].hero,combo,child);
      assert.equal(menu.current.id,child);
      assert.equal(menu.current.reason,'');
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('K72 counts only available cards when switching from the bettor to BB and back',()=>{
  const [equity,shape,frequency,calls]=charts('k72');
  const runouts=king.map(id=>{
    const data=results[id],i=data.combos.match(/..../g).indexOf('AhJh');
    return round(data.rows[i][data.actions.indexOf('C')]/1000);
  });
  assert.deepEqual(equity.slice(0,2),runouts);
  assert.deepEqual(equity,[39.59,51.53,40.88,44.26]);
  const range=king.map(id=>bets(id,'As5s'));
  const fraction=f=>range.map(rows=>round(100*sum(rows.filter(([c])=>f(c[0],c[2])))/sum(rows)));
  assert.deepEqual(shape,[
    ...fraction((a,b)=>a==='A'&&'QJT986'.includes(b)),
    ...fraction((a,b)=>a!==b&&![a,b].some(r=>'AK72'.includes(r)))
  ]);
  assert.deepEqual(shape,[21.82,14.71,26.75,40.75]);
  assert.deepEqual(frequency,[84.2,9.4,22.3,71.9]);
  const rows=king.map(id=>weighted(id,'AhJh','C'));
  const unpaired=rows.map(r=>sum(r.filter(([c])=>c[0]!==c[2]&&!/[K72]/.test(c))));
  assert.deepEqual(calls,[...rows.map((r,i)=>round(sum(r)-unpaired[i])),...unpaired.map(round)]);
  assert.deepEqual(calls,[169.75,125.36,73.81,120.29]);
  assert.deepEqual(rows.map(r=>round(sum(r.filter(([c])=>/^A.[3-6]/.test(c))))),[4.96,28.01]);
});

test('K72 distinguishes a conditional raise rate from its preflop weight and a showdown edge from action EV',()=>{
  assert.deepEqual(king.map(id=>round(raw(id,'8h7h')[1])),[1,.64]);
  const bb=nodes['c30-BB-BTN'];
  const preflop=hand=>Object.fromEntries(bb.actions.map(({code},i)=>[code,bb.hands[hand].freq[i]]));
  assert.deepEqual(preflop('87s'),{F:0,C:.64,'R8.2':.36,RAI:0});
  assert.deepEqual(preflop('A4o'),{F:0,C:.22,'R8.2':.08,RAI:.7});
  const below=king.map(id=>bets(id,'8h7h'));
  const shares=fn=>below.map(rows=>round(100*sum(rows.filter(([c])=>fn(c[0],c[2])))/sum(rows)));
  assert.deepEqual(shares((a,b)=>a!==b&&[a,b].every(r=>'AQJT9'.includes(r))),[43.05,29.88]);
  // Top pair, 72, a better 7, any pocket above 7, and all flopped sets.
  assert.deepEqual(shares((a,b)=>[a,b].includes('K')||(a===b&&'AQJT9872'.includes(a))||
    ([a,b].includes('7')&&[a,b].some(r=>'AQJT92'.includes(r)))),[34.96,28.1]);
  assert.equal(raw(connected,'8h7h')[4],99500);
  const gain=king.map(id=>priced[id].parent).map(p=>ev(p,'AhJh','R1.15')-ev(p,'AhJh','X'));
  assert.ok(gain[0]>gain[1]&&gain[1]>0);
  const diff=king.map(id=>ev(id,'As5s','R3.8')-ev(id,'As5s','C'));
  assert.ok(diff.every(x=>Math.abs(x)<.01));
});

test('QQ6 separates the preflop range change from the two-sided removal of high and low heart draws',()=>{
  const [responses,shape,hearts]=charts('qq6');
  assert.deepEqual(responses,[99.5,97.1,91.5,98.7]);
  assert.deepEqual(queens.map(id=>round(ev(id,'As4h','C')-ev(id,'As4h','F'))),[-.12,.23]);
  const range=queens.map(id=>bets(id,'As4h'));
  const fraction=f=>range.map(rows=>round(100*sum(rows.filter(([c])=>f(c)))/sum(rows)));
  assert.deepEqual(shape,[
    ...fraction(c=>c[0]===c[2]&&c[0]!=='Q'),
    ...fraction(c=>c[0]!==c[2]&&!/[AQ6]/.test(c))
  ]);
  assert.deepEqual(shape,[21.19,10.88,34.98,46.84]);
  const draws=(id,held)=>bets(id,held).filter(([c])=>c[1]==='h'&&c[3]==='h');
  assert.deepEqual(hearts,queens.flatMap(id=>['As4h','Ah4s'].map(held=>round(sum(draws(id,held))))));
  assert.deepEqual(hearts,[20.01,12.14,30.01,25.35]);
  const low=id=>draws(id,'Ah4s').filter(([c])=>c.includes('4h'));
  assert.equal(low(queens[0]).length,0);
  assert.deepEqual(low(queens[1]).map(([c])=>c).sort(),['5h4h','Jh4h','Kh4h','Th4h']);
  assert.equal(raw(mono,'Ah4s')[4],99300);
  assert.equal(raw(mono,'As4h')[4],8100);
});

test('QQ6 counts Qx separately from unpaired single hearts in the full raise range against TT',()=>{
  const raises=queens.map(id=>weighted(id,'TsTc','R'));
  const part=fn=>raises.map(r=>round(100*sum(r.filter(([c])=>fn(c)))/sum(r)));
  const q=part(c=>c.includes('Q'));
  const single=part(c=>!/[Q6]/.test(c)&&c[0]!==c[2]&&c.split('h').length===2);
  assert.deepEqual(charts('qq6')[3],[...q,...single]);
  assert.deepEqual([...q,...single],[25.45,23.25,23.37,30.24]);
  assert.ok(sum(raises[0])<sum(raises[1])&&q[0]>q[1]);
  assert.equal(raw(queens[1],'Kc3h')[3],99500);
  assert.equal(raw(queens[1],'Kh3c')[3],100);
});
