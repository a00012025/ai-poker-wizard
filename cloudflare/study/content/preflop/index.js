import {blindContinuations} from './blind-continuations.js';
import {limpShallow} from './limp-shallow.js';
import {limpSingle} from './limp-single.js';
import {kingQueen} from './limp-isolation.js';
import {smallAces} from './limp-aces.js';
import {limpMiddle,fours} from './limp-middle.js';
import {limpDeeper} from './limp-deeper.js';
import {limpDeepPrices} from './limp-deep-prices.js';
import {limpRare} from './limp-rare.js';
import {blinds} from './blinds.js';
import {bunchingLesson} from './bunching-lesson.js';
import {coldFieldComparisons} from './cold-field.js';
import {coldBetween} from './cold-between.js';
import {coldOpener} from './cold-opener.js';
import {coldFifty} from './cold-fifty.js';
import {coldFinal} from './cold-final.js';
import {coldForty} from './cold-forty.js';
import {coldFlat} from './cold-flat.js';
import {coldLateReplies} from './cold-late-replies.js';
import {coldReturns} from './cold-returns.js';
import {coldCourse} from './cold-course.js';
import {cold} from './cold.js';
import {deepReraises} from './deep-reraises.js';
import {defense} from './defense.js';
import {denial} from './denial.js';
import {depthCourse} from './depth-course.js';
import {foldChecksLesson} from './fold-checks-lesson.js';
import {hijackCutoff} from './hijack-cutoff.js';
import {jamLessons} from './jam-lessons.js';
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
import {thirdColdLessons} from './third-cold-lessons.js';
import {thirdShortLessons} from './third-short-lessons.js';
import {threebetContinuations} from './threebet-continuations.js';
import {utgBlindDecisions} from './utg-two-blinds.js';

export const route={key:'preflop',start:'開池範圍',label:'翻前',hint:'開池、跟注與反擊',art:'tree',
  title:'從開池一路打到 5bet',intro:'先看碼量怎麼改變開池範圍，再換到對手的位置，找出平跟、加注和全下的分界。'};

export const topics=[
  {key:'open-micro',list:openingCourse,
    name:'開池的碼量分界',summary:'先看 2 到 5bb 的推或棄牌，再追到小加注回來的時候。一路看到 100bb，看哪些牌又換了打法。'},
  {key:'single-king-ten',list:singleOpeningLessons,
    name:'換一套開池尺寸',summary:'把小加注限制在一個尺寸，沿著 11 到 200bb 的對稱碼量解，看看 KTs 什麼時候改推，哪些牌反而更想留下後手。'},
  {key:'first-in',list:preflop,
    name:'翻前範圍',summary:'從第一個 open 開始，換位子、換籌碼，再把獎金和賞金放回來。'},
  {key:'last-blinds',list:depthCourse,
    name:'碼量臨界點',summary:'固定一手牌，從只剩幾個大盲一路比較到深碼。'},
  {key:'utg-flat',heading:'有人開池之後',list:reraises,
    name:'平跟與再加注',summary:'選一手能跟的牌，看看它當 3bet bluff 犧牲多少，再回到開池方的角度。'},
  {key:'jam-jack',list:[...jamLessons,bunchingLesson,foldChecksLesson],
    name:'3bet 全下，哪幾手牌最難跟？',summary:'跟著 CO 的 AJo 換位置、換深度，拆開對手的全下範圍，看哪一群牌會把跟注推過打平線。'},
  {key:'jam-button-fours',list:buttonFolds,
    name:'六家棄牌如何改變跟注全下勝率？',summary:'30bb，BTN 開到 2bb，BB 推。從 44 算到 AJo，最後比較 QJs 和 T9s。看看大盲把 AQo 拿去小加，哪些手牌會改變跟棄。'},
  {key:'three-button-price',list:[...threebetContinuations,...utgBlindDecisions],
    name:'3bet 後的攻防',summary:'開池後碰到再加注，原本能跟的牌會去哪裡？換深度、換位置、換尺寸，找出哪些牌改跟、改推或乾脆棄牌。'},
  {key:'hj-co-tens',list:hijackCutoff,
    name:'HJ 開池，CO 怎麼一路打到 4bet？',summary:'從 25bb 的 TT 開始，找出哪些高牌會被打掉。再用 KJs、AJo 和 99 換碼量，算一遍跟注全下的價格與對方剩下的組合。'},
  {key:'defend-deuces',list:defense,
    name:'短碼盲位防守',summary:'從最小加注換成直接推，看看大盲和小盲各自要留下哪些牌。'},
  {key:'sb-aces',list:smallBlind,
    name:'小盲對抗開池',summary:'同樣 30bb，從 UTG 換成 CO 開池。看阻擋效應、被跟注時的勝率與留給平跟的價值。'},
  {key:'third-short-connectors',list:thirdShortLessons,
    name:'小盲只剩 10bb，後面還有大盲',summary:'先看 JTs 和 T9s 碰到不同位置開池，為什麼一手推、一手棄牌。再從小盲加到 4bb 的範圍，回頭看泡沫期哪些牌敢先開池。'},
  {key:'deny-ten',list:denial,
    name:'組合與勝率剝奪',summary:'找出自己真正打掉的牌。對照按組合加權的攤牌勝率，再看 solver 怎麼分配行動。'},
  {key:'blind-entry',heading:'盲戰與補盲',list:blinds,
    name:'BvB',summary:'從 SB limp 與加注分岔，沿著大盲不同尺寸的反擊走到底。'},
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
  {key:'squeeze-thirty-ak',list:squeezeThirty,
    name:'30bb 的 56 組擠壓對局',summary:'先找 AKs 跟 AKo 會分開打的原因。再固定同一手牌，輪流換開池、跟注和擠壓的位置，看哪些組合從跟注變成小加或全下。'},
  {key:'squeeze-thirty-five-ten',list:squeezeThirtyFive,
    name:'從 30bb 到 35bb，哪些牌反而更想推？',summary:'56 組位置裡，有 51 組的 squeeze jam 頻率下降。哪些情況下 T9s 反而更常推？再比較 KQs 和 55，看整體頻率相近時，哪些牌改變了打法。'},
  {key:'field-squeeze-ato',list:[...squeezePositions,...squeezeReplies,...squeezeDepths],
    name:'進階擠壓｜40 到 50bb，換位讀範圍',summary:'從 BTN 的 ATo 開始，固定兩個位置、換一個人，逐手比較平跟、小加和直接推。走到 50bb，換到對手的位置，看看你想趕走的牌真的會不會棄牌。'},
  {key:'deep-squeeze-exceptions',list:squeezeSixty,
    name:'擠壓到 60bb，誰還想全下？',summary:'先找全下反而變多的兩個盲位，再看 AQo 面對全下怎麼回應。看誰需要被打掉，誰手裡還有更好的平跟或小加。'},
  {key:'deep-squeeze-seats',list:squeezeEighty,
    name:'80bb，兩家入池以後怎麼選牌？',summary:'先看 QJs 從 LJ 到 BTN 多了幾組擠壓，再拆開 Q9s 和 J9s 的聽牌、A5o 的平跟和 99 對上大盲全下的價錢。'},
  {key:'hundred-squeeze-deuces',list:squeezeHundred,
    name:'100bb 擠壓，哪些牌值得再加一次？',summary:'從 22、88 到大盲的 72s，換座位找平跟和加注的分界。再拆開兩種 A5 和小盲罕見的 100bb 全下。'},
  {key:'deep-button-aq',heading:'4bet 與第三家面對 3bet',list:deepReraises,
    name:'4bet 和 5bet 之後',summary:'從 60bb 的 AQ 跟到 100bb 的再加注。先看誰願意跟注全下，再換到另一邊，算清楚加到 40bb 和直接推的差別。'},
  {key:'third-cold-blinds',list:thirdColdLessons,
    name:'CO 和 BTN 都入池了，輪到兩個盲位',summary:'先看小盲和大盲拿 TT 面對 3bet，為什麼一個棄牌、一個推。回到 CO 的 4bet 範圍，再把 BTN 換成平跟，拆開小盲的擠壓範圍。'},
  {key:'cold-kicker-cross',list:coldFieldComparisons,
    name:'前面兩家加注，第三家怎麼選？',summary:'從 CO 推 25bb 和 30bb 開始，找出讓 AQo 和 KQs 換順序的那幾組牌。'},
  {key:'cold-early-sixes',list:[...coldBetween,coldOpener],
    name:'第三家面對非全下 3bet',summary:'從 30bb 的 66 開始，換座位算平跟和全下的得失。到了 50bb，看看哪些牌值得先加到 15bb，哪些還是想推。'},
  {key:'cold-call-ace-king',list:[...coldReturns,...coldLateReplies],
    name:'25、30bb，第三家出手以後，回到前兩家的決定',summary:'從 UTG 的 AKo 算起，換到 BTN 推 KQs、55，看你能讓哪幾手牌棄牌。最後兩家都拿 AQo，試算大盲推多少會讓 CO 願意跟注。'},
  {key:'cold-forty-jacks',list:[...coldForty,...coldFlat],
    name:'40bb，第三家全下或平跟以後',summary:'LJ 拿 JJ 先決定，棄牌後輪到 CO。從 BTN 換到大盲推，看哪幾組口袋對讓 66 和 99 改變跟注順序。最後讓 BTN 冷跟，再替 LJ 算一次 22 和 AJs。'},
  {key:'cold-fifty-jacks',list:[...coldFifty,...coldFinal],
    name:'50bb，從第三家再加一次，到最後跟注全下',summary:'面對 15bb，先看 LJ 和 CO 的 JJ 怎麼分開打。換成兩盲加到 16bb，再看 CO 拿 A5s 或 TT 能推走哪些牌，最後誰會拿 AQs 跟注。'},
  {key:'three-jack',list:[...cold,...coldCourse],
    name:'第三家面對 3bet',summary:'還沒入池就有人再加注，跟進以後，最初開池的人會怎麼做？'},
];
