import {jointDeal} from './study/deal-mass.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {applySlice,readSlices,sliceStudy} from './study-slices.mjs';
import {unpackStudy} from './study-wire.mjs';
import {decisionAssets,studyStore} from './study-store.mjs';
import {priorDecision} from './study/seat-history.js';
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

test('filling turn hand details leaves the unchanged opening flop URL cacheable',()=>{
  const thinTurns=Object.fromEntries(selected.map(id=>{
    const n=nodes[id];
    return [id,n.board.length===6?n:{...n,hands:{}}];
  }));
  const before=sliceStudy({...source,'nodes.json':thinTurns});
  assert.ok(bundle.chunks[root]&&before.chunks[root]);
  assert.equal(bundle.paths[bundle.chunks[root]],before.paths[before.chunks[root]]);
});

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

test('the opening curve shows both prices and every same-seat turn outcome without fetching the turn solves',async()=>{
  const {files,decisions,requests}=open();
  await decisions([bet],[],'curve');
  assert.equal(decisions([bet],[],'bins'),null);
  for(const id of [small,large,'xr-call']){
    assert.deepEqual(files['reply-equity.json'][id],replies[id]);
    assert.deepEqual(files['thin-replies.json'][id],thin[id]);
  }
  const next=selected.filter(id=>nodes[id].board.length===8&&priorDecision(nodes,nodes[id])===bet);
  for(const id of [turn,called,root+'Kd-X','xx-9c-X'])assert.ok(next.includes(id));
  for(const id of selected.filter(id=>nodes[id].board.length===8)){
    assert.equal(files['suit-decisions.json'][id],undefined);
    assert.equal(files['deals.json'][id],undefined);
    assert.equal(files['reply-equity.json'][id],undefined);
    assert.equal(files['nodes.json'][id].hands,undefined);
    const {BTN,BB}=files['equity.json'][id].players;
    assert.equal(BTN.rows,undefined);
    assert.equal(BB.rows,undefined);
    assert.equal(BB.outcomes,undefined);
    if(!next.includes(id)){
      assert.equal(BTN.outcomes,undefined);
      continue;
    }
    // Compare every live physical combo, including the 43.5 / 43.5 split
    // of Ad9c at xx-2h-X. A missing or tied top action changes the label.
    const records=JSON.parse(suits[id].rows);
    assert.equal(BTN.outcomes.size,records.length);
    for(const [combo,,q,...raw] of records){
      const rates=raw.slice(0,nodes[id].actions.length);
      const max=Math.max(...rates),leaders=rates.flatMap((v,i)=>v===max?[i]:[]);
      assert.deepEqual(BTN.outcomes.get(combo),{combo,equity:q/1000,top:max/100000,leaders});
    }
  }
  for(const id of [root,bet,small,large,'xr-call'])assert.deepEqual(files['deals.json'][id],deals[id]);
  assert.ok(requests.length<=3);
  const bytes=requests.reduce((sum,key)=>sum+gzipSync(part(key)).length,0);
  assert.ok(bytes<375000);
  const full=new Set([root,small,...next].map(id=>bundle.chunks[id]));
  assert.ok(bytes<[...full].reduce((sum,key)=>sum+gzipSync(part(key)).length,0)*.6);
  const before=requests.length;
  await decisions([bet],[],'joint');
  assert.equal(requests.length,before);
  assert.deepEqual(files['deals.json'][bet],deals[bet]);
  assert.equal(files['deals.json'][turn],undefined);
  assert.equal(decisions([bet],[],'solo'),null);
  for(const id of next){
    await decisions([id],[],'curve');
    assert.deepEqual(files['suit-decisions.json'][id],suits[id]);
    assert.deepEqual(files['equity.json'][id],charts[id]);
    assert.deepEqual(files['deals.json'][id],deals[id]);
  }
});

test('a turn comparison can change seats with one deal per line and defer every bet response and flop',async()=>{
  const {files,decisions,requests}=open();
  await decisions([turn,called]);
  assert.equal(requests.length,2);
  assert.equal(decisions(['xx-2h',root+'2h']),null);
  for(const id of [turn,called,'xx-2h',root+'2h']){
    assert.deepEqual(files['deals.json'][id],deals[id],id);
    assert.deepEqual(files['equity.json'][id],charts[id],id);
    assert.deepEqual(files['suit-decisions.json'][id],suits[id],id);
    assert.deepEqual(files['nodes.json'][id].hands,nodes[id].hands,id);
  }
  for(const id of [root,bet,small,'xx-9c','xx-2h-vs-R3p15','xx-2h-X-vs-R7p1']){
    assert.equal(files['nodes.json'][id].hands,undefined,id);
    assert.equal(files['deals.json'][id],undefined,id);
    assert.equal(files['reply-equity.json'][id],undefined,id);
  }
  await decisions([turn],[],'curve');
  assert.deepEqual(files['suit-decisions.json'][bet],suits[bet]);
  assert.deepEqual(files['reply-equity.json']['xx-2h-X-vs-R7p1'],replies['xx-2h-X-vs-R7p1']);
  assert.equal(requests.length,new Set(requests).size);
});

test('on a turn, trace the previous flop decision and the current line, leaving a different line cold',async()=>{
  const {files,decisions,requests}=open();
  await decisions([turn],[],'deal');
  for(const id of [turn,'xx-2h',bet])assert.deepEqual(files['suit-decisions.json'][id],suits[id]);
  for(const id of [turn,'xx-2h','xx-2h-X-vs-R7p1'])assert.deepEqual(files['deals.json'][id],deals[id]);
  assert.deepEqual(files['suit-decisions.json']['xx-2h-vs-R3p15'],suits['xx-2h-vs-R3p15']);
  assert.deepEqual(files['reply-equity.json']['xx-2h-X-vs-R7p1'],replies['xx-2h-X-vs-R7p1']);
  for(const id of ['xx-9c','xx-9c-X','xx-Kd-vs-R1p15']){
    assert.ok(suits[id],id);
    assert.equal(typeof files['suit-decisions.json'][id],'undefined',id);
    assert.equal(typeof files['reply-equity.json'][id],'undefined',id);
  }
  assert.equal(files['deals.json'][called],undefined);
  assert.equal(files['suit-decisions.json'][called],undefined);
  assert.equal(files['deals.json'][bet],undefined);
  assert.equal(requests.length,new Set(requests).size);
  assert.ok(requests.length<=3);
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

test('packed charts compute identical legal deals without rebuilding JSON text',async t=>{
  const {files,decisions}=open();
  await decisions([bet],[],'curve');
  const original=deals[bet],chart=charts[bet];
  const expected=jointDeal(bet);
  t.after(()=>{deals[bet]=original;charts[bet]=chart;});
  charts[bet]=files['equity.json'][bet];
  deals[bet]=files['deals.json'][bet];
  for(const player of Object.values(deals[bet].players)){
    Object.defineProperty(player,'rows',{get(){throw Error('recreated deal JSON');}});
  }
  assert.deepEqual(jointDeal(bet),expected);
});
