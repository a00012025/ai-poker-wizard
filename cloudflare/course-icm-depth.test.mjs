import {test} from 'node:test';
import {available,classes} from './study/hand-classes.js';
import icm from './study/icm.json' with {type:'json'};
import pressure from './study/approach-pressure.json' with {type:'json'};
import {approachState} from './study/approach-model.js';
import assert from 'node:assert/strict';
import {articleById} from './study/course/library.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';
import {handClass} from './study/hand-classes.js';

function guide(id){
  const entry=articleById.get(id);
  assert.equal(entry?.lesson.guide,true,id);
  const {lesson}=entry;
  const study=lessonStudy(lesson);
  const html=readingPage(lesson,entry,study), md=articleText(entry,study);
  assert.equal((html.match(/data-decision-range/g)??[]).length,study.ranges.length);
  for(const {spots} of study.ranges){
    for(const s of spots){
      assert.ok(md.includes('/spot/'+s.id+'.md'),s.id);
      const n=nodes[s.id];
      const firstAction=n.line[0].split('-').length<n.positions.length;
      assert.equal(Object.keys(s.hands).length,firstAction?169:n.mass.filter(Boolean).length);
      assert.deepEqual(Object.keys(s.hands).sort(),Object.keys(n.hands).sort());
    }
  }
  return {lesson,ranges:study.ranges.map(x=>x.spots.map(s=>nodes[s.id])),html,md};
}
test('20bb 開池按位置比較五個階段。BTN 的入池率應包含 open jam，大盲的對照只看 2bb',()=>{
  const {lesson,ranges}=guide('icm-20-open-by-seat');
  const rows=lesson.sections[0].comparison.rows;
  assert.deepEqual(rows.map(([p])=>p),['UTG','UTG+1','LJ','HJ','CO','BTN']);
  assert.ok(Math.abs(rows[5][1][0]-.4147)<.0001);
  for(const [actor,line] of [['UTG',''],['BB','R2-F-F-F-F-F-F']]){
    const group=ranges.find(g=>g[0].actor===actor&&g[0].line[0]===line);
    assert.ok(group?.every(n=>n.depth===20&&n.line[0]===line));
    assert.deepEqual(group.map(n=>n.stage||'chip'),['chip','PCT25','BUBBLE180PT','BUBBLE160PT','BUBBLE152PT']);
  }
});

test('20bb UTG 手上的兩張牌要從 BB 的 3bet 和全下組合中一起扣掉',()=>{
  const {lesson,ranges}=guide('icm-20-open-by-seat');
  const figure=lesson.sections.find(s=>s.comparison?.unit==='組')?.comparison;
  assert.ok(figure);
  const replies=ranges.find(g=>g[0].actor==='BB');
  for(const holding of ['As9d','9s8s','6s6d']){
    const deck=[...'AKQJT98765432'].flatMap(r=>[...'shdc'].map(s=>r+s))
      .filter(c=>c!==holding.slice(0,2)&&c!==holding.slice(2));
    const pairs=deck.flatMap((a,i)=>deck.slice(i+1).map(b=>handClass(a+b)));
    assert.equal(pairs.length,1225);
    const [,counts]=figure.rows.find(([h])=>h===handClass(holding));
    for(const [i,reply] of replies.entries()){
      const byCombo=pairs.reduce((sum,h)=>{
        const f=reply.hands[h].freq;
        const total=f.reduce((a,v)=>a+v,0);
        return sum+1-(f[0]+f[1])/total;
      },0);
      assert.ok(Math.abs(counts[i]-byCombo)<.001);
      if(reply.stage==='PCT25'){
        const flats=pairs.reduce((sum,h)=>{
          const f=reply.hands[h].freq;
          return sum+f[1]/f.reduce((a,v)=>a+v,0);
        },0);
        assert.equal(+(100*flats/pairs.length).toFixed(2),{As9d:33.26,'9s8s':33.68,'6s6d':33.41}[holding]);
      }
    }
  }
});

test('20bb BB 的 22 和 K3s 對 CO 走不同路線，並且可以查看這三個位置的整體回應',()=>{
  const {ranges}=guide('icm-bb-vs-button-depth');
  const replies=ranges.find(g=>g.length===3&&g.every(s=>s.depth===20&&s.actor==='BB'));
  assert.ok(replies);
  assert.deepEqual(replies.map(n=>n.line[0]),['R2-F-F-F-F-F-F','F-F-F-F-R2-F-F','F-F-F-F-F-R2-F']);
  assert.deepEqual(replies.map(n=>n.hands['22'].freq.at(-1)),[0,.07,.9466]);
  assert.deepEqual(replies.map(n=>n.hands.K3s.freq.at(-1)),[0,.746,.9999]);
});

test('25bb BTN 少開的三手不同花 8，按 12 組加權約占減少組數的一半',()=>{
  const {lesson}=guide('icm-cutoff-rebuild');
  const figures=lesson.sections.map(s=>s.comparison).filter(Boolean);
  const table=figures.find(f=>f.rows.some(([h])=>h==='J8o'));
  assert.ok(table);
  const lost=['J8o','T8o','Q8o'].reduce((s,k)=>{
    const [,[before,after]]=table.rows.find(([h])=>h===k);
    return s+12*(before-after);
  },0);
  const all=figures.find(f=>f.unit==='組').rows[1][1][1];
  assert.ok(Math.abs(lost-21.3804)<.0001);
  assert.ok(lost/all>.49&&lost/all<.5);
});
test('同一個泡沫階段，從 20bb 到 30bb 固定 BTN 的開池尺寸，跟直接全下分開',()=>{
  const {ranges}=guide('icm-bb-vs-button-depth');
  const reply=ranges.find(g=>g[0].actor==='BB'&&g[0].line[0]==='F-F-F-F-F-R2-F');
  assert.deepEqual(reply.map(n=>n.depth),[20,25,30]);
  assert.ok(reply.every(n=>n.stage==='BUBBLE152PT'&&n.line[0]==='F-F-F-F-F-R2-F'));
  const jams=reply.map(n=>n.actions.find(a=>a.jam).freq);
  assert.ok(jams[0]>.10&&jams[1]<.012&&jams[2]<.0001);
  assert.ok(ranges.some(g=>g.every(n=>n.actor==='BTN')&&g.map(n=>n.depth).join()==='20,25,30'));
  assert.ok(ranges.some(g=>g.some(n=>n.actor==='BB'&&n.line[0]==='F-F-F-F-F-R20-F')));
});
test('標記固定在 20bb 面對最小加注時的全下範圍，複製文章也能找出同一批手牌',()=>{
  const {lesson,html,md}=guide('icm-bb-vs-button-depth');
  const group=lessonStudy(lesson).ranges.find(r=>r.mark);
  assert.ok(group);
  const [a,b]=group.spots;
  const index=nodes[a.id].actions.findIndex(x=>x.jam&&x.code==='R20');
  const expected=Object.keys(a.hands).filter(key=>a.hands[key][index]>=0.1);
  assert.equal(expected.length,32);
  assert.deepEqual(new Set(group.mark.keys),new Set(expected));
  for(const hand of expected)assert.equal(b.hands[hand][0],0);
  assert.ok(html.includes('data-dc-mark')&&html.includes(group.mark.label));
  assert.ok(md.includes(group.mark.keys.join('、')));
});

test('25bb CO 開池的進出組合分開加總，不能拿兩個整體頻率的差代替',()=>{
  const {lesson}=guide('icm-cutoff-rebuild');
  const figure=lesson.sections.map(s=>s.comparison).find(c=>c?.unit==='組');
  const before=nodes['ft-7930-CO'],end=nodes['ic-11596-CO'];
  const delta=Object.keys(before.hands).map(h=>{
    const a=before.hands[h],b=end.hands[h];
    assert.equal(a.reach,b.reach);
    return a.reach*(a.freq[0]-b.freq[0]);
  });
  const adds=delta.filter(v=>v>0).reduce((s,v)=>s+v,0),cuts=-delta.filter(v=>v<0).reduce((s,v)=>s+v,0);
  assert.ok(adds>19&&cuts>16);
  assert.ok(Math.abs(figure.rows[0][1][0]-adds)<.01);
  assert.ok(Math.abs(figure.rows[1][1][0]-cuts)<.01);
});

test('UTG 跨深度比較固定 2bb，BB 平跟裡較大 Ax 的組數已扣掉自己手上的 A',()=>{
  const {lesson,ranges}=guide('icm-utg-depth');
  const r=ranges.find(v=>v[0].actor==='BB');
  assert.deepEqual(r.map(s=>s.depth),[20,35,50]);
  assert.ok(r.every(s=>s.stage==='BUBBLE152PT'&&s.line[0]==='R2-F-F-F-F-F-F'));
  const counts=lesson.sections.find(s=>s.comparison?.unit==='組').comparison.rows;
  for(const [i,bb] of r.entries()){
    const call=bb.actions.findIndex(a=>a.code==='C');
    const count=k=>3*bb.hands['A'+k+'s'].freq[call]+9*bb.hands['A'+k+'o'].freq[call];
    const ahead=[...'KQJT'].reduce((s,v)=>s+count(v),0);
    const all=classes.reduce((n,h)=>n+available('A9o',h)*bb.hands[h].freq[call],0);
    if(i!==1)assert.equal(Math.round(1000*ahead/all),i===0?71:61);
    if(i===1)assert.equal(bb.hands.AKo.freq.at(-1),1);
    assert.ok(Math.abs(counts[0][1][i]-ahead)<.001);
    assert.ok(Math.abs(counts[1][1][i]-ahead+count('T'))<.001);
  }
  const all=ranges.find(g=>g.length===6);
  assert.deepEqual(all.map(s=>s.depth),[20,25,30,35,40,50]);
  assert.ok(all.every(s=>s.actor==='UTG'&&s.stage==='BUBBLE152PT'));
});

test('深度專題的唯一賽程比較連結，保留開場的決策人、碼量和手牌',()=>{
  for(const {lesson:l} of articleById.values()){
    if(!l.guide||!l.nodeIds?.[0]?.startsWith('ic-'))continue;
    const {html,md}=guide(l.id);
    const links=Array.from(html.matchAll(/href="\/study\/(approach\/[^"]+)"/g),m=>m[1]);
    assert.equal(links.length,1,l.id);
    const state=approachState(links[0].split('/'));
    assert.equal(state?.current.id,l.nodeIds[0]);
    assert.equal(state.hand,l.focus);
    assert.equal(state.ref,'chip');
    assert.ok(md.includes('/study/'+links[0]+'.md)'));
    assert.ok(!html.includes('data-support="approach"'));
  }
});

test('ICM 開池比較把每個位置和自己的 Chip EV 相減，標示正負並保留原始頻率',()=>{
  const {html,md}=guide('icm-20-open-by-seat');
  const table=html.split('<figure class="lesson-comparison">')[1].split('</figure>')[0];
  // UTG 17.19% → 18.97%, BTN 41.47% → 37.55%. Round the difference last.
  assert.ok(table.includes('data-change="up"')&&table.includes('data-change="down"'));
  for(const [value,change] of [['19%','+1.8%'],['37.5%','−3.9%']]){
    assert.ok(table.includes(value+'<small')&&table.includes('>'+change+'</small>'),change);
    assert.ok(md.includes(value+'（'+change+'）'),change);
  }
  const rebuild=guide('icm-cutoff-rebuild');
  for(const part of rebuild.html.split('<figure class="lesson-comparison">').slice(1)){
    const figure=part.split('</figure>')[0];
    if(figure.includes(' 組</td>'))assert.equal(figure.includes('data-change='),false);
  }
});

test('20bb BTN 面對 BB 加到 6bb 和全下，採用同一批實際開到 2bb 的牌',()=>{
  const {lesson,ranges}=guide('icm-button-threebet-20');
  const after=price=>ranges.find(g=>g.length===2&&g.every(n=>n.line[0]==='F-F-F-F-F-R2-F-R'+price));
  const small=after(6),jam=after(20);
  for(const [i,n] of small.entries()){
    assert.equal(n.stage,i?'BUBBLE152PT':'PCT25');
    assert.equal(n.actor,'BTN');
    assert.equal(n.parent,jam[i].parent);
    assert.deepEqual(n.mass,jam[i].mass);
    assert.ok(n.hands.AJo.reach>0);
    assert.equal(n.hands['22'],undefined);
    assert.equal(n.hands.A5s.freq[2]>.99,true);
    assert.equal(jam[i].hands.A5s.freq[1],0);
  }
  assert.deepEqual(small.map(n=>Math.round(Object.values(n.hands).reduce((s,h)=>s+h.reach,0))),[485,447]);
  const held=['QQ','JJ','AJs','AJo'];
  assert.ok(held.every(h=>small[0].hands[h].freq[2]===1));
  const calls=held.map(h=>small[1].hands[h]).reduce((s,h)=>s+h.reach*h.freq[1],0);
  assert.equal(+calls.toFixed(2),16.86);
  assert.ok(small[1].hands.AJo.reach<3&&small[1].hands.AJo.freq[1]>.99);
  const rows=lesson.sections.find(s=>s.comparison?.rows.some(r=>r[0]==='QQ')).comparison.rows;
  assert.deepEqual(rows.find(r=>r[0]==='QQ')[1],[1,.0001]);
  assert.deepEqual(rows.find(r=>r[0]==='AJo')[1],small.map(n=>n.hands.AJo.freq[2]));
});

test('中位比較固定 2bb，不能把 50bb 的 CO 混進來或把 35bb 的 BB 換成其他碼量',()=>{
  const {ranges,lesson}=guide('icm-mid-depth');
  const seats=ranges.find(g=>g.length===4&&g.every(n=>n.depth===50));
  assert.deepEqual(seats.map(n=>n.actor),['UTG','UTG+1','LJ','HJ']);
  assert.ok(seats.every(n=>n.stage==='BUBBLE152PT'&&n.actions[1].code==='R2'));
  const c=lesson.sections.map(s=>s.comparison).find(f=>f?.rows.some(([h])=>h==='87s')&&f.columns[1]==='UTG');
  const uses=h=>c.rows.find(r=>r[0]===h)[1];
  assert.equal(uses('98s')[1],0);
  assert.deepEqual(uses('98s'),[0,0,.9978,1]);
  assert.deepEqual(uses('87s'),[0,0,.0001,.7948]);
  assert.ok(ranges.some(g=>g.length>=2&&g.every(n=>n.depth===35&&n.actor==='BB'&&n.line[0]==='F-F-F-R2-F-F-F')));
});

test('50bb BTN 多開、BB 少棄和少 3bet 可以同時成立。先固定 2.1bb 再分別看 SB、BB',()=>{
  const {ranges,lesson}=guide('icm-late-depth');
  const pair=(seat,line)=>['BUBBLE180PT','BUBBLE152PT'].map(stage=>{
    const node=ranges.flat().find(n=>n.stage===stage&&n.actor===seat&&n.depth===50&&n.line[0]===line);
    assert.ok(node,seat+' '+stage);
    return node;
  });
  const p='F-F-F-F-F';
  const [button,late]=pair('BTN',p);
  assert.equal(button.hands.K5o.freq[1],0);
  assert.equal(late.hands.K5o.freq[1],1);
  assert.equal(late.hands.K4o.freq[1],0);
  pair('SB',p+'-R2.1');
  const [bb,now]=pair('BB',p+'-R2.1-F');
  assert.equal(now.actions[2].code,'R12.5');
  assert.ok(now.actions[0].freq<bb.actions[0].freq&&now.actions[2].freq<bb.actions[2].freq);
  assert.ok(now.hands.K5o.freq[2]>.89&&bb.hands.K5o.freq[2]<.05);
  assert.ok(now.hands.K5s.freq[1]>.999);
  assert.ok(Math.abs(now.hands.K5o.ev[2]-now.hands.K5o.ev[1])<.0001);
  const c=lesson.sections.map(s=>s.comparison).find(t=>t?.columns.includes('BB 平跟'));
  assert.ok(c?.rows.some(row=>row[1].includes(now.actions[1].freq)));
  pair('BTN',p+'-R2.1-F-R12.5');
});

test('50bb AKo 的例外需在同一位置核對兩個階段，不能把另外一家的回應嫁接過來',()=>{
  const {ranges}=guide('icm-big-blind-ace-king');
  const used=new Set(ranges.flat());
  for(const table of ['ic-12219','ic-11883']){
    for(const opener of ['UTG','UTG+1','LJ','HJ']){
      const id=table+'-'+opener+'-BB-R2';
      const bb=nodes[id];
      assert.ok(used.has(bb));
      assert.ok(used.has(nodes[id+'-R12']));
      if(bb.actions.at(-1).freq>=.001)assert.ok(used.has(nodes[id+'-R50']));
    }
  }
  const line=['UTG+1','LJ','HJ'].map(s=>nodes['ic-11883-'+s+'-BB-R2'].hands.AKo);
  assert.ok(line[0].freq[1]>.79&&line[1].freq[3]>.92&&line[2].freq[2]>.87);
  assert.ok(Math.abs(line[1].ev[2]-line[1].ev[3])<.001);
});

test('盲戰的 25bb 與 50bb 都從 SB 補盲走到 BB 加到 3bb，再回到仍在範圍的 SB 手牌',()=>{
  const {ranges}=guide('icm-limp-depth');
  const used=new Set(ranges.flat());
  for(const table of [10744,11596,11602,11883]){
    const sb='ic-'+table+'-SB',bb=sb+'-BB-C';
    const back=nodes[bb+'-R3'];
    assert.ok(used.has(nodes[sb])&&used.has(nodes[bb])&&used.has(back));
    assert.equal(back.parent,bb);
    assert.equal(back.actor,'SB');
    assert.equal(back.line[0],'F-F-F-F-F-F-C-R3');
    assert.equal(back.hands['22'].reach>0,true);
    assert.equal(Boolean(back.hands.QQ),table!==11883);
  }
  assert.ok(nodes['ic-11883-SB'].hands['87s'].freq[1]<.004);
  assert.ok(nodes['ic-11596-SB'].hands['87s'].freq[1]>.7);
});

test('20bb BTN 反推後，JJ、TT 進入 BB 跟注範圍的組數取決於前一步加到 6bb 的權重',()=>{
  const {ranges,lesson}=guide('icm-button-threebet-20');
  const calls=ranges.find(g=>g.every(row=>row.actor==='BB'&&row.line[0].endsWith('R2-F-R6-R20')));
  assert.deepEqual(calls.map(c=>c.stage),['PCT25','BUBBLE152PT']);
  const table=lesson.sections.find(s=>s.comparison?.columns[1]==='AA、KK').comparison;
  assert.equal(table.unit,'組');
  assert.deepEqual(table.rows.map(([stage])=>stage),['剩 25%','剩 15.2%']);
  for(const [i,want] of [[0,[12,8.0808,16]],[1,[11.361,.915,9.2728]]]){
    const actual=table.rows[i][1];
    want.forEach((v,j)=>assert.ok(Math.abs(actual[j]-v)<.0001));
    assert.ok(calls[i].hands.Q5o.freq[0]>.99);
    assert.equal(calls[i].hands.JJ.freq[1],1);
  }
  assert.ok(calls[1].hands.JJ.reach<.44);
  assert.ok(nodes['ic-11571-BTN-BB-R2-R6'].hands.QQ.ev[1]>nodes['ic-11571-BTN-BB-R2-R6'].hands.QQ.ev[2]);
});

test('AQo 和 A5s 的 4bet 用 BB 確實先 3bet 的加權範圍，不能把會平跟的 AK 再算一次',()=>{
  const {ranges,lesson}=guide('icm-ace-fourbet');
  const section=lesson.sections.find(s=>s.comparison?.columns.includes('被跟注時'));
  const threat=Object.fromEntries(section.comparison.rows.map(([hero,values])=>[hero,values]));
  const reply=nodes['ic-11571-UTG-BB-R2-R7-R20'];
  assert.deepEqual(Object.entries(reply.hands).filter(([,h])=>h.freq[1]>.001)
    .map(([h])=>h).sort(),['AA','AKo','AKs','KK']);
  for(const [h,want] of [['AQo',[.636,.224]],['A5s',[.63,.28]],['AQs',[.636,.267]]]){
    const [fold,eq]=threat[h];
    assert.ok(Math.abs(fold-want[0])<.001);
    assert.ok(Math.abs(eq-want[1])<.001);
  }
  const stages=ranges.flat();
  for(const [t,d] of [[9634,20],[11571,20],[11596,25]]){
    for(const p of d===25?['UTG','CO','BTN']:['UTG','CO']){
      const r=d===25?8:t===11571&&p==='UTG'?7:6;
      const id='ic-'+t+'-'+p+'-BB-R2-R'+r;
      for(const key of [id,id+'-R'+d])assert.ok(nodes[key]&&stages.includes(nodes[key]),key);
    }
  }
  assert.equal(nodes['ic-11571-UTG-BB-R2-R7'].hands.AQs.freq[1],1);
});

test('20bb 跟注比較使用包含六家棄牌的 equity，平分不算出局。CO 與 BTN 不能共用 BB 的全下範圍',()=>{
  const {lesson,ranges}=guide('icm-twenty-call-equity');
  const shown=new Set(ranges.flat());
  for(const id of [9634,11571])for(const seat of ['CO','BTN']){
    for(const suffix of ['','-BB-R2','-BB-R2-R20']){
      const n=nodes['ic-'+id+'-'+seat+suffix];
      assert.ok(n&&shown.has(n),seat+suffix);
      if(suffix.endsWith('R20')){
        assert.equal(n.actor,seat);
        assert.equal(n.hands.AJo.freq[1],id===9634?1:seat==='CO'?0:.9749);
      }
    }
  }
  const data=column=>lesson.sections.find(s=>s.comparison?.columns.includes(column)).comparison.rows;
  const flop=Object.fromEntries(data('計入棄牌').map(([h,row])=>[h,row]));
  const result=Object.fromEntries(data('平分').map(([h,row])=>[h,row]));
  assert.ok(flop['77'][0]>.60&&flop['77'].at(-1)<.575);
  assert.ok(flop.AJo[0]<.57&&flop.AJo.at(-1)>.581);
  for(const h of ['77','AJo','88']){
    const [win,tie,lost]=result[h];
    assert.ok(Math.abs(win+tie+lost-1)<1e-6);
    assert.ok(Math.abs(win+tie/2-flop[h].at(-1))<1e-6);
  }
  assert.ok(result.AJo[0]<result['77'][0]&&result.AJo[2]<result['77'][2]);
  assert.ok(result.AJo[1]>.03&&result['77'][1]<.006);
  const chances=data('前 150 名');
  assert.deepEqual(chances.map(r=>Math.round(r[1].at(-1)*10000)),[9998,10000,9999,0]);
});

test('50bb BB 推 AKo，LJ 的 28 組跟注在扣掉一張 A 和一張 K 後剩 15 組',()=>{
  const {lesson}=guide('icm-big-blind-ace-king');
  const c=lesson.sections.find(s=>s.comparison?.unit==='組').comparison;
  assert.deepEqual(c.rows.find(([h])=>h==='AKo')[1],[3,3,9]);
  assert.deepEqual(c.rows.find(([h])=>h==='QQ')[1],[6,6,16]);
  const hands=nodes['ic-11883-LJ-BB-R2-R50'].hands;
  const calls=Object.entries(hands).filter(([,x])=>x.freq[1]>0);
  assert.deepEqual(calls.map(([h])=>h).sort(),['AA','AKo','AKs','KK']);
  assert.equal(calls.reduce((n,[h,x])=>n+x.freq[1]*available('AKo',h),0),15);
});

test('同剩 152 人，BTN 由 35bb 至 50bb 改變的是 74s，T4s 在三桌都接近每次開池',()=>{
  const {lesson}=guide('icm-late-depth');
  const end=lesson.sections.find(s=>s.range?.ids?.length===3&&s.range.ids.every(id=>nodes[id].actor==='BTN'));
  const rows=new Map(end.comparison.rows.map(([h,v])=>[h,v]));
  assert.equal(end.range.hand,'74s');
  assert.deepEqual(end.range.ids.map(id=>nodes[id].depth),[35,40,50]);
  assert.ok(rows.get('T4s').every(v=>v>.998));
  assert.deepEqual(rows.get('74s').map(v=>Math.round(v*100)),[24,94,100]);
});

test('50bb 的 A4o 在 BB 5bet 前後，分別由誰決定？兩個開池位置與兩個日期不得混用',()=>{
  const {ranges}=guide('icm-bb-fivebet');
  const shown=new Set(ranges.flat());
  for(const t of [11883,12219])for(const seat of ['CO','BTN']){
    const first='ic-'+t+'-'+seat+'-BB-R2p1';
    const price=first+'-R12p5';
    const path=price+'-R25';
    for(const key of [first,price,path,price+'-R50',path+'-R50']){
      assert.ok(nodes[key]&&shown.has(nodes[key]),key);
    }
    assert.equal(nodes[path].actor,'BB');
    assert.equal(nodes[path+'-R50'].actor,seat);
    assert.equal(nodes[path+'-R50'].parent,path);
    if(t===12219){
      assert.ok(shown.has(nodes[path+'-R49p9']));
      assert.deepEqual(nodes[path+'-R49p9'].actions.map(a=>a.code),['F','C','R50']);
    }else{
      const hand=nodes[path].hands.A4o;
      assert.ok(hand.reach>2);
      assert.ok(seat==='CO'?hand.freq.at(-1)<.07:hand.freq.at(-1)>.95);
      assert.ok(nodes[path].hands['76s'].reach<.35);
    }
  }
});

test('補盲反加後的防守範圍，從 BB 先前加到 3bb 的組合開始',()=>{
  const {ranges}=guide('icm-limp-depth'),seen=new Set(ranges.flat());
  for(const [t,p]of [[10744,'6'],[11596,'7p5'],[11602,'12'],[11883,'12']]){
    const sb='ic-'+t+'-SB-BB-C-R3',bb=sb+'-R'+p;
    assert.ok(nodes[bb]&&seen.has(nodes[bb]),bb);
    assert.equal(nodes[bb].parent,sb);
    if(t===11596||t===11883){
      const jam='-R'+nodes[bb].depth;
      assert.ok(seen.has(nodes[sb+jam]));
      assert.ok(seen.has(nodes[bb+jam]));
      assert.equal(nodes[bb+jam].actor,'SB');
    }
  }
  assert.ok(seen.has(nodes['ic-11883-SB-BB-C-R3-R12-R24']));
  const p='ic-11596-SB-BB-C-R3-R';
  assert.deepEqual(nodes[p+'7p5'].hands.AJo.freq,[0,.9998,.0002]);
  assert.equal(nodes[p+'25'].hands.AJo.freq[0],1);
});

test('UTG 對 BB 打光的風險溢價沿用各深度的實際對稱桌，只比同一個千人賽階段',()=>{
  const {lesson}=guide('icm-utg-depth');
  const risk=lesson.sections.map(s=>s.comparison).find(c=>c?.label.includes('風險溢價'));
  assert.deepEqual(risk?.columns,['碼量','25%','18%','16%','15.2%']);
  assert.deepEqual(risk.rows.map(([d])=>d),['20bb','25bb','30bb','35bb','40bb','50bb']);
  for(const [d,values] of risk.rows){
    const records=[250,180,160,152].map(remaining=>[...icm,...pressure].find(t=>
      t.field===1000&&t.remaining===remaining&&t.stacks.length===8&&t.stacks.every(bb=>bb===parseInt(d))));
    assert.deepEqual(values,records.map(t=>t.rp[7]),d);
    assert.ok(values.every(rp=>rp>0&&Number.isFinite(rp)));
    for(const [i,t] of records.entries())assert.ok(Math.abs(t.bf[7]/(1+t.bf[7])-.5-values[i])<.00001);
  }
});
