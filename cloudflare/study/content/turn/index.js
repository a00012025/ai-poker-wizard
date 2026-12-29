import {ninesDiamonds} from './nines-diamonds.js';
import {sevenPathGroups} from './seven-path-groups.js';
import {streetLineGroups} from './street-line-groups.js';
import {aceFourButton} from './ace-four-button.js';
import {aceFourDelayed} from './ace-four-delayed.js';
import {aceFourRaised} from './ace-four-checkraise.js';
import {kingSecond} from './king-second.js';
import {kingRaised} from './king-raised.js';
import {blindTurnLessons} from './blind-turn-lessons.js';
import {branchTurnAce} from './branch-turn-ace.js';
import {branchTurnDraws} from './branch-turn-draws.js';
import {branchTurnKings} from './branch-turn-kings.js';
import {branchTurnLinks} from './branch-turn-links.js';
import {branchTurnMovement} from './branch-turn-movement.js';
import {branchTurnPaired} from './branch-turn-paired.js';
import {branchTurnSeven} from './branch-turn-seven.js';
import {branchTurnSuits} from './branch-turn-suits.js';
import {branchTurnWheel} from './branch-turn-wheel.js';
import {depthTurnLessons} from './depth-turn-lessons.js';
import {fourTurnLessons} from './four-turn-lessons.js';
import {hijackTurnLessons} from './hijack-turn-lessons.js';
import {kingCheckAir} from './king-check-air.js';
import {kingCheckPairs} from './king-check-pairs.js';
import {kingCheckSets} from './king-check-sets.js';
import {kingTurnLessons} from './king-turn-lessons.js';
import {limpTurnLessons} from './limp-turn-lessons.js';
import {positionTurnLessons} from './position-turn-lessons.js';
import {raisedButton} from './raised-button.js';
import {raisedDepth} from './raised-depth.js';
import {raisedHijack} from './raised-hijack.js';
import {blindNineReplies} from './blind-nine-replies.js';
import {blindTenCalls} from './blind-ten-calls.js';
import {blindJackTen} from './blind-ten-jack.js';
import {tenPrices} from './blind-ten-price.js';
import {blindJack} from './blind-jack-turn.js';
import {eightActions} from './blind-jack-eight.js';
import {lowStraights} from './blind-jack-low.js';
import {jackShoves} from './blind-jack-shoves.js';
import {openedAces} from './blind-jack-opened.js';
import {aceReturns} from './blind-jack-ace-returns.js';
import {deuceReplies} from './blind-jack-deuce.js';
import {blindTen} from './blind-ten-turn.js';
import {raisedIsolation} from './raised-isolation.js';
import {raisedSeats} from './raised-seats.js';
import {seatedAce} from './seated-ace.js';
import {seatedBlind} from './seated-blind.js';
import {seatedCutoff} from './seated-cutoff.js';
import {seatedSeven} from './seated-seven.js';
import {turnCourse} from './turn-course.js';
import {turnPriceBlinds} from './turn-price-blinds.js';
import {turnPriceDepth} from './turn-price-depth.js';
import {turnPriceReraised} from './turn-price-reraised.js';
import {turnPriceSeats} from './turn-price-seats.js';

export const route={key:'turn',start:'轉牌的選擇',label:'轉牌',hint:'前一街留下了哪些牌',art:'layers',
  title:'換一張轉牌，還能打第二槍嗎？',intro:'從翻牌的過牌、下注和跟注回推兩家的牌，再看哪些轉牌讓原本的強弱對調。'};

export const topics=[
  {key:'turn-punt',list:turnCourse,
    name:'轉牌的分岔',summary:'先看翻牌的行動篩掉哪些牌，再追到下一張牌。比較阻擋、攤牌價值與下注尺寸。'},
  {key:'branch-turn-wheel-lead',heading:'按翻牌類型讀轉牌',list:branchTurnWheel,
    name:'A62，轉牌為什麼突然換大盲主動打？',summary:'跟過 3.15bb，再看 6☘️、4❤️、K🔷 和 9☘️。從整體權益相近的兩張轉牌，拆出兩家最強的那一段。'},
  {key:'branch-turn-seven-king',list:branchTurnSeven,
    name:'765，領打以後誰還有順子？',summary:'大盲先打 1.9bb。比較轉牌發高張、公共牌成對或補出同花時，哪一對值得下注，哪一對可以等到河牌。'},
  {key:'branch-turn-kings-nuts',list:branchTurnKings,
    name:'手裡哪張牌還有用？',summary:'從四張 K 只剩踢腳可比，到 K72 上兩對的價值被公共牌取代，最後驗算 T8 的超池下注。'},
  {key:'branch-turn-paired-six',list:branchTurnPaired,
    name:'公共牌兩對，葫蘆也有大小之分',summary:'QQ6 轉 6、J88 轉 J，大盲跟過翻牌小注後都常領打。比一比兩桌多出的是大葫蘆還是小葫蘆，看看為什麼下注尺寸不同。'},
  {key:'branch-turn-links-draw',list:branchTurnLinks,
    name:'T87 和 J97，順子能吃下整個底池嗎？',summary:'先分清楚小順、大順各有幾張可以獨贏、幾張只能平分。再把轉牌換成高張，看哪一家願意先下注。'},
  {key:'branch-turn-suits-queen',list:branchTurnSuits,
    name:'K high 牌面，擋住了誰的同花？',summary:'K72 四張黑桃上，兩手最大同花卻選擇不同的下注尺寸。換到 KT5，看看紅心和一對 5 如何影響第二槍。'},
  {key:'branch-turn-ace-lead',list:branchTurnAce,
    name:'A64，同一手 6❤️5❤️ 成花或成三條',summary:'從大盲的第一筆下注一路讀到 BTN 的選擇。最後用一手同花順，檢查極少走到的分支能相信多少。'},
  {key:'nines-diamond-six',list:ninesDiamonds,
    name:'973 跟了小注，方塊真的來了',summary:'35bb，先看大盲的 A🔷5🔷 還有幾張河牌能贏，再換到 LJ。從 Q 到 8，哪一手會想多打一槍？'},
  {key:'branch-turn-draws-jacks',list:branchTurnDraws,
    name:'J53 和 973，強牌為什麼想多等一街？',summary:'先比較暗三條和超對。轉牌補出同花或順子，哪些較弱的牌還願意跟注？'},
  {key:'branch-turn-movement-flush',heading:'比較整體與逐手策略',list:branchTurnMovement,
    name:'下注頻率差不多，手牌都打得一樣嗎？',summary:'逐組固定花色與比重，對照中對、順子、頂對與詐唬。看清兩手牌反向改變時，整體數字會藏住什麼。'},
  {key:'turn-depth-price',heading:'換碼量與位置',list:depthTurnLessons,
    name:'20、30、50bb，轉牌跟注還要補多少？',summary:'同樣拿 K high，算完底池賠率，還得想哪些河牌能攤牌。再換成 765，看翻牌雙過或有人先打，分別留下什麼牌。'},
  {key:'blind-turn-king-nine',list:blindTurnLessons,
    name:'兩盲的轉牌攻防',summary:'先看 BvB 裡兩個翻牌尺寸怎麼改變 K9 的價值，再到大盲 3bet 的底池，比較 JJ 和 AA 誰更急著全下。'},
  {key:'four-turn-aces',list:fourTurnLessons,
    name:'80bb 4bet 底池，轉牌只剩一個決定嗎？',summary:'拿到暗三條，現在要向哪些牌收費，或留到河牌？看翻牌的過牌如何改變轉牌尺寸，再比較只有一張梅花之差的 QQ。'},
  {key:'turn-position-six',list:positionTurnLessons,
    name:'大盲跟到轉牌，先看是誰開池',summary:'把開池方從 LJ 換成 BTN，看看同樣拿到 65、Q4，第二槍要不要繼續，哪張花色才有用。'},
  {key:'limp-turn-gutter',list:limpTurnLessons,
    name:'小盲補到 1bb 之後',summary:'從大盲過牌和加注隔離兩條路，比較卡順、口袋對和已經成順的牌，誰會希望轉牌打大。'},
  {key:'hijack-turn-queen-high',list:hijackTurnLessons,
    name:'HJ 開池，BTN 跟注或 3bet',summary:'比較兩個底池的翻牌過牌範圍。轉牌領推代表哪些牌，為什麼連 K high 同花也可能過牌？'},
  {key:'king-turn-eight',list:kingTurnLessons,
    name:'K72 上的過牌與跟注',summary:'先固定轉牌，再比較彩虹和同花面。從順子聽牌、暗三條和中對看哪些牌想打大，哪些希望留到河牌。'},
  {key:'turn-price-depth-wheel',heading:'面對第二槍',list:turnPriceDepth,
    name:'轉牌下注後，不同碼量怎麼回應？',summary:'固定手牌，看下注後哪些牌留下來。從弱 A 的價值到 AA 被推回來，同一個尺寸在不同深度會碰到哪些牌？'},
  {key:'turn-price-seats-diamond',list:turnPriceSeats,
    name:'轉牌的第二槍，換個對手還能跟嗎？',summary:'從一對 7 開始，換位置、花色和下注尺寸。逐手算出擋掉的跟注與詐唬，再看剩下的河牌。'},
  {key:'turn-price-blinds-sevens',list:turnPriceBlinds,
    name:'兩盲在轉牌怎麼選尺寸？',summary:'比較小盲開池、limp 和大盲隔離。從半池看到超池，分清楚一手牌有多常打，以及它在下注範圍裡占多少。'},
  {key:'turn-price-reraised-queens',list:turnPriceReraised,
    name:'30bb 打 3bet 底池，轉牌能打光嗎？',summary:'翻牌誰先打，會改變轉牌願意推的組合。拿 AA 面對不同位置的全下，再看 T9、Q9 和 TT 怎麼選。'},
  {key:'king-check-nines',heading:'K72 翻牌雙過，轉牌 9☘️ 或 A☘️',list:kingCheckSets,
    name:'大盲有幾組三條？',summary:'從 50bb 和 80bb 翻前怎麼處理 99 開始。再比較 77、22，看看小三條為什麼打得更大。'},
  {key:'king-check-tens',list:kingCheckPairs,
    name:'大盲再過，哪些口袋對想收費？',summary:'從 CO 換到 BTN，跟著 TT 打出 7.6bb。回到大盲，算一遍 A6 和 QJ 的跟注 EV。'},
  {key:'king-check-wheel',list:kingCheckAir,
    name:'沒有一對，誰能打兩倍池？',summary:'大盲拿 43 或 QJ 都在聽順。再換到 CO 看 65，比較過牌能贏哪些牌、下注又想讓哪些牌棄掉。'},
  {key:'ace-four-pairs',heading:'A72 轉出 4❤️，翻牌怎麼打到這裡？',list:aceFourDelayed,
    name:'翻牌雙過，UTG 等到轉牌才打',summary:'80bb，拿 88 和 KK 打一樣多，算大盲棄牌放棄了多少權益。再拿兩組順子聽牌，分辨同一張 5 能獨贏還是平分。'},
  {key:'ace-four-barrel',list:aceFourButton,
    name:'BTN 跟完一注，UTG 要繼續打嗎？',summary:'先跟著三手頂對，找出哪一段跟注讓踢腳產生價值。再讓 UTG 過牌，從 50bb 打到 80bb，換 BTN 拿 87 選尺寸。'},
  {key:'ace-four-raise',list:aceFourRaised,
    name:'大盲過牌加注，CO 跟到轉牌',summary:'從大盲的兩對和順子看轉牌要打多大。如果大盲過牌、CO 拿 A5 下注，再逐張算河牌，看看大盲的一對 7 能不能跟。'},
  {key:'king-second-aces',heading:'K72，轉牌換成 A☘️ 或 9☘️',list:kingSecond,
    name:'UTG 打 2.35bb，BTN 跟注',summary:'拿 AA 和 77 比較哪一手適合慢打。再坐到 BTN，看 UTG 打小注時哪一對能加注，他過牌時哪一手適合過牌。'},
  {key:'king-raised-deuce',list:kingRaised,
    name:'大盲加到 7.55bb，CO 跟注',summary:'大盲拿最小的兩對，能向哪些較弱的牌收費？換 CO 看大盲過牌後留下的組合，再拿 KJ 實際打一次小注。'},
  {key:'seated-turn-eight-seven',heading:'同一張 9☘️，換一條翻牌路線',list:seatedAce,
    name:'30bb，HJ 在 A62 跟過一筆小注',summary:'轉牌 9☘️，87 開始聽雙頭順，K6 要決定跟不跟四分之一池。比較翻牌雙過和小注被跟後，兩家各留下多少散牌和暗三條。'},
  {key:'seated-turn-button',list:seatedSeven,
    name:'765 轉出第三張梅花，換座位打 AT',summary:'先站到 BTN 的位置選第二槍，再換 HJ 算能不能跟。手上換一張梅花，誰最害怕被推？'},
  {key:'seated-turn-ace-jack',list:seatedBlind,
    name:'80bb，小盲跟完 LJ 的 4bet',summary:'從 A62 的頂對到 765 的順子，先找出願意跟的口袋對。再看看小盲過牌以後，哪幾組牌會主動下注。'},
  {key:'seated-turn-ace-queen',list:seatedCutoff,
    name:'80bb，CO 拿 AQ 全下，BTN 拿 Q9 能跟嗎？',summary:'在 765 的 4bet 底池各坐一邊。先算 CO 拿 A high 全下的收益，再算 BTN 拿頂對要遇到多少半詐唬，跟注才不會虧。'},
  {key:'raised-turn-jack-ten',heading:'K72 過牌加注被跟，兩家再交手',list:raisedHijack,
    name:'3bet 底池，後手只剩三分之一池',summary:'先算 HJ 拿 JT 能不能跟注全下，再換到 BTN 比較 AA、AK 和 KK 會打多大。最後讓 HJ 先打十分之一池，看看 BTN 拿 A high 還能不能跟。'},
  {key:'raised-turn-draws',list:raisedIsolation,
    name:'BvB 隔離加注後，25% 底池或半池？',summary:'小盲的三手順子聽牌各自怕哪一對？再換到大盲拿 88 和 TT，看看小盲拿一對 9 時偏好哪種下注尺寸。'},
  {key:'raised-turn-queens',list:raisedSeats,
    name:'固定 7.3bb，把開池方從 LJ 換到 BTN',summary:'遇到大盲過牌，QQ 和 TT 哪一手適合打薄價值？若大盲先打，拿著 K8 回頭查翻前的 22，看他還有沒有暗三條 2。'},
  {key:'raised-turn-nine',list:raisedButton,
    name:'30bb，BTN 跟完加注，哪些牌還願意再跟一街？',summary:'9☘️ 上拿 JT、QT 和 86 分別面對兩種尺寸。7☘️ 上用 AQ 試一筆小注，再到 A☘️ 看大盲的 KQ 怎麼抓詐。'},
  {key:'raised-turn-depth',list:raisedDepth,
    name:'20bb 和 50bb，換邊算同一張 9☘️',summary:'先用 AA、AK 和 K8 比較平跟、加注和全下。再坐回大盲，用 A7、Q7 和 87 看第三對還能拿幾張牌反超。'},
  {key:'blind-ten-seven',heading:'兩盲在 T87 打到轉牌',list:blindTen,
    name:'底池 20bb，兩家還有 20.5bb',summary:'小盲拿 76 從一對打到順子和三條。先數對手有幾張河牌能反超，再看哪些牌願意下注或跟注。'},
  {key:'blind-ten-ace-nine',list:[...tenPrices,...blindJackTen],
    name:'大盲會出多少，誰願意跟？',summary:'從 2bb 的小注看到全下。換一張轉牌，追蹤哪些牌先棄牌、哪些牌能加注，再用實際回應核對價格。'},
  {key:'blind-ten-nine-two',list:blindTenCalls,
    name:'轉牌打完小注，小盲推回來',summary:'轉牌發 2，92 和 93 都聽雙頭順，面對全下卻有不同答案。再把大盲的底牌換成 A7 和 AJ，看 A high 為什麼比一對 7 更能跟。'},
  {key:'blind-nine-queen',list:blindNineReplies,
    name:'轉牌 9♠️，大盲的順子怎麼打？',summary:'小盲開到 3.5bb，翻牌打 6bb，轉牌只打 2bb。看看哪些順子會跟注，哪些會再加到 9.9bb。'},
  {key:'blind-jack-straight',heading:'兩盲在 J97 打到轉牌',list:[...blindJack,...eightActions],
    name:'同一手 T8，轉牌發 A 和 8 差在哪？',summary:'小盲過牌跟了 2bb，轉牌再過牌。大盲有時拿一對打大，有時拿順子過牌。從對手會留下的組合找原因。'},
  {key:'blind-jack-king-call',list:[...aceReturns,...openedAces],
    name:'A🔷 發下來，誰願意打光？',summary:'先算一對 J 遇到全下要有多少權益，再看最大順遇到小額加注，要不要馬上推。'},
  {key:'blind-jack-bottom-two',list:lowStraights,
    name:'8♠️ 讓誰想過牌加注？',summary:'先看 87 的薄價值，再看 65 和 QT。把轉牌加注後能留下的牌，和等到河牌才有機會賺的價值放在一起比。'},
  {key:'blind-jack-jam-sets',list:jackShoves,
    name:'過牌加注又被推回來，最後幾個大盲怎麼算？',summary:'從大盲拿暗三條全下開始，再換到小盲。Q6 能靠哪些河牌反超？把兩家剩下的籌碼跟對方的範圍放在一起看。'},
  {key:'blind-deuce-queen-three',list:deuceReplies,
    name:'2☘️ 讓哪些牌想繼續打？',summary:'小盲拿 Q 高同花聽牌，面對 9bb 經常棄牌，對手改打滿池卻幾乎每次跟。把下注範圍一起換掉，才看得懂這一手。'},
  ...sevenPathGroups,
  ...streetLineGroups,
];
