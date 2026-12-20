import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInThisContext} from 'node:vm';
import {packStudy,unpackStudy} from './study-wire.mjs';

const file='deals.json';
const dense='[["2d2c",1.0,0.0169472098],["KsQh",1.56000014819e-07,1.00000018],["QhKs",0.120,0.0000000000000001]]';
const edge='[["As2s",-0.0,0],["As2h",0.9999999999999999,-0],["3h2c",1,1.0],["AdQh",0,1.2345678912e-06]]';
const point=(first,second)=>({board:'7d6c5c',depth:30,line:['F-F-F-F-F-R2.1-F-C','',''],
  players:{BTN:{equity:.538724123456789,rows:first},BB:{equity:.461275876543211,rows:second}}});

test('one requested range expands per Worker request, preserving exact decimal spellings and card order',()=>{
  const source={a:point(dense,edge),b:point(edge,dense)};
  const packed=packStudy({[file]:source});
  const memo=new Map();
  const data=unpackStudy(packed,memo)[file];
  assert.deepEqual(Object.keys(data),['a','b']);
  const first=data.a.players.BTN;
  assert.equal(first.equity,source.a.players.BTN.equity);
  assert.equal(memo.size,0);
  assert.equal(first.rows,dense);
  assert.equal(memo.size,1);
  assert.equal(first.rows,dense);
  assert.equal(memo.size,1);
  assert.equal(data.b.players.BTN.rows,edge);
  assert.equal(memo.size,2);
  memo.clear();
  assert.equal(first.rows,dense);
  assert.equal(memo.size,1);
  assert.deepEqual(data,source);
});

test('the browser decodes the same raw-template string once per player, isolated from legacy equity and suit rows',()=>{
  const suits={actions:['X'],rows:'[["As2s",1.0,153,100000,-11]]'};
  const legacy={players:{BTN:{rows:[['As2s',10,72]]}}};
  const input={[file]:{spot:point(edge,dense)},'suit-decisions.json':{spot:suits},'equity.json':{spot:legacy},
    note:{label:'` ${notAnExpression}'}};
  const wire=packStudy(input);
  assert.doesNotMatch(wire,/`|\$\{/);
  // bundle-site ships just this function to the browser, without pack helpers.
  const decoded=runInThisContext('('+unpackStudy.toString()+')(String.raw`'+wire+'`)');
  const {BB,BTN}=decoded[file].spot.players;
  const pending=p=>typeof Object.getOwnPropertyDescriptor(p,'rows').get==='function';
  assert.ok(pending(BB)&&pending(BTN));
  assert.equal(BB.rows,dense);
  assert.ok(!pending(BB)&&pending(BTN));
  BB.rows='[]';
  assert.equal(BTN.rows,edge);
  assert.deepEqual(decoded['suit-decisions.json'].spot,suits);
  assert.deepEqual(decoded['equity.json'].spot,legacy);
  assert.deepEqual(unpackStudy(wire),input);
});

test('irregular range strings, null fields and empty seats survive alongside compact rows',()=>{
  const input={[file]:{
    empty:point('[]',null),
    custom:point('[ [ "As2s", 0.3, 0.302 ] ]','[["As2s",1,null],["other",2,4]]'),
    signed:point('[["AsQs",0.000000000000000000001,0.9999999999999999]]',dense),
    later:point('[["AhTc",1.23e-4,-1.1e-6]]',edge),
  }};
  assert.deepEqual(unpackStudy(packStudy(input)),input);
});

test('a shared range keeps independent equity at each price, including a mixed decimal fallback',()=>{
  const same=dense.replace('0.0169472098','0.74').replace('1.00000018','0.0');
  const reordered='[["QhKs",0.120,0.03],["2d2c",1.0,0.024],["KsQh",1.56000014819e-07,1]]';
  const data={small:point(dense,edge),big:point(same,reordered),jam:point(dense,edge)};
  const memo=new Map();
  const decoded=unpackStudy(packStudy({[file]:data}),memo)[file];
  assert.equal(decoded.big.players.BTN.rows,same);
  assert.equal(decoded.small.players.BTN.rows,dense);
  assert.equal(decoded.big.players.BB.rows,reordered);
  assert.equal(memo.size,3);
  assert.deepEqual(decoded,data);
});

test('the shipped combinations stay out of the startup JSON and use less than a third of their escaped wire size',()=>{
  const data=JSON.parse(readFileSync(new URL('./study/deals.json',import.meta.url),'utf8'));
  const size=Buffer.byteLength(JSON.stringify(data));
  const wire=packStudy({[file]:data});
  assert.ok(wire.indexOf('\n')<size/50,'large decimal arrays would have to be parsed at startup');
  assert.ok(Buffer.byteLength(wire)<size/3);
  const memo=new Map();
  const decoded=unpackStudy(wire,memo)[file];
  for(const point of Object.values(decoded)){
    for(const p of Object.values(point.players)){
      assert.equal(typeof Object.getOwnPropertyDescriptor(p,'rows').get,'function');
    }
  }
  assert.equal(memo.size,0);
});
