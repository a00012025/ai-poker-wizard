import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {applySlice,readSlices,sliceStudy} from './study-slices.mjs';
import {unpackStudy} from './study-wire.mjs';
import {decisionAssets,studyStore} from './study-store.mjs';
import nodes from './study/data.js';
import charts from './study/equity.json' with {type:'json'};
import suits from './study/suit-decisions.json' with {type:'json'};
import deals from './study/deals.json' with {type:'json'};
import replies from './study/reply-equity.json' with {type:'json'};
import thin from './study/thin-replies.json' with {type:'json'};

const root='c30-BTN-7d6c5c',bet=root+'-X',small=bet+'B',large=bet+'-vs-R3p15';
const turn='xx-2h-X',called=root+'2h-X';
const selected=Object.keys(charts).filter(id=>charts[id].depth===30&&charts[id].board.startsWith('7d6c5c')
  &&charts[id].line[0]===charts[root].line[0]);
const source={};
for(const [file,table] of Object.entries({'nodes.json':nodes,'equity.json':charts,'deals.json':deals,
    'reply-equity.json':replies,'thin-replies.json':thin,'suit-decisions.json':suits})){
  source[file]=Object.fromEntries(selected.filter(id=>Object.hasOwn(table,id)).map(id=>[id,table[id]]));
}
const bundle=sliceStudy(source);
const part=key=>bundle.data.slice(...bundle.index[key]);

function open(){
  const requests=[];
  const store=studyStore(Object.fromEntries(Object.keys(bundle.index).map(key=>[key,key])),async key=>{
    requests.push(key);
    return new Response(part(key));
  },unpackStudy,applySlice,unpackStudy(part('meta-boards')));
  return {...store,requests};
}

test('a hand comparison needs the two opening seats once, without priced responses, turns or deals',async()=>{
  const {files,decisions,requests}=open();
  await decisions([bet]);
  assert.equal(decisions([root]),null);
  assert.equal(requests.length,1);
  for(const id of [root,bet]){
    assert.deepEqual(files['nodes.json'][id].hands.QQ,nodes[id].hands.QQ);
    assert.equal(files['suit-decisions.json'][id].rows,suits[id].rows);
    assert.deepEqual(files['equity.json'][id].players.BB.rows,charts[id].players.BB.rows);
    assert.equal(files['deals.json'][id],undefined);
  }
  for(const id of [small,large,turn,'xr-call']){
    assert.equal(files['nodes.json'][id].hands,undefined);
    assert.equal(files['suit-decisions.json'][id],undefined);
    assert.equal(files['reply-equity.json'][id],undefined);
  }
  assert.ok(gzipSync(part(requests[0])).length<65000);
});

test('a curve includes both prices, the raise and the next decisions by the same actor, not every turn',async()=>{
  const {files,decisions,requests}=open();
  await decisions([bet],[],'curve');
  assert.equal(decisions([bet],[],'bins'),null);
  for(const id of [small,large,'xr-call']){
    assert.deepEqual(files['reply-equity.json'][id],replies[id]);
    assert.deepEqual(files['thin-replies.json'][id],thin[id]);
  }
  for(const id of [turn,called,root+'Kd-X','xx-9c-X']){
    assert.deepEqual(files['suit-decisions.json'][id],suits[id]);
    assert.deepEqual(files['equity.json'][id].players.BTN.rows,charts[id].players.BTN.rows);
  }
  for(const id of ['xr-Kd','xr-Kd-X','xx-2h']){
    assert.equal(files['suit-decisions.json'][id],undefined);
  }
  for(const id of [root,bet,small,large,'xr-call'])assert.deepEqual(files['deals.json'][id],deals[id]);
  assert.ok(requests.length<=4);
  assert.ok(requests.reduce((sum,key)=>sum+gzipSync(part(key)).length,0)<375000);
  const before=requests.length;
  await decisions([bet],[],'joint');
  assert.equal(requests.length,before);
  assert.deepEqual(files['deals.json'][bet],deals[bet]);
  assert.equal(files['deals.json'][turn],undefined);
  assert.equal(decisions([bet],[],'solo'),null);
});

test('on a turn, trace the previous flop decision and the current line, leaving a different line cold',async()=>{
  const {files,decisions,requests}=open();
  await decisions([turn],[],'deal');
  for(const id of [turn,'xx-2h',bet])assert.deepEqual(files['suit-decisions.json'][id],suits[id]);
  for(const id of [turn,'xx-2h','xx-2h-X-vs-R7p1'])assert.deepEqual(files['deals.json'][id],deals[id]);
  assert.equal(files['deals.json'][called],undefined);
  assert.equal(files['suit-decisions.json'][called],undefined);
  assert.equal(files['deals.json'][bet],undefined);
  assert.equal(requests.length,new Set(requests).size);
});

test('preloads, a cold client and the Worker agree on dependencies without publishing extra files',async()=>{
  const memo=new Map();
  const server=readSlices(bundle.data,bundle.index,bundle.manifest,unpackStudy,memo);
  const layout={chunks:server.$chunks,related:server.$related};
  assert.deepEqual(Object.keys(server),Object.keys(source));
  assert.equal(memo.size,0);
  for(const id of [bet,small,large,turn,called]){
    for(const mode of [undefined,'bins','deal','joint']){
      const {decisions,requests}=open();
      await decisions([id],[],mode);
      assert.deepEqual(decisionAssets(bundle,id,mode),requests);
      assert.deepEqual(decisionAssets(layout,id,mode),requests);
    }
  }
  for(const id of ['__proto__','constructor','absent'])assert.deepEqual(decisionAssets(bundle,id,'curve'),[]);
  const row=server['deals.json'][turn],price=server['reply-equity.json'][large];
  assert.deepEqual(row,deals[turn]);
  assert.deepEqual(price,replies[large]);
  assert.equal(memo.size,2);
  memo.clear();
  assert.notEqual(server['deals.json'][turn],row);
  assert.notEqual(server['reply-equity.json'][large],price);
});
