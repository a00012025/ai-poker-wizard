import {exampleId} from './study/course/library.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {readerData} from './study/reader.js';
import {studyText} from './study/documents.js';
import {equityPath} from './study/equity-lines.js';
import nodes from './study/data.js';
import decisions from './study/suit-decisions.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};
import {riverOutcomes} from './study/runout.js';

const co='srp50-co-bb-Ks7d2h-X-X-',utg='srp80-utg-bb-Ks7d2h-X-X-';
const button='c50-BTN-Ks7d2h-X-X-9c-X';
const entry=id=>{
  assert.ok(articleById.has(id),id);
  return articleById.get(id);
};
const chart=(id,section)=>entry(id).lesson.sections[section].chart.rows.map(([,v])=>v);
const pool=(id,seat)=>JSON.parse(deals[id].players[seat].rows);
const percent=v=>+(v*100).toFixed(2);

test('the K72 check-through sequence keeps its exact card, role, turn and price in print and on screen',()=>{
  for(const [name,id,combo,reply] of [
    ['core-turn-king-probe',co+'9c','KdTh'],
    ['core-turn-king-queens',utg+'9c-X','QsQh'],
    ['king-check-nines',utg+'9c','9s9h'],
    ['king-check-sets',co+'9c','7s7h'],
    ['king-check-wheel',co+'Ac','4s3s'],
    ['king-check-tens',co+'9c-X','TdTc'],
    ['king-check-price',button,'TdTc',button+'-vs-R7p6'],
    ['king-check-tail',co+'Ac-X','6c5c']
  ]){
    const {lesson,chapter,unit}=entry(name);
    if(name.startsWith('core-'))assert.equal(unit.topic,'turn_xx');
    else assert.equal(chapter.route,'turn');
    const {lesson:{nodeIds,spectrum},rivers}=readerData(lesson);
    assert.deepEqual([nodeIds[0],spectrum[0],spectrum[5],lesson.replyStudy?.id],[id,id,combo,reply]);
    assert.ok(JSON.parse(decisions[id].rows).some(([c])=>c===combo));
    const doc=studyText('/study/lesson/'+exampleId(name));
    assert.ok(doc.includes('/study/'+equityPath(...spectrum)));
    for(const ref of nodeIds){
      const node=nodes[ref];
      assert.equal(node.mode,'ChipEV');
      if(node.street==='turn')assert.equal(node.line[1],'X-X');
      assert.ok(node.hands[lesson.focusByNode?.[ref]??lesson.focus]?.reach>0,name+' '+ref);
    }
    assert.ok(rivers?.length);
    for(const game of rivers){
      assert.equal(game.board,nodes[id].board);
      for(const [i,seat] of game.seats.entries()){
        const actual=pool(id,seat);
        for(const hand of game.hands[i])assert.ok(actual.some(([c])=>c===hand),name+' '+seat+' '+hand);
      }
    }
  }
});

function wins(name){
  const {board,hands:[first,second]}=entry(name).lesson.sections.find(s=>s.riverStudy).riverStudy;
  return first.map(h=>second.map(v=>riverOutcomes(board,h,v).filter(o=>o.result>0).length));
}

test('a T can take away a straight out on the 9 but does not keep a king in top pair on the ace',()=>{
  const id='core-turn-king-probe';
  assert.deepEqual(chart(id,1),[15,94.9,19.8,99.6]);
  assert.deepEqual(wins(id),[[41,41,43],[41,40,42]]);
});

test('one UTG strategy row must never stand in for the other 192 or 181 weighted combinations',()=>{
  const id='core-turn-king-queens';
  const turns=['9c','Ac'].map(turn=>utg+turn+'-X');
  const denominator=turns.map(k=>pool(k,'UTG'));
  assert.deepEqual(denominator.map(rows=>rows.length),[193,182]);
  assert.deepEqual(turns.map(k=>JSON.parse(decisions[k].rows).map(([c])=>c)),[['QsQh'],['QsQh']]);
  assert.deepEqual(chart(id,1),denominator.map(rows=>percent(rows.find(([c])=>c==='QsQh')[1]/rows.reduce((s,[,w])=>s+w,0))));
  assert.deepEqual(chart(id,2),[81.68,71.33,48.21,92.13,64.61,70.13]);
  assert.deepEqual(chart(id,4),[.00041,.00027]);
  assert.ok(!entry(id).lesson.replyStudy);
});

test('a flop flat is still weighted after the turn 9 removes half the available pairs',()=>{
  const id='king-check-nines';
  assert.deepEqual(chart(id,0),[98.2,.2,0,100,36,13]);
  assert.deepEqual(chart(id,1),[3,.006,0]);
  assert.deepEqual(wins(id),[[42,44,1],[42,44,1]]);
});

test('holding sevens removes both suited 97s, but not the four winning rivers of K9',()=>{
  const id='king-check-sets';
  assert.deepEqual(chart(id,2),[1.78,5.69,.85,.16]);
  assert.deepEqual(wins(id),[[40,40,1],[40,40,1]]);
});

test('T in the opener’s hand removes a Broadway out, while a wheel needs a different rank',()=>{
  assert.deepEqual(wins('king-check-wheel'),[[4,4,4],[4,3,10],[4,4,10],[0,0,0]]);
});

test('broadway gutters can pair their way past tens and still lose to queens',()=>{
  assert.deepEqual(chart('king-check-tens',0),[82.23,82.89]);
  assert.deepEqual(wins('king-check-tens'),[[36,33,38,39],[40,38,41,39]]);
});

test('the 50bb response is against BTN’s 7.6bb wager, with cards in TdTc removed',()=>{
  const id='king-check-price';
  const facing=entry(id).lesson.replyStudy.id;
  const {actor,board,line,pot,parent}=nodes[facing];
  assert.deepEqual([actor,nodes[parent].actor,pot,line],['BB','BTN',13.7,['F-F-F-F-F-R2.3-F-C','X-X','X-R7.6']]);
  assert.deepEqual(chart(id,0),[1.97,.54,2.16,-.97]);
  const examples=['TdTc','Kd8c','9s7h'];
  for(const c of examples)assert.ok(pool(facing,'BTN').some(([h])=>h===c));
  assert.deepEqual(['Ah6h','QdJh'].map(c=>examples.map(v=>
    riverOutcomes(board,c,v).filter(o=>o.result>0).length)),[[3,3,0],[8,4,4]]);
  assert.deepEqual(chart(id,1),[67.51,29.11,3.38]);
  assert.deepEqual(chart(id,2),[94.09,69.72,41.58]);
  assert.deepEqual(wins(id),[[41,36,39,39,2],[41,40,39,39,2]]);
});

// Reconstruct the low-equity tail from legal pairs, including hands below the
// strategy display cutoff. A one-seat histogram weights the examples differently.
test('equal mean equities after the BB check hide substantially different tails',()=>{
  const id='king-check-tail';
  const expected=['9c','Ac'].map(turn=>{
    const scene=co+turn+'-X',bb=pool(scene,'BB');
    let total=0,tail=0;
    for(const [h,w,e] of pool(scene,'CO')){
      const [a,b]=h.match(/../g);
      for(const [v,t] of bb){
        if(v.includes(a)||v.includes(b))continue;
        total+=w*t;
        if(e<.25)tail+=w*t;
      }
    }
    return percent(tail/total);
  });
  assert.deepEqual(chart(id,0),[56.67,56.7]);
  assert.deepEqual(chart(id,1),expected);
  assert.deepEqual(wins(id),[[0,3,6],[4,38,38],[4,38,38]]);
});

test('80bb K72 雙過後，UTG 下注與至少兩倍池都要以全部手牌為分母',async()=>{
  const {lessons}=await import('./study/course/turn/index.js');
  const id='core-turn-king-queens',readers=[entry(id).lesson,lessons.find(l=>l.id===id)];
  for(const reader of readers){
    const table=reader.sections.find(s=>s.comparison?.rows.some(([h])=>h==='全範圍'))?.comparison;
    assert.ok(table);
    const total=table.rows.find(([h])=>h==='全範圍')[1];
    for(const [i,card] of ['9c','Ac'].entries()){
      const n=nodes[utg+card+'-X'];
      const bet=1-n.actions.find(a=>a.code==='X').freq;
      const big=n.actions.filter(a=>a.jam||Number(a.code.slice(1))>=n.pot*2).reduce((m,a)=>m+a.freq,0);
      assert.ok(Math.abs(total[i]-bet)<1e-6);
      assert.ok(Math.abs(total[2+i]-big)<1e-6);
      for(const [,values] of table.rows)assert.ok(values[2+i]<=values[i]);
    }
  }
});

test('193 與 182 種花色都按 UTG 自身權重計入，八類手牌可重建原解的下注與大注總頻率',()=>{
  const rows=entry('core-turn-king-queens').lesson.sections
    .find(s=>s.comparison?.rows.some(([h])=>h==='全範圍')).comparison.rows;
  const groups=new Map(rows);
  assert.equal(groups.size,9);
  for(const [i,card] of ['9c','Ac'].entries()){
    const cards=pool(utg+card+'-X','UTG'),shares=[0,0];
    const mass=cards.reduce((n,[,w])=>n+w,0);
    for(const [hand,w] of cards){
      const key=hand[0]+hand[2];
      const name=[...groups.keys()].find(t=>t.split('、').includes(key))??'其他';
      const rates=groups.get(name);
      shares[0]+=rates[i]*w/mass;
      shares[1]+=rates[i+2]*w/mass;
    }
    const totals=groups.get('全範圍');
    assert.ok(Math.abs(shares[0]-totals[i])<1e-6,card+' bet');
    assert.ok(Math.abs(shares[1]-totals[i+2])<1e-6,card+' large');
    assert.equal(groups.get('AQ')[i]>groups.get('AJ')[i],i===1);
    assert.equal(groups.get('66、55')[i]>groups.get('JJ、TT')[i],i===1);
  }
  assert.deepEqual(groups.get('66、55').map(percent),[4.54,62.62,0,16.53]);
  assert.deepEqual(groups.get('AK').map(percent),[81.02,99.98,2.06,58.02]);
});

test('K72，轉 A☘️ 擋住的八組 AQ 和 AJ 都確實在轉 9☘️ 的過牌範圍裡',()=>{
  const hands=card=>pool(utg+card+'-X','UTG').map(([h])=>h).filter(h=>/^A.[QJ]/.test(h));
  const nine=hands('9c'),ace=hands('Ac');
  assert.equal(nine.length,24);
  assert.equal(ace.length,16);
  assert.deepEqual(nine.filter(h=>!h.includes('Ac')),ace);
  for(const [id,match] of [['core-turn-king-queens','90%'],['king-check-tens','T🔷T☘️']]){
    const section=entry(id).lesson.sections.find(s=>s.comparison?.rows.some(([label])=>label.includes(match)));
    assert.ok(section,id);
    // The previous graph answers a separate question. Putting both at
    // the same insertion point obscures which denominator readers need.
    assert.equal(section.chart,undefined,id);
    assert.ok(section.paragraphs[section.comparison.after],id);
  }
});

test('大盲拿 Q🔷J❤️ 面對同樣的 7.6bb，CO 和 BTN 的詐唬都要排除撞牌與一對',async()=>{
  const {lessons}=await import('./study/course/turn/index.js');
  const original=entry('king-check-price').lesson;
  const main=lessons.find(l=>l.id==='core-turn-king-queens');
  const row=main.sections.find(s=>s.range?.ids.includes(button+'-vs-R7p6'));
  assert.equal(row.range.hand,'QJo');
  assert.ok(original.nodeIds.includes(co+'9c-X-vs-R7p6'));
  assert.deepEqual(original.sections.find(s=>s.comparison)?.comparison.rows,row.comparison.rows);
  for(const [i,[pos,id]] of [['CO',co+'9c-X'],['BTN',button]].entries()){
    const hands=pool(id+'-vs-R7p6',pos).filter(([h])=>!h.includes('Qd')&&!h.includes('Jh'));
    const total=hands.reduce((n,[,w])=>n+w,0);
    let king=0,high=0,weaker=0;
    for(const [h,w] of hands){
      const ranks=h[0]+h[2];
      if(ranks.includes('K'))king+=w;
      if(new Set('K729'+ranks).size!==6)continue;
      if(ranks.includes('A'))high+=w;
      else if(ranks!=='QJ')weaker+=w;
    }
    const [seat,shown]=row.comparison.rows[i];
    assert.equal(seat,pos);
    assert.deepEqual(shown.map(percent),[king,high,weaker].map(v=>percent(v/total)));
  }
});

test('CO 對 BB 的 7.6bb 用 87s 示範跟注，保留 BB 的 K🔷T❤️ 和三組合法 87s',()=>{
  const actor=co+'9c',reply=actor+'-vs-R7p6';
  const {lesson}=entry('core-turn-king-probe');
  const {lesson:{nodeIds,examples,spectrum}}=readerData(lesson);
  const selection=key=>examples[nodeIds.indexOf(key)];
  assert.deepEqual([nodes[actor].actor,selection(actor),spectrum[5]],['BB','KTo','KdTh']);
  assert.deepEqual([nodes[reply].actor,selection(reply)],['CO','87s']);
  const n=nodes[reply];
  assert.equal(n.parent,actor);
  assert.deepEqual(n.line.slice(1),['X-X','R7.6']);
  const row=n.hands[selection(reply)],call=n.actions.findIndex(a=>a.code==='C');
  assert.ok(row.freq[call]>.99);
  assert.ok(n.hands.TT.freq[call]<.11);
  const tens=n.hands.TT;
  const tail=thin[reply].rows.filter(([h])=>/^T.T.$/.test(h));
  assert.deepEqual(tail.map(([h])=>h),['TsTh']);
  const [[,mass,...freq]]=tail;
  const full=(tens.reach*tens.freq[call]+mass*freq[call])/(tens.reach+mass);
  assert.equal(percent(tens.freq[call]),10.13);
  assert.equal(percent(full),9.01);
  const live=pool(reply,'CO').filter(([h])=>/^8(.)7\1$/.test(h));
  assert.deepEqual(live.map(([h])=>h).sort(),['8c7c','8h7h','8s7s']);
  assert.ok(live.every(([,w])=>w>.005));
  assert.ok(Math.abs(live.reduce((s,[,w])=>s+w,0)-row.reach)<1e-5);
});
