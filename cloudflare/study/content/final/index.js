import {finalDefenceTopics} from './defence-field-topics.js';
import {fieldOpeningTopics} from './opening-field-topics.js';
import {prizeOpenings} from './prize-openings.js';
import {prizeLimp} from './prize-limp.js';
import {movedBlinds} from './moved-blinds.js';
import {lastChip} from './last-chip.js';
import {prizeDuels} from './prize-duels.js';
import {fieldLessons} from './field-lessons.js';
import {earlyFields} from './field-early.js';
import {lateFields} from './field-late.js';
import {buttonFields} from './field-button.js';
import {smallBlindFields} from './field-small-blind.js';
import {deepFields} from './field-deep.js';
import {blindDepth} from './field-blind-depth.js';
import {equalSeats} from './seat-equal.js';
import {shortSeats} from './seat-short.js';
import {middleSeats} from './seat-middle.js';
import {cutoffSeats} from './seat-cutoff.js';
import {blindSeats} from './seat-blinds.js';
import {finalDuelLessons} from './final-duel-lessons.js';
import {twoLeft} from './two-left.js';
import {coverageLessons} from './coverage-lessons.js';
import {finalLessons} from './final-lessons.js';
import {returnFinal} from './return-final.js';
import {rotationLessons} from './rotation-lessons.js';
import {cutoffForty} from './cutoff-forty.js';
import {cutoffFortyReplies} from './cutoff-forty-replies.js';
import {cutoffFortyICM} from './cutoff-forty-icm.js';
import {shortFinal} from './short-final.js';
import {thirdFinalEven} from './third-final-even.js';
import {thirdFinalLessons} from './third-final-lessons.js';
import {thirdFinalShort} from './third-final-short.js';

export const route={key:'final',start:'決賽桌的風險',label:'決賽桌',hint:'座位與淘汰風險',art:'chips',
  title:'誰能讓誰冒出局風險？',intro:'從全桌對稱碼量開始，再移動大碼與短碼，找出哪些加注能讓對手放棄原本會跟的牌。'};

export const firstTable=[
  {key:'ft-cover',list:finalLessons,
    name:'決賽桌的對抗',summary:'把八家的籌碼固定，再比較同一手牌在 Chip EV 和決賽桌的打法。'},
];

export const seats=[
  {key:'ft-cross-queen',list:fieldLessons,
    name:'200 人賽和千人賽的決賽桌',summary:'同樣八家對稱碼量，追蹤 15bb BTN 的 Q5s、HJ 留下的 5bb，以及小盲從 15bb 到 30bb 的兩條分界。'},
  {key:'ft-depth-wheel',list:[...earlyFields,...lateFields,...buttonFields,...deepFields,...smallBlindFields,...blindDepth],
    name:'對稱碼量決賽桌，從前位一路看到大盲',summary:'從 UTG+1 的 A5s 出發，走過 LJ 和 CO 變深後重新選牌的過程。再看 BTN 的 4bet、53s 多出來的聽順機會、小盲的 22、兩盲的平手率，以及一段只在 40bb 出現的全下範圍。'},
  ...fieldOpeningTopics,
  ...finalDefenceTopics,
  {key:'third-final-even-king',list:thirdFinalEven,
    name:'決賽桌八人都拿 30bb，誰先承擔淘汰風險？',summary:'從 UTG 開到 2bb，看小盲為什麼把全下集中在 AK。接著換 CO 開池，先看大盲拿 AQo 的冷 4b，再找出小盲加到 6bb 時，CO 為什麼推 TT 和 QQ，卻留下 JJ。'},
  {key:'third-final-near-nine',list:thirdFinalLessons,
    name:'決賽桌上，誰會回擊小盲？',summary:'小盲拿 K9s 加注，能擋掉大盲和開池方的哪些牌？坐到 BTN 看 AJo 和 A3s 怎麼回應。最後加上賞金，看能淘汰兩家時 A4s 怎麼打。'},
  {key:'return-final-two-calls',list:returnFinal,
    name:'決賽桌的跟注全下順序',summary:'同一手 AQs，為什麼輪到 BB 全部棄牌、輪到 CO 卻全部跟注？再把短碼、4bet 和賞金放回來。'},
  {key:'third-final-short-button',list:thirdFinalShort,
    name:'決賽桌上，小盲剩 10bb',summary:'BTN 開池時，小盲拿 KTo 對開池範圍還有一半勝率，為何寧可推 22？再往後看大盲爭的是哪一池，最後換到賞金賽，看 UTG 拿 A5s 怎麼跟注全下。'},
  {key:'coverage-seats',heading:'換座位與碼量',list:coverageLessons,
    name:'誰的籌碼能淘汰誰',summary:'讓 40 組決賽桌各打三次。同樣的位置和籌碼，從 Chip EV 換成一般賽、再加上賞金，哪些手牌值得改打？'},
  {key:'final-duel-last-blind',list:finalDuelLessons,
    name:'決賽桌，換回 Chip EV 會怎麼打？',summary:'跟著 BTN 手上的 22 看留下最後 1bb 有什麼用。再換到兩個大碼、能 cover 全桌的 BB 和對稱碼量盲位，固定桌上碼量和加注尺寸，比較兩種解怎麼選。'},
  {key:'ft-two-left',list:twoLeft,
    name:'大盲只比最短碼多 2bb',summary:'15bb 開池對上 17bb 大盲。從 QJs、A9s 和 AQs 的反轉，找出哪些牌適合打光，哪些想先加到 5bb。'},
  {key:'seat-wheel',list:[...equalSeats,...shortSeats,...middleSeats,...cutoffSeats,...blindSeats],
    name:'換了座位，原本會推的牌去哪了？',summary:'從對稱碼量的 A2s 和 A9s 出發，追蹤最大碼與短碼換座後，哪些牌改開池、哪些直接棄牌。最後固定小盲 10bb，換兩個大盲，拆開看 87o、AQs 和 88。'},
  ...movedBlinds,
  {key:'rotation-lojack',list:[...rotationLessons,...cutoffForty,...cutoffFortyReplies,...cutoffFortyICM],
    name:'決賽桌換座位',summary:'讓同一批籌碼換個位子。先算兩家打光的代價，再回頭看自己怎麼開池，碰到全下時哪些牌還能跟。'},
  {key:'ft-prize-ten',list:prizeDuels,
    name:'有賞金的決賽桌，誰想打光？',summary:'小盲推 10bb，大盲拿 T9s 為什麼願意跟注全下？換小盲有 36bb，看兩種 3bet 分別找誰。再回到 BTN，把第一次推和被加注以後才推的範圍拆開來看。'},
  {key:'ft-prize-queen-two',list:prizeLimp,
    name:'PKO 盲戰，補盲後怎麼打？',summary:'小盲 10bb 對大盲 45bb，再換成小盲 26bb 對大盲 17bb。固定每桌的八個座位，看看普通賽換成 PKO 之後，哪些牌願意補盲。'},
  {key:'ft-last-chip',list:lastChip,
    name:'PKO，32bb 對 34bb',summary:'BTN 放了一半籌碼還能棄掉 ATo 嗎？再坐到大盲，拿 54s、K5o 和 A5o 看 16bb 跟 32bb 留下的不同選擇。'},
  {key:'ft-size',list:shortFinal,
    name:'決賽桌短碼',summary:'只剩 10、15 或 20bb，從直接推、跟注全下到非全下 3bet 的分界，回頭看誰能淘汰誰。'},
  ...prizeOpenings,
];
