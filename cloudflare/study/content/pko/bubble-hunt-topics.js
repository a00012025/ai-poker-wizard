import {buttonHunt} from './bubble-hunt-button.js';
import {smallHunt} from './bubble-hunt-small.js';
import {deepHunt} from './bubble-hunt-deep.js';
import {blindHunt} from './bubble-hunt-blinds.js';
import {fivesOut} from './bubble-hunt-fives.js';
import {openHunt} from './bubble-hunt-open.js';

export const bubbleHuntTopics=[
  {key:'bubble-hunt-fours',list:[...openHunt,fivesOut],
    name:'剩 15bb，面對中後位開池',summary:'LJ 和 HJ 都能淘汰你，44 和 55 卻要分開看。再換 CO 推到 20bb，練習辨認大盲實際要跟多少。'},
  {key:'bubble-hunt-jacks',list:buttonHunt,
    name:'BTN 開到 2bb，誰想打光？',summary:'先看大盲拿 JTs 和 A9s 會不會反推，再看 BTN 怎麼回應 4.5bb 和 5bb 的 3bet，找出哪些牌願意跟注全下。'},
  {key:'bubble-hunt-ten-nine',list:smallHunt,
    name:'能淘汰小盲，哪些牌該把他留下來？',summary:'10bb 的小盲開到 2bb 或 2.25bb、直接推或只補盲，逐一比較大盲的 T9s、55、88。'},
  {key:'bubble-hunt-king-six',list:deepHunt,
    name:'34bb 的大盲打光，還能剩幾個盲？',summary:'對 CO 輸了還有 10bb，對 BTN 輸了只剩 2bb。從 K6s 的平跟，到 BTN 拿 KJs 和 99 怎麼回應。'},
  {key:'bubble-hunt-ace-jack',list:blindHunt,
    name:'小盲 36bb，先補盲還是開到 5bb？',summary:'千人賽剩 180 人，對上 5bb 開池，一般賽和 PKO 的大盲都棄六成。追蹤 AJo、Q9o 和 K5o，再換小盲補盲，重算 A9o 反推的代價。'},
];
