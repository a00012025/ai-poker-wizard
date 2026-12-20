import {approachBack} from './approach-back.js';
import {approachBlindReturn} from './approach-blind-return.js';
import {approachBlind} from './approach-blind.js';
import {approachBoundaries} from './approach-boundaries.js';
import {approachCover} from './approach-cover.js';
import {approachEvenEarly} from './approach-even-early.js';
import {approachEvenLate} from './approach-even-late.js';
import {approachFarEarly} from './approach-far-early.js';
import {approachFarLate} from './approach-far-late.js';
import {approachFive} from './approach-five.js';
import {approachFour} from './approach-four.js';
import {approachHijack} from './approach-hijack.js';
import {approachLastTenth} from './approach-last-tenth.js';
import {approachLojack} from './approach-lojack.js';
import {approachNearEarly} from './approach-near-early.js';
import {approachNearLate} from './approach-near-late.js';
import {approachOpen} from './approach-open.js';
import {approachPatterns} from './approach-patterns.js';
import {approachPlus} from './approach-plus.js';
import {approachShort} from './approach-short.js';
import {approachShove} from './approach-shove.js';
import {betBoundaryLessons} from './bet-boundary-lessons.js';
import {blindContinuations} from './blind-continuations.js';
import {blindTurnLessons} from './blind-turn-lessons.js';
import {blinds} from './blinds.js';
import {bountyCourse} from './bounty-course.js';
import {branchTurnAce} from './branch-turn-ace.js';
import {branchTurnDraws} from './branch-turn-draws.js';
import {branchTurnKings} from './branch-turn-kings.js';
import {branchTurnLinks} from './branch-turn-links.js';
import {branchTurnMovement} from './branch-turn-movement.js';
import {branchTurnPaired} from './branch-turn-paired.js';
import {branchTurnSeven} from './branch-turn-seven.js';
import {branchTurnSuits} from './branch-turn-suits.js';
import {branchTurnWheel} from './branch-turn-wheel.js';
import {bubbleStrategy} from './bubble-strategy.js';
import {bubble} from './bubble.js';
import {bunchingLesson} from './bunching-lesson.js';
import {coldCourse} from './cold-course.js';
import {cold} from './cold.js';
import {contrasts} from './contrasts.js';
import {coverageLessons} from './coverage-lessons.js';
import {cutoffReturn} from './cutoff-return.js';
import {dealLessons} from './deal-lessons.js';
import {deepReplyLessons} from './deep-reply-lessons.js';
import {deepReraises} from './deep-reraises.js';
import {defense} from './defense.js';
import {denial} from './denial.js';
import {depthCourse} from './depth-course.js';
import {depthTurnLessons} from './depth-turn-lessons.js';
import {drawResponseLessons} from './draw-response-lessons.js';
import {edges} from './edges.js';
import {equityCourse} from './equity-course.js';
import {familyLessons} from './family-lessons.js';
import {finalLessons} from './final-lessons.js';
import {flopBbLessons} from './flop-bb-lessons.js';
import {flopBlindLessons} from './flop-blind-lessons.js';
import {flopDepthLessons} from './flop-depth-lessons.js';
import {flopFourLessons} from './flop-four-lessons.js';
import {flopHjLessons} from './flop-hj-lessons.js';
import {foldChecksLesson} from './fold-checks-lesson.js';
import {fourBoundaryLessons} from './four-boundary-lessons.js';
import {fourTurnLessons} from './four-turn-lessons.js';
import {fourbet} from './fourbet.js';
import {hijackCutoff} from './hijack-cutoff.js';
import {hijackTurnLessons} from './hijack-turn-lessons.js';
import {jamLessons} from './jam-lessons.js';
import {kingTurnLessons} from './king-turn-lessons.js';
import {knockoutCourse} from './knockout-course.js';
import {equalKnockouts} from './knockout-equal.js';
import {knockoutPatterns} from './knockout-patterns.js';
import {lateCourse} from './late-course.js';
import {leadResponseLessons} from './lead-response-lessons.js';
import {limpTurnLessons} from './limp-turn-lessons.js';
import {openBoundaryLessons} from './open-boundary-lessons.js';
import {openingCourse} from './opening-course.js';
import {pairedResponseLessons} from './paired-response-lessons.js';
import {payout} from './payout.js';
import {positionTurnLessons} from './position-turn-lessons.js';
import {postflop} from './postflop.js';
import {postrangeLessons} from './postrange-lessons.js';
import {preflop} from './preflop.js';
import {replyLessons} from './reply-lessons.js';
import {reportCourse} from './report-course.js';
import {reraises} from './reraises.js';
import {returnBounty} from './return-bounty.js';
import {returnCover} from './return-cover.js';
import {returnEven} from './return-even.js';
import {returnFinal} from './return-final.js';
import {rotationLessons} from './rotation-lessons.js';
import {sameFlopLessons} from './same-flop-lessons.js';
import {shortBountyLessons} from './short-bounty-lessons.js';
import {shortFinal} from './short-final.js';
import {singleOpeningLessons} from './single-opening-lessons.js';
import {smallBlind} from './small-blind.js';
import {squeeze} from './squeeze.js';
import {stories} from './stories.js';
import {suitlineLessons} from './suitline-lessons.js';
import {suits} from './suits.js';
import {textureCourse} from './texture-course.js';
import {thirdColdLessons} from './third-cold-lessons.js';
import {thirdCoverLessons} from './third-cover-lessons.js';
import {thirdEighteen} from './third-eighteen.js';
import {thirdFinalEven} from './third-final-even.js';
import {thirdFinalLessons} from './third-final-lessons.js';
import {thirdFinalShort} from './third-final-short.js';
import {thirdFourbetLessons} from './third-fourbet-lessons.js';
import {thirdPkoLessons} from './third-pko-lessons.js';
import {thirdShortLessons} from './third-short-lessons.js';
import {thirdStageLessons} from './third-stage-lessons.js';
import {threeBoundaryLessons} from './three-boundary-lessons.js';
import {threebetContinuations} from './threebet-continuations.js';
import {turnCourse} from './turn-course.js';
import {turnPriceBlinds} from './turn-price-blinds.js';
import {turnPriceDepth} from './turn-price-depth.js';
import {turnPriceReraised} from './turn-price-reraised.js';
import {turnPriceSeats} from './turn-price-seats.js';

// The menu follows this order. The ICM exercise keeps its own hand and seat
// even when editors move a different series to the top of the route.
export const routes=[
  {key:'preflop',label:'翻前',hint:'開池、跟注與反擊',art:'tree',
    title:'從開池一路打到 5bet',intro:'先看碼量怎麼改變開池範圍，再換到對手的位置，找出平跟、加注和全下的分界。'},
  {key:'flop',label:'翻牌',hint:'牌面、權益與尺寸',art:'cards',
    title:'同一張翻牌，誰更想下注？',intro:'先辨認牌面家族，再固定三張牌，換位置和底池，比較兩家帶到翻牌的範圍。'},
  {key:'turn',label:'轉牌',hint:'前一街留下了哪些牌',art:'layers',
    title:'換一張轉牌，還能打第二槍嗎？',intro:'從翻牌的過牌、下注和跟注回推兩家的牌，再看哪些轉牌讓原本的強弱對調。'},
  {key:'icm',label:'ICM',hint:'從 ChipEV 到泡沫前',art:'time',
    title:'越接近泡沫，誰先收緊？',intro:'全桌 30bb。點選千人賽的剩餘比例，對照 UTG 拿 A9o 的開池策略。',
    start:'開池與盲位',clock:{track:'equal',spot:'UTG',hand:'A9o',metric:'raise'}},
  {key:'final',label:'決賽桌',hint:'座位與淘汰風險',art:'chips',
    title:'誰能讓誰冒出局風險？',intro:'從全桌等碼開始，再移動大碼與短碼，找出哪些加注能讓對手放棄原本會跟的牌。'},
  {key:'pko',label:'PKO',hint:'賞金與接推門檻',art:'target',
    title:'多一份賞金，哪些牌能接推？',intro:'先分清楚誰有機會拿賞金。固定籌碼與座位，再比較一般賽和賞金賽。'},
  {key:'edges',label:'反例',hint:'混合策略的邊界',art:'wave',
    title:'看似矛盾的數字，怎麼讀？',intro:'挑一手反直覺的牌，分開看行動頻率、到達的組合數和 EV 差距。'},
];

// key is a published bookmark. Keep it when reordering or adding lessons.
// A heading starts a new section within the named route.
export const openingTrack={key:'open-micro',route:'preflop',list:openingCourse,
  name:'開池的碼量分界',summary:'先看 2 到 5bb 的推或蓋，再追到小加注回來的時候。一路看到 100bb，看哪些牌又換了打法。'};
export const familyTrack={key:'families',route:'flop',href:'#families',list:familyLessons,
  name:'翻牌家族',summary:'逐組看牌面結構如何改變兩家範圍。'};

const preflopTopics=[
  openingTrack,
  {key:'single-king-ten',route:'preflop',list:singleOpeningLessons,
    name:'換一套開池尺寸',summary:'把小加注限制在一個尺寸，沿著 11 到 200bb 的等碼解，看看 KTs 什麼時候改推，哪些牌反而更想留下後手。'},
  {key:'first-in',route:'preflop',list:preflop,
    name:'翻前範圍',summary:'從第一個 open 開始，換位子、換籌碼，再把獎金和賞金放回來。'},
  {key:'last-blinds',route:'preflop',list:depthCourse,
    name:'碼量臨界點',summary:'固定一手牌，從只剩幾個大盲一路比較到深碼。'},
  {key:'utg-flat',route:'preflop',heading:'有人開池之後',list:reraises,
    name:'平跟與再加注',summary:'選一手能跟的牌，看看它當 3bet bluff 犧牲多少，再回到開池者的角度。'},
  {key:'jam-jack',route:'preflop',list:[...jamLessons,bunchingLesson,foldChecksLesson],
    name:'3bet 全下，哪幾手牌最難跟？',summary:'跟著 CO 的 AJo 換位置、換深度，拆開對手的全下範圍，看哪一群牌會把跟注推過打平線。'},
  {key:'three-button-price',route:'preflop',list:threebetContinuations,
    name:'3bet 後的攻防',summary:'開池後碰到再加注，原本能跟的牌會去哪裡？換深度、換位置、換尺寸，找出哪些牌改跟、改推或乾脆棄牌。'},
  {key:'hj-co-tens',route:'preflop',list:hijackCutoff,
    name:'HJ 開池，CO 怎麼一路打到 4bet？',summary:'從 25bb 的 TT 開始，找出哪些高牌會被打掉。再用 KJs、AJo 和 99 換碼量，算一遍接推的價格與對方剩下的組合。'},
  {key:'defend-deuces',route:'preflop',list:defense,
    name:'短碼盲位防守',summary:'從最小加注換成直接推，看看大盲和小盲各自要留下哪些牌。'},
  {key:'sb-aces',route:'preflop',list:smallBlind,
    name:'小盲對抗開池',summary:'同樣 30bb，從 UTG 換成 CO 開池。看阻擋效果、被跟的勝率與留給平跟的價值。'},
  {key:'third-short-connectors',route:'preflop',list:thirdShortLessons,
    name:'小盲只剩 10bb，後面還有大盲',summary:'先看 JTs 和 T9s 碰到不同位置開池，為什麼一手推、一手蓋。再從小盲加到 4bb 的範圍，回頭看泡沫期哪些牌敢先開池。'},
  {key:'deny-ten',route:'preflop',list:denial,
    name:'組合與勝率剝奪',summary:'找出自己真正打掉的牌。對照按組合加權的攤牌勝率，再看 solver 怎麼分配行動。'},
  {key:'blind-entry',route:'preflop',heading:'盲注戰與多人底池',list:blinds,
    name:'盲注戰',summary:'從 SB 補盲與加注分岔，沿著大盲不同尺寸的反擊走到底。'},
  {key:'blind-jacks',route:'preflop',list:blindContinuations,
    name:'盲注戰的再加注',summary:'小盲補盲再加注，大盲還能怎麼回應？從 JJ、同花連張到 AQ，看看哪一步該把籌碼放完。'},
  {key:'squeeze-depth',route:'preflop',list:squeeze,
    name:'多人擠壓',summary:'開池、平跟，第三家怎麼 squeeze？換到前兩家的位置想一次。'},
  {key:'deep-button-aq',route:'preflop',list:deepReraises,
    name:'4bet 和 5bet 之後',summary:'從 60bb 的 AQ 跟到 100bb 的再加注。先看誰願意接全下，再換到另一邊，算清楚加到 40bb 和直接推的差別。'},
  {key:'third-cold-blinds',route:'preflop',list:thirdColdLessons,
    name:'CO 和 BTN 都入池了，輪到兩個盲位',summary:'先看小盲和大盲拿 TT 面對 3bet，為什麼一個蓋、一個推。回到 CO 的 4bet 範圍，再把 BTN 換成平跟，拆開小盲的擠壓範圍。'},
  {key:'three-jack',route:'preflop',list:[...cold,...coldCourse],
    name:'第三家面對 3bet',summary:'還沒入池就有人再加注，跟進以後，最初開池的人會怎麼做？'},
];

const postflopTopics=[
  {key:'flop-depth-tens',route:'flop',list:flopDepthLessons,
    name:'BTN 對 BB，從 20bb 打到 50bb',summary:'翻牌一樣，籌碼變深後，跟著同一手牌看現在要收多少價值，還有哪些轉牌值得等。'},
  {key:'blind-flop-ace',route:'flop',list:flopBlindLessons,
    name:'兩盲單挑，翻前換條路再看翻牌',summary:'SB 補盲、BB 加注或 SB 自己開池。同樣是這兩個人，哪些強牌走到了翻牌？'},
  {key:'same-flop-jack',route:'flop',list:sameFlopLessons,
    name:'同一張翻牌，換一組對手',summary:'先固定三張公牌，改變開池位置和翻前對抗。追蹤同一個花色組合，看看誰開始多下注，誰反而過牌。'},
  {key:'bb-flop-price',route:'flop',list:flopBbLessons,
    name:'輪到大盲，哪些牌想先打？',summary:'先看大盲平跟的成本，再拿一手真的會跟的牌，看翻牌對上前位、按鈕和小盲各想怎麼打。'},
  {key:'hj-ace',route:'flop',list:flopHjLessons,
    name:'HJ 遇到 BTN，平跟和 3bet 差在哪？',summary:'兩個位置都不變。當 BTN 翻前從平跟換成加注，HJ 過牌還能代表哪些牌？'},
  {key:'flop-four-price',route:'flop',list:flopFourLessons,
    name:'80bb 的 4bet 底池，誰在位置上？',summary:'CO 和 LJ 都是翻前最後加注的人。換掉跟注者和翻後順序，從四分之一池的價格推到轉牌。'},
  {key:'post-position',route:'flop',heading:'範圍與權益',list:postflop,
    name:'翻後攻防',summary:'同一面牌，雙方各自帶了哪些牌進來？一路追到轉牌。'},
  {key:'suit-queens',route:'flop',list:suits,
    name:'花色與權益',summary:'固定牌力，只換一張花色。看看原本擺在一起的牌為什麼突然分開。'},
  {key:'equity-middle',route:'flop',list:equityCourse,
    name:'一手牌的勝率怎麼變',summary:'把同一手牌放進不同範圍。追蹤一次過牌、一次加注，看看哪一家的強牌被篩掉了。'},
  {key:'utg-caller',route:'flop',list:contrasts,
    name:'位置與主動權',summary:'固定開池者，追到冷跟、3bet 與 4bet 之後，誰還有理由繼續打？'},
  {key:'postrange-connect',route:'flop',list:postrangeLessons,
    name:'從權益到行動',summary:'翻牌中了對子，該收價值還是保留攤牌？看同一手牌換個花色、底池或轉牌，哪些組合改變了雙方的決定。'},
  {key:'suitline-spade-ten',route:'flop',list:suitlineLessons,
    name:'拆開花色追到轉牌',summary:'從頂對的加注拆到轉牌的取價。沿著同一組底牌，區分多了哪些勝張、擋掉哪些跟注，以及這手牌到底還剩多少。'},
  {key:'reply-faces',route:'flop',heading:'下注後的回應',list:replyLessons,
    name:'下注後，哪些牌會留下來',summary:'把對手的範圍分成棄牌、跟注和加注。看這一注能讓哪些牌放棄勝率，被跟以後還贏哪些牌，碰到加注又剩下多少機會。'},
  {key:'boundary-tens',route:'flop',list:betBoundaryLessons,
    name:'同一手牌，多打一些能趕走誰？',summary:'在 A64 拿 TT、在 J97 拿 QT，打大一點，對手多蓋哪些牌？再看被跟注或加注時，手上的勝率還剩多少。'},
  {key:'open-boundary-k72',route:'flop',list:[openBoundaryLessons[0],threeBoundaryLessons[0],fourBoundaryLessons[0]],
    name:'K72 彩虹面，從開池到 4bet',summary:'固定 K♠️7🔷2❤️，先看誰拿高牌付錢。再把底池換大，追到 QQ 碰上加注還能贏誰。'},
  {key:'open-boundary-qq6',route:'flop',list:[openBoundaryLessons[1],threeBoundaryLessons[1],fourBoundaryLessons[1]],
    name:'QQ6 雙紅心，從開池到 4bet',summary:'Q❤️Q🔷6❤️ 上，紅心放在哪一張才有利？從大盲的 A 高，一路看 AK 面對全下的跟注門檻。'},
  {key:'reply-jack-eights',route:'flop',list:pairedResponseLessons,
    name:'小注碰上成對面與單色面',summary:'大盲面對同樣兩成池的小注，為什麼在 J88 上更常加注，也更常棄牌？再換到三張黑桃，拆開兩個一模一樣的跟注率。'},
  {key:'draw-aces',route:'flop',list:drawResponseLessons,
    name:'加注大小透露了什麼',summary:'先看 A64 的兩對怎麼抗衡大注，再看 J97 上的 AJ 被加多大還有勝率。最後替兩頭順換一張紅心，觀察大盲願意投入多少籌碼。'},
  {key:'lead-straight',route:'flop',list:leadResponseLessons,
    name:'765 上誰先下注，另一家怎麼接？',summary:'大盲拿小順先打，BTN 的加注裡有哪些牌？看完 20bb 直接推和 K 高跟注的條件，再換大盲過牌，觀察 BTN 多打 1.25bb 會讓哪些牌改變打法。'},
  {key:'deep-reply-kings',route:'flop',list:deepReplyLessons,
    name:'80bb 4bet 底池，從小注到全下',summary:'從 CO 和 BTN、LJ 和小盲兩條線出發。回到 A 高面和三連面，算出哪幾手牌能打第二槍，哪幾手能接轉牌的全下。'},
  {key:'deal-total',route:'flop',heading:'從組合讀懂報表',list:dealLessons,
    name:'兩家範圍怎麼配成一副牌',summary:'從兩家的平均勝率加起來有 108% 開始。把範圍拆成實際花色，扣掉不可能同時發出的牌，再看哪一家的強牌多、哪一家的勝率被高估。'},
  {key:'bvb-trips',route:'flop',list:textureCourse,
    name:'同一組翻牌，換個位置',summary:'從兩盲到前位交手，先還原翻前的組合，再對照 SRP、3bet 和 4bet 底池裡的下注頻率。'},
  {key:'report-first-size',route:'flop',list:reportCourse,
    name:'跨碼量讀翻牌報表',summary:'固定位置和牌面家族，對照不同深度的範圍與下注。從盲注戰看到 4bet 底池。'},
  {key:'four-range',route:'flop',list:fourbet,
    name:'4bet 底池',summary:'在還有後手的 4bet pot，追到兩家各自帶了什麼牌走到 Turn。'},
  {key:'turn-punt',route:'turn',list:turnCourse,
    name:'轉牌的分岔',summary:'先看翻牌的行動篩掉哪些牌，再追到下一張牌。比較阻擋、攤牌價值與下注尺寸。'},
  {key:'branch-turn-wheel-lead',route:'turn',heading:'按翻牌家族讀轉牌',list:branchTurnWheel,
    name:'A62，轉牌為什麼突然換大盲主動打？',summary:'跟過 3.15bb，再看 6☘️、4❤️、K🔷 和 9☘️。從整體權益相近的兩張轉牌，拆出兩家最強的那一段。'},
  {key:'branch-turn-seven-king',route:'turn',list:branchTurnSeven,
    name:'765，領打以後誰還有順子？',summary:'大盲先打 1.9bb。換一張高牌、成對或同花，再看一對是該收錢、保護，還是等河牌。'},
  {key:'branch-turn-kings-nuts',route:'turn',list:branchTurnKings,
    name:'手裡哪張牌還有用？',summary:'從四張 K 只剩踢腳可比，到 K72 上兩對的價值被公牌取代，最後驗算 T8 的超池下注。'},
  {key:'branch-turn-paired-six',route:'turn',list:branchTurnPaired,
    name:'公牌兩對，葫蘆也有大小之分',summary:'QQ6 和 J88 都轉出第二對時，大盲都想先打。把大、小葫蘆分開，才能看出下注大小為什麼不同。'},
  {key:'branch-turn-links-draw',route:'turn',list:branchTurnLinks,
    name:'T87 和 J97，順子能吃下整個底池嗎？',summary:'比較低順、高順和平分的機會。抬高一張轉牌，再看哪一邊願意主動放錢。'},
  {key:'branch-turn-suits-queen',route:'turn',list:branchTurnSuits,
    name:'K 高面，擋住了誰的同花？',summary:'K72 四張黑桃上，兩手最大同花卻選擇不同的下注大小。換到 KT5，看看紅心和一對 5 如何影響第二槍。'},
  {key:'branch-turn-ace-lead',route:'turn',list:branchTurnAce,
    name:'A64，同一手 6❤️5❤️ 成花或成三條',summary:'從大盲的第一筆下注一路讀到按鈕的選擇。最後用一手同花順，檢查極少走到的分支能相信多少。'},
  {key:'branch-turn-draws-jacks',route:'turn',list:branchTurnDraws,
    name:'J53 和 973，強牌為什麼想多等一街？',summary:'先比較暗三條和超對，再換紅心與順子到達的轉牌，找出能繼續收錢的對象。'},
  {key:'branch-turn-movement-flush',route:'turn',heading:'比較整體與逐手策略',list:branchTurnMovement,
    name:'下注率差不多，手牌都打得一樣嗎？',summary:'逐組固定花色與比重，對照中對、順子、頂對與詐唬。看清兩手牌反向改變時，整體數字會藏住什麼。'},
  {key:'turn-depth-price',route:'turn',heading:'換碼量與位置',list:depthTurnLessons,
    name:'20、30、50bb，轉牌還要付多少？',summary:'同樣拿 K 高，算完底池賠率，還得想哪些河牌能攤牌。再換成 765，看翻牌雙過或有人先打，分別留下什麼牌。'},
  {key:'blind-turn-king-nine',route:'turn',list:blindTurnLessons,
    name:'兩盲的轉牌攻防',summary:'先看盲戰裡兩個翻牌尺寸怎麼改變 K9 的價值，再到大盲 3bet 的底池，比較 JJ 和 AA 誰更急著全下。'},
  {key:'four-turn-aces',route:'turn',list:fourTurnLessons,
    name:'80bb 4bet 底池，轉牌只剩一個決定嗎？',summary:'拿到暗三條，現在收價值或留到河牌？看翻牌的過牌如何改變轉牌尺寸，再比較只有一張梅花之差的 QQ。'},
  {key:'turn-position-six',route:'turn',list:positionTurnLessons,
    name:'大盲跟到轉牌，先看是誰開池',summary:'把開池者從 LJ 換成 BTN，看看同樣拿到 65、Q4，第二槍要不要繼續，哪張花色才有用。'},
  {key:'limp-turn-gutter',route:'turn',list:limpTurnLessons,
    name:'小盲補到 1bb 之後',summary:'從大盲過牌和加注隔離兩條路，比較內聽順、口袋對和已經成順的牌，誰會希望轉牌打大。'},
  {key:'hijack-turn-queen-high',route:'turn',list:hijackTurnLessons,
    name:'HJ 開池，BTN 跟注或 3bet',summary:'比較兩個底池的翻牌過牌範圍。轉牌領推代表哪些牌，為什麼連 K 高同花也可能跟著過？'},
  {key:'king-turn-eight',route:'turn',list:kingTurnLessons,
    name:'K72 上的過牌與跟注',summary:'先固定轉牌，再比較彩虹和單色翻牌。從聽順、暗三條和中對看哪些牌想打大，哪些希望留到河牌。'},
  {key:'turn-price-depth-wheel',route:'turn',heading:'面對第二槍',list:turnPriceDepth,
    name:'轉牌下注後，不同碼量怎麼回應？',summary:'固定手牌，看下注後哪些牌留下來。從弱 A 的價值到 AA 被推回來，同一個尺寸在不同深度會碰到哪些牌？'},
  {key:'turn-price-seats-diamond',route:'turn',list:turnPriceSeats,
    name:'轉牌的第二槍，換個對手還能跟嗎？',summary:'從一對 7 開始，換位置、花色和下注大小。逐手算出擋掉的跟注與詐唬，再看剩下的河牌。'},
  {key:'turn-price-blinds-sevens',route:'turn',list:turnPriceBlinds,
    name:'兩盲在轉牌怎麼選尺寸？',summary:'比較小盲開池、補盲和大盲隔離。從半池看到超池，分清楚一手牌有多常打，以及它在下注範圍裡占多少。'},
  {key:'turn-price-reraised-queens',route:'turn',list:turnPriceReraised,
    name:'30bb 打 3bet 底池，轉牌能打光嗎？',summary:'翻牌誰先打，會改變轉牌願意推的組合。拿 AA 面對不同位置的全下，再看 T9、Q9 和 TT 怎麼選。'},
];

const tournamentTopics=[
  {key:'approach-open-ace',route:'icm',list:approachOpen,
    name:'從 ChipEV 到剩 25% · 等碼開池',summary:'把 30bb 的八個位置固定，從剩 250 人追到剩 152 人。先看 UTG，再把同一手牌帶到 HJ 和 BTN。'},
  {key:'approach-blind-nine',route:'icm',list:approachBlind,
    name:'大盲防守 · 越靠近泡沫越緊嗎？',summary:'先看平跟的邊界，再換開池者，最後用盲注戰驗證。'},
  {key:'approach-cover-hijack',route:'icm',list:approachCover,
    name:'非等碼 · 誰能讓對手冒出局風險？',summary:'從剩 25% 的 38bb HJ 開始。換成 22bb 的 UTG 和 24bb 的 CO 開池，再回到大盲看誰能推。'},
  {key:'approach-short-sb',route:'icm',list:approachShort,
    name:'短碼盲位 · 10bb、15bb 的全下與接推',summary:'BTN 蓋住兩盲，大盲能淘汰小盲。比較同一手牌在 ChipEV、剩 25% 和泡沫前的去向。'},
  {key:'approach-patterns-quarter',route:'icm',heading:'面對 2bb 開池',list:approachPatterns,
    name:'剩 25% 時，哪些防守調整可以一起學？',summary:'同樣面對 2bb 開池，先把 63 組防守放在一起看。再從小盲的 ATo 開始，拆開平跟、小 3bet 和全下，最後找出整體頻率看不出的換牌。'},
  {key:'approach-even-early-queen',route:'icm',list:approachEvenEarly,
    name:'全桌 30bb 對 UTG · 哪些牌值得進去？',summary:'從 UTG+1 的 KQ 到小盲的 ATo，先看身後有幾家，再比較平跟和加注各自想遇到的牌。'},
  {key:'approach-near-early-jacks',route:'icm',list:approachNearEarly,
    name:'非等碼對 UTG · 誰承擔出局風險？',summary:'把 HJ 的 3bet 攤開看。加注頻率幾乎不動，K2s、K3s 和 KJs 卻在交換位置。'},
  {key:'approach-far-early-cover',route:'icm',list:approachFarEarly,
    name:'盲位短碼對 UTG · 有人只剩 10bb',summary:'從 KJs 的兩個座位一路看到小盲推 ATo。被跟注時，把贏、輸和平分底池分開算。'},
  {key:'approach-plus-lj',route:'icm',list:approachPlus,
    name:'UTG+1 開池 · 從 LJ 一路看到小盲',summary:'同樣拿 TT 面對 2bb，剩 18% 的三張桌分別偏向跟、蓋、加。換成 HJ 的 A9s，再查開池位置怎麼改變阻擋效果。'},
  {key:'approach-lojack-hijack',route:'icm',list:approachLojack,
    name:'LJ 開池 · 看懂一手牌的逆向變化',summary:'從 HJ 的 KJo 開始。換到 BTN 看 AJo 為什麼逆著整體趨勢增加全下，再到小盲拆開 9.9bb 和 10bb。'},
  {key:'approach-hijack-cutoff',route:'icm',list:approachHijack,
    name:'HJ 開池 · 一張踢腳能改變多少？',summary:'先看 CO 拿 KJs 時，少 1bb 對誰有影響。再看按鈕位的 K3s、小盲的 A6s，最後用 65s 和 JTs 比誰更容易被支配。'},
  {key:'approach-even-late-queen-jack',route:'icm',list:approachEvenLate,
    name:'全桌 30bb 對 CO、BTN · 開池變寬之後',summary:'先看 QJo 和 QJs 為什麼分開走，再換小盲，追蹤 KQ、口袋對和 98s 在五個階段的去向。'},
  {key:'approach-near-late-button',route:'icm',list:approachNearLate,
    name:'非等碼對 CO、BTN · 後面還有誰？',summary:'按鈕位跟了 JTs 還要過兩盲。換到小盲拿 K9o，再看加到 7bb 能讓哪些更好的牌棄掉。'},
  {key:'approach-far-late-flat',route:'icm',list:approachFarLate,
    name:'盲位短碼對 CO、BTN · 小盲只剩 10bb',summary:'從按鈕位 77 的平跟開始，再看小盲拿 22、QJo 和 A2o 時，全下與小加注各能換到什麼。'},
  {key:'approach-boundaries-aq',route:'icm',list:approachBoundaries,
    name:'同一張桌，哪一手先改變打法？',summary:'從小盲的 AQs 到大盲的 K9o，固定手牌換位置，再看開池者多了哪些牌。'},
  {key:'approach-shove-pressure',route:'icm',heading:'全下、只留 0.1bb 與小盲再決策',list:approachShove,
    name:'CO 推到 20bb，誰還敢接？',summary:'先從 CO 的 JTs 算全桌都棄牌的機率，再換到按鈕位和兩個盲位，看 88 接到什麼牌。'},
  {key:'approach-last-tenth-aq',route:'icm',list:approachLastTenth,
    name:'小盲只差 0.1bb，誰還能再動？',summary:'10bb 小盲加到 9.9bb。從大盲的 AQo 開始，看到開池者要不要再放 7.9bb，把價格、位置和獎金壓力分開。'},
  {key:'approach-blind-return-tens',route:'icm',list:approachBlindReturn,
    name:'小盲補盲或加注後，怎麼應付大盲反擊？',summary:'從 TT 補盲再推，到 10bb 的 Q8s 接全下。先看大盲會把哪些牌拿去加注，再判斷小盲跟注能留住誰。'},
  {key:'approach-back-connectors',route:'icm',heading:'從 3bet 追到 5bet',list:approachBack,
    name:'開池遇到大盲 3bet · 怎麼一路調整？',summary:'從 30bb 等碼換到非等碼。先固定 3bet 尺寸，再比較平跟、小 4bet 和全下。'},
  {key:'cutoff-return-ten',route:'icm',list:cutoffReturn,
    name:'CO 開到 2bb，大盲加回來了',summary:'先分清楚大盲推滿和留後手，再看 CO 的防守。換成大盲只剩 15bb 時，接全下的比例下降，實際跟注的組數為什麼幾乎沒變？'},
  {key:'approach-four-jacks',route:'icm',list:approachFour,
    name:'面對 4bet · 大盲還剩哪些牌？',summary:'沿著前一手回到大盲。從走到這一步的組數開始，找出哪些牌會接推，哪些只對小加注反擊。'},
  {key:'approach-five-ace-ten',route:'icm',list:approachFive,
    name:'面對 5bet · 已經放了一半還能蓋嗎？',summary:'同一手 ATo 從剩 25% 追到 18%。把接推價格、攤牌權益和出局成本分開，再數一次哪些牌會蓋。'},
  {key:'pko-cover',route:'pko',list:payout,
    name:'獎金與賞金',summary:'同一手牌放到泡沫、決賽桌和 PKO，誰能讓誰棄牌？'},
  {key:'bounty-lj-width',route:'pko',list:bountyCourse,
    name:'PKO 賞金賽',summary:'固定非等碼與行動線。從開池到擠壓，找出加入賞金之後改變最大的手牌。'},
  {key:'ko-equal-start',route:'pko',list:equalKnockouts,
    name:'PKO 等碼對抗',summary:'200 人賽，從開賽的 100bb 看到剩 33 人的 20bb 和 30bb。拿同一手牌，拆開全下、平跟與小加注的價值。'},
  {key:'ko-button-coverage',route:'pko',list:[...knockoutPatterns,...knockoutCourse],
    name:'PKO 的泡沫與決賽桌',summary:'固定八家籌碼，從賽事前段看到決賽桌。把賞金賽和一般錦標賽的範圍放在一起看。'},
  {key:'bubble-clock',route:'icm',heading:'泡沫前後與三家攻防',list:[...bubble,...bubbleStrategy],
    name:'逼近泡沫',summary:'固定八個位置，對照千人賽 11 個階段。從 180、160、152 人的變化看誰的風險上升。'},
  {key:'return-even-fives',route:'icm',list:returnEven,
    name:'小盲推回來，30bb 怎麼接？',summary:'從 55、AKo 到 99 跟 AJo，先分清兩家誰要先決定，再看小盲直接推和小加後接推有什麼不同。'},
  {key:'third-cover-overlap',route:'icm',list:thirdCoverLessons,
    name:'泡沫期，小盲比 CO、BTN 和大盲都深',summary:'先看小盲對 CO 和 BTN 都推 8% 時，換掉了哪些牌。再跟著 ATo 和 KJs，看看能淘汰對手時，為什麼敢先推卻不想接推。'},
  {key:'third-eighteen-split',route:'icm',list:thirdEighteen,
    name:'剩 18% 的三家攻防 · 小盲加注以後',summary:'從 UTG 的 QQ 和 AKo 看起。換成大盲想一次，最後讓小盲從 36bb 變成 10bb，看誰能用 ATo 讓另一家蓋掉。'},
  {key:'third-stage-flats',route:'icm',list:thirdStageLessons,
    name:'從剩 250 人到剩 152 人，哪些牌先換打法？',summary:'先看 30bb 小盲拿 KQs 和 A3s，全下與平跟怎麼對調。再從大盲看一次同樣的加注，最後回到 CO，對照 9.9bb 和 10bb 兩個不同的決定。'},
  {key:'third-fourbet-cover',route:'icm',list:thirdFourbetLessons,
    name:'CO 4bet，按鈕位怎麼接？',summary:'固定 BTN 已經投入的籌碼，從 KQo、99、A4s 追到 AQo 和 A9s。看哪些牌碰到小 4bet 願意再推，遇到全下卻要棄。'},
  {key:'return-cover-refund',route:'icm',list:returnCover,
    name:'小盲與開池者，誰在接全下？',summary:'小盲蓋住開池者，先算退回多少籌碼。再把大盲放回牌局，看 99、AQo 和 KQo 如何回應。'},
  {key:'third-pko-jacks',route:'pko',list:thirdPkoLessons,
    name:'泡沫期的三家攻防，多一份賞金會改變什麼？',summary:'10bb 的小盲拿 JJ 都蓋，20bb 的 BTN 卻接得下 QJs。換到大盲還有 34bb 的那桌，看看加到 7bb 的範圍和身後的短碼，會怎麼影響 99 和 A5s 的選擇。'},
  {key:'late-lj',route:'icm',list:lateCourse,
    name:'過了泡沫之後',summary:'從 152 人一路到最後 8 人。固定全桌籌碼，追蹤同一手牌怎麼進出策略。'},
  {key:'ft-cover',route:'final',list:finalLessons,
    name:'決賽桌的對抗',summary:'把八家的籌碼固定，再比較同一手牌在 ChipEV 和決賽桌的打法。'},
  {key:'return-bounty-live',route:'pko',list:returnBounty,
    name:'多了賞金，接全下的範圍怎麼變？',summary:'大盲拿 88 多接、AQo 卻少接。再看 CO 拿不到賞金時，KQs 為什麼也換了打法。'},
  {key:'third-final-even-king',route:'final',list:thirdFinalEven,
    name:'決賽桌八人都拿 30bb，誰先承擔淘汰風險？',summary:'從 UTG 開到 2bb，看小盲為什麼把全下集中在 AK。接著換 CO 開池，先看大盲拿 AQo 的冷 4bet，再找出小盲加到 6bb 時，CO 為什麼推 TT 和 QQ，卻留下 JJ。'},
  {key:'third-final-near-nine',route:'final',list:thirdFinalLessons,
    name:'決賽桌上，誰會回擊小盲？',summary:'小盲拿 K9s 加注，能擋掉大盲和開池者的哪些牌？坐到 BTN 看 AJo 和 A3s 怎麼回應。最後加上賞金，看能淘汰兩家時 A4s 怎麼打。'},
  {key:'return-final-two-calls',route:'final',list:returnFinal,
    name:'決賽桌的接推順序',summary:'同一手 AQs，為什麼輪到 BB 全蓋、輪到 CO 卻全跟？再把短碼、4bet 和賞金放回來。'},
  {key:'third-final-short-button',route:'final',list:thirdFinalShort,
    name:'決賽桌上，小盲剩 10bb',summary:'BTN 小開時，小盲拿 KTo 對開池範圍還有一半勝率，為何寧可推 22？再往後看大盲爭的是哪一池，最後換到賞金賽，看 UTG 拿 A5s 怎麼接。'},
  {key:'coverage-seats',route:'final',heading:'換座位與碼量',list:coverageLessons,
    name:'誰的籌碼能淘汰誰',summary:'讓 40 組決賽桌各打三次。同樣的位置和籌碼，從 ChipEV 換成一般賽、再加上賞金，哪些手牌值得改打？'},
  {key:'rotation-lojack',route:'final',list:rotationLessons,
    name:'決賽桌換座位',summary:'讓同一批籌碼換個位子。先算兩家打光的代價，再回頭看自己怎麼開池，碰到全下時哪些牌還能跟。'},
  {key:'ft-size',route:'final',list:shortFinal,
    name:'決賽桌短碼',summary:'只剩 10、15 或 20bb，從直接推、接推到小 3bet 的分界，回頭看誰能淘汰誰。'},
  {key:'short-bounty-cover',route:'pko',list:shortBountyLessons,
    name:'短碼決賽桌的賞金',summary:'同一桌換成賞金賽，先看哪些人能互相淘汰，再從 Q3o、22 和 JTs 拆開看，哪些牌會換個尺寸，哪些才是真的多打了。'},
];

const exceptions=[
  {key:'edge-connectors',route:'edges',list:edges,
    name:'邊界與反例',summary:'偏離直覺的數字，哪些真的會改變決策？'},
];

export const collections=[
  {title:'翻前決策',topics:preflopTopics},
  {title:'翻牌與轉牌',topics:[familyTrack,...postflopTopics]},
  {title:'ICM 與賞金',topics:tournamentTopics},
  {title:'邊界與反例',topics:exceptions}
];

// These articles remain in the Markdown directory and at their original URLs.
export const archive={name:'實戰復盤',list:stories,summary:'回到當時的決策，看看哪個假設一改，整手牌就不一樣。'};
