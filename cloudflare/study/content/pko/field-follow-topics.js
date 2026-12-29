import {shortActions} from './field-follow-short.js';
import {nearActions} from './field-follow-near.js';
import {buttonActions} from './field-follow-button.js';
import {firstActions} from './field-follow-opening.js';

export const fieldFollowTopics=[
  {key:'pko-field-ten-eight',list:firstActions,
    name:'泡沫期，誰能開得更寬？',summary:'從 45bb 和 22bb 的 UTG 開始。拿同一手牌，先看身後幾家能讓你出局，再分清哪些開池頻率差很多，棄掉卻沒有太大損失。'},
  {key:'pko-field-small-six',list:shortActions,
    name:'10bb 的小盲先推，15bb 的大盲怎麼辦？',summary:'同一桌輪流坐在小盲、大盲和開池者的位置。看 66 的推棄怎麼變，再用 55 試算兩個對手全下後的主池和邊池。'},
  {key:'pko-field-queen-five',list:nearActions,
    name:'小盲有 36bb，遇到 UTG 和 CO 該怎麼打？',summary:'對照小盲的平跟、加到 5bb 和被推後的跟注。最後看極少見的直接全下，練習分辨哪些頻率不適合照用。'},
  {key:'pko-field-big-button',list:buttonActions,
    name:'BTN 開到 2bb，兩盲有 36bb 和 34bb',summary:'同樣的三家碼量，先比較大盲會加到多少，再看 BTN 拿 KQs 和小盲拿 KQo 怎麼選。最後換成小盲直接推，分開計算兩家跟注的價格。'},
];
