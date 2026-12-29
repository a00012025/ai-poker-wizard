import {bountyCourse} from './bounty-course.js';
import {bountyBlindCall} from './bounty-blind-call.js';
import {bountyUnderGun} from './bounty-under-gun.js';
import {knockoutCourse} from './knockout-course.js';
import {equalReturns} from './knockout-equal-return.js';
import {equalKnockouts} from './knockout-equal.js';
import {knockoutPatterns} from './knockout-patterns.js';
import {payout} from './payout.js';
import {cutoffThree} from './cutoff-three.js';
import {returnBounty} from './return-bounty.js';
import {shortBountyLessons} from './short-bounty-lessons.js';
import {thirdPkoLessons} from './third-pko-lessons.js';
import {coldBountyLessons} from './cold-bounty-lessons.js';
import {coldBountyReplies} from './cold-bounty-replies.js';
import {cutoffLessons} from './cutoff-lessons.js';
import {compactFieldTopics} from './compact-field-topics.js';
import {bubbleHuntTopics} from './bubble-hunt-topics.js';
import {coveringBlind} from './covering-blind.js';
import {endgameTableTopics} from './endgame-table-topics.js';
import {earlyPrizeTopics} from './early-prize-topics.js';
import {latePrizeTopics} from './late-prize-topics.js';
import {coveredFinalTopics} from './covered-final-topics.js';
import {fieldFollowTopics} from './field-follow-topics.js';
import {prizeOpeningTopics} from './final-open-topics.js';
import {equalBlinds} from './equal-blinds.js';
import {bubbleComparisons} from './prize-comparisons-bubble.js';
import {neighborComparisons} from './prize-comparisons-neighbors.js';
import {shoveComparisons} from './prize-comparisons-jam.js';
import {repriceComparisons} from './prize-comparisons-reraise.js';
import {limpComparisons} from './prize-comparisons-limp.js';
import {blindComparisons} from './prize-comparisons-small.js';

export const route={key:'pko',label:'PKO',hint:'賞金與跟注全下門檻',art:'target',
  title:'多一份賞金，哪些牌能跟注全下？',intro:'先分清楚誰有機會拿到賞金。固定籌碼與座位，再比較一般賽和賞金賽。'};

export const formats=[
  {key:'pko-cover',list:payout,
    name:'獎金與賞金',summary:'同一手牌放到泡沫、決賽桌和 PKO，看看獎金與賞金如何改變選擇。'},
  {key:'bounty-lj-width',list:[...bountyCourse,...bountyBlindCall,...bountyUnderGun],
    name:'PKO 賞金賽',summary:'固定非對稱碼量與行動線。從開池到擠壓，找出加入賞金之後改變最大的手牌。'},
  {key:'ko-equal-start',list:[...equalKnockouts,...equalBlinds],
    name:'PKO 對稱碼量對抗',summary:'200 人賽，從開賽的 100bb 看到剩 33 人的 20bb 和 30bb。拿同一手牌，分別比較全下、跟注和小額加注的價值。'},
  {key:'ko-equal-return-kings',list:equalReturns,
    name:'20bb，BTN 遇到大盲加到 6bb',summary:'200 人賽剩 33 人，BTN 拿 KK，一般賽全推，PKO 每次平跟。先看 JJ 和 QQ 怎麼打，再追到 BTN 推回 20bb，大盲還肯拿哪些牌跟。'},
  ...compactFieldTopics,
  {key:'ko-button-coverage',list:[...knockoutPatterns,...knockoutCourse],
    name:'PKO 的泡沫與決賽桌',summary:'固定八家籌碼，從賽事前段看到決賽桌。把賞金賽和一般錦標賽的範圍放在一起看。'},
  {key:'ko-cutoff-pairs',list:cutoffLessons,
    name:'最後三桌，CO 和大盲的攻防',summary:'CO 有 40bb，大盲只有 15bb。從剩百人走到決賽桌，分開看開池、反推和跟注全下。'},
  ...fieldFollowTopics,
  ...bubbleHuntTopics,
  {key:'covering-blind-jacks',list:coveringBlind,
    name:'盲戰開到 5bb，從 10bb 再打到 34bb',summary:'小盲拿 QJo 可以反推，AA 卻每次平跟。換到大盲，拿 Q9o 和 ATs 算最後的 24bb 該不該跟。'},
  ...endgameTableTopics,
  ...earlyPrizeTopics,
  ...latePrizeTopics,
  ...coveredFinalTopics,
  ...prizeOpeningTopics,
  {key:'prize-comparisons-twos',list:[...bubbleComparisons,...neighborComparisons,...shoveComparisons],
    name:'從泡沫期到決賽桌，哪一方能拿賞金？',summary:'UTG+1 的 22 越開越多，15bb 大盲的 K8o 卻越來越常棄牌。換到大盲有 34bb 的一桌，96o 又能跟了。再看 A4s、KTs 和 55，進決賽桌要改推哪一手？'},
  {key:'prize-comparisons-fives',list:repriceComparisons,
    name:'26bb 開池，小盲加到 7bb',summary:'55 開得少卻反推得多。JTs 一樣每次開，現在卻連跟注都很勉強。從開池到再加注，分兩次看留下幾組。'},
  {key:'prize-comparisons-sevens',list:limpComparisons,
    name:'小盲補盲，34bb 的大盲拿口袋對',summary:'同樣能過牌、加到 3.5bb 或全下，最後三桌常推 55，最後兩桌卻換成 77。從小盲還剩幾組大對子開始算。'},
  {key:'prize-comparisons-queen-six',list:blindComparisons,
    name:'小盲的同花牌，該補還是推？',summary:'拿 19bb 的 Q6s 和 13bb 的 J6s 比一比。先算兩盲要打多少籌碼，再看進了決賽桌，哪一手全下代價最大。'},
];

export const multiway=[
  {key:'third-pko-jacks',list:thirdPkoLessons,
    name:'泡沫期的三家攻防，多一份賞金會改變什麼？',summary:'10bb 的小盲拿 JJ 都棄牌，20bb 的 BTN 卻能用 QJs 跟注全下。換到大盲還有 34bb 的那桌，看看加到 7bb 的範圍和後面的短碼，會怎麼影響 99 和 A5s 的選擇。'},
  {key:'pko-cold-jack',list:[...coldBountyLessons,...coldBountyReplies],
    name:'CO 開到 2bb，BTN 加到 4.5bb',summary:'從小盲的 QJs 和大盲的 A5s 看誰能淘汰誰。再坐回 BTN，拿 99 比較 CO、小盲和大盲推回來時，哪一次該跟到底。'},
];

export const responses=[
  {key:'return-bounty-live',list:returnBounty,
    name:'多了賞金，跟注全下的範圍怎麼變？',summary:'大盲拿 88 更常跟注全下，拿 AQo 卻更少跟注。再看 CO 拿不到賞金時，KQs 為什麼也換了打法。'},
  {key:'cutoff-three-identity',list:cutoffThree,
    name:'小盲推、大盲跟，CO 最後的 22bb',summary:'分開算三家能贏多少主池和邊池。一般賽拿 AKo 跟，PKO 改拿 JJ 跟，兩桌的跟注率卻幾乎相同。'},
];

export const shortStacks=[
  {key:'short-bounty-cover',list:shortBountyLessons,
    name:'短碼決賽桌的賞金',summary:'同一桌換成賞金賽，先看哪些人能淘汰對手，再從 Q3o、22 和 JTs 拆開看，哪些牌會換個尺寸，哪些才是真的多打了。'},
];
