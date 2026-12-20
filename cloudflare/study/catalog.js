import {foldChecksLesson} from './fold-checks-lesson.js';
import {bunchingLesson} from './bunching-lesson.js';
import {jamLessons} from './jam-lessons.js';
import {returnCover} from './return-cover.js';
import {returnBounty} from './return-bounty.js';
import {returnFinal} from './return-final.js';
import {returnEven} from './return-even.js';
import {thirdColdLessons} from './third-cold-lessons.js';
import {approachBoundaries} from './approach-boundaries.js';
import {approachShove} from './approach-shove.js';
import {approachLastTenth} from './approach-last-tenth.js';
import {thirdFourbetLessons} from './third-fourbet-lessons.js';
import {hijackCutoff} from './hijack-cutoff.js';
import {thirdStageLessons} from './third-stage-lessons.js';
import {thirdEighteen} from './third-eighteen.js';
import {thirdFinalLessons} from './third-final-lessons.js';
import {thirdFinalShort} from './third-final-short.js';
import {thirdFinalEven} from './third-final-even.js';
import {thirdPkoLessons} from './third-pko-lessons.js';
import {thirdShortLessons} from './third-short-lessons.js';
import {thirdCoverLessons} from './third-cover-lessons.js';
import {palettes} from './chart-color.js';
import {coreNotes} from './core-notes.js';
import {openNotes} from './open-notes.js';
import {responseNotes} from './response-notes.js';
import {flopNotes} from './flop-notes.js';
import {tournamentNotes} from './tournament-notes.js';
import {approachOpen} from './approach-open.js';
import {approachCover} from './approach-cover.js';
import {approachBlind} from './approach-blind.js';
import {approachShort} from './approach-short.js';
import {approachPatterns} from './approach-patterns.js';
import {approachEvenEarly} from './approach-even-early.js';
import {approachNearEarly} from './approach-near-early.js';
import {approachFarEarly} from './approach-far-early.js';
import {approachPlus} from './approach-plus.js';
import {approachLojack} from './approach-lojack.js';
import {approachHijack} from './approach-hijack.js';
import {approachEvenLate} from './approach-even-late.js';
import {approachNearLate} from './approach-near-late.js';
import {approachFarLate} from './approach-far-late.js';
import {approachBlindReturn} from './approach-blind-return.js';
import {approachBack} from './approach-back.js';
import {approachFive} from './approach-five.js';
import {cutoffReturn} from './cutoff-return.js';
import {approachFour} from './approach-four.js';
import {bubble} from './bubble.js';
import {bubbleStrategy} from './bubble-strategy.js';
import {coverageLessons} from './coverage-lessons.js';
import {rotationLessons} from './rotation-lessons.js';
import {finalLessons} from './final-lessons.js';
import {shortFinal} from './short-final.js';
import {shortBountyLessons} from './short-bounty-lessons.js';
import {cold} from './cold.js';
import {coldCourse} from './cold-course.js';
import {defense} from './defense.js';
import {depthCourse} from './depth-course.js';
import {contrasts} from './contrasts.js';
import {edges} from './edges.js';
import {suits} from './suits.js';
import {reraises} from "./reraises.js";
import {fourbet} from "./fourbet.js";
import {blindContinuations} from './blind-continuations.js';
import {deepReraises} from './deep-reraises.js';
import {threebetContinuations} from './threebet-continuations.js';
import {blinds} from "./blinds.js";
import {squeeze} from "./squeeze.js";
import {preflop} from './preflop.js';
import {postflop} from './postflop.js';
import {turnCourse} from './turn-course.js';
import {branchTurnWheel} from './branch-turn-wheel.js';
import {branchTurnSeven} from './branch-turn-seven.js';
import {branchTurnKings} from './branch-turn-kings.js';
import {branchTurnPaired} from './branch-turn-paired.js';
import {branchTurnLinks} from './branch-turn-links.js';
import {branchTurnSuits} from './branch-turn-suits.js';
import {branchTurnAce} from './branch-turn-ace.js';
import {branchTurnDraws} from './branch-turn-draws.js';
import {branchTurnMovement} from './branch-turn-movement.js';
import {kingTurnLessons} from './king-turn-lessons.js';
import {positionTurnLessons} from './position-turn-lessons.js';
import {limpTurnLessons} from './limp-turn-lessons.js';
import {hijackTurnLessons} from './hijack-turn-lessons.js';
import {depthTurnLessons} from './depth-turn-lessons.js';
import {blindTurnLessons} from './blind-turn-lessons.js';
import {fourTurnLessons} from './four-turn-lessons.js';
import {turnPriceDepth} from './turn-price-depth.js';
import {turnPriceSeats} from './turn-price-seats.js';
import {turnPriceBlinds} from './turn-price-blinds.js';
import {turnPriceReraised} from './turn-price-reraised.js';
import {textureCourse} from './texture-course.js';
import {lateCourse} from './late-course.js';
import {bountyCourse} from './bounty-course.js';
import {stories} from './stories.js';
import {payout} from './payout.js';
import {denial} from './denial.js';
import {smallBlind} from './small-blind.js';
import {familyLessons} from './family-lessons.js';
import {flopHjLessons} from './flop-hj-lessons.js';
import {flopFourLessons} from './flop-four-lessons.js';
import {flopBbLessons} from './flop-bb-lessons.js';
import {flopDepthLessons} from './flop-depth-lessons.js';
import {flopBlindLessons} from './flop-blind-lessons.js';
import {sameFlopLessons} from './same-flop-lessons.js';

import {equalKnockouts} from './knockout-equal.js';
import {knockoutPatterns} from './knockout-patterns.js';
import {knockoutCourse} from './knockout-course.js';
import {dealLessons} from './deal-lessons.js';
import {deepReplyLessons} from './deep-reply-lessons.js';
import {replyLessons} from './reply-lessons.js';
import {pairedResponseLessons} from './paired-response-lessons.js';
import {drawResponseLessons} from './draw-response-lessons.js';
import {leadResponseLessons} from './lead-response-lessons.js';
import {betBoundaryLessons} from './bet-boundary-lessons.js';
import {openBoundaryLessons} from './open-boundary-lessons.js';
import {threeBoundaryLessons} from './three-boundary-lessons.js';
import {fourBoundaryLessons} from './four-boundary-lessons.js';
import {suitlineLessons} from './suitline-lessons.js';
import {postrangeLessons} from './postrange-lessons.js';
import {equityCourse} from './equity-course.js';
import {reportCourse} from './report-course.js';
import {singleOpeningLessons} from './single-opening-lessons.js';
import {openingCourse} from './opening-course.js';
import {chapters,core,followUps} from './curriculum.js';
export {chapters,core};

export const openingTrack={name:'開池的碼量分界',list:openingCourse,summary:'先看 2 到 5bb 的推或蓋，再追到小加注回來的時候。一路看到 100bb，看哪些牌又換了打法。'};
export const familyTrack={name:'翻牌家族',summary:'逐組看牌面結構如何改變兩家範圍。',list:familyLessons};
const preflopTopics=[
  openingTrack,
  {name:'換一套開池尺寸',list:singleOpeningLessons,summary:'把小加注限制在一個尺寸，沿著 11 到 200bb 的等碼解，看看 KTs 什麼時候改推，哪些牌反而更想留下後手。'},
  {name:'翻前範圍',list:preflop,summary:'從第一個 open 開始，換位子、換籌碼，再把獎金和賞金放回來。'},
  {name:'碼量臨界點',list:depthCourse,summary:'固定一手牌，從只剩幾個大盲一路比較到深碼。'},
  {name:'平跟與再加注',list:reraises,summary:'選一手能跟的牌，看看它當 3bet bluff 犧牲多少，再回到開池者的角度。'},
  {name:'3bet 全下，哪幾手牌最難跟？',list:[...jamLessons,bunchingLesson,foldChecksLesson],summary:'跟著 CO 的 AJo 換位置、換深度，拆開對手的全下範圍，看哪一群牌會把跟注推過打平線。'},
  {name:'3bet 後的攻防',list:threebetContinuations,summary:'開池後碰到再加注，原本能跟的牌會去哪裡？換深度、換位置、換尺寸，找出哪些牌改跟、改推或乾脆棄牌。'},
  {name:'HJ 開池，CO 怎麼一路打到 4bet？',list:hijackCutoff,summary:'從 25bb 的 TT 開始，找出哪些高牌會被打掉。再用 KJs、AJo 和 99 換碼量，算一遍接推的價格與對方剩下的組合。'},
  {name:'短碼盲位防守',list:defense,summary:'從最小加注換成直接推，看看大盲和小盲各自要留下哪些牌。'},
  {name:'小盲對抗開池',list:smallBlind,summary:'同樣 30bb，從 UTG 換成 CO 開池。看阻擋效果、被跟的勝率與留給平跟的價值。'},
  {name:'小盲只剩 10bb，後面還有大盲',list:thirdShortLessons,summary:'先看 JTs 和 T9s 碰到不同位置開池，為什麼一手推、一手蓋。再從小盲加到 4bb 的範圍，回頭看泡沫期哪些牌敢先開池。'},
  {name:'組合與勝率剝奪',list:denial,summary:'找出自己真正打掉的牌。對照按組合加權的攤牌勝率，再看 solver 怎麼分配行動。'},
  {name:'盲注戰',list:blinds,summary:'從 SB 補盲與加注分岔，沿著大盲不同尺寸的反擊走到底。'},
  {name:'盲注戰的再加注',list:blindContinuations,summary:'小盲補盲再加注，大盲還能怎麼回應？從 JJ、同花連張到 AQ，看看哪一步該把籌碼放完。'},
  {name:'多人擠壓',list:squeeze,summary:'開池、平跟，第三家怎麼 squeeze？換到前兩家的位置想一次。'},
  {name:'4bet 和 5bet 之後',list:deepReraises,summary:'從 60bb 的 AQ 跟到 100bb 的再加注。先看誰願意接全下，再換到另一邊，算清楚加到 40bb 和直接推的差別。'},
  {name:'CO 和 BTN 都入池了，輪到兩個盲位',list:thirdColdLessons,summary:'先看小盲和大盲拿 TT 面對 3bet，為什麼一個蓋、一個推。回到 CO 的 4bet 範圍，再把 BTN 換成平跟，拆開小盲的擠壓範圍。'},
  {name:'第三家面對 3bet',list:[...cold,...coldCourse],summary:'還沒入池就有人再加注，跟進以後，最初開池的人會怎麼做？'},
];
const postflopTopics=[
  {name:'BTN 對 BB，從 20bb 打到 50bb',list:flopDepthLessons,summary:'翻牌一樣，籌碼變深後，跟著同一手牌看現在要收多少價值，還有哪些轉牌值得等。'},
  {name:'兩盲單挑，翻前換條路再看翻牌',list:flopBlindLessons,summary:'SB 補盲、BB 加注或 SB 自己開池。同樣是這兩個人，哪些強牌走到了翻牌？'},
  {name:'同一張翻牌，換一組對手',list:sameFlopLessons,summary:'先固定三張公牌，改變開池位置和翻前對抗。追蹤同一個花色組合，看看誰開始多下注，誰反而過牌。'},
  {name:'輪到大盲，哪些牌想先打？',list:flopBbLessons,summary:'先看大盲平跟的成本，再拿一手真的會跟的牌，看翻牌對上前位、按鈕和小盲各想怎麼打。'},
  {name:'HJ 遇到 BTN，平跟和 3bet 差在哪？',list:flopHjLessons,summary:'兩個位置都不變。當 BTN 翻前從平跟換成加注，HJ 過牌還能代表哪些牌？'},
  {name:'80bb 的 4bet 底池，誰在位置上？',list:flopFourLessons,summary:'CO 和 LJ 都是翻前最後加注的人。換掉跟注者和翻後順序，從四分之一池的價格推到轉牌。'},
  {name:'翻後攻防',list:postflop,summary:'同一面牌，雙方各自帶了哪些牌進來？一路追到轉牌。'},
  {name:'花色與權益',list:suits,summary:'固定牌力，只換一張花色。看看原本擺在一起的牌為什麼突然分開。'},
  {name:'一手牌的勝率怎麼變',list:equityCourse,summary:'把同一手牌放進不同範圍。追蹤一次過牌、一次加注，看看哪一家的強牌被篩掉了。'},
  {name:'位置與主動權',list:contrasts,summary:'固定開池者，追到冷跟、3bet 與 4bet 之後，誰還有理由繼續打？'},
  {name:'從權益到行動',list:postrangeLessons,summary:'翻牌中了對子，該收價值還是保留攤牌？看同一手牌換個花色、底池或轉牌，哪些組合改變了雙方的決定。'},
  {name:'拆開花色追到轉牌',list:suitlineLessons,summary:'從頂對的加注拆到轉牌的取價。沿著同一組底牌，區分多了哪些勝張、擋掉哪些跟注，以及這手牌到底還剩多少。'},
  {name:'下注後，哪些牌會留下來',list:replyLessons,summary:'把對手的範圍分成棄牌、跟注和加注。看這一注能讓哪些牌放棄勝率，被跟以後還贏哪些牌，碰到加注又剩下多少機會。'},
  {name:'同一手牌，多打一些能趕走誰？',list:betBoundaryLessons,summary:'在 A64 拿 TT、在 J97 拿 QT，打大一點，對手多蓋哪些牌？再看被跟注或加注時，手上的勝率還剩多少。'},
  {name:'K72 彩虹面，從開池到 4bet',list:[openBoundaryLessons[0],threeBoundaryLessons[0],fourBoundaryLessons[0]],summary:'固定 K♠️7🔷2❤️，先看誰拿高牌付錢。再把底池換大，追到 QQ 碰上加注還能贏誰。'},
  {name:'QQ6 雙紅心，從開池到 4bet',list:[openBoundaryLessons[1],threeBoundaryLessons[1],fourBoundaryLessons[1]],summary:'Q❤️Q🔷6❤️ 上，紅心放在哪一張才有利？從大盲的 A 高，一路看 AK 面對全下的跟注門檻。'},
  {name:'小注碰上成對面與單色面',list:pairedResponseLessons,summary:'大盲面對同樣兩成池的小注，為什麼在 J88 上更常加注，也更常棄牌？再換到三張黑桃，拆開兩個一模一樣的跟注率。'},
  {name:'加注大小透露了什麼',list:drawResponseLessons,summary:'先看 A64 的兩對怎麼抗衡大注，再看 J97 上的 AJ 被加多大還有勝率。最後替兩頭順換一張紅心，觀察大盲願意投入多少籌碼。'},
  {name:'765 上誰先下注，另一家怎麼接？',list:leadResponseLessons,summary:'大盲拿小順先打，BTN 的加注裡有哪些牌？看完 20bb 直接推和 K 高跟注的條件，再換大盲過牌，觀察 BTN 多打 1.25bb 會讓哪些牌改變打法。'},
  {name:'80bb 4bet 底池，從小注到全下',list:deepReplyLessons,summary:'從 CO 和 BTN、LJ 和小盲兩條線出發。回到 A 高面和三連面，算出哪幾手牌能打第二槍，哪幾手能接轉牌的全下。'},
  {name:'兩家範圍怎麼配成一副牌',list:dealLessons,summary:'從兩家的平均勝率加起來有 108% 開始。把範圍拆成實際花色，扣掉不可能同時發出的牌，再看哪一家的強牌多、哪一家的勝率被高估。'},
  {name:'同一組翻牌，換個位置',list:textureCourse,summary:'從兩盲到前位交手，先還原翻前的組合，再對照 SRP、3bet 和 4bet 底池裡的下注頻率。'},
  {name:'跨碼量讀翻牌報表',list:reportCourse,summary:'固定位置和牌面家族，對照不同深度的範圍與下注。從盲注戰看到 4bet 底池。'},
  {name:'4bet 底池',list:fourbet,summary:'在還有後手的 4bet pot，追到兩家各自帶了什麼牌走到 Turn。'},
  {name:'轉牌的分岔',list:turnCourse,summary:'先看翻牌的行動篩掉哪些牌，再追到下一張牌。比較阻擋、攤牌價值與下注尺寸。'},
  {name:'A62，轉牌為什麼突然換大盲主動打？',list:branchTurnWheel,summary:'跟過 3.15bb，再看 6☘️、4❤️、K🔷 和 9☘️。從整體權益相近的兩張轉牌，拆出兩家最強的那一段。'},
  {name:'765，領打以後誰還有順子？',list:branchTurnSeven,summary:'大盲先打 1.9bb。換一張高牌、成對或同花，再看一對是該收錢、保護，還是等河牌。'},
  {name:'手裡哪張牌還有用？',list:branchTurnKings,summary:'從四張 K 只剩踢腳可比，到 K72 上兩對的價值被公牌取代，最後驗算 T8 的超池下注。'},
  {name:'公牌兩對，葫蘆也有大小之分',list:branchTurnPaired,summary:'QQ6 和 J88 都轉出第二對時，大盲都想先打。把大、小葫蘆分開，才能看出下注大小為什麼不同。'},
  {name:'T87 和 J97，順子能吃下整個底池嗎？',list:branchTurnLinks,summary:'比較低順、高順和平分的機會。抬高一張轉牌，再看哪一邊願意主動放錢。'},
  {name:'K 高面，擋住了誰的同花？',list:branchTurnSuits,summary:'K72 四張黑桃上，兩手最大同花卻選擇不同的下注大小。換到 KT5，看看紅心和一對 5 如何影響第二槍。'},
  {name:'A64，同一手 6❤️5❤️ 成花或成三條',list:branchTurnAce,summary:'從大盲的第一筆下注一路讀到按鈕的選擇。最後用一手同花順，檢查極少走到的分支能相信多少。'},
  {name:'J53 和 973，強牌為什麼想多等一街？',list:branchTurnDraws,summary:'先比較暗三條和超對，再換紅心與順子到達的轉牌，找出能繼續收錢的對象。'},
  {name:'下注率差不多，手牌都打得一樣嗎？',list:branchTurnMovement,summary:'逐組固定花色與比重，對照中對、順子、頂對與詐唬。看清兩手牌反向改變時，整體數字會藏住什麼。'},
  {name:'20、30、50bb，轉牌還要付多少？',list:depthTurnLessons,summary:'同樣拿 K 高，算完底池賠率，還得想哪些河牌能攤牌。再換成 765，看翻牌雙過或有人先打，分別留下什麼牌。'},
  {name:'兩盲的轉牌攻防',list:blindTurnLessons,summary:'先看盲戰裡兩個翻牌尺寸怎麼改變 K9 的價值，再到大盲 3bet 的底池，比較 JJ 和 AA 誰更急著全下。'},
  {name:'80bb 4bet 底池，轉牌只剩一個決定嗎？',list:fourTurnLessons,summary:'拿到暗三條，現在收價值或留到河牌？看翻牌的過牌如何改變轉牌尺寸，再比較只有一張梅花之差的 QQ。'},
  {name:'大盲跟到轉牌，先看是誰開池',list:positionTurnLessons,summary:'把開池者從 LJ 換成 BTN，看看同樣拿到 65、Q4，第二槍要不要繼續，哪張花色才有用。'},
  {name:'小盲補到 1bb 之後',list:limpTurnLessons,summary:'從大盲過牌和加注隔離兩條路，比較內聽順、口袋對和已經成順的牌，誰會希望轉牌打大。'},
  {name:'HJ 開池，BTN 跟注或 3bet',list:hijackTurnLessons,summary:'比較兩個底池的翻牌過牌範圍。轉牌領推代表哪些牌，為什麼連 K 高同花也可能跟著過？'},
  {name:'K72 上的過牌與跟注',list:kingTurnLessons,summary:'先固定轉牌，再比較彩虹和單色翻牌。從聽順、暗三條和中對看哪些牌想打大，哪些希望留到河牌。'},
  {name:'轉牌下注後，不同碼量怎麼回應？',list:turnPriceDepth,summary:'固定手牌，看下注後哪些牌留下來。從弱 A 的價值到 AA 被推回來，同一個尺寸在不同深度會碰到哪些牌？'},
  {name:'轉牌的第二槍，換個對手還能跟嗎？',list:turnPriceSeats,summary:'從一對 7 開始，換位置、花色和下注大小。逐手算出擋掉的跟注與詐唬，再看剩下的河牌。'},
  {name:'兩盲在轉牌怎麼選尺寸？',list:turnPriceBlinds,summary:'比較小盲開池、補盲和大盲隔離。從半池看到超池，分清楚一手牌有多常打，以及它在下注範圍裡占多少。'},
  {name:'30bb 打 3bet 底池，轉牌能打光嗎？',list:turnPriceReraised,summary:'翻牌誰先打，會改變轉牌願意推的組合。拿 AA 面對不同位置的全下，再看 T9、Q9 和 TT 怎麼選。'},
];
const tournamentTopics=[
  {name:'從 ChipEV 到剩 25% · 等碼開池',list:approachOpen,summary:'把 30bb 的八個位置固定，從剩 250 人追到剩 152 人。先看 UTG，再把同一手牌帶到 HJ 和 BTN。'},
  {name:'大盲防守 · 越靠近泡沫越緊嗎？',list:approachBlind,summary:'先看平跟的邊界，再換開池者，最後用盲注戰驗證。'},
  {name:'非等碼 · 誰能讓對手冒出局風險？',list:approachCover,summary:'從剩 25% 的 38bb HJ 開始。換成 22bb 的 UTG 和 24bb 的 CO 開池，再回到大盲看誰能推。'},
  {name:'短碼盲位 · 10bb、15bb 的全下與接推',list:approachShort,summary:'BTN 蓋住兩盲，大盲能淘汰小盲。比較同一手牌在 ChipEV、剩 25% 和泡沫前的去向。'},
  {name:'剩 25% 時，哪些防守調整可以一起學？',list:approachPatterns,summary:'同樣面對 2bb 開池，先把 63 組防守放在一起看。再從小盲的 ATo 開始，拆開平跟、小 3bet 和全下，最後找出整體頻率看不出的換牌。'},
  {name:'全桌 30bb 對 UTG · 哪些牌值得進去？',list:approachEvenEarly,summary:'從 UTG+1 的 KQ 到小盲的 ATo，先看身後有幾家，再比較平跟和加注各自想遇到的牌。'},
  {name:'非等碼對 UTG · 誰承擔出局風險？',list:approachNearEarly,summary:'把 HJ 的 3bet 攤開看。加注頻率幾乎不動，K2s、K3s 和 KJs 卻在交換位置。'},
  {name:'盲位短碼對 UTG · 有人只剩 10bb',list:approachFarEarly,summary:'從 KJs 的兩個座位一路看到小盲推 ATo。被跟注時，把贏、輸和平分底池分開算。'},
  {name:'UTG+1 開池 · 從 LJ 一路看到小盲',list:approachPlus,summary:'同樣拿 TT 面對 2bb，剩 18% 的三張桌分別偏向跟、蓋、加。換成 HJ 的 A9s，再查開池位置怎麼改變阻擋效果。'},
  {name:'LJ 開池 · 看懂一手牌的逆向變化',list:approachLojack,summary:'從 HJ 的 KJo 開始。換到 BTN 看 AJo 為什麼逆著整體趨勢增加全下，再到小盲拆開 9.9bb 和 10bb。'},
  {name:'HJ 開池 · 一張踢腳能改變多少？',list:approachHijack,summary:'先看 CO 拿 KJs 時，少 1bb 對誰有影響。再看按鈕位的 K3s、小盲的 A6s，最後用 65s 和 JTs 比誰更容易被支配。'},
  {name:'全桌 30bb 對 CO、BTN · 開池變寬之後',list:approachEvenLate,summary:'先看 QJo 和 QJs 為什麼分開走，再換小盲，追蹤 KQ、口袋對和 98s 在五個階段的去向。'},
  {name:'非等碼對 CO、BTN · 後面還有誰？',list:approachNearLate,summary:'按鈕位跟了 JTs 還要過兩盲。換到小盲拿 K9o，再看加到 7bb 能讓哪些更好的牌棄掉。'},
  {name:'盲位短碼對 CO、BTN · 小盲只剩 10bb',list:approachFarLate,summary:'從按鈕位 77 的平跟開始，再看小盲拿 22、QJo 和 A2o 時，全下與小加注各能換到什麼。'},
  {name:'同一張桌，哪一手先改變打法？',list:approachBoundaries,summary:'從小盲的 AQs 到大盲的 K9o，固定手牌換位置，再看開池者多了哪些牌。'},
  {name:'CO 推到 20bb，誰還敢接？',list:approachShove,summary:'先從 CO 的 JTs 算全桌都棄牌的機率，再換到按鈕位和兩個盲位，看 88 接到什麼牌。'},
  {name:'小盲只差 0.1bb，誰還能再動？',list:approachLastTenth,summary:'10bb 小盲加到 9.9bb。從大盲的 AQo 開始，看到開池者要不要再放 7.9bb，把價格、位置和獎金壓力分開。'},
  {name:'小盲補盲或加注後，怎麼應付大盲反擊？',list:approachBlindReturn,summary:'從 TT 補盲再推，到 10bb 的 Q8s 接全下。先看大盲會把哪些牌拿去加注，再判斷小盲跟注能留住誰。'},
  {name:'開池遇到大盲 3bet · 怎麼一路調整？',list:approachBack,summary:'從 30bb 等碼換到非等碼。先固定 3bet 尺寸，再比較平跟、小 4bet 和全下。'},
  {name:'CO 開到 2bb，大盲加回來了',list:cutoffReturn,summary:'先分清楚大盲推滿和留後手，再看 CO 的防守。換成大盲只剩 15bb 時，接全下的比例下降，實際跟注的組數為什麼幾乎沒變？'},
  {name:'面對 4bet · 大盲還剩哪些牌？',list:approachFour,summary:'沿著前一手回到大盲。從走到這一步的組數開始，找出哪些牌會接推，哪些只對小加注反擊。'},
  {name:'面對 5bet · 已經放了一半還能蓋嗎？',list:approachFive,summary:'同一手 ATo 從剩 25% 追到 18%。把接推價格、攤牌權益和出局成本分開，再數一次哪些牌會蓋。'},
  {name:'獎金與賞金',list:payout,summary:'同一手牌放到泡沫、決賽桌和 PKO，誰能讓誰棄牌？'},
  {name:'PKO 賞金賽',list:bountyCourse,summary:'固定非等碼與行動線。從開池到擠壓，找出加入賞金之後改變最大的手牌。'},
  {name:'PKO 等碼對抗',list:equalKnockouts,summary:'200 人賽，從開賽的 100bb 看到剩 33 人的 20bb 和 30bb。拿同一手牌，拆開全下、平跟與小加注的價值。'},
  {name:'PKO 的泡沫與決賽桌',list:[...knockoutPatterns,...knockoutCourse],summary:'固定八家籌碼，從賽事前段看到決賽桌。把賞金賽和一般錦標賽的範圍放在一起看。'},
  {name:'逼近泡沫',list:[...bubble,...bubbleStrategy],summary:'固定八個位置，對照千人賽 11 個階段。從 180、160、152 人的變化看誰的風險上升。'},
  {name:'小盲推回來，30bb 怎麼接？',list:returnEven,summary:'從 55、AKo 到 99 跟 AJo，先分清兩家誰要先決定，再看小盲直接推和小加後接推有什麼不同。'},
  {name:'泡沫期，小盲比 CO、BTN 和大盲都深',list:thirdCoverLessons,summary:'先看小盲對 CO 和 BTN 都推 8% 時，換掉了哪些牌。再跟著 ATo 和 KJs，看看能淘汰對手時，為什麼敢先推卻不想接推。'},
  {name:'剩 18% 的三家攻防 · 小盲加注以後',list:thirdEighteen,summary:'從 UTG 的 QQ 和 AKo 看起。換成大盲想一次，最後讓小盲從 36bb 變成 10bb，看誰能用 ATo 讓另一家蓋掉。'},
  {name:'從剩 250 人到剩 152 人，哪些牌先換打法？',list:thirdStageLessons,summary:'先看 30bb 小盲拿 KQs 和 A3s，全下與平跟怎麼對調。再從大盲看一次同樣的加注，最後回到 CO，對照 9.9bb 和 10bb 兩個不同的決定。'},
  {name:'CO 4bet，按鈕位怎麼接？',list:thirdFourbetLessons,summary:'固定 BTN 已經投入的籌碼，從 KQo、99、A4s 追到 AQo 和 A9s。看哪些牌碰到小 4bet 願意再推，遇到全下卻要棄。'},
  {name:'小盲與開池者，誰在接全下？',list:returnCover,summary:'小盲蓋住開池者，先算退回多少籌碼。再把大盲放回牌局，看 99、AQo 和 KQo 如何回應。'},
  {name:'泡沫期的三家攻防，多一份賞金會改變什麼？',list:thirdPkoLessons,summary:'10bb 的小盲拿 JJ 都蓋，20bb 的 BTN 卻接得下 QJs。換到大盲還有 34bb 的那桌，看看加到 7bb 的範圍和身後的短碼，會怎麼影響 99 和 A5s 的選擇。'},
  {name:'過了泡沫之後',list:lateCourse,summary:'從 152 人一路到最後 8 人。固定全桌籌碼，追蹤同一手牌怎麼進出策略。'},
  {name:'決賽桌的對抗',list:finalLessons,summary:'把八家的籌碼固定，再比較同一手牌在 ChipEV 和決賽桌的打法。'},
  {name:'多了賞金，接全下的範圍怎麼變？',list:returnBounty,summary:'大盲拿 88 多接、AQo 卻少接。再看 CO 拿不到賞金時，KQs 為什麼也換了打法。'},
  {name:'決賽桌八人都拿 30bb，誰先承擔淘汰風險？',list:thirdFinalEven,summary:'從 UTG 開到 2bb，看小盲為什麼把全下集中在 AK。接著換 CO 開池，先看大盲拿 AQo 的冷 4bet，再找出小盲加到 6bb 時，CO 為什麼推 TT 和 QQ，卻留下 JJ。'},
  {name:'決賽桌上，誰會回擊小盲？',list:thirdFinalLessons,summary:'小盲拿 K9s 加注，能擋掉大盲和開池者的哪些牌？坐到 BTN 看 AJo 和 A3s 怎麼回應。最後加上賞金，看能淘汰兩家時 A4s 怎麼打。'},
  {name:'決賽桌的接推順序',list:returnFinal,summary:'同一手 AQs，為什麼輪到 BB 全蓋、輪到 CO 卻全跟？再把短碼、4bet 和賞金放回來。'},
  {name:'決賽桌上，小盲剩 10bb',list:thirdFinalShort,summary:'BTN 小開時，小盲拿 KTo 對開池範圍還有一半勝率，為何寧可推 22？再往後看大盲爭的是哪一池，最後換到賞金賽，看 UTG 拿 A5s 怎麼接。'},
  {name:'誰的籌碼能淘汰誰',list:coverageLessons,summary:'讓 40 組決賽桌各打三次。同樣的位置和籌碼，從 ChipEV 換成一般賽、再加上賞金，哪些手牌值得改打？'},
  {name:'決賽桌換座位',list:rotationLessons,summary:'讓同一批籌碼換個位子。先算兩家打光的代價，再回頭看自己怎麼開池，碰到全下時哪些牌還能跟。'},
  {name:'決賽桌短碼',list:shortFinal,summary:'只剩 10、15 或 20bb，從直接推、接推到小 3bet 的分界，回頭看誰能淘汰誰。'},
  {name:'短碼決賽桌的賞金',list:shortBountyLessons,summary:'同一桌換成賞金賽，先看哪些人能互相淘汰，再從 Q3o、22 和 JTs 拆開看，哪些牌會換個尺寸，哪些才是真的多打了。'},
];
const exceptions=[
  {name:'邊界與反例',list:edges,summary:'偏離直覺的數字，哪些真的會改變決策？'},
];
export const tracks=[
  ...preflopTopics,...postflopTopics,...tournamentTopics,...exceptions,
  {name:'實戰復盤',list:stories,summary:'回到當時的決策，看看哪個假設一改，整手牌就不一樣。'},
];
export const lessons=tracks.flatMap(t=>t.list);
export const collections=[
  {title:'翻前決策',topics:preflopTopics},
  {title:'翻牌與轉牌',topics:[familyTrack,...postflopTopics]},
  {title:'ICM 與賞金',topics:tournamentTopics},
  {title:'邊界與反例',topics:exceptions}
];
export const library=[...core,...lessons,...familyLessons];
const notes={...coreNotes,...openNotes,...responseNotes,...flopNotes,...tournamentNotes};
for(const lesson of library){
  let index=0;
  for(const section of lesson.sections){
    const {chart}=section;
    if(!chart||chart.insight)continue;
    const colors=lesson.family?'raise':palettes[lesson.id]?.[index];
    section.chart={...chart,colors,insight:notes[lesson.id][index++]};
  }
}

export function neighbors(lesson){
  const required=!!lesson.topic;
  const chapter=(required?chapters:[...tracks,familyTrack]).find(c=>c.list.includes(lesson));
  const list=required?core:chapter.list;
  const i=list.indexOf(lesson);
  return {
    number:i+1,previous:list[i-1],next:list[i+1],chapter,
    related:(followUps[lesson.topic]||[]).map(id=>library.find(l=>l.id===id)),
  };
}
