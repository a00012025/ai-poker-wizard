import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';

// A comparison must take the reader to a decision where the named seat
// can actually hold the hand. Similar titles often have a different lead.
function comparison(slug,seat,hand,condition,...decisions){
  const {related}=articleById.get('core-'+slug);
  const link=related.find(({lesson})=>lesson.focus===hand&&decisions.every(id=>lesson.nodeIds.includes(id)));
  assert.ok(link,slug+' → '+seat+' '+hand+' at '+decisions.join(', '));
  assert.match(link.via,condition,slug);
  for(const id of decisions){
    assert.equal(nodes[id].actor,seat,id);
    assert.ok(nodes[id].hands[hand]?.reach>0,id+' '+hand);
  }
}

test('a single-raised pot can be followed from the bet to the exact blind response',()=>{
  comparison('ace-protect','BTN','JTo',/JT/,'srp50-btn-bb-Ah6d3c-X');
  comparison('middle-deep-trap','BB','33',/33/,
    'srp35-lj-bb-Kh7d3c-X-vs-R1p2','srp35-hj-bb-Kh7d3c-X-vs-R1p2');
});

test('blind battles point to the other seat holding the small flush or the ace of hearts',()=>{
  comparison('blind-path-flush','SB','84s',/84/,'iso-Ks7s2s-X-vs-R1');
  comparison('blind-path-heart','BB','A6o',/6bb/,'iso-Jd5h3h-vs-R6');
});

test('the 3bet comparisons preserve both K72 textures and separate the two A62 flop lines',()=>{
  comparison('board-three-suits','BTN','QQ',/1\.5bb/,'hj3-Ks7d2h-vs-R1p5','hj3-Ks7s2s-vs-R1p5');
  comparison('three-ip','HJ','87s',/87/,'hj3-Ad6s2h-X-X-9c','hj3-Ad6s2h-X-vs-R1p5-C-9c');
});

test('the 4bet comparisons keep the CO price fixed and move the BTN decision to another flop',()=>{
  comparison('board-four-jam','BTN','AQo',/59bb/,'f80-co-btn-7d6c5c-vs-RAI');
  comparison('mixed-club-ten','BTN','TT',/11\.1bb/,'f80-co-btn-9h7h3d-vs-R11p1');
});

test('765 after two checks, a second check in the blinds and a check-raise lead to distinct turn decisions',()=>{
  comparison('turn-xx','BTN','QQ',/QQ/,'c30-BTN-7d6c5c-X-X-7s-X','c30-BTN-7d6c5c-X-X-Ac-X');
  comparison('turn-check-blinds','BB','QTo',/QT/,'iso-7d6c5c-X-X-9c-X');
  comparison('turn-xrc','BTN','J8o',/J8/,'xr-9c-vs-R4');
});

test('the A724 comparison identifies the CO top pair after calling a flop raise',()=>{
  comparison('turn-ace-pocket','CO','A5s',/A5/,'srp50-co-bb-As7d2c-X-vs-R2-vs-R7p55-C-4h-X');
});

test('the player facing the second barrel on 7659 is the HJ opener',()=>{
  comparison('turn-barrel-nines','HJ','JJ',/HJ/,'hj-7d6c5c-X-vs-R2p2-C-9c-X-vs-R3p65');
});

test('after changing the preflop action, both HJ versus BTN branches still follow AQ on A629',()=>{
  comparison('mixed-eights','BTN','AQs',/AQ/,'hj-Ad6s2h-X-X-9c-vs-R2p2','hj3-Ad6s2h-X-vs-R1p5-C-9c-vs-R2p7');
});
