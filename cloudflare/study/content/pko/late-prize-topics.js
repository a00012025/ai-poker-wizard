import {shortLessons} from './late-prize-short.js';
import {deepLessons} from './late-prize-deep.js';
import {buttonTwentyLessons,buttonCoveredLessons} from './late-prize-button.js';
import {blindLessons} from './late-prize-blind.js';
import {coveredLessons} from './late-prize-blind-deep.js';
import {blindJamLessons} from './late-prize-blind-jam.js';

export const latePrizeTopics=[
  {key:shortLessons[0].id,list:shortLessons,name:'剩百人到五十人，大盲只有 15bb',
    summary:'拿 44 從 UTG 走到 UTG+1，再換到大盲。比較同樣的開池價格下，哪些牌值得改成直接推。'},
  {key:deepLessons[0].id,list:deepLessons,name:'34bb 的大盲能淘汰哪些開池者？',
    summary:'從 UTG 的 QJo 和 HJ 的 33 追到大盲。拿 99、77 與 88，看有效籌碼、賞金和另一個 3bet 尺寸如何影響決定。'},
  {key:buttonTwentyLessons[0].id,list:buttonTwentyLessons,name:'20bb 的 BTN，兩盲都比你短',
    summary:'先從四組 A9s 算起，分清第一次推和被加注才推。換到大盲查 22 能不能跟注全下，再回到 BTN 選擇哪些牌願意補 3bb。'},
  {key:buttonCoveredLessons[0].id,list:buttonCoveredLessons,name:'32bb 的 BTN，兩盲都能淘汰你',
    summary:'大盲加到 8bb 和直接推，分別會遇到哪些牌？先拿 33 和 55 算價格，再看 KTs 與 QJs 哪一手更怕遇到 AJo。'},
  {key:blindLessons[0].id,list:blindLessons,name:'小盲 10bb，大盲 15bb，誰能拿賞金？',
    summary:'從 87s 主動推和跟注全下的差別，走到大盲拿 44 能免費看翻牌的情境。最後留下 0.1bb，比較 9.9bb 和 10bb。'},
  {key:coveredLessons[0].id,list:coveredLessons,name:'小盲 36bb，大盲 34bb，先看小盲怎麼入池',
    summary:'AJs 和 AJo 各從小盲打到大盲。再換成 55，比較小盲補盲後加到 3.25bb 和面對 3bb 再加到 7.5bb。'},
  {key:blindJamLessons[0].id,list:blindJamLessons,name:'小盲直接推 34bb，這麼少見的牌局怎麼算？',
    summary:'從 0.0834 組算起，先換 55 和 66 看阻擋效應。再試算 JTs、A9s，找出只靠攤牌權益會做錯的跟注決定。'}
];
