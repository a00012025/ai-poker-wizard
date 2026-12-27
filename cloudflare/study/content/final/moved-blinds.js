import {cutoffTen,cutoffTwelve} from './moved-cutoff.js';
import {buttonJack,smallFive} from './moved-early-raises.js';
import {blindDeuces} from './moved-blind-deuces.js';
import {blindKing} from './moved-blind-king.js';
import {smallIsolate} from './moved-small-isolate.js';
import {sevenKing} from './moved-seven-king.js';
import {smallNine} from './moved-small-nine.js';
import {oneMore} from './moved-one-more.js';
import {buttonEight} from './moved-button-eight.js';
import {switchFour,switchEight,switchJack} from './moved-switch.js';
import {smallButtonNine,smallButtonAce} from './moved-small-button.js';
import {shortNine,coverNine} from './moved-button-two.js';
import {raiseSixes,raiseKing,raiseNine} from './moved-raise.js';
import {limpTens,limpSeven} from './moved-complete.js';
import {wideQueen,wideSixes} from './moved-wide.js';
import {lastFour} from './moved-last-four.js';
import {matchedKing,matchedPair} from './moved-matched.js';
import {smallFour} from './moved-small.js';

export const movedBlinds=[
  {key:cutoffTen.id,list:[cutoffTen,cutoffTwelve],
    name:'CO 固定 13bb，大盲從 7bb 換成 16bb',
    summary:'除了大盲，BTN 和小盲也能回應，先從 ATs 和 ATo 的差別看誰能讓 CO 出局，再算拿 98s 留 1bb 和直接推各有什麼代價。'},
  {key:sevenKing.id,list:[sevenKing,smallNine],
    name:'CO 剩 13bb，大盲只有 7bb',
    summary:'開到 12bb 和直接推，短大盲都只要補 6bb。看看 KTs 為什麼只跟其中一次，再比對 99 坐在三個位置的差別。'},
  {key:buttonEight.id,list:[buttonEight,smallIsolate,oneMore],
    name:'CO 開到 12bb 或推 13bb，身後三家怎麼選？',
    summary:'只有 11bb 的 BTN 兩次都得打光。再換到兩盲拿 AA，算清楚能向 CO 多要多少，誰又能爭邊池。'},
  {key:blindDeuces.id,list:[blindDeuces,blindKing,buttonJack,smallFive],
    name:'CO 只開到 2bb，誰想再加？',
    summary:'大盲補 1bb 就能看翻牌，從 22、55、K2o 看跟注和反推。再換到 BTN 拿 AJo、小盲拿 A5o，算算誰能加多少。'},
  {key:matchedKing.id,list:[matchedKing,matchedPair],
    name:'大盲最後決定，籌碼解和決賽桌各能跟到哪裡？',
    summary:'固定兩桌的八家籌碼分別重看 KQo 和 22。跟注價格沒變，CO 推進來的牌卻換了，組數和比重還會往不同方向走。'},
  {key:smallFour.id,list:[smallFour,lastFour],
    name:'4bb 短碼坐在大盲，還是剛從 CO 棄牌？',
    summary:'小盲有 14bb，從 54s 開始算能不能只補半盲。再固定大盲有 16bb，分清楚哪些牌改動很大，真的選錯卻只差一點。'},
  {key:wideQueen.id,list:[wideQueen,wideSixes],
    name:'短碼已經棄牌，兩盲要打 14bb 全下嗎？',
    summary:'小盲推得更寬，大盲拿 QJo 的單挑權益升最多，66 卻降最多。再分清楚兩張底牌的試算、籌碼 EV 和獎金 EV。'},
  {key:limpTens.id,list:[limpTens,limpSeven],
    name:'14bb 的小盲只補半盲，大盲怎麼選？',
    summary:'七十三種牌合計不到五組。先看 TT 和 JJ 想不想加到 3bb，再挑 72o、32o 和 Q4o 比較加注和免費看翻牌的差別。'},
  {key:raiseSixes.id,list:[raiseSixes,raiseKing,raiseNine],
    name:'小盲開到 2.5bb，平跟、加到 5bb 還是推到 14bb？',
    summary:'口袋對先從 66 看到 22。再對照 AK 和 AQ 用哪個尺寸，最後檢查 98o、98s 寧願留下多少籌碼看翻牌。'},
  {key:smallButtonNine.id,list:[smallButtonNine,smallButtonAce],
    name:'BTN 有 12bb，小盲拿 14bb 面對 2bb 或全下',
    summary:'同一個小盲拿 99 和 77，為什麼面對兩個尺寸都換邊？再拿 A9s 算出推滿 14bb，最後 2bb 會進哪一池。'},
  {key:shortNine.id,list:[shortNine,coverNine],
    name:'同樣開到 2bb，大盲拿 K9o 和 99 怎麼選？',
    summary:'先固定大盲有 4bb，找出 CO 和 BTN 的踢腳差異。再把 4bb 換到 CO，從 88、99、TT 看大盲的 3bet。'},
  {key:switchFour.id,list:[switchFour,switchEight,switchJack],
    name:'CO 和 BTN 下重注，4bb 和 16bb 大盲各能跟到哪裡？',
    summary:'換座後跟 CO 全下仍然補 3bb，跟 BTN 卻要多補 8bb。用 54s、98o、KJs 看退回的籌碼、出局風險和對手的開池範圍。'},
];
