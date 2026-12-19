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
  const spot={actions:[{code:'F'},{code:'C'}],hands:{AQs:hand},mass:[1,0,2]};
  const source={'cases.json':{a:spot,b:{...spot,hands:{AQs:{...hand,reach:0}}}}};
  const decoded=unpackStudy(JSON.parse(packStudy(source)));
  assert.deepEqual(decoded,source);
  const {a,b}=decoded['cases.json'];
  a.mass[0]=0;
  a.hands.AQs.ev[1]=1;
  assert.equal(b.mass[0],1);
  assert.equal(b.hands.AQs.ev[1],.12345);
});
