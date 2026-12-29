import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {versus,percent} from './study/content/core/defence-ranges.js';
import pressure from './study/icm.json' with {type:'json'};
import {available,classSize} from './study/hand-classes.js';
import {lessons} from './study/course/icm/index.js';

const lesson=id=>lessons.find(l=>l.id===id);
const at=(l,...keys)=>l.sections.find(s=>keys.every(k=>s.range?.ids.includes(k)));
const value=(id,h,code,field='freq')=>{
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  assert.ok(i>=0,id+' '+code);
  return n.hands[h][field][i];
};

test('BB 15bb 的 AA 能向兩種牌拿價值，UTG+1 跟 5bb 和跟 15bb 的牌不同',()=>{
  const l=lesson('bubble-utg-small');
  const blind='t9572-BB-UTG+1',chip='s17636-BB-UTG+1';
  const small='fu-9572-UTG+1-BB-R5',jam='fu-9572-UTG+1-BB-R15';
  const section=at(l,small,jam);
  assert.ok(section?.comparison);
  assert.equal(section.range.hand,'JTs');
  assert.equal(nodes[small].parent,blind);
  assert.equal(nodes[jam].parent,blind);
  assert.ok(l.nodeIds.includes(chip));
  assert.equal(section.comparison.unit,'組');
  const row=name=>section.comparison.rows.find(([h])=>h===name)[1];
  for(const h of ['JTs','QTs','A5s','77']){
    // BB 已拿走兩張 A。A5s 還剩兩組，其餘三手不受影響。
    const mass=h==='A5s'?2:h==='77'?6:4;
    const response=[value(small,h,'C'),value(small,h,'R15'),value(jam,h,'C')];
    response.forEach((p,i)=>assert.ok(Math.abs(p*mass-row(h)[i])<1e-12,h));
  }
  assert.deepEqual(row('A5s'),[0,2,0]);
  assert.equal(+(row('JTs')[0]+row('QTs')[0]).toFixed(2),7.97);
  assert.deepEqual(row('77').map(v=>+v.toFixed(4)),[5.9976,.0024,6]);
  const ev=code=>value(blind,'AA',code,'ev');
  assert.equal(+(ev('R5')-ev('R15')).toFixed(3),.154);
  assert.equal(+(ev('R5')-ev('C')).toFixed(3),.001);
  const bb=nodes[chip];
  assert.ok(bb.actions.find(a=>a.code==='R5').freq<.001);
  const weight=Object.entries(bb.hands).reduce((sum,[h,d])=>sum+d.reach*value(chip,h,'R5'),0);
  assert.equal(+(600*value(chip,'AA','R5')/weight).toFixed(1),36.9);
  assert.equal(+(100*value(chip,'AA','R5')).toFixed(1),6.7);
});

test('LJ 4bet 到 14bb，SB 先加到 7bb 和再加到 28bb 是兩個決策',()=>{
  const l=lesson('bubble-seven-kings');
  const seven='od-11617-LJ-SB';
  const small='pair-fu-11617-LJ-back-SB-R14',shove='pair-fu-11617-LJ-back-SB-R28';
  assert.ok([seven,small,shove].every(id=>l.nodeIds.includes(id)));
  const s=at(l,small,'pair-fu-11617-HJ-back-SB-R16');
  const table=Object.fromEntries(s.comparison.rows);
  for(const h of ['A2s','A2o','K2s','JJ']){
    assert.deepEqual(table[h],[value(seven,h,'R7'),value(small,h,'R28'),value(shove,h,'C')]);
  }
  assert.deepEqual(table.A2s,[.9999,1,0]);
  assert.deepEqual(table.A2o,[.998,0,0]);
  assert.deepEqual(table.K2s,[.9993,0,0]);
  assert.deepEqual(table.JJ,[1,1,1]);
  const response='pair-pair-fu-11617-LJ-back-SB-R14-LJ-R28';
  assert.deepEqual(['A2s','A2o'].map(h=>percent(versus(response,h,'C').eq)),[19.12,14.27]);
  assert.equal(+versus(small,'AA','R28').weight.toFixed(1),33.7);
  assert.equal(+versus(shove,'AA','C').weight.toFixed(1),27.1);
});

test('SB 拿 KK，LJ 先加到 14bb 和最後跟到 28bb 的 AA 比例不能混用',()=>{
  const l=lesson('bubble-seven-kings');
  const end='pair-pair-fu-11617-LJ-back-SB-R14-LJ-R28';
  const section=l.sections.find(s=>s.comparison?.unit==='組'&&s.comparison.rows.some(([h])=>h==='AKs'));
  assert.ok(section&&l.nodeIds.includes(end));
  const counts=Object.fromEntries(section.comparison.rows);
  assert.equal(nodes[end].actor,'LJ');
  // Two kings leave two suited AK combinations and do not remove AA or AQo.
  assert.equal(+counts.AKs[1].toFixed(4),nodes[end].hands.AKs.reach/2);
  assert.deepEqual(counts.AA,[0,5.403]);
  assert.deepEqual(counts.AQo,[3.7452,0]);
  const paid=counts.AA[1]+counts.AKs[1]+counts.AJs[1];
  assert.equal(Math.round(100*counts.AA[1]/paid),79);
  const call=versus(end,'KK','C'),fold=versus(end,'KK','F');
  assert.equal(Math.round(100*counts.AA[1]/(call.weight+fold.weight)),46);
  assert.equal(Math.round(100*fold.weight/(call.weight+fold.weight)),41);
  assert.equal(Math.round(100*call.eq),28);
  const sb=nodes[end].parent;
  assert.equal(+(value(sb,'KK','R28','ev')-value(sb,'KK','C','ev')).toFixed(3),.163);
});

test('25bb BB 選 8bb，BTN 平跟、再推和直接跟注全下各算一次',()=>{
  const l=lesson('icm-bb-vs-button-depth');
  const base='ic-11596-BTN-BB-R2',three=base+'-R8',jam=base+'-R25';
  const s=at(l,three,jam);
  assert.ok(s&&l.nodeIds.includes(three+'-R25'));
  const counts=Object.fromEntries(s.comparison.rows);
  for(const [h,count] of [['AJo',12],['KQo',6],['JJ',6],['99',6]]){
    [value(three,h,'C'),value(three,h,'R25'),value(jam,h,'C')].forEach((freq,i)=>{
      assert.ok(Math.abs(freq*count-counts[h][i])<1e-12,h);
    });
  }
  assert.equal(+(counts.AJo[0]+counts.KQo[0]).toFixed(1),16.2);
  assert.equal(value(three+'-R25','QQ','C'),1);
  assert.equal(value(three+'-R25','A2o','C'),0);
  assert.equal(percent(versus(three,'QQ','C').eq),71.36);
  assert.equal(percent(versus(three,'QQ','R25').eq),66.04);
  assert.equal(+(value(base,'QQ','R8','ev')-value(base,'QQ','R25','ev')).toFixed(3),.006);
});

test('SB limp 的 AA 遇到 BB 3bb，較弱的 Kx 能跟到 9bb，AK 兩個尺寸都打光',()=>{
  const l=lesson('core-bubble-traps');
  const nine='bi15-C-R3-R9',jam='bi15-C-R3-R30';
  const s=at(l,nine,jam);
  assert.ok(s?.comparison);
  const rows=Object.fromEntries(s.comparison.rows);
  // 拿 AA 不會減少 KQ、KJ 或 KT，會讓 AKo 從 12 組變 6 組。
  const kx=['KQo','KQs','KJs','KTs'];
  assert.equal(+kx.reduce((a,h)=>a+rows[h][0],0).toFixed(1),17.3);
  assert.ok(kx.every(h=>rows[h][2]===0));
  assert.deepEqual(rows.AKo,[0,6,6]);
  assert.equal(+(value('bi15-C-R3','AA','R9','ev')-value('bi15-C-R3','AA','R30','ev')).toFixed(2),.37);
  assert.equal(+(value('bi15-C-R3','QQ','C','ev')-value('bi15-C-R3','QQ','R9','ev')).toFixed(3),.002);
});

test('CO 16bb 跟 SB 14bb 的全下與主動再加到 14bb，A5o 和 87s 的用途不同',()=>{
  const l=lesson('bubble-resteal-kqs');
  const small='br-ai20-CO-R2-F-R4.5-F',jam='br-ai20-CO-R2-F-R14-F';
  const s=at(l,small,jam);
  assert.ok(s?.comparison&&l.nodeIds.includes(small+'-R14'));
  const rows=Object.fromEntries(s.comparison.rows);
  assert.deepEqual(rows.AKo,[0,6,6]);
  assert.equal(+(rows.A5o[1]+rows['87s'][1]).toFixed(1),15.2);
  assert.equal(rows.A5o[2]+rows['87s'][2],0);
  assert.equal(value(small+'-R14','KK','C'),1);
  assert.equal(value(small+'-R14','A5o','C'),0);
  assert.equal(+(value(nodes[small].parent,'KK','R4.5','ev')-value(nodes[small].parent,'KK','R14','ev')).toFixed(3),.129);
});

test('SB 10bb 直接推給 UTG+1，先分開 BB 還在和 BB 棄牌後兩位對手的範圍',()=>{
  const l=lesson('approach-lojack-small');
  const bb='fu-11601-UTG+1-BB',utg='fu-11601-UTG+1-back';
  assert.ok(at(l,bb)&&at(l,utg));
  assert.equal(nodes[utg].parent,bb);
  assert.equal(nodes[bb].parent,'od-11601-UTG+1-SB');
  assert.equal(value(bb,'ATo','F'),1);
  assert.deepEqual(['55','KQo','ATo'].map(h=>value(utg,h,'C')),[1,1,1]);
  assert.equal(value(utg,'A9o','C'),0);
  assert.equal(+(value(nodes[bb].parent,'AA','R4','ev')-value(nodes[bb].parent,'AA','R10','ev')).toFixed(3),.020);
});

test('10bb 小盲的 AA 選 4bb 或全下，固定 BB 棄牌後再比較 UTG+1 的跟注成本',()=>{
  const l=lesson('approach-lojack-small');
  const small='iv-11601-UTG+1-SB-R4',jam='fu-11601-UTG+1-BB';
  const s=at(l,small+'-F','fu-11601-UTG+1-back');
  assert.ok(s);
  const sb=nodes[jam].parent;
  assert.equal(value(sb,'AA','R4'),.9999);
  assert.equal(value(sb,'AA','R10'),0);
  assert.equal(value(sb,'KK','R4'),0);
  assert.equal(value(sb,'KK','R10'),1);
  assert.equal(+(value(sb,'KK','R10','ev')-value(sb,'KK','R4','ev')).toFixed(5),.05265);
  const rich=versus('fu-11601-UTG+1-back','KK','C');
  assert.deepEqual(['55','KQo','ATo'].map(h=>rich.kept.find(x=>x.name===h).w),[6,6,12]);
  assert.equal(percent(rich.eq),73.68);
  for(const [bb,reply,need,final] of [[small,small+'-F',2,10],[jam,'fu-11601-UTG+1-back',8,22]]){
    const n=nodes[reply];
    assert.equal(n.actor,'UTG+1');
    assert.equal(n.parent,bb);
    assert.equal(nodes[bb].actor,'BB');
    assert.equal(nodes[bb].parent,'od-11601-UTG+1-SB');
    assert.ok(n.line[0].endsWith('-F'));
    assert.equal(n.pot+need,final);
    assert.equal(n.depth,50);
    assert.equal(n.actions.some(a=>a.code.startsWith('R')),need===2);
  }
});

test('同一位 UTG+1 的 KQo 面對 4bb 反而常棄，T9s 和 A2s 卻會再加注',()=>{
  const l=lesson('approach-lojack-small');
  const four='iv-11601-UTG+1-SB-R4-F',ten='fu-11601-UTG+1-back';
  const s=at(l,four,ten);
  assert.equal(s?.range.hand,'KQo');
  const cells=Object.fromEntries(s.comparison.rows.map(([name,nums])=>[name,nums]));
  for(const h of ['KQo','A2s','T9s']){
    const raw=nodes[four].hands[h].freq;
    const n=raw.reduce((u,v)=>u+v,0);
    assert.deepEqual(cells[h],[raw[1]/n,raw[2]/n,value(ten,h,'C')]);
  }
  // The source rounds the three actions separately to a total of 1.0001.
  assert.deepEqual(nodes[four].hands.KQo.freq,[.6063,.1092,.2846]);
  assert.equal(percent(1-cells.KQo[0]-cells.KQo[1]),60.62);
  assert.equal(value(four,'A2s','R10'),1);
  assert.equal(value(ten,'A2s','C'),0);
  const bb='iv-11601-UTG+1-SB-R4';
  assert.deepEqual([bb,'fu-11601-UTG+1-BB'].map(k=>value(k,'TT','R15')),[0,1]);
  const sb=nodes[bb].parent;
  assert.deepEqual(['A2s','KQo'].map(h=>versus(sb,h,'R4').kept.find(a=>a.name==='AA').w).map(Math.round),[3,6]);
  assert.deepEqual(['R4','R10'].map(code=>percent(versus(sb,'KQo',code).eq)),[28.94,39.22]);
});

test('SB 還有 6bb，A9s 要先分清楚是開池者再加注，還是 BB 冷推',()=>{
  const l=lesson('approach-lojack-small');
  const first='iv-11601-UTG+1-SB-R4';
  const ids=['-F-R10','-R15-F','-R15-C'].map(s=>first+s);
  const s=at(l,...ids);
  assert.equal(s?.range.hand,'A9s');
  assert.deepEqual(ids.map(k=>value(k,'A9s','C')),[1,0,0]);
  assert.deepEqual(ids.map(k=>value(k,'AA','C')),[1,1,1]);
  assert.deepEqual(ids.map(k=>value(k,'A9o','C')),[0,0,0]);
  assert.deepEqual(['A9s','A9o'].map(h=>percent(versus(first+'-F',h,'R10').eq)),[46.6,43.55]);
  assert.deepEqual(ids.map(k=>nodes[k].depth),[10,10,10]);
  assert.deepEqual(ids.map(k=>nodes[k].pot),[16,22,35]);
  const over=[first+'-R15','iv-11601-UTG+1-SB-R10-R15'];
  for(const id of over)assert.ok(l.nodeIds.includes(id));
  assert.deepEqual(over.map(k=>nodes[k].actor),['UTG+1','UTG+1']);
  assert.deepEqual(over.map(k=>value(k,'ATo','C')),[0,0]);
  for(const hand of ['A9o','A9s']){
    const eq=versus(first+'-F',hand,'R10').eq;
    assert.ok(s.paragraphs.join(' ').includes((eq*100).toFixed(1)+'%'),hand);
  }
});

test('BTN 的 88 在剩 180 人能向 BB 的 66、77 拿價值，14.9bb 仍有再加注的可能',()=>{
  const l=lesson('approach-short-btn');
  const close='br-t9524-BTN-R14.9-F',jam='t9524-BB-BTN-jam';
  assert.ok(at(l,close,jam,'t11588-BB-BTN-jam','t11601-BB-BTN-jam'));
  assert.equal(value(close,'66','C'),.3904);
  assert.equal(value(close,'66','R15'),.4467);
  assert.equal(value(jam,'66','C'),.8132);
  assert.equal(value('response-9524-tenth','88','C'),1);
  assert.equal(value(jam,'77','C'),1);
  assert.ok(['66','77'].every(h=>['t11588','t11601'].every(t=>value(t+'-BB-BTN-jam',h,'C')===0)));
});

test('SB 拿 ATo，CO 與 BTN 遇到 5bb 和 7bb 後還有多少弱 Ax？',()=>{
  const l=lesson('third-cover-ace-ten');
  const co='cold-11617-CO-back',btn='cold-11617-BTN-back';
  assert.ok(at(l,co,btn));
  const sum=(id,code)=>Object.entries(nodes[id].hands).filter(([h])=>/^A[2-9]/.test(h))
    .reduce((total,[h,d])=>total+d.reach*available('ATo',h)/classSize(h)*(code?value(id,h,code):1),0);
  assert.deepEqual([co,btn].map(id=>[null,'F','C'].map(code=>Math.round(sum(id,code)))),[[30,22,4],[84,66,10]]);
  assert.equal(value(co,'KJo','F'),1);
  assert.equal(value('cold-11617-CO-catch','ATo','F'),1);
});

test('剩 152 人，SB 加到 6bb 能向 BTN 拿價值，跟注 30bb 則須分開評估',()=>{
  const l=lesson('return-even-fives');
  const btn='cold-11564-BTN-back',utg='cold-11564-UTG-back';
  assert.ok(at(l,btn,utg));
  assert.equal(nodes[btn].line[0],'F-F-F-F-F-R2-R6-F');
  const paid=versus(btn,'AJo','C');
  const count=h=>paid.kept.find(r=>r.name===h).w;
  assert.deepEqual(['ATo','KJo','QJo'].map(h=>+count(h).toFixed(1)),[9,5.2,6.1]);
  assert.ok(['ATo','KJo','QJo'].every(h=>value(utg,h,'F')===1));
  assert.equal(percent(paid.eq),55.96);
  assert.equal(percent(versus(btn,'AJo','R30').eq),52.63);
  const row=pressure.find(r=>r.id==='t11564');
  assert.equal(percent(row.rp[6*8+5]),13.91);
  assert.equal(value('cold-11564-BTN-catch','AJo','C'),.1922);
});

test('UTG 50bb 拿 AA，讓 HJ 24bb 有機會加注的價值要分成兩個尺寸',()=>{
  const l=lesson('bubble-early-aces'),open='br-ai20-UTG-R2-F-F',large='br-ai20-UTG-R24-F-F';
  const s=at(l,open,large);
  assert.equal(s?.comparison?.unit,'組');
  const rows=Object.fromEntries(s.comparison.rows);
  assert.deepEqual(rows.KQo.map(x=>+x.toFixed(1)),[3.8,8.2,0,0]);
  assert.equal(+(rows.KJs[2]+rows.QJs[2]).toFixed(1),5.3);
  assert.equal(rows.KJs[3]+rows.QJs[3],0);
  assert.deepEqual(['C','R5','R24'].map(c=>percent(versus(open,'AA',c).share)),[3.36,5.23,1.53]);
});

test('SB 的 4.5bb 少開約八組 TT 和 JJ，AA 加 KK 的組數卻幾乎相同',()=>{
  const l=lesson('approach-blind-queens');
  const s=l.sections.find(s=>s.comparison?.unit==='組'&&s.comparison.rows.some(([h])=>h==='TT'));
  assert.ok(s);
  const counts=Object.fromEntries(s.comparison.rows);
  const add=(p,q)=>counts[p].map((v,i)=>+(v+counts[q][i]).toFixed(3));
  assert.deepEqual(add('TT','JJ'),[7.93,.002]);
  assert.deepEqual(add('AA','KK'),[5.985,5.938]);
  const early='fu-10237-SB-R4.5-R9',late='fu-11594-SB-R4.5-R9';
  assert.deepEqual(['TT','JJ'].map(h=>value(early,h,'R30')),[1,1]);
  assert.equal(nodes[late].hands.JJ,undefined);
  assert.equal(value('t11594-SB','JJ','R4.5'),.0004);
  assert.deepEqual([early,late].map(id=>Math.round(100*versus(id,'QQ','R30').eq)),[68,61]);
});

test('BTN 拿 KK，面對 BB 的 3bet 和 CO 的 4bet，都是推 30bb 卻不靠同一批牌拿價值',()=>{
  const l=lesson('bubble-cold-fives');
  const blind='ap-11564-BTN-BB-R2-R10-R30',cutoff='response-11564-cold-jam';
  const s=at(l,blind,cutoff);
  assert.equal(s?.comparison?.unit,'組');
  assert.ok(l.nodeIds.includes('cold-11564-cold-CO'));
  const rows=s.comparison.rows;
  const tags=[blind,cutoff];
  assert.deepEqual(tags.map(id=>percent(versus(id,'KK','C').eq)),[57.28,37.08]);
  assert.deepEqual(tags.map(id=>percent(versus(id,'KK','F').share)),[76.85,59.83]);
  assert.deepEqual(rows.map(([,cells])=>cells.map(x=>+x.toFixed(1))),[[6,8,22.3],[6,2.6,9.8]]);
  assert.equal(value('cold-11564-cold-CO','QQ','R12'),0);
  assert.equal(value('cold-11564-cold-CO','AA','R12'),1);
  assert.equal(value(nodes[cutoff].parent,'KK','R30'),.9766);
  assert.equal(+versus(cutoff,'AA','C').weight.toFixed(1),4.2);
  assert.equal(value(nodes[cutoff].parent,'AA','C'),.8168);
});

test('50bb 拿 K5o，要分清是哪個盲位會用更小踢腳平跟，選擇器以位置和階段短標籤對應',()=>{
  const l=lesson('icm-late-depth');
  const sb='ic-11883-BTN-SB-R2p1',bb='ic-11883-BTN-BB-R2p1';
  assert.ok(at(l,sb,bb));
  for(const h of ['K2o','K3o','K4o']){
    assert.equal(value(sb,h,'F'),1);
    assert.ok(value(bb,h,'C')>.7);
  }
  for(const h of ['KTo','KJo','KQo'])assert.equal(value(bb,h,'C'),1);
  // Keep the highlighted BTN label on one line in the narrow hand detail column.
  for(const suffix of ['', '-BB-R2p1-R12p5']){
    const s=at(l,'ic-11883-BTN'+suffix,'ic-12219-CO'+suffix);
    const r=s.range;
    assert.deepEqual(r.labels,r.ids.map(id=>{
      const n=nodes[id];
      return n.actor+' '+({BUBBLE180PT:'18%',BUBBLE152PT:'15.2%'})[n.stage];
    }));
  }
});

test('HJ 拿 KK 反推 15bb，BB 留給 QQ、AQs 的跟注組數要先扣掉直接推的部分',()=>{
  const l=lesson('bubble-middle-ace');
  const replies=['9572','11601'].map(n=>'fu-'+n+'-HJ-BB-R5-R15');
  const s=at(l,...replies);
  assert.equal(s?.comparison?.unit,'組');
  assert.ok(['t9572-BB-HJ','t11601-BB-HJ'].every(id=>l.nodeIds.includes(id)));
  assert.equal(value('t11601-BB-HJ','QQ','R5'),0);
  assert.equal(value('t11601-BB-HJ','QQ','R15'),1);
  assert.equal(value('t11601-BB-HJ','AA','R5'),1);
  assert.deepEqual(s.comparison.rows.map(([,cells])=>cells.map(v=>+v.toFixed(2))),
    [[6,6.04,18.45],[6,.08,7.20]]);
  assert.deepEqual(replies.map(id=>percent(versus(id,'KK','C').eq)),[53.7,26.29]);
  assert.deepEqual(replies.map(id=>{
    const ev=code=>value(nodes[id].parent,'KK',code,'ev');
    return +(ev('R15')-ev('C')).toFixed(3);
  }),[.021,-.026]);
  assert.equal(percent(versus(replies[1],'T9s','F').share),53.03);
  assert.equal(value('fu-11601-HJ-BB-R15','T9s','F'),1);
});

test('CO 4bb 全下，BTN 平跟時 BB 有機會再加注，88 和 QQ 會做出完全不同的回應',()=>{
  const l=lesson('bubble-isolation-kqs');
  const btn='br-t11618-CO-R4',flat=btn+'-C-F',shove=btn+'-R12-F';
  const s=at(l,flat,shove);
  assert.equal(s?.range?.hand,'AQo');
  assert.deepEqual(['AQo','KQs','99'].map(h=>[value(flat,h,'R12'),value(shove,h,'F')]),
    [[1,1],[1,1],[1,1]]);
  assert.ok(nodes[flat].actions.find(a=>a.code==='C').freq<.002);
  for(const id of [flat+'-R12',btn+'-C-R14-F']){
    assert.ok(l.nodeIds.includes(id));
    assert.equal(value(id,'88','F'),1);
    assert.equal(value(id,'QQ','C'),1);
  }
  const edge=h=>+(value(btn,h,'C','ev')-value(btn,h,'R12','ev')).toFixed(3);
  assert.deepEqual(['JJ','QQ','AA'].map(edge),[-.046,.006,.112]);
});

test('SB 跟 12bb 或推 14bb，BB 的 AQs 在邊界，AKs 的再加注也要列入繼續',()=>{
  const l=lesson('bubble-button-tens');
  const sb='br-t11618-BTN-R12',s=at(l,sb+'-C',sb+'-R14');
  assert.ok(s?.comparison);
  const rows=Object.fromEntries(s.comparison.rows);
  // This short-stack node stores action mass. AQs reaches this decision with 3.9996 of its four combos.
  assert.equal(nodes[sb+'-C'].hands.AQs.reach,3.9996);
  assert.deepEqual(rows.AQs,[.5935/.9999,.0001]);
  assert.deepEqual(rows.AKo,[1,1]);
  assert.deepEqual(rows.AKs,[1,1]);
  assert.deepEqual(rows.AQo,[0,0]);
  assert.deepEqual(rows.AJs,[0,0]);
  assert.equal(value(sb+'-C','AKs','R14'),.9401);
  assert.equal(value(sb+'-C-R14','AA','C'),1);
  const edge=h=>+(value(sb,h,'C','ev')-value(sb,h,'R14','ev')).toFixed(5);
  assert.deepEqual(['AA','KK','TT'].map(edge),[.00199,-.00078,-.00176]);
});

test('50bb BTN 拿 AA，加到 25bb 可以讓大盲主動以 A4o 再推，直接全下就沒有這份價值',()=>{
  const l=lesson('icm-bb-fivebet');
  const btn='ic-11883-BTN-BB-R2p1-R12p5',quarter=btn+'-R25',jam=btn+'-R50';
  const s=l.sections.find(s=>s.comparison?.unit==='組'&&s.range?.ids.includes(quarter)&&s.range.ids.includes(jam));
  assert.ok(s);
  const rows=Object.fromEntries(s.comparison.rows);
  assert.deepEqual(rows.AKo,[6,6]);
  assert.deepEqual(rows.KK,[6,6]);
  assert.deepEqual(['A2o','A4o','65s'].map(h=>rows[h].map(v=>+v.toFixed(2))),
    [[2.14,0],[1.4,0],[1.21,0]]);
  assert.equal(value(quarter+'-R50','AA','C'),1);
  const ev=code=>value(btn,'AA',code,'ev');
  assert.equal(+(ev('R25')-ev('R50')).toFixed(3),.348);
  assert.equal(+(ev('R25')-ev('C')).toFixed(3),.105);
});
