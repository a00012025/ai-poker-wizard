import {fiveOrNine,fives,nextSeat,wheel,kingFour} from './opening-field-equal.js';
import {eights,threeSeventeens,offTen,fourBehind} from './opening-field-first.js';
import {leaveOne,fourMoves,threeQueens,jackOrKing} from './opening-field-second.js';
import {queenNine,aceOrSeven,cutoffHundred,lowFours} from './opening-field-middle.js';
import {lastPair,smallWheel,differentSix,borrowEight,reachTwo} from './opening-field-hijack.js';
import {deuces,jackSeven} from './opening-field-cutoff.js';
import {swapFive,twoShort,blindSwitch} from './opening-field-button.js';
import {tenThree,tenSix,tenFour} from './opening-field-blinds.js';

export const fieldOpeningTopics=[
  {key:fiveOrNine.id,list:[fiveOrNine,fives,nextSeat,wheel,kingFour],
    name:'八人一樣深，哪幾手先開？',
    summary:'先比較 A5o 和 T9s 會不會隨深度換位。再看 CO 的 54s，最後用相鄰的座位拆開 K4s 和 J8s 的位置差。'},
  {key:eights.id,list:[eights,threeSeventeens,offTen,fourBehind],
    name:'第一家要面對七個人',
    summary:'從 6bb 拿 88 的推棄試起，數一數身後誰能淘汰你。再把 17bb 的 A3s 和 30bb 的 ATo 放到不同桌形，最後看大盲只剩 4bb 的特例。'},
  {key:leaveOne.id,list:[leaveOne,fourMoves,threeQueens,jackOrKing],
    name:'UTG 棄牌後，第二家怎麼開？',
    summary:'8bb 要不要留最後一個大盲？讓 4bb 從 CO 換到大盲，然後比較 35bb 的不同花 QJ 和 58bb 的同花 J9。'},
  {key:queenNine.id,list:[queenNine,aceOrSeven,cutoffHundred,lowFours],
    name:'LJ 的五家對手，誰改變你的開池？',
    summary:'7bb 的 Q9s 和 16bb 的 A2s 遇到不同短碼。再把 BTN 和大盲固定，看看兩張 35bb 和兩張 50bb 的桌子各換了什麼。'},
  {key:lastPair.id,list:[lastPair,smallWheel,differentSix,borrowEight,reachTwo],
    name:'HJ 後面四家，要開到多少？',
    summary:'9bb 的小對子什麼時候棄，17bb 的 A5o 為何有時推？一路看到 50bb，試著替 K2s 和 33 分配兩個價格。'},
  {key:deuces.id,list:[deuces,jackSeven],
    name:'CO 的小對子與同花中張',
    summary:'固定 17bb 看 BTN 和兩盲，再從 32bb 換成 42bb。把 22、K9o 和 J7s 各自能用的價格分清楚。'},
  {key:swapFive.id,list:[swapFive,twoShort,blindSwitch],
    name:'BTN 的兩個對手和一副短碼',
    summary:'5bb 和 6bb 都只能推棄，19bb 到 37bb 有時該讓兩盲面對全下。最後把 BTN 放到全桌第一，重看同花 T2。'},
  {key:tenThree.id,list:[tenThree,tenSix,tenFour],
    name:'小盲的 T 高，推、補還是加？',
    summary:'從 T3s 的兩次 7bb 全下開始，核對 T6o 補盲以外的選擇，再看 T4o 幾乎全補與幾乎全加的兩種打法。'},
];
