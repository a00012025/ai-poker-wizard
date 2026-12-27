import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {deck} from './study/board.js';
import {handClass,classSize} from './study/hand-classes.js';
import {showdownHands} from './study/runout.js';
import {lessonStudy} from './study/lesson-study.js';
import {quarterEight} from './study/content/preflop/squeeze-quarter-eight.js';

const utg='sq25-BB-R8.1-UTG',bb=nodes[utg].parent,hj=nodes[bb].parent,open=nodes[hj].parent;
const [fold,call,jam]=['F','C','RAI'].map(action=>utg+'-'+action);
const over=jam+'-C';
const values=(l,i)=>l.sections[i].chart.rows.map(r=>r[1]);
const [aq,ten]=quarterEight;

test('HJ has already invested 2.1bb and acts after BB and the UTG response on each replay',()=>{
  assert.deepEqual(quarterEight.map(l=>l.id),['squeeze-quarter-ace-queen','squeeze-quarter-last-ten']);
  for(const [l,id,holding] of [[aq,call,'AsQs'],[ten,jam,'TsTd']]){
    const {controls:c}=lessonStudy(l);
    assert.equal(c.nodeIds[0],id);
    assert.equal(c.holding,holding);
    assert.equal(c.examples[0],handClass(holding));
    const pick=key=>c.examples[c.nodeIds.indexOf(key)];
    assert.equal(pick(fold),l===aq?'AQo':'99');
    assert.equal(pick(utg),l===aq?'AA':'TT');
    const line=[open,hj,bb,utg,fold,call,jam];
    if(l===ten)line.push(over);
    assert.deepEqual(new Set(c.nodeIds),new Set(line));
    c.nodeIds.forEach((key,i)=>{
      assert.ok(nodes[key].hands[c.examples[i]].reach>0,key);
      assert.equal(nodes[key].mode,'ChipEV');
      assert.deepEqual(nodes[key].stacks,Array(8).fill(25));
    });
  }
  assert.deepEqual([fold,call,jam].map(k=>nodes[k].pot),[13.8,19.8,36.7]);
  for(const a of ['F','C','RAI']){
    const n=nodes[utg+'-'+a];
    assert.equal(n.line[0],'R2.1-F-F-C-F-F-F-R8.1-'+a);
    assert.equal(n.actor,'HJ');
    assert.deepEqual(n.actions.map(v=>v.code),a==='RAI'?['F','C']:['F','C','RAI']);
  }
});

test('AQs and AQo both remove one ace and one queen but leave different suited AQ combinations',()=>{
  assert.deepEqual(values(aq,0),[4,6.696,1.24]);
  assert.deepEqual(values(aq,1),[2.231,1.263,.915,-.445,.64,-.22]);
  assert.deepEqual(values(aq,2),[3.9,3.816,3.32,2.288,0,0]);
  assert.deepEqual(values(aq,3),[1.908,2.226,.72,.84,3,2]);
  assert.deepEqual(values(aq,5),[48.64,51.94,45.79,49.44,38.09,38.25]);
  assert.deepEqual(values(aq,7),[1.263,1.281,-.445,-.752,-.22,-1.592]);
  assert.deepEqual(values(aq,8),[-3.532,-6.111,-6.307]);
  assert.equal(nodes[call].hands.AQs.freq[2],.912);
  assert.equal(nodes[call].hands.AQo.freq[0],1);
  assert.equal(nodes[jam].hands.AQs.freq[0],1);
});

// Enumerate both exact hands together. The two ranges cannot be treated
// as independent after simply removing HJ's two known cards.
function opponents(hero,targets,shove=false){
  const rest=deck.filter(c=>!hero.includes(c));
  const holding=(node,i)=>rest.flatMap((a,k)=>rest.slice(k+1).flatMap(b=>{
    const name=handClass(a+b),row=node.hands[name];
    if(!row?.freq[i])return [];
    return [{a,b,name,w:row.reach*row.freq[i]/classSize(name)}];
  }));
  const raises=holding(nodes[bb],2),replies=holding(nodes[utg],shove?2:1);
  const hits=targets.map(()=>0);
  let total=0;
  for(const a of raises)for(const b of replies){
    if(a.a===b.a||a.a===b.b||a.b===b.a||a.b===b.b)continue;
    total+=a.w*b.w;
    targets.forEach((hands,i)=>{
      if(hands.includes(a.name)||(!shove&&hands.includes(b.name)))hits[i]+=a.w*b.w;
    });
  }
  return hits.map(x=>+(100*x/total).toFixed(2));
}

test('count an overlapping premium hand once, and adjust overpair cutoffs for the pair held',()=>{
  const rates=['AsQs','AsQd','KsQs'].map(h=>opponents(h,[['AA'],['AA','KK','QQ']]));
  assert.deepEqual(values(aq,4),[...rates.map(v=>v[0]),...rates.map(v=>v[1])]);
  const pairs=['AA','KK','QQ','JJ','TT','99'];
  const higher=['8s8d','9s9d','TsTd','JsJd'].map((h,i)=>opponents(h,[pairs.slice(0,6-i)])[0]);
  assert.deepEqual(values(ten,4),higher);
});

test('on Js8s3c with AA and KK exposed, making a flush and winning are different events',()=>{
  const outcome=hero=>{
    const holdings={HJ:hero,UTG:'AhAc',BB:'KhKd'},flop='Js8s3c';
    const left=deck.filter(c=>!(flop+Object.values(holdings).join('')).includes(c));
    assert.equal(left.length,43);
    let made=0,wins=0,ties=0,flushLoss=0;
    for(let i=0;i<left.length;i++)for(const b of left.slice(i+1)){
      const {HJ,UTG,BB}=showdownHands(flop+left[i]+b,holdings);
      const other=Math.max(UTG.value,BB.value);
      const flush=[5,8].includes(HJ.hand.category);
      made+=Number(flush);
      wins+=Number(HJ.value>other);
      ties+=Number(HJ.value===other);
      flushLoss+=Number(flush&&HJ.value<other);
    }
    return {made,wins,ties,flushLoss};
  };
  const suited=outcome('AsQs'),offsuit=outcome('AsQd');
  assert.deepEqual(suited,{made:342,wins:343,ties:0,flushLoss:14});
  assert.deepEqual(offsuit,{made:45,wins:69,ties:0,flushLoss:1});
  assert.match(aq.sections[6].paragraphs.join(''),/J♠️8♠️3☘️/);
  assert.deepEqual(values(aq,6),[suited.made,offsuit.made,suited.wins,offsuit.wins]);
});

test('TT is a rare initial flat, 99 reshoves more combos after UTG folds, and 88 or 99 rarely continues three-way',()=>{
  assert.deepEqual(values(ten,0),[4.98,4.476,.96,1.068]);
  assert.deepEqual(values(ten,1),[1.93,0,37.97,0,76.25,91.25,0,93.26]);
  assert.deepEqual(values(ten,2),[-.141,-.759,-.01,-.623,.544,.578,1.833,1.881]);
  assert.deepEqual(values(ten,3),[.504,.288,2.508,1.692,0,.588,1.308,2.556]);
  assert.equal(nodes[bb].hands.TT.freq[3],1);
  assert.deepEqual(ten.sections.slice(0,5).map(s=>s.chart.unit),[' 組','%','bb',' 組','%']);
});

test('a shove from UTG leaves BB live, so a heads-up estimate cannot serve as the HJ decision EV',()=>{
  assert.deepEqual(values(ten,5),[38.42,29.93]);
  assert.deepEqual(values(ten,6),[.28,-1.749,.264,-2.193,2.347,-.414,5.903,1.922]);
  assert.deepEqual(values(ten,7),[28.04,30.4,28.82]);
  assert.deepEqual(values(ten,8),[42.36,42.21,48.33,44.07]);
  assert.equal(nodes[jam].hands.TT.freq[1],0);
  assert.equal(nodes[jam].hands.JJ.freq[1],1);
  assert.match(ten.sections[6].chart.insight,/單挑/);
});

test('when HJ calls UTG, only AA, KK and suited AK continue in BB, with blockers from both opponents',()=>{
  const n=nodes[over],{controls:c}=lessonStudy(ten);
  assert.equal(n.parent,jam);
  assert.equal(n.actor,'BB');
  assert.equal(n.line[0],'R2.1-F-F-C-F-F-F-R8.1-RAI-C');
  assert.equal(n.pot,59.6);
  assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
  const calls=Object.keys(n.hands).filter(h=>n.hands[h].freq[1]>0).sort();
  assert.deepEqual(calls,['AA','AKs','KK']);
  assert.deepEqual(calls.map(h=>n.hands[h].reach*n.hands[h].freq[1]),[6,3.416,6]);
  assert.ok(c.nodeIds.includes(over));
  assert.ok(calls.includes(c.examples[c.nodeIds.indexOf(over)]));
  const rates=['8s8d','9s9d','TsTd','JsJd'].map(h=>opponents(h,[calls],true)[0]);
  assert.deepEqual(values(ten,9),[35.59,...rates]);
  assert.match(ten.sections[9].chart.insight,/假設/);
  assert.ok(articleText(articleById.get(ten.id)).includes('/spot/'+over));
});

test('the required three-way share offsets the heads-up surplus, not the entire price twice',()=>{
  const breakEven=values(ten,10);
  assert.deepEqual(breakEven,[23.7,15.72]);
  for(const [i,p,hu] of [[0,.3299,.4236],[1,.3518,.4833]]){
    const received=(1-p)*59.6*hu+p*76.5*breakEven[i]/100;
    assert.ok(Math.abs(received-22.9)<.004);
  }
  assert.match(ten.sections[10].chart.insight,/單挑/);
});

test('both public pages keep the three HJ responses, the earlier actions and each comparison in Markdown',()=>{
  for(const id of ['squeeze-quarter-ace-queen','squeeze-quarter-last-ten']){
    const entry=articleById.get(id);
    assert.ok(entry,id);
    const md=articleText(entry);
    for(const key of [open,hj,bb,utg,fold,call,jam])assert.ok(md.includes('/spot/'+key),key);
    for(const {chart:c,paragraphs} of entry.lesson.sections){
      assert.ok(paragraphs[c.after],c.label);
      assert.ok(md.includes(c.label)&&md.includes(c.insight),c.label);
      for(const [name,n] of c.rows)assert.ok(md.includes(name)&&md.includes(+n.toFixed(5)+c.unit),name);
    }
  }
});
