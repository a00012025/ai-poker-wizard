import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {deck} from './study/board.js';
import {classSize,handClass} from './study/hand-classes.js';
import {riverOutcomes,showdownHands} from './study/runout.js';
import {lessonStudy} from './study/lesson-study.js';
import {versus} from './study/content/core/defence-ranges.js';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {quarterOpener} from './study/content/preflop/squeeze-quarter-opener.js';

const utg='sq25-BB-R8.1-UTG',raise=nodes[utg].parent,flat=nodes[raise].parent,open=nodes[flat].parent;
const push=utg+'-C',reply=push+'-RAI',out=reply+'-F',inPot=reply+'-C';
const [kings,queens]=quarterOpener;
const values=(l,i)=>l.sections[i].chart.rows.map(row=>row[1]);

test('UTG closes after calling the squeeze, then seeing HJ push and BB fold or call',()=>{
  assert.equal(nodes[reply].line[0],'R2.1-F-F-C-F-F-F-R8.1-C-RAI');
  for(const [l,id,end,cards,pot] of [[kings,out,'F','KsQs',42.7],[queens,inPot,'C','QsQd',59.6]]){
    const n=nodes[id];
    assert.equal(n.line[0],nodes[reply].line[0]+'-'+end);
    assert.equal(n.actor,'UTG');
    assert.equal(n.pot,pot);
    assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
    const {controls:c}=lessonStudy(l);
    assert.equal(c.nodeIds[0],id);
    assert.equal(c.holding,cards);
    assert.equal(c.examples[0],handClass(cards));
    for(const key of [open,flat,raise,utg,push,reply,out])assert.ok(c.nodeIds.includes(key),key);
    for(const [i,key] of c.nodeIds.entries()){
      assert.ok(nodes[key].hands[c.examples[i]].reach>0,key);
      assert.equal(nodes[key].mode,'ChipEV');
      assert.deepEqual(nodes[key].stacks,Array(8).fill(25));
    }
  }
});

test('KJs rarely calls 8.1bb but frequently calls 25bb after BB folds, unlike KQs',()=>{
  const high=['KQs','KJs','KTs'];
  assert.deepEqual(high.map(h=>nodes[utg].hands[h].freq[1]),[.572,.054,.24]);
  assert.deepEqual(high.map(h=>nodes[out].hands[h].freq[1]),[0,.88462,.85833]);
  assert.deepEqual(values(kings,0),[2.288,.208,.96]);
  assert.deepEqual(values(kings,1),[-.956,.35,.135]);
  assert.deepEqual(values(kings,2),[3.828,1.536,1.236,.996,.876,3.648]);
  assert.deepEqual(values(kings,3),[46.23,46.28,35.67,46.27,35.6,32.26]);
  assert.deepEqual(values(kings,4),[28.53,38.22,38.64]);
  assert.deepEqual(values(kings,6),[27.86,33.61,33.42]);
});

test('turning top pair against AhQh leaves KQ only three winning rivers, versus 38 for KJ or KT',()=>{
  const wins=['Q','J','T'].map(rank=>{
    const rivers=riverOutcomes('8d3s2c'+rank+'c','Ks'+rank+'s','AhQh');
    assert.equal(rivers.length,44);
    assert.equal(rivers.filter(r=>!r.result).length,0);
    const winners=rivers.filter(r=>r.result===1);
    if(rank==='Q')assert.deepEqual(winners.map(r=>r.card).sort(),['Kc','Kd','Kh']);
    return winners.length;
  });
  assert.deepEqual(wins,[3,38,38]);
  assert.deepEqual(values(kings,5),wins);
  assert.match(kings.sections[5].paragraphs.join(''),/8🔷3♠️2☘️/);
});

test('AQs changes the ordering, and the isolated KTs estimate falls just below the required share',()=>{
  assert.deepEqual(values(kings,7),[26,26.71,24.36,29.02,23.08,28.28]);
  assert.deepEqual(values(kings,8),[28.36,26.75,28.94,28.58]);
  assert.deepEqual(values(kings,9),[26.44,27.37,26.44]);
  assert.equal(nodes[push].hands.AQs.freq[2],.912);
  assert.match(kings.sections[9].chart.insight,/假設/);
  const all=versus(push,'KQs','RAI'),aces=all.kept.find(r=>r.name==='AA');
  assert.equal(+(100*(all.won-aces.w*aces.eq)/(all.weight-aces.w)).toFixed(1),32.9);
  assert.match(kings.resolution,/32\.9%/);
});

test('a BB call improves the price but reverses the last UTG calls with QQ and JJ',()=>{
  assert.deepEqual(values(queens,0),[7.507,-.722,4.052,-.329]);
  assert.deepEqual(values(queens,1),[28.36,22.09,40.95,21.15,35.15,21.66]);
  assert.deepEqual(values(queens,2),[3.9,0,.504,2.556,.588]);
  assert.deepEqual(values(queens,3),[1.824,2,.206,.44,3.648,4,1.236,2.64]);
  assert.deepEqual(Object.keys(nodes[inPot].hands).filter(h=>nodes[inPot].hands[h].freq[1]),['AA']);
  assert.equal(nodes[inPot].hands.QQ.reach,.504);
  assert.equal(nodes[inPot].hands.JJ.reach,2.556);
});

// Directly deal two disjoint physical hands and give each combination
// its own unrounded mass. HJ's earlier flat and BB's raise are in reach.
function tally(hero){
  const cards=deck.filter(c=>!hero.includes(c));
  const range=(n,i)=>cards.flatMap((a,k)=>cards.slice(k+1).flatMap(b=>{
    const h=handClass(a+b),r=n.hands[h];
    return r?.freq[i]?[{a,b,h,w:r.reach*r.freq[i]/classSize(h)}]:[];
  }));
  const first=range(nodes[push],2),second=range(nodes[reply],1),rows=[];
  let total=0;
  for(const h of first)for(const b of second){
    if(h.a===b.a||h.a===b.b||h.b===b.a||h.b===b.b)continue;
    total+=h.w*b.w;
    rows.push([h.h,b.h,h.w*b.w]);
  }
  const mass=f=>rows.reduce((s,[h,b,w])=>s+(f(h,b)?w:0),0);
  const pct=(m,d=total)=>+(100*m/d).toFixed(2);
  const shares=key=>[pct(mass(h=>h===key)),pct(mass((_,b)=>b===key)),
    pct(mass((h,b)=>h===key&&b===key)),pct(mass((h,b)=>h===key||b===key))];
  const large=h=>h==='AA'||h==='KK';
  const top=h=>large(h)||h==='QQ';
  const withAQ=mass((h,b)=>h==='AQs'||b==='AQs');
  return {aces:shares('AA'),suited:shares('AQs'),premium:pct(mass((h,b)=>top(h)||top(b))),
    higher:pct(mass((h,b)=>hero[0]==='Q'?large(h)||large(b):top(h)||top(b))),
    conditional:pct(mass((h,b)=>(h==='AQs'&&large(b))||(b==='AQs'&&large(h))),withAQ),
    hjSuited:pct(mass((h,b)=>h==='AQs'&&large(b)),mass(h=>h==='AQs'))};
}

test('AA and AQs can overlap, and QQ+ includes ties for QQ but only higher pairs for JJ',()=>{
  const stats=['QsQd','JsJd'].map(tally);
  assert.deepEqual(values(queens,4),stats.flatMap(t=>t.suited));
  assert.deepEqual(values(queens,5),stats.flatMap(t=>t.aces));
  assert.deepEqual(values(queens,6),[...stats.map(t=>t.premium),...stats.map(t=>t.higher)]);
  assert.deepEqual(values(queens,7),stats.map(t=>t.conditional));
  assert.equal(stats[0].hjSuited,61.18);
  assert.match(queens.resolution,/61\.18%/);
});

test('one player can have AQs while AA leads both and the Q of hearts is no longer available',()=>{
  const winners=['QsQd','JsJd'].map(UTG=>{
    const hands={UTG,HJ:'AhQh',BB:'AdAc'},board='8c6s3d2s';
    const rivers=deck.filter(c=>!(board+Object.values(hands).join('')).includes(c));
    assert.equal(rivers.length,42);
    return rivers.filter(r=>{
      const {UTG:a,HJ:b,BB:c}=showdownHands(board+r,hands);
      assert.notEqual(a.value,Math.max(b.value,c.value));
      return a.value>Math.max(b.value,c.value);
    }).sort();
  });
  assert.deepEqual(winners,[['Qc'],['Jc','Jh']]);
  assert.deepEqual(values(queens,8),winners.map(w=>w.length));
  assert.match(queens.sections[8].paragraphs.join(''),/8☘️6♠️3🔷2♠️/);
});

test('both opener pages show their replay links and charts in the published Markdown',()=>{
  for(const id of ['squeeze-quarter-king-queen','squeeze-quarter-queens']){
    const e=articleById.get(id);
    assert.ok(e,id);
    const doc=articleText(e);
    for(const key of e.lesson.nodeIds)assert.ok(doc.includes('/spot/'+key),key);
    for(const {chart:c,paragraphs} of e.lesson.sections){
      assert.ok(paragraphs[c.after]);
      assert.ok(doc.includes(c.label)&&doc.includes(c.insight),c.label);
      for(const [name,n] of c.rows)assert.ok(doc.includes(name)&&doc.includes(+n.toFixed(5)+c.unit),name);
    }
  }
});
