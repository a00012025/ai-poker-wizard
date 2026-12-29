import assert from 'node:assert/strict';
import test from 'node:test';
import {pairedResponseLessons as lessons} from './study/content/flop/paired-response-lessons.js';
import {replyLessons} from './study/content/flop/reply-lessons.js';
import {deepReplyLessons} from './study/content/flop/deep-reply-lessons.js';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import prices from './study/priced-replies.json' with {type:'json'};
import suits from './study/suit-decisions.json' with {type:'json'};
import equities from './study/reply-equity.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};
import {equityPath,lessonEquity} from './study/equity-lines.js';
import {boardText} from './study/notation.js';
import {replySizes} from './study/reply-sizes.js';
import {showdownRates} from './study/runout.js';

const pair=['c20-BTN-Jh8h8d-X-vs-R1p1','c30-BTN-Jh8h8d-X-vs-R1p15','c50-BTN-Jh8h8d-X-vs-R1p2'];
const mono=['c20-BTN-Ks7s2s-X-vs-R1p1','c30-BTN-Ks7s2s-X-vs-R1p15','c50-BTN-Ks7s2s-X-vs-R1p2'];
const larger='c30-BTN-Ks7s2s-XB',rare='c20-BTN-Jh8h8d-X-vs-R1p8';
const charts=i=>lessons[i].sections.map(s=>s.chart.rows.map(([,v])=>v));
const fix=(v,d=1)=>+v.toFixed(d);
const sum=(rows,value)=>rows.reduce((s,r)=>s+value(r),0);

// Reconstruct the BB range independently from the physical deal weights
// and encoded action columns, before comparing with the published charts.
function physical(id,hero=''){
  assert.equal(thin[id].rows.length,0,id);
  const weights=new Map(JSON.parse(deals[id].players.BB.rows).map(([c,w])=>[c,w]));
  return JSON.parse(suits[id].rows).filter(([c])=>!hero||!c.includes(hero.slice(0,2))&&!c.includes(hero.slice(2)))
    .map(([c,,,fold,call,...tail])=>{
      const raises=tail.slice(0,suits[id].actions.length-2).map(v=>v/100000);
      return {c,w:weights.get(c),fold:fold/100000,call:call/100000,raise:sum(raises,x=>x),raises};
    });
}
function classRaise(id,member){
  const set=physical(id).filter(r=>member(r.c));
  return fix(100*sum(set,r=>r.w*r.raise)/sum(set,r=>r.w));
}

test('three different scenes open the exact button combo, wager and corresponding big blind reply',()=>{
  const expected=[
    ['reply-jack-eights',pair[0],'QsQc','QQ',pair],
    ['reply-monotone-kicker',mono[2],'AhQd','AQo',mono],
    ['reply-same-call',mono[1],'Ts9d','T9o',[mono[1],larger,pair[0],rare]],
  ];
  assert.equal(lessons.length,expected.length);
  const all=[...lessons,...replyLessons,...deepReplyLessons];
  for(const k of ['id','title'])assert.equal(new Set(all.map(l=>l[k])).size,all.length);
  for(const [i,[id,child,combo,hand,examples]] of expected.entries()){
    const l=lessons[i],from=prices[child].parent;
    assert.deepEqual([l.id,l.nodeIds[0],l.spectrum,l.focus],[id,from,from,hand]);
    assert.deepEqual(l.replyStudy,{id:child,combo});
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.equal(l.sections.length,4);
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      if(Array.isArray(chart.colors))assert.equal(chart.rows.length,chart.colors.length);
    }
    for(const ref of examples){
      assert.ok(l.nodeIds.includes(ref)&&l.nodeIds.includes(nodes[ref].parent),ref);
      assert.deepEqual([nodes[ref].actor,nodes[nodes[ref].parent].actor],['BB','BTN']);
      assert.ok(JSON.parse(deals[ref].players.BTN.rows).some(([c,w])=>c===combo&&w>=.005),ref);
    }
    const args=lessonEquity(l);
    assert.deepEqual([args[0],args[1],args[5]],[from,hand,combo]);
    assert.ok(equityPath(...args));
    const chosen=replySizes(from,'BTN',combo,args[6]);
    assert.equal(chosen.current.id,child);
    assert.equal(chosen.current.reason,'');
  }
});

test('a shallow J88 loses calls on both sides, with Jx supplying more new raises than trips',()=>{
  const [totals,rates,samples,equity]=charts(0);
  assert.deepEqual(totals,[37.3,46.6,38.8,18.7,23.9,34.7]);
  const sets=['J','8'].flatMap(rank=>pair.map(id=>classRaise(id,c=>[c[0],c[2]].filter(r=>r===rank).length===1&&
    !c.includes(rank==='J'?'8':'J'))));
  assert.deepEqual(rates,sets);
  assert.deepEqual(rates,[58.5,28.5,21,91,81.6,71.3]);
  for(const [rank,other,expected] of [['J','8',[19.02,64.4]],['8','J',[41.11,53.97]]]){
    const changes=[pair[2],pair[0]].map(id=>physical(id).filter(({c})=>
      c.includes(rank)&&!c.includes(other)&&c[0]!==c[2]));
    assert.deepEqual(changes.map(rows=>fix(sum(rows,r=>r.w*r.raise),2)),expected);
  }
  assert.deepEqual(samples,[.5,67.9,96,0]);
  assert.deepEqual(equity,[79.6,66.2,80.9,67.1]);
  const encoded=JSON.parse(suits[pair[0]].rows);
  for(const [h,diff] of [['QdJc',-.005],['Jc8s',-.222]]){
    const ev=encoded.find(([c])=>c===h).slice(3+suits[pair[0]].actions.length);
    assert.equal(fix((ev[2]-ev[1])/100000,3),diff);
  }
  const draws=['QsQc','QhQc'].map(h=>physical(pair[0],h).filter(r=>r.c[1]==='h'&&r.c[3]==='h'));
  assert.deepEqual(draws.map(rows=>fix(sum(rows,r=>r.w*r.raise),2)),[35.76,28.27]);
});

test('a single suit changes who is favourite, even when the kicker is unchanged',()=>{
  // Count ties as half a win among the 990 possible turn-river pairs.
  const matchups=[
    [pair[0],'QdJc',['JdTc','KdTs','QsQc'],[682,823,93.5]],
    [mono[0],'Kc9s',['Kd8h','KdJc','QsJc'],[882,477,638]],
    [mono[1],'QcJd',['Ts9d','Th9d'],[476.5,748]],
  ];
  for(const [id,bb,button,wins] of matchups){
    const board=nodes[id].board;
    const reachable=new Set(JSON.parse(deals[id].players.BTN.rows).map(([c])=>c));
    assert.ok(physical(id).some(r=>r.c===bb&&r.w>0));
    assert.ok(button.every(c=>reachable.has(c)));
    assert.deepEqual(Array.from(showdownRates(board,bb,button),v=>fix(990*v)),wins);
  }
});

test('the top pair and flush crossover reverses the trend for two button hands facing the raise',()=>{
  const [rates,samples,mix,equity]=charts(1);
  const king=c=>/^K[^K72]$/.test(c[0]+c[2]);
  const flush=c=>c[1]==='s'&&c[3]==='s';
  assert.deepEqual(rates,[king,flush].flatMap(group=>mono.map(id=>classRaise(id,group))));
  assert.deepEqual(rates,[37.9,19.9,3,27.9,45.1,45.7]);
  assert.deepEqual(samples,[14.7,100,.1,1.3]);
  assert.deepEqual(mix,[29.1,2.5,34.9,43.1,8.6,19.2]);
  assert.deepEqual(equity,[31.7,35.8,37.6,59.6,56.5,53.5]);
  const flop=JSON.parse(suits[mono[0]].rows);
  const gaps=['Kc9s','As7h'].map(h=>{
    const ev=flop.find(([c])=>c===h).slice(3+suits[mono[0]].actions.length);
    return fix((ev[2]-ev[1])/100000,3);
  });
  assert.deepEqual(gaps,[.067,-.18]);
  for(const [i,id] of mono.entries()){
    const source=equities[id];
    for(const [j,h] of ['AhQd','KcQd'].entries()){
      const row=source.rows[source.combos.match(/..../g).indexOf(h)];
      const legal=physical(id,h);
      const mass=source.actions.slice(2).map((_,k)=>sum(legal,r=>r.w*r.raises[k]));
      const eq=sum(mass.map((w,k)=>w*row[k+2]),x=>x)/sum(mass,x=>x)/1000;
      assert.equal(fix(eq),equity[3*j+i]);
    }
  }
});

test('an unchanged call percentage hides more than thirty weighted combos in each direction',()=>{
  const [rates,changes,examples,deny]=charts(2);
  assert.deepEqual(rates,[32.6,39,52.4,52.4,15,8.6]);
  const first=physical(mono[1],'Ts9d'),last=new Map(physical(larger,'Ts9d').map(r=>[r.c,r]));
  const diff=first.map(r=>{
    assert.equal(r.w,last.get(r.c).w);
    return r.w*(last.get(r.c).call-r.call);
  });
  assert.equal(first.length,last.size);
  assert.deepEqual(changes,[sum(diff,x=>Math.min(0,x)),sum(diff,x=>Math.max(0,x)),sum(diff,x=>x)].map(v=>fix(v,2)));
  assert.deepEqual(changes,[-30.47,30.77,.3]);
  assert.deepEqual(examples,[90.1,0,42.7,83.4,54.4,92.5]);
  assert.deepEqual(deny,[9.47,12.23,14.76,18.81]);
  const loss=['Ts9d','Th9d'].flatMap(h=>[mono[1],larger].map(id=>{
    const rows=physical(id,h),source=equities[id];
    const folded=sum(rows,r=>r.w*r.fold);
    const btn=source.rows[source.combos.match(/..../g).indexOf(h)][0]/100000;
    return fix(100*(1-btn)*folded/sum(rows,r=>r.w),2);
  }));
  assert.deepEqual(deny,loss);
  const raw=JSON.parse(deals[rare].players.BTN.rows).find(([c])=>c==='Ts9d');
  assert.ok(raw[1]>=.005&&raw[1]<.00501);
});

test('T♠️9🔷 在 K♠️7♠️2♠️ 擋掉的同花和頂對原本都在大盲的兩個防守範圍內',()=>{
  const lesson=lessons.find(l=>l.id==='reply-same-call');
  const hero=lesson.replyStudy.combo;
  const examples=lesson.sections.find(s=>s.followCombo===hero).paragraphs[0];
  for(const id of [mono[1],larger]){
    const before=physical(id).filter(r=>r.w>0&&examples.includes(boardText(r.c)));
    const after=physical(id,hero);
    const removed=before.filter(r=>!after.some(other=>other.c===r.c));
    assert.ok(removed.some(r=>r.c[1]==='s'&&r.c[3]==='s'),id+' 同花');
    assert.ok(removed.some(r=>r.c[0]==='K'&&r.c[2]==='9'),id+' 頂對');
    assert.equal(after.length,820);
  }
});
