import test from 'node:test';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {baseline,strategyLines,strategyTables} from './study/strategy-panel.js';
import {readerData} from './study/reader.js';
import {handClass} from './study/hand-classes.js';
import {movedBlinds} from './study/content/final/moved-blinds.js';

const list=movedBlinds.flatMap(g=>g.list);
const lesson=key=>list.find(l=>l.id==='ft-'+key);
const values=(key,i)=>lesson(key).sections[i].chart.rows.map(([,v])=>v);

test('13bb CO comparison changes the distribution but SB14 preserves it through two seat swaps',()=>{
  const stacks=[
    [11,8,6,9,13,12,14,7],[17,14,12,18,13,11,19,16],
    [50,18,22,24,16,12,14,4],[24,18,22,50,4,12,14,16]
  ];
  const pairs=[17312,17469,17530,17531].map((num,i)=>{
    const t=strategyTables().find(v=>v.id==='t'+num),actor=i<2?'CO':'SB';
    assert.deepEqual(t.stacks,stacks[i]);
    return [strategyLines(t)[actor],baseline(t,actor)];
  });
  assert.deepEqual(pairs.map(([,id])=>id),['f8069-CO','f8055-CO','br-as20-BTN-F','f7965-SB']);
  for(const [key,i] of [['cutoff-ten',0],['cutoff-twelve',0],['small-four',2]]){
    const l=lesson(key);
    assert.deepEqual(l.nodeIds,pairs.slice(i,i+2).flat());
    assert.equal(readerData(l).lesson.pressure.link,l.strategyStudy);
  }
});

test('the first decision shows the actual holding with an available example for each replay',()=>{
  for(const g of movedBlinds){
    assert.equal(g.key,g.list[0].id);
    for(const l of g.list){
      const {lesson:state,rows}=readerData(l);
      assert.equal(handClass(state.holding),state.examples[0],l.id);
      assert.equal(state.holding,l.holding);
      assert.equal(rows[0].actor,nodes[l.nodeIds[0]].actor);
      for(const [i,id] of state.nodeIds.entries()){
        assert.ok(nodes[id].hands[state.examples[i]]?.reach>0,id);
      }
    }
  }
});

test('a smaller CO shove range adds offsuit ace-ten while losing suited ace-ten',()=>{
  const rows=i=>values('cutoff-ten',i);
  assert.deepEqual(rows(0),[14.39,9.52,16.48,12.95,7.06,12.49]);
  assert.deepEqual(rows(1),[8.72,13.13,8.34,5.93,19.27,7.63]);
  assert.deepEqual(rows(2),[23.1,22.79,100,100,100,100]);
  assert.deepEqual(rows(3),[95.91,159.65,5.25]);
  assert.deepEqual(rows(4),[4,0,7.54,9.56,11.12,.04,2.32,3.6]);
  assert.deepEqual(rows(5),[.00918,-.01252,.00016,-.00043,.01678,-.00534]);
});

test('the 12bb open keeps one blind and cannot be merged into the 13bb jam',()=>{
  const rows=i=>values('cutoff-twelve',i);
  assert.deepEqual(rows(0),[25.94,9.5,0,90.5]);
  // The four rounded probabilities add up to 1.0001. Divide .8863 by that sum.
  assert.deepEqual(rows(1),[.97,0,88.62,0,1.14,0]);
  assert.deepEqual(rows(2),[-.00167,-.01604,.00523,-.05288,.00061,-.06117]);
  assert.deepEqual(rows(3),[56.28,80.15,13.21,74.5,7.14,56.8]);
  assert.deepEqual(rows(4),[.00071,.00526,-.00433,.00232,-.00542,.00152]);
});

test('SB has no FT limp facing BB4, unlike the rare limp facing BB16',()=>{
  assert.deepEqual(nodes['f17530-SB'].actions.map(a=>a.code),['F','R4']);
  const rows=i=>values('small-four',i);
  assert.deepEqual(rows(0),[2.57,4.87,12.63,10.72]);
  assert.deepEqual(rows(1),[81.9,84.03,25.69,52.78]);
  assert.deepEqual(rows(2),[47.28,.38,9.64,14.32,17.4,32.53]);
  assert.deepEqual(rows(3),[99.97,.1,5.03,.64,51.15,6.24]);
  assert.deepEqual(rows(4),[.00383,.00174,.00111,.04799]);
});

test('both payout structures keep the same action colors when CO can leave 1bb and SB can limp',()=>{
  const {call,raise,jam,fold}=actionColors;
  const colors=(slug,i)=>{
    const c=lesson(slug).sections[i].chart;
    return c.rows.map((_,j)=>chartColor(c,j));
  };
  assert.deepEqual(colors('small-four',2),[call,call,raise,raise,fold,fold]);
  assert.deepEqual(colors('cutoff-twelve',0),[raise,raise,jam,jam]);
  for(const slug of ['cutoff-ten','cutoff-twelve']){
    assert.deepEqual(colors(slug,1),[raise,raise,raise,raise,jam,jam]);
  }
  assert.deepEqual(colors('cutoff-twelve',3),Array(6).fill(raise));
  assert.deepEqual(colors('cutoff-twelve',2),Array(6).fill(null));
});
