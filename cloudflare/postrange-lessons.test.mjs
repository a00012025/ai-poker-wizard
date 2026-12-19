import test from 'node:test';
import assert from 'node:assert/strict';
import {postrangeLessons} from './study/postrange-lessons.js';
import nodes from './study/data.js';
import equity from './study/equity.json' with {type:'json'};
import {actorChart,equityPath,lessonEquity} from './study/equity-lines.js';
import {gap} from './study/frequency.js';

const lesson=name=>postrangeLessons.find(l=>l.id==='postrange-'+name);
const values=name=>lesson(name).sections.map(s=>s.chart.rows.map(([,v])=>v));
const colors=name=>lesson(name).sections.map(s=>s.chart.colors);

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
  assert.deepEqual(values('connect'),[[39,78,92],[9.8,11.2,10.4,28.6],[10.2,32.2,37.2],[40,0,0]]);
  assert.deepEqual(colors('connect'),[null,null,null,'raise']);
  assert.equal(gap('c30-BTN-Jh9d7c','T8s','R1.9','X'),-0.041);
});

test('K72 distinguishes the spade flush from the class average, then adds both check-raise sizes',()=>{
  assert.deepEqual(values('spades'),[[41.3,41.6,30,38.3],[31,90,27,21],[89.9,0.3,4.6,75],[81.4,1.5,85.4,0.8]]);
  assert.deepEqual(colors('spades'),[null,null,['raise','raise','fold','fold'],'raise']);
});

test('the K9o comparison uses the actual one-third-pot lines and call EV with betting still open',()=>{
  assert.deepEqual(lesson('kicker').nodeIds.slice(0,3).map(k=>nodes[k].line[1]),['X-R2','X-R1.9','X-R1.8']);
  assert.deepEqual(values('kicker'),[[39,39.9,43.1],[34.3,33.6,42.9],[-0.058,-0.067,0.078],[0,40.8,0,99.3]]);
  assert.deepEqual(colors('kicker'),[null,null,'call','call']);
});

test('the paired-turn example separates the actual lead from the 0.1722 percent check branch',()=>{
  assert.deepEqual(values('ace'),[[1.56,7.88,1.29,2.81],[3.9,25.5,8.2,5.3],[99.3,0,34.8,65.2],[83,83,68,83]]);
  assert.deepEqual(colors('ace'),[['raise','call','raise','call'],null,'raise',null]);
  assert.equal(nodes['c30-BTN-Ad6s2h6c'].actions.find(a=>a.code==='X').freq,0.001722);
  const checked=equity['c30-BTN-Ad6s2h6c-X'].players.BB.rows;
  assert.deepEqual([checked.length,checked.reduce((sum,[,,w])=>sum+w,0)/100],[21,0.3]);
});

test('Q8s faces the lead from each preflop raiser and keeps each action separate',()=>{
  assert.deepEqual(lesson('draw').nodeIds.slice(0,2).map(k=>[nodes[k].line[1],nodes[k].pot]),[['R4.5',22.4],['R2',10]]);
  assert.deepEqual(values('draw'),[[42,44,63,63],[13.1,0.4,3.5,7.3],[90.2,9.9,0.7,81],[0.052,0.412,-0.043]]);
  assert.deepEqual(colors('draw'),[null,null,['call','call','jam','jam'],null]);
});

test('7659 separates straights and flushes from single pairs below nines after a call or a raise',()=>{
  assert.deepEqual(values('reraise'),[[1.53,4.18,0.27,0.62],[16.7,25.1,50.7,40.7,19],[58.5,37.5,37.7,24],[99.7,3.4,0.8,93.8]]);
  assert.deepEqual(colors('reraise'),[['call','raise','call','raise'],null,null,'raise']);
});

test('JJ faces two different opponents, AA is already included among all holdings with an ace',()=>{
  assert.deepEqual(values('jacks'),[[4.6,2.5,1.32,4.38],[33.2,53.7,4.6,24.4],[0.191,-0.34],[99.5,1.3,99.2,41.1]]);
  assert.deepEqual(colors('jacks'),[null,null,null,'raise']);
});

test('every article can be reached as an extension of the relevant core street',async()=>{
  const {core,neighbors}=await import('./study/catalog.js');
  const read=topic=>neighbors(core.find(l=>l.topic===topic)).related.map(l=>l.id);
  for(const [topic,name] of [
    ['blinds_ip','connect'],['blinds_ip','kicker'],['ip_blinds','spades'],
    ['turn_bc','ace'],['three_ip','draw'],['turn_xrc','reraise'],['mixed_flop','jacks']
  ])assert.ok(read(topic).includes('postrange-'+name),topic);
});
