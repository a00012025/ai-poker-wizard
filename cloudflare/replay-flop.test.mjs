import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/course/library.js';
import {readerData} from './study/reader.js';
import {exampleRows} from './study/opening.js';
import {handClass} from './study/hand-classes.js';
import nodes from './study/data.js';

function opening(slug){
  const lesson=articleById.get(slug).lesson;
  const {lead,rows,ranges}=readerData(lesson);
  assert.ok(rows?.length,slug+' 缺少重播場景');
  const [scene]=exampleRows(rows,undefined,lead,lesson.holding);
  return {scene,grid:ranges?.[0]};
}

// Some articles show an example from a report and also have that exact
// decision. Readers should start at the bet or call shown in the example.
const examples=[
  ['ring-single-ace-high','c30-LJ-KhTd5h-X','AhQh'],
  ['ring-single-under-seven','srp50-lj-bb-As7d2c-X','6d6c'],
  ['ring-single-second-queen','srp50-co-bb-Ks7d2h-X','QdJd'],
  ['three-boundary-king','c30-BB3-Ks7d2h-vs-R4p5','9c8c'],
  ['reply-monotone-kicker','c20-BTN-Ks7s2s-X-vs-R1p1','Kc9s'],
  ['ace-nine-sets','srp80-lj-bb-Ah9d6c-X','AsAc'],
  ['ace-reprice-two','srp80-btn-bb-Ah6d3c-X-vs-R2-vs-R10p4-vs-R19p3','6h3h'],
  ['postrange-kicker','c30-BTN-Ad6s2h-XB','K9o'],
  ['postrange-draw','c30-SB-7d6c5c-B','Q8s'],
  ['bb-flop-price','c30-BTN-Ad6s2h-XB','QJo'],
  ['bb-flop-flush','c30-BTN-Ks7d2h-XB','5s4s'],
  ['lead-jam','c20-BTN-7d6c5c-vs-RAI','Ks9c'],
  ['deep-reply-bluff-catch','f80-co-btn-7d6c5c-9c-B','AhQc'],
  ['four-wet','f80-co-btn-7d6c5c-9c','QQ'],
  ['post-pair','c30-BTN-Ad6s2h9c','KQo'],
];
for(const [slug,id,example] of examples){
  test(slug+' 的重播與首張範圍圖停在正文指定的決策',()=>{
    const {scene,grid}=opening(slug);
    const expected=nodes[id],spot=grid?.spots[grid.index];
    assert.deepEqual([scene.depth,scene.board,scene.line,scene.actor],
      [expected.depth,expected.board,expected.line,expected.actor]);
    const hand=example.length===4?handClass(example):example;
    assert.deepEqual([spot?.id,grid?.hand],[id,hand]);
    assert.ok(spot.hands[hand]);
    if(example.length===4){
      assert.equal(scene.holding,example);
      assert.ok(spot.combos.some(row=>row[0]===example));
    }
  });
}

for(const [slug,id] of [
  ['post-blinds','c30-SB-7d6c5c-XB'],
  ['post-turn-blinds','c30-SB-7d6c5c9c-X']
]){
  test(slug+' 的預設重播已經過牌，輪到導言指定的位置',()=>{
    const {scene}=opening(slug),n=nodes[id];
    assert.deepEqual([scene.board,scene.line,scene.actor],[n.board,n.line,n.actor]);
  });
}

for(const [slug,actor,board] of [
  ['report-first-size','UTG','Ad6s2h'],
  ['ring-single-value-ace','CO','Ah7d2c'],
  ['deep-three-kings','BTN','Th6d4c'],
  ['ring-three-jacks-under','UTG+1','AdAcJh'],
  ['ring-three-double-nine','BTN','QdJh5h'],
  ['ring-single-short-nine','UTG+1','Ah9d9c'],
  ['ring-three-ace-ten','BB','AhTh5d'],
  ['ring-four-last-jack','BTN','JhJdJc']
]){
  test(slug+' 有位置的一方看見過牌，重播必須包含那次過牌',()=>{
    const {lesson}=articleById.get(slug);
    const {lead}=readerData(lesson);
    assert.deepEqual([lead.actor,lead.hero,lead.board,lead.line[1]],[actor,actor,board,'X']);
  });
}

test('對照大盲先打的 3bet 底池，不替大盲補一次過牌',()=>{
  for(const key of ['ring-three-ace-eights-price','ring-three-nine-outs-price','ring-three-kings-share']){
    const {lead}=readerData(articleById.get(key).lesson);
    assert.deepEqual([lead.actor,lead.line[1]],['BB',''],key);
  }
});

// The report and the reader can have different points of view. A report
// about BTN after a check may show BB's cards, or start before BB decides.
for(const [slug,board,hero,holding,actor,flop] of [
  ['core-middle-short-aces','AhKdKc','HJ','As9s','HJ','X'],
  ['case-core-sb-flat-eights','Th5d2c','SB','8s7s','CO','X'],
  ['core-bb-three-ranges','9h3h3d','BB','Ks9d','BB',''],
  ['blind-leads','Jd9h2h','SB','QcJs','SB',''],
  ['short-seats-tens','AhTdTc','BB','AdJs','BB',''],
  ['middle-short-kickers','Kh8d5c','BB','KsQd','BB',''],
  ['deep-seats-double-gutshot','KhQh8d','BB','JsTc','BB',''],
  ['button-depth-aces','Ah7d5c','BB','8s6d','BTN','X'],
  ['small-depth-house','QdQc6h','BB','6s6c','BB','X'],
  ['reraise-depth-bb-small-kicker','Kh4d3c','BB','AhAc','BB',''],
  ['sb25-jack-lead','Jh8d8c','CO','TsTd','SB',''],
  ['opener-btn-two-pair','QhJdTc','HJ','JsTs','HJ',''],
  ['short-report-fives','Kh5h5d','CO','As5s','CO','X'],
  ['utg-threebet-tens','Td9h6h','LJ','8s8c','LJ','X'],
  ['second20-kings','AhJdTh','BB','KsKc','BB',''],
  ['lj-3bet-draws','Th9h5d','HJ','KsKc','HJ','X'],
  ['late-3bet-broadway','JhTh9d','HJ','KsQc','HJ',''],
  ['fifty-queen','QhJh2d','BB','AsKd','BB',''],
  ['check-reach-nines','9h7h7d','BB','Kc9c','BB',''],
  ['deep-three-jacks','Qh5h4d','LJ','JsJd','BTN','X'],
  ['fourbet-position-low-pair','9c7h3d','LJ','AsAh','LJ','']
]){
  test(slug+' 保留主角翻前範圍，牌桌顯示導言的翻牌與行動',()=>{
    const {scene,grid}=opening(slug);
    assert.deepEqual([scene.board,scene.hero,scene.holding,scene.actor,scene.line[1]],
      [board,hero,holding,actor,flop]);
    const spot=grid?.spots[grid.index],before=nodes[spot?.id];
    assert.ok(before&&!before.board);
    assert.deepEqual([before.actor,before.depth,grid.hand],[hero,scene.depth,handClass(holding)]);
    const price=scene.line[0].split('-')[before.line[0]?before.line[0].split('-').length:0];
    const action=before.actions.findIndex(a=>a.code===price);
    assert.ok(before.hands[grid.hand].freq[action]>0,slug+' 的底牌必須能經過該翻前動作');
  });
}

test('尚在選翻前行動或只用假設籌碼算底池時，不提早發牌',()=>{
  for(const slug of ['core-middle-short-kings','middle-short-set','post-stacks','ring-four-trapped-ten']){
    assert.equal(opening(slug).scene.board,'',slug);
  }
});

test('13 組翻牌範例都從 BB 過牌後 BTN 的同一手牌與相同花色開始',async()=>{
  const {familyOpenings}=await import('./study/families.js');
  for(const [key,[board,holding]] of Object.entries(familyOpenings)){
    const {scene,grid}=opening('case-family-'+key);
    assert.deepEqual([scene?.board,scene?.line[1],scene?.actor,scene?.holding],
      [board,'X','BTN',holding],key);
    const spot=grid?.spots[grid.index];
    assert.equal(spot?.id,'c30-BTN-'+board+'-X',key);
    assert.equal(grid.hand,handClass(holding),key);
    assert.ok(spot.combos.some(row=>row[0]===holding),key);
  }
});

for(const [slug,seat,hand] of [
  ['lj-3bet-kicker','SB','A9o'],
  ['utg-threebet-ten-pair','BB','AA'],
  ['small-depth-royal','SB','QQ']
]){
  test(slug+' 只指定牌型時，翻前圖顯示主角的牌，不預選對手的牌或猜測花色',()=>{
    const {scene,grid}=opening(slug);
    const spot=grid.spots[grid.index];
    assert.deepEqual([scene.hero,scene.holding,spot.actor,grid.hand],[seat,undefined,seat,hand]);
    assert.ok(spot.hands[hand]);
  });
}
