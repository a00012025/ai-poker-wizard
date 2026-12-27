import {dry,king,sixes} from './ring-four-early.js';
import {queens,broadway,wheel} from './ring-four-second.js';

import {bottom,double,boats} from './ring-four-lojack.js';
import {calls,nines} from './ring-four-hijack.js';

import {hearts,eights,combo} from './ring-four-deep.js';
import {straightPot,aces,kicker} from './ring-four-order.js';

import {fivesFull,lowTwo,royal} from './ring-four-small-blind.js';
import {lead,full,freeroll,topPair} from './ring-four-big-blind.js';
import {lastJack,lower} from './ring-four-button.js';

import {five,lowerPair} from './ring-four-blind.js';
import {ringFourLow} from './ring-four-low.js';
import {ringFourHigh} from './ring-four-high.js';
import {missedQueen} from './ring-four-connected-blinds.js';
import {twoMissing} from './ring-four-missing.js';
import {oneGap} from './ring-four-one-gap.js';
import {gapReplies} from './ring-four-gap-price.js';
import {threeHearts} from './ring-four-three-hearts.js';
import {littleBoat,aceBlocks} from './ring-four-paired-blinds.js';
import {dryNine,wetTwo} from './ring-four-aces-short.js';
import {rareKings,bothCheck} from './ring-four-shallow.js';
import {twoSizes} from './ring-four-two-sizes.js';
import {sizeCosts} from './ring-four-sizing-cost.js';
import {shoveCallers} from './ring-four-shove-call.js';
import {quarterDefence} from './ring-four-quarter-price.js';
import {lastPrices} from './ring-four-last-price.js';
import {bottomOrDraw,highStraight} from './ring-four-small-connected.js';
import {hiddenSet,sevenRivers} from './ring-four-big-connected.js';
import {pairedDenominator,rareCheck} from './ring-four-big-broadway.js';
import {unblockEights,heartFive} from './ring-four-big-hearts.js';
import {thirdKicker,clubEight} from './ring-four-small-broadway.js';
import {backdoorKing,similarEquity} from './ring-four-small-hearts.js';
import {twoFlushes,lastKing} from './ring-four-sixty-late.js';
import {trappedTen} from './ring-four-hijack-forty.js';
import {missingHijack} from './ring-four-missing-hijack.js';
import {sharedFlush,weakerKing,sevenKicker} from './ring-four-sixty-blind.js';
import {secondHeart,aceFills,lastSix,queenRiver,secondBoat} from './ring-four-hundred-big-blind.js';
import {hundred} from './ring-four-hundred.js';

export const ringFourGroups=[
  {key:'ring-four-dry',heading:'4bet 池，哪些組合能跟？',list:[dry,king,sixes,queens,broadway,wheel],
    name:'50bb，前位 4bet 之後',summary:'從 A92 上的 AQ 開始，換一位對手，看誰能帶更多 AK 到翻牌。再追到兩種最大順和兩手葫蘆，看看對手翻開底牌後，你還希望發出哪一張。'},
  {key:'ring-four-bottom',list:[bottom,double,boats,calls,nines],
    name:'50bb，中位 4bet 剩一個底池',summary:'拿底對和雙頭順試著換一張牌，再看 AQQ 的葫蘆和 Q64 的頂對。最後把對手願意跟注的牌列出來，算一次全下的 EV。'},
  {key:'ring-four-hearts',list:[hearts,eights,combo],
    name:'80bb，UTG 先打，對方有幾張紅心？',summary:'從 K76 找不到較小的同花開始，試著擊敗 998 的四條，再拿 964 的花順雙抽比較 AA 和 TT。'},
  {key:'ring-four-order',list:[straightPot,aces,kicker],
    name:'80bb，前位 4bet，誰先下注？',summary:'沿著 543、A85 和 JT7，分清楚誰有順子、誰怕公共牌再發一對，再算一次過牌之後才輪到的下注。'},
  {key:'ring-four-fives',list:[fivesFull,lowTwo,royal],
    name:'80bb，小盲跟注 4bet 後，哪些牌想等對方先打？',summary:'拿四條想留下 AA，拿底兩對要怕轉牌疊 J。最後翻到最大順，對手做成葫蘆的那張 J 卻可能讓你更開心。'},
  {key:'ring-four-lead',list:[lead,full,freeroll,topPair],
    name:'80bb，大盲想領打的牌',summary:'從 765 兩家的第一注開始，再拿 887 上的三條和葫蘆檢查超對有幾張能贏，最後比較相同順子和相同踢腳的差別。'},
  {key:'ring-four-last-jack',list:[lastJack,lower],
    name:'80bb，BTN 和兩個盲位，誰還有一張 J？',summary:'小盲跟注，公共牌用了三張 J，試著用黑桃 A 或 Q 擋掉對方的四條。大盲跟注，再看看 T98 上誰能靠一張 J 贏過小順子。'},
  {key:'ring-four-trapped-ten',list:[trappedTen],
    name:'40bb，HJ 加到 17bb，大盲跟注',summary:'先看 HJ 用哪些牌加到 17bb，再拿 KT 對 KK，試發 QTT、KTT 和 KKT。K❤️T❤️T🔷 有雙方的翻牌解。這一課先讓兩家都看完轉河，找出哪一局三條比葫蘆好，哪一局連兩家底牌都湊不齊。'},
  {key:'ring-four-shared-flush',heading:'4bet 池，兩盲對抗',list:[sharedFlush,weakerKing,sevenKicker,missingHijack,twoFlushes,lastKing],
    name:'60bb，大盲跟注 4bet 以後',summary:'拿 K 高同花碰到 A 高同花，試著用公共牌平分。在 K94 拿 KT 找願意跟注的口袋對。再拿 A7 看轉牌疊 9，為什麼碰到 77 的葫蘆比碰到 AK 更好。接著找找 HJ 少了哪一種 4bet，再到 CO 看 97 的同花順輸給誰。最後對上 BTN，只換一張 K 就能鎖定對方的 QQ。'},
  {key:'ring-four-second-heart',list:[secondHeart,aceFills,lastSix,queenRiver,secondBoat],
    name:'100bb，從 UTG 到 CO，誰讓大盲想先打？',summary:'大盲拿紅心 87 跟到 24bb。看 KT9 和 T96 有哪些順子，再發一張紅心，試著打敗 UTG 的 A 高同花。再拿 QQ 面對 UTG+1 的 AA，看看哪一張紅心會讓你成花卻輸給葫蘆。接著拿 65 比較兩張都有一對 6 的翻牌。對上 HJ，翻牌同樣中頂對，試試河牌 Q 讓誰反超。對上 CO，底兩對補成葫蘆還不一定能贏。'},
  {key:'ring-four-rare-kings',list:[rareKings,bothCheck,dryNine,wetTwo],
    name:'盲戰 35bb 和 40bb，兩家怎麼走到轉牌？',summary:'先拿黑桃 AK 追到大盲的 AA，再坐到大盲拿 TT，分開算你遇到過牌的機會和兩家都過牌的次數。最後檢查單 A 翻牌上的後門順和同花聽牌。'},
  {key:'ring-four-high-king',list:ringFourHigh,
    name:'盲戰 35bb 和 40bb，A 高翻牌擋了誰？',summary:'AK8 三張紅心，大盲一手同花都沒有，小盲的暗三條卻比頂兩對少分。換到 AA8，為什麼小葫蘆的權益比三條低？再回到 AK8 坐大盲，比較黑桃 AJ 和 AQ。'},
  {key:'ring-four-low-flush',list:ringFourLow,
    name:'875 和 765，多一張紅心，誰想打光？',summary:'先從小盲的紅心 AK 比較兩種深度。換到大盲拿 AQ，看看兩手權益差了近七十個百分點的牌為什麼都常過牌。再用一對 9 找出該先拿下底池的時候。'},
  {key:'ring-four-two-sizes',list:[...twoSizes,...sizeCosts,...shoveCallers,...quarterDefence,...lastPrices],
    name:'盲戰 40bb，兩張翻牌都要下注，打多大？',summary:'小盲加到 17bb，大盲跟注。拿 QQ 試打 555 和 QJ2，再看每張翻牌只練一個尺寸，哪幾手牌會少賺。換到大盲，試試 A9 能不能跟全下、為什麼 66 比 99 常推。最後拿 KQ 和 A9 回到小盲，大盲推回來，哪個尺寸讓你更願意跟？'},
  {key:'ring-four-little-boat',list:[littleBoat,aceBlocks,threeHearts,missedQueen,twoMissing,...oneGap,...gapReplies],
    name:'盲戰 4bet，從疊牌面到雙缺口和單缺口',summary:'在 K55 找出能打敗你葫蘆的牌。到了 KKQ，換你拿 AA，試試多一張紅心 A 能多幾種辦法反超四條。再到 T96 同花面，看順子有沒有辦法勝過 A 高同花。在 JT9 拿 KK 和兩種順子比一次。拿黑桃 AQ 比過 AQT 和 AKT，再追到 AKJ 上的小盲到底拿什麼牌過牌。換成 JT8，比過 QQ 和 KK 的全下，再坐到大盲，試試 T8、A6、66 和 AQ 各需要哪張紅心才能繼續打。'},
  {key:'ring-four-backdoor-king',list:[backdoorKing,similarEquity,thirdKicker,clubEight,bottomOrDraw,highStraight],
    name:'盲戰 4bet，從小盲的底牌看翻牌決定',summary:'從 AT5 的紅心 K，到 AKT 的小踢腳，試著只換一張底牌就改變小注的頻率。翻到 JT9，再看為什麼雙頭順比底對常推，最大順比超對常過牌。'},
  {key:'ring-four-unblock-eights',list:[unblockEights,heartFive,pairedDenominator,rareCheck,hiddenSet,sevenRivers],
    name:'盲戰 4bet，小盲過牌後輪到大盲',summary:'拿 J7 和 K5 在 AT5 比較小注和過牌。再到 AKT，看看小盲過牌的機會如何跟著你手上的牌變動。最後回到 JT9，比一對 T 和一對 J，再把兩種順子各發一次河牌。'},
  {key:'ring-four-five',list:[five,lowerPair,hundred],
    name:'盲戰 4bet，從 50bb 到 100bb',summary:'從 J74 的小踢腳、A88 的大葫蘆，到 100bb 開到 4bb 又加到 27bb，分清楚哪些三連會讓大盲先打。'},
];
