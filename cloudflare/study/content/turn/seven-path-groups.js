import {sevenLimp} from './seven-path-limp.js';
import {sevenBlinds} from './seven-path-blinds.js';
import {sevenThreeBet} from './seven-path-threebet.js';
import {sevenSeats} from './seven-path-seats.js';
import {sevenLJ} from './seven-path-lj.js';
import {sevenButton} from './seven-path-button.js';
import {sevenDepth} from './seven-path-depth.js';
import {sevenChanges} from './seven-path-changes.js';
import {kingJam,sevenKingChecks} from './seven-path-kings.js';
import {sevenRare} from './seven-path-rare.js';

export const sevenPathGroups=[
  {key:'seven-path-king-jam',heading:'765 上打過一槍，再換位置看轉牌',list:[kingJam,sevenRare,...sevenKingChecks],
    name:'K🔷 上的卡順與一對',summary:'從 BTN 拿 A9 跟注翻牌加注開始。分清楚誰在轉牌打 4bb，再讓兩家少打一注，追到河牌看哪幾張 8 能獨贏。'},
  {key:'seven-path-blank',list:sevenChanges,
    name:'從白牌到第三張梅花',summary:'拿 A7 在兩個位置面對不同尺寸的下注。再讓翻牌雙方過牌，看看原本的兩對和 QQ 在 7♠️ 和 A☘️ 上各能贏哪些牌。'},
  {key:'seven-path-club-raise',list:sevenDepth,
    name:'9☘️ 上的第一筆下注，誰怕被加注？',summary:'大盲過牌加注後拿 J8，換位置算一次平分的機會。再讓翻牌雙過，從 20bb 到 50bb 追一手底對和一手 A high。'},
  {key:'seven-path-pot',list:sevenButton,
    name:'BTN 的跟注價格與第二槍',summary:'先比較同樣 7.3bb 的兩個底池。再分清楚第二槍與領打，最後在 50bb 拿 QQ 實際打一次，計算能讓對方放棄多少權益。'},
  {key:'seven-path-late',list:sevenLJ,
    name:'LJ 開池，誰想把順子打大？',summary:'拿 A8 和 T8 比較過牌與下注，換到大盲用 QT 半詐唬。看兩次 1.9bb，分清楚翻牌領打與轉牌領打。'},
  {key:'seven-path-queens',list:sevenSeats,
    name:'從 BTN 平跟到 LJ 4bet',summary:'拿 QQ 看 HJ 兩種小注裡的口袋對。再讓 AK 走到 3bet 和 4bet 底池，用會輸給高牌的那批下注估計跟注的價值。'},
  {key:'seven-path-tenth',list:sevenThreeBet,
    name:'BB 加到 8.2bb，兩家還剩多少？',summary:'翻牌雙過，QT 面對 1.8bb，AA 等到 4.5bb。再讓翻牌有人下注，用 88 追回同花順，最後算清楚被推後的兩個價格。'},
  {key:'seven-path-swap',list:sevenBlinds,
    name:'小盲開到 3.5bb，對調翻牌下注方',summary:'從 J7 的一張梅花看到小盲拿底對開第二槍。再換大盲拿 QQ 和 A6，檢查跟過一注或打過一注留下的差別。'},
  {key:'seven-path-limp',list:sevenLimp,
    name:'小盲 limp，大盲怎麼利用位置？',summary:'過牌看到 9☘️，拿 A6 試打 1bb。再分別走一次翻前隔離與翻牌下注，看看連最小的梅花也想加注的原因。'},
];
