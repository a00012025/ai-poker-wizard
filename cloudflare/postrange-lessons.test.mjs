import test from 'node:test';
import assert from 'node:assert/strict';
import {postrangeLessons} from './study/content/flop/postrange-lessons.js';
import nodes from './study/data.js';
import equity from './study/equity.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};
import {actorChart,equityPath,lessonEquity} from './study/equity-lines.js';
import {gap} from './study/frequency.js';
import {boardText} from './study/notation.js';
import {showdownRates} from './study/runout.js';
import {suitDecision} from './study/suit-decisions.js';
import {replyEquity} from './study/reply-equity.js';
import {jointDeal} from './study/deal-mass.js';

const lesson=name=>postrangeLessons.find(l=>l.id==='postrange-'+name);
const values=name=>lesson(name).sections.map(s=>s.chart.rows.map(([,v])=>v));
const colors=name=>lesson(name).sections.map(s=>s.chart.colors);

test('listing titles does not materialise the precomputed chart combinations',async t=>{
  const id='c30-BTN-Ad6s2h6c-X',source=deals[id].players.BTN;
  const descriptor=Object.getOwnPropertyDescriptor(source,'rows');
  t.after(()=>Object.defineProperty(source,'rows',descriptor));
  let reads=0;
  Object.defineProperty(source,'rows',{get(){reads++;return descriptor.value;}});
  const {postrangeLessons:lessons}=await import('./study/content/flop/postrange-lessons.js?cold');
  const section=lessons.find(l=>l.id==='postrange-ace').sections.at(-1);
  assert.ok(section.chart.label);
  assert.equal(reads,0);
  const row=JSON.parse(descriptor.value).find(([combo])=>combo==='As5d');
  assert.equal(section.chart.rows.at(-1)[1],+(row[2]*100).toFixed(1));
});

test('each chapter opens the same new hand in the decision table and the acting seat’s equity chart',()=>{
  const examples=[
    ['connect','c30-BTN-Jh9d7c','BB','T8s','Ts8s'],
    ['spades','c30-BTN-Ks7s2s-XB','BB','T9s','Ts9s'],
    ['kicker','c50-BTN-Ad6s2h-XB','BB','K9o','Ks9d'],
    ['ace','c30-BTN-Ad6s2h6c','BB','K6o','Ks6d'],
    ['draw','c30-BB3-7d6c5c-B','BTN','Q8s','Qs8s'],
    ['reraise','xr-9c-X','BTN','K6s','Kd6d'],
    ['jacks','f80-co-btn-Ad6s2h','CO','JJ','JsJh'],
  ];
  assert.equal(postrangeLessons.length,examples.length);
  const notes=new Set();
  for(const [name,id,seat,hand,combo] of examples){
    const article=lesson(name);
    assert.deepEqual([article.spectrum,article.nodeIds[0],article.focus],[id,id,hand]);
    assert.equal(nodes[id].actor,seat);
    assert.ok(nodes[id].hands[hand].reach>0);
    const target=actorChart(id,hand,combo);
    assert.ok(target,name);
    assert.equal(equityPath(...lessonEquity(article)),target,name);
    for(const k of article.nodeIds){
      const n=nodes[k];
      assert.equal(n.mode,'ChipEV',k);
      if(n.board){
        assert.deepEqual(equity[k].line,n.line,k);
        assert.equal(equity[k].board,n.board,k);
        assert.equal(Object.keys(equity[k].players).length,2);
      }
    }
    for(const {paragraphs,chart} of article.sections){
      assert.ok(paragraphs[chart.after??0]&&chart.insight&&!notes.has(chart.insight),name);
      notes.add(chart.insight);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('the same physical T8 is available on all three boards, strong and weak tails move independently',()=>{
  assert.deepEqual(values('connect'),[[39.4,78.3,91.8],[9.7,11.2,9.4,28.2],[11.3,34.4,37.8],[40,0,0]]);
  assert.deepEqual(colors('connect'),[null,null,null,'raise']);
  assert.equal(gap('c30-BTN-Jh9d7c','T8s','R1.9','X'),-0.041);
});

test('K72 distinguishes the spade flush from the class average, then adds both check-raise sizes',()=>{
  assert.deepEqual(values('spades'),[[41.3,41.6,29.9,37.9],[30.8,89.8,27.3,20.6],[89.9,0.3,4.6,75],[81.4,1.5,85.4,0.8]]);
  assert.deepEqual(colors('spades'),[null,null,['raise','raise','fold','fold'],'raise']);
});

test('the K9o comparison uses the actual one-third-pot lines and call EV with betting still open',()=>{
  assert.deepEqual(lesson('kicker').nodeIds.slice(0,3).map(k=>nodes[k].line[1]),['X-R2','X-R1.9','X-R1.8']);
  assert.deepEqual(values('kicker'),[[39.1,39.7,43.4],[34.3,33.6,42.9],[-0.058,-0.067,0.078],[0,40.8,0,99.3]]);
  assert.deepEqual(colors('kicker'),[null,null,'call','call']);
});

test('the paired-turn example separates the actual lead from the 0.1722 percent check branch',()=>{
  assert.deepEqual(values('ace'),[[1.56,7.88,1.29,2.81],[3.9,25.5,8.2,4.9],[99.3,0,34.8,65.2],[83.2,83.2,67.9,83.3]]);
  assert.deepEqual(colors('ace'),[['raise','call','raise','call'],null,'raise',null]);
  assert.equal(nodes['c30-BTN-Ad6s2h6c'].actions.find(a=>a.code==='X').freq,0.001722);
  const checked=JSON.parse(deals['c30-BTN-Ad6s2h6c-X'].players.BB.rows);
  assert.equal(checked.length,151);
  assert.equal(checked.filter(([,w])=>w>=.005).length,21);
  assert.ok(Math.abs(checked.reduce((sum,[,w])=>sum+w,0)-.45048262112411)<1e-12);
  const note=lesson('ace').sections.at(-1).paragraphs.join(' ');
  assert.match(note,/151/);
  assert.match(note,/0\.45/);
});

test('Q8s faces the lead from each preflop raiser and keeps each action separate',()=>{
  assert.deepEqual(lesson('draw').nodeIds.slice(0,2).map(k=>[nodes[k].line[1],nodes[k].pot]),[['R4.5',22.4],['R2',10]]);
  assert.deepEqual(values('draw'),[[42.5,43.6,62.7,62.7],[13.1,0.4,3.5,7.3],[90.2,9.9,0.7,81],[0.052,0.412,-0.043]]);
  assert.deepEqual(colors('draw'),[null,null,['call','call','jam','jam'],null]);
});

test('7659 separates straights and flushes from single pairs below nines after a call or a raise',()=>{
  assert.deepEqual(values('reraise'),[[1.53,4.18,0.27,0.62],[16.7,25.1,50.2,40.7,19.6],[58.6,37.4,37.6,23.9],[99.7,3.4,0.8,93.8]]);
  assert.deepEqual(colors('reraise'),[['call','raise','call','raise'],null,null,'raise']);
});

test('JJ faces two different opponents, AA is already included among all holdings with an ace',()=>{
  assert.deepEqual(values('jacks'),[[4.6,2.5,1.32,4.38],[33.3,53.8,4.5,23.8],[0.191,-0.34],[99.5,1.3,99.2,41.1]]);
  assert.deepEqual(colors('jacks'),[null,null,null,'raise']);
});

test('every article can be reached as an extension of the relevant core street',async()=>{
  const {core,neighbors}=await import('./study/catalog.js');
  const read=topic=>neighbors(core.find(l=>l.topic===topic)).related.map(({lesson})=>lesson.id);
  for(const [topic,name] of [
    ['blinds_ip','connect'],['blinds_ip','kicker'],['ip_blinds','spades'],
    ['turn_bc','ace'],['three_ip','draw'],['turn_xrc','reraise'],['mixed_flop','jacks']
  ])assert.ok(read(topic).includes('postrange-'+name),topic);
});

test('the 4bet caller on A62 gives up equity even when JJ has less than half against calls',()=>{
  const l=lesson('jacks'),id='f80-co-btn-Ad6s2h-B',n=nodes[id],hero='JsJh';
  const smallSets=jointDeal(n.parent).find(s=>s.pos==='BTN').rows.filter(r=>['66','22'].includes(r.key));
  assert.ok(smallSets.length>0&&smallSets.every(r=>r.key==='66'));
  const count=smallSets.reduce((t,r)=>t+r.reach,0);
  assert.ok(l.sections[1].paragraphs.join(' ').includes(count.toFixed(2)+' 組'));
  const prose=l.sections[2].paragraphs.join(' ');
  assert.ok(l.nodeIds.includes(id));
  assert.equal(n.actor,'BTN');
  const opponents=['KsQd','KsQs'];
  const rates=showdownRates(n.board,hero,opponents);
  for(const [i,c] of opponents.entries()){
    const action=n.actions.findIndex(a=>a.code===(i?'C':'F'));
    const share=suitDecision(id,c).freq[action];
    for(const text of [boardText(c),(100*share).toFixed(1)+'%',(100*(1-rates[i])).toFixed(2)+'%']){
      assert.ok(prose.includes(text),text);
    }
  }
  const {fold,call}=replyEquity(id,hero);
  const pot=nodes[n.parent].pot;
  assert.ok(call.equity<.5&&fold.equity>.8);
  const denied=pot*fold.share*(1-fold.equity);
  for(const text of [(100*fold.share).toFixed(2)+'%',denied.toFixed(2)+'bb']){
    assert.ok(prose.includes(text),text);
  }
});
