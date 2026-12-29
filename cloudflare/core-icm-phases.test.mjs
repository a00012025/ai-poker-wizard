import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {library} from './study/catalog.js';
import {readerData} from './study/reader.js';
import {studyText} from './study/documents.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import {thirdIds} from './study/third.js';
import nodes from './study/data.js';

const lesson=key=>library.find(l=>l.id==='core-icm-'+key);
const round=(n,d=1)=>+n.toFixed(d);
const values=(key,pattern)=>{
  const sections=lesson(key).sections.filter(({chart})=>pattern.test(chart.label));
  assert.equal(sections.length,1,key+' '+pattern);
  return sections[0].chart.rows.map(([,v])=>v);
};

test('the core comparison uses the lesson hand and exact street without moving the entry drill',()=>{
  for(const [key,start,hand,target,control] of [
    ['open','ai30-BTN','AJs','od-10246-CO-BTN','od-9765-CO-BTN'],
    ['bb','t11601-BB-BTN','77','t11601-BB-BTN-jam','t9524-BB-BTN-jam'],
    ['threebet','t11601-BTN-BB3','A9o','t11601-BTN-BB3','t11588-BTN-BB3'],
    ['bvb-preflop','t11617-SB','A5s','t11617-SB','i25a-SB'],
  ]){
    const l=lesson(key),settings=readerData(l).lesson;
    assert.equal(l.nodeIds[0],start);
    assert.equal(settings.nodeIds[0],start);
    const state=approachState(settings.approachStudy?.split('/')??[]);
    assert.ok(state,key);
    const {current,reference,primary}=inspectApproach(state);
    assert.deepEqual([current.id,reference.id,state.hand],[target,control,hand]);
    assert.deepEqual(primary.map(p=>p.step),['chip','250','180','160','152']);
    assert.deepEqual(current.node.stacks,nodes[start].stacks);
    for(const id of [target,control])assert.ok(l.nodeIds.includes(id),id);
    const md=studyText('/study/lesson/'+exampleId(l.id));
    assert.ok(md.includes('/study/'+settings.approachStudy));
    for(const {chart} of l.sections)assert.ok(chart.insight&&md.includes(chart.insight),chart.label);
  }
});

test('fewer AJs combos can make up a larger fraction of the flatting range after the price drops',()=>{
  const ids=['as30-BTN','od-9765-CO-BTN','od-10246-CO-BTN','od-11623-CO-BTN','ai30-BTN'];
  const calls=[],shares=[];
  for(const [i,id] of ids.entries()){
    assert.ok(lesson('open').nodeIds.includes(id),id);
    const n=nodes[id];
    assert.equal(n.line[0],'F-F-F-F-R2');
    assert.equal(n.actions[2].code,i<2?'R6':'R4.5');
    const mass=h=>h.reach*h.freq[1]/h.freq.reduce((s,x)=>s+x);
    const flat=Object.values(n.hands).reduce((s,h)=>s+mass(h),0);
    calls.push(round(100*n.actions[1].freq));
    shares.push(round(100*mass(n.hands.AJs)/flat));
  }
  assert.deepEqual(calls,[18.8,5.3,1.6,2.5,2.4]);
  assert.deepEqual(shares,[1.6,5.7,14,12.1,12.7]);
  assert.deepEqual(values('open',/所有手牌.*平跟/),calls);
  assert.deepEqual(values('open',/平跟.*AJs/),shares);
  assert.deepEqual(ids.slice(0,2).map(id=>nodes[id].hands['87s'].freq[1]),[1,0]);
});

test('the 12bb lesson stays on its 14bb and 4bb blind table, even when comparing both incentives for JTs',()=>{
  const l=lesson('short-rfi');
  assert.equal(l.nodeIds[0],'ai20-BTN');
  assert.ok(!l.approachStudy);
  for(const id of l.nodeIds)assert.deepEqual(nodes[id].stacks,nodes['ai20-BTN'].stacks,id);
  assert.ok(l.nodeIds.includes('as20-SB-jam'));
  assert.deepEqual(values('short-rfi',/44.*JTs/),[.05,100,100,0]);
  for(const id of ['as20-SB-open','ai20-SB-open'])assert.equal(nodes[id].hands.JTs.freq.at(-1),1);
});

test('77 stops calling a true 15bb shove even as its estimated equity increases. The 14.9bb price stays separate',()=>{
  const calls=['s17636','t9572','t9524','t11588','t11601'].map(k=>{
    const id=k+'-BB-BTN-jam';
    assert.ok(lesson('bb').nodeIds.includes(id),id);
    assert.equal(nodes[id].line[0],'F-F-F-F-F-R15-F');
    return nodes[id].hands['77'].freq[1];
  });
  assert.deepEqual(calls,[1,1,1,0,0]);
  assert.deepEqual(values('bb',/77.*15bb.*勝率/),[59.9,59.2,59.2,61.3,63.7]);
  assert.ok(nodes['t9524-BTN'].actions.some(a=>a.code==='R14.9'&&!a.jam&&a.freq>0));
});

test('the 4bet counts the A9o combinations first opened to 2bb once, and excludes the earlier unreachable hand',()=>{
  const expected=[];
  for(const k of ['t11588','t11601']){
    const n=nodes[k+'-BTN-BB3'];
    assert.equal(n.line[0],'F-F-F-F-F-R2-F-R4.5');
    const mass=12*nodes[k+'-BTN'].hands.A9o.freq[1];
    assert.equal(round(mass,4),n.hands.A9o.reach);
    expected.push(round(mass,2),round(mass*n.hands.A9o.freq[2],2));
  }
  assert.equal(nodes['t9524-BTN'].hands.A9o.freq[1],0);
  assert.equal(nodes['t9524-BTN-BB3'].hands.A9o,undefined);
  assert.deepEqual(values('threebet',/A9o.*組/),expected);
});

test('the JTs squeeze comparison includes the BTN call on both trees and contrasts the BTN fold separately',()=>{
  const l=lesson('squeeze');
  assert.equal(l.nodeIds[0],'ai30-SB-sq');
  const ids=thirdIds(readerData(l).lesson.thirdStudy?.split('/')??[]);
  assert.deepEqual(ids,['ai30-SB-sq','as30-SB-sq']);
  for(const id of ids){
    assert.equal(nodes[id].line[0],'F-F-F-F-R2-C');
    assert.ok(l.nodeIds.includes(id));
  }
  assert.deepEqual(values('squeeze',/JTs.*34bb/),[100,21,0,99.7]);
  assert.ok(studyText('/study/lesson/'+exampleId(l.id)).includes('/study/'+l.thirdStudy));
});

test('A5s starts with nearly equal limp frequencies but faces a different raise on the second decision',()=>{
  assert.deepEqual(values('bvb-preflop',/A5s.*limp.*頻率/),[19.53,76.15,100,100,75.11]);
  for(const [id,path,mass,jam] of [
    ['bi25a-R3-R7.5','R3-R7.5',.954,.0002],['ai30-raise-3bet','R4-R9',.9956,.9999],
  ]){
    assert.ok(lesson('bvb-preflop').nodeIds.includes(id));
    assert.equal(nodes[id].line[0],'F-F-F-F-F-F-'+path);
    const h=nodes[id].hands.A5s;
    assert.deepEqual([h.reach,h.freq.at(-1)],[mass,jam]);
  }
});
