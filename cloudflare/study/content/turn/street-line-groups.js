import {fourStraight} from './street-line-straight.js';
import {kingTen} from './street-line-kt.js';
import {kingsFull} from './street-line-trips.js';
import {pairedNines} from './street-line-paired.js';
import {drawingTurns} from './street-line-draws.js';
import {threeBetAces,fourBetAces} from './street-line-three.js';
import {aceDefence} from './street-line-ace.js';
import {kingCards} from './street-line-runouts.js';
import {spadeDepths} from './street-line-depth.js';
import {kingBarrels} from './street-line-king.js';
import {blindChecks} from './street-line-blind.js';
import {limpNines} from './street-line-limp.js';

export const streetLineGroups=[
  {key:'street-line-trap',list:blindChecks,heading:'A62 轉 9☘️，從兩盲開始',
    name:'小盲開到 3.5bb，翻牌卻過牌',summary:'先看 AA 有多常慢打，再換大盲拿 97 打第二槍，最後讓小盲拿 Q9 比較翻牌雙方過牌的結果。'},
  {key:'street-line-limp-nine',list:limpNines,
    name:'小盲 limp 以後，一對 9 能打多大？',summary:'把 97 換到兩個位置各打一次，找出較弱的一對和 K high 能跟到哪個尺寸。'},
  {key:'street-line-spade-queen',list:kingBarrels,heading:'K72 轉 9☘️，彩虹面和同花面',
    name:'同樣開兩槍，黑桃在哪一家手裡？',summary:'從頂對 KQ 的尺寸換到第三對 Q7 的防守。翻牌打 1.9bb 被跟，轉牌換誰先打？'},
  {key:'street-line-probe-ace',list:spadeDepths,
    name:'20bb 和 50bb，先對齊底池與價格',summary:'用 AQ 看小注和超池，換 Q7 比較棄牌代價，再把大盲的領打固定在兩成底池。'},
  {key:'street-line-paired-eight',list:kingCards,
    name:'同一個 K72，換張轉牌重新算',summary:'疊 7 時拿 88 比較兩條路，再看 AQ 打兩倍池，最後核對第四張黑桃讓哪些踢腳失去作用。'},
  {key:'street-line-draw-removed',list:aceDefence,heading:'A62，大盲跟過一次以後',
    name:'過牌跟注留下的 87、底對和第三對',summary:'從 20bb 和 50bb 的雙頭順，到 30bb 換轉牌與開池位置。逐張驗算成順、成花和補到兩對。'},
  {key:'street-line-button-jacks',list:threeBetAces,heading:'轉牌 9☘️，3bet 和 4bet 底池',
    name:'拿 JJ 和 KQ 各坐一邊',summary:'同一個 A62，翻牌到底誰打 4.5bb？先看大盲和 BTN 如何回應，最後換 HJ 開池。'},
  {key:'street-line-four-draw',list:fourBetAces,
    name:'80bb，CO 和 BTN 的 4bet 底池',summary:'先拿雙頭順遇到一成底池的小注，再拿 KK 遇到半池。翻牌少打一槍，轉牌的跟注有多大差別？'},
  {key:'street-line-trips-draw',list:drawingTurns,heading:'雙頭順和同花聽牌',
    name:'聽到花和順，還要扣掉哪些牌？',summary:'從 973 疊 9 的同花順，看到 A64 和 J53 的翻牌加注。把一手聽牌換到另一個座位，重新估計下注的價值。'},
  {key:'street-line-small-trips',list:pairedNines,
    name:'三條、順子和葫蘆，誰最想打大？',summary:'從 J88 的三條到 J97 的同花順，再看 QQ6 上的小葫蘆。逐張比較獨贏與平分。'},
  {key:'street-line-quads',list:kingsFull,
    name:'公共牌三張 K，最後一張在哪裡？',summary:'先換轉牌看踢腳和平分，接著讓兩家各拿一次 97，核對葫蘆能贏哪些牌。'},
  {key:'street-line-king-straight',list:kingTen,
    name:'KT5，QJ 等到順子，AQ 等到頂對',summary:'兩手順子同時攤牌，只有一方能獨贏。從這個差別看第二槍，最後改發 A♠️。'},
  {key:'street-line-high-jack',list:fourStraight,
    name:'T87 轉 9，哪一端的順子還能獨贏？',summary:'大盲先拿 J6 或 KJ，再換 BTN 比較 65 和 A6。最後一張河牌會讓誰平分？'},
];
