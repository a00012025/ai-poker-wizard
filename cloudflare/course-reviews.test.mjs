import test from 'node:test';
import assert from 'node:assert/strict';
import {reviews} from './study/course/reviews.js';
import {articleById as record} from './study/catalog.js';
import nodes from './study/data.js';
const byId=id=>reviews.find(l=>l.id===id);

test('決賽桌與賞金賽的兩種加注都能直接看到原本開池者的回應',()=>{
  for(const [id,parent,price,allIn,hand,call] of [
    ['edge-cover','p25-BB-HJ',8,34,'87s',.9998],
    ['edge-ace-king','ift-BB-UTG',7,30,'JJ',.7996],
    ['edge-ace-king','ift-BB-UTG+1',7,30,'JJ',.9994],
  ]){
    const r=byId(id)?.sections.flatMap(s=>s.range?.ids??[]);
    const [a,b]=[price,allIn].map(x=>'course-'+parent+'-R'+x);
    assert.ok(r?.includes(a)&&r.includes(b),id+' '+parent);
    assert.equal(nodes[a].hands[hand].freq[1],call);
    assert.ok(nodes[b].hands[hand].freq[1]<call);
    assert.equal(nodes[a].parent,nodes[b].parent);
  }
});

test('原始牌例保留作者來源與需要帶進解讀的計算條件',()=>{
  for(const id of ['short-ace','squeeze','back-jam','donk','two-pair']){
    const l=byId(id),old=record.get(id).lesson;
    assert.equal(l?.unit,'history',id);
    assert.deepEqual(l.source,old.source);
    const charts=l.sections.flatMap(s=>[s.chart,s.comparison].filter(Boolean));
    for(const s of old.sections.filter(s=>s.chart)){
      assert.ok(charts.some(c=>JSON.stringify(c.rows)===JSON.stringify(s.chart.rows)),id+' '+s.chart.label);
    }
  }
});

import {handClass, ranks} from './study/hand-classes.js';

test('固定 HJ 拿黑桃 KQ，疊牌面只計入大盲翻前會平跟且未成葫蘆的 7x 或 3x',()=>{
  const n=nodes['c50-BB-HJ'],call=n.actions.findIndex(a=>a.code==='C');
  const rows=[];
  for(const [board,high,low] of [['7h6h6d','7','6'],['3h2h2d','3','2']]){
    const deck=[...ranks].flatMap(r=>[...'cdhs'].map(s=>r+s)).filter(c=>!(board+'KsQs').includes(c));
    let top=0,over=0;
    for(let i=0;i<deck.length;i++)for(const b of deck.slice(i+1)){
      const h=handClass(deck[i]+b),freq=n.hands[h].freq[call];
      if(h.length===2&&ranks.indexOf(h[0])<ranks.indexOf(high))over+=freq;
      if(h.length===3&&h.includes(high)&&!h.includes(low))top+=freq;
    }
    rows.push(+top.toFixed(2),+over.toFixed(2));
  }
  const chart=byId('donk').sections.find(s=>s.chart?.unit===' 組')?.chart;
  assert.deepEqual(chart?.rows.map(r=>r[1]),rows);
});

test('泡沫前 BB 用 JTs 推到 24bb 時，對照同一個 CO 在三個獎金階段的跟注範圍',async()=>{
  const {lessons}=await import('./study/course/icm/index.js');
  const ranges=lessons.find(l=>l.id==='approach-cover-queens').sections.flatMap(s=>s.range??[]);
  const bb=ranges.find(r=>r.hand==='JTs');
  const co=ranges.find(r=>r.hand==='AQo');
  assert.ok(bb&&co);
  assert.deepEqual(co.labels,bb.labels.slice(-3));
  for(const [i,id] of co.ids.entries()){
    const before=nodes[bb.ids[i+2]],after=nodes[id];
    assert.equal(after.line[0],before.line[0]+'-R24');
    assert.equal(after.hands.AQo.freq[1],[1,.9367,.3546][i]);
  }
});

test('BTN 4bet 決策要看 BB 先 3bet 又棄牌的組合，並區分 BB 能再推或只能跟的兩條線',async()=>{
  const {lessons}=await import('./study/course/icm/index.js');
  const ranges=id=>lessons.find(l=>l.id===id).sections.flatMap(s=>s.range?.ids??[]);
  const pairs=ranges('core-bubble-pair-ladder');
  for(const key of ['i15-BB-BTN','ap-11564-BTN-BB-R2-R10-R30'])assert.ok(pairs.includes(key),key);
  const bb=nodes['ap-11564-BTN-BB-R2-R10-R30'];
  const folds=Object.entries(bb.hands).filter(([,h])=>h.freq[0]>.5).map(([h])=>h);
  assert.ok(folds.includes('A2o')&&folds.includes('T4o'));
  assert.equal(folds.filter(h=>/^[AKQJT]{2}/.test(h)).length,0);
  const ace=ranges('core-stage-ace');
  for(const key of ['response-12335-button','response-12335-knock'])assert.ok(ace.includes(key),key);
  assert.equal(nodes['response-12335-knock'].hands.K5o.freq[0],1);
  assert.ok(nodes['response-12335-button'].hands.K5o.freq.at(-1)>.8);
});

test('CO 77 和 88 的保護價值要對照同一桌 BB 先 3bet 到 4.5bb 再棄牌的 T8o、98o',async()=>{
  const {lessons}=await import('./study/course/icm/index.js');
  const lines=lessons.find(l=>l.id==='cutoff-return-volume').sections.flatMap(s=>s.range?.ids??[]).map(id=>nodes[id]);
  const bb=lines.find(n=>n.actor==='BB'&&n.stage==='BUBBLE152PT'&&n.actions.some(a=>a.code==='R4.5'));
  assert.ok(bb);
  const choice=bb.actions.findIndex(a=>a.code==='R4.5');
  const reply=lines.find(n=>n.stage===bb.stage&&n.line[0]===bb.line[0]+'-R4.5-R15');
  const count=['T8o','98o'].reduce((sum,h)=>sum+12*bb.hands[h].freq[choice]*reply.hands[h].freq[0],0);
  assert.ok(Math.abs(count-2.2)<0.01);
});

test('比較 SB 的 34bb 之前先配對同一桌的開池者，避免把少見的全下當作一般 3bet',async()=>{
  const {lessons}=await import('./study/course/icm/index.js');
  const lines=lessons.find(l=>l.id==='return-cover-refund').sections.flatMap(s=>s.range?.ids??[]).map(id=>nodes[id]);
  const jams=lines.filter(n=>n.actor==='SB'&&n.actions.some(a=>a.code==='R34'));
  assert.equal(jams.length,3);
  for(const sb of jams){
    const reply=lines.find(n=>n.stage===sb.stage&&n.line[0]===sb.line[0]+'-R34-F');
    assert.ok(reply,sb.line[0]);
    const i=sb.actions.findIndex(a=>a.code==='R34');
    assert.ok(sb.actions[i].freq<.01);
    if(reply.actor==='UTG')assert.ok(sb.hands.AKo.freq[i]>.49);
    if(reply.actor==='CO')assert.ok(sb.hands.KJs.freq[i]>.87);
  }
});

test('泡沫前 CO 的 KTo 減少的是最小加注，剩下的組合改開 20bb，兩種開池都要呈現',async()=>{
  const {lessons}=await import('./study/course/icm/index.js');
  const rows=lessons.find(l=>l.id==='core-coverage-king').sections.flatMap(s=>s.range?.ids??[]).map(id=>nodes[id]);
  for(const id of ['t11588-CO','t11601-CO']){
    const opener=nodes[id];
    assert.ok(rows.includes(opener),id);
    assert.equal(opener.hands.KTo.freq[0],0);
    assert.equal(opener.actions.at(-1).code,'R20');
    assert.ok(opener.hands.KTo.freq.at(-1)>.4);
    assert.ok(rows.some(n=>n.stage===opener.stage&&n.line[0]===opener.line[0]+'-R2-R4.5-F-F'));
  }
});

test('30bb A3s 在 BTN 開池、SB 3bet 時分別追蹤兩個盲位，剩 25% 時 SB 並沒有經常全下',async()=>{
  const {lessons}=await import('./study/course/icm/index.js');
  const rows=lessons.find(l=>l.id==='third-cover-ace-ten').sections.flatMap(s=>s.range?.ids??[]).map(id=>nodes[id]);
  const jam=(n,hand)=>n.hands[hand].freq[n.actions.findIndex(a=>a.code==='R30')];
  for(const id of ['cold-9648-BTN-SB','cold-11564-BTN-SB']){
    const sb=nodes[id],bb=rows.find(n=>n.stage===sb.stage&&n.line[0]===sb.line[0]+'-R6');
    assert.ok(rows.includes(sb)&&bb,id);
    const high=id==='cold-11564-BTN-SB';
    for(const n of [sb,bb])assert.ok(high?jam(n,'A3s')>.99:jam(n,'A3s')<.03);
    assert.equal(jam(bb,'ATo'),0);
  }
});

test('SB 推 10bb，CO 的 QJo 前兩階段都開 2bb，第三階段改開 20bb 的組合不能計入跟注',async()=>{
  const {lessons}=await import('./study/course/icm/index.js');
  const l=lessons.find(l=>l.id==='third-early-wheel');
  const ids=l.sections.flatMap(s=>s.range?.ids??[]),chart=l.sections.find(s=>s.chart?.unit===' 組').chart;
  for(const [i,k] of [9572,9524,11588].entries()){
    const open='t'+k+'-CO',ret='cold-'+k+'-CO-back';
    assert.ok(ids.includes(open)&&ids.includes(ret),k.toString());
    const a=nodes[open],b=nodes[ret];
    assert.equal(b.line[0],a.line[0]+'-R2-F-R10-F');
    const raised=a.hands.QJo.freq[a.actions.findIndex(a=>a.code==='R2')];
    assert.equal(raised===1,i<2);
    assert.ok(Math.abs(chart.rows[i][1]-12*raised*b.hands.QJo.freq[1])<.01);
  }
});

test('BB 的 AQo 面對 7bb 或 30bb 不能共用跟注邊界，先確認 SB 的常用尺寸',async()=>{
  const {lessons}=await import('./study/course/icm/index.js');
  const rows=lessons.find(l=>l.id==='field-cold-nines').sections.flatMap(s=>s.range?.ids??[]).map(id=>nodes[id]);
  const sb=nodes['cold-11564-CO-SB'];
  assert.ok(rows.includes(sb));
  assert.ok(sb.actions.find(a=>a.code==='R7').freq>.10);
  assert.ok(sb.actions.find(a=>a.code==='R30').freq<.00001);
  for(const [size,fold] of [[7,.3306],[30,1]]){
    const bb=rows.find(n=>n.stage===sb.stage&&n.line[0]===sb.line[0]+'-R'+size);
    assert.equal(bb.hands.AQo.freq[0],fold);
  }
});

for(const [label,pattern] of [
  ['頻率差按 J24 顯示，圖表資料保留內部單位',/百分點|個%|半%|[這差十]幾%/],
  ['行動順序與下注次數用明確動作描述',/先說話|被收幾次錢|少收一次錢|拿一注|收一注/],
])test('主課、專題與原牌例的'+label,async()=>{
  const {articleById}=await import('./study/course/library.js');
  for(const entries of [articleById,record]){
    for(const [id,{lesson:l}] of entries){
      const text=[l.title,l.intro,l.aim,l.question,l.feedback,l.answer,l.transfer,l.resolution,l.rule];
      for(const s of l.sections??[]){
        text.push(s.title,...(s.paragraphs??[]));
        for(const fig of [s.chart,s.comparison,s.range].filter(Boolean)){
          text.push(fig.label,fig.insight,fig.note,...(fig.columns??[]),...(fig.labels??[]));
        }
      }
      const stray=text.filter(t=>typeof t==='string'&&pattern.test(t));
      assert.deepEqual(stray,[],id);
    }
  }
});

test('翻前行動提示區分小盲翻後先行動、直接全下和讓人棄牌',async()=>{
  const {thirdText}=await import('./study/third.js');
  const {tournamentNotes}=await import('./study/tournament-notes.js');
  const {responseNotes}=await import('./study/response-notes.js');
  const {familyLines}=await import('./study/family-lines.js');
  const blind=thirdText('third/7979/SB/all/model'.split('/'));
  assert.match(blind,/翻後[^。]*SB[^。]*先行動/);
  for(const notes of [tournamentNotes,responseNotes,familyLines]){
    assert.equal(JSON.stringify(notes).match(/[^。]{0,16}(?:推掉|把錢放進去)[^。]{0,12}/)?.[0],undefined);
  }
});

test('已有開池者的 squeeze 決策，平跟與全下的比較不可標成 limp',()=>{
  const chart=record.get('field-squeeze-eights').lesson.sections[0].chart;
  assert.deepEqual(chart.rows.map(([seat,value])=>[seat,Number(value.toFixed(3))]),
    [['CO 跟',-.001],['BTN 跟',.685],['SB 跟',1.674]]);
  const t9=record.get('squeeze-thirty-five-ten').lesson.sections
    .find(s=>s.chart?.rows?.some(r=>r[0]==='35 · T9s')).chart;
  assert.equal(Number(t9.rows.find(r=>r[0]==='35 · T9s')[1].toFixed(3)),.036);
  for(const comparison of [chart.label,t9.label,record.get('field-squeeze-king').lesson.transfer]){
    assert.match(comparison,/平跟/);
    assert.doesNotMatch(comparison,/limp/i);
  }
});
