import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/course/library.js';
import {readerData} from './study/reader.js';
import {exampleRows,openingState} from './study/opening.js';
import {handClass} from './study/hand-classes.js';
import {events,boardText} from './study/notation.js';
import nodes from './study/data.js';

// The intro can deal a different seat from the first sample used to compute
// a chart. Read the actual opening scene and selected hand as the reader does.
const deals=[
  ['single-queen-eight','f7946-UTG+1','UTG+1',22,'Qh8h',''],
  ['core-opening-price-exception','c30-BB-UTG','BB',30,'Js7d','UTG:R2.1'],
  ['open-rare','c6-CO','CO',6,'KJo',''],
  ['tiny-price-nine-ten','br-d9-LJ-CO-2-RAI-F-F-F','LJ',9,'KsTd','LJ:R2 CO:RAI'],
  ['tiny-price-nine-aces','br-d9-UTG+1-BB-2-RAI','UTG+1',9,'AcAd','UTG+1:R2 BB:RAI'],
  ['core-defence-sb-jacks','d30-CO-SB-2','SB',30,'AsJs','CO:R2.1'],
  ['sb-ten','d30-UTG-SB-2','SB',30,'ATo','UTG:R2.1'],
  ['core-defence-sb-jt','d40-CO-SB-2','SB',40,'JsTs','CO:R2.3'],
  ['call-ten','c10-BB-UTG','BB',10,'KJo','UTG:RAI'],
  ['case-core-field-first','d20-UTG-UTG+1-4jam','UTG+1',20,'AsTs','UTG:R2 UTG+1:R5 UTG:RAI'],
  ['four-small','d50-HJ-BTN-4','BTN',50,'AA','HJ:R2.3 BTN:R6.9 HJ:R16'],
  ['different-shoves','d30-UTG-CO-3jam','UTG',30,'AQo','UTG:R2.1 CO:RAI'],
  ['case-core-short-rfi-ace-nine','br-d10-LJ-BTN-2-RAI-F-F','LJ',10,'As9d','LJ:R2 BTN:RAI'],
  ['short-return-twelve-jack','br-d12-HJ-BTN-2-RAI-F-F','HJ',12,'AdJd','HJ:R2 BTN:RAI'],
  ['short-return-quarter-blind','br-d25-UTG+1-BTN-2-RAI-F-F','UTG+1',25,'AhTh','UTG+1:R2.1 BTN:RAI'],
  ['short-return-ten-late','br-d25-HJ-BTN-2-R6.1-F-F','HJ',25,'AhTh','HJ:R2.1 BTN:R6.1'],
  ['jam-depth','d20-CO-BTN-2','BTN',20,'AJo','CO:R2'],
  // AJo always open jams at 14bb. Only AJs can reach this comparison.
  ['jam-prior','x-MTTMRonlyGeneral-14.0-F-F-F-F-R2-RAI-F-F','CO',14,'AJs','CO:R2 BTN:RAI'],
  ['jam-seats','d30-CO-BTN-2','BTN',30,'AJs','CO:R2.1'],
  ['jam-opener','d30-UTG-SB-2','SB',30,'AJo','UTG:R2.1'],
  ['jam-fives','d30-CO-SB-2','SB',30,'55','CO:R2.1'],
  ['deep-return-king-jack','x-MTTGeneral-35.0-F-F-R2.2-F-F-R6.6-F-F','LJ',35,'KsJs','LJ:R2.2 BTN:R6.6'],
  ['core-defence-five-aq','br-c100-BB-HJ-R11.5-R24-R40','HJ',100,'AsQd','HJ:R2.3 BB:R11.5 HJ:R24 BB:R40'],
  ['deep-opener-returns','br-c100-BB-UTG-R11.5-R24-R40','UTG',100,'AKo','UTG:R2.3 BB:R11.5 UTG:R24 BB:R40'],
  ['case-third-cold-blinds','cold-11564-cold-SB','SB',30,'TT','CO:R2 BTN:R6'],
  ['third-cold-opener','cold-11601-cold-CO','CO',40,'K4o','CO:R2 BTN:R4.5'],
  ['three-utg-ten','br-c25-BB-UTG-R7.5','UTG',25,'AsTc','UTG:R2.1 BB:R7.5'],
  ['squeeze-quarter-swap','sq25-CO-R7.1-BTN','BTN',25,'TsTd','UTG+1:R2.1 HJ:C CO:R7.1'],
  ['squeeze-quarter-paid-jacks','quarter-CO-BTN-paid-UTG+1','UTG+1',25,'JsJd','UTG+1:R2.1 HJ:C CO:RAI BTN:C'],
  ['deep-squeeze-king','br-d60-LJ-BTN-2-C','SB',60,'KsQs','LJ:R2.3 BTN:C'],
  ['deep-squeeze-windows','br-d80-HJ-CO-2-C','BTN',80,'Qh9h','HJ:R2.3 CO:C'],
  ['squeeze-deep-field-bottom-set','br-d100-UTG-UTG+1-2-C-F-F-F','BTN',100,'6s6d','UTG:R2.3 UTG+1:C'],
  ['free-flop','c30-BB-limp','BB',30,'96o','SB:C'],
  ['limp-short','bc10-C-R2.5','SB',10,'JTs','SB:C BB:R2.5'],
  ['limp-back','bc20-C-R3','SB',20,'TT','SB:C BB:R3'],
  ['limp-deep','bc50-C-R3.5','SB',50,'AA','SB:C BB:R3.5'],
  ['moved-small-wheel','ft-7992-LJ-SB-R2','SB',23,'As3s','LJ:R2'],
  ['core-asym-blind-limp','as10-limp-iso','SB',10,'Ts9s','SB:C BB:R2.5'],
  ['case-core-asym-blind-limp','as10-limp-iso','SB',10,'T9s','SB:C BB:R2.5'],
  ['core-asym-blind-raise','fu-8011-SB-R3-R7.5','SB',36,'As2d','SB:R3 BB:R7.5'],
  ['case-core-asym-blind-raise','fu-8011-SB-R3-R7.5','SB',36,'A2o','SB:R3 BB:R7.5'],
];
for(const [id,key,hero,stack,hole,prior] of deals){
  test('開場重播與引言一致 · '+id,()=>{
    const l=articleById.get(id).lesson;
    const {lesson,rows,opening,lead,ranges}=readerData(l);
    const [first]=exampleRows(rows,openingState(lesson,opening),lead,lesson.holding);
    const line=events(first).filter(a=>a.code!=='F').map(a=>a.seat+':'+a.code).join(' ');
    const hand=hole.length===4?handClass(hole):hole;
    assert.deepEqual([lesson.nodeIds[0],first.actor,first.stacks[first.positions.indexOf(first.actor)],line],
      [key,hero,stack,prior]);
    assert.equal(lesson.examples[0],hand);
    if(hole.length===4){
      assert.equal(first.holding,hole);
      assert.ok(l.intro.includes(boardText(hole)),id);
    }
    if(l.example&&!lesson.openingStudy)assert.deepEqual([ranges[0].spots[0].id,ranges[0].hand],[key,hand]);
    if(lesson.openingStudy)assert.equal(lesson.openingStudy.depth,stack);
  });
}

// Worked examples omit the author's question and answer. The opponent, amount
// and follow-up action on the comparison table must remain in the public text.
const sectionText=(id,index=0)=>articleById.get(id).lesson.sections[index].paragraphs.join(' ');
for(const [id,context] of [
  ['short-return-ace-folds',/UTG.*換.*77.*43\.16%/],
  ['single-moved-king-jack',/UTG\+1.*BTN.*9bb.*21bb.*44bb/],
  ['single-moved-connectors',/兩桌.*開到 2bb.*BTN.*小盲.*大盲/],
  ['single-moved-seven-six',/45bb.*30bb.*28bb.*21bb.*26bb.*19bb/],
  ['single-moved-four-flush',/41bb.*45bb.*51bb.*33bb.*20bb/],
  ['case-moved-field-twelve-fours',/乙桌.*HJ.*50bb.*16bb.*CO.*4bb.*棄牌.*大盲.*16bb/],
  ['moved-big-eight',/HJ.*8bb.*26bb/],
  ['moved-big-fourteen',/HJ.*14bb.*18bb/],
  ['squeeze-return-nine-eight',/98s.*JTo.*16%/],
  ['squeeze-third-nines',/大盲棄牌.*CO.*[推全].*30bb/],
  ['squeeze-flat-six',/UTG\+1.*26bb.*2bb.*HJ.*38bb.*跟.*CO.*24bb/],
  ['third-conditions-nine-open',/CO.*開到 2bb.*BTN.*跟.*小盲.*棄.*大盲.*推/],
]){
  test('首次比較即交代對手與條件 · '+id,()=>{
    assert.match(sectionText(id),context);
  });
}

test('短碼全下比較只計算可以爭的主池，盲注不重複支付',()=>{
  const two=sectionText('case-core-asym-last-orbit');
  const pot=2*2+1+0.5;
  for(const payment of [2,1])assert.ok(two.includes((payment/pot*100).toFixed(1)+'%'));
});

test('剩 8bb 不能把對方全下的 14bb 全數算進主池',()=>{
  const fives=sectionText('case-moved-field-five-call');
  const capped=2*8+2.5;
  assert.ok(fives.includes((8/capped*100).toFixed(2)+'%'));
  assert.ok(fives.includes((8/(14+8+2.5)*100).toFixed(2)+'%'));
  assert.match(fives,/6bb.*退/);
});

test('BTN 單挑 CO 的門檻可在知道勝率前算出',()=>{
  const aq=sectionText('core-cold-button');
  assert.ok(aq.includes((25/(25+29.6)*100).toFixed(2)+'%'));
  assert.doesNotMatch(aq,/剛才的估計/);
});

test('4bb 大盲跟注的初步試算排除前六家棄牌資訊',()=>{
  const id='case-core-blind-last-three';
  assert.ok(sectionText(id).includes((3/9*100).toFixed(2)+'%'));
  const fromChart=articleById.get(id).lesson.sections[1].chart.rows[0][1];
  assert.ok(sectionText(id,1).includes((9*fromChart/100-3).toFixed(3)+'bb'));
});


test('CO 推 22bb，BTN 蓋過 CO，兩盲跟不滿才沒有額外再加注',()=>{
  const id='moved-field-king-stack';
  const {intro,nodeIds}=articleById.get(id).lesson;
  const n=nodes[nodeIds[0]];
  assert.deepEqual(n.stacks.slice(-4),[22,26,13,18]);
  assert.match(intro,/兩盲|兩個盲位/);
  assert.doesNotMatch(intro,/誰都蓋不過 CO/);
  const [fold,call]=n.hands.KQo.freq;
  assert.ok(fold>0&&call>0);
  assert.ok(sectionText(id).includes((call*100).toFixed(2)+'%'));
});

for(const [id,section,hand] of [['deep-reply-nines',1,'99'],['cold-final-tens',2,'TT']]){
  test('大盲跟注價值有前後動作及比較基準 · '+id,()=>{
    const n=nodes[articleById.get(id).lesson.nodeIds[0]];
    const [fold,call]=n.hands[hand].ev;
    const difference=(call-fold).toFixed(3)+'bb';
    const sentence=sectionText(id,section).split('。').find(p=>p.includes(difference));
    assert.match(sentence,/跟注.*棄牌/);
  });
}
