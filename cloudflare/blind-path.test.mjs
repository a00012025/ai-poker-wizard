import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {studyText} from './study/documents.js';
import {readerData,readingPage} from './study/reader.js';
import {depths} from './study/opening-book.js';
import {preflopEdge} from './study/preflop-index.js';
import nodes from './study/data.js';

const primer=articleById.get('core-bvb-preflop').lesson;

test('the reusable blind line preserves depth, actors and both sides of a 3bb commitment',()=>{
  const {blind}=readerData(primer);
  assert.deepEqual(Object.keys(blind.roots).map(Number),depths);
  for(const [d,id] of Object.entries(blind.roots)){
    assert.equal(nodes[id].actor,'SB');
    assert.equal(nodes[id].depth,+d);
  }
  const all=new Set(Object.values(blind.roots));
  for(const [id,row] of Object.entries(blind.decisions)){
    assert.equal(row.actor,nodes[id].actor);
    for(const [i,a] of row.actions.entries()){
      if(!a.next)continue;
      assert.ok(preflopEdge(nodes[id],nodes[a.next]),id);
      assert.ok(nodes[a.next].line[0].endsWith('-'+nodes[id].actions[i].code),a.next);
      assert.ok(!all.has(a.next));
      all.add(a.next);
    }
    for(const {freq} of Object.values(row.hands))assert.ok(Math.abs(1-freq.reduce((a,b)=>a+b,0))<.003,id);
  }
  assert.equal(all.size,Object.keys(blind.decisions).length);
  const hand=id=>blind.decisions[id].hands.JTo;
  assert.deepEqual(hand('d20-SB-BB-3jam'),{reach:.72,freq:[0,1],ev:[0,.204]});
  assert.deepEqual(hand('bc20-C-R3-RAI'),{reach:.432,freq:[1,0],ev:[0,-.8]});
  assert.ok(!blind.decisions['bc8-C-R3.5-RAI'].hands.AA);
  assert.ok(!readerData(articleById.get('core-rfi').lesson).blind);
});

test('the reader and exported article walk a 30bb limp through the 3.18 combos left',()=>{
  const page=readingPage(primer);
  const doc=studyText('/study/lesson/'+primer.id);
  for(const text of [doc,page]){
    assert.ok(text.includes('/study/tree/bc30-C-R3.5/66'));
    assert.ok(text.includes('3.18 組'));
    assert.ok(text.includes('1.937bb'));
  }
});
