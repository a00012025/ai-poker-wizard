import {eightSeven,offsuitNine} from './compact-field-opening.js';
import {sixNine,tensAce,limpFour,blindNines} from './compact-field-deep-blind.js';
import {twoEarly,threes} from './compact-field-near.js';
import {queens,bigAce} from './compact-field-middle.js';
import {jackCatch,jackBlind} from './compact-field-jacks.js';
import {thirds,tenNine,openPush} from './compact-field-short.js';
import {eightBlind,limpPair} from './compact-field-twenty-blind.js';

export const compactFieldTopics=[
  {key:eightSeven.id,list:[eightSeven,offsuitNine],
    name:'200 人賽初，100bb 從哪個位置開始開？',summary:'跟著 87s 從 UTG+1 換到 HJ，再用 A9o 和 Q9o 走到 CO。看看一般賽和 PKO 分別多開哪些牌，遇到大盲又會有什麼麻煩。'},
  {key:sixNine.id,list:[sixNine,tensAce],
    name:'100bb 的大盲怎麼選擇跟注和反擊？',summary:'先用 96o 驗算便宜的平跟，再看 TT 和兩種 AQ 面對 2.1bb 或 2.2bb，哪些再加注常用，哪些再加注確實比較賺。'},
  {key:limpFour.id,list:[limpFour,blindNines],
    name:'100bb 盲戰，小盲先補或先開',summary:'從小盲的 AA 分到哪些動作看起。再換成大盲拿 44 和 99，比較過牌、平跟和把底池做大的收益。'},
  {key:twoEarly.id,list:[twoEarly,threes],
    name:'剩 33 人，30bb 開池範圍換了哪些牌？',summary:'UTG 的 A9o 和 QJo 往相反方向變化，到了 CO 則是 33 和 Q9o 同時多開。算出各手增加的組數，再查棄牌少賺多少。'},
  {key:queens.id,list:[queens,bigAce],
    name:'30bb 面對 2bb，從 QQ 到 A4s 的不同反擊',summary:'把大盲的平跟、加到 7.5bb 和全下分開看。QQ 會在哪一桌保留平跟，AKo 和 A4s 少推後又各自轉到哪裡？'},
  {key:jackCatch.id,list:[jackCatch,jackBlind],
    name:'同樣拿 AJo，一次面對全下，一次自己決定推不推',summary:'先在 BTN 拿 AJo 扣掉大盲撞牌的組合，看看 30bb 該不該跟。再換到大盲，分清小盲開到 3bb 和 3.5bb 的兩種價格。'},
  {key:thirds.id,list:[thirds,tenNine,openPush],
    name:'大盲 20bb 面對開池或直接全下',summary:'從 33、66 和 99 的反例，分清遇到哪個位置更想推。再比較 CO 開 2bb 的兩種賽制，最後換成一般賽跟注不同座位的 20bb 全下。'},
  {key:eightBlind.id,list:[eightBlind,limpPair],
    name:'20bb 盲戰，先看小盲補了還是開了',summary:'用 88 對照兩種賽制的大盲全下範圍。再回到小盲先補的牌局，試算 77、88 和 99 選錯尺寸的損失。'},
];
