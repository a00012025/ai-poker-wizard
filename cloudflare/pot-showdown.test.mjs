import test from 'node:test';
import assert from 'node:assert/strict';
import {potData,potText} from './study/pot-study.js';
import {potLesson} from './study/pot-display.js';
import {settlePots} from './study/pot-layers.js';

const holdings={CO:'7s7d',BTN:'JhJc',SB:'QhQc',BB:'AsKs'};
const boards=['9s5s2d8h3s','9s5s2d8hJs','9s5s2d8h7c'];
const example={id:'ai20-CO',calls:['BTN','SB','BB'],holdings,boards};

test('the server shows the short blind winning only the main pot before any click',()=>{
  const html=potLesson(potData(example));
  assert.match(html,/9♠️5♠️2🔷8❤️3♠️/);
  assert.match(html,/BB[^<]*同花/);
  assert.match(html,/SB[^<]*一對/);
  assert.match(html,/BTN[^<]*出局/);
  assert.match(html,/28bb/);
  assert.match(html,/假設/);
});

test('only eligible hands can win each layer and the seven river busts three callers',()=>{
  const data=potData(example);
  assert.ok(data.showdown);
  for(const [index,winners,won,final] of [
    [0,['BB','SB','SB'],[0,0,28,17],[2,0,28,17]],
    [1,['BB','BTN','SB'],[0,24,4,17],[2,24,4,17]],
    [2,['CO','CO','CO'],[45,0,0,0],[47,0,0,0]],
  ]){
    const row=settlePots(data,data.initial,index);
    assert.deepEqual(row.layers.map(l=>l.winners),winners.map(w=>[w]));
    assert.deepEqual(row.players.map(p=>p.won),won);
    assert.deepEqual(row.players.map(p=>p.final),final);
  }
});

test('a Broadway main pot can coexist with two different splits on the same board',()=>{
  const data=potData({...example,boards:['9cTcJdQdKd',boards[0]]});
  const {layers,players}=settlePots(data,data.initial,0);
  assert.deepEqual(layers.map(x=>x.winners),[['BB'],['CO','BTN','SB'],['CO','SB']]);
  assert.deepEqual(players.map(p=>p.final),[12,8,10,17]);
});

test('folded blinds still pay, the uncalled excess is never won, and a walk has no board',()=>{
  const data=potData(example);
  for(let mask=0;mask<8;mask++){
    const {players}=settlePots(data,mask,1);
    assert.equal(players.reduce((a,p)=>a+p.final,0),47);
    assert.equal(players.reduce((a,p)=>a+p.won,0),data.variants[mask].total);
  }
  const {layers,players}=settlePots(data,4,0);
  assert.deepEqual(layers.map(x=>x.winners),[['BB']]);
  assert.deepEqual(players.map(p=>p.final),[12,12,13.5,9.5]);
  const walk=settlePots(data,0,0);
  assert.equal(walk.board,null);
  assert.deepEqual(walk.players.map(p=>p.final),[18.5,12,13.5,3]);
});

test('a short blind already all-in plays the main pot even if the opener folds',()=>{
  const id='fu-11588-HJ-BB';
  const data=potData({id,calls:[],holdings:{HJ:'7s7d',SB:'AsKs',BB:'QhQc'},boards});
  const {layers,players}=settlePots(data,0,0);
  assert.deepEqual(layers[0].winners,['SB']);
  assert.deepEqual(players.map(p=>[p.seat,p.final]),[['HJ',23],['SB',23],['BB',5]]);
});

test('even a hand initially folded needs two distinct cards for later toggles',()=>{
  for(const changes of [
    {holdings:undefined},{boards:undefined},{holdings:{...holdings,HJ:'5h4h'}},
    {holdings:{...holdings,BB:'JhAh'}},{holdings:{...holdings,BTN:'JzJc'}},
    {boards:[boards[0],boards[0]]},{boards:[boards[0],'9s5s2d8h']},
    {boards:[boards[0],'9s5s2d8hJc']},{boards:[boards[0],'9s5s2d8h9s']},
  ])assert.throws(()=>potData({...example,calls:['SB'],...changes}));
});

test('Markdown retains all board/caller alternatives and the winner of each side pot',()=>{
  const text=potText(example);
  for(const board of ['9♠️5♠️2🔷8❤️3♠️','9♠️5♠️2🔷8❤️J♠️','9♠️5♠️2🔷8❤️7☘️'])assert.ok(text.includes(board));
  assert.match(text,/7♠️7🔷/);
  assert.match(text,/主池 17bb.*BB.*邊池 1 24bb.*BTN.*邊池 2 4bb.*SB/);
  assert.match(text,/47bb.*BTN、SB、BB/);
  assert.match(text,/BTN 棄牌、SB 棄牌、BB 跟注.*9\.5bb.*12bb.*13\.5bb/);
});
