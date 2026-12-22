import {equalCourse} from './core-equal.js';
import {stacksCourse} from './core-stacks.js';
import {icmCourse} from './core-icm.js';
import {flopCourse} from './core-flop.js';
import {turnCourseCore} from './core-turn.js';

import {blindLessons} from './blind-lessons.js';
import {turnChecks} from './turn-checks.js';
import {rfiLessons} from './rfi-lessons.js';
import {shortBlindTables,bubbleBlindTable} from './blind-tables.js';
import {asymLessons} from './asym-lessons.js';
import {earlyStages} from './stage-early.js';
import {lateStages} from './stage-late.js';
import {bubbleOpening} from './bubble-opening.js';
import {bubbleShort} from './bubble-short.js';
import {bubbleBigBlind} from './bubble-big-blind.js';
import {bubbleDefence} from './bubble-defence.js';
import {bubbleReraises} from './bubble-reraises.js';
import {bubbleSqueeze} from './bubble-squeeze.js';
import {bubbleBlinds} from './bubble-blinds.js';
import {squeezeResponses} from './squeeze-responses.js';
import {defenceLessons} from './defence-lessons.js';
import {boardLessons} from './board-lessons.js';
import {finalLessons} from './final-lessons.js';
import {bountyLessons} from './bounty-lessons.js';

import {turnBarrels} from './turn-barrels.js';
import {singleOpenings} from './single-openings.js';
import {turnRaises} from './turn-raises.js';
import {fieldResponses} from './field-responses.js';
import {mixedBets} from './mixed-bets.js';
import {familyGuides} from './family-guides.js';
import {mixedFour} from './mixed-four.js';
import {responseRanges} from './response-ranges.js';
import {blindBridge} from './blind-bridge.js';
import {turnTrap} from './turn-trap.js';
import {tournamentBoundaries} from './tournament-boundaries.js';

const unitNames={
  rfi:'開池 RFI',short_rfi:'短碼開池',open:'面對開池',bb:'大盲防守',
  threebet:'面對 3bet',squeeze:'擠壓與反擊',bvb_preflop:'盲戰 BvB',
  ip_blinds:'進攻盲位',blinds_ip:'盲位反擊',oop_field:'前位開池',ip_field:'後位平跟',
  bvb:'盲戰翻牌',three_ip:'3bet 有位置',three_oop:'3bet 沒位置',
  turn_xx:'雙方過牌',turn_bc:'下注被跟',turn_xrc:'過牌加注被跟',mixed_flop:'綜合推演'
};

// A daily drill points to one decision family. Its introduction and worked
// comparisons share a stable anchor, even when other lessons move around it.
function decisionUnits(primers,...comparisons){
  const units=primers.map(first=>{
    const {topic,id}=first;
    const label=unitNames[topic.replace(/^(chip|icm)_/,'')];
    if(!label)throw Error('Unnamed course topic '+topic);
    return {name:label,topic,key:id.slice(5),list:[first]};
  });
  for(const lesson of comparisons.flat()){
    const group=units.find(u=>u.topic===lesson.topic);
    if(!group)throw Error('No unit for '+lesson.id);
    group.list.push(lesson);
  }
  return units;
}

// Use stable chapter anchors while the displayed numbers follow the course order.
function chapter(key,name,subtitle,description,units){
  return {key,name,subtitle,description,units,list:units.flatMap(u=>u.list)};
}

function formatUnits(course,starts,extras){
  const units=[];
  for(const lesson of course){
    const key=lesson.id.slice(5);
    if(starts[key])units.push({key,name:starts[key],topic:lesson.topic,list:[]});
    const unit=units.at(-1);
    if(!unit||lesson.topic!==unit.topic)throw Error('Missing foundation group for '+lesson.id);
    unit.list.push(lesson);
  }
  for(const lesson of extras){
    const group=units.find(u=>u.key===lesson.unit&&u.topic===lesson.topic);
    if(!group)throw Error('Unknown format unit for '+lesson.id);
    group.list.push(lesson);
  }
  if(units.length!==Object.keys(starts).length)throw Error('Unresolved format introduction');
  return units;
}

const boundaries=topic=>tournamentBoundaries.filter(l=>l.topic.startsWith(topic));

export const chapters=[
  chapter('1','等碼翻前','從開池到盲戰',
    '先讓八個人坐一樣深。同一手牌從前位拿到後位，再把碼量從深換成淺，看看哪些牌會換打法。',
    decisionUnits(equalCourse,blindLessons,rfiLessons,defenceLessons,squeezeResponses,singleOpenings,fieldResponses,responseRanges)),
  chapter('2','非對稱碼量','誰能贏走多少籌碼',
    '你和開池者都有 30bb，後面卻坐著一個 10bb 的小盲。他推進來，哪些人還能再加注？',
    decisionUnits(stacksCourse,asymLessons,shortBlindTables,boundaries('chip_'))),
  chapter('3','賽程中的 ICM','從開賽初期到最後兩桌',
    '先把同桌的八份籌碼固定，看剩 75%、50%、25% 時，開池和防守從哪裡開始改。追到 18%、16%、15.2% 的泡沫壓力，再看進錢圈後到最後兩桌的變化。',
    decisionUnits(icmCourse,earlyStages,bubbleOpening,bubbleShort,bubbleDefence,bubbleBigBlind,bubbleReraises,bubbleSqueeze,bubbleBlinds,bubbleBlindTable,lateStages,boundaries('icm_'))),
  chapter('final-table','決賽桌','看懂整桌的籌碼分布',
    '從兩人打光的代價開始，找出誰會因此收緊開池、放掉原本能跟的牌。把短碼換個位置，再走一次同樣的行動。',
    formatUnits(finalLessons,{'final-table':'淘汰壓力與開池','final-catch':'防守與再加注','final-four':'4bet、盲戰與多人行動'},boundaries('final_table'))),
  chapter('pko','PKO 賞金賽','誰有機會拿到賞金',
    '多贏一份賞金，能讓哪一手牌從棄牌變跟注？先算對方的籌碼你能贏多少，再看自己能不能淘汰他。',
    formatUnits(bountyLessons,{pko:'賞金換算與等碼對抗','pko-open':'非等碼開池與再加注','pko-bubble':'泡沫期與決賽桌'},boundaries('pko'))),
  chapter('4','翻牌攻防','範圍如何碰上牌面',
    '回到單挑 ChipEV。從翻前行動還原兩家的牌，換位置、換底池，看誰有理由先下注。',
    decisionUnits(flopCourse,boardLessons,familyGuides,blindBridge)),
  chapter('5','轉牌與綜合應用','跟著上一街的行動讀牌',
    '同一張翻牌，分別走過雙方過牌、下注跟注、過牌加注。再換一張轉牌，追蹤上一街留下來的牌。',
    decisionUnits(turnCourseCore,turnChecks,turnBarrels,turnRaises,turnTrap,mixedBets,mixedFour))
];

export const core = chapters.flatMap(c=>c.list);
export const pad = n => String(n).padStart(2,'0');

// Specific follow-ups, intentionally outside the required reading order.
export const followUps = {
  final_table:['ft-cover','ft-size','seat-wheel'],pko:['pko-cover','ko-equal-start','short-bounty-cover'],
  rfi:['first-in','queen-nine','single-king-ten'],short_rfi:['short-button','deuces','three-button-price'],
  open:['sb-ace-five','utg-flat','jam-seats'],bb:['defend','defend-switch'],
  threebet:['facing-four','hijack-three','three-hijack-sizes','jam-jack'],squeeze:['squeeze-blinds','squeeze-origin'],
  bvb_preflop:['limp-back','raise-call','blind-jacks'],
  chip_rfi:['deep-width','ft-tables','single-premium'],chip_short_rfi:['micro-swap','six-crossing'],
  chip_open:['sb-six','deny-wheel','jam-opener'],chip_bb:['defend-deuces','tiny-open'],
  chip_threebet:['different-shoves','four-small','deep-button-aq','jam-depth'],chip_squeeze:['squeeze-seats','squeeze-depth'],
  chip_bvb_preflop:['limp-short','blind-deep'],
  icm_rfi:['approach-open-ace','approach-cover-hijack','bubble-clock','bubble-steal','coverage-seats','rotation-lojack'],icm_short_rfi:['approach-short-sb','approach-short-btn','ft-size','ft-between','coverage-button','rotation-button'],
  icm_open:['approach-patterns-quarter','approach-even-late-queen-jack','approach-near-early-king','approach-far-early-split','approach-blind-shove','late-flat','ft-resteal','rotation-cover','return-even-fives','return-cover-refund','return-final-two-calls'],icm_bb:['approach-blind-nine','approach-cover-jack-ten','bubble-defend','icm-price','return-cover-between','return-bounty-live'],
  icm_threebet:['jam-button-fours','approach-back-connectors','approach-back-sixteen','third-eighteen-split','third-eighteen-jacks','approach-four-jacks','approach-four-blockers','approach-five-ace-ten','approach-five-folds','ft-four','edge-ace-king','return-cover-price','return-final-ace-ten'],icm_squeeze:['squeeze-bounty','bounty-squeeze-ace'],
  icm_bvb_preflop:['approach-blind-queens','bubble-complete','ft-blinds','coverage-complete','short-bounty-blind'],
  ip_blinds:['post-price','equity-depth','flop-depth-tens','button-depth-aces','postrange-spades','reply-faces','same-flop-jack'],blinds_ip:['blind-leads','postrange-connect','postrange-kicker','button-depth-straights','same-flop-lead','suitline-seven-club','bb-flop-price'],
  oop_field:['utg-caller','low-open','hj-lead'],ip_field:['wet-stab','suit-queens','equity-cold','hj-ace'],
  bvb:['bvb-trips','post-blinds','equity-blinds','reply-blinds','blind-flop-ace','turn-price-blinds-sevens'],three_ip:['mono-lead','blind-reraised','same-flop-spade','postrange-draw','reply-in-position','turn-price-reraised-queens'],
  three_oop:['post-initiative','four-range','reply-pair','turn-price-reraised-small-raise'],
  turn_xx:['turn-trap','turn-pair-draw','equity-middle','turn-price-depth-king','turn-price-seats-king-high'],turn_bc:['post-barrel','turn-air','postrange-ace','suitline-ace-kicker','deal-reversal','turn-price-seats-seven','turn-price-depth-wheel'],
  turn_xrc:['turn-redraw','turn-club','postrange-reraise','suitline-queen-eight'],mixed_flop:['co-pots','equity-four','postrange-jacks','deep-reply-kings','raise-last-six','deal-total','flop-four-price']
};
