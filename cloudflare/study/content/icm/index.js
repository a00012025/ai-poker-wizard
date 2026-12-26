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
import {bubbleStrategy} from './bubble-strategy.js';
import {bubbleUtg} from './bubble-utg.js';
import {bubbleMiddle} from './bubble-middle.js';
import {bubbleSmall} from './bubble-small.js';
import {bubble} from './bubble.js';
import {cutoffReturn} from './cutoff-return.js';
import {lateCourse} from './late-course.js';
import {returnCover} from './return-cover.js';
import {returnEven} from './return-even.js';
import {thirdCoverLessons} from './third-cover-lessons.js';
import {thirdEarly} from './third-early.js';
import {thirdEighteen} from './third-eighteen.js';
import {thirdFourbetLessons} from './third-fourbet-lessons.js';
import {thirdStageLessons} from './third-stage-lessons.js';

export const route={key:'icm',label:'ICM',hint:'從 Chip EV 到泡沫前',art:'time',
  title:'越接近泡沫，誰先收緊？',intro:'全桌 30bb。點選千人賽的剩餘比例，對照 UTG 拿 A9o 的開池策略。',
  start:'開池與盲位',clock:{track:'equal',spot:'UTG',hand:'A9o',metric:'raise'}};

export const approach=[
  {key:'approach-open-ace',list:approachOpen,
    name:'從 Chip EV 到剩 25% · 對稱碼量開池',summary:'把 30bb 的八個位置固定，從剩 250 人追到剩 152 人。先看 UTG，再把同一手牌帶到 HJ 和 BTN。'},
  {key:'approach-blind-nine',list:approachBlind,
    name:'大盲防守 · 越靠近泡沫越緊嗎？',summary:'先看平跟的邊界，再換開池方，最後用BvB驗證。'},
  {key:'approach-cover-hijack',list:approachCover,
    name:'非對稱碼量 · 誰能讓對手冒出局風險？',summary:'從剩 25% 的 38bb HJ 開始。換成 22bb 的 UTG 和 24bb 的 CO 開池，再回到大盲看誰能推。'},
  {key:'approach-short-sb',list:approachShort,
    name:'短碼盲位 · 10bb、15bb 的全下與跟注全下',summary:'BTN cover 兩盲，大盲能淘汰小盲。比較同一手牌在 Chip EV、剩 25% 和泡沫前的去向。'},
  {key:'approach-patterns-quarter',heading:'面對 2bb 開池',list:approachPatterns,
    name:'剩 25% 時，哪些防守調整可以一起學？',summary:'同樣面對 2bb 開池，先把 63 組防守放在一起看。再從小盲的 ATo 開始，拆開平跟、非全下 3bet 和全下，最後找出整體頻率看不出的換牌。'},
  {key:'approach-even-early-queen',list:approachEvenEarly,
    name:'全桌 30bb 對 UTG · 哪些牌值得進去？',summary:'從 UTG+1 的 KQ 到小盲的 ATo，先看身後有幾家，再比較平跟和加注各自想遇到的牌。'},
  {key:'approach-near-early-jacks',list:approachNearEarly,
    name:'非對稱碼量對 UTG · 誰承擔出局風險？',summary:'把 HJ 的 3bet 攤開看。加注頻率幾乎不動，K2s、K3s 和 KJs 卻在交換位置。'},
  {key:'approach-far-early-cover',list:approachFarEarly,
    name:'盲位短碼對 UTG · 有人只剩 10bb',summary:'從 KJs 的兩個座位一路看到小盲推 ATo。被跟注時，把贏、輸和平分底池分開算。'},
  {key:'approach-plus-lj',list:approachPlus,
    name:'UTG+1 開池 · 從 LJ 一路看到小盲',summary:'同樣拿 TT 面對 2bb，剩 18% 的三張桌分別偏向跟、蓋、加。換成 HJ 的 A9s，再查開池位置怎麼改變阻擋效應。'},
  {key:'approach-lojack-hijack',list:approachLojack,
    name:'LJ 開池 · 看懂一手牌的逆向變化',summary:'從 HJ 的 KJo 開始。換到 BTN 看 AJo 為什麼逆著整體趨勢增加全下，再到小盲拆開 9.9bb 和 10bb。'},
  {key:'approach-hijack-cutoff',list:approachHijack,
    name:'HJ 開池 · 一張踢腳能改變多少？',summary:'先看 CO 拿 KJs 時，少 1bb 對誰有影響。再看 BTN 的 K3s、小盲的 A6s，最後用 65s 和 JTs 比誰更容易被壓制。'},
  {key:'approach-even-late-queen-jack',list:approachEvenLate,
    name:'全桌 30bb 對 CO、BTN · 開池變寬之後',summary:'先看 QJo 和 QJs 為什麼分開走，再換小盲，追蹤 KQ、口袋對和 98s 在五個階段的去向。'},
  {key:'approach-near-late-button',list:approachNearLate,
    name:'非對稱碼量對 CO、BTN · 後面還有誰？',summary:'BTN 跟了 JTs 還要過兩盲。換到小盲拿 K9o，再看加到 7bb 能讓哪些更好的牌棄掉。'},
  {key:'approach-far-late-flat',list:approachFarLate,
    name:'盲位短碼對 CO、BTN · 小盲只剩 10bb',summary:'從 BTN 77 的平跟開始，再看小盲拿 22、QJo 和 A2o 時，全下與小加注各能換到什麼。'},
  {key:'approach-boundaries-aq',list:approachBoundaries,
    name:'同一張桌，哪一手先改變打法？',summary:'從小盲的 AQs 到大盲的 K9o，固定手牌換位置，再看開池方多了哪些牌。'},
  {key:'approach-shove-pressure',heading:'全下、只留 0.1bb 與小盲再決策',list:approachShove,
    name:'CO 推到 20bb，誰還敢跟注？',summary:'先從 CO 的 JTs 算全桌都棄牌的機率，再換到 BTN 和兩個盲位，看 88 跟注後會碰到哪些牌。'},
  {key:'approach-last-tenth-aq',list:approachLastTenth,
    name:'小盲只差 0.1bb，誰還能再動？',summary:'10bb 小盲加到 9.9bb。從大盲的 AQo 開始，看到開池方要不要再放 7.9bb，把價格、位置和獎金壓力分開。'},
  {key:'approach-blind-return-tens',list:approachBlindReturn,
    name:'小盲 limp 或加注後，怎麼應付大盲反擊？',summary:'從 TT limp-jam，到 10bb 的 Q8s 跟注全下。先看大盲會把哪些牌拿去加注，再判斷小盲跟注能留住誰。'},
  {key:'approach-back-connectors',heading:'從 3bet 追到 5bet',list:approachBack,
    name:'開池遇到大盲 3bet · 怎麼一路調整？',summary:'從 30bb 對稱碼量換到非對稱碼量。先固定 3bet 尺寸，再比較平跟、小 4bet 和全下。'},
  {key:'bubble-utg-small',list:[...bubbleUtg,...bubbleMiddle,...bubbleSmall],
    name:'大盲 15bb，從 UTG 一路換到 HJ',summary:'千人賽剩 250、180、160 和 152 人。固定這桌的八個碼量，從大盲的 3bet 拆到開池方的 4bet，再對照 15bb 直接推和小加注各自在攻擊哪些牌。'},
  {key:'cutoff-return-ten',list:cutoffReturn,
    name:'CO 開到 2bb，大盲加回來了',summary:'先分清楚大盲全下和留後手，再看 CO 的防守。換成大盲只剩 15bb 時，跟注全下的比例下降，實際跟注的組數為什麼幾乎沒變？'},
  {key:'approach-four-jacks',list:approachFour,
    name:'面對 4bet · 大盲還剩哪些牌？',summary:'沿著前一手回到大盲。從走到這一步的組數開始，找出哪些牌會跟注全下，哪些只對小加注反擊。'},
  {key:'approach-five-ace-ten',list:approachFive,
    name:'面對 5bet · 已經放了一半還能蓋嗎？',summary:'同一手 ATo 從剩 25% 追到 18%。把跟注全下價格、攤牌權益和出局成本分開，再數一次哪些牌會蓋。'},
];

export const bubblePlay=[
  {key:'bubble-clock',heading:'泡沫前後與三家攻防',list:[...bubble,...bubbleStrategy],
    name:'逼近泡沫',summary:'沿著千人賽 11 個階段看打光的代價。對照剩 25%、18%、16%、15.2% 的開池和防守，看看誰能把誰淘汰。'},
  {key:'return-even-fives',list:returnEven,
    name:'小盲推回來，30bb 怎麼回應？',summary:'從 55、AKo 到 99 跟 AJo，先分清兩家誰要先決定，再看小盲直接推和小加後跟注全下有什麼不同。'},
  {key:'third-cover-overlap',list:thirdCoverLessons,
    name:'泡沫期，小盲比 CO、BTN 和大盲都深',summary:'先看小盲對 CO 和 BTN 都推 8% 時，換掉了哪些牌。再跟著 ATo 和 KJs，看看能淘汰對手時，為什麼敢先推卻不想跟注全下。'},
  {key:'third-eighteen-split',list:thirdEighteen,
    name:'剩 18% 的三家攻防 · 小盲加注以後',summary:'從 UTG 的 QQ 和 AKo 看起。換成大盲想一次，最後讓小盲從 36bb 變成 10bb，看誰能用 ATo 讓另一家棄牌。'},
  {key:'third-stage-flats',list:thirdStageLessons,
    name:'從剩 250 人到剩 152 人，哪些牌先換打法？',summary:'先看 30bb 小盲拿 KQs 和 A3s，全下與平跟怎麼對調。再從大盲看一次同樣的加注，最後回到 CO，對照 9.9bb 和 10bb 兩個不同的決定。'},
  {key:'third-early-wheel',list:thirdEarly,
    name:'從前位到中位，泡沫期三家怎麼互相牽制？',summary:'小盲推 10bb，大盲手上有 AQo，前面還有人沒表態。先看誰能淘汰誰，再從手上的兩張牌算起，哪些強牌還可能留在對手手上。'},
  {key:'third-fourbet-cover',list:thirdFourbetLessons,
    name:'CO 4bet，BTN 怎麼回應？',summary:'固定 BTN 已經投入的籌碼，從 KQo、99、A4s 追到 AQo 和 A9s。看哪些牌碰到小 4bet 願意再推，遇到全下卻要棄。'},
  {key:'return-cover-refund',list:returnCover,
    name:'小盲與開池方，誰在跟注全下？',summary:'小盲 cover 開池方，先算退回多少籌碼。再把大盲放回牌局，看 99、AQo 和 KQo 如何回應。'},
];

export const lateRounds=[
  {key:'late-lj',list:lateCourse,
    name:'過了泡沫之後',summary:'從剩 250 人一路到最後 8 人。固定全桌籌碼，看 UTG 的 ATo 跟 HJ 的 Q9o 為什麼在進錢圈後往相反方向調整。'},
];
