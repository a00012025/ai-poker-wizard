import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import nodes from './study/data.js';
import {indexSingleOpenings,openingSeats,openingID,bookDepths} from './study/opening-book.js';
import {initialAssets} from './study/first-assets.js';
import {sliceStudy} from './study-slices.mjs';
import {nearby} from './study/comparison-insights.js';
import {pairAnalysis} from './study/ranges.js';

function metadata(n){
  const {mass,hands,mixes,url,...meta}=n;
  meta.fullMass=mass?.length===169&&mass.every(v=>v>0);
  for(const field of ['mass','hands','mixes','url']){
    Object.defineProperty(meta,field,{get(){throw Error('Unloaded '+field+' for '+n.actor+' '+n.depth+'bb')}});
  }
  return meta;
}

test('a supplemental opening book survives deferred rows only when all seven seats have full reach',()=>{
  const ids=openingSeats.map(seat=>openingID('single',16,seat));
  const rows=Object.fromEntries(ids.map(id=>[id,metadata(nodes[id])]));
  assert.deepEqual([...indexSingleOpenings(rows)],[[16,ids[0].split('-')[0]]]);
  rows[ids.at(-1)].fullMass=false;
  assert.equal(indexSingleOpenings(rows).size,0);
});

test('locked opening links preload both visible axes, leaving the opposite corner of each book untouched',()=>{
  const books=['multi','single'];
  const ids=books.flatMap(book=>bookDepths(book).flatMap(d=>openingSeats.map(p=>openingID(book,d,p))));
  const source=Object.fromEntries(ids.map(id=>[id,nodes[id]]));
  const {data,index,chunks}=sliceStudy({'openings.json':source});
  const urls=Object.fromEntries(Object.keys(index).filter(k=>k!=='meta').map(k=>[k,k]));
  const preload=initialAssets(urls,{$chunks:chunks});
  const first=preload.reader().defaults;
  for(const tool of ['depth','line','payout'])assert.deepEqual(first[tool],['p-open'],tool);
  for(const [book,start,stacks] of [['multi','p-open',[17,20,30]],['single','p-single',[16]]]){
    const suffix=book==='single'?'/single':'';
    const tables=bookDepths(book).flatMap(d=>openingSeats.map(p=>openingID(book,d,p)));
    const expectedStart=tables.filter(id=>nodes[id].actor==='BTN'||stacks.includes(nodes[id].depth));
    assert.deepEqual(ids.filter(id=>chunks[id]===start),expectedStart);
    const cost=gzipSync(data.slice(...index[start])).length;
    assert.ok(cost<50000,start+' '+cost);
    const all=new Set(tables.map(id=>chunks[id]));
    for(const seat of openingSeats)for(const depth of bookDepths(book)){
      const path='/study/ladder/'+seat+'/'+depth+'/';
      const picked=openingID(book,depth,seat);
      assert.deepEqual(preload.direct(path+'all'+suffix),[chunks[picked]]);
      const linked=preload.direct(path+'A5s'+suffix);
      const expected=[...bookDepths(book).map(d=>openingID(book,d,seat)),...openingSeats.map(p=>openingID(book,depth,p))];
      assert.deepEqual(new Set(linked),new Set(expected.map(id=>chunks[id])),picked);
      assert.ok(linked.length<all.size,picked);
    }
  }
});

test('the cross-depth comparison selects its same-price neighbor before loading the two hands',()=>{
  const state={depth:14,opener:'CO',defender:'BB',level:'2',metric:'raise',axis:'depth'};
  const {rows}=pairAnalysis(state);
  const {left,right,flow}=nearby(rows.map(row=>({...row,n:metadata(row.n)})),14,'raise');
  assert.equal(left.price,right.price);
  assert.equal(flow.reversal,true);
  assert.ok([left.key,right.key].includes(14));
});

test('a direct spot preload reads no unrelated default tool selections',()=>{
  const paths={'meta':'menu','p-spot':'hand'};
  const chunks=new Proxy({'c30-BTN':'p-spot'},{
    get(table,id){
      assert.equal(id,'c30-BTN');
      return table[id];
    },
  });
  assert.deepEqual(initialAssets(paths,{$chunks:chunks}).direct('/study/spot/c30-BTN/AA'),['menu','hand']);
});
