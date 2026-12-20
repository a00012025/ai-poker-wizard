import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import {replayEquity} from './replay-equity.mjs';
import {showdownRates} from './study/runout.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-14,`${a} != ${b}`);
const turn={
  board:'AhAdAcAs',
  players:{BB:[['Kh2c',.25],['Qh3c',.75]],BTN:[['Kh4s',.6],['5d6c',.001]]},
};

test('a shared king eliminates one pairing, not either hand, and split rivers pay half',()=>{
  // With quads on the turn, Q vs K splits only on three remaining kings.
  // Q vs 6 also splits on the three other queens and all four kings.
  // Legal pairing weights are .25*.001 : .75*.6 : .75*.001 = 1 : 1800 : 3.
  const {BB,BTN}=replayEquity(turn);
  near(BB.hands.Kh2c,85/88);
  near(BB.hands.Qh3c,(600*3+81)/(601*88));
  near(BTN.hands.Kh4s,85/88);
  near(BTN.hands['5d6c'],(3+3*7)/(4*88));
  near(BB.equity,(85+1800*3+3*81)/(1804*88));
  near(BTN.equity,(3+1800*85+3*7)/(1804*88));
});

test('common factors in tiny reaches cancel before their products can underflow',()=>{
  const players=Object.fromEntries(Object.entries(turn.players).map(([seat,rows])=>
    [seat,rows.map(([combo,weight])=>[combo,weight*1e-180])]));
  const result=replayEquity({board:turn.board,players});
  near(result.BB.equity,(85+1800*3+3*81)/(1804*88));
  near(result.BTN.hands['5d6c'],(3+3*7)/(4*88));
});

test('on a flop, reverse enumeration reproduces every hand on both sides, including tiny reaches',()=>{
  const board='Ah6d4h';
  const players={
    BB:[['QsJh',1.56e-7],['5h3h',2.41e-7],['Ac6c',.0012]],
    BTN:[['JhQs',.32],['8d7c',.77],['AcKh',.001],['6s6c',.42]],
  };
  const output=replayEquity({board,players});
  for(const [seat,other] of [['BB','BTN'],['BTN','BB']]){
    const side=output[seat];
    assert.deepEqual(Object.keys(side.hands),players[seat].map(([hand])=>hand));
    let total=0,won=0;
    for(const [hero,reach] of players[seat]){
      let mass=0,share=0;
      for(const [villain,weight] of players[other]){
        if(new Set((hero+villain).match(/../g)).size!==4)continue;
        const [reverse]=showdownRates(board,villain,[hero]);
        mass+=weight;
        share+=weight*(1-reverse);
      }
      near(side.hands[hero],share/mass);
      total+=reach*mass;
      won+=reach*share;
    }
    near(side.equity,won/total);
  }
});

test('invalid inputs and hands with no possible opponent must fail without dropping rows',()=>{
  for(const board of ['AhAd','AhAdAcAsKh','AhAdAh','Ah4xTc','Ah4h2c']){
    assert.throws(()=>replayEquity({...turn,board}));
  }
  const {BB,BTN}=turn.players;
  for(const players of [
    null,[],{BB},{BB,BTN,SB:BB},{BB,unknown:BTN},{BB:[],BTN},
    {BB:[...BB,['2cKh',.3]],BTN},{BB:[['2c2c',.3]],BTN},
    {BB,BTN:[['Kh3c',.3]]},{BB:[...BB,['Kh5d',.8]],BTN},
    {BB,BTN:[['QcXX',.5]]},{BB,BTN:[['QcQd',.5,0]]},{BB,BTN:[null]},
  ])assert.throws(()=>replayEquity({board:turn.board,players}));
  for(const reach of [0,-.3,1.1,NaN,Infinity,'1',null,true]){
    assert.throws(()=>replayEquity({board:turn.board,players:{BB,BTN:[['6s6d',reach]]}}));
  }
});

test('stdin CLI prints exactly one result on success and no partial output or input on errors',()=>{
  const run=input=>spawnSync(process.execPath,[fileURLToPath(new URL('./replay-equity.mjs',import.meta.url))],
    {input,encoding:'utf8'});
  const good=run(JSON.stringify({board:'AhKhQh',players:{LJ:[['JhTh',.00001]],SB:[['5c4c',.8]]}}));
  assert.equal(good.status,0,good.stderr);
  assert.equal(good.stderr,'');
  assert.deepEqual(JSON.parse(good.stdout),{LJ:{equity:1,hands:{JhTh:1}},SB:{equity:0,hands:{'5c4c':0}}});
  for(const bad of ['invalid-private-input',JSON.stringify({...turn,board:'invalid-private-input'})]){
    const result=run(bad);
    assert.notEqual(result.status,0);
    assert.equal(result.stdout,'');
    assert.doesNotMatch(result.stderr,/invalid-private-input/);
  }
});
