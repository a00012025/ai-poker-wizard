import {buttonPlay} from './covered-final-button.js';
import {buttonPool} from './covered-final-button-pot.js';
import {limpPlay} from './covered-final-limp.js';
import {hijackPlay} from './covered-final-hijack.js';
import {showdownPractice} from './covered-final-showdown.js';

export const coveredFinalTopics=[
  {key:'covered-final-eight-ace',list:[...buttonPlay,...buttonPool],
    name:'BTN 開到 2bb 或推到 18bb，兩盲怎麼防？',summary:'26bb 的 BTN 開池，先試小盲 KTs、大盲 A8o，再讓 13bb 和 18bb 兩家一起跟，看看誰有資格贏最後 10bb。'},
  {key:'covered-final-limp-pair',list:limpPlay,
    name:'小盲補盲、開小或推，大盲的小對子怎麼打？',summary:'大盲從 45bb 換到 17bb，先看誰能拿賞金。用 44、55 和 K7o 練習過牌、反推和跟注全下。'},
  {key:'covered-final-ace-seven',list:hijackPlay,
    name:'HJ 身後有四個短碼，反推要防誰？',summary:'HJ 開到 2bb 或推到 11bb。從 CO 的 A7s、兩盲的 KTs 和 66，看同一手怎麼換了座位就改打法。'},
  {key:'covered-final-four-pots',list:showdownPractice,
    name:'短碼全下後，哪一池決定誰能留下來？',summary:'HJ 用 11bb 讓四家打光。換河牌和跟注者，核對主池、三個邊池和最後籌碼。'},
];
