import {equalCourse} from './core-equal.js';
import {stacksCourse} from './core-stacks.js';
import {icmCourse} from './core-icm.js';
import {fourbetPrimer,fourbetAces} from './fourbet-basics.js';
import {flopCourse} from './core-flop.js';
import {turnCourseCore} from './core-turn.js';

import {blindLessons} from './blind-lessons.js';
import {turnChecks} from './turn-checks.js';
import {openingShifts} from './opening-shifts.js';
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
import {middleOpener} from './middle-short-aces.js';
import {middleDeepBasics} from './middle-deep-basics.js';
import {middleNines} from './middle-deep-nines.js';
import {middleBlind} from './middle-short-blind.js';
import {aceCaller} from './ace-caller.js';
import {aceMix} from './ace-mix.js';
import {aceKicker} from './ace-kicker.js';
import {aceProtect} from './ace-protect.js';
import {boardLessons} from './board-lessons.js';
import {finalCross} from './final-cross.js';
import {finalDepth} from './final-field-depth.js';
import {finalLessons} from './final-lessons.js';
import {bountyLessons} from './bounty-lessons.js';

import {aceFourCore} from './turn-ace-four.js';
import {kingChecks} from './turn-king-checks.js';
import {kingBetCore} from './turn-king-bets.js';
import {turnBarrels} from './turn-barrels.js';
import {singleOpenings} from './single-openings.js';
import {openingControls} from './opening-controls.js';
import {turnRaises} from './turn-raises.js';
import {coldField} from './cold-field.js';
import {fieldResponses} from './field-responses.js';
import {mixedBets} from './mixed-bets.js';
import {familyGuides} from './family-guides.js';
import {mixedFour} from './mixed-four.js';
import {responseRanges} from './response-ranges.js';
import {blindBridge} from './blind-bridge.js';
import {smallBlindFlops} from './sb-flat-flops.js';
import {turnTrap} from './turn-trap.js';
import {tournamentBoundaries} from './tournament-boundaries.js';

import {bbThreeRanges} from './bb-three-ranges.js';
import {threeAceKing} from './three-ace-king.js';
const unitNames={
  rfi:'開池 RFI',short_rfi:'短碼開池',open:'面對開池',bb:'大盲防守',
  threebet:'面對 3bet',squeeze:'擠壓與反擊',bvb_preflop:'BvB BvB',
  ip_blinds:'進攻盲位',blinds_ip:'盲位反擊',oop_field:'前位開池',ip_field:'後位平跟',
  bvb:'BvB 翻牌',three_ip:'3bet 有位置',three_oop:'3bet 沒位置',fourbet:'4bet 底池',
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
  chapter('1','對稱碼量翻前','從開到 BvB',
    '先讓八個人坐一樣深。同一手牌從前位拿到後位，再把碼量從深換成淺，看看哪些牌會換打法。',
    decisionUnits(equalCourse,blindLessons,rfiLessons,openingShifts,defenceLessons,squeezeResponses,singleOpenings,openingControls,fieldResponses,coldField,responseRanges)),
  chapter('2','非對稱碼量','誰能贏走多少籌碼',
    '你和開池方都有 30bb，後面卻坐著一個 10bb 的小盲。他推進來，哪些人還能再加注？',
    decisionUnits(stacksCourse,asymLessons,shortBlindTables,boundaries('chip_'))),
  chapter('3','賽程中的 ICM','從開賽初期到最後兩桌',
    '先把同桌的八份籌碼固定，看剩 75%、50%、25% 時，開池和防守從哪裡開始改。追到 18%、16%、15.2% 的泡沫壓力，再看進錢圈後到最後兩桌的變化。',
    decisionUnits(icmCourse,earlyStages,bubbleOpening,bubbleShort,bubbleDefence,bubbleBigBlind,bubbleReraises,bubbleSqueeze,bubbleBlinds,bubbleBlindTable,lateStages,boundaries('icm_'))),
  chapter('final-table','決賽桌','看懂整桌的籌碼分布',
    '從兩人打光的代價開始，找出誰會因此收緊開池、放掉原本能跟的牌。把短碼換個位置，再走一次同樣的行動。',
    formatUnits(finalLessons,{'final-table':'淘汰壓力與開池','final-catch':'防守與再加注','final-four':'4bet、BvB 與多人行動'},[...finalDepth,...finalCross,...boundaries('final_table')])),
  chapter('pko','PKO 賞金賽','誰有機會拿到賞金',
    '多贏一份賞金，能讓哪一手牌從棄牌變跟注？先算對方的籌碼你能贏多少，再看自己能不能淘汰他。',
    formatUnits(bountyLessons,{pko:'賞金換算與對稱碼量對抗','pko-open':'非對稱碼量開池與再加注','pko-bubble':'泡沫期與決賽桌'},boundaries('pko'))),
  chapter('4','翻牌攻防','範圍如何碰上牌面',
    '回到單挑 Chip EV。從翻前行動還原兩家的牌，換位置、換底池，看誰有理由先下注。',
    decisionUnits([...flopCourse,fourbetPrimer],fourbetAces,boardLessons,aceCaller,aceMix,aceProtect,aceKicker,middleBlind,middleOpener,middleDeepBasics,middleNines,familyGuides,smallBlindFlops,blindBridge,threeAceKing,bbThreeRanges)),
  chapter('5','轉牌與綜合應用','跟著上一街的行動讀牌',
    '同一張翻牌，分別走過雙方過牌、下注跟注、過牌加注。再換一張轉牌，追蹤上一街留下來的牌。',
    decisionUnits(turnCourseCore,turnChecks,turnBarrels,turnRaises,turnTrap,aceFourCore,kingChecks,kingBetCore,mixedBets,mixedFour))
];

export const core = chapters.flatMap(c=>c.list);
export const pad = n => String(n).padStart(2,'0');
