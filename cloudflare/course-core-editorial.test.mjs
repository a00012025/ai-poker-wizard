import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/course/library.js';
import {boardText} from './study/notation.js';
import {replyEquity} from './study/reply-equity.js';
import nodes from './study/data.js';
import pressure from './study/icm.json' with {type:'json'};
import {versus} from './study/content/core/defence-ranges.js';

const guide=id=>articleById.get(id).lesson;
const prose=s=>s.paragraphs.join('');
const panel=(id,key)=>guide(id).sections.find(s=>s.range?.ids.includes(key));
const percent=(x,digits=1)=>(x*100).toFixed(digits)+'%';

test('BB 的 96o 中頂對時，翻牌沒有用到重播的兩張底牌',()=>{
  const guideBB=guide('core-chip-bb');
  const paragraph=guideBB.sections.find(s=>s.range?.hand==='96o').paragraphs.join('');
  const card=/[A2-9TJQK](?:♠️|☘️|🔷|❤️)/gu;
  const flop=paragraph.match(/9(?:♠️|☘️|🔷|❤️)5(?:♠️|☘️|🔷|❤️)2(?:♠️|☘️|🔷|❤️)/u)?.[0];
  assert(flop);
  const cards=(boardText(guideBB.holding)+flop).match(card);
  assert.equal(new Set(cards).size,5,cards.join(' '));
});

test('765 上 BTN 拿頂對、超對、暗三條和順子的四種回應只對應 BB 打 4.5bb',()=>{
  const key='c30-BB3-7d6c5c-B',n=nodes[key];
  const s=guide('core-three-oop').sections.find(s=>s.range?.ids.includes(key));
  assert.equal(n.line[1],'R4.5');
  assert.deepEqual(n.actions.map(a=>a.code),['F','C','R13.4','RAI']);
  assert(s.comparison);
  assert.match(s.comparison.label,/4\.5bb/);
  const rows=new Map(s.comparison.rows);
  for(const hand of ['KQo','A7o','88','99','55','98s']){
    assert.deepEqual(rows.get(hand),n.hands[hand].freq,hand);
  }
  assert.deepEqual(s.comparison.columnColors,['fold','call','raise','jam']);
  assert.match(s.comparison.note,/1\.8bb.*8\.95bb/);
  const q=replyEquity(key,guide('core-three-oop').holding);
  for(const [code,equity] of [['C',52.84],['RAI',63.46]]){
    const action=q.actions.find(a=>a.code===code);
    assert.equal(+(100*action.equity).toFixed(2),equity);
    assert(s.paragraphs.join('').includes((100*action.equity).toFixed(1)+'%'));
  }
});

test('固定 20／10／15bb 對照泡沫與決賽桌，BTN 頻率用全範圍、77 算阻擋牌、RP 從 BB 看 BTN',()=>{
  const s=guide('core-final-catch').sections.find(s=>s.range?.ids.includes('t11601-BTN'));
  assert(s?.comparison);
  assert.deepEqual(s.range.ids,['t11601-BTN','t17636-BTN']);
  for(const [i,key] of s.range.ids.entries()){
    const table=key.split('-')[0],p=pressure.find(x=>x.id===table);
    const [label,[jam,eq,rp]]=s.comparison.rows[i];
    assert.equal(label,s.range.labels[i]);
    assert.deepEqual(p.stacks,[45,50,35,25,40,20,10,15]);
    assert.equal(jam,nodes[key].actions.find(a=>a.code==='R15').freq);
    assert.equal(Math.round(eq*1000),[637,586][i]);
    assert.equal(rp,p.rp[7*8+5]);
    const bb=nodes[table+'-BB-BTN-jam'];
    assert.equal(bb.pot,17.5);
    const {freq,ev}=bb.hands['77'];
    const gap=ev[bb.actions.findIndex(a=>a.code==='C')]-ev[bb.actions.findIndex(a=>a.code==='F')];
    assert.equal(freq[bb.actions.findIndex(a=>a.code==='C')],i);
    assert.equal(gap,[-.14238,.17722][i]);
    assert(s.paragraphs.join('').includes(Math.abs(gap).toFixed(2)));
  }
});

test('第一堂 ICM 用同一桌 HJ 和 CO 的 2bb 開池率，先交代還有幾人進錢圈',()=>{
  const l=guide('core-icm-rfi'),t=pressure.find(x=>x.id==='t11617');
  assert.equal(t.remaining,152);
  assert.match(l.intro,/150\s*名/);
  for(const seat of ['HJ','CO']){
    const rate=nodes[t.id+'-'+seat].actions.find(a=>a.code==='R2').freq;
    assert(l.intro.includes(percent(rate)));
  }
});

test('泡沫 BB 反推，A8o 與 A9o 留給 CO 的 A9o 跟注組合各有多少',()=>{
  const s=panel('core-icm-short-rfi','t11601-BB-CO');
  const caller=nodes['fu-11601-CO-BB-R15'],a=caller.hands.A9o;
  assert.equal(a.reach,12);
  // As8d leaves 3×3 offsuit A9. As9d leaves 3×3 minus two suited combinations.
  for(const count of [9,7]){
    const mass=count*a.freq[caller.actions.findIndex(a=>a.code==='C')];
    assert(prose(s).includes(mass.toFixed(1)+' 組'));
  }
});

test('ICM 平跟的例外保留 CO 開池、BTN 棄牌後到 SB，不把 squeeze 或換過的 3bet 尺寸混在一起',()=>{
  const l=guide('core-icm-open');
  const rows=l.sections.find(s=>s.comparison?.rows.some(([label])=>label==='SB 30bb'))?.comparison.rows;
  assert(rows);
  const examples=[
    ['as30-BTN','od-9765-CO-BTN','ai30-BTN'],
    ['as30-SB','cold-9765-CO-SB','ai30-SB'],
    ['cold-7979-CO-BTN','od-9648-CO-BTN','cold-11564-CO-BTN'],
    ['cold-7979-CO-SB','cold-9648-CO-SB','cold-11564-CO-SB'],
  ];
  for(const ids of examples){
    const list=ids.map(k=>nodes[k]),{actor,stacks}=list[0];
    const label=actor+' '+stacks[actor==='BTN'?5:6]+'bb';
    const expected=list.map(n=>{
      assert.equal(n.line[0],actor==='BTN'?'F-F-F-F-R2':'F-F-F-F-R2-F');
      return n.actions.find(a=>a.code==='C').freq;
    });
    assert.deepEqual(new Map(rows).get(label),expected,label);
  }
  const all=guide('core-icm-open').sections.map(prose).join('');
  assert.match(all,/Chip EV[^。]{0,32}45 種/);
  assert.match(all,/6bb[^。]{0,10}7bb/);
});

test('BB 和 BTN 在同一個泡沫期牌例面對彼此的 RP 不同，AA 在 BTN 有位置可以留住詐唬',()=>{
  const t=pressure.find(x=>x.id==='t11601');
  const bb=panel('core-icm-bb','t11601-BB-BTN-jam');
  assert(prose(bb).includes(percent(t.rp[7*8+5])));
  const key='t11601-BTN-BB3',d=nodes[key],s=panel('core-icm-threebet','ai15-4bet');
  for(const idx of [7*8+5,5*8+7])assert(prose(s).includes(percent(t.rp[idx])));
  assert.deepEqual(d.stacks.slice(-3),[20,10,15]);
  assert.equal(d.hands.AA.freq[d.actions.findIndex(a=>a.code==='C')],1);
  assert(s.chart);
  for(const h of ['AA','KQo','A9o']){
    const ev=code=>d.hands[h].ev[d.actions.findIndex(a=>a.code===code)];
    assert.equal(new Map(s.chart.rows).get(h),+(ev('R15')-ev('C')).toFixed(5));
  }
});

test('ICM squeeze 讓 CO 的 88 和 AJs 推回 24bb，SB 拿 AA 與 JTs 選擇相反',()=>{
  const l=guide('core-icm-squeeze'),s=panel(l.id,'ai30-CO-sq');
  assert.match(l.aim,/BTN.*平跟/);
  const d=nodes['ai30-SB-sq'];
  const jam=nodes['ai30-CO-sq'].actions.findIndex(a=>a.code==='R24');
  assert.deepEqual(['88','AJs'].map(h=>nodes['ai30-CO-sq'].hands[h].freq[jam]),[.6256,.818]);
  assert.deepEqual(['88','AJs'].map(h=>nodes['ai30-CO-sq-jam'].hands[h].freq[0]),[1,1]);
  assert(s.chart);
  for(const h of ['JTs','99','AA']){
    const ev=code=>d.hands[h].ev[d.actions.findIndex(a=>a.code===code)];
    assert.equal(new Map(s.chart.rows).get(h),+(ev('R7')-ev('R34')).toFixed(5));
  }
});

test('A5s 先比較同一個小盲的兩種決定，再換大盲拿 A5s',()=>{
  const focus=guide('core-icm-bvb-preflop').sections.map(s=>s.range).filter(p=>p?.hand==='A5s');
  const sb=focus.findIndex(p=>p.ids.includes('ai30-limp-iso'));
  const bb=focus.findIndex(p=>p.ids.includes('t11617-BB-limp'));
  assert(sb>=0&&bb>sb);
  assert.deepEqual(focus[sb].ids.map(id=>nodes[id].pot),[5,14]);
  assert.deepEqual(focus[sb].ids.map(id=>nodes[id].hands.A5s.freq.at(-1)),[0,.9999]);
});

test('BB 拿 A5s 加到 3bb，被先 limp 的 SB 跟注時，K5o 需扣掉手上的 5 和沒進 limp 的組合',()=>{
  const s=panel('core-icm-bvb-preflop','t11617-BB-limp');
  const call=versus('ai30-limp-iso','A5s','C');
  const k5=call.kept.find(h=>h.name==='K5o');
  assert.equal(k5.w.toFixed(1),'7.5');
  assert(prose(s).includes(k5.w.toFixed(1)+' 組 K5o'));
  assert(prose(s).includes(percent(call.eq)));
});

test('決賽桌 BF 比的是一次對抗的損益。HJ 開到 2bb 讓 SB 的 KJs 反推，也能讓 BB 平跟',()=>{
  const l=guide('core-final-table');
  const bf=l.sections.find(s=>s.chart?.rows.some(([label])=>label==='BB 對 HJ'));
  assert.match(prose(bf),/2\.13 倍/);
  assert.match(prose(bf),/1\.34 倍/);
  const s=panel(l.id,'ft-17465-HJ-SB-R2');
  for(const [seat,code] of [['SB','R10'],['BB','C']]){
    const n=nodes['ft-17465-HJ-'+seat+'-R2'];
    assert(n.hands.KJs.freq[n.actions.findIndex(a=>a.code===code)]>.99);
  }
  assert.match(prose(s),/BB[^。]*KJs[^。]*平跟/);
});

test('大盲 65o 再放 38.5bb，直接跟 BTN 的 50bb 要用 4bet 全下範圍驗算',()=>{
  const s=panel('core-final-four','t17488-BB-BTN4-jam');
  const cost=50-11.5,pot=nodes['t17488-BB-BTN4-jam'].pot;
  assert(s.title.includes(cost+'bb'));
  assert(prose(s).includes(percent(cost/(pot+cost))));
  assert(prose(s).includes(percent(versus('t17488-BTN-BB3','65o','R50').eq)));
});
