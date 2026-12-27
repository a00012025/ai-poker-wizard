import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {compose,renderComposition} from './study/composition.js';
import {decisionNote} from './study/equity-note.js';
import {strategyRows} from './study/evidence.js';
import {opposition,reconstructionWarning} from './study/opposition.js';
import {toolText} from './study/tool-documents.js';

const id='br-d40-CO-SB-2-R8.6',spot=nodes[id];

test('the 40bb cold action retains the actual published weights and explains impossible physical counts',()=>{
  assert.ok(Math.abs(compose(spot).total-1333.21)<1e-6);
  const before=structuredClone(spot.hands.ATs);
  const note=decisionNote(id);
  assert.match(note,/12 種/);
  assert.match(note,/ATs.*4 組.*5\.74/);
  const host={};
  renderComposition(host,spot,'AA',()=>{});
  assert.match(host.innerHTML,/AA.*6 組.*7\.68/);
  const md=toolText('/study/spot/'+id+'/AA');
  assert.match(md,/AA.*6 組.*7\.68/);
  assert.doesNotMatch(md,/1333\.21 個有效組合/);
  assert.deepEqual(strategyRows(spot,'ATs').map(x=>x.freq),[.35192,.30314,.34495]);
  assert.deepEqual(spot.hands.ATs,before);
});

test('an impossible combination weight cannot be detected from aggregate action error alone',()=>{
  const g=opposition(spot,'A4s');
  assert.ok(g.every(r=>Math.abs(r.baseShare-r.freq)<.01));
  assert.match(reconstructionWarning(spot,g),/ATs.*5\.74/);
  const parent=toolText('/study/spot/d40-CO-SB-2/A4s');
  assert.match(parent,/ATs.*5\.74/);
});

test('ordinary precision loss is disclosed only for the selected hand',()=>{
  const mild='c30-BB-CO';
  assert.equal(nodes[mild].hands.T9s.reach,4.016);
  assert.doesNotMatch(decisionNote(mild),/4\.016/);
  assert.match(toolText('/study/spot/'+mild+'/T9s'),/T9s.*4 組.*4\.016/);
  assert.doesNotMatch(toolText('/study/spot/'+mild+'/AA'),/4\.016/);
});

test('the extra and tree documents keep source weight and solver convergence separate',()=>{
  for(const path of ['extra/cold','tree']){
    const md=toolText('/study/'+path+'/'+id+'/AA');
    assert.match(md,/AA.*6 組.*7\.68/);
    assert.match(md,/ATs.*5\.74/);
    assert.match(md,/收斂誤差/);
  }
});
