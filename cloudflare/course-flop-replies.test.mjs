import {shoveResult,fixedReply} from './study/content/turn/turn-responses.js';
import {showdownRates,madeCategory} from './study/runout.js';
import {jointDeal} from './study/deal-mass.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {casePassage} from './study/course/compile.js';
import {articleById as sourceById,routeByKey} from './study/catalog.js';
import nodes from './study/data.js';
import {rangeData} from './study/course/range-data.js';
import {suitDecision} from './study/suit-decisions.js';
import {lessons} from './study/course/flop/index.js';

const byId=id=>lessons.find(l=>l.id===id);
const figures=id=>byId(id).sections.flatMap(s=>s.range?.ids??[]);

test('the two blind-defence perspectives compare a c-bet with the response on the same flop',()=>{
  const open=figures('core-ip-blinds'),defend=figures('core-blinds-ip');
  const at=ids=>ids.map(id=>nodes[id]);
  const bet=at(open).find(n=>n.board==='7d6c5c'&&n.actor==='BTN'&&n.line[1]==='X');
  assert.ok(bet);
  const reply=at(defend).filter(n=>n.board===bet.board&&n.line[0]===bet.line[0]&&n.actor==='BB'&&n.line[1].startsWith('X-'));
  assert.ok(reply.length>=2,'see the BB facing both sizes after checking');
  for(const n of reply){
    assert.equal(n.depth,bet.depth);
    assert.ok(n.actions.some(a=>a.code.startsWith('R')&&a.freq>0));
    assert.ok(bet.actions.some(a=>a.code===n.line[1].slice(2)&&a.freq>0));
  }
});

test('all-in examples preserve the sign of the call EV when a drawing hand drops out',()=>{
  const records=routeByKey.get('flop').topics.flatMap(t=>t.list);
  for(const [id,pot,price] of [['deep-reply-backdoors',162.5,47.9],['deep-reply-rejam',162,39.6]]){
    const article=records.find(l=>l.id===id);
    const values=article.sections.flatMap(s=>s.paragraphs)
      .map(p=>p.match(/(\d+\.\d+)%[，。]跟注全下比棄牌(少|多)賺?約 (\d+\.\d+)bb/))
      .filter(Boolean);
    assert.equal(values.length,1,id);
    const [,pct,direction,amount]=values[0];
    const reported=(direction==='少'?-1:1)*Number(amount);
    const implied=pot*Number(pct)/100-price;
    // Both the equity percentage and the difference in bb are rounded to two decimals.
    assert.ok(Math.abs(implied-reported)<0.0051+pot*0.00005,id+' '+reported+' vs '+implied);
  }
});

test('the AKT illustration follows the SB after the jam, then conditions on both black nines',()=>{
  const key='f35-sb-bb-AhKdTc-X',hero='9s9c';
  const article=byId('ring-four-backdoor-king');
  const range=article.sections.find(s=>s.range?.allInReply?.parent===key)?.range;
  assert.ok(range,'SB reply, not the preceding BB bet');
  const [spot]=rangeData(range).spots;
  assert.equal(spot.actor,'SB');
  assert.deepEqual(spot.hands['88'],[1,0]);
  assert.ok(Math.abs(spot.actions[1].freq-.34714)<.00001);
  const freq=new Map(range.allInReply.rows.map(([combo,,call])=>[combo,call]));
  const rows=jointDeal(key).find(seat=>seat.pos==='SB').rows.filter(r=>!/[9][sc]/.test(r.combo));
  const equity=showdownRates(nodes[key].board,hero,rows.map(r=>r.combo));
  let reach=0,calls=0,won=0;
  for(const [i,row] of rows.entries()){
    const call=freq.get(row.combo);
    assert.ok(call===0||call===1,row.combo);
    reach+=row.reach;
    calls+=row.reach*call;
    won+=row.reach*call*equity[i];
  }
  assert.ok(Math.abs(calls/reach-.34335)<.00001,'A9o blockers lower the raw SB call rate');
  assert.ok(Math.abs(won/calls-.0344)<.00005,'99 wins far less often against calls than against checks');
  const jam=nodes[key].actions.findIndex(a=>a.code==='RAI');
  const projected=((reach-calls)*31+won*71-calls*20)/reach;
  assert.ok(Math.abs(suitDecision(key,hero).ev[jam]-projected)<.001);
});

test('SB defence of T52 and T82 keeps the same price and distinguishes QJo from Q♠J♦',()=>{
  const article=byId('core-sb-flat-eights');
  const ids=['Th5d2c','Th8d2c'].map(board=>'srp25-co-sb-'+board+'-X-vs-R2p05');
  const range=article.sections.find(s=>ids.every(k=>s.range?.ids.includes(k)))?.range;
  assert.ok(range,'show SB responding to a CO c-bet on both boards');
  const grid=rangeData(range);
  const [dry,wet]=ids.map(id=>grid.spots.find(s=>s.id===id));
  assert.equal(dry.actor,'SB');
  assert.ok(dry.hands.QJo[0]>.40&&dry.hands.QJo[0]<.41);
  assert.ok(wet.hands.QJo[0]<.001);
  assert.ok(dry.combos.find(([hand])=>hand==='QsJd')[2]>49000);
});

test('on QT4 the small bet keeps the BTN pairs that the larger bet folds out',()=>{
  const ids=['R1p4','R3p8'].map(price=>'srp35-lj-btn-QhTd4h-vs-'+price);
  const range=byId('same-board-two-more-queens').sections.find(s=>ids.every(k=>s.range?.ids.includes(k)))?.range;
  assert.ok(range,'both sizes face the same BTN range');
  const {spots}=rangeData(range);
  const [small,large]=ids.map(id=>spots.find(s=>s.id===id).hands);
  for(const h of ['22','33']){
    assert.ok(small[h][1]>.70);
    assert.ok(large[h][0]>.97);
  }
  assert.ok(small.KJo[0]<.001&&large.KJo[0]<.001);
});

test('20bb J97 distinguishes raising more overall from raising all in more frequently',()=>{
  const ids=['R1p8','R3'].map(price=>'c20-BTN-Jh9d7c-X-vs-'+price);
  const range=byId('reply-faces').sections.find(s=>ids.every(k=>s.range?.ids.includes(k)))?.range;
  assert.ok(range,'BB should see both bets before comparing jam frequencies');
  const {spots}=rangeData(range);
  const [small,large]=ids.map(id=>spots.find(s=>s.id===id));
  const raise=s=>1-s.actions[0].freq-s.actions[1].freq;
  assert.ok(raise(small)>raise(large));
  assert.ok(small.hands.J8o.at(-1)===0&&large.hands.J8o.at(-1)>.23);
  assert.equal(large.hands.J9s[1],1);
});

test('973 的三種下注讓 BB 用 55 與 65s 做出相反決定，還能繼續追到開池方的回應',()=>{
  const ids=figures('middle-nines-block'),rows=ids.map(id=>nodes[id]);
  for(const [price,raise] of [['1.95','5.2'],['3.25','7.35'],['4.9','10.1']]){
    const bb=rows.find(n=>n.actor==='BB'&&n.line[1]==='X-R'+price&&n.line[0].includes('R2.2-F-F-F-F-C'));
    assert.ok(bb&&bb.depth===35&&bb.board==='9h7h3d',price);
    assert.ok(rows.some(n=>n.actor==='LJ'&&n.line[0]===bb.line[0]&&n.line[1]==='X-R'+price+'-R'+raise),raise);
    if(price==='4.9'){
      assert.ok(bb.hands['55'].freq[bb.actions.findIndex(a=>a.code==='F')]>.99);
      assert.ok(bb.hands['65s'].freq[bb.actions.findIndex(a=>a.code==='C')]>.99);
    }
  }
  assert.ok(rows.some(n=>n.actor==='HJ'&&n.board==='9h7h3d'&&n.line[1]==='X-R4.9-R10.1'));
});

test('盲戰先分翻前底池、再按下注方回看，同一組牌能看見對手的實際回應',()=>{
  const matching=(guide,board,actor,line)=>figures(guide).map(id=>nodes[id])
    .find(n=>n.board===board&&n.actor===actor&&n.line[1]===line);
  const k=matching('blind-flop-pair','KhKdKc','BB','R1');
  const q=matching('blind-flop-pair','QhQd6h','SB','X-R2');
  const j=matching('blind-flop-pair','Jh8h8d','BB','R2');
  assert.ok(k&&q&&j&&k.pot===4&&q.pot===10&&j.pot===10);
  assert.equal(new Set([k,q,j].map(n=>n.line[0])).size,3);
  const nines=matching('blind-flop-tens','9h7h3d','BB','R6');
  const jacks=matching('blind-flop-tens','Jd5h3h','BB','R6');
  assert.equal(nines.line[0],jacks.line[0]);
  const fold=n=>n.hands['66'].freq[n.actions.findIndex(a=>a.code==='F')];
  assert.ok(fold(nines)>.99&&fold(jacks)<.2);
  for(const side of ['SB','BB']){
    const x=side==='SB'?'X-':'';
    const response=matching('blind-connected-double-high','Jh9d7c',side,x+'R1');
    const initial=matching('blind-connected-double-high','Jh9d7c',side==='BB'?'SB':'BB',x+'R1-R3.5');
    assert.ok(response.pot===4&&initial.pot===7.5);
    const call=response.hands.QTo.freq[response.actions.findIndex(a=>a.code==='C')];
    assert.ok(side==='SB'?call<.5:call>.9);
  }
});

test('同一張 973，分清誰在翻前加注、輪到誰決定是否跟注全下',()=>{
  for(const [guide,id,actor,line,hand] of [
    ['blind-flop-tens','core-board-scattered-nines','SB','','88'],
    ['middle-nines-block','nines-small-last-queen','BB','X-R3.25-R7.35-RAI','Q9o'],
  ]){
    const source=sourceById.get(id).lesson,lesson=byId(guide);
    const section=lesson.sections[casePassage(lesson,source)-1];
    assert.ok(section?.range.ids.some(key=>{
      const n=nodes[key];
      return n.actor===actor&&n.board==='9h7h3d'&&(n.line[1]??'')===line&&n.hands[hand]
        &&source.nodeIds.includes(key);
    }),id);
  }
});

test('4bet 和 3bet 底池被推，核對加注、面對全下、跟完底池及各自能跟的牌',()=>{
  for(const [guide,id,seat,owed,end,combo,delta] of [
    ['ace-branches','f80-co-btn-9h7h3d-X-vs-R22p25','BTN',36.75,162.5,'AsJd',-3.32],
    ['lj-reopened-aces','f80-lj-sb-Ad6s2h-B-vs-R22p8','SB',35.2,162,'AcQc',43.47],
    ['lj-reopened-aces','f80-lj-sb-7d6c5c-B-vs-R22p8','SB',35.2,162,'As5s',13.24],
    ['lj-reopened-aces','hj3-7d6c5c-X-vs-R3p8-vs-R16p3','HJ',7.4,62.5,'AdJc',6.02],
  ]){
    const push=id+'-vs-RAI',ids=figures(guide);
    assert.ok(ids.includes(id)&&ids.includes(push),id);
    const n=nodes[push];
    assert.equal(n.actor,seat);
    assert.ok(Math.abs(n.pot+owed-end)<1e-6);
    const {ev}=suitDecision(push,combo);
    assert.ok(Math.abs(ev[n.actions.findIndex(a=>a.code==='C')]-delta)<.006,combo);
  }
});

test('打約五分之一池，QQ6 的 K9o 和 K72 的頂對加黑桃，分開比較三個深度',()=>{
  for(const [guide,sourceId,board,combo] of [
    ['family-pairHigh','blind-price-king-nine','QhQd6h','Ks9d'],
    ['reply-faces','reply-monotone-kicker','Ks7s2s','Kc9s'],
  ]){
    const guideLesson=byId(guide),source=sourceById.get(sourceId).lesson;
    const section=guideLesson.sections[casePassage(guideLesson,source)-1];
    const calls=[];
    for(const [depth,price] of [[20,'1.1'],[30,'1.15'],[50,'1.2']]){
      const id=section?.range?.ids.find(key=>{
        const n=nodes[key];
        return n.depth===depth&&n.board===board&&n.actor==='BB'&&n.line[1]==='X-R'+price;
      });
      assert.ok(id,guide+' '+depth);
      const n=nodes[id],s=suitDecision(id,combo);
      calls.push(s.freq[n.actions.findIndex(a=>a.code==='C')]);
    }
    assert.ok(calls[0]<.01&&calls[1]>.2&&calls[1]<.8&&calls[2]>.97,combo);
  }
});

test('AA8 盲戰的葫蘆和三條對照，保留 35bb 與 40bb 的實際下注尺寸',()=>{
  const lesson=byId('ring-four-rare-kings'),source=sourceById.get('ring-four-high-boat').lesson;
  const s=lesson.sections[casePassage(lesson,source)-1];
  for(const [depth,small,large] of [[35,'R3.1','R7.75'],[40,'R3.5','R8.75']]){
    const id=s.range?.ids.find(key=>{
      const n=nodes[key];return n.actor==='SB'&&n.depth===depth&&n.board==='AdAc8h'&&!n.line[1];
    });
    assert.ok(id,String(depth));
    const n=nodes[id],a=suitDecision(id,'AsKs'),b=suitDecision(id,'8s8c');
    assert.ok(b.equity<a.equity);
    assert.ok(b.freq[n.actions.findIndex(x=>x.code===small)]>.99);
    assert.equal(n.actions.find(x=>x.code===large).freq>.3,depth===40);
  }
});

test('HJ 對 BTN 的小注和過牌沿著同一條翻前行動比較，包含 BTN 3bet 的對照',()=>{
  for(const [lessonId,caseId,check,price] of [
    ['core-board-diamond-jack','hj-hearts','hj3-Jd5h3h-X','hj3-9h7h3d-X'],
    ['core-board-diamond-jack','hj-kings','hj3-KhKdKc-X','hj3-KhKdKc-X-vs-R3p8'],
    ['core-board-diamond-jack','hj-straight','hj3-Th8d7c-X','hj3-7d6c5c-X'],
    ['core-board-price','hj-priced-black-ace','hj-Ks7d2h-X-vs-R1p35','hj-Ks7s2s-X-vs-R1p35'],
  ]){
    const l=byId(lessonId),s=l.sections[casePassage(l,sourceById.get(caseId).lesson)-1];
    assert.ok(s?.range.ids.includes(check)&&s.range.ids.includes(price),caseId);
    assert.equal(nodes[check].line[0],nodes[price].line[0]);
    assert.equal(nodes[check].actor,lessonId==='core-board-price'?'HJ':'BTN');
  }
});

test('過牌加注後切回 BTN，同一張牌要能直接比對兩種加注尺寸',()=>{
  for(const [guide,board] of [['reply-faces','Ks7s2s'],['family-pairHigh','QhQd6h']]){
    const base='c20-BTN-'+board+'-X-vs-R1p1';
    const lesson=byId(guide),section=lesson.sections.find(s=>s.range?.ids.some(key=>nodes[key].parent===base));
    assert.ok(section,guide);
    for(const size of ['3.65','5.35']){
      const n=section.range.ids.map(key=>nodes[key]).find(n=>n.line[1]==='X-R1.1-R'+size);
      assert.equal(n?.parent,base);
      assert.equal(n.actor,'BTN');
      assert.ok(n.hands[section.range.hand]);
    }
  }
});

for(const [guide,depth,board,actor,bet,choices] of [
    ['ring-four-rare-kings',40,'AdAc8h','BB','',['R3.5','R8.75']],
    ['ring-four-backdoor-king',40,'JhTd9h','SB','X',['X-R3.5']],
    ['check-reach-aces',50,'AhAd4h','LJ','',['R3.45','R8.6']],
    ['utg-threebet-nines',20,'Ah9h9d','UTG+1','',['R3.4']],
    ['priced-three-ten-eight',20,'Jd5h3h','BTN','',['R3.4']],
    ['ring-three-small-wheel',20,'4d3h2h','UTG+1','X',['X-R1.35']],
    ['ring-three-small-wheel',30,'4d3h2h','UTG+1','X',['X-R1.5','X-RAI']],
]){
  test(guide+' '+depth+'bb '+board+' 的對手圖沿著本文的下注回應',()=>{
    const gs=byId(guide).sections.filter(s=>s.range);
    const ids=gs.flatMap(s=>s.range.ids);
    const source=ids.find(id=>nodes[id].depth===depth&&nodes[id].board===board&&nodes[id].line[1]===bet);
    assert.ok(source,guide+' '+board);
    const group=gs.find(s=>choices.every(line=>s.range.ids.some(id=>nodes[id].parent===source&&nodes[id].line[1]===line&&nodes[id].actor===actor)));
    assert.ok(group,guide+' '+actor);
  });
}


test('盲戰 A62，跨碼量拿同一手 K9 去看轉牌，先確定翻牌跟的是大盲下注',()=>{
  const ids=figures('blind-flop-ace');
  const pots=[];
  for(const [root,amount,turn] of [
    ['srp20-sb-bb-Ad6s2h','2.1','srp20-sb-bb-Ad6s2h-X-vs-R2p1-C-9c-X'],
    ['c30-SB-Ad6s2h','2','c30-SB-Ad6s2h9c-X'],
    ['srp50-sb-bb-Ad6s2h','1.6','srp50-sb-bb-Ad6s2h-X-vs-R1p6-C-9c-X'],
  ]){
    const first=nodes[root],stab=root+'-X';
    assert.ok(ids.includes(root)&&ids.includes(stab),root);
    assert.equal(nodes[stab].actor,'BB');
    assert.ok(suitDecision(stab,'Kd9d').reach>.9);
    const price='X-R'+amount;
    assert.equal(nodes[turn].line[1],price+'-C');
    assert.equal(first.line[0],nodes[turn].line[0]);
    if(first.depth===30)continue; // Rare checks have no ordinary 99 cell at this depth.
    const id=ids.find(key=>nodes[key].parent===stab&&nodes[key].line[1]===price);
    assert.ok(id,root);
    const reply=nodes[id];
    assert.equal(reply.actor,'SB');
    const call=reply.actions.findIndex(a=>a.code==='C');
    assert.equal(reply.hands.KQs.freq[call]>.95,first.depth===50);
    assert.equal(reply.hands['99'].freq[call]>.85,first.depth===50);
    pots.push(reply.pot+Number(amount));
  }
  assert.deepEqual(pots,[11.2,11.2]);
});


test('大盲拿方塊 K9，算進小盲可能先下注，條件機率和整條行動的機率順序相反',()=>{
  const s=byId('blind-flop-ace').sections.find(s=>s.range?.hand==='K9s'&&s.range.ids.includes('srp20-sb-bb-Ad6s2h-X'));
  const rows=s?.comparison?.rows;
  assert.ok(rows);
  for(const [i,values] of [[0,[6.45,2.61,1.06]],[1,[.31,.05,.03]],[2,[30.66,9.57,5.8]]]){
    const [label,metrics]=rows[i];
    assert.equal(label,[20,30,50][i]+'bb');
    assert.deepEqual(metrics.map(x=>+(x*100).toFixed(2)),values);
  }
  const [,a]=rows[0],[,b]=rows[2];
  assert.ok(a[1]/a[0]>b[1]/b[0]&&a[1]<b[1]);
});


test('大盲過牌加注的保護與拿價值，對照同一個價錢的兩種牌和換深度後的例外',()=>{
  const guide=byId('blind-check-seven');
  for(const [id,examples] of [
    ['blind-price-lower-pair',['c20-BTN-9h7h3d-X-vs-R3']],
    ['blind-price-two-kings',['c20-BTN-KhTd5h-X-vs-R1p1']],
    ['blind-price-ten-seven',['c20-BTN-Th8d7c-X-vs-R1p8','c50-BTN-Th8d7c-X-vs-R2']],
    ['blind-price-eight-six',['c20-BTN-7d6c5c-X-vs-R3','c50-BTN-7d6c5c-X-vs-R3p35']],
    ['deep-first-seven-six',['srp50-lj-bb-As7d2c-X-vs-R2','srp80-lj-bb-As7d2c-X-vs-R2']],
    ['deep-first-bottom',['srp50-lj-bb-Ah6d3c-X-vs-R2','srp50-btn-bb-Ah6d3c-X-vs-R2']],
    ['deep-first-threes',['srp80-hj-bb-Ah6d3c-X-vs-R2']],
    ['deep-first-nine-six',['srp80-lj-bb-Ah9d6c-X-vs-R6p1']],
  ]){
    const section=guide.sections[casePassage(guide,sourceById.get(id).lesson)-1];
    for(const key of examples)assert.ok(section?.range?.ids.includes(key),id);
  }
  const call=(key,h)=>suitDecision(key,h).freq[nodes[key].actions.findIndex(a=>a.code==='C')];
  const small='c20-BTN-7d6c5c-X-vs-R3',deep='c50-BTN-7d6c5c-X-vs-R3p35';
  assert.ok(call(small,'8h4h')>.99&&call(deep,'8h4h')<.02);
  assert.ok(call(small,'8s6d')<.04&&call(deep,'8s6d')>.99);
});

test('下注前、被跟和被加注的 equity 各自扣除手牌衝突，支持穿插在正文的對照',()=>{
  // Independent enumeration against each legal reply, with even the low reach combos restored.
  for(const [guide,price,rows] of [
    ['ring-four-backdoor-king','f40-sb-bb-JhTd9h-X-vs-R3p5',[
      ['Q♠️8❤️',[84.72,81.88,86.32]],['8❤️7♠️',[79.04,75.26,81.56]]]],
    ['reply-faces','c20-BTN-Ks7s2s-X-vs-R1p1-vs-R3p65',[
      ['K☘️9♠️',[77.98,68.21,56.51]],['K☘️9❤️',[66.22,55.12,37.92]]]],
    ['family-pairHigh','c20-BTN-QhQd6h-X-vs-R1p1-vs-R3p65',[
      ['A♠️6♠️',[58.59,51.41,41.36]],['7♠️6♠️',[53.03,45.26,34.79]],['K❤️9🔷',[37.32,30.44,29.8]]]],
  ]){
    const table=byId(guide).sections.find(s=>s.range?.ids.includes(price))?.comparison;
    assert.ok(table,price);
    for(const [combo,expected] of rows){
      const metrics=table.rows.find(([label])=>label===combo)?.[1];
      assert.ok(metrics,combo);
      expected.forEach((value,i)=>assert.ok(Math.abs(metrics[i]*100-value)<.01,price+' '+combo));
    }
  }
});

test('JT9，40bb 的 4bet 底池裡大盲順子打 3.5bb，小盲最大順和 TT 都留在跟注',()=>{
  const id=figures('ring-four-backdoor-king').find(key=>nodes[key].board==='JhTd9h'&&nodes[key].depth===40&&nodes[key].line[1]==='X-R3.5');
  assert.ok(id);
  const reply=nodes[id];
  assert.deepEqual(reply.actions.map(a=>a.code),['F','C','RAI']);
  for(const key of ['KQo','TT'])assert.equal(reply.hands[key].freq[1],1);
  assert.equal(reply.hands.AJs.freq[2],1);
  assert.equal(reply.hands.QQ.freq[0],0);
  assert.ok(reply.hands.QQ.freq[1]>.84&&reply.hands.QQ.freq[1]<.86);
});

test('J97 上 AJ 的 equity 必須對應同一筆下注和實際加注價格',()=>{
  const l=sourceById.get('draw-jack').lesson;
  const text=l.sections.find(s=>s.followCombo==='AsJc').paragraphs.join('');
  const examples=l.nodeIds.filter(key=>nodes[key].depth===30&&nodes[key].actor==='BB'&&nodes[key].line[1].startsWith('X-R'));
  assert.equal(examples.length,2);
  for(const key of examples){
    const n=nodes[key];
    const sizes=n.actions.filter(a=>/^R\d/.test(a.code)&&a.freq>.01).map(a=>+a.code.slice(1));
    const amounts=[...text.matchAll(/(\d+(?:\.\d+)?)bb/g)].map(m=>+m[1]);
    assert.equal(sizes.length,2);
    assert.ok(amounts.some((amount,i)=>amount===+n.line[1].slice(3)&&sizes.every((size,j)=>amounts[i+j+1]===size)),key);
  }
});

test('同花聽牌圖例註明解提供的過牌加注額，避免把尺寸當成規則上的最小加注',()=>{
  for(const [id,board] of [['priced-three-red-queen','AhKhKd'],['priced-three-wheel','5h4h3h']]){
    const l=sourceById.get(id).lesson,rows=l.nodeIds.map(k=>nodes[k]).filter(n=>n.board===board&&n.actor==='HJ'&&n.line[1].startsWith('X-R'));
    assert.ok(rows.length>=2);
    const prices=rows.map(n=>n.actions.find(a=>/^R\d/.test(a.code)).code.slice(1)+'bb');
    assert.ok(l.sections.some(({chart})=>chart&&prices.every(price=>chart.insight?.includes(price))),id);
  }
});

test('K72 彩虹面 BB 的 K9 在每個碼量面對同等比例的下注，分開看兩家和轉牌',()=>{
  const ids=figures('family-king');
  for(const [d,bet,to,rate] of [[20,1.1,3.65,.891],[30,1.15,3.8,.579],[50,1.2,4,.381]]){
    const a=ids.find(k=>nodes[k].depth===d&&nodes[k].board==='Ks7d2h'&&nodes[k].line[1]==='X-R'+bet&&nodes[k].line[0].endsWith('-F-C'));
    const b=ids.find(k=>nodes[k].parent===a&&nodes[k].line[1]==='X-R'+bet+'-R'+to);
    assert.ok(a&&b,d+'bb');
    assert.equal(nodes[a].actor,'BB');
    assert.equal(nodes[b].actor,'BTN');
    const next=b+'-C-9c';
    assert.equal(nodes[next].board,'Ks7d2h9c');
    const raise=nodes[a].actions.findIndex(a=>a.code==='R'+to);
    assert.ok(Math.abs(suitDecision(a,'Kh9d').freq[raise]-rate)<.001);
    assert.ok(suitDecision(next,'Kh9d').equity>.93);
  }
});

test('973 大盲下注 6bb，TT 的保護價值須依小盲先過牌後實際留下的兩張高牌判斷',()=>{
  const [first]=byId('blind-flop-tens').sections;
  const spot=rangeData(first.range).spots.find(s=>s.id==='iso-9h7h3d-X-vs-R6');
  assert.equal(spot?.actor,'SB');
  assert.equal(spot.example,'QJo');
  const {hands}=spot;
  for(const h of ['AJs','AJo','KQs'])assert.equal(hands[h],undefined);
  assert.ok(hands.QJo[0]>.61&&hands.QJo[0]<.63);
  assert.ok(hands.KJo[0]>.33&&hands.KJo[0]<.34);
  assert.equal(hands.KQo[1],1);
  assert.deepEqual(hands.K7o,[0,.999558,.000442,0,0]);
  const examples=['QdJc','QhJc','KcQd'];
  const rows=examples.map(k=>spot.combos.find(([c])=>c===k));
  assert.deepEqual(rows.map(r=>r[2]),[100000,0,0]);
  assert.deepEqual(rows.map(r=>Math.round(100*r[1])),[38,41,43]);
  const values=showdownRates('9h7h3d','TsTc',examples);
  assert.deepEqual(Array.from(values,v=>Math.round(1000*(1-v))),[243,279,247]);
});

test('432 的 JJ 全下，區分較小超對的跟注與 KQo 的棄牌，移除兩張 J 再算被跟的勝率',()=>{
  const node='three30-utg+1-lj-4d3h2h-X';
  const id=node+'-vs-RAI',hand='JsJc';
  const section=byId('ring-three-small-wheel').sections.find(s=>s.range?.ids.includes(id));
  assert.ok(section);
  const {hands}=rangeData(section.range).spots.find(s=>s.id===id);
  for(const key of ['55','66','99'])assert.equal(hands[key][1],1);
  assert.equal(hands.KQo[0],1);
  assert.equal(Math.round(hands.AQo[1]*100),83);
  const small=nodes[node+'-vs-R1p5'].hands;
  assert.equal(small.AQo.freq[0],0);
  assert.ok(section.paragraphs.join('').includes((100*small.KQo.freq[0]).toFixed(1)+'%'));
  const {call,total}=shoveResult(id,hand);
  assert.equal((call.share*100).toFixed(1),'50.8');
  assert.equal((call.equity*100).toFixed(1),'60.4');
  assert.ok(Math.abs(total-suitDecision(node,hand).ev.at(-1))<.001);
  const text=section.paragraphs.join('');
  for(const value of ['55','66','99','AQo','KQo','60.4%'])assert.ok(text.includes(value),value);
});

test('973，扣除 T♠️T☘️，兩次 11.1bb 分別還原 59bb 全下被跟的範圍和 EV',()=>{
  const guide=byId('priced-four-black-tens');
  const section=guide.sections.find(s=>s.range?.ids.some(id=>id.endsWith('R11p1-vs-RAI')));
  assert.ok(section);
  const spots=rangeData(section.range).spots;
  const text=section.paragraphs.join('');
  for(const [line,caller,share] of [['R11.1-RAI','CO',5.0],['X-R11.1-RAI','BTN',31.7]]){
    const spot=spots.find(s=>nodes[s.id].line[1]===line);
    assert.equal(spot?.actor,caller,line);
    assert.equal(spot.hands['88'][1],1);
    assert.equal(spot.hands.K9s[1],1);
    const {id}=spot,parent=nodes[id].parent;
    const {call,total}=shoveResult(id,guide.holding);
    const jam=nodes[parent].actions.findIndex(a=>a.code==='RAI');
    const solver=suitDecision(parent,guide.holding);
    assert.ok(Math.abs(total-solver.ev[jam])<.002,id);
    const [,values]=section.comparison.rows.find(([who])=>who.includes(nodes[parent].actor));
    assert.deepEqual(values.map(x=>+(100*x).toFixed(1)),[+(100*call.share).toFixed(1),share,+(100*call.equity).toFixed(1)]);
    const highCards=fixedReply(id,guide.holding,h=>/^[AKQJ].[AKQJ].$/.test(h)&&h[0]!==h[2]);
    assert.ok(text.includes((100*highCards.fold.share).toFixed(1)+'%'),caller);
  }
});

test('J53 小盲先領打，黑色 66 遇到比自己小的對子跟注也不能當成勝率過半的全下',()=>{
  const section=byId('blind-flop-tens').sections[1];
  const id='iso-Jd5h3h-vs-R6-vs-RAI';
  const {total,call,fold}=shoveResult(id,'6s6c');
  const fives=fixedReply(id,'6s6c',combo=>combo.includes('5')&&madeCategory(nodes[id].board,combo)===1);
  assert.ok(fives.call.share>.9999);
  assert.equal(+fives.call.mass.toFixed(2),1.45);
  assert.ok(call.equity<.28&&fives.call.equity>.78);
  assert.ok(Math.abs(total-suitDecision(nodes[id].parent,'6s6c').ev.at(-1))<.001);
  const text=section.paragraphs.join('');
  for(const key of ['A5s','K5s',(call.equity*100).toFixed(1)+'%',(fold.share*100).toFixed(1)+'%'])assert.ok(text.includes(key),key);
});

test('25bb 小盲拿 77 推，大盲棄牌後比較 UTG+1 和 LJ 的跟注範圍',()=>{
  const [u,l]=['br-d25-UTG+1-SB-2-RAI-F','x-MTTMRonlyGeneral-25.0-F-F-R2.1-F-F-F-RAI-F'].map(id=>nodes[id]);
  assert.ok(Math.abs(u.actions[0].freq-l.actions[0].freq)<.01);
  const text=byId('sb25-sevens').sections[0].paragraphs.join('');
  for(const [hand,calls] of [['66',[0,.515]],['AJo',[.41,1]]]){
    assert.deepEqual([u,l].map(n=>n.hands[hand].freq[1]),calls);
    assert.ok(text.includes(hand)&&text.includes(100*(calls.find(v=>v>0&&v<1))+'%'),hand);
  }
});

test('大盲隔離加注後的 TT，分開算小盲過牌後的頂對與兩對，對照兩張翻牌面對 6bb 的回應',()=>{
  const [section]=byId('blind-flop-tens').sections;
  const spots=rangeData(section.range).spots;
  const text=section.paragraphs.join('');
  const combo='TsTc';
  for(const [board,top] of [['Jd5h3h',13.2],['9h7h3d',7.1]]){
    const source='iso-'+board+'-X',reply=source+'-vs-R6';
    const spot=spots.find(x=>x.id===reply);
    assert.equal(spot?.actor,'SB',reply);
    assert.equal(spot.example,'QJo');
    const rows=jointDeal(source).find(x=>x.pos==='SB').rows.filter(x=>!/T[sc]/.test(x.combo));
    const mass=rows=>rows.reduce((sum,r)=>sum+r.reach,0);
    const onePair=rows.filter(r=>r.combo.includes(board[0])&&madeCategory(board,r.combo)===1);
    assert.equal(+(100*mass(onePair)/mass(rows)).toFixed(1),top);
    assert.ok(text.includes(top+'%'),board);
  }
  const reply='iso-9h7h3d-X-vs-R6';
  const {call,actions}=fixedReply(reply,combo);
  const jam=actions.find(r=>r.code==='RAI');
  for(const equity of [call.equity,jam.equity])assert.ok(text.includes((equity*100).toFixed(1)+'%'));
  assert.ok(nodes[reply].hands.K9s.freq.at(-1)>.92);
  assert.equal(suitDecision(reply+'-vs-RAI',combo).freq[1],1);
  const jack='iso-Jd5h3h-X';
  const index=nodes[jack].actions.findIndex(x=>x.code==='R6');
  assert.equal(suitDecision(jack,combo).freq[index],0);
  assert.ok(nodes[jack].actions[index].freq<.016);
  const qj=spots.find(x=>x.id===jack+'-vs-R6').hands.QJo;
  assert.equal(Math.round(100*qj[1]),97);
});

test('25bb 小盲對 UTG+1，JT9 的四分之一池與 T98 黑色 77 最常用的半池，各自對回過牌和面對下注',()=>{
  const guide=byId('sb25-sevens');
  const first=nodes[guide.nodeIds[0]];
  assert.deepEqual([first.board,first.actor,first.line[1]],['JhTd9c','SB','']);
  assert.deepEqual(guide.matchup,{depth:25,pot:'3bet',opener:'UTG+1',defender:'SB',role:'oop'});
  const ids=figures(guide.id);
  const responses=guide.sections.find(s=>s.range?.ids.includes('three25-utg+1-sb-Td9c8h-vs-R8p1'));
  const spots=rangeData(responses.range).spots;
  for(const [board,price] of [['JhTd9c','R4.05'],['Td9c8h','R8.1']]){
    const base=ids.find(id=>nodes[id].board===board&&nodes[id].actor==='SB'&&!nodes[id].line[1]);
    assert.ok(base,board);
    assert.equal(first.line[0],nodes[base].line[0]);
    const hand=suitDecision(base,guide.holding),actions=nodes[base].actions;
    const choice=actions.findIndex(a=>a.code===price);
    assert.ok(hand.freq[choice]>0);
    const reply=spots.find(s=>nodes[s.id].parent===base&&nodes[s.id].line[1]===price);
    assert.equal(reply.actor,'UTG+1');
    assert.ok(spots.some(s=>nodes[s.id].parent===base&&nodes[s.id].line[1]==='X'&&s.actor==='UTG+1'));
    if(board==='JhTd9c'){
      assert.ok(hand.freq[0]>.83&&reply.hands.KQo[1]>.91&&reply.hands.AJo[1]>.94);
    }else{
      assert.ok(hand.freq[choice]>.62&&hand.freq[0]===0);
      assert.equal(reply.hands.KQo[0],1);
      assert.equal(reply.hands.KQs[0],1);
      assert.ok(reply.hands.AJo.at(-1)>.997);
      assert.equal((nodes[reply.id].actions.at(-1).freq*100).toFixed(1),'77.1');
      for(const combo of ['7s7c','AsAc']){
        const {raise}=fixedReply(reply.id,combo);
        assert.ok(responses.paragraphs.join('').includes((raise.equity*100).toFixed(1)+'%'),combo);
      }
    }
  }
});

test('A62 過牌再面對 1.35bb，AKo 留下的組數要分成平跟與過牌加注',()=>{
  const id='hj-Ad6s2h-X-vs-R1p35',guide=byId('core-ip-field'),section=guide.sections[0];
  const ak=h=>h[0]==='A'&&h[2]==='K';
  const reply=fixedReply(id,guide.holding,h=>ak(h)&&h[1]!==h[3]);
  const mass=[fixedReply(id,guide.holding,ak),fixedReply(id,'AsAc',ak)].map(r=>r.total.mass);
  const parts=[...mass,reply.total.mass,reply.call.mass,reply.raise.mass].map(x=>x.toFixed(2));
  assert.deepEqual(parts,['6.98','2.33','5.21','0.63','4.58']);
  const text=section.paragraphs.join('');
  for(const part of parts)assert.ok(text.includes(part+' 組'),part);
  for(const a of [section,sourceById.get('core-ip-field').lesson.sections[1]]){
    assert.match(a.paragraphs.join(''),/AKo.*12%.*跟.*88%.*過牌加注/u);
  }
  const response=rangeData(section.range).spots.find(s=>s.id===id);
  assert.equal(response?.actor,'HJ');
  assert.equal(Math.round(response.hands.AKo[1]*100),12);
});

test('拿 AK 要多扣一張 A，單加注底池和 3bet 底池的 AA 組數都會再減少',()=>{
  for(const [lesson,root,pos,possible,actual] of [
    ['core-oop-field','hj-Ad6s2h','BTN','1.74','0.58'],
    ['core-three-ip','hj3-Ad6s2h','HJ','2.57','0.86'],
  ]){
    const {holding,sections}=byId(lesson);
    const aces=jointDeal(root).find(s=>s.pos===pos).rows.filter(r=>r.key==='AA');
    const mass=rows=>rows.reduce((m,r)=>m+r.reach,0).toFixed(2);
    const live=aces.filter(r=>!r.combo.includes(holding.slice(0,2)));
    assert.deepEqual([mass(aces),mass(live)],[possible,actual]);
    for(const n of [possible,actual])assert.ok(sections[0].paragraphs.join('').includes(n+' 組'),lesson+' '+n);
  }
});

test('765 固定 BTN 拿 88，先扣掉大盲少掉的 98o，再看願意跟注 3.15bb 的 A6o',()=>{
  const guide=byId('core-ip-blinds'),id='c30-BTN-7d6c5c-X-vs-R3p15';
  const reply=(k,l)=>fixedReply(id,guide.holding,h=>h[0]===k&&h[2]===l&&h[1]!==h[3]);
  const reach=reply('9','8').total.mass.toFixed(2);
  assert.equal(reach,'2.72');
  assert.ok(reply('A','6').call.share>.99);
  assert.ok(guide.sections.flatMap(s=>s.paragraphs).join('').includes(reach+' 組'));
});

test('765 面對加到 7.1bb 的 J9s，區分卡順和同時聽花，不能套用到對手全下',()=>{
  const section=byId('core-blinds-ip').sections.find(s=>s.range?.ids.includes('xr-call'));
  assert.equal(section.range.hand,'J9s');
  assert.equal(suitDecision('xr-call','Js9s').freq[0],1);
  assert.equal(suitDecision('xr-call','Jc9c').freq[1],1);
  assert.match(section.paragraphs.join(''),/J♠️9♠️.*棄牌.*J☘️9☘️.*跟注/u);
});
