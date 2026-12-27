import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';

// A title mentioning the right hand isn't enough. A reader must be able to
// open both decisions and find that hand at the seat being compared.
function compare(slug,hand,seat,condition,...ids){
  const {related}=articleById.get('core-'+slug);
  const choice=related.find(({lesson})=>lesson.focus===hand&&ids.every(id=>lesson.nodeIds?.includes(id)));
  assert.ok(choice,slug+' needs a comparison of '+seat+' '+hand+' at '+ids.join(', '));
  assert.match(choice.via,condition);
  for(const id of ids){
    assert.equal(nodes[id].actor,seat,id);
    assert.ok(nodes[id].hands[hand]?.reach>0,id+' '+hand);
  }
}

function sameTable(slug,hand,seat,condition,regular,bounty){
  compare(slug,hand,seat,condition,regular,bounty);
  const a=nodes[regular],b=nodes[bounty];
  assert.deepEqual([a.mode,b.mode],['ICM','PKO']);
  assert.deepEqual(a.stacks,b.stacks);
  assert.equal(a.stage,b.stage);
  assert.deepEqual(a.line,b.line);
  assert.equal(a.pot,b.pot);
}

test('a 4bb short stack changes seats, the price to defend, and the risk when two players already called',()=>{
  compare('icm-short-rfi','98s','BTN',/4bb/,'ai20-BTN','t11618-BTN');
  compare('stage-one-more','Q9s','BB',/4bb/,'br-ai20-CO-R2-F-F','br-ai20-CO-R14-F-F');
  compare('bubble-nine','KK','BB',/兩家|兩人/,'br-ai20-CO-R14-F-F','br-ai20-CO-R14-C-C');
});

test('the different ways to reopen the action are visible from the 3bet and squeeze lessons',()=>{
  compare('bubble-queen-jack','K5s','BTN',/兩盲|大盲/,'br-t11618-BTN-R2-R4-F','br-t11618-BTN-R2-F-R4p5');
  compare('icm-squeeze','TT','SB',/4bb/,'br-t11618-CO-R4-C','br-t11618-CO-R4-R12');
});

test('opening lessons keep the seat and compare the same cards with and without bounties',()=>{
  sameTable('bubble-captain','22','UTG+1',/賞金|PKO/,'t11601-UTG+1','k11969-UTG+1');
  sameTable('bubble-deuces','22','CO',/賞金|PKO/,'t17636-CO','k17128-CO');
  sameTable('final-table','98s','HJ',/賞金|PKO/,'f17465-HJ','f17132-HJ');
  sameTable('final-button-size','76s','BTN',/賞金|PKO/,'f17214-BTN','f17596-BTN');
  sameTable('final-button-size','76s','BTN',/賞金|PKO/,'f17213-BTN','f17608-BTN');
  sameTable('coverage-tens','73s','SB',/賞金|PKO/,'f17465-SB','f17132-SB');
});

test('the two UTG+1 comparisons carry the opener through a 7bb three-bet, separately for 55 and JTs',()=>{
  for(const [slug,hand] of [['pko-open','55'],['pko-reraise','JTs']]){
    compare(slug,hand,'UTG+1',/UTG\+1|7bb/,'p25-UTG+1','i25a-UTG+1','fu-8011-UTG+1-back','fu-9765-UTG+1-back');
  }
});

test('an unchanged HJ and CO table moves from 250 players to 152 while the 4.5bb 3bet goes back to BTN',()=>{
  const linked=(slug,id)=>articleById.get('core-'+slug).related.find(r=>r.lesson.id===id);
  const cutoff=linked('pko-open','ko-cutoff');
  for(const pos of ['HJ','CO']){
    const next='k11943-'+pos;
    assert.ok(cutoff.lesson.nodeIds.includes(next));
    assert.deepEqual(nodes[next].stacks,nodes['p25-'+pos].stacks);
    assert.equal(nodes[next].stage,'BUBBLE152PT');
  }
  assert.match(cutoff.via,/泡沫|152 人/);
  const button=linked('bubble-wheel','approach-back-short');
  assert.ok(button.lesson.nodeIds.includes('t11601-BTN-BB3'));
  assert.equal(nodes['t11601-BTN-BB3'].actor,'BTN');
  assert.match(button.via,/4\.5bb/);
});

test('each BB comparison preserves the price between the regular and bounty formats',()=>{
  sameTable('pko-limp','77','BB',/最後兩桌|剩 16 人/,'t12335-BB-limp','k12478-BB-limp');
  sameTable('pko-effective','K8o','BB',/2bb|UTG\+1/,'t11601-BB-UTG+1','k11969-BB-UTG+1');
  sameTable('pko','T9s','BB',/決賽桌/,'t17636-BB-SB-jam','k17128-BB-SB-jam');
});

test('the button can face a small 3bet or a jam, call a 5bet, or open against two short blind depths',()=>{
  compare('pko-wheel','KJs','BTN',/5bb|決賽桌/,'k17128-BTN-BB3','k17128-BTN-BB3-jam');
  compare('coverage-defend','ATo','BTN',/5bet|16bb/,'ft-17138-BTN-BB-R2-R8-R16-R32');
  compare('pko-final','T9s','BTN',/7bb/,'f17578-BTN','f17133-BTN');
});
