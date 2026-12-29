import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import rare from './study/content/preflop/rare-responses.json' with {type:'json'};
import showdown from './study/showdown.json' with {type:'json'};
import {classes} from './study/hand-classes.js';
import {asymmetric} from './study/course/preflop/asymmetric.js';
import {responses} from './study/course/preflop/responses.js';

test('BTN 推 12bb，比較大盲 4bb 和 16bb 的跟注，要先確認兩桌都是小盲棄牌',()=>{
  const lesson=asymmetric.find(l=>l.id==='core-chip-short-rfi');
  const range=lesson.sections.find(s=>s.range?.ids.includes('ft-7965-BTN-BB-RAI'))?.range;
  assert.deepEqual(range?.ids,['as20-BB-jam','ft-7965-BTN-BB-RAI']);
  for(const [index,id] of range.ids.entries()){
    const n=nodes[id];
    assert.equal(n.actor,'BB');
    assert.deepEqual(n.stacks.slice(-3),[12,14,index?16:4]);
    assert.equal(n.line[0],'F-F-F-F-F-RAI-F');
    assert.equal(n.hands['98s'].freq[n.actions.findIndex(a=>a.code==='C')],1-index);
  }
});

test('CO 的 AKo 與 AA 考慮 4bet 時能看到小盲的 KQo 跟注與 KJo 棄牌',()=>{
  const lesson=responses.find(l=>l.id==='core-threebet');
  const range=lesson.sections.find(s=>s.range?.ids.includes('d30-CO-SB-4jam'))?.range;
  assert.ok(range);
  const n=nodes['d30-CO-SB-4jam'];
  assert.equal(n.actor,'SB');
  assert.equal(n.line[0],'F-F-F-F-R2.1-F-R7.5-F-RAI');
  const call=n.actions.findIndex(a=>a.code==='C');
  assert.deepEqual(['KQo','KJo'].map(h=>n.hands[h].freq[call]),[1,0]);
});

function selectedRange(lessons,id,key,unit='core-threebet'){
  const lesson=lessons.find(l=>l.id===id);
  assert.equal(lesson?.unit,unit,id);
  const range=lesson.sections.find(s=>s.range?.ids.includes(key))?.range;
  assert.ok(range?.ids.includes(key),id+' '+key);
  return range.ids.map(id=>nodes[id]);
}

function outcome(n,h){
  const call=n.actions.findIndex(a=>a.code==='C'),fold=n.actions.findIndex(a=>a.code==='F');
  const {freq,ev}=n.hands[h];
  assert.ok(call>=0&&fold>=0);
  return [n.actor,freq[call],+(ev[call]-ev[fold]).toFixed(3)];
}

test('CO 的 AK 選 4bet 尺寸時，兩種加注都從同一個 BTN 3bet 範圍接續',async()=>{
  const {openerAdjustments}=await import('./study/course/preflop/opener-adjustments.js');
  const reactions=selectedRange(openerAdjustments,'core-defence-four-ak','d50-CO-BTN-4');
  assert.deepEqual(reactions.map(n=>outcome(n,'KQo')),[
    ['BTN',1,.281],['BTN',0,-1.714],
  ]);
  assert.deepEqual(reactions.map(n=>n.line[0].split('-').slice(-1)[0]),['R15','RAI']);
  assert.equal(reactions[0].parent,reactions[1].parent);
});

test('面對 LJ 推 40bb，兩盲的 AQo 都用自己當下的棄牌 EV 當基準',async()=>{
  const {facingFourbets}=await import('./study/course/preflop/facing-fourbets.js');
  const blinds=selectedRange(facingFourbets,'deep-reply-small-aq','br-d40-LJ-SB-2-R8.6-F-RAI');
  assert.deepEqual(blinds.map(n=>outcome(n,'AQo')),[
    ['SB',1,2.046],['BB',.42623,0],
  ]);
});

test('35bb ATo 和 40bb AQo 反推後，兩張範圍圖都要回到 SB，不能拿直接推的頻率代替',async()=>{
  const {middleReturns}=await import('./study/course/preflop/middle-returns.js');
  const id='deep-return-ace-ten';
  const small=selectedRange(middleReturns,id,'br-d35-CO-SB-2-R8.3-F-RAI');
  assert.deepEqual(small.map(n=>outcome(n,'A9o')),[['SB',0,-1.138],['SB',.98446,.004]]);
  const large=selectedRange(middleReturns,id,'br-d40-UTG-SB-2-R8.6-F-RAI');
  assert.deepEqual(large.map(n=>outcome(n,'AJo')),[['SB',0,-4.191],['SB',0,-3.782],['SB',1,4.14]]);
  const text=middleReturns.find(l=>l.id===id).sections.find(s=>s.range?.hand==='A9o').paragraphs.join('');
  const {A9o,A8s,A7s}=small[1].hands;
  const count=group=>group.reduce((s,h)=>s+.75*h.reach*h.freq[1],0).toFixed(2);
  assert.deepEqual([count([A9o]),count([A7s,A8s])],['3.42','2.11']);
  for(const n of ['3.42 組','2.11 組','0.004bb'])assert.ok(text.includes(n),n);
});

test('盲戰主課用 SB 第一次再加注的組數比較 35 和 40bb，100bb 則比較 BB 面對兩個尺寸的回應',async()=>{
  const {blindLimp}=await import('./study/course/preflop/blind-limp.js');
  const ranges=(slug,key)=>selectedRange(blindLimp,slug,key,'core-bvb-preflop');
  const raises=ranges('limp-single-fives','br-c35-SB-C-R3.5');
  assert.deepEqual(raises.map(n=>[n.actor,n.depth,n.actions.find(a=>a.code==='R10').freq]),
    [['SB',35,.007835],['SB',40,.027896]]);
  const [small,jam]=ranges('limp-six-half','br-c100-SB-C-R10-R25');
  assert.equal(small.parent,jam.parent);
  assert.deepEqual([small.actor,jam.actor],['BB','BB']);
  for(const h of ['AA','KK']){
    assert.equal(small.hands[h].freq[small.actions.findIndex(a=>a.code==='RAI')],0);
    assert.equal(outcome(jam,h)[1],1);
  }
});

test('20bb 大盲冷推，UTG 先棄或先跟會改變小盲 99 的回應',async()=>{
  const {coldDecisions}=await import('./study/course/preflop/cold-decisions.js');
  const last=selectedRange(coldDecisions,'core-field-cold-shove','after20-UTG-SB-BB-F-SB');
  assert.deepEqual(last.map(n=>[n.actor,n.line[0].split('-').at(-1),outcome(n,'99')[1]]),[
    ['SB','F',1],['SB','C',0],
  ]);
});

test('100bb 小盲已經加到 25bb，TT 遇 40bb 會推、遇全下會跟，AA 卻常平跟 40bb',async()=>{
  const {blindLimp}=await import('./study/course/preflop/blind-limp.js');
  const key='br-c100-SB-C-R10-R25-R40';
  const [raise,allIn]=selectedRange(blindLimp,'limp-six-half',key,'core-bvb-preflop');
  assert.equal(raise.parent,allIn.parent);
  assert.deepEqual(raise.actions.map(a=>a.code),['F','C','RAI']);
  assert.deepEqual(allIn.actions.map(a=>a.code),['F','C']);
  for(const [hand,bet,delta] of [['TT',.93562,.604],['AA',.18014,-.337]]){
    const {freq,ev}=raise.hands[hand];
    assert.equal(freq[2],bet);
    assert.equal(+(ev[2]-ev[1]).toFixed(3),delta);
    assert.equal(outcome(allIn,hand)[1],1);
  }
  const bb=rare[key+'-RAI'];
  assert.equal(bb.parent,key);
  assert.deepEqual(['AJo','KQo','AKo','KK'].map(hand=>outcome(bb,hand)[1]),[0,0,1,1]);
  assert.equal(+Object.values(bb.hands).reduce((v,h)=>v+h.reach,0).toFixed(3),.042);
  const equity=hero=>['AJo','KQo'].map(h=>Math.round(showdown.matrix[classes.indexOf(h)][classes.indexOf(hero)]/100));
  assert.deepEqual([equity('TT'),equity('AA')],[[43,43],[8,13]]);
});

test('同一個 80bb 冷推，先做決定的 HJ 和確定單挑的 BTN 拿 AKo 有不同答案',async()=>{
  const {coldResponses}=await import('./study/course/preflop/cold-responses.js');
  const seats=selectedRange(coldResponses,'deep-reply-behind-ace-king','contrast-80-HJ-BTN-BB-RAI');
  assert.deepEqual(seats.map(n=>outcome(n,'AKo')),[
    ['HJ',0,-.623],['BTN',1,5.088],
  ]);
  assert.equal(seats[1].line[0],seats[0].line[0]+'-F');
});

test('大盲只有 11bb，CO 加到 23bb 和 BTN 推 14bb 都只補 10bb，22 的跟注 EV 一負一正',async()=>{
  const {unevenBigBlind}=await import('./study/course/preflop/uneven-big-blind.js');
  const responses=selectedRange(unevenBigBlind,'core-asym-big-blind-cap','ft-7992-CO-BB-R23','core-chip-bb');
  assert.deepEqual(responses.map(n=>[n.stacks.at(-1),n.pot,outcome(n,'22')[2]]),[
    [11,25.5,-.047],[11,16.5,.861],
  ]);
});

test('小盲全下 10bb，大盲隔離到 15bb 後要換回原本開到 2bb 的 LJ 決定',async()=>{
  const {unevenBigBlind}=await import('./study/course/preflop/uneven-big-blind.js');
  const id='moved-big-isolate-king';
  const [before]=selectedRange(unevenBigBlind,id,'fu-8026-LJ-BB','core-chip-bb');
  const after=selectedRange(unevenBigBlind,id,'response-8026-LJ-F-F-R2-F-F-F-RAI-RAI','core-chip-bb').find(n=>n.actor==='LJ');
  assert.equal(before.actor,'BB');
  assert.deepEqual(before.stacks.slice(-2),[10,15]);
  assert.equal(after.line[0],before.line[0]+'-RAI');
  assert.equal(after.pot,28);
  assert.deepEqual([before.hands.KQs.ev[1]<before.hands.KQs.ev[0],outcome(after,'KQs')[2]],[true,.098]);
});

test('HJ 開池、CO 全下，20 與 25bb 都有更小對子跟，TT 和 QQ 分別比較被跟時的勝率',async()=>{
  const {hijackOpen}=await import('./study/course/preflop/hijack-open.js');
  const article=hijackOpen.find(l=>l.id==='hj-co-tens');
  const section=article.sections.find(s=>s.range?.ids.includes('br-d25-HJ-CO-2-RAI-F-F-F'));
  assert.deepEqual(section?.range.ids,['d20-HJ-CO-3jam','br-d25-HJ-CO-2-RAI-F-F-F']);
  const responses=section.range.ids.map(id=>nodes[id]);
  for(const n of responses){
    assert.equal(n.actor,'HJ');
    assert.ok(n.line[0].endsWith('RAI-F-F-F'));
    for(const h of ['77','88','99'])assert.equal(n.hands[h].freq[1],1);
  }
  const p=responses[1].hands['66'].freq[1];
  assert.equal(+(18+6*p).toFixed(2),23.14);
  const equity=section.comparison.rows.map(([,v])=>v.map(x=>Math.round(1000*x)));
  assert.deepEqual(equity,[[544,529],[657,644]]);
  const {TT,QQ}=nodes['d25-HJ-CO-2'].hands;
  assert.equal(+(TT.ev[3]-TT.ev[2]).toFixed(3),.004);
  assert.equal(+(QQ.ev[1]-QQ.ev[3]).toFixed(3),.238);
});

test('CO 棄牌後輪到 BTN 跟注才能沿用單挑的 66 和 A5s 勝率',async()=>{
  const {lessons}=await import('./study/course/preflop/index.js');
  const range=lessons.find(l=>l.id==='deny-ten').sections.find(s=>s.range?.ids.includes('sq30-CO-BTN-BB-jam-F'))?.range;
  assert.deepEqual(range?.ids,['sq30-CO-BTN-BB-jam','sq30-CO-BTN-BB-jam-F']);
  const [co,btn]=range.ids.map(k=>nodes[k]);
  assert.equal(co.actor,'CO');
  assert.equal(btn.actor,'BTN');
  assert.equal(btn.line[0],co.line[0]+'-F');
  const {versus}=await import('./study/content/core/defence-ranges.js');
  assert.deepEqual(range.ids.map(k=>['66','A5s'].map(h=>Math.round(versus(k,h,'C').eq*1000))),[[380,340],[407,346]]);
});

test('BB 拿 66 推，三位開池者跟注頻率接近，但被跟注時面對的範圍強度不同',()=>{
  const lesson=responses.find(l=>l.id==='core-bb');
  const part=lesson.sections.find(s=>s.range?.ids.includes('d30-BTN-BB-3jam'));
  assert.deepEqual(part.range.ids.map(k=>[nodes[k].actor,nodes[k].pot]),[['UTG',33.6],['CO',33.6],['BTN',33.6]]);
  assert.deepEqual(part.chart?.rows.map(([,v])=>v),[33.91,41.38,45.41]);
  assert.deepEqual(part.range.ids.map(k=>Math.round(nodes[k].actions[1].freq*100)),[27,27,28]);
});

test('CO 與 UTG 拿 KQo 比小盲全下的組成，接著由 HJ 對 BTN 的 ATo 驗證',()=>{
  const lesson=responses.find(l=>l.id==='core-threebet');
  const segment=lesson.sections.find(s=>s.range?.ids.includes('d30-UTG-SB-2'));
  assert.deepEqual(segment?.range.ids,['d30-CO-SB-2','d30-UTG-SB-2']);
  assert.deepEqual(segment.chart.rows.map(([,v])=>v),[46.2,18.12]);
  const [button]=selectedRange(responses,'core-threebet','d30-HJ-BTN-2');
  const jam=button.actions.findIndex(a=>a.jam);
  assert.equal(button.actor,'BTN');
  assert.equal(button.hands.AA.freq[jam],0);
  assert.equal(+(button.hands.AKo.freq[jam]*9).toFixed(3),7.722);
  assert.deepEqual(outcome(nodes['d30-HJ-BTN-3jam'],'ATo'),['HJ',0,-1.414]);
});
