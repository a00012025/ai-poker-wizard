import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/course/library.js';
import nodes from './study/data.js';
import {suitDecision,suitDecisions} from './study/suit-decisions.js';

const lesson=id=>articleById.get(id).lesson;
function panel(id,...keys){
  const section=lesson(id).sections.find(s=>keys.every(k=>s.range?.ids.includes(k)));
  assert.ok(section,id+' needs the same decision viewed together: '+keys.join(', '));
  return section;
}
const rounded=(v,d=2)=>+v.toFixed(d);

test('面對 4bet jam，ATo 的跟注價值須用當下跟注減棄牌，不能把棄牌 EV 當成零',()=>{
  const ids=['d30-UTG-SB-4jam','d30-CO-SB-4jam'];
  const section=panel('core-open',...ids);
  const rows=section.chart?.rows.map(([,v])=>v);
  assert.deepEqual(rows,[-2.693,1.659]);
  assert.deepEqual(rows.map((gain,i)=>rounded((gain+22.5)/(nodes[ids[i]].pot+22.5)*100,1)),[31.9,39]);
});

test('大盲剩 15bb，面對 BTN 多棄牌也多全下，不能把少平跟的部分全算成棄牌',()=>{
  const ids=['s17636-BB-UTG','s17636-BB-BTN'];
  const table=panel('core-chip-bb',...ids).comparison;
  assert.deepEqual(table?.rows.map(([,row])=>row),ids.map(k=>nodes[k].actions.map(a=>a.freq)));
});

test('ICM 開池判斷要同時對照 HJ 後面第一家與最後一家，BB 防守包含再推',()=>{
  const ids=['od-9765-HJ-CO','od-11617-HJ-CO','i25a-BB-HJ','t11617-BB-HJ'];
  const {range,comparison}=panel('core-icm-rfi',...ids);
  assert.deepEqual(range.ids.map(k=>nodes[k].actor),['CO','CO','BB','BB']);
  assert.deepEqual(comparison?.rows.map(([,v])=>v.map(f=>rounded(100*f,2))),
    [[11.32,8.4],[8.5,7.04],[54.41,64.16]]);
});

test('PKO 的小盲多平跟，須分清原先棄牌的 98s 與原先 3bet 的 KJo',()=>{
  const ids=['od-9765-CO-BTN','response-9370-BTN','cold-9765-CO-SB','cold-9370-CO-SB'];
  const {comparison}=panel('core-pko-open',...ids);
  assert.deepEqual(comparison?.rows.map(([,f])=>f),[[.05262,.075188],[.045314,.113017]]);
  const [old,pko]=ids.slice(2).map(k=>nodes[k]);
  assert.equal(old.hands['98s'].freq[0],1);
  assert.equal(old.hands.KJo.freq[2],1);
  for(const h of ['98s','KJo'])assert.equal(pko.hands[h].freq[1],1);
});

test('SB 不同 4bet 尺寸的 KJo 反推率相反，回到 SB 的預選手牌不能在上一步已經離開',()=>{
  const start='bp25-R3-R7.5-R';
  const bb=panel('edge-tenth',start+'15',start+'34');
  assert.equal(bb.range.hand,'KJo');
  assert.equal(nodes[start+'15'].hands.KJo.freq.at(-1),.9988);
  assert.equal(nodes[start+'34'].hands.KJo.freq[0],1);
  const sb=panel('edge-tenth',start+'15-R34',start+'33.9-R34');
  for(const k of sb.range.ids)assert.ok(nodes[k].hands[sb.range.hand]?.reach>0);
});

test('大盲 3bet 過牌後的 QQ 幾乎沒有組合，不能把全加注讀成過牌加注的主力',()=>{
  const id='c30-BB3-7d6c5c-XB',response=panel('core-three-oop',id);
  const {hands,line}=nodes[id];
  assert.equal(line[1],'X-R4.5');
  assert.ok(hands[response.range.hand].reach>0);
  const combos=h=>rounded(hands[h].reach*(1-hands[h].freq[1]),3);
  assert.deepEqual([combos('QQ'),combos('AA')],[.008,.267]);
  const checked=suitDecisions('c30-BB3-7d6c5c','QQ').reduce((sum,h)=>sum+h.freq[0]*h.reach,0);
  assert.equal(rounded(checked,3),.025);
  assert.deepEqual(suitDecisions(id,'QQ').map(r=>r.combo),['QdQc']);
  assert.ok(combos('AA')>10*checked);
  assert.match(response.paragraphs.join(''),/0\.025/);
  const {actions,hands:lead}=nodes['c30-BB3-7d6c5c'];
  const best=lead['98s'].freq.indexOf(Math.max(...lead['98s'].freq));
  assert.equal(actions[best].code,'R1.8');
  assert.equal(rounded(lead['98s'].ev[best]-lead['98s'].ev.at(-1)),.51);
});

test('A62 彩虹面，同花 QJ 的跟注頻率都很高，只有三個花色有後門同花',()=>{
  const id='hj-Ad6s2h-X-vs-R1p35-vs-R4p45';
  const chart=panel('core-ip-field',id).chart;
  const rows=['QsJs','QcJc'].map(hand=>{
    const h=suitDecision(id,hand);
    assert.ok(h.freq[1]>=.99);
    return rounded(h.ev[1]-h.ev[0],4);
  });
  assert.deepEqual(chart?.rows.map(([,n])=>n),rows);
  assert.deepEqual(rows,[.7301,.0673]);
});

test('雙方過牌後，第二次過牌讓 BTN 選擇延遲 c-bet，不能拿 BB probe 的分母代替',()=>{
  const ids=['xx-2h-X','xx-Kd-X'];
  const {range}=panel('core-turn-xx',...ids);
  assert.equal(range.hand,'KQo');
  for(const id of ids){
    assert.equal(nodes[id].actor,'BTN');
    assert.deepEqual(nodes[id].line.slice(1),['X-X','X']);
  }
  const bets=hand=>ids.map(k=>rounded(100*(1-(hand?nodes[k].hands[hand].freq[0]:nodes[k].actions[0].freq)),1));
  assert.deepEqual(bets('KQo'),[0,62.8]);
  assert.deepEqual(bets('QQ'),[100,0]);
  assert.deepEqual(bets(),[44.5,36.2]);
});

test('30bb 小盲要比較實際的 4bet jam 範圍，不能拿對手跟注 3bet jam 的組成代替',()=>{
  const ids=['d30-UTG-SB-3','d30-CO-SB-3'];
  const {range}=panel('core-open',...ids);
  const combinations=(id,classes)=>{
    const n=nodes[id],i=n.actions.findIndex(a=>a.code==='RAI');
    return rounded(classes.reduce((s,k)=>s+n.hands[k].reach*n.hands[k].freq[i],0));
  };
  assert.equal(range.hand,'KQo');
  assert.deepEqual(ids.map(k=>combinations(k,['KQs','KQo'])),[0,11.32]);
  assert.deepEqual(ids.map(k=>combinations(k,['55','66','77'])),[0,15.33]);
});

test('有效全下只打到 10bb 時，大盲還有 5bb，回應圖不能寫成兩家都打光',()=>{
  const id='as10-limp-jam',n=nodes[id],{paragraphs}=panel('core-chip-bvb-preflop',id);
  const to=Number(n.line[0].split('-').at(-1).slice(1));
  assert.deepEqual(n.stacks.slice(-2).map(v=>v-to),[0,5]);
  assert.match(paragraphs.join(''),/(?:^|[^\d.])5bb/);
});

test('SB 先開到 4bb，K4o 是大盲的 3bet，AA 則是小盲面對 3bet 的慢打',()=>{
  const {range}=panel('core-icm-bvb-preflop','t11617-BB-SB','ai30-raise-3bet');
  const [raise,reply]=range.ids.map(k=>nodes[k]);
  assert.equal(reply.line[0],raise.line[0]+'-R9');
  assert.equal(raise.hands.K4o.freq[2],.5827);
  assert.equal(rounded(reply.hands.AA.freq[1]),.54);
});

test('決賽桌 77 的對照圖須依照 BTN 推、SB 棄牌、BB 回應的先後順序',()=>{
  const {range}=panel('core-final-catch','t17468-BB-BTN-jam','t17636-BB-BTN-jam');
  for(const k of range.ids){
    const decision=nodes[k];
    assert.equal(decision.actor,'BB');
    assert.deepEqual(decision.line[0].split('-').slice(-2),['R15','F']);
  }
  assert.deepEqual(range.label.match(/BTN|SB|BB/g),['BTN','SB','BB']);
});

test('交回 BB 防守延遲 c-bet，分母只保留先過牌的 A7o，並且要用 BTN 真正選的尺寸',()=>{
  const ids=['xx-2h-X-vs-R7p1','xx-Kd-X-vs-R4p75'];
  const {range}=panel('core-turn-xx',...ids);
  assert.equal(range.hand,'A7o');
  for(const [i,k] of ids.entries()){
    const n=nodes[k],lead=nodes[k.split('-X-')[0]];
    assert.equal(n.actor,'BB');
    assert.equal(n.line[2],i?'X-R4.75':'X-R7.1');
    const {freq,reach}=lead.hands.A7o;
    assert.ok(Math.abs(n.hands.A7o.reach-reach*freq[0])<.01);
    assert.ok(n.hands.A7o.freq[i?1:n.actions.length-1]>.99);
  }
  assert.ok(nodes[ids[0]].hands.A7o.reach<.03);
  assert.ok(nodes[ids[1]].hands.A7o.reach>2);
});
