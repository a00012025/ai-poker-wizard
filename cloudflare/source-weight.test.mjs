import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {classes} from './study/hand-classes.js';
import {compose,renderComposition} from './study/composition.js';
import {decisionNote} from './study/equity-note.js';
import {strategyRows} from './study/evidence.js';
import {opposition,reconstructionWarning} from './study/opposition.js';
import {toolText} from './study/tool-documents.js';
import {actionOverlap} from './study/action-overlap.js';
import {handCombos} from './study/frequency.js';
import {jointActions} from './study/preflop-joint.js';
import {rangeData,rangeText} from './study/course/range-data.js';
import {rangeFigure} from './study/course/range-view.js';

const id='br-d40-CO-SB-2-R8.6',spot=nodes[id];

test('所有翻前範圍中有到達權重的手牌，都能查到各行動的頻率、EV 與差值',()=>{
  const missing=new Map();
  for(const [key,n] of Object.entries(nodes)){
    if(n.street!=='preflop')continue;
    assert.equal(n.mass?.length,classes.length,key);
    assert.ok(n.mass.some(Boolean),key);
    for(const [i,hand] of classes.entries()){
      // Some explicitly verified hands fall below the grid's rounding threshold.
      if(!n.mass[i]&&!n.hands[hand])continue;
      const rows=strategyRows(n,hand);
      if(!rows){
        missing.set(key,1+(missing.get(key)||0));
        continue;
      }
      const sum=rows.reduce((p,r)=>p+r.freq,0);
      if(!(rows.length===n.actions.length&&Math.abs(sum-1)<.001&&
        rows.every(r=>r.freq>=0&&r.freq<=1&&Number.isFinite(r.ev)&&Number.isFinite(r.loss)&&r.loss>=0))){
        assert.fail(key+' '+hand+' 有權重卻缺行動頻率或 EV');
      }
    }
  }
  const cells=[...missing.values()].reduce((a,b)=>a+b,0);
  assert.equal(missing.size,0,`${missing.size} 個決策缺 ${cells} 格，第一個為 ${missing.keys().next().value}`);
});

test('保留首批 64 個賞金與決賽桌決策，以及 40bb 大盲的原解',()=>{
  const completed=[
    id,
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
    assert.equal(nodes[key]?.street,'preflop',key);
  }
});

test('the 40bb cold action retains the actual published weights and explains impossible physical counts',()=>{
  assert.equal(spot.mass.reduce((a,b)=>a+b,0)/100,1333.21);
  assert.equal(compose(spot),null);
  assert.equal(actionOverlap(spot,spot,'fold'),null);
  assert.throws(()=>handCombos(id,'ATs','C'),RangeError);
  assert.throws(()=>jointActions('Ac4c',[[id,'C']]),RangeError);
  const before=structuredClone(spot.hands.ATs);
  const note=decisionNote(id);
  assert.match(note,/12 種/);
  assert.match(note,/ATs.*4 組.*5\.74/);
  const host={innerHTML:'stale',replaceChildren(){this.innerHTML=''}};
  renderComposition(host,spot,'AA',()=>{});
  assert.equal(host.innerHTML,'');
  const md=toolText('/study/spot/'+id+'/AA');
  assert.match(md,/AA.*6 組.*7\.68/);
  assert.doesNotMatch(md,/1333\.21|這類手牌占|依手牌占比/);
  assert.deepEqual(strategyRows(spot,'ATs').map(x=>x.freq),[.35192,.30314,.34495]);
  assert.deepEqual(spot.hands.ATs,before);
});

test('an impossible combination weight cannot be detected from aggregate action error alone',()=>{
  const g=opposition(spot,'A4s');
  // Even an apparently close aggregate cannot license using these weights.
  const hands=Object.values(spot.hands);
  const totals=spot.actions.map((_,i)=>hands.reduce((sum,h)=>sum+h.freq[i]*h.reach,0));
  assert.deepEqual(totals.map(n=>+n.toFixed(2)),[1227.30,7.21,98.70]);
  assert.ok(totals.every((w,i)=>Math.abs(w/1333.21-spot.actions[i].freq)<.01));
  assert.deepEqual(g,[]);
  assert.ok(opposition(nodes[spot.parent],'A4s').length);
  assert.match(reconstructionWarning(spot,g),/ATs.*5\.74/);
  const parent=toolText('/study/spot/d40-CO-SB-2/A4s');
  const section=parent.split('## ').find(part=>part.includes('/spot/'+id+'.md'));
  assert.match(section,/ATs.*5\.74/);
  assert.doesNotMatch(section,/移除底牌前|攤牌勝率/);
});

test('原解回報的手牌頻率和 EV 逐格可讀，含低於 5% 的 QTs 跟注',()=>{
  assert.equal(Object.keys(spot.hands).length,169);
  assert.deepEqual(spot.hands.A8s,{reach:4,freq:[1,0,0],ev:[0,-.286,-1.124]});
  assert.deepEqual(spot.hands.QTs,{reach:4.08,freq:[.98039,.01961,0],ev:[0,-.004,-.151]});
  const md=toolText('/study/spot/'+id+'/QTs');
  assert.match(md,/QTs.*4 組.*4\.08/);
  assert.match(md,/QTs 2\.0%.*EV -0\.004/);
  assert.doesNotMatch(md,/缺少到達權重|估計頻率/);
});

test('範圍圖與複製文章都在原解數字旁標出問題',()=>{
  const model=rangeData({label:'CO 開池，SB 3bet',ids:[id],labels:['BB'],hand:'QTs'});
  const warning=decisionNote(id);
  assert.ok(warning.includes('原解'));
  for(const output of [rangeFigure(model),rangeText(model)]){
    assert.ok(output.includes(warning));
    assert.match(output,/1\.96/);
    assert.doesNotMatch(output,/近似值|1333\.21/);
  }
});

test('ordinary precision loss is disclosed only for the selected hand',()=>{
  const mild='c30-BB-CO';
  assert.equal(nodes[mild].hands.T9s.reach,4.016);
  assert.doesNotMatch(decisionNote(mild),/4\.016/);
  assert.ok(compose(nodes[mild]));
  assert.ok(opposition(nodes[mild],'ATs').length);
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
