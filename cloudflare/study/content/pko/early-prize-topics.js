import {blindDecisions} from './early-prize-blinds.js';
import {buttonDecisions} from './early-prize-button.js';
import {middleDecisions} from './early-prize-middle.js';
import {shortDecisions} from './early-prize-fifteen.js';

export const earlyPrizeTopics=[
  {key:'early-prize-small-pairs',list:shortDecisions,
    name:'千人賞金賽前半，15bb 的大盲',summary:'從剩 750 人看到剩 500 人。拿 44 面對 UTG 和 UTG+1 的 2bb，先比較平跟和全下，再看換成 CO、BTN 或小盲開池，大盲的對手還有哪些牌。'},
  {key:'early-prize-king-ten',list:middleDecisions,
    name:'千人賞金賽前半，34bb 的大盲遇到誰？',summary:'前三家的賞金相同，拿 KTs 卻從幾乎全推變成幾乎不推。再換成 38bb 的 HJ、24bb 的 CO，看有幾家能淘汰開池的人，為什麼大盲會犧牲平跟的機會。'},
  {key:'early-prize-last-chip',list:buttonDecisions,
    name:'32bb 的 BTN，遇到大盲兩種再加注',summary:'大盲加到 8bb，BTN 的 AJo 為什麼會留下 0.1bb？再換大盲推到 32bb，拆出 ATo 和 KQo 的組數，看懂跟注時拿 QJs 和 JTs 差在哪裡。'},
  {key:'early-prize-free-flop',list:blindDecisions,
    name:'36bb 對 34bb，盲戰小口袋對',summary:'從小盲拿同花 A 的第一個決定開始。輪到大盲拿 55，加注要和平跟還是過牌比？再看小盲少見的直接全下，44 和 33 會遇到的對手差在哪裡。'},
];
