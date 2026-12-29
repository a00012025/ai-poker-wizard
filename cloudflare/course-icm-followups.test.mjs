import {test} from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById as originals,routeByKey} from './study/catalog.js';
import {lessons} from './study/course/icm/index.js';
import {handClass} from './study/hand-classes.js';

const course=id=>lessons.find(l=>l.id===id);
const vals=plot=>plot.rows.map(([,v])=>v);

test('BB 面對三位不同的開池者，欄名寫出各自實際放進底池的上限',()=>{
  const sections=course('core-icm-short-rfi').sections;
  const prices=sections.find(s=>s.comparison?.columns.length===4);
  assert.ok(prices);
  assert.deepEqual(prices.comparison.columns.slice(1).map(c=>Number(c.match(/([0-9]+)bb/)?.[1])),
    ['t11601-CO','t11601-BTN','t11601-SB'].map(k=>Number(nodes[k].actions.at(-1).code.substring(1))));
  assert.doesNotMatch(sections.map(s=>s.comparison?.label).join(' '),/CO 全下/);
});

test('BB 的 TT 從 3bet 改平跟，圖要對照兩個當時的選項，不能拿推 32bb 代替',()=>{
  const s=course('bubble-clock').sections.find(s=>s.range?.hand==='TT');
  const expected=s.range.ids.slice(1).map(id=>{
    const {hands:{TT},actions}=nodes[id];
    const call=actions.findIndex(a=>a.code==='C');
    const raise=actions.findIndex(a=>a.code.startsWith('R')&&!a.jam);
    return +(TT.ev[raise]-TT.ev[call]).toFixed(5);
  });
  assert.deepEqual(expected,[.11561,-.00161,-.04986,-.04384]);
  assert.deepEqual(s.chart&&vals(s.chart),expected);
});

test('CO 拿 KQo，從 UTG 剩下的開池組合裡只挑六種較小踢腳',()=>{
  const s=course('approach-near-early-jacks').sections.find(s=>s.range?.hand==='KQo');
  const deck=[...'AKQJT98765432'].flatMap(r=>[...'shdc'].map(c=>r+c)).filter(c=>!['Ks','Qd'].includes(c));
  const hands=deck.flatMap((a,i)=>deck.slice(i+1).map(b=>handClass(a+b)));
  const expected=[['KJ','KT','K9','QJ','QT','Q9'],['AK','AQ']].flatMap(group=>
    ['i25a-UTG','t11617-UTG'].map(id=>{
      const n=nodes[id],idx=n.actions.findIndex(a=>a.code==='R2');
      return +hands.filter(h=>group.includes(h.slice(0,2))).reduce((v,h)=>v+n.hands[h].freq[idx],0).toFixed(2);
    }));
  assert.deepEqual(expected.slice(0,2),[36.05,9.95]);
  assert.deepEqual(s.chart&&vals(s.chart),expected);
});

test('盲戰的組數先乘開池率，遇到 9bb 真正再推還要乘一次',()=>{
  const s=course('approach-blind-queens').sections.find(s=>s.range?.hand==='54s');
  assert.ok(s.chart);
  for(const h of ['53s','54s']){
    const counts=s.range.ids.map(id=>nodes[id].hands[h]);
    assert.deepEqual(s.chart.rows.filter(([name])=>name.includes(h)).map(([,v])=>v),
      counts.map(c=>+c.reach.toFixed(2)));
    if(h==='53s')assert.deepEqual(counts.map(c=>+(c.reach*c.freq[2]).toFixed(3)),[.038,.007]);
  }
  assert.match(s.paragraphs.join(' '),/0\.038.+0\.007/);
});

test('UTG+1 開池時，LJ 也是第一個能平跟的位置',()=>{
  const t=course('field-defence-first-king').sections[0].comparison;
  assert.deepEqual(t.columns.slice(1),['LJ','HJ','CO','BTN','SB','BB']);
  const n=nodes['od-11594-UTG+1-LJ'];
  for(const [h,prob] of t.rows)assert.equal(prob[0],n.hands[h].freq[n.actions.findIndex(a=>a.code==='C')]);
});

test('25bb 的 22 有直接全下，不能把補盲跟開到 3bb 當作全部選項',()=>{
  const l=course('icm-limp-depth');
  const n=nodes['ic-10744-SB'];
  const f=n.hands['22'].freq;
  const jam=100*f[n.actions.findIndex(a=>a.jam)]/f.reduce((a,b)=>a+b,0);
  assert.equal(jam.toFixed(1),'13.4');
  assert.ok(l.sections.some(s=>s.paragraphs.some(p=>p.includes('22')&&p.includes(jam.toFixed(1)+'%'))));
});

test('25bb 的 AQo 4bet 和大盲最後的回應各自預選確實存在的手牌',()=>{
  const r=course('icm-ace-fourbet').sections.map(s=>s.range).filter(s=>s?.ids.some(k=>k.startsWith('ic-11596-')));
  assert.equal(r.length,2);
  assert.equal(r[0].hand,'AQo');
  assert.deepEqual(r[0].ids.map(k=>nodes[k].actor),['UTG','CO','BTN']);
  assert.deepEqual(r[1].ids.map(k=>nodes[k].actor),['BB','BB','BB']);
  for(const g of r)for(const k of g.ids)assert.ok(nodes[k].hands[g.hand]?.reach>0,k);
  assert.deepEqual(r[1].ids.map(k=>Boolean(nodes[k].hands.AQs)),[false,false,true]);
});

test('小盲加到 34bb，按開池位置扣掉退回金額後，再對照牌價',()=>{
  const s=course('return-cover-refund').sections.find(s=>s.range?.hand==='99');
  const expected=[22,24,32].map(stack=>+(100*(stack-2)/(stack*2+2)).toFixed(2));
  assert.deepEqual(s.chart&&vals(s.chart),expected);
  assert.doesNotMatch(course('return-cover-refund').sections.flatMap(s=>s.paragraphs).join(' '),/KJs，AQ 兩張牌都比較大/);
});

test('ICM 原始牌例與摘要裡，區分最小加注、開池和再加注',()=>{
  const vague=/(?<!最|縮|較|減)小加|小尺寸加注|(?<!較)小 4bet|加小(?!盲)|沒講話/u;
  const check=o=>[o.title,o.intro,o.question,o.feedback,o.resolution,o.transfer,o.rule,o.tags?.join(' '),
    ...o.sections.flatMap(s=>[s.title,...s.paragraphs,s.chart?.label,s.chart?.insight,
      ...[s.chart,s.comparison].flatMap(t=>t?.rows.map(([label])=>label)??[]),s.range?.label,...s.range?.labels??[]])].some(v=>vague.test(v));
  const topics=routeByKey.get('icm').topics;
  const cases=topics.flatMap(t=>t.list.map(l=>originals.get(l.id).lesson));
  const unmatched=cases.filter(check).map(o=>o.id);
  for(const t of topics)if(vague.test(t.summary))unmatched.push(t.key);
  assert.deepEqual(unmatched,[]);
});

test('LJ 的 A9s 面對 BB 加到 4.5bb 或 5bb 是平跟，面對 15bb 才是跟注全下',()=>{
  const l=originals.get('bubble-middle-wheel').lesson;
  const calls=l.nodeIds.map(id=>nodes[id]).filter(n=>n.actor==='LJ'&&n.line[0].match(/R2-F-F-F-F-R(4\.5|5)$/));
  assert.equal(calls.length,4);
  for(const n of calls){
    const idx=n.actions.findIndex(a=>a.code==='C');
    assert.ok(n.hands.A9s.freq[idx]>.95);
    assert.ok(+n.line[0].split('-R').at(-1)<Math.min(n.stacks[2],n.stacks[7]));
  }
  const p=l.sections.flatMap(s=>s.paragraphs).find(t=>t.includes('A9s')&&t.includes('98.59%'));
  assert.match(p,/平跟/);
});

test('有後手的開池方加到有效籌碼，註明全下的是短碼跟注方',()=>{
  for(const [id,size] of [['core-bubble-deuces',20],['core-bubble-wheel',15]]){
    const original=originals.get(id).lesson;
    const opening=original.nodeIds.map(k=>nodes[k]).find(n=>n.actor===(size===20?'CO':'BTN')&&n.stage==='BUBBLE152PT');
    assert.ok(opening.actions.some(a=>a.code==='R'+size&&a.jam));
    assert.ok(original.title.includes(size+'bb'),id);
  }
  const labels=originals.get('approach-short-cutoff').lesson.sections.map(s=>s.chart?.label);
  assert.doesNotMatch(labels.join(' '),/CO 全下/);
});

test('大盲尚未行動，對 BTN 的 99 和 TT 應該檢討小盲推或加到 6.5bb',()=>{
  const {nodeIds,sections}=originals.get('third-cover-overlap').lesson;
  const start=nodes[nodeIds[0]];
  assert.equal(start.actor,'SB');
  const size=start.actions.find(a=>a.code.startsWith('R')&&!a.jam).code.slice(1);
  const turn=sections.find(s=>s.chart?.label.includes('EV')&&s.chart.label.includes(size+'bb'));
  assert.match(turn.title,/小盲|SB/);
  assert.doesNotMatch(turn.title,/BTN 推/);
});

test('先 3bet 到 8bb 再跟全下的 AKo、QQ、AQs，組數要乘上 BB 兩次決定',()=>{
  const j=course('icm-ace-fourbet').sections.find(s=>s.comparison?.unit==='組');
  assert.ok(j);
  assert.deepEqual(j.comparison.rows.map(([hand])=>hand),['AKo','QQ','AQs']);
  for(const [hand,row] of j.comparison.rows)for(const [i,p] of ['UTG','CO','BTN'].entries()){
    const before=nodes['ic-11596-'+p+'-BB-R2'],after=nodes['ic-11596-'+p+'-BB-R2-R8-R25'];
    const h=before.hands[hand],count=h.reach*h.freq[before.actions.findIndex(a=>a.code==='R8')];
    const action=after.hands[hand];
    if(count===0)assert.equal(action,undefined);
    else assert.equal(action.freq[after.actions.findIndex(a=>a.code==='C')],1);
    assert.ok(Math.abs(row[i]-count)<.001,hand+' '+p);
  }
  // A♠️Q🔷 leaves three QQ and two AQs. A♠️5♠️ leaves six QQ and three AQs.
  const counts=Object.fromEntries(j.comparison.rows.map(([h,row])=>[h,row[2]]));
  for(const [kept,want] of [[counts.QQ/2+counts.AQs/2,4.6],[counts.QQ+counts.AQs*.75,8.4]]){
    assert.equal(+kept.toFixed(1),want);
    assert.ok(j.paragraphs.some(p=>p.includes(want+' 組')));
  }
});
