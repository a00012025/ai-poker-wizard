import assert from 'node:assert/strict';
import {test} from 'node:test';
import nodes from './study/data.js';
import {lessons} from './study/course/icm/index.js';
import {approachState} from './study/approach-model.js';
import {opposition} from './study/opposition.js';
import {handClass} from './study/hand-classes.js';
const lesson=id=>lessons.find(l=>l.id===id);
const eq=(key,h,code)=>opposition(nodes[key],h).find(a=>a.code===code);
const figures=l=>l.sections.flatMap(s=>s.range?[s.range.ids]:[]);
const sameRange=(l,ids)=>figures(l).some(row=>ids.every(id=>row.includes(id)));
const tenth=n=>Math.round(1000*n)/10;

test('大盲的加注尺寸由 30bb 接到 50bb，下一組才換成後位開池的跟注邊界',async()=>{
  const {readingTracks}=await import('./study/course/library.js');
  const track=readingTracks.find(t=>t.primer?.id==='core-icm-threebet');
  const start=track.list.findIndex(l=>l.id==='icm-early-threebet');
  assert.ok(start>=0&&track.groups.some(g=>g.first===track.list[start].id));
  const next=track.groups.find(g=>track.list.findIndex(l=>l.id===g.first)>start);
  const end=track.list.findIndex(l=>l.id===next.first);
  assert.deepEqual(track.list.slice(start,end).map(l=>l.id),
    ['icm-early-threebet','icm-cover-threebet','icm-bb-fivebet']);
  assert.equal(track.list[end].id,'core-stage-fours');
});

// Independently count hands the opener actually raises, then calls. A pair
// of queens takes away half the AQ combinations, but none of the AK.
function flatCount(key,group){
  const response=nodes[key],opener=nodes[nodes[response.parent].parent];
  const open=opener.actions.findIndex(a=>a.code==='R2');
  const call=response.actions.findIndex(a=>a.code==='C');
  const deck=[...'AKQJT98765432'].flatMap(r=>[...'shdc'].map(s=>r+s)).filter(c=>c!=='Qs'&&c!=='Qd');
  let sum=0;
  for(const [i,a] of deck.entries())for(const b of deck.slice(i+1)){
    const h=handClass(a+b);
    if(!group.includes(h))continue;
    const w=opener.hands[h].freq[open];
    if(!w)continue;
    const {freq}=response.hands[h];
    sum+=w*freq[call]/freq.reduce((u,v)=>u+v,0);
  }
  return sum;
}

test('30bb same price after a minimum UTG open, the segment that disappears is stronger than TT but weaker than QQ',()=>{
  const l=lesson('icm-early-threebet');
  const ids=['ap-7979-UTG-BB-R2','i25-BB-UTG'];
  const replies=['fu-7979-UTG-BB-R7.5','fu-9648-UTG-BB-R7.5'];
  assert.ok(l&&sameRange(l,ids)&&sameRange(l,replies));
  const byBand=l.sections.find(s=>s.comparison?.unit==='組').comparison.rows;
  assert.deepEqual(byBand.map(([,cells])=>cells.map(v=>+v.toFixed(1))),[[12,12],[17.2,5.1],[7.8,12.6]]);
  assert.deepEqual(ids.map(id=>tenth(eq(id,'TT','R7.5').eq)),[49.7,54.9]);
  assert.deepEqual(ids.map(id=>tenth(eq(id,'QQ','R7.5').eq)),[62.7,59.7]);
  const selected=approachState(l.exploreStages.path.split('/'));
  assert.deepEqual([selected.current.id,selected.reference.id],[replies[1],replies[0]]);
  for(const h of ['QQ','JJ','TT']){
    const n=nodes['t11594-BB-UTG'];
    assert.equal(n.hands[h].freq[n.actions.findIndex(a=>a.code==='C')],1);
    const estimate=eq('t11594-BB-UTG',h,'R10');
    assert.equal(Math.round(100*estimate.eq),57);
  }
  assert.ok(sameRange(l,['fu-11594-UTG-BB-R10','fu-11564-UTG-BB-R7']));
  const r='fu-11594-UTG-BB-R10-R30';
  assert.ok(l.nodeIds.includes(r));
  assert.equal(tenth(eq(r,'TT','C').eq),29.7);
  assert.equal(tenth(eq(r,'TT','F').share),65.4);
  assert.equal(nodes[r].pot+20,61.5);
});

test('開池後都棄一半，拿 AQo 的頻率和三個行動的 EV 才能分出哪些是邊界',()=>{
  const l=lesson('icm-early-threebet');
  const seats=['UTG','UTG+1','LJ','HJ'];
  const ids=seats.map(p=>'fu-9648-'+p+'-BB-R7.5');
  assert.ok(l&&sameRange(l,ids));
  const s=l.sections.find(s=>s.range?.hand==='AQo'&&ids.every(id=>s.range.ids.includes(id)));
  const q=s.comparison.rows;
  for(const [i,k] of ids.entries()){
    const {actions,hands}=nodes[k];
    const at=code=>actions.findIndex(a=>a.code===code);
    const {freq:raw,ev}=hands.AQo;
    // UTG's 12.0012 weighted combinations carry a total action mass of 1.0001.
    const freq=raw.map(v=>v/raw.reduce((a,b)=>a+b,0));
    assert.equal(q[0][1][i],actions[at('F')].freq);
    assert.equal(q[1][1][i],freq[at('F')]);
    assert.equal(q[2][1][i],freq[at('R30')]);
    if(i===0||i===3){
      assert.equal(+(ev[at('R30')]-ev[at('C')]).toFixed(5),i===0?-.1137:.00199);
      assert.equal(tenth(freq[at(i===0?'F':'R30')]),i===0?68.9:92);
    }
  }
  const hero=l.sections.find(s=>s.range?.hand==='JJ'&&s.range.ids.includes('i25-BB-HJ'));
  const table=hero.comparison.rows;
  assert.deepEqual(table.map(([,values])=>values.map(v=>+v.toFixed(1))),
    [[13.8,8.4,54.3],[18.8,7.6,69.7],[21.8,6.9,79.8],[21.1,7.2,79.5]]);
  for(const token of ['0.114','0.002'])assert.ok(s.paragraphs.join(' ').includes(token),token);
});

test('BB already invested 7.5bb, so the response to an opener shoving 30bb is priced at 22.5, not 28',()=>{
  const l=lesson('icm-early-threebet');
  const replies=['UTG','HJ'].map(p=>'fu-9648-'+p+'-BB-R7.5');
  const ids=replies.map(id=>id+'-R30');
  assert.ok(sameRange(l,ids));
  assert.deepEqual(ids.map((id,i)=>tenth(eq(id,i?'AQo':'TT','C').eq)),[33.9,32.8]);
  assert.deepEqual(ids.map((id,i)=>tenth(eq(id,i?'AQo':'TT','F').share)),[57.5,61.1]);
  for(const [i,k] of ids.entries()){
    const n=nodes[k];
    assert.equal(n.actor,'BB');
    assert.equal(n.parent,replies[i]);
    assert.equal(n.pot+22.5,61.5);
    assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
    const before=nodes[nodes[n.parent].parent];
    const jj=before.hands.JJ.freq[before.actions.findIndex(a=>a.code==='R7.5')];
    assert.ok(Math.abs(n.hands.JJ.reach-6*jj)<.001);
    assert.equal(tenth(eq(n.parent,'JJ','R30').eq),i?61.2:52.7);
    const call=eq(k,i?'AQo':'TT','C');
    assert.equal(Math.round(100*call.kept.find(a=>a.name==='JJ').w/call.weight),i?15:5);
  }
});

test('UTG 留 16bb，兩次都能等到小 Axo 再推，不能把 7bb 與 10bb 混成同一路',()=>{
  const l=lesson('icm-early-threebet');
  const first=['fu-10237-UTG-BB-R7','fu-11564-UTG-BB-R7'];
  const ids=first.map(id=>id+'-R14');
  const s=l.sections.find(s=>ids.every(k=>s.range?.ids.includes(k)));
  assert.equal(s?.range.hand,'A5o');
  assert.deepEqual(first.map(k=>nodes[k].hands.AA.freq[2]),[.5656,.8104]);
  const a5=ids.map(k=>eq(k,'AA','R30').kept.find(a=>a.name==='A5o'));
  assert.deepEqual(a5.map(a=>+a.w.toFixed(2)),[.60,.54]);
  for(const k of ids){
    const n=nodes[k];
    assert.equal(n.actor,'BB');
    assert.equal(n.pot,22.5);
    assert.equal(n.actions.at(-1).code,'R30');
    assert.ok(n.hands.KK.freq.at(-1)>.94);
  }
});

test('a covered LJ and a covering HJ facing 8bb pay equally, without facing the same hand mix or knockout risk',()=>{
  const l=lesson('icm-cover-threebet');
  const replies=['fu-11617-LJ-BB-R8','fu-11617-HJ-BB-R8'];
  assert.ok(l&&sameRange(l,replies));
  assert.ok(sameRange(l,['t11617-BB-LJ','t11617-BB-HJ']));
  assert.ok(sameRange(l,['fu-10246-HJ-BB-R34','fu-11623-HJ-BB-R34','fu-11617-HJ-BB-R34']));
  const state=approachState(l.exploreStages.path.split('/'));
  assert.equal(state.current.id,l.nodeIds[0]);
  for(const [i,key] of replies.entries()){
    const n=nodes[key],bb=nodes[n.parent];
    assert.equal(n.pot+6,17.5);
    assert.equal(n.depth-bb.depth,i?4:-6);
    assert.equal(tenth(eq(n.parent,'AQo','R8').eq),i?53.4:56.4);
    assert.equal(tenth(eq(n.parent,'T9s','R8').eq),41.7);
    const rest=eq(n.parent,'AQo','R8').kept.find(a=>a.name==='A2o').w;
    assert.equal(+rest.toFixed(2),i?2:8.77);
  }
  const byBand=l.sections.find(s=>s.comparison?.unit==='組').comparison.rows;
  assert.deepEqual(byBand.map(([,cells])=>cells.map(v=>+v.toFixed(1))),
    [[22.7,11.4],[16.8,7],[0,7.5],[12,12]]);
  for(const [i,k] of replies.entries()){
    const n=nodes[nodes[k].parent],action=n.actions.findIndex(a=>a.code==='R8');
    const pack=Object.entries(n.hands).filter(([h])=>h.endsWith('s')&&!h.startsWith('A')&&!h.startsWith('K'));
    const expected=pack.reduce((s,[,d])=>s+4*d.freq[action]/d.freq.reduce((u,v)=>u+v),0);
    assert.ok(Math.abs(byBand[2][1][i]-expected)<.001);
    assert.equal(n.hands['76s'].freq[action],i?.3665:0);
  }
  const two=l.sections.find(s=>s.range?.hand==='A2o');
  for(const [i,k] of replies.entries()){
    const branches=opposition(nodes[k],'A2o');
    const seen=branches.reduce((sum,a)=>sum+a.weight,0);
    const left=branches.find(a=>a.code==='F').weight;
    const fold=tenth(left/seen);
    assert.equal(fold,i?52.2:56.3);
    assert.ok(two.paragraphs.some(p=>p.includes(fold+'%')));
  }
});

test('BB 拿 QQ，看似少掉的 99 到 JJ 也可能改推 28bb，不能只比平跟組數',()=>{
  const l=lesson('icm-cover-threebet');
  const ids=['fu-11617-LJ-BB-R8','fu-11617-HJ-BB-R8'];
  const response=l?.sections.find(s=>s.range?.hand==='AQo'&&ids.every(k=>s.range.ids.includes(k)));
  const sample=l?.sections.find(s=>s.range?.hand==='T9s'&&ids.every(k=>s.range.ids.includes(k)));
  assert.ok(response&&sample);
  const rows=l.sections.filter(s=>s.comparison?.unit==='組')[1].comparison.rows;
  const bands=[['99','TT','JJ'],['AQs','AQo','KQs','KQo'],['AA','KK']];
  for(const [i,k] of ids.entries()){
    const n=nodes[k],at=code=>n.actions.findIndex(a=>a.code===code);
    assert.equal(n.hands.AQo.ev[at('C')],i?.17623:-.00091);
    assert.equal(n.hands.T9s.ev[at('C')],i?.06465:-.06324);
    for(const [j,hands] of bands.entries())assert.ok(Math.abs(rows[j][1][i]-flatCount(k,hands))<.005,k);
    const jam=bands[0].reduce((s,h)=>s+6*n.hands[h].freq[at(i?'R34':'R28')],0);
    assert.equal(+jam.toFixed(2),i?0:10.05);
    assert.equal(+(jam+rows[0][1][i]).toFixed(1),i?18:17);
    const q=nodes[n.parent],ev=q.hands.QQ.ev;
    const raiseCost=ev[q.actions.findIndex(a=>a.code==='R8')]-ev[q.actions.findIndex(a=>a.code==='C')];
    assert.equal(+raiseCost.toFixed(5),i?-.00011:.02313);
  }
});

test('HJ 的 16bb 留著四組多 AA 和 KK，較大的 34bb 卻沒有，QQ 必須重新算一次勝率',()=>{
  const l=lesson('icm-cover-threebet');
  const base='fu-11617-HJ-BB-R8';
  const price=[['fu-11617-LJ-BB-R8','R28'],[base,'R16'],[base,'R34']];
  const keys=price.map(([id,action])=>id+'-'+action);
  const section=l.sections.find(s=>keys.every(id=>s.range?.ids.includes(id)));
  assert.equal(section?.range.hand,'QQ');
  const reports=price.map(([id,action])=>eq(id,'QQ',action));
  const count=(r,hands)=>+r.kept.reduce((sum,h)=>sum+(hands.includes(h.name)?h.w:0),0).toFixed(1);
  assert.deepEqual(reports.map(r=>tenth(r.eq)),[58.7,51.5,64]);
  assert.deepEqual(reports.map(r=>count(r,['AA','KK'])),[6,4.4,0]);
  assert.deepEqual(reports.map(r=>count(r,['33','44'])),[0,0,4.7]);
  for(const [i,k] of keys.entries()){
    const n=nodes[k],source=nodes[n.parent];
    assert.equal(n.actor,'BB');
    assert.equal(n.parent,price[i][0]);
    assert.equal(source.actions.find(a=>a.code===price[i][1]).jam,i!==1);
    assert.equal(n.pot+[20,8,26][i],[57.5,33.5,69.5][i]);
    assert.equal(n.actions.some(b=>b.code.startsWith('R')),i===1);
    assert.ok(Math.abs(n.hands.QQ.reach/6-[.9998,.6472,.6472][i])<.0001);
    assert.equal(n.hands.QQ.freq[n.actions.findIndex(a=>a.code===(i===1?'R34':'C'))],i===1?.9763:1);
  }
});

test('HJ 蓋住 BB 遇到 34bb，風險溢價下降不代表 AQo 已經能跟',()=>{
  const l=lesson('icm-cover-threebet');
  const s=l?.sections.find(s=>s.range?.ids.includes('fu-10246-HJ-BB-R34'));
  assert.ok(s);
  const ids=s.range.ids;
  const aq=o=>nodes[o].hands.AQo;
  assert.deepEqual(ids.map(k=>+(100*nodes[nodes[k].parent].actions.find(b=>b.code==='R34').freq).toFixed(2)),[.58,.76,.35]);
  assert.deepEqual(ids.map(k=>tenth(eq(nodes[k].parent,'AQo','R34').eq)),[52.9,50.1,48.8]);
  assert.deepEqual(ids.map(k=>aq(k).ev[1]),[-.49219,-1.07885,-.88833]);
  for(const k of ids){
    const n=nodes[k];
    assert.equal(n.pot+32,69.5);
    assert.equal(n.depth-34,4);
    assert.equal(n.actions[1].code,'C');
    assert.ok(aq(k).freq[1]<.003);
    for(const h of ['TT','AKo'])assert.ok(n.hands[h].freq[1]>.999&&n.hands[h].ev[1]>.4);
  }
});

test('BB 的 QQ 先看 UTG 開了什麼，再看 UTG 對 6bb 平跟什麼，不能拿所有開池組數代替',()=>{
  const l=lesson('approach-cover-queens');
  const ids=['fu-10246-UTG-BB-R6','fu-11623-UTG-BB-R6','fu-11617-UTG-BB-R6'];
  const s=l.sections.find(s=>ids.every(id=>s.range?.ids.includes(id)));
  assert.ok(s?.comparison);
  const rows=s.comparison.rows;
  const groups=[['88','99','TT','JJ'],['AQs','AQo','AJs','AJo'],['AA','KK']];
  assert.equal(rows.length,3);
  for(const [i,id] of ids.entries()){
    const node=nodes[id];
    assert.equal(node.actor,'UTG');
    assert.equal(node.pot+4,13.5);
    assert.equal(node.depth-6,16);
    for(const [j,group] of groups.entries()){
      assert.ok(Math.abs(flatCount(id,group)-rows[i][1][j])<.005,id+' '+group);
    }
  }
});

test('Chip EV 的 15bb 原開池者回到同一個回應圖，盲位的 5bb 與 15bb 不能用錯',()=>{
  const early=lesson('bubble-utg-small'),middle=lesson('bubble-middle-ace');
  assert.ok(sameRange(early,['fu-8026-UTG-BB-RAI','fu-9572-UTG-BB-R15','fu-11601-UTG-BB-R15']));
  assert.ok(middle.nodeIds.some(k=>k.startsWith('fu-8026-')&&k.endsWith('RAI')));
  assert.ok(sameRange(lesson('approach-cover-queens'),['fu-10246-UTG-BB-R6','fu-11617-UTG-BB-R6']));
});

test('UTG 開得更寬，跟注率跌了將近一半，實際跟注組數需要同時計入開池率',()=>{
  const s=lesson('bubble-utg-small').sections.find(s=>s.range?.ids.includes('fu-8026-UTG-BB-RAI'));
  assert.ok(s?.comparison);
  assert.equal(s.range.hand,'ATs');
  assert.equal(s.comparison.unit,'組');
  const ids=s.range.ids;
  assert.equal(ids.length,5);
  assert.deepEqual(ids.map(k=>nodes[k].depth),[45,45,45,45,45]);
  const rows=s.comparison.rows;
  assert.deepEqual(rows.map(([,counts])=>counts.map(Math.round)),[[217,108],[229,98],[274,103],[310,100],[336,90]]);
  for(const [i,k] of ids.entries()){
    const n=nodes[k],sum=Object.values(n.hands).reduce((a,h)=>a+h.reach,0);
    assert.ok(Math.abs(rows[i][1][0]-sum)<.09,k);
    assert.ok(Math.abs(rows[i][1][1]-sum*n.actions.find(a=>a.code==='C').freq)<.09,k);
  }
  const ends=[ids[0],ids.at(-1)];
  assert.deepEqual(ends.map(k=>[nodes[k].unit,nodes[k].hands.ATs.ev[1]]),[['bb',.43153],['GTOW EV',-.03172]]);
  assert.deepEqual(ends.map(k=>tenth(eq(nodes[k].parent,'ATs',nodes[k].line[0].split('-').at(-1)).eq)),[42.1,42.3]);
});

test('換 HJ 開池，Chip EV 的九組 A7o 到泡沫期不再推，ATo 跟注的理由跟著改變',()=>{
  const lessonAt=lesson('bubble-middle-ace');
  const ids=['UTG+1','LJ','HJ'].map(p=>'fu-8026-'+p+'-BB-RAI');
  const s=lessonAt.sections.find(s=>ids.every(k=>s.range?.ids.includes(k)));
  assert.equal(s?.range.hand,'ATo');
  const after=['s17636-BB-HJ','t11601-BB-HJ'];
  assert.ok(sameRange(lessonAt,after));
  assert.deepEqual(ids.map(k=>nodes[k].hands.ATo.freq[1]),[0,.6165,1]);
  assert.deepEqual(ids.map(k=>nodes[k].hands.ATo.ev[1]),[-.19589,.00367,1.19855]);
  assert.deepEqual(after.map((k,i)=>{
    const a=eq(k,'ATo',i?'R15':'RAI').kept.find(x=>x.name==='A7o');
    return +((a?.w??0).toFixed(2));
  }),[9,0]);
  assert.equal(nodes['fu-11601-HJ-BB-R15'].hands.ATo.ev[1],-.24975);
});
