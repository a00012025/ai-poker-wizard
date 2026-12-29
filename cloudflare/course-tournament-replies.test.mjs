import {test} from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {handFrequency} from './study/hand-classes.js';
import {opposition} from './study/opposition.js';
import {source} from './study/course/review-tools.js';
import {jointFolds,conditionalReply} from './study/content/preflop/joint-folds.js';
import {lessons as finals} from './study/course/final/index.js';
import {lessons as bounties} from './study/course/pko/index.js';

function passage(lesson,id){
  const article=[...finals,...bounties].find(l=>l.id===lesson);
  const section=article.sections.find(s=>s.range?.ids.includes(id));
  assert.ok(section,lesson+' should show '+id);
  return section;
}

const original=id=>source(id).sections.flatMap(s=>s.paragraphs).join('');
const frequency=(id,h,action)=>{
  const n=nodes[id],row=n.hands[h];
  return handFrequency(h,row)[n.actions.findIndex(a=>a.code===action)];
};

test('小盲幾乎不 limp，99 常跟到 3bb 卻比 QQ、KK 再加注少得多',()=>{
  const id='return-17531-SB-C-R3';
  const {range,paragraphs}=passage('ft-limp-tens',id);
  assert.equal(range.hand,'99');
  const combinations=(h,a)=>nodes[id].hands[h].reach*frequency(id,h,a);
  const middle=combinations('99','C'),strong=combinations('KK','R6')+combinations('QQ','R6');
  assert.ok(frequency(id,'99','C')>.99&&middle*3<strong);
  for(const text of [paragraphs.join(''),original('ft-limp-tens')]){
    assert.ok(text.includes(middle.toFixed(3)+' 組'));
    assert.ok(text.includes(strong.toFixed(2)+' 組'));
  }
  assert.ok(paragraphs.join('').includes((frequency(id,'K9s','C')*100).toFixed(1)+'%'));
});

test('PKO 決賽桌 BB 持 55，區分 SB 整段補盲與願意跟注全下的範圍',()=>{
  const ids=['return-17134-SB-C-R10','return-17142-SB-C-R17'];
  const {range,paragraphs}=passage('ft-prize-queen-two',ids[0]);
  assert.deepEqual(range.ids,ids);
  const calls=ids.map(id=>opposition(nodes[id],'55').find(a=>a.code==='C'));
  assert.ok(calls[0].weight>calls[1].weight&&calls[0].eq<calls[1].eq);
  for(const {eq} of calls)for(const text of [paragraphs.join(''),original('ft-prize-queen-two')]){
    assert.ok(text.includes((100*eq).toFixed(1)+'%'));
  }
  for(const [id,action] of [['ft-17134-SB-BB-C','R10'],['ft-17142-SB-BB-C','R17']]){
    assert.ok(paragraphs.join('').includes((100*frequency(id,'55',action)).toFixed(1)+'%'));
  }
});

// Compare EV of the competing choices at the same decision, not the
// frequency gap or the EV contrast against an unrelated fold.
const advantage=(id,h,first,other)=>{
  const n=nodes[id],row=n.hands[h];
  const ev=code=>row.ev[n.actions.findIndex(a=>a.code===code)];
  return ev(first)-ev(other);
};
const story=id=>[...finals,...bounties].find(l=>l.id===id).sections.flatMap(s=>s.paragraphs).join('');

test('20bb 盲戰，88 和 99 都常隔離到 3bb，選錯尺寸的代價很不同',()=>{
  const edge=h=>advantage('k3226-BB-limp',h,'R3','RAI');
  assert.ok(edge('88')>0&&edge('88')<.001&&edge('99')>.09);
  const text=story('core-pko-equal-blinds');
  assert.ok(text.includes(edge('88').toFixed(5)));
  assert.ok(text.includes(edge('99').toFixed(3)));
});

test('最後三桌 BB 的 99 高頻全下，相對平跟優勢極小，TT 則要避免只跟',()=>{
  const id='k12208-BB-HJ';
  const ninety=advantage(id,'99','R34','C');
  const tens=advantage(id,'TT','R10','C');
  assert.ok(frequency(id,'99','R34')>.8&&Math.abs(ninety)<.0001);
  assert.ok(tens>.06);
  const text=story('endgame-table-pair-six');
  assert.ok(text.includes(ninety.toFixed(5)));
  assert.ok(text.includes(tens.toFixed(3)));
});

test('BTN 只跟小盲 10bb 和面對 BB 再推 15bb 是兩個不同的決定',()=>{
  const id='course-ft15-cold-btn';
  const p=cards=>conditionalReply('cold-17636-BTN-SB','R10',id,'C',cards);
  const six=p('6s6d'),ace=p('AsTd');
  assert.ok(six>ace);
  assert.equal(frequency('cold-17636-BTN-back','A7o','C'),1);
  assert.equal(frequency(id,'A7o','F'),1);
  const {paragraphs}=passage('core-final-squeeze',id);
  for(const rate of [six,ace]){
    for(const text of [original('third-final-short-side'),paragraphs.join('')]){
      assert.ok(text.includes((rate*100).toFixed(1)+'%'));
    }
  }
});

test('BB 推到 34bb 能否一次打掉兩家，分開核對 SB 平跟或 3bet 的組合',()=>{
  const article='core-final-squeeze';
  for(const line of ['sq','cold']){
    const base='course-ft34-'+line;
    const rates=['KsQs','QsJs'].map(h=>jointFolds(base+'-btn',base+'-sb',h));
    assert.equal(rates[0]>rates[1],line==='cold');
    for(const text of [story(article),original(article)])for(const r of rates)assert.ok(text.includes((100*r).toFixed(1)+'%'));
  }
});

test('BB 冷 4b 到 12bb 或 30bb，兩家都棄牌的機率要先移除 BB 手牌',()=>{
  const article='third-final-even-queen',base='course-ft30-cold-';
  for(const [cards,size] of [['AsQd','12'],['KsQs','jam']]){
    const both=jointFolds(base+'co-'+size,base+'sb-'+size,cards);
    for(const text of [story(article),original(article)])assert.ok(text.includes((100*both).toFixed(1)+'%'));
  }
});

test('200 人賽 CO 和 BTN 開池，BB 的平跟比例要對到自己的獎金表',()=>{
  const article='core-final-cross-position';
  for(const pos of ['co','btn']){
    const id='course-ft200-'+pos+'-bb';
    const flat=nodes[id].actions.find(a=>a.code==='C').freq;
    for(const text of [story(article),original(article)])assert.ok(text.includes((100*flat).toFixed(1)+'%'));
  }
});

const replies=[
  ['bounty-co-pairs','LJ','p25-BB-LJ','R7.5','course-p25-BB-LJ-R7p5'],
  ['core-pko-equal-blinds','SB','k3226-BB-limp','R3','course-pko20-limp-3'],
  ['core-pko-equal-blinds','SB','k3226-BB-limp','RAI','course-pko20-limp-jam'],
  ['ko-equal-iso','SB','k3185-BB-limp','R3.5','course-pko30-limp-3p5'],
  ['core-final-squeeze','BTN','cold-17636-BTN-BB','R15','course-ft15-cold-btn'],
  ['core-final-squeeze','BTN','cold-17657-BTN-BB','R34','course-ft34-cold-btn'],
  ['core-final-squeeze','SB','cold-17657-BTN-BB','R34-F','course-ft34-cold-sb'],
  ['third-final-even-queen','CO','cold-17658-CO-BB','R30','course-ft30-cold-co-jam'],
  ['third-final-even-queen','SB','cold-17658-CO-BB','R30-F','course-ft30-cold-sb-jam'],
  ['third-final-even-queen','CO','cold-17658-CO-BB','R12','course-ft30-cold-co-12'],
  ['third-final-even-queen','SB','cold-17658-CO-BB','R12-F','course-ft30-cold-sb-12'],
  ['third-final-even-queen','BB','course-ft30-cold-sb-12','R30','course-ft30-cold-bb-30'],
  ['compact-field-tens-ace','LJ','k3254-BB-LJ','R11.02','course-pko100-lj-11'],
  ['compact-field-tens-ace','HJ','k3254-BB-HJ','R11.02','course-pko100-hj-11'],
  ['compact-field-thirds','CO','k3226-BB-CO','RAI','course-pko20-co-jam'],
  ['endgame-table-pair-six','HJ','k12208-BB-HJ','R10','course-pko-t3-hj-10'],
  ['endgame-table-pair-six','HJ','k12208-BB-HJ','R34','course-pko-t3-hj-34'],
  ['endgame-table-pair-six','CO','k17138-BB-CO','R6','course-pko-ft-co-6'],
  ['endgame-table-pair-six','CO','k17138-BB-CO','R24','course-pko-ft-co-24'],
  ['ft-prize-queen-two','SB','k17138-BB-SB','R34','course-pko-ft-sb-34'],
  ['core-final-cross-position','BB','ft-19254-CO','R2-F-F','course-ft200-co-bb'],
  ['core-final-cross-position','BB','ft-19254-BTN','R2-F','course-ft200-btn-bb'],
  ['core-pko-deep','BB','k3254-BTN-BB3','R28.86','course-pko100-bb-29'],
  ['early-prize-free-flop','SB','k9361-BB-limp','R3.25','course-pko75-limp-3p25'],
  ['early-prize-free-flop','SB','k11535-BB-limp','R3.25','course-pko50-limp-3p25'],
  ['core-final-squeeze','BTN','after17657-BTN-SB-flat-BB','R34','course-ft34-sq-btn'],
  ['core-final-squeeze','SB','after17657-BTN-SB-flat-BB','R34-F','course-ft34-sq-sb'],
];

test('賞金賽與決賽桌的回應圖沿用原桌，區分跟注、再加注與中間玩家棄牌',()=>{
  for(const [article,seat,prev,code,id] of replies){
    const {range}=passage(article,id);
    const parent=nodes[prev],reply=nodes[id];
    assert.equal(reply.actor,seat,id);
    assert.equal(reply.line[0],parent.line[0]+'-'+code,id);
    assert.equal(reply.mode,parent.mode,id);
    assert.equal(reply.stage,parent.stage,id);
    assert.deepEqual(reply.stacks,parent.stacks,id);
    assert.deepEqual(reply.bounties,parent.bounties,id);
    assert.ok(reply.hands[range.hand]?.reach>0,id);
  }
});

test('100bb BTN 4bet 到 28.86bb，被跟注後雙方還能用 71.14bb 打翻後',()=>{
  const id='course-pko100-bb-29';
  const {paragraphs}=passage('core-pko-deep',id);
  const bb=nodes[id],path=bb.line[0].split('-');
  const bet=Number(path.at(-1).slice(1)),prior=Number(path.at(-2).slice(1));
  const cost=bet-prior,pot=cost+bb.pot;
  assert.equal(bb.actor,'BB');
  for(const v of [cost,pot,bb.stacks.at(-1)-bet])assert.ok(paragraphs.join('').includes(v.toFixed(2)+'bb'));
});

test('LJ 六組 99 全開池，只有部分會平跟 BB 的 7.5bb',()=>{
  const id='course-p25-BB-LJ-R7p5';
  const {paragraphs}=passage('bounty-co-pairs',id);
  const n=nodes[id],f=frequency(id,'99','C');
  assert.equal(frequency(id,'99','F'),0);
  assert.equal(frequency(id,'ATo','F'),1);
  assert.equal(frequency(id,'ATs','C'),1);
  for(const text of [paragraphs.join(''),original('bounty-lj-ten')]){
    assert.ok(text.includes((f*n.hands['99'].reach).toFixed(2)+' 組'));
    assert.ok(text.includes((100*f).toFixed(2)+'%'));
  }
});

test('小盲的 98o 和 77 對 BB 兩種加注的繼續方式不同',()=>{
  const a='course-pko20-limp-3',b='course-pko20-limp-jam';
  const p=passage('core-pko-equal-blinds',a);
  assert.ok(p.range.ids.includes(b));
  assert.equal(frequency(a,'98o','C'),1);
  assert.equal(frequency(b,'98o','F'),1);
  assert.equal(frequency(b,'77','C'),1);
  for(const text of [p.paragraphs.join(''),original('compact-field-limp-pair')]){
    assert.ok(text.includes((nodes[a].hands['77'].reach*frequency(a,'77','C')).toFixed(2)+' 組'));
    assert.ok(text.includes((100*frequency(a,'88','RAI')).toFixed(1)+'%'));
  }
});

test('30bb 盲戰，SB 補盲再跟注會留下踢腳介於 A5 和 AJ 的 Ax',()=>{
  const id='course-pko30-limp-3p5',flat=frequency(id,'A8o','C');
  const text=passage('ko-equal-iso',id).paragraphs.join('');
  assert.ok(flat>.9);
  assert.ok(frequency(id,'33','RAI')>.75&&frequency(id,'44','C')>.99);
  for(const s of [text,original('ko-equal-iso')])assert.ok(s.includes((100*flat).toFixed(1)+'%'));
});

test('全桌 30bb，小盲加到 6bb 的小 A 在 CO 棄牌後都不跟冷 4b 全下',()=>{
  const id='course-ft30-cold-sb-jam';
  const small=Array.from('23456789',k=>'A'+k+'o');
  const sum=small.reduce((s,h)=>s+nodes[id].hands[h].reach,0);
  assert.ok(small.every(h=>frequency(id,h,'F')===1));
  const {paragraphs}=passage('third-final-even-queen',id);
  assert.ok(paragraphs.join('').includes((100*frequency('course-ft30-cold-sb-12','A5o','R30')).toFixed(1)+'%'));
  assert.ok(story('third-final-even-queen').includes(sum.toFixed(1)+' 組'));
  assert.ok(original('third-final-even-queen').includes(sum.toFixed(2)+' 組'));
});

test('BB 選 12bb 時有六組 AA，CO 的 QQ 只會減少 AQo，先核對兩種尺寸實際回應',()=>{
  const first='course-ft30-cold-co-12',jam='course-ft30-cold-co-jam';
  const reaction='course-ft30-cold-sb-12';
  assert.ok(frequency(first,'QQ','F')>.99);
  assert.ok(frequency(jam,'QQ','C')>.4);
  assert.ok(frequency(first,'JJ','R30')>.35&&advantage(first,'JJ','R30','F')<-.17);
  const back='course-ft30-cold-bb-30';
  const {paragraphs}=passage('third-final-even-queen',back);
  assert.ok(paragraphs.join('').includes((100*frequency(back,'AQo','F')).toFixed(1)+'%'));
  assert.equal(frequency(back,'AA','C'),1);
  assert.ok(frequency(reaction,'A5o','R30')>.35);
  const id='third-final-even-queen';
  for(const q of [frequency(jam,'QQ','C'),frequency(reaction,'A5o','R30')]){
    for(const text of [story(id),original(id)])assert.ok(text.includes((100*q).toFixed(1)+'%'));
  }
});

test('同樣加到 11.02bb，BB 拿 AQo 只有九種 KQo 能平跟',()=>{
  const a='course-pko100-lj-11',b='course-pko100-hj-11';
  const id='compact-field-tens-ace',p=passage(id,b);
  assert.ok(p.range.ids.includes(a));
  assert.equal(frequency(b,'A9o','F'),1);
  for(const k of [a,b]){
    const f=frequency(k,'KQo','C'),combos=nodes[k].hands.KQo.reach*9/12*f;
    assert.ok(p.paragraphs.join('').includes(combos.toFixed(2)+' 組'));
    assert.ok(original(id).includes((100*f).toFixed(1)+'%'));
  }
});

test('PKO 20bb 對手跟注率相近，55 只有 BTN 願意跟，KTo 和 KTs 也不同',()=>{
  const co='course-pko20-co-jam',id='compact-field-thirds',btn='k3226-BTN-BB3-jam';
  const {range}=passage(id,co);
  for(const n of ['course-pko-hj-bb-20',co,btn]){
    assert.ok(range.ids.includes(n));
    assert.equal(Math.round(nodes[n].actions.find(a=>a.code==='C').freq*100),28);
  }
  assert.equal(frequency(co,'55','C'),0);
  assert.equal(frequency(co,'KTo','C'),0);
  assert.equal(frequency(co,'AQo','C'),1);
  assert.ok(story(id).includes((100*frequency(co,'ATo','C')).toFixed()+'%'));
  assert.ok(original(id).includes((100*frequency(btn,'55','C')).toFixed()+'%'));
  assert.ok(original('compact-field-ten-nine').includes((100*frequency(co,'KTs','C')).toFixed()+'%'));
});

test('PKO 三桌與決賽桌，區分有開池、願意平跟和願意推的較小對子',()=>{
  const id='endgame-table-pair-six';
  const a='course-pko-t3-hj-10',b='course-pko-t3-hj-34',c='course-pko-ft-co-6',d='course-pko-ft-co-24';
  const h=passage(id,a),k=passage(id,c),s=original('endgame-table-nines');
  assert.deepEqual(h.range.ids,[a,b]);
  assert.deepEqual(k.range.ids,[c,d]);
  for(const n of [a,b])assert.equal(frequency(n,'98s','F'),1);
  assert.equal(frequency(b,'T9s','F'),1);
  assert.ok(s.includes((2*frequency(a,'T9s','C')).toFixed(2)+' 組'));
  assert.ok(h.paragraphs.join('').includes((100*frequency(a,'55','R34')).toFixed()+'%'));
  assert.ok(h.paragraphs.join('').includes((100*frequency(b,'66','C')).toFixed(1)+'%'));
  assert.ok(frequency(c,'66','C')>.99&&frequency(d,'66','C')===0);
  for(const t of [k.paragraphs.join(''),original('final-reply-five')])assert.ok(t.includes((100*frequency(d,'77','C')).toFixed(1)+'%'));
});

test('小盲開到 5bb，AJo 推 34bb 能向 ATo 拿價值，不能把 A9o 一起算進來',()=>{
  const id='course-pko-ft-sb-34',n=nodes[id];
  const section=passage('ft-prize-queen-two',id);
  const call=n.hands.ATo.reach*9/12*frequency(id,'ATo','C');
  for(const h of ['A9o','KQo'])assert.equal(frequency(id,h,'C'),0);
  assert.equal(frequency(id,'ATo','C'),1);
  for(const text of [section.paragraphs.join(''),original('ft-prize-kings')]){
    assert.ok(text.includes(call.toFixed(2)+' 組'));
    assert.ok(text.includes(34-5+'bb'));
  }
});

test('100bb 大盲會棄 KQo，卻願意拿 KQs 跟注全下',()=>{
  const jam='course-pko-bb-100',raised='course-pko100-bb-29';
  assert.ok(frequency(jam,'KQo','C')<.001);
  assert.equal(frequency(jam,'KQs','C'),1);
  assert.equal(frequency(raised,'KQo','C'),1);
  assert.ok(original('core-pko-deep').includes('KQo'));
  assert.ok(passage('core-pko-deep',raised).paragraphs.join('').includes((100*frequency(raised,'KQs','C')).toFixed()+'%'));
});

test('SB 已先 limp 的 44 在剩 500 人時推得稍少，實際組數卻更多',()=>{
  const id='early-prize-free-flop',a='course-pko75-limp-3p25',b='course-pko50-limp-3p25',c='bp25-C-R3.25';
  const {range,paragraphs}=passage(id,a);
  assert.deepEqual(range.ids,[a,b,c]);
  const shoves=n=>nodes[n].hands['44'].reach*frequency(n,'44','R34');
  assert.ok(frequency(a,'44','R34')>frequency(b,'44','R34')&&shoves(a)<shoves(b));
  for(const n of [a,b,c]){
    assert.equal(frequency(n,'A4s','C'),1);
    assert.ok(paragraphs.join('').includes(nodes[n].hands.A4s.reach.toFixed(2)));
    if(n!==c)for(const t of [paragraphs.join(''),original(id)])assert.ok(t.includes(shoves(n).toFixed(2)+' 組'));
  }
});

test('CO 面對 BTN 推 20bb，兩盲都棄牌以後只看這次的跟注決定',()=>{
  const id='course-invite-11969-CO',n=nodes[id];
  const {range}=passage('core-pko-bubble',id);
  const prev=nodes['cold-11969-CO-BTN'];
  assert.ok(range.ids.includes('cold-11969-CO-BTN'));
  assert.equal(n.actor,'CO');
  assert.equal(n.line[0],prev.line[0]+'-R20-F-F');
  assert.deepEqual(n.stacks,prev.stacks);
  assert.deepEqual(n.bounties,prev.bounties);
  assert.equal(range.hand,'KJo');
  assert.ok(n.hands.KJo.reach>0);
  const small='cold-11969-cold-CO',blind='cold-11969-CO-back';
  assert.equal(nodes[small].line[0],prev.line[0]+'-R4.5-F-F');
  for(const k of [small,blind]){
    assert.ok(range.ids.includes(k));
    assert.ok(frequency(k,'KJo','C')>.999);
    assert.equal(nodes[k].hands.KJo.reach,n.hands.KJo.reach);
  }
  assert.equal(frequency(id,'KJo','C'),0);
  for(const h of ['KJs','KQo'])assert.equal(frequency(id,h,'C'),1);
  assert.equal(frequency(id,'QJo','C'),0);
  const sample=source('core-pko-bubble').sections.find(s=>s.chart?.unit===' 組');
  assert.ok(sample.title.includes('10bb')&&sample.chart.title.includes('10bb'));
  for(const t of [story('core-pko-bubble'),original('core-pko-bubble')]){
    assert.ok(t.includes((nodes[small].pot+4.5-2)+'bb'));
    assert.ok(t.includes((-advantage(id,'KJo','C','F')).toFixed(3)));
    assert.ok(t.includes(advantage(id,'KJs','C','F').toFixed(3)));
  }
});
test('CO 開池拿 KJo，換成 BTN 推 20bb，不能再用面對 SB 10bb 的價格',()=>{
  const id='course-invite-11969-CO',n=nodes[id];
  const {paragraphs}=passage('core-pko-bubble',id);
  const shove=nodes['cold-11969-CO-BTN'];
  const equity=opposition(shove,'KJo').find(a=>a.code==='R20').eq;
  const award=n.bounties[n.positions.indexOf('BTN')];
  const cost=20-2,pot=n.pot+cost;
  assert.equal(pot,42.5);
  const simplified=cost/(pot+award);
  const suited=opposition(shove,'KJs').find(a=>a.code==='R20').eq;
  assert.ok(equity<simplified&&suited>simplified);
  const small=opposition(shove,'KJo').find(a=>a.code==='R4.5').eq;
  assert.ok(small<equity);
  for(const text of [award+'bb',pot+'bb',...[small,equity,suited,simplified].map(x=>(100*x).toFixed(1)+'%')]){
    assert.ok(paragraphs.join('').includes(text),text);
  }
});
