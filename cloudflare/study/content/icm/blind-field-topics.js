import {blockedFive} from './blind-field-blocked-five.js';
import {secondPrices} from './blind-field-second-price.js';
import {limpJams} from './blind-field-limp-jam.js';
import {equalLines} from './blind-field-equal.js';
import {equalPrices} from './blind-field-equal-price.js';
import {closingCalls} from './blind-field-return.js';
import {queenFolds} from './blind-field-cover-follow.js';
import {coverFive} from './blind-field-cover-five.js';
import {coverLast} from './blind-field-cover-last.js';
import {coverBack} from './blind-field-cover-back.js';
import {coverOpens} from './blind-field-cover-open.js';
import {coverLimps} from './blind-field-cover-limp.js';
import {rareShoves} from './blind-field-rare.js';
import {bubbleLimps} from './blind-field-bubble-limp.js';
import {shortLimps} from './blind-field-short-limp.js';
import {shortOpens} from './blind-field-short-open.js';

export const blindFieldTopics=[
  {key:shortOpens[0].id,list:shortOpens,
    name:'小盲 10bb 開到 2bb，大盲 15bb 怎麼回應？',
    summary:'先拿 72s 和 62s 找跟注的界線，再看 ATs 加到 9.9bb 和 4.5bb，兩種加注讓對手留下多少籌碼？'},
  {key:shortLimps[0].id,list:shortLimps,
    name:'小盲補盲，大盲能免費看翻牌',
    summary:'拿 72o 先加注，QQ 卻過牌。再到最後三桌，大盲把 54o 推出去，換成 54s 卻選擇過牌。'},
  {key:limpJams[0].id,list:limpJams,
    name:'剩三桌或兩桌，小盲補盲再碰上全下',
    summary:'先算小盲 Q7o 面對全下要補多少，再換到大盲拿 T2o 和 54o，比較被跟注的機會和被跟時還有多少權益。'},
  {key:secondPrices[0].id,list:secondPrices,
    name:'小盲的第二個決定，補盲和開到 2bb 之後',
    summary:'拿 QQ 比較兩種跟注金額都占跟完底池四分之一的局面。再用 J8o 從小盲換到 BTN，遇到大盲加到 4.5bb，有位置還能跟嗎？'},
  {key:blockedFive[0].id,list:blockedFive,
    name:'大盲加到 4.5bb，小盲哪些牌推回 10bb？',
    summary:'面對大盲加到 4.5bb，小盲拿 43s 幾乎每次都推，拿 53s 卻只跟。再看 Q5o、Q7o 和 T9s，手上兩張牌究竟擋住大盲的跟注，還是擋住他的棄牌？'},
  {key:bubbleLimps[0].id,list:bubbleLimps,
    name:'泡沫前的 10bb 小盲，極少補盲的那一次',
    summary:'不到一組的補盲能告訴你什麼？先拿大盲的 99 看小盲留下多少大對子，再換成小盲拿 54s 和 QJs，分開算兩個價格。'},
  {key:equalLines[0].id,list:equalLines,
    name:'全桌 30bb，小盲先開還是只補到 1bb？',
    summary:'22 和 AJo 面對同一個 3bb，少推的部分各去了哪裡？換小盲補盲，拿 66 和 T9s 試試自己加到 3bb 值不值得。'},
  {key:equalPrices[0].id,list:equalPrices,
    name:'泡沫前後，小盲還要跟多少？',
    summary:'88 遇到補盲，加到 3.5bb 和 2.5bb 會留下什麼牌？換成小盲直接推滿 30bb，拿 33 跟注的時候又在怕誰？'},
  {key:closingCalls[0].id,list:closingCalls,
    name:'小盲補盲再加注，大盲全下怎麼辦？',
    summary:'從 AQs 和 A2o 都常加到 9bb 開始，再拿 AQo 對照 K5o。把能少碰上幾組全下，和全下後能贏哪幾組分開算。'},
  {key:coverOpens[0].id,list:coverOpens,
    name:'大盲 34bb，面對開到 3.5bb 的小盲',
    summary:'用 Q7o、Q8o 拆開跟注和加注。輪到 T2s、J2s，看看大盲能加到 7bb 或 8bb 時，哪些牌會改變打法。'},
  {key:queenFolds.id,list:[queenFolds,...coverBack],
    name:'小盲 36bb 開到 3.5bb，大盲加注以後呢？',
    summary:'大盲拿 Q7o 加到 8bb 或 7bb，能打掉哪些更好的 Q？再看小盲的 22 和 88 如何回應，最後比較同樣擋住 AA 的 A3o 和 A8o。'},
  {key:coverLast[0].id,list:coverLast,
    name:'小盲再加回來，大盲要打光 34bb 嗎？',
    summary:'KQo 能跟，權益更高的 ATo 卻棄牌。先算多補 1bb 有多少差別，再換你拿 QQ 數對手的 AA。最後看 88 推滿比 22 賺得多，卻更想跟注的原因。'},
  {key:coverFive[0].id,list:coverFive,
    name:'從 4bet 再推到 34bb，哪些牌該打光？',
    summary:'大盲都帶一張 2，K2s 推、Q2s 大多跟，J2s 和 T2s 卻幾乎都棄。再用 K7o 和 A3o 比能打掉幾組牌，最後換到小盲算 A9o 能不能跟。'},
  {key:coverLimps[0].id,list:coverLimps,
    name:'小盲 36bb 補盲，哪些牌值得加注？',
    summary:'先看 3.25bb 的 72s 和 66。再到泡沫期看 JTs 和 Q2s，同樣加到 3bb，對手會跟哪些踢腳的 J 和 Q？'},
  {key:rareShoves[0].id,list:rareShoves,
    name:'小盲直接推到 34bb 的例外',
    summary:'這條線只有不到 0.02 組。用大盲的 44、22 和 AQo 練習扣牌，再看跟注比例和獎金 EV 是否指向同一個選擇。'},
];
