import assert from 'node:assert/strict';
import test from 'node:test';
import {gzipSync} from 'node:zlib';
import {sliceStudy,readSlices} from './study-slices.mjs';
import {unpackStudy} from './study-wire.mjs';

const spots='nodes.json',curves='equity.json';
const positions=['UTG','UTG+1','LJ','HJ','CO','BTN','SB','BB'];
const decision={
  mode:'ChipEV',gametype:'MTTGeneral',stage:'',stacks:Array(8).fill(30),depth:30,positions,
  actor:'BB',bounties:Array(8).fill(null),equity:{},unit:'bb',street:'preflop',pot:5.7,
  line:['F-F-F-F-F-R2.1-F-C','',''],board:'',parent:null,url:'',hands:{},
  actions:[{code:'X',jam:false,freq:1}],
};

test('many table layouts need only one copy of their field names and retain local stacks and menu flags',()=>{
  const nodes={};
  for(let i=0;i<96;i++){
    nodes['desk'+i]={...decision,stacks:[i+1,20,30,10,10,30,30,30],mass:[i],costs:[],grid:'0'.repeat(169)};
  }
  // A wider decision, an ordinary one, then a different field order.
  nodes.desk7.source={weight:-0};
  nodes.desk9={note:'extra',...nodes.desk9,source:{weight:.00123456789}};
  const {index,data}=sliceStudy({[spots]:nodes});
  const text=data.slice(...index.meta),menu=unpackStudy(text)[spots];
  assert.ok(text.length<JSON.stringify(nodes).length/2,'table menu bytes '+text.length);
  for(const [id,n] of Object.entries(menu)){
    assert.deepEqual(Object.keys(n),Object.keys(nodes[id]));
    assert.deepEqual(n.stacks,nodes[id].stacks);
    assert.deepEqual(n.source,nodes[id].source);
    assert.equal(n.note,nodes[id].note);
    assert.equal(n.hasMass,id!=='desk0');
    assert.equal(n.fullGrid,true);
  }
  menu.desk1.positions.pop();
  assert.deepEqual(menu.desk2.positions,positions);
});

test('board menus share repeated URL prefixes and ordered IDs without borrowing order, rows or reach flags',()=>{
  const charts={},nodes={};
  for(let i=0;i<96;i++){
    const id='btn30-Ad6s2h-X-vs-price-'+i;
    const board='Ad6s2h';
    const url='https://app.gtowizard.com/solutions?gametype=MTTGeneral&depth=30.125&gmfft_sort_key=0'+
      '&gmfft_sort_order=desc&solution_type=gwiz&gmfs_solution_tab=ai_sols&soltab=strategy&preflop_actions=F-F-F-F-F-R2.1-F-C'+
      '&history_spot=8&gmff_favorite=false&board='+board+'&flop_actions=X-R'+i;
    const line=[decision.line[0],'X-R'+i,''];
    charts[id]={board,family:'aceDry',url,line,depth:30,mode:'ChipEV',players:{
      BB:{equity:45,rows:[['AhAs',45,.1]]},BTN:{equity:55,rows:[['2h2s',55,100]]},
    }};
    nodes[id]={...decision,street:'flop',board,line,url};
  }
  const ids=Object.keys(nodes),first=ids[0],last=ids.at(-1);
  charts[first].url='https://example.test/?a=&board=1&board=%2F&z=';
  charts[last].reportedEquity={BB:-0};
  const deals=Object.fromEntries(ids.map(id=>[id,{players:{}}]));
  const thin=Object.fromEntries([...ids].reverse().map(id=>[id,{available:false}]));
  const source={[spots]:nodes,[curves]:charts,'deals.json':deals,'thin-replies.json':thin};
  const {index,data,manifest}=sliceStudy(source);
  const text=data.slice(...index['meta-boards']),menu=unpackStudy(text);
  assert.ok(text.length<JSON.stringify(charts).length,'board menu bytes '+text.length);
  // With tiny, repeated rows most of the transfer is the catalogue itself.
  // Even here the menu should save at least one fifth of the full JSON.
  assert.ok(gzipSync(text).length<gzipSync(JSON.stringify(source)).length*.8);
  assert.deepEqual(Object.keys(menu['deals.json']),ids);
  assert.deepEqual(Object.keys(menu['thin-replies.json']),Object.keys(thin));
  for(const id of ids){
    assert.equal(menu[spots][id].url,nodes[id].url);
    assert.equal(menu[curves][id].url,charts[id].url);
    assert.equal(menu[curves][id].players.BB.thin,true);
    assert.equal(menu[curves][id].players.BTN.thin,false);
    assert.equal(menu[curves][id].players.BB.rows,undefined);
  }
  const files=readSlices(data,index,manifest,unpackStudy);
  assert.deepEqual(files,source);
  assert.equal(JSON.stringify(files),JSON.stringify(source));
});
