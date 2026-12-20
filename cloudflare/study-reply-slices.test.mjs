import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {packStudy,unpackStudy} from './study-wire.mjs';
import {sliceStudy,readSlices} from './study-slices.mjs';

const file='reply-equity.json';
const read=name=>JSON.parse(readFileSync(new URL('./study/'+name,import.meta.url),'utf8'));
const replies=read(file);
const root='c30-BTN-7d6c5c-X',small=root+'B',large=root+'-vs-R3p15';
const lead='c20-BTN-7d6c5c',shove=lead+'-vs-RAI';

test('a price menu can decode its combo index while keeping the branch matrices out of memory',()=>{
  const text=packStudy({[file]:replies});
  const memo=new Map(),prices=unpackStudy(text,memo)[file];
  assert.ok(text.length<JSON.stringify(replies).length/2);
  assert.equal(memo.size,0);
  const price=prices[small];
  assert.equal(price.combos,replies[small].combos);
  assert.equal(memo.size,1);
  assert.equal(typeof Object.getOwnPropertyDescriptor(price,'rows').get,'function');
  assert.equal(typeof Object.getOwnPropertyDescriptor(price,'kept').get,'function');
  const before=price.rows;
  assert.equal(price.rows,before);
  memo.clear();
  assert.notEqual(price.rows,before);
  assert.deepEqual(price,replies[small]);
});

test('column deltas preserve missing actions, zero equity and both bounds, with a fallback for nonstandard rows',()=>{
  const combos='AsQdQhAsQdAhAsQs',actions=['F','C','RAI'];
  const hand={combos,actions,rows:[[100000,null,0],[null,0,1],[0,100000,99999],[1,0,null]],
    kept:[100000,0,null,1]};
  const cases={[file]:{
    signed:{...hand,kept:[-0,null,0,1]},
    wider:{...hand,rows:[[0,-1,0],[0,.001,0],[null,null,null],[0,0,100001]]},
    missing:{...hand,kept:null},
    empty:{actions:[],combos:'',rows:[],kept:[]},
    unaligned:{...hand,combos:'AsQd'},
    custom:{...hand,combos:'zzQdQhAsQdAhAsQs'},
    hand,
  }};
  assert.deepEqual(unpackStudy(packStudy(cases)),cases);
});

function pairedBoards(){
  const source={[file]:replies,'nodes.json':read('nodes.json'),
    'priced-replies.json':read('priced-replies.json'),'equity.json':read('equity.json')};
  const ids=[root,small,large,lead,shove];
  return sliceStudy(Object.fromEntries(Object.entries(source).map(([name,records])=>
    [name,Object.fromEntries(ids.filter(id=>Object.hasOwn(records,id)).map(id=>[id,records[id]]))])));
}

test('the Worker selects the paid price and player on each request and evicts all decoded board data',()=>{
  const {data,index,manifest}=pairedBoards(),memo=new Map();
  const files=readSlices(data,index,manifest,unpackStudy,memo);
  const table=files[file],players=files['equity.json'][small].players;
  assert.equal(Object.hasOwn(table,root),false);
  assert.equal(table[root],undefined);
  assert.equal(memo.size,0);
  const selected=table[small],other=table[large];
  assert.deepEqual(selected,replies[small]);
  assert.deepEqual(other,replies[large]);
  assert.equal(memo.size,1);
  const first=players.BTN.rows;
  assert.equal(selected.combos,first.map(([combo])=>combo).join(''));
  assert.notEqual(first,players.BB.rows);
  assert.equal(table[small],selected);
  assert.equal(table[shove].hero,'BB');
  assert.equal(table[shove].actor,'BTN');
  assert.equal(memo.size,2);
  memo.clear();
  assert.notEqual(table[small],selected);
  assert.notEqual(players.BTN.rows,first);
  assert.deepEqual(table[small],selected);
  assert.deepEqual(players.BTN.rows,first);
});

test('a broken board fails only when opened and cannot borrow a live response from another depth',()=>{
  const {data,index,manifest}=pairedBoards();
  const meta=unpackStudy(data.slice(...index['meta-boards'])),[i]=index[meta.$chunks[shove]];
  const damaged=data.slice(0,i)+'!'+data.slice(i+1);
  const memo=new Map();
  const files=readSlices(damaged,index,manifest,unpackStudy,memo);
  assert.equal(files['priced-replies.json'][shove].actor,'BTN');
  assert.deepEqual(files[file][small],replies[small]);
  assert.throws(()=>files[file][shove],SyntaxError);
  assert.equal(memo.size,1);
  memo.clear();
  assert.throws(()=>files['equity.json'][shove].players.BB.rows,SyntaxError);
  assert.equal(memo.size,0);
  assert.deepEqual(files[file][large],replies[large]);
});
