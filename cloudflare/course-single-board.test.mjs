import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {replyEquity} from './study/reply-equity.js';
import {suitDecision} from './study/suit-decisions.js';
import {jointDeal} from './study/deal-mass.js';
import {supplement} from './study/course/supplement.js';

test('A74 彩虹面對照另一個開池位與兩個深度，四份解都從大盲過牌開始',()=>{
  const article=supplement.find(l=>l.id==='co-bb-a74-rainbow');
  const linked=article?.sections.flatMap(s=>s.range?.ids??[]);
  for(const [pos,depth] of [['CO',30],['UTG',30],['CO',50],['CO',20]]){
    const id='srp'+depth+'-'+pos.toLowerCase()+'-bb-As7d4h-X';
    const n=nodes[id];
    assert.equal(n?.actor,pos);
    assert.equal(n.line[1],'X');
    assert.equal(n.depth,depth);
    assert.equal(nodes[n.parent].actor,'BB');
    assert.equal(n.board,'As7d4h');
    assert.ok(linked?.includes(id),id);
    const [a,b]=jointDeal(id);
    assert.ok(Math.abs(a.equity+b.equity-1)<.00001,id);
  }
});

test('CO 的兩個下注尺寸分別用被跟注的 equity，不混入 BB 棄牌的權重',()=>{
  const key='srp30-co-bb-As7d4h-X';
  const guide=supplement.find(l=>l.id==='co-bb-a74-rainbow');
  const charts=guide?.sections.map(s=>s.chart?.rows).filter(Boolean)??[];
  const pairs=['AhKc','QsJs'].flatMap(c=>['1p9','4p75'].map(p=>{
    const r=replyEquity(key+'-vs-R'+p,c);
    assert.ok(r.call.equity<r.total.equity);
    return Math.round(r.call.equity*1000)/10;
  }));
  assert.ok(charts.some(rows=>JSON.stringify(rows.map(r=>r[1]))===JSON.stringify(pairs)));
  assert.equal(suitDecision(key,'AhKc').freq[4],.547);
  assert.equal(nodes['c30-BB-CO'].hands['77'].freq[1],0);
  assert.equal(nodes['c30-BB-UTG'].hands['77'].freq[1],1);
});

test('LJ 打第二槍的兩個尺寸各自對應大盲回應，翻牌 62s 沒有平跟到轉牌',()=>{
  const parent='c30-LJ-Ad6s2h9c-X';
  for(const code of ['R5.2','R7.9']){
    const id=parent+'-vs-'+code.replace('.','p');
    const n=nodes[id];
    assert.equal(n?.parent,parent);
    assert.equal(n.line[2],'X-'+code);
    assert.equal(n.actor,'BB');
    assert.equal(n.hands['62s'],undefined);
    assert.ok(n.hands.A2o.reach>0);
    assert.ok(suitDecision(id,'As2d'));
  }
});

test('A♠️2🔷 在 9☘️，較大的第二槍留下更少領先大盲的組合',async()=>{
  const {suitDecisions}=await import('./study/suit-decisions.js');
  const {handClass}=await import('./study/hand-classes.js');
  const k='c30-LJ-Ad6s2h9c-X';
  for(const [size,groups,share] of [['R5.2',4.4,.792],['R7.9',.03,.911]]){
    const index=nodes[k].actions.findIndex(a=>a.code===size);
    const mass=suitDecisions(k).filter(r=>!r.combo.includes('As')&&!r.combo.includes('2d'))
      .filter(r=>/^(AA|99|66|22|A[96][so])$/.test(handClass(r.combo)))
      .reduce((s,r)=>s+r.reach*r.freq[index],0);
    assert.equal(+mass.toFixed(2),groups);
    assert.equal(suitDecision(k+'-vs-'+size.replace('.','p'),'As2d').equity,share);
  }
});
