import {bountyCourse} from './bounty-course.js';
import {knockoutCourse} from './knockout-course.js';
import {equalKnockouts} from './knockout-equal.js';
import {knockoutPatterns} from './knockout-patterns.js';
import {payout} from './payout.js';
import {returnBounty} from './return-bounty.js';
import {shortBountyLessons} from './short-bounty-lessons.js';
import {thirdPkoLessons} from './third-pko-lessons.js';
import {cutoffLessons} from './cutoff-lessons.js';
import {equalBlinds} from './equal-blinds.js';

export const route={key:'pko',label:'PKO',hint:'賞金與跟注全下門檻',art:'target',
  title:'多一份賞金，哪些牌能跟注全下？',intro:'先分清楚誰有機會拿到賞金。固定籌碼與座位，再比較一般賽和賞金賽。'};

export const formats=[
  {key:'pko-cover',list:payout,
    name:'獎金與賞金',summary:'同一手牌放到泡沫、決賽桌和 PKO，看看獎金與賞金如何改變選擇。'},
  {key:'bounty-lj-width',list:bountyCourse,
    name:'PKO 賞金賽',summary:'固定非對稱碼量與行動線。從開池到擠壓，找出加入賞金之後改變最大的手牌。'},
  {key:'ko-equal-start',list:[...equalKnockouts,...equalBlinds],
    name:'PKO 對稱碼量對抗',summary:'200 人賽，從開賽的 100bb 看到剩 33 人的 20bb 和 30bb。拿同一手牌，分別比較全下、跟注和小額加注的價值。'},
  {key:'ko-button-coverage',list:[...knockoutPatterns,...knockoutCourse],
    name:'PKO 的泡沫與決賽桌',summary:'固定八家籌碼，從賽事前段看到決賽桌。把賞金賽和一般錦標賽的範圍放在一起看。'},
  {key:'ko-cutoff-pairs',list:cutoffLessons,
    name:'最後三桌，CO 和大盲的攻防',summary:'CO 有 40bb，大盲只有 15bb。從剩百人走到決賽桌，分開看開池、反推和跟注全下。'},
];

export const multiway=[
  {key:'third-pko-jacks',list:thirdPkoLessons,
    name:'泡沫期的三家攻防，多一份賞金會改變什麼？',summary:'10bb 的小盲拿 JJ 都棄牌，20bb 的 BTN 卻能用 QJs 跟注全下。換到大盲還有 34bb 的那桌，看看加到 7bb 的範圍和後面的短碼，會怎麼影響 99 和 A5s 的選擇。'},
];

export const responses=[
  {key:'return-bounty-live',list:returnBounty,
    name:'多了賞金，跟注全下的範圍怎麼變？',summary:'大盲拿 88 更常跟注全下，拿 AQo 卻更少跟注。再看 CO 拿不到賞金時，KQs 為什麼也換了打法。'},
];

export const shortStacks=[
  {key:'short-bounty-cover',list:shortBountyLessons,
    name:'短碼決賽桌的賞金',summary:'同一桌換成賞金賽，先看哪些人能淘汰對手，再從 Q3o、22 和 JTs 拆開看，哪些牌會換個尺寸，哪些才是真的多打了。'},
];
