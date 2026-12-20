import assert from 'node:assert/strict';
import test from 'node:test';
import priced from './study/priced-replies.json' with {type:'json'};
import decisions from './study/suit-decisions.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};
import outcomes from './study/reply-equity.json' with {type:'json'};
import {lessonEquity} from './study/equity-lines.js';
import {replySizes} from './study/reply-sizes.js';
import {threeBoundaryLessons} from './study/content/flop/three-boundary-lessons.js';

const kb='c30-BB3-Ks7d2h-vs-R4p5',kh='hj3-Ks7d2h-X-vs-R3p8';
const qb='c30-BB3-QhQd6h-vs-R4p5',qh='hj3-QhQd6h-X-vs-R3p8';
const lesson=name=>threeBoundaryLessons.find(l=>l.id==='three-boundary-'+name);
const values=name=>lesson(name).sections.map(s=>s.chart.rows.map(([,v])=>v));
const raw=(id,combo)=>JSON.parse(decisions[id].rows).find(([c])=>c===combo);
const total=rows=>rows.reduce((sum,[,w])=>sum+w,0);
const round=(value,n=2)=>+value.toFixed(n);
const legal=(held,c)=>!held.match(/../g).some(card=>c.includes(card));
function versus(id,c,action){
  const src=outcomes[id];
  const value=src.rows[src.combos.match(/..../g).indexOf(c)][src.actions.indexOf(action)];
  return value===null?null:value/1000;
}

test('the two 30bb lessons open the bettor’s physical hand and the correct opposite seat at each price',()=>{
  for(const [name,main,other,hand,focus,seat,side] of [
    ['king',kb,kh,'JdJc','JJ','BB','1'],['queen',qh,qb,'AcKh','AKo','BTN','0'],
  ]){
    const l=lesson(name);
    assert.ok(l,name);
    const parent=priced[main].parent;
    assert.deepEqual(l.nodeIds,[parent,main,priced[other].parent,other]);
    assert.deepEqual(lessonEquity(l),[parent,focus,'80','curve',side,hand,main]);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[hand]);
    const {current}=replySizes(parent,seat,hand,main);
    assert.equal(current.reason,'');
    assert.equal(current.id,main);
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('on K72 the same 98 sees different pairs, and the raise faced by JJ is a shove only in the blind line',()=>{
  const [ev,composition,raises,jacks]=values('king');
  assert.deepEqual(ev,[.214,-.183,-1.17,-1.355]);
  assert.deepEqual([raw(kb,'9c8c')[2],raw(kb,'Jc9c')[2]],[181,223]);
  const weights=[kb,kh].map(id=>{
    const rows=JSON.parse(deals[id].players[outcomes[id].hero].rows).filter(([c])=>legal('9c8c',c));
    const share=f=>round(100*total(rows.filter(([c])=>f(c[0],c[2])))/total(rows));
    return [share((a,b)=>[a,b].some(x=>'72'.includes(x))&&[a,b].some(x=>!'K72'.includes(x))),
      share((a,b)=>[a,b].includes('K')||a===b&&'AQJT98'.includes(a))];
  });
  assert.deepEqual(composition,weights.flat());
  assert.deepEqual(composition,[14.65,41.8,.72,55.42]);
  assert.deepEqual(raises,[.6,91.3,97.4,0]);
  assert.deepEqual(jacks,[58.6,85.5,62.2,35.4]);
  assert.deepEqual(jacks,[[kb,'C'],[kb,'RAI'],[kh,'C'],[kh,'R11.3']].map(([id,code])=>
    round(versus(id,'JdJc',code),1)));
  assert.equal(versus(kh,'JdJc','RAI'),null);
  const threshold=100*17.3/61.5;
  assert.ok(versus(kb,'AcQc','RAI')<threshold&&versus(kb,'AsQs','RAI')>threshold);
});

test('on QQ6 the rank of the heart changes the available draws and can reverse the all-in decision',()=>{
  const [ev,trips,draws,call]=values('queen');
  assert.deepEqual(ev,[.022,.985,-.603,.054]);
  assert.deepEqual(trips,[3.2,90.3,73,4.2]);
  const hands=['AcKs','AhKc','AcKh','AhKh'];
  const index=3+decisions[qh].actions.indexOf('RAI');
  const rows=JSON.parse(decisions[qh].rows);
  assert.equal(rows.length,JSON.parse(deals[qh].players.HJ.rows).length);
  assert.deepEqual(draws,hands.map(c=>round(rows.reduce((s,r)=>
    s+(legal(c,r[0])&&r[0][1]==='h'&&r[0][3]==='h'?r[1]*r[index]/100000:0),0))));
  assert.deepEqual(draws,[5.45,3.4,2.76,.71]);
  assert.deepEqual(call,hands.map(c=>round(versus(qh,c,'RAI')/100*62.5-19.9)));
  assert.deepEqual(call,[.11,.11,-2.26,6.36]);
  assert.equal(versus(qb,'AcKh','RAI'),42.154);
  assert.ok(versus(qb,'AcKh','RAI')>100*17.3/61.5);
});

test('QJ removes some paying jacks and leaves extra A9o in the 3.8bb bet',()=>{
  const rows=JSON.parse(deals[qh].players.BTN.rows);
  const jacks=c=>c[0]==='J'&&c[2]==='J';
  const aceNine=c=>c[0]==='A'&&c[2]==='9'&&c[1]!==c[3];
  const available=['Qc9c','QcJc'].map(held=>[jacks,aceNine].map(hand=>
    round(total(rows.filter(([c])=>legal(held,c)&&hand(c))))));
  assert.deepEqual(available,[[2.5,2.26],[1.29,3.01]]);
  const equity=hand=>outcomes[qh].combos.match(/..../g).filter(hand).map(c=>versus(qh,c,'RAI'));
  const pairs=equity(jacks),offsuit=equity(aceNine);
  assert.equal(pairs.length,6);
  assert.equal(offsuit.length,12);
  assert.ok(pairs.every(q=>q>50)&&offsuit.every(q=>q!==null&&q<31));
});
