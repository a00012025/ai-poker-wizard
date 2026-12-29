import {blindContinuations} from './blind-continuations.js';
import {blindLastPrice} from './blind-last-price.js';
import {limpShallow} from './limp-shallow.js';
import {limpSingle} from './limp-single.js';
import {kingQueen} from './limp-isolation.js';
import {smallAces} from './limp-aces.js';
import {limpMiddle,fours} from './limp-middle.js';
import {limpDeeper} from './limp-deeper.js';
import {limpDeepPrices} from './limp-deep-prices.js';
import {limpRare} from './limp-rare.js';
import {blinds} from './blinds.js';
import {blindRarePrices} from './blind-rare-prices.js';
import {blindSmallAces} from './blind-small-aces.js';
import {bunchingLesson} from './bunching-lesson.js';
import {coldFieldComparisons} from './cold-field.js';
import {coldBetween} from './cold-between.js';
import {coldOpener} from './cold-opener.js';
import {coldFifty} from './cold-fifty.js';
import {coldFinal} from './cold-final.js';
import {coldForty} from './cold-forty.js';
import {coldFlat} from './cold-flat.js';
import {coldBigBlind} from './cold-bb.js';
import {coldLateReplies} from './cold-late-replies.js';
import {coldReturns} from './cold-returns.js';
import {coldCourse} from './cold-course.js';
import {cold} from './cold.js';
import {deepReraises} from './deep-reraises.js';
import {deepReplies} from './deep-reply-lessons.js';
import {deepBlindSizes} from './deep-reply-blind-sizes.js';
import {deepReplyCold} from './deep-reply-cold.js';
import {deepBehindGroup} from './deep-reply-behind.js';
import {deepFive} from './deep-five.js';
import {thirdConditionsGroups} from './third-conditions-groups.js';
import {movedFieldTopics} from './moved-field-topics.js';
import {movedSmallTwenty} from './moved-small-twenty.js';
import {movedSmallThirty} from './moved-small-thirty.js';
import {deepReturnTopics} from './deep-return-topics.js';
import {shortReturnTopics} from './short-return-topics.js';
import {shortPriceTopics} from './short-price-topics.js';
import {movedBlindLessons} from './moved-blind-study.js';
import {movedSmallForty} from './moved-small-forty.js';
import {movedBigGroups} from './moved-big-lessons.js';
import {defense} from './defense.js';
import {denial} from './denial.js';
import {depthCourse} from './depth-course.js';
import {foldChecksLesson} from './fold-checks-lesson.js';
import {hijackCutoff} from './hijack-cutoff.js';
import {jamLessons} from './jam-lessons.js';
import {jamEarlyUTG} from './jam-early-utg.js';
import {jamEarlyPairs} from './jam-early-pairs.js';
import {jamEarlyDeep} from './jam-early-deep.js';
import {jamSmallBlinds} from './jam-small-blinds.js';
import {jamSmallSeats} from './jam-small-seats.js';
import {jamSmallPairs} from './jam-small-pairs.js';
import {jamSmallAces} from './jam-small-aces.js';
import {jamSmallSeventeen} from './jam-small-seventeen.js';
import {buttonFolds} from './button-fold-lessons.js';
import {openingCourse} from './opening-course.js';
import {preflop} from './preflop.js';
import {reraises} from './reraises.js';
import {singleOpeningLessons} from './single-opening-lessons.js';
import {smallBlind} from './small-blind.js';
import {squeezeDepths} from './field-squeeze-depths.js';
import {squeezePositions} from './field-squeeze-positions.js';
import {squeezeReplies} from './field-squeeze-replies.js';
import {squeezeHundred} from './squeeze-hundred.js';
import {squeezeEighty} from './squeeze-eighty.js';
import {squeezeSixty} from './squeeze-sixty.js';
import {squeezeThirtyFive} from './squeeze-thirty-five.js';
import {squeezeThirty} from './squeeze-thirty.js';
import {squeeze} from './squeeze.js';
import {squeezeReturns} from './squeeze-return.js';
import {kingNine,aceFive,fiveFolds} from './squeeze-overcall.js';
import {kingsAfterSqueeze,nineEight} from './squeeze-six.js';
import {eights,pairPrice} from './squeeze-backjam.js';
import {squeezeThirdAction} from './squeeze-third-action.js';
import {squeezeAfterFlat} from './squeeze-after-flat.js';
import {squeezeSeventeen} from './squeeze-seventeen.js';
import {insideSqueezes} from './squeeze-inside.js';
import {cutoffFlats} from './squeeze-cutoff-flat.js';
import {squeezeBigTopics} from './squeeze-big-topics.js';
import {tinyCallGroups} from './tiny-call-lessons.js';
import {tinyBlinds} from './tiny-blinds-lessons.js';
import {squeezeSmallTopics} from './squeeze-small-topics.js';
import {rareResponses} from './moved-rare-lessons.js';
import {shortOpen} from './short-open.js';
import {tinyPriceTopics} from './tiny-price-topics.js';
import {blindTwo} from './blind-two-prices.js';
import {lastPriceTopics} from './last-price-topics.js';
import {shortShowdown} from './short-showdown.js';
import {shortFlat} from './short-flat.js';
import {deepFieldTopics} from './squeeze-deep-field-topics.js';
import {deepFiveReturn} from './deep-five-return.js';
import {singleLevelTopics} from './single-level-topics.js';
import {singleMovedTopics} from './single-moved-topics.js';
import {lojackFlats} from './squeeze-lojack.js';
import {squeezeMiddleTopics} from './squeeze-middle-topics.js';
import {afterQuarter} from './squeeze-quarter-after.js';
import {quarterClosing} from './squeeze-quarter-closing.js';
import {quarterBig} from './squeeze-quarter-big.js';
import {quarterOpener} from './squeeze-quarter-opener.js';
import {quarterEight} from './squeeze-quarter-eight.js';
import {quarterRepush} from './squeeze-quarter-repush.js';
import {quarterPaid} from './squeeze-quarter-paid.js';
import {quarterShowdown} from './squeeze-quarter-showdown.js';
import {squeezeQuarter} from './squeeze-quarter.js';
import {thirdColdLessons} from './third-cold-lessons.js';
import {thirdShortLessons} from './third-short-lessons.js';
import {threebetContinuations} from './threebet-continuations.js';
import {utgBlindDecisions} from './utg-two-blinds.js';

export const route={key:'preflop',start:'開池範圍',label:'翻前',hint:'開池、跟注與反擊',art:'tree',
  title:'從開池一路打到 5bet',intro:'先看碼量怎麼改變開池範圍，再換到對手的位置，找出平跟、加注和全下的分界。'};

export const topics=[
  {key:'open-micro',list:openingCourse,
    name:'開池的碼量分界',summary:'先看 2 到 5bb 的推或棄牌。到了 6bb，CO 可以開到 2bb，哪些牌真的會用？再一路看到 100bb，對照各位置的開池分界。'},
  {key:'short-open-twos',list:shortOpen,
    name:'剩不到 10bb，前位推哪些牌？',summary:'從 UTG+1 的 22 和 K9o 開始，算出沒人跟時贏了多少，真的被跟注又會虧多少。再換成同花連張和不同花的 Ax 找分界。'},
  {key:'single-king-ten',list:singleOpeningLessons,
    name:'換一套開池尺寸',summary:'每個位置只保留一個非全下的開池尺寸。從 11 到 200bb 的對稱碼量解，看 KTs 什麼時候直接推，哪些牌更想留後手。'},
  ...singleLevelTopics,
  ...singleMovedTopics,
  {key:'first-in',list:preflop,
    name:'翻前範圍',summary:'從第一個 open 開始，換位子、換籌碼，再把獎金和賞金放回來。'},
  {key:'last-blinds',list:depthCourse,
    name:'碼量臨界點',summary:'固定一手牌，從只剩幾個大盲一路比較到深碼。'},
  {key:'utg-flat',heading:'有人開池之後',list:reraises,
    name:'平跟與再加注',summary:'選一手能跟的牌，看看它當 3bet bluff 犧牲多少，再回到開池方的角度。'},
  ...movedFieldTopics,
  {key:'moved-rare-short-call',list:rareResponses,
    name:'開池者很少這樣推，跟注前要注意什麼？',summary:'先從 4bb 的 A8o 算退回的籌碼，再用三家與四家攤牌練習分池。遇到跟注率和 EV 對不上的牌，看看能從全下範圍讀出什麼。'},
  {key:'jam-jack',list:[...jamLessons,bunchingLesson,foldChecksLesson],
    name:'3bet 全下，哪幾手牌最難跟？',summary:'跟著 CO 的 AJo 換位置、換深度，拆開對手的全下範圍，看哪一群牌會把跟注推過打平線。'},
  {key:'jam-early-sixes',list:[...jamEarlyUTG,...jamEarlyPairs,...jamEarlyDeep],
    name:'前位開池，後面有人直接推',summary:'9 到 25bb，從 UTG 拿 66 遇到 LJ 全下開始，試著調整對手的推牌。換到 UTG+1 和 LJ，看 55、77、ATs 和 KQs 哪些值得跟。'},
  ...shortReturnTopics,
  ...deepReturnTopics,
  ...lastPriceTopics,
  {key:'jam-button-fours',list:buttonFolds,
    name:'六家棄牌如何改變跟注全下勝率？',summary:'30bb，BTN 開到 2bb，BB 推。從 44 算到 AJo，最後比較 QJs 和 T9s。大盲拿 AQo 改成加到 7.5bb，哪些牌就不夠跟他的全下了？'},
  {key:'three-button-price',list:[...threebetContinuations,...utgBlindDecisions],
    name:'3bet 後的攻防',summary:'開池後碰到再加注，原本能跟的牌會去哪裡？換深度、換位置、換尺寸，找出哪些牌改跟、改推或乾脆棄牌。'},
  {key:'hj-co-tens',list:hijackCutoff,
    name:'HJ 開池，CO 怎麼一路打到 4bet？',summary:'從 25bb 的 TT 開始，找出哪些高牌會被打掉。再用 KJs、AJo 和 99 換碼量，算一遍跟注全下的價格與對方剩下的組合。'},
  {key:'defend-deuces',list:defense,
    name:'短碼盲位防守',summary:'從最小加注換成直接推，看看大盲和小盲各自要留下哪些牌。'},
  ...movedBigGroups,
  ...tinyPriceTopics,
  ...tinyCallGroups,
  {key:'jam-small-eight',list:[...jamSmallBlinds,...jamSmallSeats,...jamSmallPairs,...jamSmallAces,...jamSmallSeventeen],
    name:'短碼遇到 LJ 或 HJ 直接推',summary:'從 4bb 大盲的 83s 算起，找出棄牌如何改變權益。再換到還有人沒行動的位置，看 44 和 A9 能跟到多深。'},
  {key:'tiny-blinds-queen',list:tinyBlinds,
    name:'2bb 到 9bb，兩盲該跟誰的全下？',summary:'4bb，CO 推和小盲跟的比例都是四成左右。CO 拿 Q8o 推，小盲卻棄牌。76s 剛好相反。換成前位或 BTN 推，再看剩幾個盲注時該改跟哪一手。'},
  ...shortPriceTopics,
  {key:'sb-aces',list:smallBlind,
    name:'小盲對抗開池',summary:'同樣 30bb，從 UTG 換成 CO 開池。看阻擋效應、被跟注時的勝率與留給平跟的價值。'},
  {key:'moved-small-suited-ten',list:movedSmallTwenty,
    name:'均碼 20bb，小盲看誰能跟到底',summary:'從大盲 4bb 和 16bb 的兩桌出發，算出小盲拿 ATs 和 44 跟注全下的價格。遇到 8bb 直接推，還要分清主池和邊池。'},
  {key:'moved-small-sevens',list:movedSmallThirty,
    name:'均碼 30bb，小盲要跟還是推？',summary:'固定兩盲為 26bb 和 17bb，從 UTG 的 2bb 開池一路看到 BTN 直接推。再換成小盲 10bb，比較大盲 15bb 和 45bb 時的平跟。'},
  {key:'moved-small-fifteen',list:movedSmallForty,
    name:'均碼 40bb，小盲與大盲誰能打光？',summary:'大盲固定 45bb，先看小盲的 ATs 和 KK 怎麼打。再把 16bb 換到前位，算小盲推到 34bb 時和誰另爭邊池。'},
  {key:'moved-blind-four',list:movedBlindLessons,
    name:'盲戰打得一樣深，誰蓋住誰有差嗎？',summary:'從有效 11bb 的 T4s 到 17bb 的 Q6s，把補盲、加注和直接推放在一起看。再從小盲很少用的尺寸，找出大盲跟注的邊界。'},
  {key:'third-short-connectors',list:thirdShortLessons,
    name:'小盲只剩 10bb，後面還有大盲',summary:'先看 JTs 和 T9s 碰到不同位置開池，為什麼一手推、一手棄牌。再從小盲加到 4bb 的範圍，回頭看泡沫期哪些牌敢先開池。'},
  {key:'deny-ten',list:denial,
    name:'組合與勝率剝奪',summary:'找出自己真正打掉的牌。對照按組合加權的攤牌勝率，再看 solver 怎麼分配行動。'},
  {key:'blind-entry',heading:'盲戰與補盲',list:[...blinds,...blindSmallAces,...blindRarePrices],
    name:'BvB',summary:'從 SB limp 與加注分岔，沿著大盲不同尺寸的反擊走到底。'},
  {key:'blind-two-deuces',list:blindTwo,
    name:'6bb 到 9bb，盲戰看到小盲開到 2bb',summary:'大盲 22 反推能打掉幾組牌？再看小盲自己拿 75s 和 J8s，先加注以後面對全下怎麼決定。'},
  {key:'blind-last-king',list:blindLastPrice,
    name:'盲戰遇到全下，哪些牌跟得起？',summary:'小盲拿 KJo，先補盲和先開到 3bb 差在哪裡？換到大盲，再算 AJo 遇到 4bet 全下和 87s 遇到短碼推的價格。'},
  {key:'blind-jacks',list:blindContinuations,
    name:'BvB的再加注',summary:'小盲 limp-raise，大盲還能怎麼回應？從 JJ、同花連張到 AQ，看看哪一步該把籌碼放完。'},
  {key:'limp-eight-price',list:limpShallow,
    name:'8 到 17bb，補盲遇上加注',summary:'先看 T9s 和 97o 面對大盲不同尺寸的選擇。再比兩桌同樣的價格，追到大盲最後會拿來跟注全下的牌。'},
  {key:'limp-three-way',list:[kingQueen,smallAces,fours],
    name:'20bb 起，隔離加注的尺寸變多了',summary:'從 KQs 面對三種尺寸開始，看大盲多加一級，哪些牌改推、改跟或棄牌。'},
  {key:'limp-single-fives',list:limpSingle,
    name:'30bb 盲戰，先把大盲的加注固定在 3bb',summary:'小盲再加到 8.25bb，大盲如何挑口袋對推回去？接著拿 A9o 交換座位，看跟注全下的門檻和對方的推牌。'},
  {key:'limp-ten-price',list:limpMiddle,
    name:'大盲加到 3.5bb 以後，還能再加幾次？',summary:'從 30 到 40bb，先把大盲面對 10bb 的 ATo 算清楚。接著換回小盲的位置，追到少見的 17bb 和 15bb。'},
  {key:'limp-fifty-jack',list:limpDeeper,
    name:'50、60bb 的同一手 AJo，換兩邊算一次',summary:'看完大盲推的理由，換回小盲算跟注成本。再追到 19bb 和 26bb，找出還有哪些牌願意打光。'},
  {key:'limp-six-half',list:[...limpDeepPrices,...limpRare],
    name:'80、100bb，從小盲補盲打到 40bb',summary:'先比較 AQo 面對兩次全下的跟注門檻，再把 34bb 和 40bb 的底池拆開。最後把大盲跟注的牌逐手加回來，檢查只剩幾百分之一組時會算錯多少。'},
  {key:'squeeze-depth',heading:'有人跟注後的 squeeze',list:squeeze,
    name:'多人擠壓',summary:'開池、平跟，第三家怎麼 squeeze？換到前兩家的位置想一次。'},
  {key:'squeeze-return-king-eight',list:[...squeezeReturns,kingNine,aceFive,fiveFolds,kingsAfterSqueeze,nineEight,eights,pairPrice],
    name:'被 squeeze 以後，還有誰能再加注？',summary:'從 BTN 拿 K8s 遇到大盲加到 6bb 開始。回頭看小盲最初平跟的牌，再算自己跟注要花多少。'},
  {key:'squeeze-third-nines',list:squeezeThirdAction,
    name:'小盲擠到 7.5bb，接下來誰推、誰跟？',summary:'30bb 拿 99，換個座位再決定要不要跟注全下。拿 55 算三人池翻中能贏多少，最後換到小盲，比較 A9o 和 ATo。'},
  {key:'squeeze-flat-king-queen',list:squeezeAfterFlat,
    name:'前面一人開池、一人平跟，換你坐第三家',summary:'從 BTN 的 KQo 開始，先數前兩家能同時拿到的牌。比對只算籌碼和泡沫期的跟注、加注與全下，最後回到決賽桌，找出拿大對子最值得多加一注的時機。'},
  {key:'squeeze-lojack-ace',list:lojackFlats,
    name:'LJ 跟注後，從 HJ 移到 BTN',summary:'前面一開一跟，拿 AQs 平跟越賺怎麼越少跟？算完身後拿到大牌的機率，再看 35bb 到 50bb 的加注選擇。'},
  {key:'squeeze-inside-nines',list:insideSqueezes,
    name:'前位開池，中間跟了誰？',summary:'固定前面一開一跟，從 30bb 的 99 學怎麼比較對手拿到大對子的機率，再看換到 BTN 和加深籌碼的差別。'},
  ...squeezeMiddleTopics,
  {key:'squeeze-cutoff-queen',list:cutoffFlats,
    name:'CO 跟了，50bb 的 suited broadway 要推嗎？',summary:'固定開池與跟注金額，從 QJs 碰到的兩段範圍開始。再把自己從 BTN 換到小盲，比較少一家在後面、翻後失去位置的差別。'},
  ...deepFieldTopics,
  ...squeezeSmallTopics,
  ...squeezeBigTopics,
  {key:'short-flat-fives',list:shortFlat,
    name:'只剩 8、9bb，前面已經一開一跟',summary:'多一個小盲跟進來，55 和 88 的調整為什麼相反？再從少見的平跟範圍，看看哪些數字適合拿到牌桌上用。'},
  {key:'short-showdown-over',list:shortShowdown,
    name:'三家打光，自己算一次攤牌權益',summary:'從 8bb 的 JTs 開始，依照開池、平跟和全下範圍重新發牌。再把棄牌的人拿走的牌一起算進去，哪些決定會改變？'},
  {key:'squeeze-quarter-price',list:[...squeezeQuarter,...afterQuarter,...quarterEight],
    name:'25bb，有人先跟，輪到誰來 squeeze？',summary:'同樣面對 2.1bb 開池和一家跟注，先算 CO、小盲和大盲看到的價格。再用 AJo、KQs 和 99 對照，哪一手適合直接全下？'},
  {key:'squeeze-quarter-last-nine',list:quarterShowdown,
    name:'25bb，身後還有一家能跟注全下',summary:'從 UTG 的 99 開始。單挑明明能賺近 1bb，為什麼大盲全下，等你把 HJ 的牌一起算進來，跟注只剩下打平？'},
  {key:'squeeze-quarter-ten-block',list:quarterRepush,
    name:'25bb，面對 squeeze，誰可以推回去？',summary:'拿 99 和 TT 放在大盲，先算你推了想打掉哪些牌。再換到 BTN 和小盲，看後面還有幾家能讓你打光。'},
  {key:'squeeze-quarter-paid-jacks',list:quarterPaid,
    name:'25bb，前面已經有人跟注全下',summary:'固定 UTG+1 拿 JJ，比較 CO 或小盲全下之後，跟注的人換了位置，你碰到更大的口袋對的機會差多少。'},
  {key:'squeeze-quarter-king-ten',list:quarterClosing,
    name:'25bb，做完 squeeze，誰的全下可以跟？',summary:'從 CO、小盲和大盲拿 KTs 開始。前位推或平跟的人推，價格可能一樣，會碰到的牌卻不同。'},
  {key:'squeeze-quarter-big-ace',list:[...quarterBig,...quarterOpener],
    name:'25bb，UTG 跟到 8.1bb，HJ 推回來',summary:'先換到大盲，看 HJ 哪些原本平跟的牌改成全下。再換到 UTG，看看大盲跟不跟，會讓 KQs 和 QQ 的處境差多少。'},
  {key:'squeeze-seventeen-king-queen',list:squeezeSeventeen,
    name:'17bb 和 20bb，BTN 跟了，換小盲決定',summary:'HJ 開到 2bb，先比 KQs 與 AJo 推或跟的差額，再看 44 和 55 為什麼分開打。到了 20bb，找出加到 6bb 的 AA 和小踢腳 A。'},
  {key:'squeeze-thirty-ak',list:squeezeThirty,
    name:'30bb 的 56 組擠壓對局',summary:'先比較 AKs 和 AKo 的打法，再固定手牌，分別改變開池、平跟和擠壓的位置。哪些牌從平跟改成擠壓，哪些會直接推？'},
  {key:'squeeze-thirty-five-ten',list:squeezeThirtyFive,
    name:'從 30bb 到 35bb，哪些牌反而更想推？',summary:'56 組位置裡，有 51 組的 squeeze jam 頻率下降。哪些情況下 T9s 反而更常推？再比較 KQs 和 55，看整體頻率相近時，哪些牌改變了打法。'},
  {key:'field-squeeze-ato',list:[...squeezePositions,...squeezeReplies,...squeezeDepths],
    name:'進階擠壓｜40 到 50bb，換位讀範圍',summary:'從 BTN 的 ATo 開始，每次只換一個位置，比較平跟、加注後留後手和直接推的 EV。到了 50bb，換到對手的位置，看看全下真的能打掉哪些牌。'},
  {key:'deep-squeeze-exceptions',list:squeezeSixty,
    name:'擠壓到 60bb，誰還想全下？',summary:'先找出盲位反而更常全下的兩組對局，再看 AQo 面對全下能不能跟。對照平跟和非全下擠壓的 EV，判斷哪些手牌值得推 60bb。'},
  {key:'deep-squeeze-seats',list:squeezeEighty,
    name:'80bb，兩家入池以後怎麼選牌？',summary:'先看 QJs 從 LJ 到 BTN 多了幾組擠壓，再拆開 Q9s 和 J9s 的聽牌、A5o 的平跟和 99 面對大盲全下時的跟注門檻。'},
  {key:'hundred-squeeze-deuces',list:squeezeHundred,
    name:'100bb 擠壓，哪些牌值得再加一次？',summary:'從 22、88 到大盲的 72s，換座位找平跟和加注的分界。再拆開兩種 A5 和小盲罕見的 100bb 全下。'},
  {key:'deep-button-aq',heading:'4bet 與第三家面對 3bet',list:deepReraises,
    name:'4bet 和 5bet 之後',summary:'從 60bb 的 AQ 跟到 100bb 的再加注。先看誰願意跟注全下，再換到另一邊，算清楚加到 40bb 和直接推的差別。'},
  {key:'deep-reply-ace-king',list:[...deepReplies,...deepBlindSizes],
    name:'3bet 之後，能不能跟注全下？',summary:'先比較 LJ 的 AK 和 BTN 的 66 在相同的跟注價格下怎麼打，再看 LJ 推回來時，AQs 和 AQo 分別能贏哪些牌。'},
  {key:'deep-five-aces',list:deepFive,
    name:'60bb 和 100bb，面對 4bet 要跟還是再加？',summary:'小盲先拿 AA 和 KK 比較加到 40bb 與全下。再坐到 CO 和 BTN，算清楚 JJ、AK 和 AQ 哪些該留下來打翻牌。'},
  {key:'deep-five-return-queens',list:deepFiveReturn,
    name:'小盲再加到 40bb 或直接全下，開池方怎麼回應？',summary:'先拿 TT 和 QQ 反查小盲的全下範圍，再比 BTN 的 AQo 和 AQs，最後讓 UTG+1 用 99 面對 60bb 和 100bb 全下。'},
  ...thirdConditionsGroups,
  {key:'third-cold-blinds',list:thirdColdLessons,
    name:'CO 和 BTN 都入池了，輪到兩個盲位',summary:'先看小盲和大盲拿 TT 面對 3bet，為什麼一個棄牌、一個推。回到 CO 的 4bet 範圍，再把 BTN 換成平跟，拆開小盲的擠壓範圍。'},
  {key:'cold-kicker-cross',list:coldFieldComparisons,
    name:'前面兩家加注，第三家怎麼選？',summary:'從 CO 推 25bb 和 30bb 開始，找出讓 AQo 和 KQs 換順序的那幾組牌。'},
  {key:'cold-bb-ace-jack',list:coldBigBlind,
    name:'大盲推 20bb，UTG 和小盲會怎麼跟？',summary:'先看 AJs 和 AQo 怎麼讓兩家棄牌，再算每一種攤牌。回頭比較 99、TT 和打平附近的 88。'},
  {key:'cold-early-sixes',list:[...coldBetween,coldOpener],
    name:'第三家面對非全下 3bet',summary:'從 30bb 的 66 開始，換座位算平跟和全下的得失。到了 50bb，看看哪些牌值得先加到 15bb，哪些還是想推。'},
  {key:'cold-call-ace-king',list:[...coldReturns,...coldLateReplies],
    name:'25、30bb，第三家出手以後，回到前兩家的決定',summary:'從 UTG 的 AKo 算起，換到 BTN 推 KQs、55，看你能讓哪幾手牌棄牌。最後兩家都拿 AQo，試算大盲推多少會讓 CO 願意跟注。'},
  {key:'cold-forty-jacks',list:[...coldForty,...coldFlat],
    name:'40bb，第三家全下或平跟以後',summary:'LJ 拿 JJ 先決定，棄牌後輪到 CO。從 BTN 換到大盲推，看哪幾組口袋對讓 66 和 99 改變跟注順序。最後讓 BTN 冷跟，再替 LJ 算一次 22 和 AJs。'},
  {key:'cold-fifty-jacks',list:[...coldFifty,...coldFinal],
    name:'50bb，從第三家再加一次，到最後跟注全下',summary:'面對 15bb，先看 LJ 和 CO 的 JJ 怎麼分開打。換成兩盲加到 16bb，再看 CO 拿 A5s 或 TT 能推走哪些牌，最後誰會拿 AQs 跟注。'},
  {key:'deep-reply-cold-tens',list:deepReplyCold,
    name:'80bb 和 100bb，兩盲怎麼面對 BTN 的 3bet？',summary:'HJ 開到 2.3bb，BTN 加到 8bb。先找大盲 TT 和 99 的分界，再用小盲的 A5s 和 AQo 數阻擋牌，最後比較兩種 AK 用哪個尺寸加注更賺。'},
  deepBehindGroup,
  {key:'three-jack',list:[...cold,...coldCourse],
    name:'第三家面對 3bet',summary:'還沒入池就有人再加注，跟進以後，最初開池的人會怎麼做？'},
];
