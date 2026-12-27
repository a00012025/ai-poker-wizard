import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {packStudy,unpackStudy} from './study-wire.mjs';
import {sliceStudy,applySlice,readSlices} from './study-slices.mjs';

function decision(board='',extra={}){
  return {
    actor:'BTN',depth:30,stacks:Array(8).fill(30),mode:'ChipEV',gametype:'MTTGeneral',
    board,line:['F-F-F-F-F-R2.1-F-C','X',''],url:'原解 / '+board+'🂡',
    actions:[{code:'X'},{code:'RAI'}],
    hands:{AQs:{reach:1,freq:[-0,1],ev:[null,-.000000001]}},
    ...extra,
  };
}

function sample(){
  const n=decision('Ad6s2h');
  const rows=[['AsQs',5,100],['KsQs',6,98]];
  const other={...n,board:'Ad6s2h9c',line:[n.line[0],'X-R1.9-C','']};
  return {
    'deals.json':{turn:{players:{BTN:{rows:'[["AsQs",1.0,0.123456789]]'}}}},
    'equity.json':{flop:{board:n.board,url:n.url,family:'aceDry',
      players:{BTN:{equity:41,rows},BB:{equity:59,rows:[['Qd5s',5,.0001]]}}}},
    'nodes.json':{turn:other,pre:decision('',{mass:[0,10],mixes:{AQs:[0,20]}}),flop:n,
      first:decision('',{line:['','',''],mass:Array(169).fill(1)}),next:decision('Ad6s2c')},
    'notes.json':{txt:'中文 $ 和 ` 及 🂡',zero:-0},
    'steps.json':[{value:4},{value:3}],
    'suit-decisions.json':{flop:{actions:['X','RAI'],rows:'[["AsQs",1.0,153,100000,0,20,-20]]'}},
  };
}

const part=({data,index},name,memo)=>unpackStudy(data.slice(...index[name]),memo);

test('metadata supports menus without downloading exact decisions or decoding the curves',()=>{
  const source=sample(),bundle=sliceStudy(source),meta=part(bundle,'meta');
  assert.deepEqual(Object.keys(meta['nodes.json']),['pre','first']);
  assert.deepEqual(meta['equity.json'],{});
  assert.deepEqual(meta['deals.json'],{});
  assert.deepEqual(meta['suit-decisions.json'],{});
  const boards=part(bundle,'meta-boards');
  assert.deepEqual(Object.keys(boards['nodes.json']),['turn','flop','next']);
  assert.deepEqual(Object.keys(boards['deals.json']),['turn']);
  assert.deepEqual(Object.keys(boards['suit-decisions.json']),['flop']);
  assert.equal(boards['suit-decisions.json'].flop,undefined);
  assert.deepEqual(boards['steps.json'],[]);
  applySlice(meta,boards);
  const {pre,first,flop,next}=meta['nodes.json'];
  const {BTN,BB}=meta['equity.json'].flop.players;
  assert.equal(BTN.thin,false);
  assert.equal(BB.thin,true);
  assert.equal(BTN.rows,undefined);
  assert.equal(flop.url,meta['equity.json'].flop.url);
  assert.equal(pre.hands,undefined);
  assert.equal(pre.url,undefined);
  assert.equal(pre.hasMass,true);
  assert.equal(pre.fullMass,false);
  assert.equal(first.fullMass,true);
  assert.equal(flop.hasMass,false);
  assert.deepEqual(Object.keys(meta['nodes.json']),Object.keys(source['nodes.json']));
  assert.equal(meta.$chunks.flop,meta.$chunks.turn);
  assert.notEqual(meta.$chunks.flop,meta.$chunks.next);
  assert.equal(next.hands,undefined);
  assert.match(meta.$chunks.flop,/^b-/);
  assert.match(meta.$chunks.pre,/^p-/);
  assert.notEqual(meta.$chunks.pre,meta.$chunks.first);
  assert.ok(bundle.index.notes&&bundle.index.steps);
});

test('browser mounts only one board in place and preserves lazy fields, mixed strategies and key order',()=>{
  const source=sample(),bundle=sliceStudy(source),files=part(bundle,'meta-boards');
  const nodes=files['nodes.json'],flop=nodes.flop,player=files['equity.json'].flop.players.BTN;
  const list=files['steps.json'];
  const key=files.$chunks.flop;
  assert.equal(applySlice(files,part(bundle,key)),files);
  assert.equal(nodes.pre,undefined);
  applySlice(files,part(bundle,'meta'));
  assert.equal(files['nodes.json'],nodes);
  assert.equal(nodes.flop,flop);
  assert.equal(files['equity.json'].flop.players.BTN,player);
  assert.equal(nodes.next.hands,undefined);
  assert.equal(nodes.pre.hands,undefined);
  assert.equal(typeof Object.getOwnPropertyDescriptor(flop,'hands').get,'function');
  assert.equal(typeof Object.getOwnPropertyDescriptor(player,'rows').get,'function');
  assert.equal(flop.hands,flop.hands);
  assert.deepEqual(nodes.turn,source['nodes.json'].turn);
  assert.deepEqual(files['deals.json'],source['deals.json']);
  for(const id of Object.keys(bundle.index).reverse()){
    if(id!=='meta'&&id!=='meta-boards'&&id!==key)applySlice(files,part(bundle,id));
  }
  assert.equal(files['steps.json'],list);
  for(const name of Object.keys(source)){
    assert.deepEqual(files[name],source[name]);
    assert.equal(JSON.stringify(files[name]),JSON.stringify(source[name]));
  }
});

test('a table stays together, without mixing preflop formats or unrelated flops and turns',()=>{
  const stacks=[10,20,40,30,30,30,30,30],open={line:['','','']};
  const nodes={
    first:decision('',open),single:decision('',{...open,gametype:'MTTGeneral_8m'}),
    equal:decision(),asym:decision('',{stacks}),icm:decision('',{stacks,mode:'ICM'}),
    pko:decision('',{stacks,mode:'PKO'}),second:decision('',{stacks,mode:'PKO',actor:'SB',depth:20}),
    flop:decision('7d6c5c'),other:decision('7d6c5c',{depth:40}),line:decision('7d6c5c',{line:['R2-C','','']}),
  };
  const bundle=sliceStudy({'nodes.json':nodes});
  const ids=applySlice(part(bundle,'meta'),part(bundle,'meta-boards')).$chunks;
  assert.equal(ids.pko,ids.second);
  assert.equal(new Set(Object.values(ids)).size,Object.keys(nodes).length-1);
  assert.equal(ids.single,'p-single');
  assert.equal(ids.first,'p-open');
});

test('repeated table layouts and action menus fit in a small index, with mutable seats kept independent',()=>{
  const positions=['UTG','UTG+1','LJ','HJ','CO','BTN','SB','BB'];
  const table={positions,bounties:Array(8).fill(null),stacks:Array(8).fill(30),gametype:'MTTGeneral'};
  const source=Object.fromEntries(Array.from({length:120},(_,i)=>['d'+i,decision('',{
    ...table,actions:[{code:'F',jam:false,freq:i===0?-0:i/120},{code:'RAI',jam:true,freq:1-i/120}],
  })]));
  const bundle=sliceStudy({'nodes.json':source});
  const meta=part(bundle,'meta'),{d0,d1}=meta['nodes.json'];
  assert.ok(bundle.data.slice(...bundle.index.meta).length<JSON.stringify(Object.keys(source).map(()=>table)).length);
  assert.equal(Object.is(d0.actions[0].freq,-0),true);
  for(const key of ['positions','stacks','bounties','actions'])assert.notEqual(d0[key],d1[key],key);
  d0.actions[0].code='C';
  assert.equal(d1.actions[0].code,'F');
});

test('an unfamiliar action menu or extra field preserves all fields, precision and order',()=>{
  const extra={actions:[{jam:false,code:'F',freq:0,disabled:true},{code:'RAI',jam:true,freq:1}],
    bounties:[0,-0,null],notes:{anything:['new']}};
  const nodes={a:decision('',extra),b:decision('',{...extra,bounties:[0,0,null]})};
  const bundle=sliceStudy({'nodes.json':nodes});
  const meta=part(bundle,'meta');
  applySlice(meta,part(bundle,meta.$chunks.a));
  assert.deepEqual(meta['nodes.json'],nodes);
  assert.equal(JSON.stringify(meta['nodes.json']),JSON.stringify(nodes));
});

test('stringified Worker functions restore complete snapshots and discard decoded rows after a request',()=>{
  const source=sample(),{data,index,manifest}=sliceStudy(source);
  const memo=new Map();
  const restore=Function('const applySlice='+applySlice+';return ('+readSlices+');')();
  const files=restore(data,index,manifest,unpackStudy,memo);
  assert.equal(memo.size,0);
  const first=files['nodes.json'].flop.hands;
  assert.equal(memo.size,1);
  assert.equal(files['nodes.json'].flop.hands,first);
  memo.clear();
  assert.notEqual(files['nodes.json'].flop.hands,first);
  assert.deepEqual(files,source);
  assert.equal(JSON.stringify(files),JSON.stringify(source));
});

test('one render shares each selected preflop table, the next releases both index and decoded hands',()=>{
  const source=sample(),table=source['nodes.json'];
  table.same={...table.pre,url:'另一個座位',actor:'CO',grid:'0'.repeat(169)};
  const {data,index,manifest,chunks}=sliceStudy(source);
  const calls=[],memo=new Map();
  const text={slice(start,end){
    const key=Object.keys(index).find(k=>index[k][0]===start);
    if(key.startsWith('p-')||key.startsWith('b-'))calls.push(key);
    return data.slice(start,end);
  }};
  const {pre,first,same}=readSlices(text,index,manifest,unpackStudy,memo)['nodes.json'];
  assert.equal(chunks.pre,chunks.same);
  assert.notEqual(chunks.pre,chunks.first);
  assert.equal(first.fullMass,true);
  assert.equal(same.fullGrid,true);
  assert.deepEqual(calls,[]);
  const {hands,mass,mixes}=pre;
  assert.deepEqual(pre,table.pre);
  assert.deepEqual(same,table.same);
  assert.equal(pre.hands,hands);
  assert.deepEqual(calls,[chunks.pre]);
  memo.clear();
  assert.notEqual(pre.hands,hands);
  assert.notEqual(pre.mass,mass);
  assert.notEqual(pre.mixes,mixes);
  assert.deepEqual(pre,table.pre);
  assert.deepEqual(first,table.first);
  assert.deepEqual(same.hands,table.same.hands);
  assert.deepEqual(calls,[chunks.pre,chunks.pre,chunks.first]);
});

test('report families retain source order and precision and expand per seat per request',()=>{
  const trips={bet:-0,eq:0.123456789,board:'AsAdAc'},pairLow={bet:97.07,eq:null,board:'2d2s4h'};
  const files={'matchups.json':[
    {oop:{groups:{trips,pairLow}},ip:{groups:{pairLow,trips}}},
    {oop:{status:'missing'},ip:{groups:{trips,pairLow:{...pairLow,extra:0}}}},
  ]};
  const wire=packStudy(files,{report:{callers:['a','b']}});
  const memo=new Map(),worker=unpackStudy(wire,memo);
  const {oop,ip}=worker['matchups.json'][0];
  assert.equal(memo.size,0);
  const first=oop.groups;
  assert.deepEqual(Object.keys(first),['trips','pairLow']);
  assert.equal(oop.groups,first);
  assert.equal(memo.size,1);
  assert.deepEqual(Object.keys(ip.groups),['pairLow','trips']);
  memo.clear();
  assert.notEqual(oop.groups,first);
  assert.deepEqual(worker,files);
  assert.deepEqual(unpackStudy(wire),files);
});

test('report slots survive reordered seats and exceptions without rounding tiny bets or switching board suits',()=>{
  const groups=(board,bet,ev)=>({all:{board,bet,ev},other:{board:'AcKsQh',bet:3.01,ev:0.001}});
  const matches=[
    {oop:{groups:groups('Ah6d3c',71.4,11.805)},ip:{groups:groups('9s9h9c',99.123456,1.01)}},
    {oop:{status:'missing'},ip:{groups:groups('Ac6s3h',0,-0)}},
    {oop:{groups:groups('KsQsTs',0.01,0.002)},ip:{groups:groups('2h2d2s',100,180.691)}},
    {oop:{groups:groups('Ad6c3h',0,323.437)},ip:{groups:groups('KdJcTc',91.71,116.59)}}
  ];
  const files={'matchups.json':matches};
  const wire=packStudy(files,{report:{callers:['a','b','c','d']}});
  const cache=new Map(),fromWorker=unpackStudy(wire,cache)['matchups.json'];
  assert.deepEqual(fromWorker[3].ip.groups,matches[3].ip.groups);
  assert.equal(cache.size,1);
  assert.deepEqual(fromWorker[0].oop.groups,matches[0].oop.groups);
  cache.clear();
  assert.deepEqual(fromWorker,matches);
  assert.deepEqual(unpackStudy(wire),files);
});

test('every published decision and all exact rows survive the independent slices',()=>{
  const dir=new URL('./study/',import.meta.url);
  const files=Object.fromEntries(readdirSync(dir).filter(f=>f.endsWith('.json')).sort((a,b)=>a.localeCompare(b))
    .map(f=>[f,JSON.parse(readFileSync(new URL(f,dir),'utf8'))]));
  const bundle=sliceStudy(files),{data,index,manifest}=bundle;
  const meta=part(bundle,'meta');
  const { $chunks:groups }=meta;
  const matches=meta['matchups.json'],routes=matches.$routes;
  assert.ok(routes,'other tools can resolve the report links before loading all matchup data');
  assert.deepEqual(matches,[]);
  // Limit the cost of adding decisions independently of report coverage and
  // the number of separately addressable, immutable hand grids.
  const bytes=gzipSync(data.slice(...index.meta)).length;
  const directories=gzipSync(JSON.stringify([routes,meta.$paths])).length;
  const perDecision=(bytes-directories)/Object.keys(groups).length;
  assert.ok(perDecision<17,'preflop catalogue gzip bytes per decision '+perDecision);
  // The report can arrive with neither decision catalogue present. Its
  // backlinks and sample counts must be correct even before a tool switch.
  const report=part(bundle,'matchups');
  assert.deepEqual(Object.keys(report),['matchups.json','report-checks.json']);
  assert.deepEqual(report['report-checks.json'],files['report-checks.json']);
  const plainSize=gzipSync(JSON.stringify(files['matchups.json'])).length;
  assert.ok(gzipSync(data.slice(...index.matchups)).length<plainSize*.70,'compress the report and its menus by at least 30% compared with the matchups alone');
  const listed=report['matchups.json'];
  const callers=new Set(listed.map(m=>m.$caller));
  assert.equal(callers.size,listed.length);
  for(const m of listed){
    const key=m.$caller,node=Object.values(meta).find(table=>Object.hasOwn(table,key))?.[key];
    assert.equal(node?.actor,m.pot==='3bet'?m.opener:m.defender,key);
    assert.equal(node.mode,'ChipEV');
    assert.equal(node.gametype,m.gametype);
    assert.equal(node.depth,m.depth);
    assert.equal(node.line[0],m.line.replace(/-C(-F)*$/,''));
    assert.ok(node.actions.some(a=>a.code==='C'&&a.freq>0));
  }
  const flopSlice=part(bundle,'flops-data')['flops-data.json'];
  assert.deepEqual(flopSlice,files['flops-data.json']);
  const oldSize=gzipSync(JSON.stringify(files['flops-data.json'])).length;
  assert.ok(gzipSync(data.slice(...index['flops-data'])).length<oldSize*.86,
    'keep the expanded board comparisons smaller than the plain JSON on the wire');
  for(const role of ['ip','bb']){
    // This line carries less than 1% of all HJ holdings, unlike a typical open.
    const thin=flopSlice['10-HJ-'+role].$thinRaise;
    assert.equal(thin.rate,.009375);
    assert.equal(thin.jam,.261124);
    assert.equal(thin.price,'2');
    assert.equal(flopSlice['30-HJ-'+role].$thinRaise,undefined);
  }
  for(const {groups} of Object.values(files['flops-data.json'])){
    for(const [name,{n,count}] of Object.entries(groups))assert.deepEqual(listed.$counts[name],{n,count});
  }
  applySlice(meta,report);
  assert.equal(matches.$routes,routes);
  assert.deepEqual(matches,files['matchups.json']);
  const boards=part(bundle,'meta-boards');
  assert.ok(Object.values(groups).every(key=>key.startsWith('p-')));
  assert.ok(Object.values(boards.$chunks).every(key=>key.startsWith('b-')));
  // Every turn or new price adds one more decision to the board directory.
  // Keep immutable URLs and the independently growing report index separate.
  const boardBytes=gzipSync(data.slice(...index['meta-boards'])).length;
  const boardDirectory=gzipSync(JSON.stringify([boards.$paths,boards['matchups.json'].$boardRoutes])).length;
  const perBoardDecision=(boardBytes-boardDirectory)/Object.keys(boards.$chunks).length;
  assert.ok(perBoardDecision<60,'board catalogue gzip bytes per decision '+perBoardDecision);
  assert.deepEqual(meta.$related,{});
  assert.deepEqual(meta.$dealKeys,{});
  assert.ok(Object.keys(boards.$related).length>0);
  assert.deepEqual(boards.$related,bundle.related);
  applySlice(meta,boards);
  assert.equal(matches,meta['matchups.json']);
  assert.equal(matches.$routes,routes);
  assert.deepEqual(matches,files['matchups.json']);
  assert.deepEqual(Object.keys(groups),Object.keys(bundle.chunks));
  assert.deepEqual(groups,bundle.chunks);
  assert.equal(groups['c30-UTG'],groups['c20-SB']);
  assert.equal(groups['c30-UTG'],'p-open');
  // Switching between opening seats (including SB) reuses the BB defence.
  // The later preflop decisions stay out of this first request.
  const defense=groups['c30-BB-BTN'];
  assert.ok(defense&&groups['c30-BTN-BB3']&&groups['sq30-CO-BTN-BB']);
  assert.equal(groups['c30-BB-UTG'],defense);
  assert.equal(groups['c30-BB-SB'],defense);
  // The 30bb pair grid uses Multi Size. A Single Size defence at the same
  // seats/depth is only needed by the prize-pressure comparisons.
  const single=groups['ap-7979-HJ-BB-R2'];
  assert.ok(single);
  assert.notEqual(single,defense);
  assert.equal(single,groups['ap-7979-CO-BB-R2']);
  assert.notEqual(groups['c30-BTN-BB3'],defense);
  assert.notEqual(groups['sq30-CO-BTN-BB'],defense);
  // The bounty timeline spans the same eight starting stacks at different
  // stages. Download one series per format, including its FT seat rotations.
  for(const ids of [
    ['k11969','k11587','k10204','k12471','k17128'],
    ['t11601','t10275','t9524','t12265','t17636'],
  ]){
    const keys=ids.map(id=>groups[id+'-BB-BTN-jam']);
    assert.ok(keys.every(Boolean));
    assert.equal(new Set(keys).size,1);
  }
  assert.equal(groups['f17125-BTN'],groups['f17129-BTN']);
  // Large timelines and FT chip controls should not fetch every opening
  // position. Keep the parallel CO/BTN shoves and their stage changes in one.
  for(const [anchor,peer,other] of [
    ['t11617-BB-UTG','t11617-BB-UTG+1','t11617-BB-LJ'],
    ['fu-11601-CO-R20-SB','fu-11588-BTN-R15-SB','t11601-BB-limp'],
    ['ft-8003-CO-BTN-R2','ft-8003-BTN-BB-RAI','ft-8003-UTG-BTN-R2'],
  ]){
    const key=groups[anchor];
    assert.ok(key&&groups[other]);
    assert.equal(key,groups[peer],peer);
    assert.notEqual(key,groups[other],other);
  }
  const memo=new Map(),decoded=readSlices(data,index,manifest,unpackStudy,memo);
  assert.deepEqual(Object.keys(decoded),Object.keys(files));
  assert.equal(memo.size,0);
  let end=0;
  for(const [a,b] of Object.values(index)){
    assert.equal(a,end);
    assert.ok(b>a);
    end=b;
  }
  assert.equal(end,data.length);
  for(const [name,src] of Object.entries(files)){
    assert.deepEqual(Object.keys(decoded[name]),Object.keys(src));
    for(const [id,row] of Object.entries(src)){
      // The bubble experiments also have a hands dictionary, but have no
      // action menu. They stay intact in the lesson data, outside solver chunks.
      if(row.hands){
        if(Array.isArray(row.actions))assert.ok(index[groups[id]],name+' / '+id);
        else assert.equal(Object.hasOwn(groups,id),false,name+' / '+id);
      }
      const stored=decoded[name][id];
      assert.deepEqual(stored,row,name+' / '+id);
      assert.deepEqual(Object.keys(stored),Object.keys(row),name+' / '+id);
      memo.clear();
    }
  }
  const cost=s=>gzipSync(s).length;
  const initial=cost(data.slice(...index.meta))+cost(data.slice(...index['p-open']));
  assert.ok(initial<cost(data)/8,'an opening book should avoid the full solver download');
});
