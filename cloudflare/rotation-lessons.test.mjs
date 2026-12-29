import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {rotationLessons} from './study/content/final/rotation-lessons.js';
import {seatRotations} from './study/seat-rotation.js';
import pressure from './study/icm.json' with {type:'json'};
import nodes from './study/data.js';

const lesson=id=>rotationLessons.find(l=>l.id===id);
const values=(id,i)=>lesson(id).sections[i].chart.rows.map(([,x])=>x);

test('each comparison opens the two seats described by the article and has a matching regular first-in solve',()=>{
  for(const [id,target,h,v,metric] of [
    ['rotation-lojack','t1377',2,0,'rp'],
    ['rotation-cover','t1377',4,6,'bf'],
    ['rotation-button','t1377',5,7,'rp'],
    ['rotation-bounty','t17638',4,7,'rp'],
  ]){
    const l=lesson(id);
    const t=pressure.find(t=>t.id===l.rotation.id);
    assert.deepEqual(l.rotation,{id:t.id,hero:h,villain:v,metric});
    const [peer]=seatRotations(pressure,t,h,v,metric);
    assert.equal(peer.position.t.id,target,id);
    assert.equal(peer.tracked[0][metric],peer.current[metric]);
    const main=nodes[l.nodeIds[0]];
    assert.equal(main.mode,'ICM');
    assert.deepEqual(main.stacks,t.stacks);
    assert.equal(main.actor,main.positions[h]);
    assert.equal(main.line[0],Array(h).fill('F').join('-'));
    for(const ref of l.nodeIds){
      assert.equal(nodes[ref].stage,'FT',ref);
      assert.ok(nodes[ref].hands[l.focusByNode?.[ref]??l.focus]?.reach>0,ref);
    }
  }
});

test('70bb changes how often it opens while the price against 160bb stays fixed',()=>{
  const id='rotation-lojack';
  assert.deepEqual(values(id,0),[18.39,18.39,16.56,3.11]);
  const {feedback,sections}=lesson(id);
  const amount=nodes[lesson(id).nodeIds[0]].stacks[2];
  const cost=sections[0].paragraphs[0].match(/輸掉\D{0,5}(\d+)bb/);
  assert.equal(+cost?.[1],amount);
  assert.equal(+feedback.match(/(\d+\.\d+)%/)?.[1],50+values(id,0)[0]);
  assert.deepEqual(values(id,1),[23.8,18.9,15.1]);
  assert.deepEqual(values(id,2),[12,6.35,11.98,2.75]);
  assert.deepEqual(values(id,3),[.00406,.00002,-.00443]);
});

test('CO covers both small blinds but the same 60% hypothetical showdown changes sign',()=>{
  const id='rotation-cover';
  assert.deepEqual(values(id,0),[4.08,14.7,5.69,7.5]);
  assert.deepEqual(values(id,1),[.129,-.133]);
  assert.deepEqual(values(id,2),[44.6,43,9.2,100]);
  assert.deepEqual(values(id,3),[54.9,58.7,8,6.7]);
});

test('a 20bb button always risks another 18bb after opening and facing the effective shove',()=>{
  const id='rotation-button';
  for(const key of ['t1053','t1377','t1560']){
    const node=nodes[key+'-BTN-BB3-jam'];
    assert.ok(lesson(id).nodeIds.includes(key+'-BTN-BB3-jam'));
    assert.equal(node.line[0],'F-F-F-F-F-R2-F-R20');
    assert.equal(node.pot,23.5);
    assert.equal(node.hands.A9o.reach,12);
    assert.equal(node.depth,20);
  }
  assert.deepEqual(values(id,0),[35.4,31.8,32.3]);
  assert.deepEqual(values(id,1),[17.1,15.3,16.9]);
  assert.deepEqual(values(id,2),[73,7.8,14.8]);
  assert.deepEqual(values(id,3),[-.02243,.09559,-.01977,.10033]);
});

test('PKO controls use the same seats within each comparison, independent of the regular table rotation',()=>{
  const id='rotation-bounty';
  for(const [standard,bounty] of [['t17636-CO','k17128-CO'],['t17657-CO','k17138-CO']]){
    assert.ok(lesson(id).nodeIds.includes(standard)&&lesson(id).nodeIds.includes(bounty));
    const a=nodes[standard],b=nodes[bounty];
    assert.equal(b.mode,'PKO');
    assert.equal(b.actor,a.actor);
    assert.deepEqual(b.stacks,a.stacks);
    assert.deepEqual(b.line,a.line);
  }
  assert.deepEqual(values(id,0),[4.63,17.77,2.97,2.97]);
  assert.deepEqual(values(id,1),[34.3,40.8,26,24.7]);
  assert.deepEqual(values(id,2),[0,5.58,5.46,0]);
  assert.deepEqual(values(id,3),[1.68,4,0,3.47]);
});

import {collections,neighbors} from './study/catalog.js';
import {readingPage} from './study/reader.js';
import {studyText} from './study/documents.js';
import {rotationText} from './study/seat-rotation.js';

test('a final table lesson offers the same seat comparison and metric in the reader and its Markdown',()=>{
  for(const l of rotationLessons){
    assert.ok(collections[2].topics.some(t=>t.list.includes(l)),l.id);
    const {id,hero,villain,metric}=l.rotation;
    const t=pressure.find(t=>t.id===id);
    const html=readingPage(l,neighbors(l));
    assert.match(html,/data-material="pressure"/);
    const text=studyText('/study/lesson/'+exampleId(l.id));
    const linked=rotationText(t,hero,villain,metric);
    assert.ok(linked&&text.includes(linked),l.id);
  }
});

test('a decision table linked from a final-table article selects the featured hand and the actual matchup',()=>{
  const bounty=lesson('rotation-bounty');
  const link='/study/strategy/t17636/4/7/CO/22/jam';
  const text=studyText('/study/lesson/'+exampleId(bounty.id));
  assert.ok(text.includes(link+'.md)'));
  assert.ok(studyText(link).includes(link+')'));
  const pressure=lesson('rotation-lojack');
  assert.ok(studyText('/study/lesson/'+exampleId(pressure.id)).includes('/study/strategy/t1053/2/0/LJ/A9o/raise.md)'));
});

test('the shift to UTG sheds T9o calls in the BB even as the opener gives up A9o',()=>{
  const id='rotation-lojack';
  assert.deepEqual(values(id,4),[6.27,24.02,37.97]);
  for(const [i,key] of ['t1053-BB-LJ','t1377-BB-LJ','t1560-BB-UTG'].entries()){
    assert.equal(nodes[key].parent,lesson(id).nodeIds[i]);
    assert.equal(nodes[key].pot,4.5);
  }
});

test('the 90bb cutoff trades away almost ten combinations of A2o while opening the small pair',()=>{
  assert.deepEqual(values('rotation-cover',4),[.55,6,11.66,2.08]);
});

test('the button can turn A9o into a shove over 5bb and BB folds all its residual A6o',()=>{
  const id='rotation-button';
  assert.deepEqual(values(id,4),[75.4,84.46,20.18,14.32]);
  assert.deepEqual(values(id,5),[49.14,26.66,49.28,26.6]);
  const md=studyText('/study/lesson/'+exampleId(id));
  for(const k of ['t1053','t1377']){
    const bb=nodes[k+'-BB-BTN4-jam'];
    assert.equal(bb.line[0],'F-F-F-F-F-R2-F-R5-RAI');
    assert.equal(bb.hands.A6o.freq[0],1);
    assert.equal(bb.hands.A9o,undefined);
    assert.ok(md.includes('/spot/'+k+'-BB-BTN4-jam/A6o.md)'));
  }
});

test('the 40bb CO with a 45bb BB can open 22 at a low price but never jams 40bb',()=>{
  assert.deepEqual(values('rotation-bounty',4),[6.97,93.03,63.82,0]);
  const base=nodes['k17128-CO'],other=nodes['f17134-CO'];
  assert.deepEqual(nodes['f17638-CO'].stacks,other.stacks);
  const bundles=n=>n.stacks.map((s,i)=>[s,n.bounties[i]]).sort(([a],[b])=>a-b);
  assert.deepEqual(bundles(base),bundles(other));
  assert.equal(other.actions.find(a=>a.jam).freq,0);
});
