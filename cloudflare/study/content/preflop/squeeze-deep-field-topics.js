import {kingTen,lowAce} from './squeeze-deep-field-early.js';
import {jackTen,bottomSet} from './squeeze-deep-field-overcall.js';
import {twoNines,twoPairs} from './squeeze-deep-field-hijack.js';
import {lastCall,lowPairs} from './squeeze-deep-field-after-jam.js';
import {aceOff,kingQueen} from './squeeze-deep-field-cutoff.js';
import {bigAce,sharedStraight,eightGap} from './squeeze-deep-field-button.js';

export const deepFieldTopics=[
  {key:kingTen.id,list:[kingTen,lowAce],
    name:'前面兩家都在早位，該拿哪一張高牌擠壓？',summary:'固定 UTG 開到 2.3bb。看先跟注的人怎麼打 AA 和 KK，再算你拿 KTs 和 ATs 各能擋住哪些組合。換到 80bb，再比 A5s、ATs 和 A4s。'},
  {key:jackTen.id,list:[jackTen,bottomSet],
    name:'能平跟 2.3bb，還會不會擠壓？',summary:'把 JTs 和 66 放回一開一跟的牌局。先查哪些座位有平跟的選項，再看你中順子或暗三條，前兩家手上還有哪些牌。'},
  {key:twoNines.id,list:[twoNines,twoPairs],
    name:'HJ 跟，輪到 CO 和 BTN 要怎麼加？',summary:'固定先跟注的位置，先比三種深度的 Q9s 與 J9s，換成 60bb 的 QQ 和 JJ 又要看後面誰可能拿了同樣的對子。'},
  {key:lastCall.id,list:[lastCall,lowPairs],
    name:'BTN 推到 60bb，誰有辦法跟？',summary:'UTG+1 開池、HJ 平跟。跟著 AKo 和 TT 看四家如何依序決定，換到最後一位試著替 66 和 99 改變對手用哪些牌推。'},
  {key:aceOff.id,list:[aceOff,kingQueen],
    name:'HJ 平跟，CO 和 BTN 的高牌怎麼分工？',summary:'CO 拿 AJo 有時可以加卻不肯跟。交換位置和深度，再看 BTN 的 KQs、JJ、ATs，找出最需要避免的全下。'},
  {key:bigAce.id,list:[bigAce,sharedStraight,eightGap],
    name:'CO 先跟，BTN 該怎麼看開池的位置？',summary:'從 60bb 的 AKo 比較擠壓大小，80bb 追蹤誰也能拿到和你一樣的順子，100bb 再看 AJo 平跟的收益何時超過 T8s。'},
];
