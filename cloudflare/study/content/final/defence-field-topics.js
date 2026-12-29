import {queenSix,nineAgain,fiveKicker,nineKicker,kingFour} from './defence-field-early.js';
import {seventeen,deepNine,fourHands,deepBlind} from './defence-field-uneven.js';
import {lateNine,sevenTwo,freeJack} from './defence-field-limp.js';
import {ninePrice,rareQueen,aceJack,raiseAgain} from './defence-field-blind.js';
import {rareButton,aceFour,tenSuited,twoPrices} from './defence-field-button.js';
import {squeezeSevens,betweenBlinds,tensAgain} from './defence-field-cold.js';

export const finalDefenceTopics=[
  {key:queenSix.id,list:[queenSix,nineAgain,fiveKicker,nineKicker,kingFour],
    name:'大盲再補 1bb，有沒有更好的選擇？',
    summary:'先從 10bb 大盲拿 Q6s 推回去，再坐到開池者的位置，拿 A9o 決定跟棄。一路加深到 50bb，比較換位置、踢腳和尺寸之後，誰更願意跟注。'},
  {key:seventeen.id,list:[seventeen,deepNine,fourHands,deepBlind],
    name:'七副不同的籌碼，哪一家開池？',
    summary:'拿 17bb 的 QTs 試兩種推牌，再看 99 為什麼有六成多權益還棄牌。最後分辨極少見的短碼全下，和 160bb 能開一半手牌的座位。'},
  {key:lateNine.id,list:[lateNine,sevenTwo,freeJack],
    name:'小盲補進來，大盲有免費翻牌',
    summary:'先看 15bb 的小盲多久才會補一次，再用 72o 和 AJo 比較免費翻牌、加注和推牌。'},
  {key:ninePrice.id,list:[ninePrice,rareQueen,aceJack,raiseAgain],
    name:'盲戰再加注，最後還要跟多少？',
    summary:'從 K9s 對小盲的第一次加注開始，遇到少見的 35bb 全下先數組合，最後比較大盲只放 1bb 和已經放了 11.5bb 的兩次全下。'},
  {key:rareButton.id,list:[rareButton,aceFour,tenSuited,twoPrices],
    name:'BTN 和大盲，推到多少才要攤牌？',
    summary:'先從 AJo 辨認是誰先推，再比較 A4o 對兩種 4bet 的選擇。BTN 剩 20bb 時，回頭數出大盲的 ATs 和 99，最後用 A6o 檢查阻擋效果。'},
  {key:squeezeSevens.id,list:[squeezeSevens,betweenBlinds,tensAgain],
    name:'小盲再加注，還有誰能動？',
    summary:'小盲推 10bb，先站到大盲看 77，再跟著 TT 走過 BTN 和兩盲的兩種加注。最後比較 UTG 推 22bb 和 30bb，小盲哪些手該跟到底。'},
];
