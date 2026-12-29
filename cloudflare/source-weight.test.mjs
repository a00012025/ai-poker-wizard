import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {classes} from './study/hand-classes.js';
import branches from './study/branches.json' with {type:'json'};
import knockouts from './study/knockouts.json' with {type:'json'};
import {compose,renderComposition} from './study/composition.js';
import {decisionNote} from './study/equity-note.js';
import {strategyRows} from './study/evidence.js';
import {opposition,reconstructionWarning} from './study/opposition.js';
import {toolText} from './study/tool-documents.js';

const id='br-d40-CO-SB-2-R8.6',spot=nodes[id];

test('補齊的 64 個賞金與決賽桌決策可查逐手 EV，40bb 第三家異常解則保留缺漏',()=>{
  const missing=new Map();
  for(const tree of [branches,knockouts])for(const key of Object.keys(tree)){
    const n=nodes[key];
    for(const [i,hand] of classes.entries()){
      if(!n.mass[i])continue;
      const rows=strategyRows(n,hand);
      if(!rows){
        missing.set(key,1+(missing.get(key)||0));
        continue;
      }
      const sum=rows.reduce((p,r)=>p+r.freq,0);
      if(!(rows.length===n.actions.length&&Math.abs(sum-1)<.001&&
        rows.every(r=>r.freq>=0&&Number.isFinite(r.ev)&&Number.isFinite(r.loss)))){
        assert.fail(key+' '+hand+' 有權重卻缺行動頻率或 EV');
      }
    }
  }
  assert.equal(missing.get(id),124);
  const completed=[
    "k12471-UTG","k12478-UTG","k12208-UTG","k9828-UTG","k11580-UTG","t3316-UTG","k3185-UTG","k12471-UTG+1",
    "k12478-UTG+1","k12208-UTG+1","k9828-UTG+1","k11580-UTG+1","t3316-UTG+1","k3185-UTG+1","k3254-UTG+1","k12471-LJ",
    "k12478-LJ","k12208-LJ","k9828-LJ","k11580-LJ","t3316-LJ","k3185-LJ","k3254-LJ","k12478-HJ",
    "k12208-HJ","k9828-HJ","k11580-HJ","t3316-HJ","k3185-HJ","k3254-HJ","k12471-CO","k12478-CO",
    "k12208-CO","k9828-CO","k11580-CO","t3316-CO","k3185-CO","k3254-CO","k12478-BTN","k12208-BTN",
    "k11580-BTN","t3316-BTN","k3185-BTN","k3254-BTN","k12478-SB","k12208-SB","t3316-SB","k3185-SB",
    "t3295-SB","k3226-SB","k17128-BB-CO","k9828-BB-CO","k11587-BB-BTN","k3185-BB-BTN","k17128-BB-CO-jam","k11969-BB-BTN-jam",
    "k12471-BB-CO-jam","k9828-BB-CO-jam","t3295-BB-CO-jam","k3254-BB-BTN","k17128-BTN-BB3","k11587-BTN-BB3-jam","k3185-BTN-BB3-jam","k17128-BB-BTN4-jam"
  ];
  for(const key of completed){
    assert.ok(nodes[key]?.mass.some(Boolean),key);
    assert.equal(missing.has(key),false,key);
  }
});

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
