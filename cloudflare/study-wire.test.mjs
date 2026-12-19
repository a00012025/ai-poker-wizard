import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {packStudy,unpackStudy} from './study-wire.mjs';

const dir=new URL('./study/',import.meta.url);
test('the Worker and browser recover all inputs, including exact EV, seat order and unavailable branches',()=>{
  for(const file of readdirSync(dir).filter(f=>f.endsWith('.json'))){
    const source=JSON.parse(readFileSync(new URL(file,dir),'utf8'));
    const packed=packStudy({[file]:source});
    const actual=unpackStudy(JSON.parse(packed))[file];
    assert.deepEqual(Object.keys(actual),Object.keys(source));
    for(const id of Object.keys(source)){
      assert.deepEqual(actual[id],source[id],file+' / '+id);
      if(source[id].hands)assert.deepEqual(Object.keys(actual[id].hands),Object.keys(source[id].hands),id);
    }
  }
});

test('repeated masses and hand templates do not couple unrelated decisions',()=>{
  const hand={reach:4,freq:[.0001,.9999],ev:[null,.12345]};
  const spot={actions:[{code:'F'},{code:'C'}],hands:{AQs:hand},mass:[1,0,2],mixes:{AQs:[2,18]}};
  const source={'cases.json':{a:spot,b:{...spot,hands:{AQs:{...hand,reach:0}}}}};
  const decoded=unpackStudy(JSON.parse(packStudy(source)));
  assert.deepEqual(decoded,source);
  const {a,b}=decoded['cases.json'];
  a.mass[0]=0;
  a.hands.AQs.ev[1]=1;
  a.hands.AQs.freq[0]=0;
  a.mixes.AQs[0]=0;
  assert.equal(b.mass[0],1);
  assert.equal(b.hands.AQs.ev[1],.12345);
  assert.equal(b.hands.AQs.freq[0],.0001);
  assert.equal(b.mixes.AQs[0],2);
});

test('the wire preserves signed zero, nullable actions and values outside the usual solver precision',()=>{
  const hand={reach:-0,freq:[0,.12345678901234567],ev:[null,-1e-10]};
  const base={actions:[{code:'F'},{code:'RAI'}],hands:{AQs:hand},mass:[0,1]};
  const files={'precision.json':{
    a:base,
    b:{...base,mass:[-0,1],hands:{AQs:{reach:1,freq:[-0,1],ev:[-0,1.0000000000000002]}}},
  }};
  const result=unpackStudy(JSON.parse(packStudy(files)));
  assert.deepEqual(result,files);
  assert.equal(Object.is(result['precision.json'].b.mass[0],-0),true);
});

test('a terminal row with no action columns does not offset the next hand',()=>{
  const done={actions:[],hands:{QQ:{reach:.2,freq:[],ev:[]}}};
  const later={actions:[{code:'X'}],hands:{JJ:{reach:.9,freq:[1],ev:[5]}}};
  const cases={example:{done,later}};
  const result=unpackStudy(JSON.parse(packStudy(cases)));
  assert.deepEqual(result.example.later,later);
  assert.deepEqual(result.example.done,done);
});

test('embedded labels cannot end or interpolate the browser’s raw JSON template',()=>{
  const files={plain:{note:'price $3, ${2+2}, `quoted`, \\server\\files, 第一課'}};
  const data=packStudy(files);
  assert.doesNotMatch(data,/`|\$\{/);
  assert.deepEqual(unpackStudy(JSON.parse(data)),files);
});
