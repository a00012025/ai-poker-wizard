import {acePrices} from './blind-price-aces.js';
import {deepFirstRainbow} from './deep-first-rainbow.js';
import {deepFirstMiddle} from './deep-first-middle.js';
import {deepFirstValue} from './deep-first-value.js';
import {drawPrices} from './blind-price-draws.js';
import {pairedPrices} from './blind-price-paired.js';
import {aceReprice} from './ace-reprice.js';
import {ringSingleGroups} from './ring-single-groups.js';
import {ringThreeGroups} from './ring-three-groups.js';
import {pricedThreeGroups} from './priced-three-groups.js';
import {ringFourGroups} from './ring-four-groups.js';
import {sameBoardGroups} from './same-board.js';
import {middleFlat} from './middle-flat.js';
import {lojackReopened} from './lj-reopened-lojack.js';
import {blindReopened} from './lj-reopened-blind.js';
import {kingTen} from './lj-reopened-last.js';
import {pricedFourAces} from './priced-four-aces.js';
import {pricedFourKings} from './priced-four-kings.js';
import {pricedFourJacks} from './priced-four-jacks.js';
import {pricedFourConnected} from './priced-four-connected.js';
import {middleEights,middleBoats,middleDeuces} from './middle-deep-pairs.js';
import {shortPrices} from './middle-short-quarter.js';
import {shortSevens} from './middle-short-sevens.js';
import {middleFours,middleSixes} from './middle-deep-lows.js';
import {middleLowSpots} from './middle-deep-low-spots.js';
import {lastPrice} from './nines-small-audit.js';
import {middleLowPrices} from './middle-deep-low-price.js';
import {middleNines} from './middle-nines.js';
import {middleNinesRaises} from './middle-nines-raises.js';
import {ninesSmall} from './nines-small-raises.js';
import {middleBroadway,middleHeartBlock,middleSevens} from './middle-deep-hundred.js';
import {middleKicker,middleHearts} from './middle-deep-high.js';
import {shortLows} from './middle-short-lows.js';
import {shortDraws} from './middle-short-draws.js';
import {shortLeads} from './middle-short-leads.js';
import {shortSeats} from './short-seats.js';
import {fiftyBlinds} from './fifty-blinds.js';
import {fiftyFour} from './fifty-four.js';
import {deepFlatLessons} from './deep-flat-lessons.js';
import {buttonDepthLessons} from './button-depth-lessons.js';
import {buttonDepthHigh} from './button-depth-high.js';
import {buttonDepthPaired} from './button-depth-paired.js';
import {raiseLastLessons} from './raise-last-lessons.js';
import {buttonDepthShort} from './button-depth-short.js';
import {checkReachLessons} from './check-reach-lessons.js';
import {smallDepthLessons} from './small-depth-lessons.js';
import {smallDeepLessons} from './small-depth-deep.js';
import {smallMiddleLessons} from './small-depth-middle.js';
import {smallShortLessons} from './small-depth-short.js';
import {reraiseWheel} from './reraise-depth-wheel.js';
import {bbCutoff} from './bb-reraised-cutoff.js';
import {bbHijack} from './bb-reraised-hijack.js';
import {bbStraights} from './bb-reraised-straights.js';
import {bbButton} from './bb-reraised-button.js';
import {bbShort} from './bb-reraised-short.js';
import {reraiseThree} from './reraise-depth-three.js';
import {reraiseFour} from './reraise-depth-four.js';
import {deepSeatTens,deepSeatHearts} from './deep-seats.js';
import {deepSeatHighs} from './deep-seats-high.js';
import {deepSeatLows} from './deep-seats-low.js';
import {blindJack,blindMiddle} from './blind-reraised-pairs.js';
import {blindLower,blindDeuce} from './blind-reraised-straights.js';
import {blindWheel} from './blind-reraised-flushes.js';
import {blindAceFlat,blindAceNine} from './blind-reraised-aces.js';
import {blindSuited} from './blind-reraised-suits.js';
import {blindTens} from './blind-reraised-tens.js';
import {blindBoats} from './blind-reraised-paired.js';
import {blindFirst} from './blind-reraised-first.js';
import {sb25Lessons} from './sb25-lessons.js';
import {sb25Flats} from './sb25-flat.js';
import {smallBlindSuits} from './sb-suits.js';
import {hijackFlops} from './sb-hijack.js';
import {cutoffFlops} from './sb-cutoff.js';
import {deepThreeLessons} from './deep-three-lessons.js';
import {betBoundaryLessons} from './bet-boundary-lessons.js';
import {contrasts} from './contrasts.js';
import {dealLessons} from './deal-lessons.js';
import {deepReplyLessons} from './deep-reply-lessons.js';
import {aceNine} from './ace-nine.js';
import {aceBranches} from './ace-branches.js';
import {drawResponseLessons} from './draw-response-lessons.js';
import {equityCourse} from './equity-course.js';
import {familyLessons} from './family-lessons.js';
import {afterCheckPrices} from './after-check-prices.js';
import {flopBbLessons} from './flop-bb-lessons.js';
import {flopBlindLessons} from './flop-blind-lessons.js';
import {blindHighReplies} from './blind-high-replies.js';
import {connectedTens} from './blind-connected-tens.js';
import {connectedJacks} from './blind-connected-jacks.js';
import {connectedHearts} from './blind-connected-hearts.js';
import {connectedNines} from './blind-connected-nines.js';
import {connectedSeven} from './blind-connected-seven.js';
import {flopDepthLessons} from './flop-depth-lessons.js';
import {flopFourLessons} from './flop-four-lessons.js';
import {flopHjLessons} from './flop-hj-lessons.js';
import {blindChecks} from './blind-check.js';
import {hjPricedDraws} from './hj-priced-draws.js';
import {hjPricedPairs} from './hj-priced-pairs.js';
import {openerButtonComparisons} from './opener-btn-comparisons.js';
import {openerButtonBackdoor} from './opener-btn-backdoor.js';
import {openerButtonUnderpairs} from './opener-btn-underpairs.js';
import {checkedButton} from './checked-button.js';
import {openerButtonHijack} from './opener-btn-hijack.js';
import {openerButtonCutoff} from './opener-btn-cutoff.js';
import {openerButtonLojack} from './opener-btn-lojack.js';
import {openerButtonFirst} from './opener-btn-first.js';
import {fourBoundaryLessons} from './four-boundary-lessons.js';
import {fourbet} from './fourbet.js';
import {lateThreebetLessons} from './late-threebet-lessons.js';
import {ljThreebetLessons} from './lj-threebet-lessons.js';
import {leadResponseLessons} from './lead-response-lessons.js';
import {openBoundaryLessons} from './open-boundary-lessons.js';
import {pairedResponseLessons} from './paired-response-lessons.js';
import {postflop} from './postflop.js';
import {postrangeLessons} from './postrange-lessons.js';
import {replyLessons} from './reply-lessons.js';
import {reportCourse} from './report-course.js';
import {shortReportStrength} from './short-report-strength.js';
import {shortReportPressure} from './short-report-pressure.js';
import {shortReportLate} from './short-report-late.js';
import {shortReportBlinds} from './short-report-blinds.js';
import {sameFlopLessons} from './same-flop-lessons.js';
import {suitlineLessons} from './suitline-lessons.js';
import {suits} from './suits.js';
import {textureCourse} from './texture-course.js';
import {threeBoundaryLessons} from './three-boundary-lessons.js';
import {utgThreebetLessons} from './utg-threebet-lessons.js';
import {second20Lessons} from './second20-lessons.js';
import {fourbetPositionLessons} from './fourbet-position-lessons.js';
import {fourbetTextures} from './fourbet-textures.js';
import {smallBlindFour} from './sb-four.js';

export const route={key:'flop',start:'牌面與開池位置',label:'翻牌',hint:'牌面、權益與尺寸',art:'cards',
  title:'同一張翻牌，誰更想下注？',intro:'先辨認翻牌類型，再固定三張牌，換位置和底池，比較兩家帶到翻牌的範圍。'};

export const topics=[
  {key:'families',href:'#families',list:familyLessons,
    name:'翻牌類型',summary:'逐組看牌面結構如何改變兩家範圍。'},
  {key:'short-seats-eight',list:shortSeats,
    name:'短碼大盲，開池方換了位置',summary:'從 12bb 的 98o 到 25bb 的 77，先找出哪些牌翻前就全下。再看兩家留下的牌，解釋大盲為什麼會在 765、K77 先打。'},
  {key:'middle-short-kickers',list:[...shortLeads,...shortDraws],
    name:'短碼開池，大盲該不該先打？',summary:'從 10bb 的中對和順子，走到 12bb 的同花順聽牌和一對 2。換一張公共牌，看看兩家各多了哪些理由繼續。'},
  {key:'middle-short-set',list:shortLows,
    name:'14bb，先追蹤小對，再找出高牌的聽牌',summary:'從看到一張 2 的三組暗三條開始，追蹤哪些牌平跟到翻牌。再看大盲的 86s 在 542 上靠哪兩張牌成順。'},
  {key:'middle-short-ladder',list:shortSevens,
    name:'17bb，拿 76 中兩對，哪一張牌改變了領打？',summary:'先把 762 換到 763、764，再拿 T76 找例外。最後固定點數，換成三張紅心，看最大的兩組順子變強時，其他三十組要面對什麼牌。'},
  {key:'middle-short-queen',list:shortPrices,
    name:'25bb，大盲把哪些牌留到翻牌？',summary:'把 KQ 從 10bb 追到 25bb，看同花和不同花怎麼交換打法。再看 T9s 跟 A9o 加到 7.6bb 之後，哪一手跟得下去。最後換一桌，看看兩手都中頂對時，哪一手還能追成順。'},
  {key:'lj-reopened-aces',list:[...lojackReopened,...blindReopened,kingTen],
    name:'30bb，973 過牌加注後還要再推嗎？',summary:'LJ 打 4.75bb，大盲加到 9.75bb。先看 AA 和兩張紅心想讓誰棄牌，再換到大盲拿一對。最後算算大盲再推，LJ 怎麼連 K high 都要跟。'},
  {key:'middle-deep-fours',list:[middleFours,...middleLowSpots,...middleLowPrices,lastPrice,middleKicker,middleSixes,middleHearts,middleEights],
    name:'中間位置開池，怎麼看大盲留下的牌？',summary:'35bb 先看 754 和 542 上的兩對與順子，再換到開池方拿超對選尺寸。40bb 換開池位置，找出 876 的順子和 A87 的紅心聽牌。最後比到 60bb，看看大盲能用哪些超對平跟進來。'},
  {key:'middle-nines-block',list:[...middleNines,...middleNinesRaises,...ninesSmall],
    name:'973 兩張紅心，誰要趁現在下注？',summary:'35bb，從暗三條擋掉多少對子，看到大盲拿 A9 和紅心聽牌加注。再回到開池者，看看哪些牌會推回來。'},
  {key:'middle-deep-boats',list:[middleBoats,middleDeuces],
    name:'60bb，低張疊牌面旁邊那張牌有多重要？',summary:'先把 887 的 7 換成 3。大盲的三條更多了，領打反而變少。再對照 A22 和 522，為什麼開池方的平均權益更高，延續下注反而更少？'},
  {key:'middle-deep-broadway',list:[middleBroadway,middleHeartBlock,middleSevens],
    name:'100bb，對手越強，哪些牌還有機會追？',summary:'UTG+1 開池，先拿大盲的 AK 和 KQ 比踢腳。LJ 開池，翻出三張紅心，對手也有同花怎麼辦？最後換到 HJ，看 87 和 AA 碰到最大順，誰更有機會贏。'},
  {key:'deep-seats-tens',list:[deepSeatTens,...deepSeatLows,...deepSeatHighs,deepSeatHearts],
    name:'大盲跟進來，開池的是誰？',summary:'從 T9 怕的超對開始，換開池位置重算 35bb 的順子、40bb 的雙卡順和 60bb 的頂對。最後看 100bb，為什麼同樣六成權益，CO 在兩張翻牌的下注頻率能差 40% 以上。'},
  {key:'button-depth-sevens',heading:'BTN 對大盲',list:buttonDepthShort,
    name:'BTN 開到 2bb，短碼的翻牌範圍還剩什麼？',summary:'從 J9o 在 14bb 看得到翻牌開始，拆 17bb 的 654、12bb 的 KQ2 和 10bb 的 A84。把大盲領打率換算成每百萬次輪到 BTN 真會遇見幾次。'},
  {key:'flop-depth-tens',list:flopDepthLessons,
    name:'BTN 對 BB，從 20bb 打到 50bb',summary:'翻牌一樣，籌碼變深後，跟著同一手牌看現在能向哪些較弱的牌拿價值，還有哪些轉牌值得等。'},
  {key:'button-depth-straights',list:buttonDepthLessons,
    name:'BTN 開池，大盲在哪些低張面先打？',summary:'從 654 的最大順和兩張 7 開始，換一張公共牌，再換深度，找出大盲最想讓哪些高張跟注看轉牌。'},
  {key:'button-depth-aces',list:buttonDepthHigh,
    name:'大盲過牌後，BTN 能多常打小注？',summary:'A75 和 K86 都多了順子聽牌，過牌和下大各增加多少？最後拿紅心 98，算出翻到同花順卻還得怕一張紅心的原因。'},
  {key:'button-depth-nines',list:buttonDepthPaired,
    name:'從九高散面到公共牌三條',summary:'找出 963 容易少算的聽牌，再看 644 的踢腳為什麼從 5 換成 A，對整個開池範圍反而少贏。最後算 KQQ 和 QQ2 各自的葫蘆。'},
  {key:'small-depth-fives',heading:'盲戰，單加注池',list:smallShortLessons,
    name:'BvB只剩 10 到 17bb，誰還會看到翻牌？',summary:'從兩盲實際能拿到的牌，追 99、74、QQ 和 J4。換掉一張公共牌，少了哪些兩對、聽牌和對手願意跟注的牌？'},
  {key:'small-depth-wheel',list:smallMiddleLessons,
    name:'25 與 35bb，大盲多跟一手牌有差嗎？',summary:'A32 把大盲的 54o 拿掉，A5 和 AK 的權益就換了順位。接著看 QQ6 的葫蘆什麼時候一張都追不到、982 的 A9 如何在翻前消失，以及 K87 的兩對怕哪幾手。'},
  {key:'small-depth-pairs',list:smallDepthLessons,
    name:'40bb，小盲開到 3.5bb 以後',summary:'從 AA2 的葫蘆、KQJ 的最大順，一路看到 A98 上兩種 76。每次只換一張牌，對照兩家的範圍、下注尺寸和真正輪到大盲的次數。'},
  {key:'small-depth-density',list:smallDeepLessons,
    name:'60 到 100bb，同樣開到 4bb',summary:'AK 少了三分之一，頂兩對的占比怎麼沒變？從 J62 與 T62 多出來的卡順、會輸給皇家同花順的 98，看到 654 面對過牌時還能排除哪些牌。'},
  {key:'reraise-depth-blind-jack',heading:'盲戰，3bet 池',list:[blindJack,blindMiddle],
    name:'兩盲再加注，頂對和超對怕什麼？',summary:'數完 J52 的頂對，換一張紅心看小盲的處境。再換成 4bet 底池，大盲少跟一手 87s，為什麼 AA 和 KK 想要的結果不同？'},
  {key:'reraise-depth-blind-ace-flat',list:[blindAceFlat,blindAceNine,blindWheel],
    name:'兩盲再加注，單 A 彩虹和全紅心差在哪裡？',summary:'大盲的底兩對怎麼輸給一手 AK？從 20bb 到 80bb，先看 A97 上頂兩對最怕哪一張，再看 A82 上誰手裡有兩張紅心。'},
  {key:'reraise-depth-blind-lower',list:[blindLower,blindDeuce],
    name:'兩盲遇到三連面，成順和順子聽牌怎麼打？',summary:'876 上小盲能拿同花順輸掉整個底池。再看 543 上大盲拿 K2 中了一對，為什麼反而不想看到中對。'},
  {key:'reraise-depth-blind-suited',list:[blindSuited,blindTens],
    name:'小盲跟到 9bb，35bb 到 40bb 換了哪些牌？',summary:'先看六組多的 J9 裡有幾組能同時順子聽牌和同花聽牌。再看 A98 轉 J，拿 AT 擋掉的 TT 究竟是好事還是壞事。'},
  {key:'reraise-depth-blind-boats',list:[blindBoats,blindFirst],
    name:'兩盲的 3bet 底池，T 和 9 怎麼連？',summary:'先找出 T99 和 TT9 上誰有葫蘆，再換到大盲。明明過到他更常下注，為什麼反而更少打出第一注？'},
  {key:'sb25-top-set',heading:'小盲平跟與大盲再加注',list:sb25Flats,
    name:'25bb，小盲平跟 HJ 或 CO',summary:'從 542 上的暗三條、876 上的小順，看翻前少跟一手牌會怎樣。再看小盲在 K92 和 J88 主動下注，想讓對手哪些牌跟注。'},
  {key:'sb-suits-straight',list:smallBlindSuits,
    name:'20、25bb，小盲跟注後怎麼看花色？',summary:'同花面上，小盲有十多組順子和不到一組順子的差別。再換成單 A 聽花面，看兩家都中一樣的兩對，還有哪些牌能獨贏。'},
  {key:'sb-hijack-straight',list:hijackFlops,
    name:'40、60、100bb，小盲平跟 HJ',summary:'從 JT 的最大順子和兩對，看到 763 上誰會先打。再比較 AA2、AA9 和三張 2，哪些口袋對有機會贏到最後？'},
  {key:'sb-cutoff-aces',list:cutoffFlops,
    name:'35、40、100bb，小盲平跟 CO',summary:'從 A72 的踢腳和 T98 的 A high 同花，看到 JTT 上的三條與 922 的口袋對。最後在 432 換個開池位置，看 65 和 A5 各想遇到哪一副順子。'},
  {key:'sb25-sevens',list:sb25Lessons,
    name:'25bb，小盲對五個位置的 3bet',summary:'從 77 要不要推、A9o 要打掉誰，追到 JJ 翻出超對。固定手牌換一張翻牌，再把籌碼挪到 20bb 或 30bb，看看哪些強牌還會留下來。'},
  {key:'reraise-depth-bb-small-kicker',list:bbShort,
    name:'大盲加到 6bb，BTN 怎麼跟？',summary:'K43 上，K6 比 KJ 多了哪兩種後門順子？再換成 AK9 和 AT9，比較前位跟注和 BTN 跟注，哪些中對會改變下注方向。'},
  {key:'reraise-depth-bb-kicker',list:[...bbCutoff,...bbHijack,...bbStraights,...bbButton],
    name:'大盲加回去以後，還能帶什麼牌到翻牌？',summary:'從 35bb 的 KQ 踢腳、40bb 的雙紅心和 60bb 的口袋 5，走到 100bb 的 3bet 和 4bet。每次換一張牌，找出哪幾手會改變兩家的打法。'},
  {key:'reraise-depth-broadway',list:[...reraiseThree,...reraiseWheel],
    name:'HJ 跟 BTN 的 3bet，誰先打？',summary:'從 JT9 上 AA 和 KK 的差距、982 上 TT 擋掉的聽牌，看到 100bb 的 654 領打和 35bb 的兩對。'},
  {key:'blind-flop-ace',list:flopBlindLessons,
    name:'兩盲單挑，翻前換條路再看翻牌',summary:'SB limp、BB 加注或 SB 自己開池。同樣是這兩個人，哪些強牌走到了翻牌？'},
  {key:'blind-high-ace-six',list:blindHighReplies,
    name:'盲戰翻出高牌，輪到你防守',summary:'從 A62 的 53s 開始，看後門同花能多贏幾次、加注能打掉哪些牌。再換到 K 高和公對牌面，找出跟注的邊界。'},
  {key:'blind-connected-king-seven',list:connectedTens,
    name:'兩盲遇到 T87，底對能跟多少？',summary:'兩家翻前都放了 3.5bb，小盲打 6bb。換一個花色，底對就會改變決定。再看大盲全下，為什麼小盲拿 76 能跟，A8 卻要棄牌？'},
  {key:'blind-connected-ace-six',list:connectedJacks,
    name:'J97 兩個缺口，從小注打到再加注',summary:'大盲一樣打 2bb，A6o 跟注翻倍，進轉牌的組合卻更少。換到補盲底池，一方加到 3.5bb，誰會拿 84 再加注？'},
  {key:'blind-connected-ace-heart',list:connectedHearts,
    name:'J53，兩張紅心，誰更想加注？',summary:'同樣是手上有一張紅心，拿 A6 和 66 時，分別能擋掉哪些牌？面對全下，為什麼 A❤️4🔷 能跟，A❤️2🔷 卻得棄牌？'},
  {key:'blind-connected-king-jack',list:connectedNines,
    name:'973，小盲過牌後還剩哪些花色？',summary:'兩桌都打到 8bb 的底池，面對比較大的下注，KJo 的棄牌率反而下降。再比較兩家拿著同一組 QT 遇到全下，差在哪幾手半詐唬。'},
  {key:'blind-connected-short-end',list:connectedSeven,
    name:'765，三種順子怎麼拿價值？',summary:'先看打滿池的大盲有多少超對，再發出 4 或 8，算出最小順和最大順會在哪些河牌輸掉整個底池。'},
  {key:'same-flop-jack',heading:'固定翻牌再換位置',list:sameFlopLessons,
    name:'同一張翻牌，換一組對手',summary:'先固定三張公共牌，改變開池位置和翻前對抗。追蹤同一個組合，看看誰開始多下注，誰反而過牌。'},
  {key:'bb-flop-price',list:flopBbLessons,
    name:'輪到大盲，哪些牌想先打？',summary:'先看大盲平跟的成本，再拿一手真的會跟的牌，看翻牌對上前位、BTN 和小盲各想怎麼打。'},
  {key:'after-check-six-clubs',list:afterCheckPrices,
    name:'過牌以後，對手改打大一點呢？',summary:'先看盲戰裡的 A6 和三張 K 上的 44，算跟注與加注相差多少。再到 4bet 底池，從 AK 過牌再推，一路算到 AJ 能不能跟注全下。'},
  {key:'blind-check-seven',list:blindChecks,
    name:'大盲先過牌，誰會想把底池做大？',summary:'從 K72 的中對過牌加注開始，換到 LJ 拿 AA 看三張 K。最後把底池換成 3bet 底池，在 T87 分開算超對和最大順該怎麼打。'},
  {key:'hj-ace',list:flopHjLessons,
    name:'HJ 遇到 BTN，平跟和 3bet 差在哪？',summary:'兩個位置都不變。當 BTN 翻前從平跟換成加注，HJ 過牌還能代表哪些牌？'},
  {key:'hj-priced-nines',list:hjPricedDraws,
    name:'BTN 面對 HJ 下注，哪些聽牌適合加注？',summary:'先拿 99 和 88 比較跟注的好處，再追查 44 再推的花色。換成 A 高和 J 高牌面，少了一條順子，跟注會變成什麼？'},
  {key:'hj-priced-queens',list:hjPricedPairs,
    name:'HJ 和 BTN，超對到四條各想留住誰？',summary:'從 J97 的 QQ 和 J88 的 KK 看高牌如何反超，再看四條少拿了哪些組合的價值。最後把 K72 換成三張黑桃，挑出最怕加注太大的中對。'},
  {key:'opener-btn-nines',list:[...openerButtonComparisons,openerButtonBackdoor,openerButtonUnderpairs],
    name:'BTN 平跟，開池方在什麼牌面能先打？',summary:'換一個點數，從 A9o、KJo 和 J9o 查出哪一家多了頂對、兩對或最大順。再看小注打出來以後，A5s 和小對子怎麼回應。'},
  {key:'checked-button-two-pair',list:checkedButton,
    name:'UTG 過牌，BTN 在 A72 和 K72 怎麼打？',summary:'先用 A7 和 A2 看頂對能怎麼反超，再把 A3 的踢腳換成 Q。最後拿 54s，數清楚順子和同花重複了幾種。'},
  {key:'opener-btn-hearts',list:openerButtonHijack,
    name:'40 到 100bb，HJ 遇到 BTN 平跟',summary:'從一張紅心拆開 KJ 的勝率，再拿掉七組 A9o。最後看 JT 變成頂兩對，為什麼整體反而少下注。'},
  {key:'opener-btn-jack-ten',list:openerButtonCutoff,
    name:'CO 開池，哪些牌能讓 BTN 跟注？',summary:'先算 JT 到底會跟進來幾組，再把兩家底牌攤開。955 的 6、T99 的 J，都讓一方成順，另一方卻做成了葫蘆。'},
  {key:'opener-btn-middle-king',list:openerButtonLojack,
    name:'LJ 對 BTN，同一手牌遇到不同的對手組合',summary:'先看整批 A high 升成頂對，再看 Q❤️J❤️ 想遇到多大的紅心。最後把一對 5 換成一對 3，比較雙方能拿到的葫蘆。'},
  {key:'opener-btn-royal',list:openerButtonFirst,
    name:'UTG 對 BTN，先從翻前的跟注找原因',summary:'先追 20bb 的 AK 為什麼怕 AJ，再拿三條和同花去找擋掉的強牌。最後到 100bb 的 A66，算一次讓對手免費看牌的代價。'},
  {key:'reraise-depth-royal',list:reraiseFour,
    name:'CO 再加注，BTN 跟進 4bet 底池',summary:'從 JT7 上的紅心 AK，看到 K42 和 Q42 的踢腳，再換成三張紅心，看看什麼時候連 A high 同花都只剩一張能救。'},
  {key:'flop-four-price',list:flopFourLessons,
    name:'80bb 的 4bet 底池，誰在位置上？',summary:'CO 和 LJ 都是翻前最後加注的人。換掉跟注方和翻後順序，從 25% 底池的小注一路看到轉牌。'},
  {key:'post-position',heading:'範圍與權益',list:postflop,
    name:'翻後攻防',summary:'同一面牌，雙方各自帶了哪些牌進來？一路追到轉牌。'},
  {key:'suit-queens',list:suits,
    name:'花色與權益',summary:'固定牌力，只換一張花色。看看原本擺在一起的牌為什麼突然分開。'},
  {key:'equity-middle',list:equityCourse,
    name:'一手牌的勝率怎麼變',summary:'把同一手牌放進不同範圍。追蹤一次過牌、一次加注，看看哪一家的強牌被篩掉了。'},
  {key:'utg-caller',list:contrasts,
    name:'位置與主動權',summary:'固定開池方，追到冷跟、3bet 與 4bet 之後，誰還有理由繼續打？'},
  {key:'postrange-connect',list:postrangeLessons,
    name:'從權益到行動',summary:'翻牌中了對子，該下注拿價值還是保留攤牌？看同一手牌換個花色、底池或轉牌，哪些組合改變了雙方的決定。'},
  {key:'suitline-spade-ten',list:suitlineLessons,
    name:'拆開花色追到轉牌',summary:'從頂對的加注拆到轉牌的價值下注。沿著同一組底牌，區分多了哪些勝張、擋掉哪些跟注，以及這手牌到底還剩多少。'},
  {key:'reply-faces',heading:'下注後的回應',list:replyLessons,
    name:'下注後，哪些牌會留下來',summary:'把對手的範圍分成棄牌、跟注和加注。看這一注能讓哪些牌放棄勝率，被跟以後還贏哪些牌，碰到加注又剩下多少機會。'},
  {key:'boundary-tens',list:betBoundaryLessons,
    name:'同一手牌，多打一些能趕走誰？',summary:'在 A64 拿 TT、在 J97 拿 QT，打大一點，能多打掉對手哪些牌？再看被跟注或加注時，手上的勝率還剩多少。'},
  {key:'open-boundary-k72',list:[openBoundaryLessons[0],threeBoundaryLessons[0],fourBoundaryLessons[0]],
    name:'K72 彩虹面，從開到 4bet',summary:'固定 K♠️7🔷2❤️，先看誰拿高牌跟注。再把底池換大，追到 QQ 碰上加注還能贏誰。'},
  {key:'open-boundary-qq6',list:[openBoundaryLessons[1],threeBoundaryLessons[1],fourBoundaryLessons[1]],
    name:'QQ6 雙紅心，從開到 4bet',summary:'Q❤️Q🔷6❤️ 上，紅心放在哪一張才有利？從大盲的 A high，一路看 AK 面對全下的跟注門檻。'},
  ...pricedThreeGroups,
  {key:'blind-price-king-nine',list:pairedPrices,
    name:'大盲在疊牌面跟注，換成領打呢？',summary:'K9o 在 QQ6 怎麼從半數棄牌變成幾乎都留？換到開池方，拿 A9 和 QQ 面對大盲少見的領打。再回到大盲，看看三張 K 上一張 2 能拖累多少。'},
  {key:'reply-jack-eights',list:pairedResponseLessons,
    name:'小注碰上疊牌面與同花面',summary:'大盲面對同樣 20% 底池的小注，為什麼在 J88 上更常加注，也更常棄牌？再換到三張黑桃，拆開兩個一模一樣的跟注率。'},
  {key:'draw-aces',list:drawResponseLessons,
    name:'加注大小透露了什麼',summary:'先看 A64 的兩對怎麼抗衡大注，再看 J97 上的 AJ 被加多大還有勝率。最後替雙頭順換一張紅心，觀察大盲願意投入多少籌碼。'},
  {key:'lead-straight',list:leadResponseLessons,
    name:'765 上誰先下注，另一家怎麼回應？',summary:'大盲拿小順先打，BTN 的加注裡有哪些牌？看完 20bb 直接推和 K high 跟注的條件，再換大盲過牌，觀察 BTN 多打 1.25bb 會讓哪些牌改變打法。'},
  {key:'blind-price-eight-six',list:drawPrices,
    name:'大盲面對下注，一對和聽牌該怎麼加注？',summary:'在 765 拿中對和順子，換個碼量就改變加注方式。沿著 973、T87 和 KT5 比較，哪些一對需要保護，哪些想留對手的弱牌再打？'},
  {key:'deep-first-sevens',list:[...deepFirstRainbow,...deepFirstMiddle,...deepFirstValue],
    name:'50bb 和 80bb，大盲先打還是先過？',
    summary:'從 K72 的兩手暗三條開始，算過牌以後有多少次能等到小注。再看 A72 的中對、A63 的底對和 A96 的兩對，換個位置會多出哪些加注機會。'},
  {key:'blind-price-heart-six',list:acePrices,
    name:'大盲在 A high 牌面需要多少權益？',summary:'從 A64 的中對加聽花，到 A63 上拆開 J9s 的四種花色。再看 A72 的 9 high 為什麼能跟大注，AJ 面對相同金額怎麼換打法。'},
  {key:'ace-branches',list:aceBranches,
    name:'A high 彩虹面，大盲加注時瞄準誰？',summary:'從 K7、KQ 和 AK 看同一批過牌加注。跟注範圍裡少了哪些一對，為什麼對 K high 有利，對頂對卻很傷？'},
  {key:'ace-reprice-arrival',list:aceReprice,
    name:'80bb，A63 上的 3bet',summary:'大盲加到 10.4bb，LJ 和 BTN 各拿哪些牌再加？先比較兩組 AK 的阻擋效應，再換到大盲，拿兩對和雙頭順選擇跟注或全下。'},
  {key:'ace-nine',list:aceNine,
    name:'A96 上的一個底池',summary:'先坐大盲，找出 T9 面對 LJ 和 BTN 防守的分界。換去開池的位置，用同一批棄牌解釋 22 和 55，再數三組暗三條能收到幾手頂對的錢。'},
  {key:'deep-reply-kings',list:deepReplyLessons,
    name:'80bb 4bet 底池，從小注到全下',summary:'從 CO 和 BTN、LJ 和小盲兩條線出發。回到 A high 牌面和三連面，算出哪幾手牌能打第二槍，哪幾手能跟注轉牌的全下。'},
  {key:'raise-last-six',list:raiseLastLessons,
    name:'翻牌加注以後，誰還能棄牌？',summary:'從兩張後門花到一手都打不掉的反推，把小盲、開池方和最後跟注的人各換一次，看清楚錢在哪一步賺回來。'},
  {key:'deal-total',heading:'從組合讀懂報表',list:dealLessons,
    name:'兩家範圍怎麼配成一副牌',summary:'從兩家的平均勝率加起來有 108% 開始。把範圍拆成實際花色，扣掉不可能同時發出的牌，再看哪一家的強牌多、哪一家的勝率被高估。'},
  {key:'bvb-trips',list:textureCourse,
    name:'同一組翻牌，換個位置',summary:'從兩盲到前位交手，先還原翻前的組合，再對照 SRP、3bet 和 4bet 底池裡的下注頻率。'},
  {key:'report-first-size',list:reportCourse,
    name:'跨碼量讀翻牌報表',summary:'固定位置和翻牌類型，對照不同深度的範圍與下注。從BvB看到 4bet 底池。'},
  {key:'short-report-jacks',list:shortReportStrength,
    name:'20bb 前位開池，平跟方有哪些大牌？',summary:'從兩張 J、兩張 5、三張紅心，看到三連張和單缺口，先比較兩家強牌的組數和占比，再試著拿掉一手牌，看超對的勝率還差多少。'},
  {key:'short-report-queens',list:shortReportPressure,
    name:'20bb，翻牌輪到誰開價？',summary:'固定前位開池，從 CO 的 KQ、BTN 的雙頭順到小盲的頂兩對。換一張翻牌，分開看下注多大、誰先出手，以及對手有哪些牌願意跟注。'},
  {key:'short-report-trips',list:shortReportLate,
    name:'20bb 後位交手，誰把強牌帶進來？',summary:'HJ 或 CO 開到兩個大盲。從三張 K、三連張到 T high 彩虹面，先扣公共牌，再算順子和頂對，找出平跟方能靠哪些牌留下來。'},
  {key:'short-report-kings',list:shortReportBlinds,
    name:'20bb，小盲平跟後誰先打？',summary:'從 LJ 到 BTN，一次挪一個位置。比較小盲拿 KJ、A8、KT 的處境，數完三條和葫蘆，再看高張怎麼變成能向較弱牌拿價值的兩對。'},
  {key:'utg-threebet-nines',heading:'從 20bb 到 80bb 的再加注池',list:utgThreebetLessons,
    name:'20bb，UTG 跟完 3bet 之後',summary:'從 UTG+1 到兩個盲位，同一家族只換一張翻牌，對照翻前的手牌選擇、下注尺寸與誰會想跟。'},
  {key:'second20-aces',list:second20Lessons,
    name:'20bb，UTG+1 面對 3bet',summary:'跟進來的牌有幾組？固定翻牌和再加注位置，對照 UTG 和 UTG+1，再看只換一張牌時哪些組合改變了用途。'},
  {key:'lj-3bet-draws',list:ljThreebetLessons,
    name:'20bb，LJ 開池後的五種 3bet 底池',summary:'從 HJ 拿超對能向哪些較弱的牌拿價值，看到 CO 的強牌怎麼被一張 K 擋掉。再比較兩個盲位的 3bet 尺寸，哪些牌面對更大的 3bet 反而更常繼續？'},
  {key:'late-3bet-broadway',list:lateThreebetLessons,
    name:'20bb，HJ 和 BTN 開池以後',summary:'同樣拿 KQ，翻到最大順和頂對，對手願意跟多大的注？接著算 44 單靠中三條能不能回本，最後從 JTs 回頭看哪些 AA 只跟不推。'},
  {key:'fifty-low',list:fiftyBlinds,
    name:'50bb，盲位 3bet 後誰想多拿一些價值？',summary:'從 873 的頂對和 987 的超對，追到 KJ 和 A9 想收哪些牌的錢。把開池的人挪一個位置，看差異從哪一手牌開始。'},
  {key:'check-reach-sevens',list:checkReachLessons.filter(l=>l.matchup.pot==='3bet'),
    name:'50bb，盲位 3bet 後翻到公對',summary:'只換一張紅心，拿哪兩張 A 比較想打半池？再看 KK3，JJ 擋掉一半 KJo，為什麼對剩下的 KJo 連平手的機會都沒有？'},
  {key:'check-reach-aces',list:checkReachLessons.filter(l=>l.matchup.pot==='4bet'),
    name:'50bb，4bet 底池全範圍下注，哪些牌想打大？',summary:'從 AA4 上的四條開始。先行玩家每手都下注時，後位就沒有面對過牌的決策。換個尺寸，能留下對手哪些跟注牌？'},
  {key:'fifty-wheel',list:fiftyFour,
    name:'50bb，前位 4bet 還有多少後手？',summary:'先看 432 上誰有順子，再看一對 T 最怕哪個位置。最後固定 BTN 的跟注全下條件，算出他用更多同花聽牌跟注，為什麼 AK 反而少賺。'},
  {key:'deep-flat-straight',list:deepFlatLessons,
    name:'80bb，後位跟進來的牌',summary:'從 BTN 的同花 86 到 HJ 的 offsuit broadway。對手只跟 2.3bb，換一張翻牌，超對和暗三條還能向哪些較弱的牌拿價值？'},
  {key:'deep-three-kings',list:deepThreeLessons,
    name:'80bb，後位加到 8bb 以後',summary:'前位跟了 3bet，哪些翻牌會讓他自己先打？拆開超對、暗三條和聽牌，從兩家的組合推到下注尺寸。'},
  {key:'fourbet-position-aces',list:fourbetPositionLessons,
    name:'80bb 非盲位的 4bet 底池',summary:'從 UTG+1 對 CO 到 CO 對 BTN。跟著兩家把翻前的牌分完，再看一樣的下注頻率怎麼藏著不同的尺寸。'},
  {key:'fourbet-texture-queen',list:fourbetTextures,
    name:'80bb，翻牌只換一張',summary:'從兩種頂對開始，跟著 KQo、K9s 拆開每個花色，再看三連面上拿到最大順子之前，誰更有本錢下注。'},
  {key:'sb-four-ace-ten',list:smallBlindFour,
    name:'80bb，小盲跟進 4bet 底池',summary:'CO 開始拿 ATo 加到 22bb，小盲的 JJ 在 Q43 和 T42 會多遇到誰？再發 765，先比較 88 和 99 的 outs，最後換掉 AA 的一個花色。'},
  {key:'four-range',list:fourbet,
    name:'4bet 底池',summary:'在還有後手的 4bet pot，追到兩家各自帶了什麼牌走到 Turn。'},
  ...ringSingleGroups,
  ...ringThreeGroups,
  ...ringFourGroups,
  ...sameBoardGroups,middleFlat,
  {key:pricedFourJacks[0].id,list:pricedFourJacks,
    name:'80bb，J53、J88 和 J97',
    summary:'轉牌同樣發 9❤️，先拿 TT 追同花順，再看 AQ 追得過哪些牌。換到 J97，哪些牌只要再一張就能贏 AA？'},
  {key:pricedFourConnected[0].id,list:pricedFourConnected,
    name:'80bb，從三條 Q 玩到超對',
    summary:'拿三條時，要補到哪種葫蘆才會贏？再看一張 6 如何讓 TT 反超 AA，最後回到小牌面，拿兩張高牌能不能跟注全下？'},
  {key:pricedFourKings[0].id,list:pricedFourKings,
    name:'80bb，翻出 K 以後怎麼挑花色？',
    summary:'從桌上三張 K 開始，算出哪個位置更常遇到四條。接著追 K72 上的同花，最後拿 AQ 在 KT5 看紅心該放在哪一張。'},
  {key:pricedFourAces[0].id,list:pricedFourAces,
    name:'80bb，4bet 底池翻出 A',
    summary:'一成底池就讓小盲棄掉八成 JJ，換到 BTN 卻一組都不棄。接著用 A62 和 A64 比較頂對及暗三條，最後看 TT 和 JJ 在 AKQ 上各缺哪個點數才能成順。'},
];
