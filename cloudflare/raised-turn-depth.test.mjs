import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {suitDecision} from './study/suit-decisions.js';
import {jointDeal} from './study/deal-mass.js';
import {fixedReply,answers} from './study/content/turn/turn-responses.js';
import {showdownRates} from './study/runout.js';
import {rangeData} from './study/course/range-data.js';
import {lessons} from './study/course/turn/index.js';

const find=id=>lessons.find(l=>l.id===id);
const panels=ids=>ids.flatMap(id=>find(id).sections.flatMap(s=>s.range?[s.range]:[]));
const mix=(id,hand,action)=>{
  const node=nodes[id];
  const row=hand.length===4?suitDecision(id,hand):node.hands[hand];
  const freq=row?.freq[node.actions.findIndex(a=>a.code===action)];
  assert.ok(Number.isFinite(freq),[id,hand,action].join(' '));
  return freq;
};
const near=(v,t,precision=.001)=>assert.ok(Math.abs(v-t)<precision,v+' ≠ '+t);
const shown=(ids,expected)=>{
  const tables=panels(ids);
  const rendered=tables.flatMap(table=>table.ids);
  for(const k of expected)assert.ok(rendered.includes(k),k);
  for(const table of tables.filter(table=>table.ids.some(k=>expected.includes(k)))){
    const {hand,spots}=rangeData(table);
    for(const s of spots)assert.ok(s.hands[s.example??hand],s.id+' '+hand);
  }
};

const ace='f100-co-btn-Ad6s2h';
const aceC=ace+'-vs-R4p45-C-9c',aceX=ace+'-X-X-9c';
const ace2=aceC+'-vs-R5p35',aceR=ace2+'-vs-R26p5';

test('4bet 底池轉 9，100bb 的 5.35bb 第二槍、4.45bb 延遲下注和兩條半池防守不能互換',()=>{
  const earlier='d80-CO-BTN-4',deeper='br-d100-CO-BTN-2-R8-F-F-R21';
  assert.deepEqual(nodes[earlier].line,nodes[deeper].line);
  assert.deepEqual([earlier,deeper].map(id=>mix(id,'AKs','C')),[.485,.99497]);
  const faced=[ace2,aceR,aceX+'-vs-R4p45',aceX+'-X-vs-R22p25',aceC+'-X-vs-R26p7'];
  shown(['turn-trap'],[aceC,aceC+'-X',aceX,aceX+'-X',...faced]);
  assert.equal(nodes[ace].parent,deeper);
  assert.deepEqual(faced.map(k=>nodes[k].actor),['BTN','CO','BTN','CO','CO']);
  assert.deepEqual(faced.map(k=>nodes[k].pot),[58.75,85.25,48.95,66.75,80.1]);
  assert.deepEqual(faced.map(k=>nodes[k].line[1]),['R4.45-C','R4.45-C','X-X','X-X','R4.45-C']);
});

test('BTN 加到 26.5bb 的 99 減少，要把 40.6bb 加回來再看，CO 的 AKs 卻更常跟注',()=>{
  const old='f80-co-btn-Ad6s2h-9c-B';
  const panel=find('turn-trap').sections.find(s=>s.range?.ids.includes(ace2));
  const rows=new Map(panel?.comparison?.rows);
  for(const key of ['99','66','55','77','AA']){
    const values=rows.get(key);
    assert.ok(values,key);
    for(const [i,id] of [old,ace2].entries()){
      near(values[i],1-mix(id,key,'F')-mix(id,key,'C'),.00003);
    }
  }
  near(mix(ace2,'99','R26.5'),.845);
  near(mix(ace2,'99','R40.6'),.152);
  near(mix(ace2,'AA','C'),.99);
  near(nodes[old].hands.AKs.reach,.707);
  near(nodes[ace2].hands.AKs.reach,1.066);
  near(mix(old+'-vs-R26p5','AKs','RAI'),.955);
  near(mix(aceR,'AKs','RAI'),.423);
  near(nodes[aceR].hands.AKs.ev[1]-nodes[aceR].hands.AKs.ev[2],.061);
});

test('CO 拿 K♠️K🔷 面對半池，100bb 要另外算一次 99 在所有帶 9 的組合裡占多少',()=>{
  const filtered=id=>jointDeal(id).find(p=>p.pos==='BTN').rows.filter(r=>!/Ks|Kd/.test(r.combo)&&r.key.includes('9'));
  const share=(key,expected)=>{
    const rows=filtered(key);
    const sum=rows=>rows.reduce((s,r)=>s+r.reach,0);
    near(sum(rows.filter(r=>r.key==='99'))/sum(rows),expected);
  };
  share(aceX+'-X-vs-R22p25',.396);
  share(aceC+'-X-vs-R26p7',.463);
  near(mix(aceC+'-X','98s','R26.7'),.424);
  near(mix(aceC+'-X-vs-R26p7','TT','F'),.8995);
  near(mix(aceC+'-X-vs-R26p7','KK','F'),.4076);
  const call=aceX+'-vs-R4p45';
  near(suitDecision(call,'8d7d').ev[1],12.972);
  near(suitDecision(call,'TsTh').ev[1],.948);
});


test('BTN 用 AKs 加注可向較弱頂對拿價值，與換到 CO 拿 AKs 再推是兩個決定',()=>{
  const old='f80-co-btn-Ad6s2h-9c-B-vs-R26p5';
  const panel=find('turn-trap').sections.find(s=>s.range?.ids.includes(aceR));
  const rows=new Map(panel?.comparison?.rows);
  for(const [key,values] of [['AJo',[.904,.972]],['ATo',[.905,.992]],['AKs',[.045,.577]]]){
    const displayed=rows.get(key);
    assert.ok(displayed,key);
    for(const [i,id] of [old,aceR].entries()){
      near(displayed[i],mix(id,key,'C'),.00001);
      near(displayed[i],values[i]);
    }
  }
  near(mix(aceC+'-X-vs-R26p7','88','F'),.999);
});


const weighted=(id,hand,code)=>{
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  const rows=answers(id,hand);
  const rates=showdownRates(n.board,hand,rows.map(r=>r.combo));
  const mass=rows.reduce((s,r)=>s+r.reach*r.freq[i],0);
  const equity=rows.reduce((s,r,j)=>s+r.reach*r.freq[i]*rates[j],0)/mass;
  const share=mass/rows.reduce((s,r)=>s+r.reach,0);
  return {share,equity};
};

test('A629 隔離加注，QQ 先向 76s、98s 拿價值，KK 過牌主要少了被反超的風險',()=>{
  const id='iso-Ad6s2h-X-vs-R2-C-9c-X-vs-R6';
  const panel=find('blind-turn-king-nine').sections.find(s=>s.range?.ids.includes(id));
  assert.equal(panel?.range.hand,'76s');
  assert.equal(nodes[id].actor,'SB');
  const rates=showdownRates(nodes[id].board,'QsQh',['7h6h','9d8d']);
  assert.deepEqual([...rates],[39/44,39/44]);
  for(const key of ['76s','98s'])near(mix(id,key,'C'),1);
  near(mix(id,'KJo','C'),.535);
  const qq=weighted(id,'QsQh','C'),kk=weighted(id,'KsKh','C');
  near(qq.share,.55644,.00001);
  near(qq.equity,.73833,.00001);
  near(kk.equity,.72704,.00001);
  near(fixedReply(id,'QsQh').call.equity,qq.equity,.00001);
  near(weighted(id,'QsQh','F').equity,.94878,.00001);
  near(weighted(id,'KsKh','F').equity,.98835,.00001);
  const prose=panel.paragraphs.join('');
  assert.match(prose,/76s.{0,8}98s/);
  assert.ok(prose.indexOf('76s')<prose.indexOf('K high'));
});

test('7659 的 QQ 打四分之一池，CO 的跟注與全下分開算，不能把面對全下的 equity 當作價值下注依據',()=>{
  const id='f80-co-btn-7d6c5c-9c-X-vs-R16p7';
  const panel=find('core-mixed-club-ten').sections.find(s=>s.range?.ids.includes(nodes[id].parent));
  assert.ok(panel?.range.ids.includes(id));
  const call=weighted(id,'QhQc','C'),raise=weighted(id,'QhQc','RAI');
  near(call.share,.20196,.00001);
  near(call.equity,.60363,.00001);
  near(raise.share,.42729,.00001);
  near(raise.equity,.4061,.00001);
  near(mix(id,'K9s','C'),.39377);
  assert.equal(mix(id,'T9s','C'),1);
  assert.equal(nodes[id].pot,83.4);
  near((47.9-16.7)/162.5,.192);
  assert.match(panel.paragraphs.join(''),/K9s.{0,28}T9s|T9s.{0,28}K9s/);
});


const hjThree='three50-hj-btn-7d6c5c';
const hjB=hjThree+'-X-vs-R4p1-C-9c',hjX=hjThree+'-X-X-9c';

test('50bb HJ 跟 3bet，翻牌跟注和雙過分開，不能照抄 30bb 的領打全下',()=>{
  const delayed=hjX+'-X-vs-R4p1',second=hjB+'-X-vs-R6p1';
  shown(['hijack-turn-jam','turn-price-reraised-club'],[hjB,hjB+'-X',second,hjX,hjX+'-X',delayed,hjX+'-vs-R4p1']);
  assert.deepEqual([hjB,hjX].map(id=>nodes[id].pot),[24.5,16.3]);
  assert.deepEqual([delayed,second].map(id=>nodes[id].line[1]),['X-X','X-R4.1-C']);
  assert.equal(nodes[hjB].actions.find(a=>a.code==='RAI')?.freq??0,0);
  near(nodes[hjB].actions.find(a=>a.code==='R9.8').freq,.16238);
  assert.ok(!nodes[hjB+'-vs-RAI']);
});

test('30bb 7659 拿 J♠️J☘️ 全下，較弱頂對跟、部分更強超對棄牌，還有保護',()=>{
  const id='c30-BB3-7d6c5c-B-C-9c-vs-RAI';
  const r=weighted(id,'JsJc','C');
  near(r.equity,.3661);
  near(r.share,.7255);
  near(mix(id,'QQ','F'),.4566);
  for(const key of ['K9s','T9s'])near(mix(id,key,'C'),1);
  const section=find('core-turn-barrel-three').sections.find(s=>s.chart?.rows?.some(([k,v])=>k.includes('JJ')&&v<.4));
  assert.ok(section?.paragraphs.some(p=>p.includes('K9s')&&p.includes('T9s')));
});


test('7659 剩一倍半底池，K 高同花要提早拿價值，防守方還能把加注拆成兩街',()=>{
  const old='hj3-7d6c5c-X-vs-R3p8-C-9c';
  const panel=find('hijack-turn-jam').sections.find(s=>s.range?.ids.includes(hjB));
  const after=hjB+'-X-vs-R6p1';
  assert.ok(panel?.comparison);
  const [a,b]=panel.comparison.rows.map(([,values])=>values);
  near(a[0],.2022);
  near(b[0],.2112);
  near(a[1],.0279);
  near(b[1],.1624);
  near(a[2],.1423);
  assert.equal(b[2],0);
  near(mix(old+'-X','Kc7c','X'),.929);
  near(mix(hjB+'-X','Kc7c','R6.1'),.999);
  assert.equal(mix(after,'Th8h','C'),1);
  assert.equal(mix(after,'6h6d','R18.2'),1);
  near(weighted(after,'Kc7c','C').equity,.9357);
  near(weighted(after,'Kc7c','C').share,.4862);
});

test('HJ 翻牌過牌跟注後，AT 兩桌面對全下能否跟注的結論相反；延遲下注的 A9 則換尺寸',()=>{
  const delayed=hjX+'-X',second=hjB+'-X';
  const allIn=weighted(second+'-vs-R6p1','AdTc','RAI');
  near(allIn.share,.0437);
  near(allIn.equity,.2835);
  assert.ok(allIn.equity<32.9/102.5);
  near(mix(second,'AdTc','X'),.948);
  near(mix(delayed,'Ah9d','R8.15'),.825);
  near(mix(hjX+'-vs-R4p1','QdQc','R12.2'),.996);
  near(mix(hjX+'-vs-R4p1','QsQh','C'),.923);
  const panel=find('turn-price-reraised-club').sections.find(s=>s.range?.ids.includes(delayed));
  assert.ok(panel?.paragraphs.some(p=>p.includes('8.15bb')));
});


test('盲戰頂對下注有較弱踢腳可跟，與同樣打半池但被跟只剩三成的 QT 分開看',()=>{
  const id='iso-7d6c5c-X-X-9c-X-vs-R4';
  const panel=find('core-turn-check-blinds').sections.find(s=>s.range?.ids.includes(id));
  near(weighted(id,'Ad9d','C').equity,.5845);
  near(weighted(id,'QcTh','C').equity,.30,.005);
  near(mix(id,'Q9s','C'),.9584);
  near(mix(id,'J9s','C'),.999);
  const sample=panel.paragraphs.find(p=>p.includes('J9s')&&p.includes('Q9s'));
  assert.ok(sample);
});

test('A629 的 K9 收到較弱聽牌跟注，不表示被跟時整體領先',()=>{
  const id='c30-BTN-Ad6s2h9c-X-vs-R7p9-vs-R16p25-vs-RAI',hero='Kh9h';
  const rows=answers(id,hero).filter(r=>/^8.7/.test(r.combo));
  const rates=showdownRates(nodes[id].board,hero,rows.map(r=>r.combo));
  assert.ok(rows.length>0&&[...rates].every(x=>x===36/44));
  const {share,equity}=weighted(id,hero,'C');
  near(share,.7917);
  near(equity,.1649);
  const pot=nodes[nodes[id].parent].pot;
  near((1-share)*pot+share*(61.5*equity-18.1),.71,.005);
  const panel=lessons.flatMap(l=>l.sections).find(s=>s.range?.ids.includes(id));
  assert.ok(panel.paragraphs.some(p=>p.includes('16.5%')&&p.includes('87')));
});


const wet='f100-co-btn-7d6c5c';
const wetFlop=wet+'-vs-R11p1';
const wetC=wetFlop+'-C-9c',wetX=wet+'-X-X-9c';

test('100bb 4bet 低連張，確認同一位 CO 打 11.1bb、跟注以後底池相同，區分兩種全下價格',()=>{
  const faces=[wetC+'-vs-RAI',wetC+'-X-vs-R16p7',wetX+'-vs-R22p25',wetX+'-X-vs-R11p1'];
  shown(['core-mixed-club-ten'],[wetFlop,wetC,wetC+'-X',wetX,wetX+'-X',...faces]);
  assert.deepEqual(faces.map(id=>nodes[id].actor),['BTN','CO','BTN','CO']);
  assert.deepEqual(faces.map(id=>nodes[id].pot),[134.6,83.4,66.75,55.6]);
  const old='f80-co-btn-7d6c5c-9c';
  assert.equal(nodes[wetC].pot,nodes[old].pot);
  const call=(id,r)=>nodes[r].pot-nodes[id].pot;
  near(call(old,old+'-B'),47.9);
  near(call(wetC,faces[0]),67.9);
});


const high='three50-hj-btn-Ad6s2h';
const highX=high+'-X-X-9c',highB=high+'-X-vs-R1p65-C-9c';

test('HJ 對 BTN，A62 轉 9 的 50bb 對照，領打降到零，翻牌雙過後仍能 probe',()=>{
  const faces=[highB+'-X-vs-R4p9',highX+'-vs-R8p15',highX+'-X-vs-R4p1'];
  shown(['hijack-turn-queen-high','turn-price-reraised-small-raise'],[highB,highB+'-X',highX,highX+'-X',...faces]);
  assert.deepEqual(faces.map(k=>nodes[k].actor),['HJ','BTN','HJ']);
  assert.deepEqual(faces.map(k=>nodes[k].pot),[24.5,24.45,20.4]);
  assert.equal(nodes[highB].actions.find(a=>a.code==='X').freq,1);
  near(nodes[highX].actions.find(a=>a.code==='X').freq,.7481);
  near(mix(highX,'8h7h','R12.2')+mix(highX,'8h7h','R16.3'),.999);
  near(mix(highX,'QdTd','X'),.992);
  near(mix(highX,'66','R16.3'),.694);
  near(mix(highX,'99','X'),.864);
  near(mix(faces[0],'66','R21.05'),.995);
  near(mix(faces[0],'99','C'),.802);
  near(mix(faces[2],'Kd6d','C'),.988);
});


test('4bet pot，100bb CO 推回來，BTN 手裡有沒有 Q 梅花決定 51.2bb 能不能跟',()=>{
  const id=wetC+'-X-vs-R16p7';
  const plain=weighted(id,'QsQh','RAI'),club=weighted(id,'QhQc','RAI');
  const called=weighted(id,'QhQc','C');
  const threshold=(67.9-16.7)/(66.7+67.9*2);
  near(called.share,.5641);
  near(called.equity,.5449);
  near(club.share,.1889);
  near(club.equity,.3257);
  near(plain.equity,.2423);
  assert.ok(club.equity>threshold&&plain.equity<threshold);
  near(mix(id,'K9s','C'),.9598);
  near(mix(id,'KK','C'),.7493);
  near(mix(wetC+'-X','QsQh','X'),.739);
  near(mix(wetC+'-X','QhQc','R16.7'),.939);
  const panel=find('core-mixed-club-ten').sections.find(s=>s.range?.ids.includes(id));
  assert.ok(panel?.paragraphs.some(p=>p.includes('51.2bb')&&p.includes('25.3%')));
});

test('雙過後 AA 面對半池，100bb 直接推的頻率大減，帶梅花的 QQ 對四分之一池仍然加注',()=>{
  near(mix(wetX+'-vs-R22p25','AsAh','RAI'),.305);
  near(mix(wetX+'-vs-R22p25','AsAc','C'),.995);
  near(mix(wetX+'-X-vs-R11p1','QhQc','RAI'),.51);
  near(mix(wetX+'-X-vs-R11p1','QhQc','R33.1'),.34);
  near(mix(wetX+'-X-vs-R11p1','QsQh','C'),.982);
  near(mix(wetFlop,'TT','C'),.5388);
  near(mix(wetFlop,'99','C'),.3017);
  const shove=wetC+'-vs-RAI';
  near(mix(shove,'Qd9d','F'),.989);
  near(mix(shove,'Kd9d','C'),.989);
  near(suitDecision(shove,'Qd9d').ev[1],-.893);
  near(suitDecision(shove,'Kd9d').ev[1],.728);
});

test('50bb A62 第二槍，JJ 可向 TT、K6s、98s 收費；暗三條擋到的 9x 不同',()=>{
  const id=highB+'-X-vs-R4p9';
  for(const key of ['TT','K6s','98s'])assert.ok(mix(id,key,'C')>.99);
  const called=weighted(id,'JsJh','C');
  near(called.share,.52536);
  near(called.equity,.60604);
  const rows=jointDeal(id).find(p=>p.pos==='BTN').rows.filter(r=>/K9|T9/.test(r.key));
  const possible=key=>rows.filter(r=>!key.includes(r.combo.slice(0,2))&&!key.includes(r.combo.slice(2)))
    .reduce((s,r)=>s+r.reach,0);
  near(possible('6h6d'),.3997);
  near(possible('9h9d'),.0997);
  const panel=find('turn-price-reraised-small-raise').sections.find(s=>s.range?.ids.includes(id));
  assert.ok(panel?.paragraphs.some(p=>p.includes('0.40 組')&&p.includes('0.10 組')));
});


const deeperBB='three50-btn-bb-7d6c5c',shallowBB='c30-BB3-7d6c5c';
const deepFlop=deeperBB+'-vs-R5p3',deepBarrel=deepFlop+'-C-9c';
const half=deepBarrel+'-vs-R15p85',all=deepBarrel+'-vs-RAI';

test('BTN 對 BB 3bet，TT 的 50bb 翻前跟注較少，轉牌反而留下更多',()=>{
  const both=['c30-BB-BTN','c50-BB-BTN','c30-BTN-BB3','d50-BTN-BB-3'];
  shown(['core-mixed-flop'],[...both,deeperBB,deepFlop]);
  near(mix(both[0],'66','RAI'),1);
  near(mix(both[1],'66','R9.8'),.91);
  near(mix(both[1],'88','RAI'),.865);
  near(mix(both[2],'TT','C'),1);
  near(mix(both[3],'TT','C'),.14);
  near(mix(shallowBB+'-B','TT','C'),.057);
  near(mix(deepFlop,'TT','C'),.983);
  const left=(id,seat,key)=>jointDeal(id).find(r=>r.pos===seat).rows
    .filter(r=>r.key===key).reduce((s,r)=>s+r.reach,0);
  near(left(shallowBB+'-B-C-9c','BTN','TT'),.342);
  near(left(deepBarrel,'BTN','TT'),.826);
  near(left(deepBarrel,'BB','66'),1.361);
  near(left(deepBarrel,'BB','99'),0);
  near(left(deepBarrel,'BTN','99'),0);
});

test('50bb BB 的 7659 半池與全下，JJ 只剩很小的翻牌下注權重，AA 對 KTo 還能多拿價值',()=>{
  shown(['core-turn-barrel-three'],[deepBarrel,half,half+'-vs-RAI',all]);
  assert.deepEqual([deepBarrel,half,half+'-vs-RAI',all].map(id=>nodes[id].pot),[31.7,47.55,82.45,66.6]);
  near(mix(deeperBB,'JsJc','R10.55'),.966);
  near(mix(deeperBB,'JsJc','R5.3'),.017);
  near(mix(deepBarrel,'AsAc','R15.85'),1);
  near(mix(half,'KTo','C'),.9505);
  near(mix(all,'KTo','C'),.1471);
  near(mix(all,'ThTd','C'),1);
  near(mix(half+'-vs-RAI','AsAc','C'),1);
  const called=weighted(half,'AsAc','C'),pushed=weighted(half,'AsAc','RAI');
  near(called.share,.4522);
  near(called.equity,.6394);
  near(pushed.equity,.4964);
  near(weighted(all,'AsAc','C').equity,.4998);
  near(suitDecision(half+'-vs-RAI','AsAc').ev[1],31.329);
});


const highProbe=highX+'-vs-R12p2',highFull=highX+'-vs-R16p3',highHalf=highB+'-X-vs-R9p8';
const lowLead=hjB+'-vs-R9p8',lowDelay=hjX+'-X-vs-R8p15';

test('HJ 3bet 底池，50bb 轉牌兩種大注和兩種翻牌打法，防守方與下注者必須對應',()=>{
  const ids=[highProbe,highFull,highHalf,lowLead,lowDelay];
  shown(['hijack-turn-queen-high','turn-price-reraised-small-raise','hijack-turn-jam','turn-price-reraised-club'],ids);
  assert.deepEqual(ids.map(k=>nodes[k].actor),['BTN','BTN','HJ','BTN','HJ']);
  assert.deepEqual(ids.map(k=>nodes[k].pot),[28.5,32.6,29.4,34.3,24.45]);
  assert.deepEqual(ids.map(k=>nodes[k].line.slice(1)),[
    ['X-X','R12.2'],['X-X','R16.3'],['X-R1.65-C','X-R9.8'],['X-R4.1-C','R9.8'],['X-X','X-R8.15']
  ]);
});


test('A629 滿池 66 被跟時的勝率、QQ 阻擋 AQ 的差異，以及 JJ 半池打掉小對的代價',()=>{
  near(mix(highProbe,'KK','C'),.3722);
  near(mix(highFull,'KK','C'),.1259);
  near(mix(highFull,'QQ','C'),.8869);
  near(mix(highFull,'JJ','C'),.9651);
  const after=weighted(highFull,'6h6d','C');
  near(after.share,.48893);
  near(after.equity,.80893);
  const hands=jointDeal(highFull).find(p=>p.pos==='HJ').rows;
  const mass=(hold,key)=>hands.filter(r=>r.key.startsWith(key)&&!hold.includes(r.combo.slice(0,2))&&!hold.includes(r.combo.slice(2)))
    .reduce((s,r)=>s+r.reach,0);
  near(mass('KsKd','AQ'),2.132);
  near(mass('QsQd','AQ'),.936);
  near(mass('KsKd','AJ'),2.349);
  near(mass('JsJd','AJ'),1.311);
  near(mass('KsKd','AK'),0);
  near(mix(highHalf,'44','F'),.5946);
  near(mix(highHalf,'66','R22.75'),.9965);
  near(mix(highHalf,'TT','C'),.8753);
  const called=weighted(highHalf,'JsJh','C');
  near(called.share,.48258);
  near(called.equity,.49575);
  const section=find('hijack-turn-queen-high').sections.find(s=>s.range?.ids.includes(highFull));
  assert.ok(section?.paragraphs.some(p=>p.includes('2.13 組')&&p.includes('0.94 組')));
});

test('7659，50bb 的 A8 領打 9.8bb 向大對子收費，A9 延遲打半池則向弱 9x 拿價值',()=>{
  near(mix(lowLead,'AA','C'),.9968);
  near(mix(lowLead,'KK','C'),.9949);
  near(mix(lowLead,'JsJh','C'),1);
  near(mix(lowLead,'JsJc','RAI'),1);
  near(mix(lowDelay,'Q9s','C'),.9961);
  near(mix(lowDelay,'K9s','C'),1);
  near(mix(lowDelay,'J9s','C'),.9495);
  const lead=weighted(lowLead,'Ah8h','C'),delay=weighted(lowDelay,'Ah9d','C');
  near(lead.share,.63989);
  near(lead.equity,.70703);
  const over=weighted(lowLead,'Ah8h','RAI');
  near(over.equity,.7478);
  near(over.share,.0964);
  assert.ok(over.equity>29.2/102.5);
  near(delay.share,.36958);
  near(delay.equity,.57486);
  const leadText=find('hijack-turn-jam').sections.find(s=>s.range?.ids.includes(lowLead));
  assert.ok(leadText?.paragraphs.some(p=>p.includes('71%')&&p.includes('64%')));
});


test('大盲 50bb 翻牌打四分之一，轉牌改過牌後，BTN 的小注與四分之一池不能對調',()=>{
  const opener=deepBarrel+'-X',small=opener+'-vs-R3p15',larger=opener+'-vs-R7p9';
  shown(['seven-path-tenth'],[opener,small,larger]);
  near(mix(opener,'KdJd','R7.9'),.846);
  near(mix(small,'AsKs','F'),.142);
  near(mix(larger,'AsKs','F'),.765);
  near(weighted(small,'KdJd','F').share,.1231);
  near(weighted(larger,'KdJd','F').share,.2633);
  near(mix(half,'KcTh','C'),1);
  near(mix(all,'KcTh','F'),.752);
  assert.deepEqual([...showdownRates(nodes[half].board,'AsAc',['KcTh','KdTc'])],[41/44,41/44]);
});


test('7659 延遲下注，先固定 BTN 比較兩桌 A9o，再單看 HJ 的 Q9s 防守，不在同一比較欄混入另一家的空白 A9o',()=>{
  const figs=panels(['turn-price-reraised-club']);
  const sameSide=figs.find(f=>f.ids.includes(hjX+'-X')&&f.ids.includes('hj3-7d6c5c-X-X-9c-X'));
  const reply=figs.find(f=>f.ids.includes(lowDelay)&&f.ids.includes(hjX+'-X-vs-R4p1'));
  for(const [chart,key,seat] of [[sameSide,'A9o','BTN'],[reply,'Q9s','HJ']]){
    assert.ok(chart);
    assert.equal(chart.hand,key);
    assert.ok(chart.ids.every(k=>nodes[k].actor===seat&&nodes[k].hands[key]));
  }
  const call=weighted(hjX+'-X-vs-R4p1','Ah9d','C');
  near(call.share,.4420);
  near(call.equity,.6551);
  near(weighted('hj3-7d6c5c-X-X-9c-X-vs-R3p8','Ah9d','C').share,.37194);
});


test('TT 對同一張轉牌，跟全池以上仍能賺的差別在超對只剩 44%，也可用河牌公對反超兩對',()=>{
  const target=find('core-turn-barrel-three').sections.find(s=>s.range?.ids.includes(all)&&s.range.ids.includes(shallowBB+'-B-C-9c-vs-RAI'));
  assert.ok(target?.comparison);
  const data=new Map(target.comparison.rows);
  for(const [group,x,y] of [['JJ 以上',.7461,.4355],['96s、76s',0,.1949],['AJo、AQo、QJo',0,.1635]]){
    near(data.get(group)[0],x);
    near(data.get(group)[1],y);
  }
  assert.deepEqual([...showdownRates(nodes[all].board,'ThTd',['AsAd','9s6s','7s6s'])],[6/44,12/44,12/44]);
  near(suitDecision(all,'ThTd').ev[1],.945);
  assert.ok(17.3/61.5>.265&&34.9/101.5<.353);
});


const wetHalf=wetC+'-vs-R33p35';
test('100bb CO 打半池，BTN 面對 33.35bb 和直接全下是不同價格',()=>{
  shown(['core-mixed-club-ten'],[wetHalf]);
  assert.equal(nodes[wetHalf].actor,'BTN');
  assert.equal(nodes[wetHalf].pot,100.05);
  assert.equal(nodes[wetHalf].line[1],'R11.1-C');
  assert.equal(nodes[wetHalf].line[2],'R33.35');
  near(nodes[wetC].actions.find(x=>x.code==='R33.35').freq,.1104);
  near(mix(wetC,'AsAc','R33.35'),.388);
  near(mix(wetHalf,'T9s','C'),.7663);
  near(mix(wetHalf,'K9s','C'),.4616);
  near(mix(wetHalf,'QhQc','RAI'),.931);
  near(mix(wetHalf,'QsQh','F'),.98);
  const call=weighted(wetHalf,'AsAc','C'),shove=weighted(wetHalf,'AsAc','RAI');
  near(call.share,.13761);
  near(call.equity,.68085);
  near(shove.share,.44224);
  near(shove.equity,.45784);
  near((67.9-33.35)/202.5,.17062,.0001);
});


const deepBehind=deeperBB+'-X-vs-R5p3-C-9c',deepFree=deeperBB+'-X-X-9c';
const bbLead=deepBehind+'-vs-R12p7',bbShort=deepBehind+'-X-vs-R3p15',bbQuarter=deepBehind+'-X-vs-R7p9';

test('50bb 翻牌 BB 過牌跟注，轉牌的領打與 BTN 第二槍必須在相同底池、不同位置',()=>{
  const samples=[deepBehind,deepBehind+'-X',bbLead,bbShort,bbQuarter];
  shown(['seven-path-tenth','core-turn-barrel-three'],samples);
  assert.deepEqual(samples.map(k=>nodes[k].actor),['BB','BTN','BTN','BB','BB']);
  assert.deepEqual(samples.map(k=>nodes[k].pot),[31.7,31.7,44.4,34.85,39.6]);
  near(nodes[deepBehind].actions.find(a=>a.code==='R12.7').freq,.05515);
  near(nodes[deepBehind+'-X'].actions.find(a=>a.code==='R7.9').freq,.338214);
  near(mix(bbLead,'TT','C'),1);
  near(mix(bbLead,'Q9s','C'),1);
  near(mix(bbLead,'88','C'),1);
  near(mix(deepBehind,'AcKc','X'),1);
  near(mix(deepBehind,'AsAc','R12.7'),.152);
  near(mix(bbShort,'AsKs','F'),0);
  near(mix(bbQuarter,'AsKs','F'),.476);
  near(mix(deepBehind+'-X','8h8s','R7.9'),.69);
  near(mix(bbQuarter,'AsAc','C'),.98);
  const paid=weighted(bbLead,'AsAc','C'),called=weighted(bbQuarter,'8h8s','C');
  near(paid.equity,.5831);
  near(paid.share,.6210);
  near(called.equity,.74637);
  near(called.share,.53957);
  near(weighted(bbQuarter,'8h8s','RAI').equity,.67408);
  assert.deepEqual([...showdownRates(nodes[bbLead].board,'AcKc',['8h8s','8s8c'])],[1,43/44]);
  near(mix(deepBehind+'-X','8s8c','R7.9'),.999);
});


test('BB 翻牌只過 3.4%，雙過後 BB 的延遲 c-bet 要與 BTN 的下注分開看',()=>{
  const delayedBB=deepFree+'-vs-R2p1',laterBTN=deepFree+'-X-vs-R5p3';
  shown(['seven-path-tenth','core-mixed-flop'],[deepFree,deepFree+'-X',delayedBB,laterBTN]);
  assert.deepEqual([deepFree,deepFree+'-X',delayedBB,laterBTN].map(k=>nodes[k].pot),[21.1,21.1,23.2,26.4]);
  assert.deepEqual([delayedBB,laterBTN].map(k=>nodes[k].actor),['BTN','BB']);
  near(nodes[deeperBB].actions.find(a=>a.code==='X').freq,.034);
  near(nodes[deepFree].actions.find(a=>a.code==='R2.1').freq,.15838);
  near(mix(delayedBB,'98s','C'),1);
  near(mix(delayedBB,'Q8s','R10.45'),.9982);
  near(mix(delayedBB,'AsAc','R10.45'),.383);
  near(mix(laterBTN,'AsAh','C'),1);
  near(mix(laterBTN,'AhAc','R15.75'),.478);
  near(mix(laterBTN,'AhAc','R22.75'),.408);
  near(mix(deepFree+'-X','KcTh','R5.3'),.997);
  near(mix(deepFree+'-X','Qh8h','R5.3'),.884);
});


test('比較 98s 和 Q8s 留下的 AQ、KQ 高牌時，要把 A☘️Q☘️、K☘️Q☘️ 兩手同花扣掉',()=>{
  const id=deepFree+'-vs-R2p1';
  const cards=jointDeal(id).find(p=>p.pos==='BB').rows;
  const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);
  for(const [held,expected] of [['9h8h',.20654],['Qh8h',.15853]]){
    const legal=cards.filter(r=>!held.includes(r.combo.slice(0,2))&&!held.includes(r.combo.slice(2)));
    const q=legal.filter(r=>/^(AQ|KQ)/.test(r.key));
    assert.ok(q.some(r=>r.combo==='KcQc')&&q.some(r=>r.combo==='AcQc'));
    near(mass(q.filter(r=>r.combo[1]!=='c'||r.combo[3]!=='c'))/mass(legal),expected);
  }
  const panel=find('core-mixed-flop').sections.find(s=>s.range?.ids.includes(id));
  assert.ok(panel?.paragraphs.some(p=>p.includes('20.7%')&&p.includes('15.9%')));
});
