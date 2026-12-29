import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {prizeDuels} from './study/content/final/prize-duels.js';
import {bountyPath,bountyView} from './study/knockout-lab.js';

const lesson=key=>prizeDuels.find(l=>l.id==='ft-prize-'+key);
const values=(key,i)=>lesson(key).sections[i].chart.rows.map(([,value])=>value);

test('FT bounty links match the full history even where a later 3bet price changes',()=>{
  for(const l of prizeDuels){
    const {knockout,regular}=bountyView(bountyPath(l.bountyStudy).split('/')).current;
    for(const sample of [knockout,regular]){
      assert.ok(l.nodeIds.includes(sample.id));
      assert.equal(l.focusByNode?.[sample.id]??l.focus,l.bountyStudy.hand);
      assert.equal(sample.approx,false);
      assert.ok(Number.isFinite(sample.value));
    }
    assert.deepEqual(knockout.n.line,regular.n.line);
    assert.equal(regular.n.actor,knockout.n.actor);
    assert.equal(new Set(l.nodeIds).size,l.nodeIds.length);
    for(const id of l.nodeIds){
      const n=nodes[id];
      assert.equal(n.stage,'FT');
      assert.deepEqual(n.stacks,regular.n.stacks,id);
      const h=l.focusByNode?.[id]??l.focus;
      assert.ok(n.hands[h]?.reach>0,[id,h].join(' '));
    }
  }
});

test('T9s loses equity against the new short blind shove but gains a profitable call, unlike 98s',()=>{
  assert.deepEqual(values('ten',0),[50.02,42.31,32.54,35.83]);
  assert.deepEqual(values('ten',1),[47.84,46.33,44.47,43.44]);
  assert.deepEqual(values('ten',2),[-.07711,.08314,-.35758,-.18709]);
  assert.deepEqual(values('ten',3),[46.8,34.3,47,34.6]);
  assert.deepEqual(values('ten',5),[.05499,.02142,.08314]);
});

test('The two almost equal 3bet shares against 5bb have different hands and a non-monotone pair boundary',()=>{
  assert.deepEqual(values('kings',0),[10.69,12.54,11.98,27.91]);
  const sample=nodes['k17138-BB-SB'];
  assert.deepEqual([sample.stacks.slice(6),sample.pot,sample.actions.map(a=>a.code)],[[36,34],7,['F','C','R10','R34']]);
  assert.deepEqual(values('kings',3),[100,100,19.13,36.91]);
  assert.deepEqual(values('kings',4),[100,.01,38.65,.34,93.07]);
  assert.deepEqual(values('kings',5),[.03919,-.02851,.00398,-.00358,.0039]);
});

test('At 15bb, suited and offsuit KJ block the same calls but realize different equity when called',()=>{
  const id='k17128-BB-BTN4-jam';
  assert.deepEqual([nodes[id].pot,nodes[id].line[0]],[21.5,'F-F-F-F-F-R2-F-R5-R15']);
  const [button,,big]=nodes[id].stacks.slice(-3);
  const decision=lesson('suited').sections[4].paragraphs.join('');
  const shove=decision.match(/推到 (\d+)bb[^。]*?(\d+)bb/);
  assert.deepEqual(shove?.slice(1).map(Number),[big,big-2]);
  assert.equal(+decision.match(/剩\D{0,3}(\d+)bb/)?.[1],button-big);
  assert.deepEqual(values('suited',2),[49.5,49.5,48.7,48.7]);
  assert.deepEqual(values('suited',3),[25.17,29.07,26.33,30.2]);
  assert.deepEqual(values('suited',4),[-.012,.01025,-.01987,.00416]);
  assert.deepEqual(values('suited',5),[43.48,43.02,45.47,46.21]);
});
