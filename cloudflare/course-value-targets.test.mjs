import assert from 'node:assert/strict';
import test from 'node:test';
import {lessons as turns} from './study/course/turn/index.js';
import {lessons as flops} from './study/course/flop/index.js';
import {postflop} from './study/content/flop/postflop.js';
import {rangeData} from './study/course/range-data.js';
import nodes from './study/data.js';
import {suitDecision,suitDecisions} from './study/suit-decisions.js';
import {replyEquity} from './study/reply-equity.js';
import {legalReplies,weightShowdowns,withThinReplies} from './study/reply-weights.js';
import thin from './study/thin-replies.json' with {type:'json'};
import {riverOutcomes,showdownRates} from './study/runout.js';

function displayed(lessons,article,reply) {
  const lesson=lessons.find(l=>l.id===article);
  const part=lesson.sections.find(s=>s.range?.ids.includes(reply));
  assert.ok(part,article+' missing '+reply);
  return rangeData(part.range);
}

function rate(spot,hand,action) {
  return spot.hands[hand][nodes[spot.id].actions.findIndex(a=>a.code===action)];
}

test('T87 轉 9 的半池和轉 7 的過牌全下都能讓 AA 跟，JJ 卻只有在前者領先 76',()=>{
  const prefix='iso-Th8d7c-vs-R6-C-';
  const turn=prefix+'9s-vs-R10';
  const {spots,hand:example}=displayed(turns,'blind-ten-seven',turn);
  assert.equal(example,'AA');
  const [lead,checked,raised]=[turn,prefix+'7s-X',prefix+'7s-X-vs-R5-vs-RAI']
    .map(id=>spots.find(s=>s.id===id));
  for(const hand of ['AA','KK','JJ']){
    assert.equal(rate(lead,hand,'C'),1);
    assert.equal(rate(raised,hand,'C'),1);
  }
  assert.ok(Math.abs(rate(checked,'AA','R5')-.703)<.001);
  assert.equal(rate(raised,'QJo','F'),1);
  const pairedLead=spots.find(s=>s.id===prefix+'7s-vs-R10');
  assert.ok(pairedLead,'還要能直接對照 7♠️ 主動打 10bb，超對能不能推');
  assert.ok(Math.abs(rate(pairedLead,'AA','RAI')-.871)<.001);
  assert.equal(rate(pairedLead,'KK','RAI'),1);
  const [aa,jj]=showdownRates(nodes[lead.id].board,'7h6h',['AsAh','JsJh']);
  assert.equal(aa,40.5/44);
  assert.equal(jj,1/44);
  const bluff=nodes[turn].parent;
  assert.ok(suitDecision(bluff,'Kc5c').freq[nodes[bluff].actions.findIndex(a=>a.code==='R10')]>.5);
  assert.ok(suitDecision(turn,'AsAh').equity>.34);
  assert.ok(showdownRates(nodes[raised.id].board,'7h6h',['JsJh'])[0]>.5);
});

test('765 雙過轉 2，BTN 的 K6 能向一對 5 拿價值，75 兩對則會推回來',()=>{
  const key='xx-2h-X-vs-R7p1';
  const {spots}=displayed(turns,'branch-turn-movement-raise',key);
  const size=spots.find(s=>s.id===key);
  const at=nodes[key].parent;
  assert.equal(suitDecision(at,'Ks6s').freq[nodes[at].actions.findIndex(a=>a.code==='R7.1')],.189);
  assert.ok(suitDecision(at,'Kc9d').freq[nodes[at].actions.findIndex(a=>a.code==='R7.1')]>.39);
  const [pair,draw]=showdownRates(nodes[key].board,'Ts5h',['Ks6s','Kc9d']);
  assert.equal(pair,5/44);
  assert.equal(draw,34/44);
  for(const hand of ['J5o','T5o'])assert.equal(rate(size,hand,'C'),1);
  assert.ok(rate(size,'75o','RAI')>.99);
});

test('765 轉第三張梅花，BTN 的 J8 成順，6.55bb 有小順和兩對跟注',()=>{
  const id='xr-9c-X',reply='xr-9c-X-vs-R6p55';
  const {spots}=displayed(turns,'branch-turn-movement-raise',id);
  const bet=spots.find(s=>s.id===id),bb=spots.find(s=>s.id===reply);
  assert.ok(rate(bet,'J8o','R6.55')>.9);
  assert.ok(rate(bb,'43o','C')>.8);
  assert.equal(rate(bb,'97o','C'),1);
  const {call,fold}=replyEquity(reply,'Jc8d');
  assert.ok(Math.abs(call.equity-.723)<.001);
  assert.ok(1-fold.equity<.03);
  assert.ok(rate(bb,'J8o','RAI')>.34);
  assert.equal(suitDecision(reply,'Jc8d').freq[nodes[reply].actions.findIndex(a=>a.code==='C')],1);
});

test('765 的 88 推 21.8bb，AK 跟注的結果取決於花色，固定 88 後的跟注率也不同',()=>{
  const id='c30-BB3-7d6c5c-B-vs-RAI',article='priced-three-ten-eight';
  const {spots,hand}=displayed(flops,article,id);
  const spot=spots.find(s=>s.id===id);
  assert.equal(hand,'AKo');
  assert.equal(rate(spot,'AKo','C'),1);
  assert.equal(rate(spot,'AKs','C'),1);
  const section=flops.find(s=>s.id===article).sections.find(s=>s.range?.ids.includes(id));
  assert.deepEqual(section.chart.rows.map(row=>row[1]),[22.4,27.46,8.45]);
  const {actor,board,parent,actions}=nodes[id],codes=actions.map(a=>a.code);
  const {spots:[btn],hand:example}=displayed(flops,article,parent);
  assert.equal(example,'88');
  assert.equal(btn.id,parent,'先看到 BTN 拿 88 在 765 的全下，再切換到 A62 比較');
  assert.ok(rate(btn,'88','RAI')>.9);
  assert.equal(rate(btn,'98s','C'),1);
  const legal=legalReplies('8s8h',withThinReplies({actor,board,actions:codes},suitDecisions(id),thin[id]));
  const {call,fold}=weightShowdowns(codes,legal,showdownRates(board,'8s8h',legal.map(r=>r.combo)));
  assert.equal(Math.round(10000*actions[codes.indexOf('C')].freq),8598);
  assert.equal(Math.round(10000*call.share),8534);
  assert.equal(Math.round(1000*call.equity),582);
  const jam=suitDecision(parent,'8s8h').ev[nodes[parent].actions.findIndex(a=>a.code==='RAI')];
  assert.ok(Math.abs(fold.share*22.4+call.share*(61.5*call.equity-21.8)-jam)<.001);
});

test('K♠️8♠️ 比較兩張翻牌，再用大盲跟注的範圍還原 765 全下的 EV',()=>{
  const article=postflop.find(l=>l.id==='post-face-bet');
  const first=rangeData(article.sections[0].range);
  const parent='c30-BB3-7d6c5c-B',child=parent+'-vs-RAI';
  assert.deepEqual(first.spots.map(s=>s.id),['c30-BB3-Ad6s2h-B',parent]);
  assert.equal(first.hand,'K8s');
  assert.deepEqual(first.spots.map(s=>s.combos.find(r=>r[0]==='Ks8s').slice(2)),
    [[0,100000,0,0],[0,0,1200,98800]]);
  const defence=rangeData(article.sections[1].range);
  assert.equal(defence.spots[0].id,child);
  assert.equal(suitDecision(child,'As2h').freq[0],1);
  assert.equal(suitDecision(child,'Qh3d').freq[0],1);
  assert.equal(suitDecision(child,'AsKh').freq[1],1);
  const {fold,call}=replyEquity(child,'Ks8s');
  const called=61.5*call.equity-21.8;
  const ev=fold.share*22.4+call.share*called;
  assert.ok(Math.abs(ev-suitDecision(parent,'Ks8s').ev.at(-1))<.001);
  const text=article.sections.flatMap(s=>s.paragraphs).join(' ');
  // The diagram shows all K8s, then the prose follows just K♠️8♠️.
  const blocked=withThinReplies(thin[child],suitDecisions(child),thin[child])
    .filter(r=>r.combo.includes('Ks'));
  const calls=blocked.reduce((sum,r)=>sum+r.reach*r.freq[1],0);
  assert.equal(suitDecision(child,'KsKd').freq[1],1);
  assert.equal(suitDecision(child,'AsKs').freq[1],1);
  for(const name of [(100*defence.spots[0].actions[0].freq).toFixed(0)+'%',
      (100*first.spots[1].hands.K8s.at(-1)).toFixed(2)+'%',calls.toFixed(2)+' 組',
      (100*fold.share).toFixed(1)+'%',(100*call.equity).toFixed(1)+'%',
      called.toFixed(2)+'bb',ev.toFixed(2)+'bb',(100*17.3/61.5).toFixed(1)+'%']){
    assert.ok(text.includes(name),name);
  }
});

test('原牌例的 A♠️2❤️ 打 4.5bb 被推，跟注損失要用 BB 回應，不能沿用 AK 的收益',()=>{
  const id='c30-BB3-7d6c5c-B-vs-RAI',codes=nodes[id].actions.map(a=>a.code);
  const hand=suitDecision(id,'As2h');
  assert.equal(hand.freq[codes.indexOf('F')],1);
  const loss=hand.ev[codes.indexOf('F')]-hand.ev[codes.indexOf('C')];
  const {sections}=postflop.find(s=>s.id==='post-face-bet');
  const excerpt=sections.flatMap(s=>s.paragraphs).find(p=>p.includes('A♠️2❤️'));
  assert.ok(excerpt.includes((100*hand.equity).toFixed(1)+'%'));
  assert.ok(excerpt.includes(loss.toFixed(2)+'bb'));
});

test('765 面對 4.5bb 只有帶梅花的 KQo 跟到 9☘️。兩張高牌對 JJ 仍有勝率，對帶 A☘️ 的 AA 只能平分',()=>{
  const flop='c30-BB3-7d6c5c-B',turn=flop+'-C-9c';
  const small=turn+'-vs-R6p7',allIn=turn+'-vs-RAI';
  const {spots,hand}=displayed(turns,'core-turn-barrel-three',small);
  assert.equal(hand,'KQo');
  assert.deepEqual(spots.map(s=>s.id),[small,allIn]);
  const noClub=suitDecisions(flop,'KQo').filter(r=>!r.combo.includes('c'));
  assert.equal(noClub.length,6);
  assert.ok(noClub.every(r=>r.freq[0]===1));
  assert.equal(suitDecisions(small,'KQo').length,6);
  assert.ok(suitDecisions(small,'KQo').every(r=>r.combo.includes('c')));
  assert.equal(suitDecision(small,'KsQc').freq[1],.268);
  assert.equal(suitDecision(allIn,'KsQc').freq[0],1);
  assert.equal(suitDecision(small,'KcQh').freq[2],.972);
  assert.equal(suitDecision(small+'-vs-RAI','AsAc').freq[1],1);
  assert.deepEqual([...showdownRates(nodes[turn].board,'KsQc',['JsJc','AsAc'])],[14.5/44,1.5/44]);
});

test('80bb 4bet pot 的 CO 轉牌有順子和同花，但直接推的範圍裡沒有這兩種牌',()=>{
  const turn='f80-co-btn-7d6c5c-9c';
  const {spots}=displayed(flops,'priced-four-queen-clubs',turn);
  const id=spots.find(s=>s.id===turn).id;
  const push=nodes[id].actions.findIndex(a=>a.code==='RAI');
  const hands=suitDecisions(id).filter(r=>r.reach>0);
  for(const isMade of [h=>h.includes('8')||h[0]==='4'&&h[2]==='3',h=>h[1]==='c'&&h[3]==='c']){
    const made=hands.filter(r=>isMade(r.combo));
    assert.ok(made.length);
    assert.ok(made.every(r=>r.freq[push]===0));
  }
  for(const combo of ['AhJc','KdQc'])assert.ok(suitDecision(id,combo).freq[push]>.98);
  const kq=suitDecisions(id,'KQo').filter(r=>r.freq[push]>0);
  assert.equal(kq.length,3);
  assert.ok(kq.every(r=>r.combo.endsWith('Qc')));
  assert.equal(legalReplies('AcQh',kq).length,3);
  assert.equal(legalReplies('AhQc',kq).length,0);
  assert.ok(suitDecision(id+'-B','AcQh').equity>.37);
});

test('765 轉 2，85 擋住一張 8，BB 的兩張高牌未必有六張可反超',()=>{
  const bb='c30-BTN-7d6c5c-vs-R1p9-C-2h',btn=bb+'-X';
  const cases=['QcTd','Ad8c','QcTc'];
  for(const combo of cases)assert.ok(suitDecision(bb,combo).freq[0]>.9);
  assert.ok(suitDecision(btn,'8s5s').freq[nodes[btn].actions.findIndex(a=>a.code==='R7.9')]>.69);
  const holding=nodes[btn].board;
  assert.deepEqual([...showdownRates(holding,'8s5s',cases)],[38/44,37/44,29/44]);
  const rivers=riverOutcomes(holding,'8s5s','Ad8c');
  assert.equal(rivers.filter(r=>r.result===-1).length,3);
  assert.equal(rivers.filter(r=>r.result===0).length,8);
  assert.ok(rivers.filter(r=>r.card[0]==='8').every(r=>r.result===1));
});

test('973 兩張紅心，大盲拿 AKs 過牌後，只有部分花色會出現在過牌全下',()=>{
  const id='c30-BB3-9h7h3d-X-vs-R4p5';
  const {spots}=displayed(flops,'priced-three-spade-queen',id);
  const point=spots.find(s=>s.id===id);
  assert.ok(rate(point,'AKs','RAI')>0);
  assert.equal(suitDecision(id,'AsKs').freq[3],.412);
  assert.equal(suitDecision(id,'AhKh').freq[1],1);
  const [black,red]=showdownRates(nodes[id].board,'Ts8s',['AsKs','AhKh']);
  assert.ok(black>.48&&black<.5&&red>.27&&red<.29);
});
