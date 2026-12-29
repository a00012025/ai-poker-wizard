import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import additions from './study/branches.json' with {type:'json'};
import {studyText} from './study/documents.js';
import {journeyIndex,steps} from './study/journey.js';
import {baseline,lineKey,lineName} from './study/strategy-panel.js';
import {historyText,replay} from './study/notation.js';

const {trees,openingId}=journeyIndex();

test('a rare blind fourbet is reachable from the preceding action, including its return shove',()=>{
  const start='br-c100-SB-C-R3.5-R11-R25';
  const raise=start+'-R42';
  const reply=raise+'-RAI';
  assert.equal(nodes[start]?.actor,'SB');
  assert.ok(steps(start).some(x=>x.id===raise&&x.code==='R42'));
  assert.ok(steps(raise).some(x=>x.id===reply&&x.jam));
  const view=studyText('/study/spot/'+reply+'/K6s');
  assert.ok(view.includes('K6s')&&view.includes('42bb')&&view.includes('全下'));
});

test('each additional branch has an actual predecessor and replays to its reported seat',()=>{
  for(const [id,n] of Object.entries(additions)){
    assert.equal(nodes[id],n,id);
    const parent=nodes[n.parent];
    assert.equal(parent.gametype,n.gametype,id);
    assert.deepEqual(parent.stacks,n.stacks,id);
    assert.ok(n.line[0].startsWith(parent.line[0]),id);
    const trigger=n.line[0].slice(parent.line[0].length).replace(/^-/,'').split('-')[0];
    assert.ok(parent.actions.some(a=>a.code===trigger&&a.freq>0),id);
    assert.equal(replay(n).next,n.actor,id);
    assert.doesNotMatch(historyText(n),/F-F-|RAI|\bR\d/);
  }
});

test('short-stack effective shoves are kept apart from the open with chips behind',()=>{
  const main='br-as20-BTN-F-R4';
  assert.equal(nodes[main]?.actor,'BB');
  assert.ok(nodes['br-as20-BTN-F-R2']);
  assert.equal(baseline(nodes[main],'BB-SB-jam'),main);
  assert.equal(baseline(nodes[main],'BB-SB'),'br-as20-BTN-F-R2');
});

test('a raise leaving 0.1bb in play must not replace a minraise or an effective all-in',()=>{
  const keys=['t9524-BB-BTN','br-t9524-BTN-R14.9-F','t9524-BB-BTN-jam'].map(id=>lineKey(nodes[id]));
  assert.equal(new Set(keys).size,3);
  assert.deepEqual([keys[0],keys[2]],['BB-BTN','BB-BTN-jam']);
  assert.match(lineName(keys[1]),/14\.9bb/);
});

test('the entry selector offers every published seat and distinguishes identical PKO stacks in different stages',()=>{
  assert.equal(openingId('as20','SB'),'br-as20-BTN-F');
  assert.equal(openingId('ai20','SB'),'br-ai20-BTN-F');
  const names=Object.values(trees);
  assert.equal(names.length,new Set(names).size);
});

test('a thin 3bet carries through later replies without turning a conditional call into general advice',async()=>{
  const {treeText}=await import('./study/journey.js');
  const {studyText}=await import('./study/documents.js');
  const id='br-d17-UTG-BTN-2-R5-F-F-RAI';
  const first=treeText(['tree',nodes[id].parent,'KK']);
  assert.ok(first.includes('0.0027%')&&!first.includes('0.04 組'));
  for(const doc of [treeText(['tree',id,'KK']),studyText('/study/spot/'+id+'/KK')]){
    assert.match(doc,/BTN .*5bb.*0\.0027%/);
    assert.match(doc,/BTN，整個範圍.*0\.04 組/);
    assert.match(doc,/跟注全下.*100(?:\.0)?%/);
  }
  const normal=treeText(['tree','br-c35-BB-BTN-R8.8','QQ']);
  assert.ok(normal&&!normal.includes('0.0027%'));
});

test('the follow-up readings enter from the related core unit and preserve their stories in Markdown',async()=>{
  const {library,neighbors}=await import('./study/catalog.js');
  const {studyText}=await import('./study/documents.js');
  for(const [topic,follow] of [['bvb_preflop','blind-jacks'],['threebet','three-hijack-sizes']]){
    const start=library.find(l=>l.topic===topic);
    const reading=neighbors(start).related.find(r=>r.lesson.id===follow)?.lesson;
    assert.ok(reading,follow);
    const text=studyText('/study/lesson/'+exampleId(follow));
    for(const s of reading.sections)assert.ok(text.includes(s.chart.insight));
  }
});

test('a rare check on the turn is measured at that street, not at the prior opening',()=>{
  for(const [id,seat,freq] of [
    ['c30-BTN-Ad6s2h6c-X','BB','0.1722%'],
    ['c30-SB-Ad6s2h-X','SB','0.3248%']
  ]){
    const key=Object.keys(nodes[id].hands)[0];
    for(const tool of ['tree','spot']){
      const text=studyText('/study/'+tool+'/'+id+'/'+key);
      assert.ok(text.includes(seat+' 過牌')&&text.includes(freq));
    }
    assert.ok(!studyText('/study/spot/'+nodes[id].parent).includes('只用到當時範圍'));
  }
});
