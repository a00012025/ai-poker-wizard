import {fivesPrice,ninePrice,oneHand,nineOff,quarterPrice} from './last-price-short.js';
import {eights,jacksPrice,bigQueen,buttonJack} from './last-price-middle.js';
import {sevens,blindQueen} from './last-price-fifty.js';
import {sixesPrice,sixtyAce,connectors} from './last-price-sixty.js';
import {higher,pairLadder,blindAce} from './last-price-long.js';
import {rareTen,buttonQueen,thirteen,seventyNine} from './last-price-hundred.js';

export const lastPriceTopics=[
  {key:fivesPrice.id,list:[fivesPrice,ninePrice,oneHand,nineOff,quarterPrice],
    name:'17bb 到 25bb，剛才加注，現在跟不跟？',
    summary:'先算兩個盲位的最後底池為什麼差半個大盲，跟著 A9s 和 A9o 走完兩個決定，分清楚哪幾組先加、哪些值得跟注全下。'},
  {key:eights.id,list:[eights,jacksPrice,bigQueen,buttonJack],
    name:'30bb 到 40bb，兩個相鄰點數的差別',
    summary:'88 比 99 更常跟，JJ 在盲位的收益相差好幾個大盲。換成 AJo，遇到 14bb 和 40bb 應該算同一筆帳嗎？'},
  {key:sevens.id,list:[sevens,blindQueen],
    name:'50bb 直接推，究竟少了哪些大牌？',
    summary:'先看 77 到 TT，再比較兩盲的 AQo。從推牌裡找出 AKo、QQ 和 AA，看看哪些對手手裡沒有你最擔心的那手牌。'},
  {key:sixesPrice.id,list:[sixesPrice,sixtyAce,connectors],
    name:'60bb，先算權益，再分清楚對手有沒有推',
    summary:'CO 的 66 為什麼粗算能跟，原解卻棄牌？把大盲的 AQo 換成 AKo，再看對手極少使用的幾種非全下加注。'},
  {key:higher.id,list:[higher,pairLadder,blindAce],
    name:'80bb 到 100bb，先數對手推了哪些對子',
    summary:'TT 和 QQ 都跟，哪一手多賺？從 8bb 的 3bet 開始，再換到盲位加到 10.3bb，試算自己拿 AKo 或 QQ，對手各剩幾組大對子。'},
  {key:rareTen.id,list:[rareTen,buttonQueen,thirteen,seventyNine],
    name:'100bb，面對全下還是加到 21bb？',
    summary:'小盲跟一次全下多拿 21bb，為何很少遇到？再看兩盲的同花 AQ，接著用 HJ 的 TT 比較跟注、加到 37bb 和直接推，最後換 UTG+1 決定要不要再跟 79bb。'},
];
