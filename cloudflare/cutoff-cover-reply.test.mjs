import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import tables from './study/icm.json' with {type:'json'};
import nodes from './study/data.js';
import showdown from './study/showdown.json' with {type:'json'};
import {classes,handClass,ranks} from './study/hand-classes.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {lessonSequence,lessonExample} from './study/learning.js';
import {approachText} from './study/approach-text.js';

import {cutoffCoverReply} from './study/content/icm/cutoff-cover-reply.js';
import {studyText} from './study/documents.js';
import {readingPage,readerData} from './study/reader.js';
import {inlineCards} from './study/notation.js';

const ids=[8011,9765,10246,11623,11617];
const stages=['chip','250','180','160','152'];
const three=[7,7,6,7,6];
const four=ids.map((num,i)=>'fu-'+num+'-CO-BB-R'+three[i]);
const paid=i=>i?'R24':'RAI';
const last=(i,small=false)=>four[i]+'-'+(small?'R12':paid(i));
const round=(x,d=2)=>+x.toFixed(d);
const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s));

// Enumerate the live pairs once. CO has to both open and choose the quoted
// 4bet, so a unit-weight hand cannot be copied from CO's response in isolation.
function versus(i,holding,small=false,select=()=>true){
  const co=nodes[four[i]],bb=nodes[co.parent],open=nodes[bb.parent];
  const a=open.actions.findIndex(x=>x.code==='R2');
  const b=co.actions.findIndex(x=>x.code===(small?'R12':paid(i)));
  const hero=holding?classes.indexOf(handClass(holding)):null,mass=new Map();
  const live=deck.filter(c=>!holding.includes(c));
  assert.equal(live.length,holding?50:52);
  let won=0,total=0,part=0;
  for(const [index,first] of live.entries())for(const other of live.slice(0,index)){
    const h=handClass(first+other);
    const w=open.hands[h].freq[a]*(co.hands[h]?.freq[b]??0);
    if(!w)continue;
    mass.set(h,(mass.get(h)??0)+w);
    total+=w;
    if(select(h))part+=w;
    if(holding)won+=w*showdown.matrix[hero][classes.indexOf(h)]/10000;
  }
  return {mass,equity:round(100*won/total),total:round(total),part:round(part),share:round(100*part/total)};
}

const seven=[0,1,3],six=[2,4];
const article=key=>cutoffCoverReply.find(l=>l.id==='cutoff-cover-'+key);
const values=(key,i)=>article(key).sections[i].chart.rows.map(([,x])=>x);
const risk=(i,hero,villain)=>tables.find(t=>t.id==='t'+ids[i]).rp[hero*8+villain];
const pct=x=>round(100*x);
const wager=(i,code)=>nodes[four[i]].actions.findIndex(a=>a.code===code);
const bb=(i)=>nodes[nodes[four[i]].parent];
const mass=(n,code)=>Object.values(n.hands).reduce((s,h)=>s+h.reach*h.freq[n.actions.findIndex(a=>a.code===code)],0);

test('TT calls every jam at 7bb but different amounts of TT reached the decision',()=>{
  assert.equal(article('seven')?.focus,'TT');
  assert.deepEqual(values('seven',0),[61.24,46.15,35.79]);
  const arrive=seven.map(i=>6*bb(i).hands.TT.freq[2]);
  assert.deepEqual(arrive.map(x=>round(x,4)),[.1074,6,1.6572]);
  for(const i of seven){
    const n=nodes[last(i)];
    assert.deepEqual(n.hands.TT.freq,[0,1]);
    assert.equal(n.hands.TT.reach,round(6*bb(i).hands.TT.freq[2],4));
    assert.equal(n.actions[1].code,'C');
  }
  assert.deepEqual(values('seven',1),arrive.map(x=>round(x,4)));
  assert.deepEqual(values('seven',2),[53.67,55.88,47.77]);
  assert.deepEqual(values('seven',3),seven.flatMap(i=>[
    versus(i,'TsTd',false,h=>h.length===2&&'23456789'.includes(h[0])).part,
    versus(i,'TsTd',false,h=>h.length===2&&'JQKA'.includes(h[0])).part,
  ]));
  assert.deepEqual(values('seven',4),seven.map(i=>versus(i,'TsTd').equity));
  assert.deepEqual(values('seven',5),[1,3].flatMap(i=>[pct(risk(i,7,4)),pct(risk(i,4,7))]));
  assert.deepEqual(values('seven',6),[-1.11469,-.17368,-.00258,2.21432]);
});

test('a lower BB call rate can leave more actual calls at 6bb while AQs faces more AK',()=>{
  assert.equal(article('six')?.focus,'AQs');
  assert.deepEqual(values('six',0),[36.14,31.67]);
  assert.deepEqual(values('six',1),six.flatMap(i=>[
    round(mass(bb(i),'R6')),round(mass(nodes[last(i)],'C'))]));
  assert.deepEqual(values('six',2),[1.81,11.57]);
  assert.deepEqual(values('six',4),six.flatMap(i=>[
    versus(i,'AsQs',false,h=>['A2s','A3s','A4s','A5s'].includes(h)).share,
    versus(i,'AsQs',false,h=>h.startsWith('AK')).share,
  ]));
  assert.deepEqual(values('six',5),six.flatMap(i=>['AsQs','As4d'].map(h=>versus(i,h).equity)));
  assert.deepEqual(values('six',6),six.flatMap(i=>[pct(risk(i,7,4)),pct(risk(i,4,7))]));
  assert.deepEqual(values('six',7),[1.33156,-1.23533,.64543,-1.30902]);
  for(const i of six){
    assert.deepEqual(nodes[last(i)].hands.AQs.freq,[0,1]);
    assert.deepEqual(nodes[last(i)].hands.A4o.freq,[1,0]);
    assert.ok(risk(i,4,7)>risk(i,7,4));
  }
});

test('A5s removes fewer BB folds than A4s, although the known call mass remains identical',()=>{
  const result=[];
  for(const holding of ['As4s','As5s']){
    let folds=0,calls=0,unknown=0;
    const live=deck.filter(c=>!holding.includes(c));
    for(const [j,c] of live.entries())for(const d of live.slice(0,j)){
      const h=handClass(c+d);
      const w=bb(4).hands[h].freq[2],end=nodes[last(4)].hands[h];
      if(!end){unknown+=w;continue;}
      folds+=w*end.freq[0];
      calls+=w*end.freq[1];
    }
    assert.equal(round(unknown,4),.021);
    result.push(round(folds,4),round(calls,4));
  }
  assert.deepEqual(result,[81.3132,36.477,83.1435,36.477]);
  assert.deepEqual(values('six',3),result);
});

test('after CO raises only to 12bb the pocket kings and suited AK fraction is conditional on the BB cards',()=>{
  assert.equal(article('twelve')?.focus,'AQs');
  assert.deepEqual(values('twelve',0),six.map(i=>round([...versus(i,'',true).mass.values()].reduce((s,w)=>s+w,0),3)));
  assert.deepEqual(values('twelve',1),[.48,42.75,16.72,25.31]);
  assert.deepEqual(values('twelve',2),six.map(i=>versus(i,'AsQs',true,h=>['KK','AKs'].includes(h)).share));
  assert.deepEqual(values('twelve',3),[3.35,96.65,99.61,.39]);
  assert.deepEqual(values('twelve',4),[1.69,0,.74,68.77,0,78.22]);
  assert.deepEqual(values('twelve',5),[.06472,.50204,-.08924,-.42244]);
  const estimated=six.flatMap(i=>{
    const {equity,mass}=versus(i,'AsQs',true),end=nodes[last(i,true)+'-R24'];
    let count=0,won=0;
    for(const [h,weight] of mass){
      if(!end.hands[h])continue;
      const paid=weight*end.hands[h].freq[1];
      count+=paid;
      won+=paid*showdown.matrix[classes.indexOf('AQs')][classes.indexOf(h)]/10000;
    }
    return [equity,pct(won/count)];
  });
  assert.deepEqual(estimated,[49.99,39.33,44.22,39.97]);
  assert.deepEqual(values('twelve',6),estimated);
  for(const i of six){
    assert.equal(nodes[last(i,true)].actions.find(a=>a.code==='R24').jam,true);
    assert.equal(nodes[four[i]].actions[wager(i,'R12')].jam,false);
  }
});

test('CO response to BB 5bet is bounded by all 4bets, including hands with no last reply',()=>{
  assert.equal(article('four')?.focus,'A4o');
  assert.deepEqual(values('four',0),[20.87,3.99,75.14,64.22,11.14,24.64]);
  assert.deepEqual(values('four',1),six.map(i=>round(
    12*bb(i).hands.A4o.freq[2]*nodes[last(i,true)].hands.A4o.freq[2])));
  assert.deepEqual(values('four',2),[31.31,13.75]);
  const bounds=[],totals=[];
  for(const i of six){
    const id=last(i,true)+'-R24',end=nodes[id];
    assert.ok(article('four').nodeIds.includes(id));
    assert.equal(end.parent,last(i,true));
    assert.equal(end.line[0],'F-F-F-F-R2-F-F-R6-R12-R24');
    assert.equal(end.actor,'CO');
    assert.equal(end.pot,37.5);
    assert.deepEqual(end.actions.map(a=>a.code),['F','C']);
    assert.equal(lessonExample(article('four'),article('four').nodeIds.map(k=>nodes[k]))(end),'AJo');
    const raw=versus(i,'',true).mass,missing=[];
    let full=0,known=0;
    for(const [hand,weight] of raw){
      full+=weight;
      if(!end.hands[hand])missing.push(hand);
      else{
        assert.equal(round(weight,6),end.hands[hand].reach);
        known+=weight;
      }
    }
    assert.deepEqual(missing.sort(),i===2?['A7o','AJs','AKo','TT']:['A4s','AA','AQs','KJo']);
    assert.equal(raw.size-missing.length,Object.keys(end.hands).length);
    totals.push(round(full,5),round(known,5));
    const kept=versus(i,'As4d',true).mass;
    let fold=0,unknown=0,sum=0;
    for(const [hand,weight] of kept){
      sum+=weight;
      if(end.hands[hand])fold+=weight*end.hands[hand].freq[0];
      else unknown+=weight;
    }
    bounds.push(pct(fold/sum),pct((fold+unknown)/sum));
  }
  assert.deepEqual(totals,[7.59849,7.5728,1.1478,1.1204]);
  assert.deepEqual(values('four',3),totals);
  assert.deepEqual(bounds,[33.63,33.96,10.89,13.01]);
  assert.deepEqual(values('four',4),bounds);
  assert.deepEqual(values('four',5),[57.76,57.92,28.45,26.01]);
  assert.deepEqual(values('four',6),[2.68,37.46]);
  assert.deepEqual(six.map(i=>nodes[last(i,true)+'-R24'].hands.AJo.ev[1]),[-.03352,-.12999]);
  assert.deepEqual(values('four',7),[.01192,.01463,-.0743,-.37822]);
});

test('both BB replies use the 3bet weight, leaving rare 3bets without a row unassigned',()=>{
  for(const [i,missing] of [.0544,.0528,.1332,.0324,.0216].entries()){
    const parent=bb(i),j=parent.actions.findIndex(a=>a.code==='R'+three[i]);
    assert.deepEqual(parent.stacks,[22,26,28,38,24,32,36,34]);
    assert.equal(nodes[four[i]].actions[wager(i,paid(i))].jam,true);
    for(const id of [last(i),...(six.includes(i)?[last(i,true)]:[])]){
      let gap=0;
      for(const [h,d] of Object.entries(parent.hands)){
        const upstream=d.freq[j]*(h.length===2?6:h.endsWith('s')?4:12),r=nodes[id].hands[h];
        if(!r){gap+=upstream;continue;}
        // The published reach includes the terminal row's rounded frequency sum.
        const weight=r.freq.reduce((sum,x)=>sum+x,0);
        assert.ok(Math.abs(r.reach-upstream*weight)<=.00000501,id+' '+h);
      }
      assert.equal(round(gap,4),missing,id);
    }
  }
});

test('BB faces the quoted CO 4bet with the correct invested amount, tournament and risk direction',()=>{
  const used=new Set();
  for(const article of cutoffCoverReply){
    const seq=lessonSequence(article), parts=article.approachStudy.split('/');
    const d=inspectApproach(approachState(parts));
    const n=d.current.node;
    assert.equal(n.actor,'BB');
    assert.equal(d.current.opponent,'CO');
    assert.equal(d.current.id,seq[0]);
    assert.equal(lessonExample(article,seq.map(k=>nodes[k]))(n),article.focus);
    assert.equal(d.hand,article.focus);
    assert.equal(d.metric,article.focus==='A4o'?'jam':'call');
    if(d.metric==='jam')assert.deepEqual([d.reference,d.current].map(p=>round(p.count)),values('four',1));
    assert.equal(d.track,'near');
    assert.ok(d.current.reach>0);
    assert.ok(d.reference.reach>0);
    const i=stages.indexOf(d.step);
    assert.deepEqual(article.pressurePreset,{track:'near',remaining:+stages[i],hero:7,villain:4});
    const small=seq[0].endsWith('R12');
    const sz=small?12:24;
    const group=three[i]===6?[2,4]:[0,1,3];
    assert.deepEqual(d.price,{cost:sz-three[i],refund:0,final:sz*2+1.5,behind:[],closed:!small});
    assert.deepEqual(d.points.map(p=>p.id),group.map(j=>last(j,small)));
    assert.equal(seq.length,new Set(seq).size);
    const md=approachText(parts);
    for(const x of [d.price.cost+'bb',d.price.final+'bb','BB 對 CO'])assert.ok(md.includes(x),x);
    for(const j of group){
      const id=last(j,small),end=nodes[id],co=nodes[four[j]],bb=nodes[co.parent];
      assert.ok(seq.includes(id)&&seq.includes(four[j])&&seq.includes(co.parent));
      assert.equal(end.parent,four[j]);
      assert.equal(end.line[0],co.line[0]+'-'+(small?'R12':paid(j)));
      assert.equal(end.pot,three[j]+sz+1.5);
      assert.deepEqual(end.stacks,bb.stacks);
      used.add(id);
    }
    for(const s of article.sections){
      assert.ok(s.chart&&s.chart.rows.length);
      assert.ok(s.chart.rows.every(([,v])=>Number.isFinite(v)));
    }
  }
  assert.equal(used.size,7);
});

test('the opening replay, same-price panel and copied lesson show the same cards and action',()=>{
  for(const [key,cards] of [['seven','TsTd'],['six','AsQs'],['twelve','AsQs'],['four','As4d']]){
    const l=article(key);
    assert.equal(l?.holding,cards);
    const {lesson,rows}=readerData(l),html=readingPage(l),md=studyText('/study/lesson/'+exampleId(l.id));
    assert.equal(lesson.holding,cards);
    assert.equal(handClass(cards),lesson.examples[0]);
    assert.equal(rows[0].actor,'BB');
    assert.equal(rows[0].line[0],nodes[l.nodeIds[0]].line[0]);
    assert.equal(lesson.approachStudy,l.approachStudy);
    assert.ok(html.includes('data-material="approach"'));
    assert.ok(md.includes(approachText(l.approachStudy.split('/')).replace(/^#/gm,'##')));
    for(const [i,id] of l.nodeIds.entries()){
      assert.ok(md.includes('/spot/'+id+'/'+lesson.examples[i]+'.md'));
      assert.ok(nodes[id].hands[lesson.examples[i]].reach>0,id);
    }
    for(const {chart} of l.sections){
      assert.ok(html.includes(inlineCards(chart.label)));
      assert.ok(md.includes(chart.label));
    }
  }
});
