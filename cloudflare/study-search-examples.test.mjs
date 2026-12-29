import test from 'node:test';
import assert from 'node:assert/strict';
import {searchData} from './study/browse.js';
import {articleById} from './study/course/library.js';
import {matching,lessonSequence} from './study/learning.js';
import {spotPriority,spotQuery} from './study/spot-search.js';
import {replay} from './study/notation.js';

const {lessons,nodes}=searchData();
const index=new Map(lessons.map(l=>[l.id,l]));
const finds=(id,query,filters={})=>matching(index.get(id),nodes,{query,...filters});

test('a dealt flop in a report remains searchable by the exact matchup, pot, depth and suits',()=>{
  const id='ring-three-gaps';
  for(const board of ['T87','Th8d7c','T❤️8🔷7☘️']){
    assert.ok(finds(id,'40bb SB vs BB 3bet '+board),board);
  }
  for(const query of ['40bb SB vs BB 3bet Th8d7s','40bb SB vs BB SRP T87',
    '40bb SB vs BB 4bet T87','40bb BTN vs BB 3bet T87','30bb SB vs BB 3bet T87',
    '40bb SB vs BB 3bet Th8d7c9s']){
    assert.equal(finds(id,query),false,query);
  }
  assert.equal(finds(id,'SB vs BB T87',{mode:'ICM'}),false);
  assert.ok(finds('ring-single-button-aces','A74'));
});

test('the actual hole cards add their own class while preserving exact suit searches',()=>{
  const id='ring-single-low-kicker',spot='25bb UTG+1 vs BB ';
  for(const hand of ['A5s','As5s','A♠️5♠️','SRP AhKd2c A5s'])assert.ok(finds(id,spot+hand),hand);
  for(const hand of ['A5o','As5d','Ad5d','SRP AhKd2s A5s'])assert.equal(finds(id,spot+hand),false,hand);
  assert.equal(finds(id,'25bb UTG vs BB A5s'),false);
  assert.ok(finds('ring-three-gaps','40bb SB vs BB T87 J9o'));
  assert.equal(finds('ring-three-gaps','40bb SB vs BB T87 J9s'),false);
  assert.ok(finds('blind-connected-double-high','QTo'));
  // The introduction names 66 without suits. The replay shows 6s6c.
  assert.ok(finds('blind-connected-sixes','6s6c'));
  assert.equal(finds('blind-connected-sixes','6h6d'),false);
});

test('each indexed example uses the actual preflop line and leaves the visible tags and replay sequence intact',()=>{
  for(const {lesson:l} of articleById.values()){
    if(!l.flopLead)continue;
    const {opener,defender,pot,depth}=l.matchup;
    const lead=l.flopLead;
    const oop=replay({...lead,line:[lead.line[0]]}).next;
    assert.equal(lead.actor,replay(lead).next,l.id);
    assert.ok([opener,defender].includes(lead.hero),l.id);
    if(l.guide)assert.equal(l.matchup.role,oop===lead.hero?'oop':'ip',l.id);
    const query=[depth+'bb',opener,'vs',defender,pot,l.flopLead.board].join(' ');
    assert.equal(spotPriority(l.flopLead,spotQuery({query})),2,l.id);
    assert.ok(finds(l.id,query),l.id);
    const row=index.get(l.id);
    assert.deepEqual(row.tags.slice(0,4),l.tags.slice(0,4),l.id);
    assert.deepEqual(row.nodeIds,lessonSequence(l),l.id);
  }
});

test('用牌局縮寫和實際花色搜尋，必須符合該位置、街道與翻牌花色分布',()=>{
  const id='co-bb-a74-rainbow';
  for(const q of ['Eff 30bb CO vs BB A74r flop c bet','30 BB CO vs BB A74r cbet 大注','CO 對 BB A74r c-bet']){
    assert.ok(finds(id,q),q);
  }
  assert.equal(finds(id,'30bb CO vs BB A74tt'),false);
  assert.equal(finds(id,'30bb CO vs BB A74r turn'),false);
  assert.equal(finds(id,'30bb CO vs BB A74r 4bet'),false);
  assert.ok(finds('ring-three-gaps','40bb SB vs BB 3bet T87r'));
  assert.equal(finds('ring-three-gaps','40bb SB vs BB 3bet T87tt'),false);
});

test('765 與 7❤️6🔷5☘️ 在完整課文和精簡索引都能找到同一篇大盲防守',()=>{
  const id='ring-four-lead';
  for(const query of ['765','7❤️6🔷5☘️','98s','9♠️8♠️']){
    assert.ok(finds(id,query),query);
    assert.ok(matching(articleById.get(id).lesson,nodes,{query}),query);
  }
});
