import {shortDefences} from './field-defence-short.js';
import {shortShoves} from './field-defence-shoves.js';
import {equalDefences} from './field-defence-equal.js';
import {coverDefences} from './field-defence-cover.js';
import {earlyDefences} from './field-defence-early.js';
import {lateDefences} from './field-defence-late.js';

export const fieldDefenceTopics=[
  {key:shortDefences[0].id,list:shortDefences,
    name:'只補 1bb，怎麼反而棄給 BTN？',summary:'你在大盲有 15bb。先拿 64o 分清楚什麼牌會開到 2bb、什麼牌直接推，再拿 44 比較推回去和只跟注的代價。'},
  {key:shortShoves[0].id,list:shortShoves,
    name:'大盲剩 15bb，哪手能跟全下，哪手適合自己推？',summary:'先讓 CO 推，看看 A4s 和 A8o 為什麼在最後三桌對調。換成 HJ 或 CO 開到 2bb，再看 ATs 與 A9s。最後讓 UTG 開，試試 A5s。'},
  {key:equalDefences[0].id,list:equalDefences,
    name:'八家各 30bb，從哪一家開始反擊？',summary:'先拿 88 看賽事前半段。進錢圈後檢查 A2o 的跟、加或推，再到最後三桌比較 AQo 與 AQs，加到 7bb 和 8bb 的代價差多少？'},
  {key:coverDefences[0].id,list:coverDefences,
    name:'自己有 34bb，該對 22、24 還是 28bb 的對手推？',summary:'比較 AJo 和 AJs 對 HJ、CO 的選擇。換成 A4s，看看加到 7.5bb 的代價。最後兩桌拿 TT，檢查對誰能推滿。'},
  {key:earlyDefences[0].id,list:earlyDefences,
    name:'開池人只有一位，誰能在他後面跟注？',summary:'比較 LJ 和大盲拿 AKo 的兩種價格。再拿 A5s 從 LJ 換到 HJ，身後少一家、加注也更便宜，為什麼反而更常棄牌？'},
  {key:lateDefences[0].id,list:lateDefences,
    name:'你在 CO、BTN，還是小盲？',summary:'先拿 AJo、A8s 和 AQo 追蹤跟注價格與身後的對手。改讓 HJ 開池，再看 KQo 換成同花怎麼打，小盲 A9o 何時能跟。'},
];
