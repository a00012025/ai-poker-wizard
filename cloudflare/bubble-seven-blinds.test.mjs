import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {handClass} from './study/hand-classes.js';
import {priceToContinue} from './study/approach-returns.js';
import {versus} from './study/content/core/defence-ranges.js';
import {jamShiftData} from './study/jam-shift-study.js';
import {shiftRows} from './study/jam-shift-display.js';
import {articleText} from './study/documents.js';
import {readerData} from './study/reader.js';

const lj='fu-11617-LJ-back',hj='fu-11617-HJ-back';
const fourteen='pair-'+lj+'-SB-R14',sixteen='pair-'+hj+'-SB-R16';
const ljJam='pair-'+lj+'-SB-R28',hjJam='pair-'+hj+'-SB-R36';
const ljChip='pair-fu-8011-LJ-back-SB-RAI',hjChip='pair-fu-8011-HJ-back-SB-R36';
const article=k=>{
  const lesson=articleById.get('bubble-seven-'+k)?.lesson;
  assert.ok(lesson,'bubble-seven-'+k);
  return lesson;
};
const plot=(k,i)=>article(k).sections[i].chart;
const values=(k,i)=>plot(k,i).rows.map(([,value])=>value);

test('previous opener lessons show the actual SB response and condition estimates on its calls',()=>{
  for(const [k,id,h,eq] of [['jack',ljJam,'AJo',25.51],['kings',hjJam,'KJs',28.32],['tens',hjJam,'A2s',29.74]]){
    const l=article(k);
    assert.ok(l.nodeIds.includes(id),k);
    assert.equal(+(100*versus(id,h,'C').eq).toFixed(2),eq);
    assert.ok(l.sections.flatMap(s=>s.paragraphs).join('').includes(eq+'%'));
  }
  const l=article('aces');
  assert.ok(l.nodeIds.includes(fourteen));
  const n=nodes[fourteen];
  assert.deepEqual(n.hands.KK.freq,[0,0,1]);
  const [fold,flat,push]=n.hands.KK.ev;
  for(const x of [flat-fold,push-fold])assert.ok(l.resolution.includes(x.toFixed(5)));
});

test('the ATs example distinguishes a 160-player subset from a hypothetical shove with 152 left',()=>{
  const l=articleById.get('third-early-ten').lesson;
  const subset=versus('od-11623-LJ-SB','ATs','R7').kept.filter(r=>['QQ','KK','AA','AKs','AKo'].includes(r.name));
  const total=subset.reduce((s,r)=>s+r.w,0);
  const eq=+(100*subset.reduce((s,r)=>s+r.w*r.eq,0)/total).toFixed(2);
  assert.equal(eq,29.34);
  assert.equal(nodes[lj].hands.ATs.freq.at(-1),0);
  const called=+(100*versus(ljJam,'ATs','C').eq).toFixed(2);
  assert.equal(called,29.89);
  assert.ok(l.nodeIds.includes(ljJam));
  const section=l.sections[2];
  assert.ok(section.chart.insight.includes(eq+'%'));
  assert.ok(section.paragraphs.some(p=>p.includes('152 人')&&p.includes(called+'%')));
});

test('SB replay keeps the hand, the intervening BB fold and the amount to match the last raise',()=>{
  for(const [k,id,cards,pot,cost,final] of [
    ['deuce',fourteen,'As2s',23,7,30],
    ['connector',sixteen,'7s6s',26,8,34],
    ['last-jack',ljChip,'AsJd',37,21,58],
    ['last-queen',hjJam,'AsQd',46,28,74],
  ]){
    const l=article(k),{controls:c}=lessonStudy(l);
    assert.deepEqual([c.nodeIds[0],c.holding,c.examples[0]],[id,cards,handClass(cards)]);
    const n=nodes[id],price=priceToContinue(n);
    assert.equal(n.actor,'SB');
    assert.ok(nodes[n.parent].line[0].endsWith('-F'));
    assert.deepEqual([n.pot,price.cost,price.final,price.closed],[pot,cost,final,n.actions.length===2]);
    assert.equal(c.nodeIds.length,new Set(c.nodeIds).size);
    for(const [i,ref] of c.nodeIds.entries()){
      assert.ok(nodes[ref].hands[c.examples[i]]?.reach>0,k+' '+ref);
      assert.deepEqual(nodes[ref].stacks,n.stacks);
    }
    for(const {paragraphs,chart:g,jamShift} of l.sections){
      if(jamShift){assert.ok(c.nodeIds.includes(jamShift.id));continue;}
      assert.ok(g.insight&&paragraphs[g.after]);
      assert.equal(new Set(g.rows.map(([label])=>label)).size,g.rows.length);
      assert.ok(g.rows.every(([label,v])=>label&&Number.isFinite(v)),g.label);
      if(Array.isArray(g.colors))assert.equal(g.colors.length,g.rows.length);
    }
  }
});

test('the same 21bb over LJ is paid from two different 3bet ranges, leaving TT and AQs thin in only one',()=>{
  const k='last-jack',l=article(k);
  for(const id of [ljChip,ljJam]){
    assert.ok(l.nodeIds.includes(id));
    assert.equal(nodes[id].pot,37);
    assert.equal(priceToContinue(nodes[id]).cost,21);
    assert.equal(priceToContinue(nodes[id]).final,58);
    assert.equal(nodes[id].actions[1].jam,false);
  }
  assert.deepEqual(values(k,0),[36.21,35.07,36.24,38.21,40.34]);
  assert.deepEqual(values(k,1),[36.26,49.27,13.35,8.47]);
  assert.deepEqual(values(k,2),[0,3.59,.53,.51]);
  assert.deepEqual(values(k,3),[62.57,33.44]);
  assert.deepEqual(values(k,4),[5.84,.1,4,.08,6,6]);
  assert.deepEqual(values(k,5),[-1.11458,-1.15544,.535,.84231]);
  assert.equal(plot(k,1).colors,'raise');
  for(const i of [2,3,4])assert.equal(plot(k,i).colors,'call');
  assert.equal(plot(k,5).unit,' GTOW EV');
  for(const h of ['77','AJo','JTs']){
    assert.equal(nodes['od-11617-LJ-SB'].hands[h].freq[1],1);
    assert.equal(nodes[ljJam].hands[h],undefined);
  }
  assert.deepEqual(nodes['od-8011-LJ-SB'].hands.AJo.freq,[0,.3749,.4927,.1324]);
  assert.equal(nodes[ljChip].hands.AJo.freq[1],.6071);
  const tiny=nodes['od-11617-LJ-SB'].hands.A4s;
  assert.equal(tiny.reach*tiny.freq[2],.004);
  assert.equal(nodes[ljJam].hands.A4s,undefined);
  assert.ok(l.sections[3].chart.insight.includes('0.004 組'));
});

test('calling HJ costs less near the bubble, yet AQo competes for tournament equity and nearly always folds',()=>{
  const k='last-queen',l=article(k);
  assert.ok(l.nodeIds.includes(hjChip));
  assert.ok(l.nodeIds.includes('od-11617-LJ-SB'));
  assert.deepEqual(nodes['od-11617-LJ-SB'].hands.AQo.freq,[0,1,0,0]);
  assert.equal(nodes['od-8011-HJ-SB'].hands['77'].freq[2],.0026);
  assert.equal(nodes[hjChip].hands['77'],undefined);
  assert.ok(l.sections[1].chart.insight.includes('0.0156 組'));
  assert.deepEqual(nodes[hjChip].actions.map(a=>a.code),['F','C']);
  assert.equal(nodes[hjJam].actions[1].jam,true);
  assert.deepEqual(values(k,0),[38.51,37.84]);
  assert.deepEqual(values(k,1),[100,.04,100,100,2.43,0]);
  assert.deepEqual(values(k,2),[42.47,50.88,45.36,53.32,37.76,47.31]);
  assert.deepEqual(values(k,3),[2.31,15.41,5.18,1.33,11.1,5.36]);
  assert.deepEqual(values(k,4),[9.35,13.11]);
  assert.deepEqual(values(k,5),[-.91576,-.03713,.47629,.93846]);
  assert.equal(plot(k,1).colors,'call');
  assert.equal(plot(k,3).colors,'jam');
  assert.equal(plot(k,5).unit,' GTOW EV');
  const {reader}=jamShiftData(l.sections[6].jamShift);
  for(const [h,freq,eq] of [['A2s',0,[49.88,52.37,46.2,57.6]],['AKs',1,[49.58,52.1,46.23,57.95]]]){
    const hand=reader.hands.find(x=>x.hand===h);
    assert.deepEqual(shiftRows(reader,hand,freq).map(row=>+(100*row.eq).toFixed(2)),eq);
  }
});

test('A2s and A2o remove identical ranks from the LJ min-four-bet but play differently',()=>{
  const k='deuce';
  const pair=['A2s','A2o'].map(h=>versus(lj,h,'R14'));
  assert.deepEqual(...pair.map(g=>g.kept.map(r=>[r.name,r.w])));
  assert.deepEqual(values(k,0),[99.99,99.8,99.93]);
  assert.equal(plot(k,0).colors,'raise');
  assert.deepEqual(values(k,1),[100,0,0]);
  assert.equal(plot(k,1).colors,'jam');
  assert.deepEqual(values(k,2),[2.7,1.72,2.81,5.4,1.72,3.75]);
  assert.deepEqual(values(k,3),[24.67,20.07,26.01]);
  assert.deepEqual(values(k,4),[.23743,.34813,-.0733,-.07113,-.12548,-.13189]);
  assert.equal(plot(k,4).unit,' GTOW EV');
  assert.deepEqual(values(k,5),[43.89,19.12,43.89,14.27,39.48,18.26]);
  assert.deepEqual(plot(k,5).colors,['fold',null,'fold',null,'fold',null]);
  assert.deepEqual(nodes[ljJam].hands.A2s.freq,[1,0]);
});

test('87s shoves more often, but SB holding 76s provides more actual reshoves over the HJ 16bb four-bet',()=>{
  const k='connector';
  assert.deepEqual(values(k,0),[4.76,48.5,13.8,3.51]);
  assert.deepEqual(values(k,1),[96.66,87.37,87.77,76.12]);
  assert.deepEqual(values(k,2),[.184,1.695,.484,.107]);
  assert.equal(plot(k,2).colors,'jam');
  assert.deepEqual(values(k,3),[4.52,2.43,4,3.22,2.71,1.66]);
  assert.deepEqual(values(k,4),[35.75,41.58,48.14]);
  assert.deepEqual(values(k,5),[49.89,28.93,52.72,20.53,54.18,20.72]);
  assert.deepEqual(plot(k,5).colors,['fold',null,'fold',null,'fold',null]);
  assert.deepEqual(values(k,6),[.0131,.09516,-.18103,-.31629,-.02522,-.02161]);
  assert.equal(plot(k,6).unit,' GTOW EV');
});

test('the downloadable article and the pressure panel both show the small blind’s side of the 152-player table',()=>{
  for(const [key,opponent] of [['deuce',2],['connector',3],['last-jack',2],['last-queen',3]]){
    const l=article(key),page=readerData(l).lesson;
    const md=articleText(articleById.get(l.id));
    assert.deepEqual(page.pressure,{id:'t11617',hero:6,villain:opponent,pressureMetric:'rp'});
    assert.ok(md.includes('/study/pressure/t11617/6/'+opponent));
    for(const {chart:g} of l.sections)if(g)assert.ok(md.includes(g.label));
  }
});

test('after the SB five-bet only the opener can act and previously committed chips stay in the pot',()=>{
  const k='last-call',l=article(k),{controls:c}=lessonStudy(l);
  assert.equal(c.holding,'AsJd');
  for(const [i,parent,pot,cost,final] of [[0,fourteen,44,14,58],[1,sixteen,54,20,74]]){
    const n=nodes[c.nodeIds[i]];
    assert.equal(n.parent,parent);
    assert.equal(n.actor,i?'HJ':'LJ');
    assert.equal(n.line[0],nodes[parent].line[0]+(i?'-R36':'-R28'));
    assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
    const p=priceToContinue(n);
    assert.deepEqual([n.pot,p.cost,p.final,p.closed],[pot,cost,final,true]);
    assert.equal(c.examples[i],'AJo');
    assert.ok(n.hands.AJo.reach>0);
    assert.ok(article(i?'connector':'deuce').nodeIds.includes(c.nodeIds[i]));
  }
  assert.deepEqual(values(k,0),[24.14,27.03]);
  assert.deepEqual(values(k,1),[3.92,6.09]);
  assert.deepEqual(values(k,2),[11.88,12,3.1,5.22,7.06,5.11,0,2.47]);
  assert.deepEqual(values(k,3),[37.87,37.52,51.76,51.29]);
  assert.equal(plot(k,1).colors,'raise');
  assert.equal(plot(k,2).colors,'jam');
  assert.deepEqual(values(k,4),[-.48378,-.15636,2.71618,3.18899]);
  assert.deepEqual(values(k,5),[-.12221,-.48378,.11271,-.11513]);
  assert.deepEqual(values(k,6),[-2.16348,-1.29186,-.6722,-.15636,2.71308]);
  assert.equal(plot(k,5).unit,' GTOW EV');
  const callers=c.nodeIds.slice(0,2).map(id=>Object.entries(nodes[id].hands).filter(([h,r])=>r.freq[1]>0).map(([h])=>h).sort());
  assert.deepEqual(callers,[['AA','AJs','AKs'],['AA','AKo','AKs','KK']]);
  assert.equal(nodes[c.nodeIds[0]].hands.AJs.reach,.2692);
  assert.ok(articleText(articleById.get(l.id)).includes('/study/pressure/t11617/2/6'));
  for(const [i,id] of c.nodeIds.entries())assert.ok(nodes[id].hands[c.examples[i]]?.reach>0);
});
