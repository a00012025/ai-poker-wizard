import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {bubbleStrategy} from './study/bubble-strategy.js';

test('four preflop lines hold every seat and betting history fixed, including the ChipEV reference',()=>{
  for(const lesson of bubbleStrategy){
    const rows=lesson.nodeIds.slice(0,4).map(id=>nodes[id]);
    assert.deepEqual(rows.map(n=>n.mode),['ChipEV','ICM','ICM','ICM']);
    assert.deepEqual(rows.slice(1).map(n=>n.stage),['BUBBLE180PT','BUBBLE160PT','BUBBLE152PT']);
    for(const n of rows){
      assert.deepEqual(n.stacks,rows[0].stacks);
      assert.deepEqual(n.line,rows[0].line);
      assert.equal(n.actor,rows[0].actor);
    }
    assert.ok(lesson.options[lesson.answer]&&lesson.transfer&&lesson.resolution);
  }
});
test('charts preserve small blind limp, CO minraise, BTN open jam and BB reshove denominators',()=>{
  const endpoints=[[52.8,83.4],[35.2,19.9],[24.7,36.1],[8.2,8.3]];
  for(const [i,l] of bubbleStrategy.entries()){
    const rows=l.sections[0].chart.rows;
    assert.deepEqual([rows[0][1],rows[3][1]],endpoints[i]);
  }
});
test('the putative mix shifts compare actions within the same EV units',()=>{
  const [sb,co,btn,bb]=bubbleStrategy.map(l=>nodes[l.nodeIds[3]].hands);
  assert.ok(Math.abs(sb.K5o.ev[1]-sb.K5o.ev[2])<.0002);
  assert.ok(co['44'].ev[1]<0&&co['55'].ev[1]>0);
  assert.ok(btn['76s'].ev[2]>btn['76s'].ev[1]&&btn.A9o.ev[1]>btn.A9o.ev[2]);
  assert.ok(bb['44'].ev[1]>bb['44'].ev[3]&&bb.TT.ev[1]<bb.TT.ev[3]);
});

test('14.9bb open is not included in the effective jam percentage',()=>{
  const l=bubbleStrategy[2];
  const n=nodes[l.nodeIds[1]];
  assert.equal(n.actions.find(a=>a.code==='R14.9').jam,false);
  assert.equal(l.sections[0].chart.rows[1][1],13.5);
});
