import test from 'node:test';
import assert from 'node:assert/strict';
import {blinds} from './study/content/preflop/blinds.js';
import {blindContinuations} from './study/content/preflop/blind-continuations.js';
import nodes from './study/data.js';

function values(id,index){
  return [...blinds,...blindContinuations].find(l=>l.id===id).sections[index]?.chart.rows.map(([,v])=>v);
}

test('AQo faces a very different share of smaller aces in the final-table jam, TT moves the other way',()=>{
  assert.deepEqual(values('blind-pressure',3),[50.98,61.89,73.05,66.76]);
});

test('JTs is still worse when called at 2.5bb but clears the 9bb contribution after the 4bb isolation',()=>{
  assert.deepEqual(values('limp-short',3),[38.7,44.63,42.11,49.53]);
});

test('a chip ledger accounts for the fold branch and only the effective 33bb additional risk, not the bounty',()=>{
  assert.deepEqual(values('blind-bounty',4),[2.689,2.031,2.958,2.752]);
});

test('BB closing the action has declining showdown equity yet a larger edge on A9o and cannot quite call K5o',()=>{
  assert.deepEqual(values('blind-jacks',4),[43.24,39.98,39.79,34.99,33.42,32.89]);
});

test('using only the final SB node avoids substituting a partial BB range at 42bb',()=>{
  const sb=nodes['br-c100-SB-C-R3.5-R11-R25-R42-RAI'];
  assert.equal(Object.keys(sb.hands).length,sb.mass.filter(x=>x>0).length);
  assert.deepEqual(values('blind-forty-two',4),[28.23,25.54,24.23,40.55]);
});
