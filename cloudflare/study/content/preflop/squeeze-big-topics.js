import {aceJack,jackTen,tens} from './squeeze-big-early.js';
import {aceQueen,tenFive} from './squeeze-big-deep.js';
import {cutoffAce,cutoffKing,cutoffPair} from './squeeze-big-cutoff.js';
import {buttonJack,buttonQueen,buttonNines,buttonNine} from './squeeze-big-button.js';
import {smallSevens,smallKings,smallDeuce} from './squeeze-big-small.js';

export const squeezeBigTopics=[
  {key:aceJack.id,list:[aceJack,jackTen,tens],
    name:'大盲拿兩張高牌，跟進去還是擠壓？',
    summary:'開池和平跟都在前面，從 30bb 的 AJs、35bb 的 JTs 看到 40bb 的 TT。把能拿走的底池、跟注和兩種加注一起比。'},
  {key:aceQueen.id,list:[aceQueen,tenFive],
    name:'從 50bb 到 100bb，還是只差 1.3bb',
    summary:'AQs 少了直接推的機會，為什麼不退回跟注？換成 T5s，帶著頂對和同花聽牌走進三人底池，又會遇到哪些牌？'},
  {key:cutoffAce.id,list:[cutoffAce,cutoffKing,cutoffPair],
    name:'CO 已經跟了，手裡還有多少大牌？',
    summary:'算一算 CO 有幾組 AKo 平跟，再拿 KTs 比較 40bb 和 50bb 兩桌同樣的加注。最後拿 TT 檢查一張九高翻牌上，超對和暗三條哪個更常見。'},
  {key:buttonJack.id,list:[buttonJack,buttonQueen,buttonNines,buttonNine],
    name:'BTN 平跟，讓開池者換座位',
    summary:'BTN 拿 AA 也可能只跟。大盲的 AJo、AQs、99 和 T9s 會怎麼打？固定開池金額，分別比較加注與直接全下的價值。'},
  {key:smallSevens.id,list:[smallSevens,smallKings,smallDeuce],
    name:'小盲先跟，大盲能從哪裡拿價值？',
    summary:'先查小盲能用哪些大對子和同花 K 平跟，最後拿 A2o 走到河牌，看懂手上的小兩對為什麼會被反超。'},
];
