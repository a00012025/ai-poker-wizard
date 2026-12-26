import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {actionColors} from './study/action-colors.js';
import {chartColor} from './study/chart-color.js';

const {fold,call,raise,jam}=actionColors;
function verify(id,index,expected){
  const {chart}=articleById.get(id).lesson.sections[index];
  const colors=chart.rows.map((_,i)=>chartColor(chart,i));
  assert.deepEqual(colors,Array.isArray(expected)?expected:colors.map(()=>expected),id+' '+chart.label);
}

test('an effective jam on the A63 rainbow flop remains purple even if the report groups it as a raise',()=>{
  verify('ace-reprice-middle',3,[fold,call,jam,fold,call,jam]);
  verify('ace-reprice-removal',1,jam);
  for(const id of ['ace-reprice-two','ace-reprice-draw'])verify(id,3,jam);
  verify('ace-reprice-middle',2,null);
  verify('ace-reprice-removal',3,null);
});

test('small blind action pairs keep their colors across formats and stack depths',()=>{
  verify('bubble-blind-swap',1,[fold,fold,call,call,raise,raise,jam,jam]);
  verify('bubble-blind-swap',3,[fold,raise,call,jam]);
  verify('bubble-blind-kings',4,[raise,jam,raise,jam,raise,jam]);
  verify('bubble-blind-deuce',1,[call,call,raise,raise]);
  verify('bubble-blind-deuce',2,null);
  verify('bubble-blind-king-queen',4,null);
});

test('both PKO and regular limps are green while the shove and equity rows stay distinct',()=>{
  verify('ft-prize-queen-two',1,[call,call,raise,raise,jam,jam]);
  for(const i of [0,2,3,4])verify('ft-prize-queen-two',i,call);
  verify('ft-prize-queen-two',5,null);
});

test('on 765, check and call rows share green, but probes and turn bets are red',()=>{
  verify('seven-path-paired',1,call);
  verify('seven-path-trap',0,call);
  verify('seven-path-over',0,call);
  verify('seven-path-iso',0,[call,call,raise,raise]);
  verify('seven-path-queens',0,[call,call,raise,raise]);
  verify('seven-path-swap',0,[call,call,raise,raise]);
});

test('fold frequency can share a figure with equity without coloring equity or pot odds',()=>{
  verify('seven-path-depth-bluff',2,[fold,fold,null,null]);
  verify('seven-path-half',0,[fold,null,fold,null]);
  verify('seven-path-king-river',0,null);
  verify('seven-path-balance',0,null);
});

test('small turn bets retain the rare shoves as separate actions before rounding',()=>{
  const cases=[
    ['seven-path-depth-bluff',3,[call,call,raise,raise,jam,jam],[[2,14.5702],[3,9.8074],[4,.0036],[5,0]]],
    ['seven-path-over',1,[fold,call,raise,jam,fold,call,raise,jam],[[2,18.7688],[3,0],[6,13.5961],[7,.0031]]],
  ];
  for(const [id,index,colors,values] of cases){
    verify(id,index,colors);
    const {rows}=articleById.get(id).lesson.sections[index].chart;
    for(const [i,value] of values)assert.equal(rows[i][1],value,id);
  }
});
