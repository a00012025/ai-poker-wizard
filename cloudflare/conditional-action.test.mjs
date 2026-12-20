import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {compose} from './study/composition.js';
import {opposition} from './study/opposition.js';
import {strategyRows} from './study/evidence.js';
import {actionShares} from './study/strategy-profile.js';
import {actionOverlap} from './study/action-overlap.js';

test('when a blind response includes reach, show each action given the cards without changing source weights',()=>{
  const n=nodes['t11601-BB-limp'],hand=n.hands['96o'];
  const rows=strategyRows(n,'96o');
  assert.deepEqual(rows.map(r=>Math.round(r.freq*10000)),[5764,4186,51]);
  const mix=actionShares(n,'96o');
  assert.ok(Math.abs(mix.call-.5686*12/11.838)<1e-10);
  assert.equal(hand.freq[0],.5686);
  assert.equal(hand.reach,11.838);
});

test('a class weight enters the response once, before card removal and when comparing stages',()=>{
  for(const id of ['t11601','t11588','t9524']){
    const n=nodes[id+'-BB-limp'],profile=compose(n);
    const ratios=profile.actionMass.map(x=>+(x/profile.total).toFixed(6));
    assert.deepEqual(ratios,n.actions.map(a=>a.freq));
    const groups=opposition(n,'Q9o');
    assert.deepEqual(groups.map(g=>+g.baseShare.toFixed(6)),ratios);
    const comparison=actionOverlap(n,n,'jam');
    assert.ok(Math.abs(comparison.before-profile.actionMass[2])<1e-7);
  }
});
