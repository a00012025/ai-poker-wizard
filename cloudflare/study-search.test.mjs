import test from 'node:test';
import assert from 'node:assert/strict';
import {matching} from './study/learning.js';
import {seatOrder} from './study/notation.js';

function decision(actor,line,extra={}){
  return {
    actor,line:[line,'',''],positions:seatOrder,depth:30,mode:'ChipEV',board:'',
    actions:[{code:'F',freq:.6},{code:'R8',freq:.4}],...extra,
  };
}
const small=decision('SB','F-F-F-F-R2-F');
const big=decision('BB','F-F-F-F-F-R2-F');
function lessons(nodes,extra={}){
  const lesson={title:'攻防',tags:[],nodeIds:Object.keys(nodes),...extra};
  return (query,filters={})=>matching(lesson,nodes,{query,...filters});
}

test('explicit pairs require one decision, in either order and independently of how the author phrases it',()=>{
  const found=lessons({small});
  for(const query of ['30bb CO vs SB','SB 對 CO','cO×sB','sbVSco','30 BB SB×CO','CO vs SB ChipEV','CO × SB chip ev']){
    assert.ok(found(query),query);
  }
  assert.ok(found('CO vs SB',{position:'SB',mode:'ChipEV',depth:'30'}));
  assert.ok(!found('CO vs SB',{position:'CO'}),'the position filter still targets the actor');
  const unrelated=lessons({small,button:decision('BTN','F-F-F-R2-F')},{title:'CO 對 BTN，SB 對 HJ'});
  assert.ok(!unrelated('SB 對 BTN'));
  assert.ok(unrelated('SB BTN'),'plain text can still find comparisons');
  const solo=lessons({opener:decision('CO','F-F-F-F')},{title:'CO vs SB'});
  assert.ok(!solo('CO vs SB'));
  const squeeze=lessons({third:decision('SB','F-F-F-F-R2-C')},{title:'CO vs SB'});
  assert.ok(!squeeze('CO vs SB'));
});

test('typed depth, format and structured selectors cannot be borrowed from another example',()=>{
  const found=lessons({
    small,
    short:{...small,mode:'ICM',depth:20},
    other:decision('SB','F-F-R2-F-F-F',{mode:'ICM'}),
  },{title:'30bb ICM CO vs SB',tags:['PKO']});
  assert.ok(found('ICM 20bb SB 對 CO'));
  assert.ok(!found('30bb ICM CO vs SB'));
  assert.ok(!found('30bb CO vs SB',{mode:'ICM'}));
  assert.ok(!found('SB×CO',{depth:'30',mode:'PKO'}));
  assert.ok(!found('20bb CO vs SB',{depth:'30'}));
  assert.ok(!found('ICM CO vs SB',{mode:'ChipEV'}));
  assert.ok(!lessons({small},{tags:['UTG']})('CO vs SB UTG'));
});

test('position tokens distinguish UTG+1 from UTG and a big blind seat from a stack unit',()=>{
  const first=lessons({open:decision('UTG+1','F')});
  assert.ok(first('UTG+1'));
  assert.ok(first('30bb'));
  assert.ok(!first('UTG'));
  assert.ok(!first('BB'));
  const next=lessons({reply:decision('BB','F-R2-F-F-F-F-F')},{title:'UTG vs BB'});
  assert.ok(next('utg+1 VS bb'));
  assert.ok(!next('UTG vs BB'));
  assert.ok(lessons({reply:decision('BB','R2-F-F-F-F-F-F')})('UTG vs BB'));
});

test('a raise query needs both a lesson discussing it and a relevant decision, with pots restricted to postflop',()=>{
  const tags=['3bet','4bet'];
  const open=lessons({big},{tags});
  assert.ok(open('BTN vs BB 3b'));
  assert.ok(open('BTN vs BB open'));
  assert.ok(!open('BTN vs BB 4b'));
  assert.ok(!open('BTN vs BB 3bet pot'));
  assert.ok(!open('BTN vs BB SRP'));
  assert.ok(!lessons({big})('BTN vs BB 3bet'));
  assert.ok(!lessons({big},{title:'面對 3bb 開池'})('BTN vs BB 3b'));
  assert.ok(lessons({big},{title:'直接 3b jam'})('BTN vs BB 3bet'));
  const blocked=lessons({big:{...big,actions:[{code:'F'},{code:'C'}]}},{title:'BTN vs BB 3bet'});
  assert.ok(!blocked('BTN vs BB 3bet'));
  const missing=lessons({big:{...big,actions:undefined}},{tags});
  assert.ok(missing('BTN vs BB'));
  assert.ok(!missing('BTN vs BB 3b'));
  const three=lessons({btn:decision('BTN','F-F-F-F-F-R2-F-R8')},{tags});
  assert.ok(three('BB 對 BTN 3BET'));
  assert.ok(three('BTN×BB 4b'));
  const single=lessons({flop:decision('BB','F-F-F-F-F-R2-F-C',{board:'7d6c5c'})},{tags});
  assert.ok(single('BTN vs BB srp 765'));
  assert.ok(!single('BTN vs BB 3bet'));
  const four=lessons({flop:decision('BB','F-F-F-F-F-R2-F-R6-R12-C',{board:'AdQcJs'})},{tags});
  assert.ok(four('BTN vs BB 4BET pot'));
  assert.ok(!four('BTN vs BB 3bet'));
});

test('a big blind raising over a limp does not count as an open',()=>{
  const iso=lessons({sb:decision('SB','F-F-F-F-F-F-C-R3.5')});
  assert.ok(iso('SB vs BB'));
  assert.ok(!iso('SB vs BB open'));
  assert.ok(lessons({bb:decision('BB','F-F-F-F-F-F-R3.5')})('BB 對 SB 開池'));
});

test('a report binds its own pot and depth, while family tags can identify a pair without a hand table',()=>{
  const report=lessons({},{
    matchup:{opener:'CO',defender:'BTN',depth:50,pot:'3bet'},
    tags:['ChipEV','30bb','3bet','4bet','CO vs BTN'],
  });
  assert.ok(report('BTN×CO 3b 50bb'));
  assert.ok(!report('CO vs BTN 4bet'));
  assert.ok(!report('30bb CO vs BTN'));
  assert.ok(!report('CO vs BTN',{mode:'ICM'}));
  assert.ok(lessons({},{family:true,tags:['30bb','ChipEV','BTN vs BB']})('BB 對 BTN 30bb'));
});

test('同一份索引內可重複縮小與清除條件，另一份同名課程不能沿用前一桌的行動',async()=>{
  const {matchCourse}=await import('./study/learning.js');
  const first={id:'bvb',nodeIds:['a'],tags:['大盲','3bet'],title:'BTN 的 3bet 範圍'};
  const second={id:'answer',nodeIds:['a'],tags:['大盲'],title:'A5s'};
  const index={lessons:[first,second],nodes:{a:big}};
  const find=matchCourse(index);
  const other=matchCourse({...index,nodes:{a:small}});
  assert.deepEqual(find({query:'BB'}),[first,second]);
  assert.deepEqual(find({query:'BB vs BTN 3bet'}),[first]);
  assert.deepEqual(find({query:'a5s',depth:'30',position:'BB'}),[second]);
  assert.deepEqual(other({query:'BB vs BTN 3bet'}),[]);
  assert.deepEqual(find({query:'a5s',mode:'ICM'}),[]);
  assert.deepEqual(find({}),[first,second]);
  assert.deepEqual(find({query:'30 BB BTN vs BB'}),[first,second]);
});
