import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/course/library.js';
import {readerData} from './study/reader.js';
import {boardText,replay} from './study/notation.js';
import {handClass} from './study/hand-classes.js';
import {rate} from './study/third-weights.js';

// These openings present the PKO decision. The corresponding ordinary
// tournament has the same seats and prices, but often the opposite answer.
const openings=[
  ['pko-cover','p25-HJ','HJ',38,'33','加到 2bb',100],
  ['pko-target','p25-UTG','UTG',22,'A9o','棄牌',100],
  ['bounty-lj-width','p25-LJ','LJ',28,'98s','加到 2bb',74.76],
  ['bounty-lj-ten','p25-BB-LJ','BB',34,'TT','加到 7.5bb',99.89],
  ['bounty-hj-ace','p25-BB-HJ','BB',34,'AQo','全下到 34bb',79.66],
  ['case-bounty-co-pairs','p25-BB-CO','BB',34,'55','全下有效籌碼 24bb',44.93],
  ['bounty-co-call','after25-PKO-CO-BB-R24','CO',24,'66','跟注全下',74.02],
  ['bounty-sb-jack','sqp25-BTN-SB','SB',36,'JTs','全下有效籌碼 34bb',99.64],
  ['bounty-squeeze-ace','sqp25-BTN-SB-BB','BB',34,'A9s','全下到 34bb',99.68],
  ['bounty-blind-king','bp25-C-R3.25-R34','BB',34,'KQs','跟注全下',100],
  ['case-core-pko-limp','bp25-C-R3.25','SB',36,'K5o','加到 10bb',64.95],
  ['short-bounty-one-behind','f17133-BTN','BTN',12,'A8o','加到 11bb',35.54],
  ['short-bounty-blocker','f17565-UTG+1','UTG+1',19,'JTs','加到 2bb',100],
  ['final-open-hundred','f17596-CO','CO',100,'43s','加到 2bb',99.96],
  ['case-core-pko-final','f17572-BTN','BTN',12,'98s','棄牌',100],
  ['case-compact-field-thirds','k3226-BB-HJ','BB',20,'33','全下',100],
  ['case-ko-equal-thirty','k3185-BB-UTG','BB',30,'99','跟注',97.58],
];

// Lock the actual decision, including who acts after a shove. A matching
// hand and stack alone cannot distinguish the BB from the original raiser.
const replies=[
  ['compact-field-threes','t3316-CO','CO',30,'33','加到 2bb',0.01],
  ['compact-field-six-nine','t3280-BB-HJ','BB',100,'96o','跟注',89.38],
  ['case-compact-field-tens-ace','t3280-BB-LJ','BB',100,'TT','跟注',94.18],
  ['compact-field-queens','t3316-BB-LJ','BB',30,'QQ','跟注',100],
  ['case-third-cover-ace-ten','ai30-SB','SB',36,'ATo','加到 5bb',99.79],
  ['bubble-button-slow','br-t11618-BTN-R2-F-R4p5','BTN',12,'AA','跟注',51.23],
  ['blind-last-deuces','response-11617-ten','BB',34,'22','棄牌',100],
  ['return-even-nines','cold-11564-BTN-jam-BB','BB',30,'99','跟注全下',20.01],
  ['case-core-final-blinds','bift-C-R7-R17.5-R30','SB',30,'KQs','跟注全下',100],
];

for(const [mode,entries] of [['PKO',openings],['ICM',replies]]){
  for(const [slug,id,actor,depth,hand,label,rate] of entries){
    test(slug+' opens at '+actor+' '+depth+'bb, '+hand+' '+label,()=>{
      const l=articleById.get(slug).lesson;
      const {rows:[deal],lesson,ranges:[grid]}=readerData(l);
      const spot=grid.spots[grid.index];
      assert.equal(lesson.nodeIds[0],id);
      assert.equal(spot.id,id);
      assert.equal(deal.mode,mode);
      assert.equal(replay(deal).next,actor);
      assert.equal(deal.stacks[deal.positions.indexOf(actor)],depth);
      assert.equal(spot.actor,actor);
      assert.equal(grid.hand,hand);
      assert.equal(lesson.examples[0],hand);
      const index=spot.actions.findIndex(a=>a.label===label);
      assert.ok(index>=0,label);
      assert.equal(Math.round(spot.hands[hand][index]*10000)/100,rate);
    });
  }
}

// A replay beginning with the second member of the comparison must introduce
// that table first, even where the analytical charts use chronological order.
for(const [slug,holding,context] of [
  ['ft-cross-nine','9s3h',/200 人賽/],
  ['ft-depth-five','5s3s',/50bb/],
  ['approach-short-cutoff','KsJs',/152 人/],
  ['icm-price','Qs9d',/8 人桌/],
  ['return-even-nines','9s9h',/152 人/],
  ['case-core-pko-limp','Kd5s',/250 人/],
  ['case-ko-equal-thirty','9s9h',/33 人/],
  ['approach-five-folds','As9d',/180 人/],
  ['approach-hijack-connectors','6s5s',/152 人/],
  ['case-core-bubble-deuces','2s2h',/Chip EV/],
  ['case-core-final-blinds','KsQs',/30bb/],
]){
  test(slug+' introduces the table and deals the two cards shown in the opening',()=>{
    const l=articleById.get(slug).lesson;
    const {lesson,ranges:[grid]}=readerData(l);
    assert.match(l.intro.split('。')[0],context);
    assert.ok(l.intro.includes(boardText(holding)));
    assert.equal(lesson.holding,holding);
    assert.equal(grid.hand,handClass(holding));
  });
}

test('PKO guide and its worked hand both show the hearts dealt to the 12bb button',()=>{
  for(const slug of ['core-pko-final','case-core-pko-final']){
    const l=articleById.get(slug).lesson;
    const {lesson,rows:[deal]}=readerData(l);
    assert.equal(lesson.nodeIds[0],'f17572-BTN');
    assert.equal(replay(deal).next,'BTN');
    assert.equal(lesson.holding,'9h8h');
    assert.ok(l.intro.includes(boardText(lesson.holding)));
  }
});

test('The two final tables also exchange the UTG and HJ stacks',()=>{
  const l=articleById.get('ft-switch-four').lesson;
  const {lesson,rows}=readerData(l);
  const desks=['ft-17531-CO-BB-R4','ft-17530-CO-BB-R14'].map(id=>rows[lesson.nodeIds.indexOf(id)]);
  const moved=desks[0].positions.filter((_,i)=>desks[0].stacks[i]!==desks[1].stacks[i]);
  assert.deepEqual(moved,['UTG','HJ','CO','BB']);
  for(const position of ['UTG','HJ'])assert.ok(l.intro.includes(position));
});

// The old question used to introduce the other table. In a worked hand
// readers need those conditions before the first comparison chart.
for(const [slug,terms] of [
  ['bubble-early-deuce',['HJ','50bb','CO','4bb','16bb']],
  ['bubble-early-queen',['CO 有 4bb','大盲有 16bb','50bb']],
  ['bubble-button-risk',['152 人']],
  ['case-bubble-seven-kings',['LJ 有 28bb','7bb']],
  ['field-cold-even-queen',['180','160 人','5bb']],
  ['field-cold-cover-nine',['180','160 人','4.5bb']],
  ['field-return-cheaper-ace',['16 人','7bb']],
  ['field-return-queen-jack',['500 人','8bb']],
  ['field-return-jack-suited',['180 人','5bb']],
  ['field-return-tens-small',['180 人','5bb']],
  ['field-return-ace-seven',['180','160','152 人','4.5bb','9bb']],
  ['field-return-seven-six',['180 人','7bb','160 人','8bb']],
  ['case-opening-stage-pair-swap',['500 人']],
  ['opening-stage-ten-face',['500 人']],
]){
  test(slug+' introduces its ICM comparison before reporting the difference',()=>{
    const l=articleById.get(slug).lesson;
    const start=[l.intro,...l.sections[0].paragraphs].join(' ');
    for(const t of terms)assert.ok(start.includes(t),t);
  });
}

test('44 at LJ accounts for fewer than three combinations after the bubble',()=>{
  const l=articleById.get('late-lj').lesson;
  const combos=6*(rate('i15-LJ','R2','44')-rate('t9883-LJ','R2','44'))/100;
  const start=l.sections[0].paragraphs.join(' ');
  assert.ok(start.includes(combos.toFixed(2)+' 組'));
  assert.ok(start.includes((100*combos/1326).toFixed(2)+'%'));
});

test('ICM 舊例插入範圍圖後，對照數字仍能辨認是哪一種計算',()=>{
  for(const id of ['bubble-seven-last-call','bubble-seven-last-jack','bubble-seven-short',
    'blind-field-king-call','approach-five-folds','bubble-button-chip-eights','bubble-blind-five',
    'approach-far-late-flat','case-bubble-isolation-kqs','bubble-four-steal','blind-field-three-back']){
    const {lesson}=articleById.get(id);
    assert.ok(lesson.sections.length>0,id);
    for(const s of lesson.sections){
      assert.doesNotMatch([...s.paragraphs,s.chart?.insight].join(' '),/第一張圖/,lesson.id);
    }
  }
});
