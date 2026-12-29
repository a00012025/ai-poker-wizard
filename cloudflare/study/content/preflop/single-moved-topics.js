import {shortCaps} from './single-moved-cap.js';
import {shortKings} from './single-moved-shallow.js';
import {middleOpeners} from './single-moved-middle.js';
import {mediumSeats} from './single-moved-prices.js';
import {lateOpeners} from './single-moved-late.js';
import {swappedOpeners} from './single-moved-switch.js';
import {deepFields} from './single-moved-field.js';
import {deepLate} from './single-moved-deep-late.js';
import {blindOpeners} from './single-moved-blinds.js';

export const singleMovedTopics=[
  {key:shortCaps[0].id,list:shortCaps,
    name:'有 24bb，誰能跟到 11bb？',summary:'把同一批籌碼換座位。UTG 拿 A8o，先看後面七家誰能跟最多。輪到 BTN 拿 Q6o，兩盲沒變，多一個大盲卻要改成棄牌。'},
  {key:shortKings[0].id,list:shortKings,
    name:'只剩 6 到 11bb，先動手能推哪些弱踢腳？',summary:'從 A2o 的單挑價格出發，再看 K5o 三桌不同的打法。換成 K5s，與 K2s 比較全下和開到 2bb 的收益。'},
  {key:middleOpeners[0].id,list:middleOpeners,
    name:'12 到 17bb，suited broadway 全下更賺，為什麼還要留給 2bb？',summary:'讓 QJo 和 T9s 遇到同一手 AQo。再看 A2s 和 AJs 換座位，KJs 的全下次數差很多，打錯一手損失多少？'},
  {key:mediumSeats[0].id,list:mediumSeats,
    name:'想用全下省掉翻後，哪一次代價最高？',summary:'看清楚 HJ 能與四個人各打多少。再拿 55 和 44 算一次，只靠中三條來贏，翻牌之後還需要對手再輸多少籌碼？'},
  {key:lateOpeners[0].id,list:lateOpeners,
    name:'身後兩盲換人了，CO 和 BTN 還能照原來的價格推嗎？',summary:'先留在 CO 拿 T9s 和 JTs，對照 17bb 的兩桌。再把 BTN 的 22 放到兩盲都短的桌上，算一次主池、邊池和自己的最大損失。'},
  {key:swappedOpeners[0].id,list:swappedOpeners,
    name:'同一批籌碼交換座位，開池率差不到 1%，還看漏了什麼？',summary:'從 UTG+1 的 A9o 和 65s 開始，把開池組合的增加和減少分開，再看 HJ 的 76s 和 Q6s 換到同一張翻牌。'},
  {key:deepFields[0].id,list:deepFields,
    name:'拿到 125bb，誰能和你打完？',summary:'從 LJ 拿 K6s 開到 2.1bb，換 HJ 的 K4s 和 K9o，再把你留在同樣 29bb 的 UTG+1，檢查 T8s、98s 中對與聽順子的差別。'},
  {key:deepLate[0].id,list:deepLate,
    name:'換一桌開池，從 CO 的 33 到 BTN 的 22',summary:'CO 的開池頻率幾乎不動，J9o 和 33 卻換了打法。移到 BTN，兩盲交換深淺，算算 22、53s 和 K5o 的收益與組合。'},
  {key:blindOpeners[0].id,list:blindOpeners,
    name:'小盲看完大盲的籌碼，再決定補、加或推',summary:'拿 83s 和 AA 比較 4bb 與 7bb 的補盲價值，再看 ATs 與 A2s 何時改變打法。最後檢查深碼的 J8s 和 84o，哪些頻率最不能照搬。'},
];
