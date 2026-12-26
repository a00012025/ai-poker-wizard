import assert from 'node:assert/strict';
import test from 'node:test';
import charts from './study/equity.json' with {type:'json'};
import nodes from './study/data.js';
import {studyText} from './study/documents.js';
import {familyExplorer} from './study/family-explorer.js';
import {equityTrail} from './study/equity-lines.js';
import {points} from './study/spectrum.js';
import {plot} from './study/particles.js';

// Inject metadata into an ordinary check so no exception depends on a node name.
// Keep each chart's identity for the history index and restore its fields.
const root='c30-BTN-Ad6s2h',id=root+'-X';
const compare='/study/compare-flops/board/c30-BTN/aceDry/ip/';
function set(t,object,key,value){
  const descriptor=Object.getOwnPropertyDescriptor(object,key);
  t.after(()=>descriptor?Object.defineProperty(object,key,descriptor):delete object[key]);
  object[key]=value;
}
function lowCheck(t){
  set(t,nodes[root].actions.find(a=>a.code==='X'),'freq',.000241);
  set(t,charts[id].players.BB,'rows',[['Ac6c',31,.000001],['Ah6h',70,.0123456789]]);
}
function explorer(t,path){
  set(t,globalThis,'window',{matchMedia:()=>({matches:true})});
  const el={querySelector(){},querySelectorAll:()=>[]};
  familyExplorer(el,path.slice('/study/'.length).split('/'));
  return el.innerHTML.replace(/<[^>]*>/g,'');
}

test('only marked equities disclose the original non-complementary sum, recalculation and unchanged decisions',t=>{
  const spot='/study/spot/'+id+'/QQ';
  const ordinary=studyText(spot);
  set(t,charts[id],'reportedEquity',{BB:.37896,BTN:.621027733});
  const text=studyText(spot);
  assert.notEqual(text,ordinary);
  assert.doesNotMatch(ordinary,/99\.99877/);
  for(const output of [text,studyText('/study/equity/'+id+'/QQ/80'),
    studyText('/study/equity/'+id+'/QQ/80/joint/0'),studyText(compare+'all').split('## ')[0],
    studyText(compare+'QQ/QsQc').split('## ')[0],explorer(t,compare+'all')]){
    assert.ok(output.includes('99.99877'));
    assert.match(output,/枚舉.*重算/);
    assert.match(output,/策略.*EV.*原解/);
    assert.doesNotMatch(output,/整體 equity 取自原解|原解整體勝率|範圍勝率取自原解/);
  }
  assert.equal(text.slice(text.indexOf('## ')),ordinary.slice(ordinary.indexOf('## ')));
  assert.doesNotMatch(studyText('/study/spot/'+root),/99\.99877/);
});

test('a rounded 100% total can still need a per-seat turn replay',t=>{
  const turn='c20-BTN-Ad6s2h-X-vs-R3-C-9c-X';
  const reported={BTN:.580985024};
  set(t,charts[turn],'reportedEquity',reported);
  for(const BB of [.419015,.419014976]){
    reported.BB=BB;
    const text=studyText('/study/equity/'+turn+'/QQ/80');
    assert.doesNotMatch(text,/100(?:\.0+)?%[^。]*不符/);
    assert.match(text,/四捨五入/);
    assert.match(text,/逐手加權/);
    assert.match(text,/枚舉[^。]*44 張河牌/);
    assert.match(text,/策略.*EV.*原解/);
  }
});

test('the corrected BB check still shows its own rarity and only one audit on the active comparison',t=>{
  const path='/study/compare-flops/board/c30-BB3/aceWet/ip/all';
  const text=studyText(path),html=explorer(t,path);
  assert.equal((text.match(/99\.99877%/g)||[]).length,1);
  for(const output of [text.split('## ')[0],html]){
    assert.match(output,/BB[^。]*0\.57%/);
    assert.match(output,/枚舉[^。]*990/);
    assert.doesNotMatch(output,/保留小數/);
  }
  const spot=studyText('/study/spot/c30-BB3-Ah6d4h-X');
  assert.ok(spot.includes('99.99877%')&&spot.includes('0.5735%'));
  assert.doesNotMatch(studyText('/study/spot/c30-BB3-Ah6d4h'),/99\.99877%/);
});

test('a corrected comparison step remains labelled even while a different step is active',t=>{
  set(t,charts[id],'reportedEquity',{BB:.37896,BTN:.621027733});
  const before=studyText('/study/equity/'+root+'/QQ/80');
  assert.ok(before.split('## 固定公共牌')[1].includes('99.99877'));
  const rows=studyText(compare.replace('c30-BTN','c30-SB')+'all').split('### ');
  assert.equal(rows.filter(s=>s.includes('99.99877')).length,1);
  assert.ok(rows.find(s=>s.includes('99.99877')).includes('/spot/'+id+'.md'));
});

test('compact rows can flag a vanishing check but cannot replace the actual deal in the chart',t=>{
  lowCheck(t);
  const chart=studyText('/study/equity/'+id+'/A6s/80/curve/1/Ac6c');
  const spot=studyText('/study/spot/'+id+'/QQ');
  const selected=studyText(compare+'QQ').split('## ')[0];
  for(const text of [chart,spot,selected,explorer(t,compare+'QQ')]){
    assert.ok(text.includes('0.0241%'));
    assert.match(text,/BB[^。]*0\.5%[^。]*小數/);
    assert.match(text,/BTN[^。]*0\.5%/);
    assert.ok(!text.includes('.0123456789'));
  }
  assert.match(chart,/A☘️6☘️.*BB 勝率 93\.643%，到達權重 100%/);
  assert.doesNotMatch(chart,/0\.0123%/);
  const after=chart.split('\n').find(line=>line.includes('（目前）'));
  assert.ok(after&&!after.endsWith(' 0.00 |'));
  const removal=spot.split('## 扣掉手上的兩張牌')[1];
  assert.doesNotMatch(removal,/只計到達權重至少|取整至 1%|0\.000123466789/);
  const step=equityTrail(id,'A6s',1).steps.find(s=>s.id===id);
  assert.equal(step.mass,2);
  assert.ok(Math.abs(step.hand-93.9187646)<1e-7);
  const exact=studyText('/study/equity/'+id+'/QQ/80/joint/1');
  assert.ok(exact.includes('所有正權重'));
});

test('a real sub-cutoff hand remains positive on the chart and on the previous street comparison',()=>{
  const text=studyText('/study/equity/xr-Kd-X-vs-R4/44/80/curve/0/4h4c');
  assert.match(text,/4❤️4☘️.*43\.149%.*＜0\.0001%/);
  assert.match(text,/4bb（目前） .*＜0\.0001 \|/);
  const step=equityTrail('xr-Kd-X-vs-R4','44',0,'4h4c').steps.at(-1);
  assert.equal(step.mass,1.4385615538e-7);
  assert.ok(Math.abs(step.hand-43.1489721)<1e-8);
});

test('low check frequency alone is insufficient to discard the usual reach cutoff',t=>{
  set(t,nodes[root].actions.find(a=>a.code==='X'),'freq',.000241);
  for(const rows of [charts[id].players.BB.rows,[['Ac6c',31,.000001],['Ah6h',70,.5]]]){
    set(t,charts[id].players.BB,'rows',rows);
    const chart=studyText('/study/equity/'+id+'/A6s/80');
    assert.doesNotMatch(chart,/保留小數/);
    assert.doesNotMatch(studyText('/study/spot/'+id+'/QQ'),/保留小數/);
  }
});

test('a whole-range comparison keeps the ordinary opponent matrix lazy',t=>{
  const p=charts[id].players.BB;
  const descriptor=Object.getOwnPropertyDescriptor(p,'rows');
  t.after(()=>Object.defineProperty(p,'rows',descriptor));
  let decoded=0;
  Object.defineProperty(p,'rows',{get(){decoded++;return descriptor.value;}});
  assert.ok(studyText(compare+'all'));
  assert.equal(decoded,0);
});

test('hover text rounds sub-cutoff weights only for display',t=>{
  const noop=()=>{};
  set(t,globalThis,'devicePixelRatio',1);
  set(t,globalThis,'ResizeObserver',class{observe(){}});
  set(t,globalThis,'matchMedia',()=>({matches:true}));
  set(t,globalThis,'cancelAnimationFrame',noop);
  const context={setTransform:noop,clearRect:noop,beginPath:noop,moveTo:noop,lineTo:noop,fillRect:noop,
    stroke:noop,arc:noop,fill:noop,setLineDash:noop,measureText:()=>({width:24}),fillText:noop};
  const canvas={getContext:()=>context,getBoundingClientRect:()=>({width:320,height:255,left:0,top:0})};
  const tip={},list=points([['Ac6c',31,.0123456789]]);
  plot(canvas,tip,noop)([{pos:'BB',list}],'curve','QQ','',80);
  canvas.onpointermove({clientX:170,clientY:160});
  assert.ok(tip.innerHTML?.includes('0.0123%'));
  assert.equal(list[0].w,.0123456789);
});
