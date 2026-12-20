import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {bubbleStrategy} from './study/content/icm/bubble-strategy.js';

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
  }
});
test('charts preserve small blind limp, CO minraise, BTN open jam and BB reshove denominators',()=>{
  const endpoints=[[52.8,83.4],[35.2,19.9],[24.7,36.1],[8.2,8.3]];
  for(const [i,l] of bubbleStrategy.entries()){
    const rows=l.sections[i===2?1:0].chart.rows;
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
  assert.equal(l.sections[1].chart.rows[1][1],13.5);
});

test('compare the two BTN actions at one node before tracking the BB response by stage',()=>{
  const sections=bubbleStrategy[2].sections;
  assert.deepEqual(sections[0].chart.rows.map(([,v])=>v),[.25139,.24742,.0438,.06663]);
  assert.deepEqual(sections[2].chart.rows.map(([,v])=>v),[25.1,12.7,10.3,11]);
  assert.equal(sections[3].chart.rows.at(-1)[1],67.3);
});

test('bubble BB flats against six unopened 2bb raises separate short stack exceptions from the deeper tables',()=>{
  const stages=['BUBBLE180PT','BUBBLE160PT','BUBBLE152PT'];
  const seats=['UTG','UTG+1','LJ','HJ','CO','BTN'];
  const chart=bubbleStrategy.find(l=>l.id==='bubble-defend').sections[1].chart;
  const expected=[];
  for(const depth of [30,34,15]){
    for(const [i,opener] of seats.entries()){
      const line=Array.from({length:7},(_,j)=>i===j?'R2':'F').join('-');
      const rows=stages.map(stage=>{
        const matches=Object.values(nodes).filter(n=>n.mode==='ICM'&&n.stage===stage&&n.stacks[7]===depth&&
          !n.board&&n.actor==='BB'&&n.line[0]===line&&n.pot===4.5);
        assert.equal(matches.length,1);
        return matches[0];
      });
      const freq=code=>rows.map(n=>n.actions.find(a=>a.code===code).freq);
      const calls=freq('C'),folds=freq('F');
      const trends=v=>v.slice(1).map((x,j)=>Math.sign(x-v[j]));
      const direction=depth!==15||opener==='BTN'?[1,1]:opener==='CO'?[-1,1]:[-1,-1];
      assert.deepEqual(trends(calls),direction);
      assert.deepEqual(trends(folds),direction.map(x=>-x));
      for(const [j,n] of rows.entries()){
        assert.deepEqual(n.stacks,rows[0].stacks);
        if(opener==='UTG'||(depth===15&&opener==='BTN')){
          expected.push([depth+' '+opener+' · '+[180,160,152][j],+(100*calls[j]).toFixed(1)]);
        }
      }
    }
  }
  assert.deepEqual(chart.rows,expected);
});
