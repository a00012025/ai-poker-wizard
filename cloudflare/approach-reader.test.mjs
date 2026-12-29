import {exampleId,articleById as articles} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {studyText} from './study/documents.js';
import {library,neighbors,collections} from './study/catalog.js';
import {readerData,readingPage} from './study/reader.js';
import {approachCases,approachIds,approachState} from './study/approach-model.js';
import {tools} from './study/navigation.js';
import {toolAssets} from './study/tool-assets.js';

test('discoverable stage pages include the price, direction of RP, all eight stacks and the selected hand in copied text',()=>{
  const path='/study/approach/near/HJ/250/33/raise/chip';
  const text=studyText(path);
  assert.ok(tools.some(([k])=>k==='approach'));
  assert.deepEqual(toolAssets('approach'),['meta','icm']);
  assert.deepEqual(approachIds(['approach']),approachIds(path.split('/').slice(2)));
  for(const str of ['Chip EV','25%','18%','16%','15.2%','38bb','33','29.77','25.34','A5o','2bb','RP','86.3%','/study/spot/i25a-HJ/33'])assert.ok(text.includes(str),str);
  assert.doesNotMatch(text,/F-F-|undefined|NaN/);
  assert.ok(!studyText(path+'/extra'));
  const list=studyText('/study/index/approach');
  for(const path of approachCases())assert.ok(list.includes('/study/'+path),path);
});

test('the directory includes the unique 4.5bb price and identifies the example hand before following a link',()=>{
  const list=studyText('/study/index/approach').split('\n');
  for(const scene of ['UTG-reply-2-4.5','BB-vs-UTG-2-4.5-15-jam']){
    const line=list.find(s=>s.includes('/approach/far/'+scene+'/180/'));
    assert.ok(line,scene);
    const path=line.match(/\/study\/(.+)\.md/)[1];
    const s=approachState(path.split('/'));
    assert.equal(s.ref,'only');
    assert.ok(line.split(']')[0].includes(s.hand));
    assert.ok(line.includes('4.5bb'));
  }
});

test('the ICM opening chapter distinguishes the first crossover from the later Q9o switch',()=>{
  const lesson=library.find(l=>l.id==='core-icm-rfi');
  const seen=lesson.sections.map(s=>s.chart?.rows.map(([,x])=>x));
  assert.ok(seen.some(s=>JSON.stringify(s)===JSON.stringify([28.9,31.4,32.1,26.8,35.2,22.6,38.9,19.9])));
  assert.ok(seen.some(s=>JSON.stringify(s)===JSON.stringify([0,45.3,0,0,43.3,0,100,0])));
  for(const p of ['i25a','t10246','t11623','t11617']){
    assert.ok(lesson.nodeIds.includes(p+'-HJ')&&lesson.nodeIds.includes(p+'-CO'));
  }
});

test('ICM chapters link to ChipEV and 25% or, on return decisions, strictly the published pair at one price',()=>{
  const courses=library.filter(l=>l.id.startsWith('approach-'));
  assert.ok(courses.length>=18);
  for(const role of ['jacks','blockers','short'])assert.ok(courses.some(l=>l.id==='approach-four-'+role));
  const core=library.find(l=>l.id==='core-icm-rfi');
  for(const lesson of [core,...courses]){
    const settings=readerData(lesson).lesson;
    const state=approachState(settings.approachStudy?.split('/')||[]);
    assert.ok(state,lesson.id);
    if(lesson.id.startsWith('approach-blind-return-')){
      assert.ok(state.extra&&state.reference,lesson.id);
      assert.notEqual(state.step,state.ref);
      for(const {node} of state.points){
        assert.deepEqual(node.stacks,state.current.node.stacks);
        assert.equal(node.line[0],state.current.node.line[0]);
        assert.equal(node.actor,'SB');
        assert.equal(node.pot,state.current.node.pot);
      }
    }else{
      assert.ok(state.points.some(p=>p.step==='250'),lesson.id);
      assert.ok(state.points.some(p=>p.step==='chip'),lesson.id);
    }
    assert.equal(state.hand,lesson.focus);
    const md=studyText('/study/lesson/'+exampleId(lesson.id));
    assert.ok(md.includes('/study/'+settings.approachStudy));
  }
});

test('the response lesson reaches equal and asymmetric first defences, each priced at all five stages',()=>{
  const start=library.find(l=>l.topic==='icm_open');
  const related=neighbors(start).related.map(({lesson})=>lesson);
  assert.equal(related[0]?.id,'approach-patterns-quarter');
  const study=l=>approachState(l?.approachStudy?.split('/')||[]);
  const routes=related.filter(l=>l?.approachStudy&&study(l)?.lines.get(study(l).spot).defence);
  assert.deepEqual(new Set(routes.map(l=>study(l).track)),new Set(['equal','near','far']));
  const copied=studyText('/study/lesson/'+exampleId(start.id));
  assert.ok(copied.includes('/study/lesson/'+start.id+'.md)'));
  for(const route of routes){
    assert.ok(copied.includes('/study/lesson/'+exampleId(route.id)+'.md)'),route.id);
    assert.ok(articles.get(exampleId(route.id)).parent,route.id);
    assert.deepEqual(study(route).points.map(p=>p.step),['chip','250','180','160','152']);
  }
  const groups=collections.flatMap(c=>c.topics).filter(t=>t.list[0]?.id.match(/^approach-(even|near|far)-(early|late)-/));
  const series=new Set();
  for(const {list} of groups)for(const l of list){
    const state=study(l);
    const [seat,opener]=state.spot.split('-');
    const band=opener==='UTG'?'early':'late';
    series.add(state.track+'/'+band);
    assert.equal(state.current.node.actor,seat,l.id);
    assert.deepEqual(state.points.map(p=>p.step),['chip','250','180','160','152'],l.id);
    assert.equal(neighbors(l).chapter.list,list);
  }
  assert.deepEqual(series,new Set(['equal','near','far'].flatMap(k=>[k+'/early',k+'/late'])));
});

for(const [opener,first,seats] of [
  ['UTG+1','approach-plus-lj',['LJ','HJ','CO','BTN','SB']],
  ['LJ','approach-lojack-hijack',['HJ','CO','BTN','SB']],
  ['HJ','approach-hijack-cutoff',['CO','BTN','SB','SB']],
])test('readers can follow '+opener+' along the ICM first-response path to the small blind',()=>{
  const list=collections.flatMap(c=>c.topics).find(t=>t.list[0].id===first)?.list;
  assert.ok(list);
  const states=list.map(l=>approachState(l.approachStudy.split('/')));
  assert.deepEqual(states.map(s=>s.spot),seats.map(seat=>seat+'-'+opener));
  for(const [i,s] of states.entries()){
    assert.equal(readerData(list[i]).lesson.nodeIds[0],s.current.id);
    assert.deepEqual(s.points.map(p=>p.step),['chip','250','180','160','152']);
  }
});

test('a pure JJ call can lose over four combos upstream, without fabricating a fold at the next stage',()=>{
  const text=studyText('/study/approach/equal/BB-BTN4-jam/160/JJ/call/180');
  for(const [stage,weight,value] of [['180','5.18','2.33346'],['160','0.55','1.84294']]){
    const row=text.split('\n').find(s=>s.startsWith('- 剩 '+stage+' 人'));
    assert.ok(row.includes('JJ 跟注全下 100%'));
    assert.ok(row.includes(weight+' 組'));
    assert.ok(row.includes(value));
  }
  const absent=text.split('\n').find(s=>s.startsWith('- 剩 152 人'));
  assert.ok(!absent.includes('JJ 棄牌'));
  assert.ok(!absent.includes('JJ 跟注 0%'));
  assert.doesNotMatch(absent,/\bEV\b/);
});

test('a fixed-price comparison without a ChipEV point does not advertise one on the article control',()=>{
  const l=library.find(l=>l.id==='approach-blind-return-queen');
  const state=approachState(l.approachStudy.split('/'));
  assert.ok(!state.points.some(p=>p.step==='chip'));
  const label=readingPage(l).match(/data-material="approach"><summary>(.*?)<\/summary>/s)?.[1];
  assert.ok(label?.includes(state.hand)&&label.includes('13×13'));
  assert.doesNotMatch(label,/Chip EV/);
});
