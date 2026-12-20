import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {library} from './study/catalog.js';
import {readerData} from './study/reader.js';
import {openingState} from './study/opening.js';
import {packOpening,openingHands} from './study/opening-codec.js';
import nodes from './study/data.js';

const first=library.find(l=>l.id==='core-rfi');

test('rounded totals, extra precision and wider action menus survive between exact mixes',()=>{
  for(const rows of [
    [[0.1,0,0.9,0],[0,0.33333,0.33333,0.33333],[0,0,0,0.99999],
     [0.555555,0.444445,0,0],[0,0,0,0],[0.2,0.3,0.4,0.1],[0,0.7,0,0.3]],
    [[0,0,0,0,1],[0,0.5,0,0,0.5]],
  ]){
    const keys=['AA','AKs','AQs','AJs','ATs','A9s','A8s'].slice(0,rows.length);
    const hands=Object.fromEntries(keys.map((key,i)=>[key,{freq:rows[i]}]));
    const actions=rows[0].map((_,i)=>({code:String(i)}));
    const sample=JSON.parse(JSON.stringify({actions,...packOpening({hands,actions},keys)}));
    assert.deepEqual(openingHands(sample,keys),hands);
  }
});

test('the first lesson ships every opening grid in under half the raw and three quarters the gzip space of dense rows',()=>{
  const {opening}=readerData(first);
  const dense={...opening,nodes:{}};
  for(const [id,sample] of Object.entries(opening.nodes)){
    const {frequencies,extra,...node}=sample;
    dense.nodes[id]={...node,frequencies:opening.keys.map(key=>nodes[id].hands[key].freq)};
  }
  const current=JSON.stringify(opening),baseline=JSON.stringify(dense);
  assert.ok(Buffer.byteLength(current)<Buffer.byteLength(baseline)/2);
  assert.ok(gzipSync(current).length<gzipSync(baseline).length*0.75);
});

test('only a viewed opening seat constructs its hands, and switching back reuses those hands',()=>{
  const {opening,lesson}=JSON.parse(JSON.stringify(readerData(first)));
  const firstKey=opening.keys[0];
  let visits=0;
  Object.defineProperty(opening.keys,0,{get(){visits++;return firstKey}});
  const {nodes:samples}=openingState(lesson,opening);
  const utg=samples['c30-UTG'],btn=samples['c30-BTN'];
  assert.equal(visits,0);
  const hands=utg.hands;
  assert.ok(hands);
  assert.deepEqual(hands.AJo.freq,nodes['c30-UTG'].hands.AJo.freq);
  assert.equal(visits,1);
  assert.deepEqual(btn.hands.AJo.freq,nodes['c30-BTN'].hands.AJo.freq);
  assert.strictEqual(utg.hands,hands);
  assert.equal(visits,2);
});
