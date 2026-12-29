import {buttonPlay} from './covered-final-button.js';
import {buttonPool} from './covered-final-button-pot.js';
import {buttonReturns} from './covered-final-button-return.js';
import {coveredOvercalls} from './covered-final-overcall.js';
import {limpPlay} from './covered-final-limp.js';
import {blindCalls} from './covered-final-blind-calls.js';
import {limpRaises} from './covered-final-limp-raises.js';
import {blindPrices} from './covered-final-blind-prices.js';
import {blindCounter} from './covered-final-blind-counter.js';
import {blindLast} from './covered-final-blind-last.js';
import {buttonSix} from './covered-final-button-six.js';
import {hijackPlay} from './covered-final-hijack.js';
import {hijackPrices} from './covered-final-hijack-prices.js';
import {secondJams} from './covered-final-second-jam.js';
import {coveredClashes} from './covered-final-clashes.js';
import {isolation} from './covered-final-isolation.js';
import {showdownPractice} from './covered-final-showdown.js';

export const coveredFinalTopics=[
  {key:'covered-final-eight-ace',list:[...buttonPlay,...buttonPool],
    name:'BTN 開到 2bb 或推到 18bb，兩盲怎麼防？',summary:'26bb 的 BTN 開池，先試小盲 KTs、大盲 A8o，再讓 13bb 和 18bb 兩家一起跟，看看誰有資格贏最後 10bb。'},
  {key:'covered-final-button-kings',list:[...buttonReturns,...coveredOvercalls],
    name:'兩個盲位都全下，跟注要贏過誰？',summary:'BTN 開到 2bb 的 KQo 該跟哪一家？換大盲拿 88，把 40bb 主池和 10bb 邊池分開算，看只贏邊池還能留下多少籌碼。'},
  {key:'covered-final-limp-pair',list:limpPlay,
    name:'小盲補盲、開池或全下，大盲的小對子怎麼打？',summary:'大盲從 45bb 換到 17bb，先看誰能拿賞金。用 44、55 和 K7o 練習過牌、反推和跟注全下。'},
  {key:'covered-final-pair-return',list:[...blindCalls,...limpRaises],
    name:'大盲反推以後，小盲拿哪些牌跟？',summary:'分開看 55 和 K7o 反推能打掉哪些牌，換到小盲拿 Q2s、K2o，再試 K9s 先補盲和開到 2.5bb 時，能不能跟同一個全下。'},
  {key:'covered-final-three-queen',list:blindPrices,
    name:'大盲再加注，這次還沒有全下',summary:'小盲拿 Q3s 對 4bb 大多棄牌，遇 4.5bb 卻多半跟。換到有效 17bb，再用 QQ、KK 和 QJo 分辨主動推與跟注全下。'},
  {key:'covered-final-five-queen',list:[...blindCounter,...blindLast],
    name:'小盲補盲再加注，大盲該推回去嗎？',summary:'QTo 遇到 5bb 能推，也能跟 10bb 的全下。換到有效 17bb，大盲拿 JTo 幾乎全推，卻很少跟注全下。'},
  {key:'covered-final-ace-seven',list:[...hijackPlay,...buttonSix],
    name:'HJ 身後有四個短碼，反推要防誰？',summary:'HJ 開到 2bb 或推到 11bb。從 CO 的 A7s、兩盲的 KTs 和 66，看同一手怎麼換了座位就改打法。'},
  {key:'covered-final-hijack-nines',list:[...hijackPrices,...secondJams],
    name:'HJ 開到 2bb，哪一個短碼反推？',summary:'從 97o 和 A6o 看 HJ 要補多少，接著換到 BTN 和兩盲。拿 88 遇到 5bb、6bb 和 10bb 反推，跟 HJ 還有多少邊池可爭？'},
  {key:'covered-final-queens-through',list:coveredClashes,
    name:'兩個短碼都全下，HJ 和兩盲怎麼選？',summary:'從 AQs 在大小盲的差異，走到 HJ 拿 43s 跟兩家。試算三家攤牌，看大盲 99 平均收回超過 13bb 仍然棄牌的原因。'},
  {key:'covered-final-isolate-sixes',list:isolation,
    name:'短碼反推，大盲再推 11bb，HJ 怎麼收尾？',summary:'先推的是 CO 還是 BTN？HJ 每次都補 9bb，66 和 AQo 卻往不同方向調整。用三家攤牌試算，拆開主池和邊池各自的影響。'},
  {key:'covered-final-four-pots',list:showdownPractice,
    name:'短碼全下後，哪一池決定誰能留下來？',summary:'HJ 用 11bb 讓四家打光。換河牌和跟注者，核對主池、三個邊池和最後籌碼。'},
];
