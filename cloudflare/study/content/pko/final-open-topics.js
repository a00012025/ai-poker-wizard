import {shortOpeners} from './final-open-short.js';
import {middleOpeners} from './final-open-middle.js';
import {thirtyOpeners} from './final-open-thirty.js';
import {deepOpeners} from './final-open-deep.js';
import {largestOpeners} from './final-open-large.js';
import {finalResponses} from './final-open-replies.js';

export const prizeOpeningTopics=[
  {key:shortOpeners[0].id,list:shortOpeners,
    name:'4bb 到 14bb，先找出消失的全下',summary:'BTN 的 K8o 多推，T9o 幾乎全棄。換到 HJ 和小盲，有時少推的牌都還在場內，有時連補半個大盲都嫌貴。'},
  {key:middleOpeners[0].id,list:middleOpeners,
    name:'短碼搬到大盲，哪些牌換了開法？',summary:'從 77、QTs 和 A4s 看位置與價格。把 4bb 從 CO 換到大盲，UTG+1 的 66 幾乎從不開變成每次開，但兩次和棄牌都只差不到 0.001。'},
  {key:thirtyOpeners[0].id,list:thirtyOpeners,
    name:'同一批籌碼換座，再看身後還有誰',summary:'平均 30bb 的決賽桌，從 A4o 和 T9s 進出多少組算起。讓 53bb 的最大碼從 HJ 移到大盲，再看 75bb 先棄時，自己手上的 A5o 還能開幾組。'},
  {key:deepOpeners[0].id,list:deepOpeners,
    name:'從最短的 15bb 到最大碼 100bb',summary:'42s 只補盲還是加注，Q7s 往後一席會不會更常打？比較同一批籌碼換座之後，哪些同花牌變得值得繼續，哪些價位仍然太貴。'},
  {key:largestOpeners[0].id,list:largestOpeners,
    name:'大碼集中在 64bb 到 125bb，誰能先開池？',summary:'兩盲都很深，或自己拿了最多籌碼，分別能多打到哪一手？從 16bb 的 A7s 到 125bb 的 85o，把開池頻率和選錯行動的代價分開看。'},
  {key:finalResponses[0].id,list:finalResponses,
    name:'先開到 2bb，兩盲怎麼回應？',summary:'大盲的 QJs、55 和小盲的 10bb 反推，接著看 34bb 那一桌。前面多一家能跟，99 的決定和真正要付的價格都不同。'},
];
