import {evenCold} from './field-cold-even.js';
import {coverCold} from './field-cold-cover.js';
import {middleCold} from './field-cold-middle.js';
import {riskCold} from './field-cold-risk.js';
import {jamCold} from './field-cold-jam.js';
import {shortCold} from './field-cold-short.js';

export const fieldColdTopics=[
  {key:'field-cold-eights',list:shortCold,
    name:'小盲 10bb、大盲 15bb，兩家已經加注怎麼打？',summary:'先看小盲全下後，為什麼大盲的 88 有五成權益仍然要棄。再換 CO 和 BTN 先加注，用 KQs 算小盲和大盲各能讓 BTN 多補多少。'},
  {key:'field-cold-even-queen',list:evenCold,
    name:'全桌 30bb，兩盲怎麼面對 CO 和 BTN 的加注？',summary:'AQo 比 KQs 少推，99 有時比 TT 常推。先算手上的牌擋掉幾組強牌，再比較非全下 4bet 和棄牌的 EV。'},
  {key:'field-cold-cover-four',list:coverCold,
    name:'小盲 36bb、大盲 34bb，還有誰能跟到最後？',summary:'CO 和 BTN 先加注，兩盲都能讓他們打光。用 A4s、88 和 99 比較非全下 4bet、直接推和棄牌，從剩 250 人看到剩 160 人。'},
  {key:'field-cold-ace-jack',list:middleCold,
    name:'大盲面對小盲再加注，誰開池有多重要？',summary:'全桌 30bb，先把開池位置從 UTG+1 換到 LJ。再用 TT 和 JJ 看小盲加到 7bb 時，大盲該推還是加到 14bb。'},
  {key:'field-cold-cover-king',list:riskCold,
    name:'大盲有 34bb，誰能讓你出局？',summary:'開池的位置變了，小盲用哪些牌再加注？先看大盲拿 KQs 為什麼敢對長碼推，再用 A3s 和 A5s 查阻擋效果能解釋多少。'},
  {key:'field-cold-nines',list:jamCold,
    name:'小盲先推，大盲要算幾個底池？',summary:'用 88 和 99 比較大盲與原開池者的跟注。再看哪些極少見的全下不能照搬，最後固定三家手牌，換河牌練分池。'},
];
