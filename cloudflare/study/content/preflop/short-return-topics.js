import {shortPairs} from './short-return-pairs.js';
import {shortTwelve} from './short-return-twelve.js';
import {shortFourteen} from './short-return-fourteen.js';
import {shortSevens} from './short-return-sevens.js';
import {shortFolds} from './short-return-folds.js';
import {shortTwenty} from './short-return-twenty.js';
import {shortFive} from './short-return-five.js';
import {shortQuarter} from './short-return-quarter.js';
import {shortTen} from './short-return-ten.js';

export const shortReturnTopics=[
  {key:'short-return-deuces',list:[...shortPairs,...shortTwelve],
    name:'開到 2bb 再遇到全下，短碼怎麼跟？',
    summary:'先算 10bb 的小對子有幾組能走到第二次決定。換成 12bb 的 ATs 和 AJs，分開看跟注的價格和跟到底能贏多少。'},
  {key:'short-return-fourteen-ten',list:shortFourteen,
    name:'14bb 的 ATs，哪一次跟注接近打平？',
    summary:'從 UTG 只差 0.002bb 的跟注開始，沿著牌桌換位置，數一數對手有幾組較小的踢腳會推。'},
  {key:'short-return-sevens-front',list:shortSevens,
    name:'17bb 拿 77，怎麼判斷對手全下的強弱？',
    summary:'比較前位的跟注邊界，再從 CO 和大盲幾乎相同的全下率裡，找出比你小的對子差了多少組。'},
  {key:'short-return-seven-folds',list:shortFolds,
    name:'17bb，六家棄牌讓 77 和 ATs 都回到打平附近',
    summary:'固定大盲全下，從 UTG 移到 HJ。先改算大盲的底牌，再重播五張公共牌，找出哪一步讓兩手牌往相反方向走。'},
  {key:'short-return-twenty',list:shortTwenty,
    name:'20bb 到 25bb，ATs 還能跟哪一桌全下？',
    summary:'拆開 25bb 時 UTG+1 用來推的六手牌，再比較 BTN 和大盲幾乎同樣多的全下組合。'},
  {key:'short-return-five-queen',list:shortFive,
    name:'對手只加到 5bb，能拿 KQs 推回去嗎？',
    summary:'先跟 UTG 一起決定，再換 AJo 面對全下。最後看 BTN 只剩幾百分之一組 KK 時，哪些算法開始失準。'},
  {key:'short-return-queen-hijack',list:shortQuarter,
    name:'25bb 的 KQs 和 HJ 要打到全下嗎？',
    summary:'同樣看到 6.1bb，換個開池位置就從全跟變全推。用 HJ 跟棄的實際組數檢驗，哪一步開始不能只靠心算。'},
  {key:'short-return-ten-early',list:shortTen,
    name:'25bb 的 ATs，對方加到 5.6bb、6.1bb 或 6.3bb',
    summary:'從 UTG 對左手邊的全下反擊開始。再看後位少見的再加注裡，怎麼會有一成是 A9o。'}
];
