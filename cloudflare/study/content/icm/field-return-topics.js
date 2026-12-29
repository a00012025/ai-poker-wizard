import {fiveBehind,biggerAce,twoKings} from './field-return-jam.js';
import {thinAce,lastTenth,cheaperAce,queenJack} from './field-return-button.js';
import {suitedJack,tensSmall,excess,tenShort,whichPush} from './field-return-utg.js';
import {aceSeven,twoNines} from './field-return-four.js';
import {queenPosition,twoJacks,sevenSix} from './field-return-middle.js';
import {sevenFold,tenEdge} from './field-return-fifteen.js';

export const fieldReturnTopics=[
  {key:fiveBehind.id,list:[fiveBehind,biggerAce,twoKings],
    name:'BTN 開 2bb 遇大盲全下，還剩多少？',summary:'先從輸了還有 5bb 的 A9s 算起。換到兩家一樣深，或大盲比你深，分別看看哪些跟注通過籌碼門檻，卻過不了獎金這一關。'},
  {key:thinAce.id,list:[thinAce,lastTenth,cheaperAce,queenJack],
    name:'大盲還留了籌碼，BTN 要跟還是再加？',summary:'A3o 的推牌率和真正推回去的組數可能往不同方向走。再從 KJs、A9s 和 QJs，檢查多一個 4bet 大小與不同跟注價格的影響。'},
  {key:suitedJack.id,list:[suitedJack,tensSmall,excess,tenShort,whichPush],
    name:'小盲加注，大盲棄牌，最後誰跟注全下？',summary:'先從 UTG 的 AJs 看 7bb 和 5bb 的差別。換回小盲拿 TT，算清楚最後要跟多少，再練習判斷少見的大加注。'},
  {key:aceSeven.id,list:[aceSeven,twoNines],
    name:'CO 留下籌碼，BTN 怎麼回應 4bet？',summary:'從兩盲都棄之後的 A7s 開始。先算對方的 AA 占多少，再讓籌碼較少的一方換座位，看看 AJs 和 A6s 的全下會往哪邊變。'},
  {key:queenPosition.id,list:[queenPosition,twoJacks,sevenSix],
    name:'UTG+1 和 HJ 開池，遇到同價的再加注',summary:'用 QJs 比一比同桌不同座位的平跟和全下。再從 JJ 看加到兩倍會留下多少籌碼，最後算 76s 到底有幾組能看到翻牌。'},
  {key:sevenFold.id,list:[sevenFold,tenEdge],
    name:'大盲 15bb 已再加注，遇到全下還要跟嗎？',summary:'A7o 攤牌權益接近 45% 仍會棄，ATo 權益超過一半卻只比棄牌多賺一點。把手牌、推牌的組成和獎金 EV 分開核對。'},
];
