import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {classes,handFrequency} from './study/hand-classes.js';
import {opposition} from './study/opposition.js';
import {source} from './study/course/review-tools.js';
import {lessons as finals} from './study/course/final/index.js';
import {lessons as pko} from './study/course/pko/index.js';

const sectionText=s=>s.paragraphs.concat(s.chart?.insight).join(' ');
const finalSection=()=>finals.find(l=>l.id==='ft-last-chip').sections[5];

test('賞金賽舊牌例的試算只在缺逐手頻率時才需要範圍圖近似說明',()=>{
  const small=['t3316-SB','k3185-SB'];
  const examples=[
    ['ft-prize-suited',3,'k17128-BB-BTN4-jam'],
    ['core-pko-deep',3,'k3254-BB-BTN'],
    ['core-pko-effective',6,'k11587-BTN-BB3-jam'],
    ['ko-equal-thirty',3,'k3185-BTN-BB3-jam'],
    ['ko-equal-catch',2,'t3295-SB','k3226-SB'],
    ['ko-equal-iso',4,...small],
    ['ko-equal-fours',4,...small],
    ['ko-button-coverage',3,'k11969-BB-BTN-jam'],
    ['ko-big-blind-calls',3,'k11580-BTN'],
    ['ko-cutoff-pairs',3,'k12471-BB-CO-jam'],
    ['ko-cutoff-defence',3,'k9828-CO'],
    ['ko-cutoff-catch',3,'k9828-CO'],
  ];
  const obsolete=/(?:缺少|沒有|其餘|其他格|未列|部分牌|明細)[^。]*(?:範圍圖|近似)/;
  for(const [article,part,...ids] of examples){
    for(const id of ids){
      const n=nodes[id];
      const missing=classes.filter((h,i)=>n.mass[i]>0&&handFrequency(h,n.hands[h])?.length!==n.actions.length);
      assert.deepEqual(missing,[],id);
    }
    assert.doesNotMatch(sectionText(source(article).sections[part-1]),obsolete,article);
  }
  assert.doesNotMatch(sectionText(finalSection()),obsolete);
});

test('決賽桌 KJs 和 KJo 推 15bb，先分清直接收池與被跟注後的平均籌碼差',()=>{
  const n=nodes['k17128-BB-BTN4-jam'];
  const groups=h=>opposition(n,h).filter(a=>a.code==='C'||a.code==='F');
  const [fold,off]=groups('KJo'),[foldSuited,suited]=groups('KJs');
  assert.equal(fold.code,'F');
  assert.equal(fold.weight,foldSuited.weight);
  assert.equal(off.weight,suited.weight);
  assert.ok(suited.eq>off.eq);
  assert.equal(Math.round(n.actions[0].freq*100),46);
  assert.equal(+(fold.share*100).toFixed(1),49.5);
  for(const v of ['46%','49.5%'])assert.ok(sectionText(finalSection()).includes(v));
  const missing=opposition(nodes['k17128-BB-BTN'],'KJo').find(g=>g.code==='R5').weight-fold.weight-off.weight;
  assert.ok(missing>0&&missing<.07);
  const pot=n.pot+(n.stacks.at(-1)-5);
  assert.equal(pot,31.5);
  const extra=pot*(suited.eq-off.eq);
  assert.equal(+extra.toFixed(2),1.23);
  const s=source('ft-prize-suited').sections;
  assert.ok(sectionText(s[2]).includes('0.07 組'));
  for(const v of [off.weight,fold.weight])assert.ok(sectionText(s[2]).includes(v.toFixed(1)+' 組'));
  for(const section of [s[3],finalSection()])assert.ok(sectionText(section).includes(extra.toFixed(2)+'bb'));
  const lost=h=>groups(h)[0].blocked.reduce((a,b)=>a+b.w,0);
  for(const h of ['77','88'])assert.ok(sectionText(s[5]).includes(lost(h).toFixed(2)+' 組'));
  const value=(id,code)=>{
    const node=nodes[id];
    return node.hands.KJo.ev[node.actions.findIndex(a=>a.code===code)];
  };
  const early=value('k17128-BTN-BB3','C')-value('k17128-BTN-BB3','R15');
  const late=value('k17128-BTN-BB3-jam','F')-value('k17128-BTN-BB3-jam','C');
  assert.ok(early>0&&late>early*10);
});

test('PKO 30bb 大盲推 3bet，99 和 TT 只對 BTN 已開池又願意跟的牌計算',()=>{
  const n=nodes['k3185-BTN-BB3-jam'];
  const p=sectionText(source('ko-equal-thirty').sections[2]);
  for(const h of ['99','TT']){
    const {eq}=opposition(n,h).find(g=>g.code==='C');
    assert.ok(p.includes((100*eq).toFixed(1)+'%'));
  }
});

test('100bb 的 TT 先對完整 3bet 範圍，再只算 BB 願意跟全下的牌',()=>{
  const replyId='course-pko-bb-100',n=nodes[replyId];
  const before=opposition(nodes['k3254-BB-BTN'],'TT').find(g=>g.code==='R13.12');
  const [fold,call]=opposition(n,'TT');
  assert.ok(call.kept.some(h=>h.name==='88'&&h.w>5.8));
  assert.ok(fold.kept.some(h=>h.name==='AJo'&&h.w===12));
  assert.equal(+(before.weight-fold.weight-call.weight).toFixed(2),.19);
  const rates=[before,call].map(g=>(100*g.eq).toFixed(2)+'%');
  assert.deepEqual(rates,['59.80%','48.89%']);
  const detail=sectionText(source('core-pko-deep').sections[3]);
  const lesson=pko.find(l=>l.id==='core-pko-deep').sections.find(s=>s.range?.ids.includes(replyId));
  assert.doesNotMatch(detail,/沒有大盲面對/);
  for(const text of [detail,sectionText(lesson)])for(const r of rates)assert.ok(text.includes(r),r);
});

test('BB 用 AJo 加到 3.5bb，SB 的 A6 到 AT 有多少平跟、再加注和全下',()=>{
  const count=g=>g.kept.reduce((t,r)=>t+(/^A[6-9T][os]$/.test(r.name)?r.w:0),0);
  const replyId='course-pko30-limp-3p5',response=nodes[replyId];
  const detail=sectionText(source('ko-equal-iso').sections[5]);
  const lesson=pko.find(l=>l.id==='ko-equal-iso').sections.find(s=>s.range?.ids.includes(replyId));
  for(const hero of ['A5s','AJo']){
    const limped=count(opposition(nodes['k3185-SB'],hero).find(g=>g.code==='C'));
    const reply=opposition(response,hero);
    const weights=['C','R7','RAI'].map(code=>count(reply.find(g=>g.code===code)));
    assert.deepEqual(weights.map(w=>+w.toFixed(2)),[19.74,2.95,5.87]);
    const missing=limped-reply.reduce((t,a)=>t+count(a),0);
    assert.ok(missing>0&&missing<.02);
    for(const value of [limped,...weights])assert.ok(detail.includes(value.toFixed(2)+' 組'));
    assert.ok(detail.includes('0.02 組'));
    assert.ok(sectionText(lesson).includes(weights[0].toFixed(2)+' 組'));
  }
});

test('20bb 的 A7o 推到 30bb 就消失，改比較 A5s、A9s 碰到同樣的 77 和 88',()=>{
  const detail=sectionText(source('core-pko-wheel').sections[3]);
  const course=pko.find(l=>l.id==='core-pko-wheel').sections;
  const compare=course.at(-1).comparison;
  assert.deepEqual(compare?.columns,['','20bb','30bb']);
  assert.deepEqual(compare.rows.map(([h,values])=>[h,...values]),[
    ['A7o',.7087,0],['66',.9685,0],['77',1,.7107],['88',1,.9907],
  ]);
  const jam=(id,h)=>opposition(nodes[id],h).find(g=>g.code==='RAI').kept;
  for(const [hero,equity] of [['A5s',34.2],['A9s',45.9]]){
    const shallow=jam('k3226-BB-BTN',hero).find(h=>h.name==='A7o');
    assert.equal(+shallow.w.toFixed(2),6.38);
    assert.ok(detail.includes((100*shallow.eq).toFixed(1)+'%'));
    const deeper=jam('k3185-BB-BTN',hero);
    assert.equal(deeper.some(h=>/^A[678][so]$/.test(h.name)),false);
    const pairs=deeper.filter(h=>['77','88'].includes(h.name));
    const w=pairs.reduce((s,h)=>s+h.w,0);
    assert.equal(+w.toFixed(2),10.21);
    assert.equal(+(100*pairs.reduce((s,h)=>s+h.w*h.eq,0)/w).toFixed(1),equity);
    assert.ok(detail.includes(equity+'%'));
  }
  for(const text of [detail,sectionText(course.at(-1))])for(const note of ['A7o','10.21 組'])assert.ok(text.includes(note),note);
});
