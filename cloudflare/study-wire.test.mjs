import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {packStudy,unpackStudy} from './study-wire.mjs';

const dir=new URL('./study/',import.meta.url);
test('the Worker and browser recover all inputs, including exact EV, seat order and unavailable branches',()=>{
  for(const file of readdirSync(dir).filter(f=>f.endsWith('.json'))){
    const source=JSON.parse(readFileSync(new URL(file,dir),'utf8'));
    const packed=packStudy({[file]:source});
    const actual=unpackStudy(packed)[file];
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
  const decoded=unpackStudy(packStudy(source));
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
  const result=unpackStudy(packStudy(files));
  assert.deepEqual(result,files);
  assert.equal(Object.is(result['precision.json'].b.mass[0],-0),true);
});

test('a terminal row with no action columns does not offset the next hand',()=>{
  const done={actions:[],hands:{QQ:{reach:.2,freq:[],ev:[]}}};
  const later={actions:[{code:'X'}],hands:{JJ:{reach:.9,freq:[1],ev:[5]}}};
  const cases={example:{done,later}};
  const result=unpackStudy(packStudy(cases));
  assert.deepEqual(result.example.later,later);
  assert.deepEqual(result.example.done,done);
});

test('embedded labels cannot end or interpolate the browser’s raw JSON template',()=>{
  const files={plain:{note:'price $3, ${2+2}, `quoted`, \\server\\files, 第一課'}};
  const data=packStudy(files);
  assert.doesNotMatch(data,/`|\$\{/);
  assert.deepEqual(unpackStudy(data),files);
});

test('a Worker request can release hand, mix, mass and suit tables without changing the next read',()=>{
  const hand={reach:4,freq:[1,0],ev:[-0,.12]};
  const node={actions:[{code:'F'},{code:'C'}],hands:{A2s:hand},mass:[4],mixes:{A2s:[20,0]}};
  const rows=[['As2s',0,0],['QhQs',37,101],['QsQh',37,100],['2sAs',100,256]];
  const input={'nodes.json':{spot:node},'equity.json':{spot:{players:{BB:{rows}}}}};
  const memo=new Map();
  const data=unpackStudy(packStudy(input),memo);
  const read=()=>{
    const n=data['nodes.json'].spot;
    return [n.hands,n.mixes,n.mass,data['equity.json'].spot.players.BB.rows];
  };
  const first=read();
  assert.deepEqual(first,[node.hands,node.mixes,node.mass,rows]);
  read().forEach((value,i)=>assert.equal(value,first[i]));
  memo.clear();
  const next=read();
  next.forEach((value,i)=>assert.notEqual(value,first[i]));
  assert.deepEqual(next,first);
});

test('the compact equity representation avoids one JSON array per suit combination',()=>{
  const data=JSON.parse(readFileSync(new URL('equity.json',dir),'utf8'));
  const full=JSON.stringify(data);
  // A deployment with hundreds of boards must not retain a second copy of every row.
  assert.ok(packStudy({'equity.json':data}).length<full.length/2);
});

test('a Worker expands only the requested suit decision and releases it between requests',()=>{
  const file='suit-decisions.json',source=JSON.parse(readFileSync(new URL(file,dir),'utf8'));
  const wire=packStudy({[file]:source}),memo=new Map();
  const data=unpackStudy(wire,memo)[file];
  assert.deepEqual(Object.keys(data),Object.keys(source));
  for(const [id,node] of Object.entries(data)){
    assert.deepEqual(Object.keys(node),Object.keys(source[id]),id);
    assert.equal(memo.size,0);
    assert.equal(node.rows,source[id].rows,id);
    assert.equal(memo.size,1,id);
    assert.deepEqual(node,source[id],id);
    memo.clear();
    assert.equal(node.rows,source[id].rows,id);
    assert.equal(memo.size,1,id);
    memo.clear();
  }
  const size=JSON.stringify(source).length;
  assert.ok(wire.indexOf('\n')<size/10);
  assert.ok(wire.length<size/2);
});

test('suit rows retain decimal spelling, signed zero, missing data and unfamiliar shapes verbatim',()=>{
  const file='suit-decisions.json',actions=['X','RAI'];
  const rows='[["As2s",1.0,153,100000,0,-1,11],["2sAs",0.00000000001234567,152,0,100000,7,-3]]';
  const source={[file]:{
    regular:{rows,actions},
    signed:{actions,rows:'[["As2s",-0.0,0,-0,100000,0,-0]]'},
    nullable:{actions,rows:'[["KsJh",0.1,0,100000,0,null,0]]'},
    custom:{actions,rows:'[ [ "As2s", 0.120, 44, 1.23e-4 ] ]'},
    large:{actions,rows:'[["KsJh",1.0,0,100000,0,9007199254740992,0]]'},
    empty:{actions,rows:'[]'},absent:{actions},missing:{actions,rows:null},
    terminal:{actions:[],rows:'[["As2s",1,0]]'},
  }};
  const decoded=unpackStudy(packStudy(source));
  const spot=decoded[file].regular;
  assert.equal(typeof Object.getOwnPropertyDescriptor(spot,'rows').get,'function');
  assert.deepEqual(decoded,source);
  assert.equal(Object.getOwnPropertyDescriptor(spot,'rows').value,rows);
});

test('table URLs retain query order, empty fields and distinct action lines without repeating the full query',()=>{
  const prefix='https://app.gtowizard.com/solutions?gametype=MTTGeneral_ICM8m1000PTFT&depth=35.125'+
    '&stacks=35.125-23.125-26.125-75.125-12.125-20.125-17.125-32.125&gmfft_sort_key=0'+
    '&gmfft_sort_order=desc&solution_type=gwiz&gmfs_solution_tab=ai_sols&soltab=strategy';
  const spot={hands:{},actions:[],mixes:{AJs:[0,8,12],AJo:[5,15,0]}};
  const nodes=Object.fromEntries(Array.from({length:24},(_,i)=>['s'+i,{
    ...spot,url:prefix+'&preflop_actions=F-F-R'+i+'&tag=a%26b&&tag=&',
  }]));
  const data=packStudy({nodes});
  assert.deepEqual(unpackStudy(data).nodes,nodes);
  assert.ok(data.length<prefix.length*Object.keys(nodes).length);
});

test('moving a lazy field onto an existing browser object caches its first read on the receiver',()=>{
  const source={nodes:{spot:{actions:[],hands:{QQ:{reach:1,freq:[],ev:[]}}}}};
  const {spot}=unpackStudy(packStudy(source)).nodes;
  const mounted=Object.defineProperties({},Object.getOwnPropertyDescriptors(spot));
  assert.equal(typeof Object.getOwnPropertyDescriptor(mounted,'hands').get,'function');
  const once=mounted.hands;
  assert.equal(mounted.hands,once);
  assert.equal(Object.getOwnPropertyDescriptor(mounted,'hands').value,once);
});

test('flop extremes preserve board, precision, keys and signed zero without leaking into adjacent seats',()=>{
  const make=(min)=>({groups:{high:{max:{board:'AhKd5s',bet:99.96},min,n:3,count:24,eq:51.14}}});
  const first=make({board:'Kh4h2d',bet:12.33});
  const table={
    a:first,b:make({board:'Ah3sTs',bet:-0}),c:make({board:'2d4s3h',bet:.0005}),
    d:make({bet:45.34,board:'4s6c9d'}),e:make(null),f:make({board:'Ad2h3d',bet:50.88}),
  };
  const files={'flops-data.json':table};
  const text=packStudy(files,{report:{flopRaises:{}}});
  const actual=unpackStudy(text);
  assert.deepEqual(actual,files);
  assert.deepEqual(Object.keys(actual['flops-data.json'].d.groups.high.min),['bet','board']);
  actual['flops-data.json'].f.groups.high.min.bet=64;
  assert.deepEqual(actual['flops-data.json'].a,first);
});
