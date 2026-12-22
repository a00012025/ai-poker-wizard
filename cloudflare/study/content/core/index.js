import {equalCourse} from './core-equal.js';
import {stacksCourse} from './core-stacks.js';
import {icmCourse} from './core-icm.js';
import {flopCourse} from './core-flop.js';
import {turnCourseCore} from './core-turn.js';

import {blindLessons} from './blind-lessons.js';
import {turnChecks} from './turn-checks.js';
import {rfiLessons} from './rfi-lessons.js';
import {asymLessons} from './asym-lessons.js';
import {bubbleOpening} from './bubble-opening.js';
import {bubbleShort} from './bubble-short.js';
import {bubbleBigBlind} from './bubble-big-blind.js';
import {bubbleDefence} from './bubble-defence.js';
import {bubbleReraises} from './bubble-reraises.js';
import {bubbleSqueeze} from './bubble-squeeze.js';
import {bubbleBlinds} from './bubble-blinds.js';
import {defenceLessons} from './defence-lessons.js';
import {boardLessons} from './board-lessons.js';
const unitNames={
  rfi:'開池 RFI',short_rfi:'短碼開池',open:'面對開池',bb:'大盲防守',
  threebet:'面對 3bet',squeeze:'擠壓與反擊',bvb_preflop:'盲戰 BvB',
  ip_blinds:'進攻盲位',blinds_ip:'盲位反擊',oop_field:'前位開池',ip_field:'後位平跟',
  bvb:'盲戰翻牌',three_ip:'3bet 有位置',three_oop:'3bet 沒位置',
  turn_xx:'雙方過牌',turn_bc:'下注被跟',turn_xrc:'過牌加注被跟',mixed_flop:'綜合推演'
};

// A daily drill points to one decision family. Its introduction and worked
// comparisons share a stable anchor, even when other lessons move around it.
function chapter(name,subtitle,description,primers,...comparisons){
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
  return {name,subtitle,description,units,list:units.flatMap(u=>u.list)};
}

export const chapters=[
  chapter('等碼翻前','從開池到盲戰',
    '先讓八個人坐一樣深。同一手牌從前位拿到後位，再把碼量從深換成淺，看看哪些牌會換打法。',equalCourse,blindLessons,rfiLessons,defenceLessons),
  chapter('非對稱碼量','誰能贏走多少籌碼',
    '你和開池者都有 30bb，後面卻坐著一個 10bb 的小盲。他推進來，哪些人還能再加注？',stacksCourse,asymLessons),
  chapter('泡沫期的 ICM','從剩 25% 到錢圈前',
    '固定八家籌碼，從剩 25%、18%、16% 走到 15.2%。看誰能對誰施壓，再逐手拆開開池、防守和再加注的變化。',icmCourse,
    bubbleOpening,bubbleShort,bubbleDefence,bubbleBigBlind,bubbleReraises,bubbleSqueeze,bubbleBlinds),
  chapter('翻牌攻防','範圍如何碰上牌面',
    '回到單挑 ChipEV。從翻前行動還原兩家的牌，換位置、換底池，看誰有理由先下注。',flopCourse,boardLessons),
  chapter('轉牌與綜合應用','跟著上一街的行動讀牌',
    '同一張翻牌，分別走過雙方過牌、下注跟注、過牌加注。再換一張轉牌，追蹤上一街留下來的牌。',turnCourseCore,turnChecks)
];

export const core = chapters.flatMap(c=>c.list);
export const pad = n => String(n).padStart(2,'0');

// Specific follow-ups, intentionally outside the required reading order.
export const followUps = {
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
  icm_threebet:['approach-back-connectors','approach-back-sixteen','third-eighteen-split','third-eighteen-jacks','approach-four-jacks','approach-four-blockers','approach-five-ace-ten','approach-five-folds','ft-four','edge-ace-king','return-cover-price','return-final-ace-ten'],icm_squeeze:['squeeze-bounty','bounty-squeeze-ace'],
  icm_bvb_preflop:['approach-blind-queens','bubble-complete','ft-blinds','coverage-complete','short-bounty-blind'],
  ip_blinds:['post-price','equity-depth','flop-depth-tens','postrange-spades','reply-faces','same-flop-jack'],blinds_ip:['blind-leads','postrange-connect','postrange-kicker','same-flop-lead','suitline-seven-club','bb-flop-price'],
  oop_field:['utg-caller','low-open','hj-lead'],ip_field:['wet-stab','suit-queens','equity-cold','hj-ace'],
  bvb:['bvb-trips','post-blinds','equity-blinds','reply-blinds','blind-flop-ace','turn-price-blinds-sevens'],three_ip:['mono-lead','blind-reraised','same-flop-spade','postrange-draw','reply-in-position','turn-price-reraised-queens'],
  three_oop:['post-initiative','four-range','reply-pair','turn-price-reraised-small-raise'],
  turn_xx:['turn-trap','turn-pair-draw','equity-middle','turn-price-depth-king','turn-price-seats-king-high'],turn_bc:['post-barrel','turn-air','postrange-ace','suitline-ace-kicker','deal-reversal','turn-price-seats-seven','turn-price-depth-wheel'],
  turn_xrc:['turn-redraw','turn-club','postrange-reraise','suitline-queen-eight'],mixed_flop:['co-pots','equity-four','postrange-jacks','deep-reply-kings','deal-total','flop-four-price']
};
