import test from 'node:test';
import assert from 'node:assert/strict';
import {sliceStudy,readSlices,applySlice} from './study-slices.mjs';
import {unpackStudy} from './study-wire.mjs';
import nodes from './study/data.js';
import {indexSingleOpenings,openingSeats} from './study/opening-book.js';
import {indexStarts} from './study/journey-select.js';

const read=({index,data},key)=>unpackStudy(data.slice(...index[key]));
const key='f8024-UTG',seat='f8024-UTG+1';
const table=Object.fromEntries(openingSeats.map(pos=>['f8024-'+pos,nodes['f8024-'+pos]]));

test('the opening ladder can verify a full 169-cell table before loading its actions per hand',()=>{
  const source={'nodes.json':{...table,'c30-BTN':nodes['c30-BTN']}};
  const packed=sliceStudy(source),menu=read(packed,'meta'),entries=menu['nodes.json'];
  assert.equal(entries[key].grid,undefined);
  assert.equal(entries[key].fullGrid,true);
  assert.equal(indexSingleOpenings(entries).get(11),'f8024');
  assert.deepEqual(indexStarts(entries).starts,indexStarts(source['nodes.json']).starts);
  applySlice(menu,read(packed,menu.$chunks[key]));
  assert.deepEqual(entries[key],table[key]);
  assert.equal(entries['f8024-SB'].grid,undefined);
  assert.equal(entries['f8024-BTN'].hands,undefined);
  assert.equal(indexSingleOpenings(entries).get(11),'f8024');
  const remaining=new Set(Object.keys(table).map(id=>menu.$chunks[id]));
  remaining.delete(menu.$chunks[key]);
  for(const slice of remaining)applySlice(menu,read(packed,slice));
  assert.equal(entries['c30-BTN'].grid,undefined);
  for(const id of Object.keys(table))assert.deepEqual(entries[id],table[id]);
  const ssr=readSlices(packed.data,packed.index,packed.manifest,unpackStudy);
  assert.deepEqual(ssr,source);
  assert.equal(JSON.stringify(ssr),JSON.stringify(source));
});

test('a missing hand denies a complete ladder, while the tree still offers an opener with valid alternatives',()=>{
  const grid='-'+nodes[seat].grid.slice(1);
  const source={'nodes.json':{...table,[seat]:{...nodes[seat],grid}}};
  const packed=sliceStudy(source),menu=read(packed,'meta'),entries=menu['nodes.json'];
  assert.equal(entries[seat].grid,undefined);
  assert.equal(entries[seat].fullGrid,false);
  assert.equal(indexSingleOpenings(entries).size,0);
  assert.ok(indexStarts(entries).starts.includes(seat));
  applySlice(menu,read(packed,menu.$chunks[seat]));
  assert.equal(entries[seat].grid,grid);
  assert.equal(indexSingleOpenings(entries).size,0);
});

test('empty and unusual grids preserve their exact values and never borrow a menu flag',()=>{
  for(const grid of [null,false,true,'','-'.repeat(169),'-0-']){
    const source={'nodes.json':{[key]:{...nodes[key],grid}}};
    const packed=sliceStudy(source),menu=read(packed,'meta');
    assert.deepEqual(indexStarts(menu['nodes.json']).starts,indexStarts(source['nodes.json']).starts);
    applySlice(menu,read(packed,menu.$chunks[key]));
    assert.deepEqual(menu['nodes.json'],source['nodes.json']);
  }
});

function rates(values){
  return {actor:'BTN',depth:30,stacks:Array(8).fill(30),board:'',line:['F-F-F-F-F','',''],mode:'ChipEV',hands:{},
    actions:values.map((freq,i)=>({code:['F','C','RAI'][i],jam:i===2,freq}))};
}

test('only a provably redundant last frequency is omitted, preserving discrepancies in menu totals',()=>{
  const pack=bias=>{
    const rows=Object.fromEntries(Array.from({length:256},(_,i)=>{
      const units=(138127*i+30)%1000000;
      return ['r'+i,rates([units/1e6,(1e6-units+bias)/1e6])];
    }));
    const data=sliceStudy({'nodes.json':rows});
    const restored=read(data,'meta')['nodes.json'];
    for(const [id,n] of Object.entries(rows))assert.deepEqual(restored[id].actions,n.actions);
    return data.data.slice(...data.index.meta).length;
  };
  // These menus differ by one millionth. Only the first set sums to exactly one.
  assert.ok(pack(0)<.94*pack(1));
});

test('menu coding never normalizes near-one totals, signed zero or additional precision',()=>{
  const rows={
    three:rates([.123456,.199999,.676545]),short:rates([.09999,.3,.600009]),
    over:rates([.700001,.3]),tail:rates([.1,.2,.7000000000000001]),
    tiny:rates([.0000001,.5,.4999999]),zero:rates([-0,1,0]),
    empty:rates([]),missing:rates([null,1]),pure:rates([1]),third:rates([1/3,2/3]),
  };
  const restored=read(sliceStudy({'nodes.json':rows}),'meta')['nodes.json'];
  for(const [id,n] of Object.entries(rows))assert.deepEqual(restored[id].actions,n.actions,id);
});
