import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {indexSingleOpenings,openingSeats,openingID} from './study/opening-book.js';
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

test('the cross-depth comparison selects its same-price neighbor before loading the two hands',()=>{
  const state={depth:14,opener:'CO',defender:'BB',level:'2',metric:'raise',axis:'depth'};
  const {rows}=pairAnalysis(state);
  const {left,right,flow}=nearby(rows.map(row=>({...row,n:metadata(row.n)})),14,'raise');
  assert.equal(left.price,right.price);
  assert.equal(flow.reversal,true);
  assert.ok([left.key,right.key].includes(14));
});
