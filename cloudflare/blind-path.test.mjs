import {exampleId} from './study/course/library.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {studyText} from './study/documents.js';
import {readerData,readingPage} from './study/reader.js';
import {blindBlockers} from './study/blind-blockers.js';
import {blindFiles} from './study/blind-trees.js';
import {depths} from './study/opening-book.js';
import {preflopEdge} from './study/preflop-index.js';
import nodes from './study/data.js';

const primer=articleById.get('core-bvb-preflop').lesson;

test('the reusable blind line preserves depth, actors and both sides of a 3bb commitment',()=>{
  const {blind:initial}=readerData(primer);
  const files=[...blindFiles()];
  assert.deepEqual(files.map(([url])=>url),depths.filter(d=>d!==initial.depth).map(d=>'/study/blinds/'+d+'.json'));
  const blind={roots:initial.roots,decisions:Object.assign({},initial.decisions,...files.map(([,type,json])=>{
    assert.equal(type,'application/json');
    return JSON.parse(json);
  }))};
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
  const doc=studyText('/study/lesson/'+exampleId(primer.id));
  assert.equal(doc.match(/## BvB 行動樹/g)?.length,1);
  for(const text of [doc,page]){
    assert.ok(text.includes('/study/tree/bc30-C-R3.5/66'));
    assert.ok(text.includes('3.18 組'));
    assert.ok(text.includes('1.937bb'));
  }
});

test('The blind reader sends only the chosen depth, including hands beyond the ten sample classes',()=>{
  const topic=readerData(primer).blind;
  assert.equal(Object.keys(topic.decisions[topic.roots[30]].hands).length,169);
  for(const id of Object.keys(topic.decisions))assert.equal(nodes[id].depth,30);
  const line=topic.decisions['bc30-C-R3.5-RAI'];
  assert.equal(line.hands.Q9o.ev[1],-2.677);
  assert.equal(Object.hasOwn(topic.decisions,topic.roots[80]),false);
});

test('A limp shove with 66 removes more folds than calls from the BB, even after the BB has raised',()=>{
  const page=readingPage(primer);
  const doc=studyText('/study/lesson/'+exampleId(primer.id));
  // Enumerating the legal BB holdings under its previous raise leaves
  // 327.58 folds and 155.7 calls, compared with 31.118% calls beforehand.
  for(const text of [page,doc]){
    assert.match(text,/31\.12%/);
    assert.match(text,/32\.22%/);
    assert.match(text,/155\.7 組/);
  }
});

test('A rounded-away fold cannot become a 100% call when removing a blocker',()=>{
  // The only remaining exact row in this export is AKs, even though the
  // source still gives 64.3% folds on this unusually thin 100bb line.
  const line={actions:[{fold:true,rate:.642857},{rate:.357143}],
    complete:true,hands:{AKs:{reach:.02,freq:[0,1]}}};
  assert.equal(blindBlockers(line,'66'),null);
});

test('Show the smaller calling range as a larger percentage when even more folds disappear',()=>{
  const {blind}=readerData(primer);
  const calls=blindBlockers(blind.decisions['bc30-C-R3.5-RAI'],'66').rows;
  assert.deepEqual(calls.map(r=>[+r.before.toFixed(2),+r.after.toFixed(2)]),[[355.68,327.58],[160.68,155.7]]);
  assert.ok(calls[1].share>calls[1].base);
});
