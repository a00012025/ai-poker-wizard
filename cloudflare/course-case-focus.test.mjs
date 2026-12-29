import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById,exampleId} from './study/course/library.js';

function checkCase(original,owner,...evidence){
  const entry=articleById.get(exampleId(original));
  assert.equal(entry.kind,'case',original);
  assert.equal(entry.parent.id,owner,original);
  const section=entry.parent.sections[entry.passage-1];
  assert.ok(section,original+' lacks a return passage');
  const text=section.paragraphs.join(' ');
  for(const clue of evidence)
    assert.ok(text.includes(clue),original+' should cover '+clue+' in '+section.title);
}

test('PKO 回到決策者的牌例，分清楚 20bb 與 30bb，以及 BB 和 SB 都拿 88 的不同決定',()=>{
  checkCase('core-pko-wheel','core-pko-wheel','A5s','A6o','6bb');
  checkCase('bubble-hunt-eights','bubble-hunt-ten-nine','88','limp','97%');
  checkCase('chip-five-jam','prize-comparisons-fives','35.6%','34.6%');
});

test('主池與邊池的牌例能直接找到跟注損失和兩池分開計算的依據',()=>{
  checkCase('covered-final-side-chance','covered-final-button-pot','88','10bb','0.063');
  checkCase('covered-final-isolate-share','covered-final-isolate-sixes','AQo','4.06bb','0.65bb');
});

test('泡沫期小盲推 10bb，區分大盲再推、開池者跟兩家和 BTN 平跟後的單挑',()=>{
  checkCase('pko-field-big-six','core-pko-bubble','66','160 人','15bb');
  checkCase('pko-field-two-jams','core-pko-bubble','55','13bb','CO');
  checkCase('third-pko-queen-jack','core-pko-bubble','QJs','8bb','24bb','152 人');
});

test('非對稱翻前牌例回到大盲或開池者的跟注決定，避免只連到先推的一方',()=>{
  checkCase('core-asym-button-small-blind','core-chip-rfi','A7o','24bb');
  checkCase('third-short-calls','third-short-connectors','T9o','J9o','8bb');
});

test('從對稱碼量轉到非對稱碼量時，案例要回到同桌的 PKO 防守或 BTN 面對半碼量 4bet',()=>{
  for(const [id,guide,opening,reply] of [
    ['bounty-defense','icm-big-blind','i25a-BB-UTG','p25-BB-UTG'],
    ['single-level-twelve','single-level-ten-call','cold-8011-cold-CO','fu-8011-cold-BTN-R12'],
  ]){
    const {parent,passage}=articleById.get(id);
    assert.equal(parent.id,guide);
    const ids=parent.sections[passage-1]?.range?.ids;
    assert.ok(ids?.includes(opening)&&ids.includes(reply),id);
  }
});

test('ICM 換同花踢腳或換持牌人，回讀時能找到這次比較的判斷依據',()=>{
  checkCase('bubble-button-five','bubble-button-swap','K7s','K6s','K5s');
  checkCase('bubble-early-ajo','bubble-early-aces','AJo','AQo','KJs','24bb');
  checkCase('blind-field-king-seven','blind-field-king-two','K7o','A3o','48%');
  checkCase('third-eighteen-split','return-even-fives','QQ','AKo','180 人','平分');
  checkCase('approach-far-early-straight','approach-far-early-cover','76s','87s','98s','160 人');
  checkCase('opening-stage-remainder','core-stage-button','77','750 人','31.5bb');
});

test('ICM 小盲防守跟著 SB 的範圍圖，比較 UTG、CO 的開池',()=>{
  for(const [source,owner,utg,co] of [
    ['approach-even-early-ace-ten','core-bubble-ace-four','cold-11564-UTG-SB','cold-11564-CO-SB'],
    ['approach-near-early-small','third-cover-ace-ten','cold-11617-UTG-SB','ai30-SB'],
  ]){
    const {parent,passage}=articleById.get(source);
    assert.equal(parent.id,owner);
    const ids=parent.sections[passage-1].range.ids;
    assert.ok(ids.includes(utg)&&ids.includes(co),source);
  }
});

test('CO 直接推和 BB 跟注的圖要在同一段，才能核對 AKo 和 AQo 打掉的組合',()=>{
  const original='opening-stage-bubble-twin';
  checkCase(original,original,'AQo','AKo','48.43','35.1%','48.9%');
  const {parent,passage}=articleById.get(exampleId(original));
  const ids=parent.sections[passage-1].range.ids;
  assert.ok(ids.includes('t3295-CO')&&ids.includes('t3295-BB-CO-jam'));
});

test('PKO 冷 4bet、非對稱開池和 ICM 中位平跟對照有完整的座位與手牌',()=>{
  checkCase('third-pko-jacks','pko-cold-jack','JJ','10bb','4.5bb');
  checkCase('single-moved-connectors','single-moved-queen-jack','T9s','17bb');
  checkCase('single-moved-queen-six','core-asym-last-orbit','Q6o','5bb');
  checkCase('moved-field-small-fives','moved-field-twelve-fours','55','15bb');
  checkCase('field-defence-suited-king','approach-hijack-cutoff','KQo','KQs','30bb');
});
