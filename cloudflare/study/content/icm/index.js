import {blindFieldTopics} from './blind-field-topics.js';
import {fieldDefenceTopics} from './field-defence-topics.js';
import {fieldReturnTopics} from './field-return-topics.js';
import {fieldColdTopics} from './field-cold-topics.js';
import {stageOpeningTopics} from './opening-stage-topics.js';
import {bubbleBlindReturn} from './bubble-blind-return.js';
import {bubbleEarly} from './bubble-early.js';
import {bubbleShortCo} from './bubble-short-co.js';
import {bubbleIsolation} from './bubble-isolation.js';
import {bubbleIsolationReturns} from './bubble-isolation-returns.js';
import {shortCutoff} from './bubble-covered.js';
import {bubbleButton} from './bubble-button.js';
import {bubbleButtonChip} from './bubble-button-chip.js';
import {bubbleButtonReplies} from './bubble-button-replies.js';
import {bubbleButtonSide} from './bubble-button-side.js';
import {bubbleButtonPrize} from './bubble-button-prize.js';
import {bubbleButtonCold} from './bubble-button-cold.js';
import {bubbleButtonMulti} from './bubble-button-multi.js';
import {bubbleBlindSwap} from './bubble-blind-swap.js';
import {blindReplies} from './bubble-blind-replies.js';
import {bubbleFourBlinds} from './bubble-four-blinds.js';
import {bubbleHidden} from './bubble-hidden.js';
import {bubbleCallers} from './bubble-callers.js';
import {bubbleAces} from './bubble-aces.js';
import {bubbleResteal} from './bubble-resteal.js';
import {approachBack} from './approach-back.js';
import {approachBlindReturn} from './approach-blind-return.js';
import {blindLastCall} from './blind-last-call.js';
import {blindFiveBet} from './blind-five-bet.js';
import {approachBlind} from './approach-blind.js';
import {approachBoundaries} from './approach-boundaries.js';
import {approachCover} from './approach-cover.js';
import {approachEvenEarly} from './approach-even-early.js';
import {bubbleColdJam} from './bubble-cold-jam.js';
import {approachEvenLate} from './approach-even-late.js';
import {approachFarEarly} from './approach-far-early.js';
import {blindOvercall} from './blind-overcall.js';
import {blindAceSeven} from './blind-ace-seven.js';
import {blindFourLast} from './blind-four-last.js';
import {approachFarLate} from './approach-far-late.js';
import {approachFive} from './approach-five.js';
import {approachFour} from './approach-four.js';
import {approachHijack} from './approach-hijack.js';
import {approachLastTenth} from './approach-last-tenth.js';
import {approachLojack} from './approach-lojack.js';
import {approachNearEarly} from './approach-near-early.js';
import {underGunAceQueen} from './under-gun-ace-queen.js';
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
import {smallReraise} from './bubble-small-reraise.js';
import {sevenBlinds} from './bubble-seven-blinds.js';
import {shortPrice} from './bubble-short-price.js';
import {bubble} from './bubble.js';
import {cutoffReturn} from './cutoff-return.js';
import {cutoffShortReply} from './cutoff-short-reply.js';
import {cutoffHalf,cutoffEvenBubble} from './cutoff-even-bubble.js';
import {cutoffEvenDefence} from './cutoff-even-defence.js';
import {cutoffCoverReply} from './cutoff-cover-reply.js';
import {lateCourse} from './late-course.js';
import {returnCover} from './return-cover.js';
import {returnEven} from './return-even.js';
import {thirdCoverLessons} from './third-cover-lessons.js';
import {thirdEarly} from './third-early.js';
import {thirdEighteen} from './third-eighteen.js';
import {thirdFourbetLessons} from './third-fourbet-lessons.js';
import {thirdStageLessons} from './third-stage-lessons.js';

export const route={key:'icm',label:'ICM',hint:'泡沫前後與最後兩桌',art:'time',
  title:'接近泡沫，誰能施壓？',intro:'從全桌 30bb 的 UTG 開池開始，再比較不同碼量的開池、反推與防守。',
  start:'開池與盲位',clock:{track:'equal',spot:'UTG',hand:'A9o',metric:'raise'}};

export const approach=[
  {key:'approach-open-ace',list:approachOpen,
    name:'從 Chip EV 到泡沫期 · 30bb 對稱碼量開池',summary:'先看剩 25% 時 UTG 少開哪些牌，再一路往後加到 BTN。追到剩 15.2%，看兩盲的防守如何影響開池，最後回到 SB 比較加注和 limp。'},
  {key:'approach-blind-nine',list:approachBlind,
    name:'大盲防守 · 越靠近泡沫越緊嗎？',summary:'先看大盲哪些牌剛好能跟，再換開池位置，最後拿盲戰作比較。'},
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
    name:'UTG+1 開池 · 從 LJ 一路看到小盲',summary:'同樣拿 TT 面對 2bb，剩 18% 的三桌分別偏向平跟、棄牌和加注。換成 HJ 的 A9s，再查開池位置怎麼改變阻擋效應。'},
  {key:'approach-lojack-hijack',list:approachLojack,
    name:'LJ 開池 · 看懂一手牌的逆向變化',summary:'從 HJ 的 KJo 開始。換到 BTN 看 AJo 為什麼逆著整體趨勢增加全下，再到小盲拆開 9.9bb 和 10bb。'},
  {key:'approach-hijack-cutoff',list:approachHijack,
    name:'HJ 開池 · 一張踢腳能改變多少？',summary:'先看 CO 拿 KJs 時，少 1bb 對誰有影響。再看 BTN 的 K3s、小盲的 A6s，最後用 65s 和 JTs 比誰更容易被壓制。'},
  {key:'approach-even-late-queen-jack',list:approachEvenLate,
    name:'全桌 30bb 對 CO、BTN · 開池變寬之後',summary:'先看 QJo 和 QJs 為什麼分開走，再換小盲，追蹤 KQ、口袋對和 98s 在五個階段的去向。'},
  {key:'bubble-cold-fives',list:bubbleColdJam,
    name:'兩盲棄牌後，BTN 如何回應 CO 的 4bet？',summary:'千人賽剩 152 人，BTN 拿 55 加到 6bb。CO 加到 12bb，你會推回 30bb。他若先推，你卻每次棄牌。換成 A4s、AJo 和 QQ，再看哪些牌還想留下來。'},
  {key:'approach-near-late-button',list:approachNearLate,
    name:'非對稱碼量對 CO、BTN · 後面還有誰？',summary:'BTN 跟了 JTs 還要過兩盲。換到小盲拿 K9o，再看加到 7bb 能讓哪些更好的牌棄掉。'},
  {key:'approach-far-late-flat',list:approachFarLate,
    name:'盲位短碼對 CO、BTN · 小盲只剩 10bb',summary:'從 BTN 77 的平跟開始，再看小盲拿 22、QJo 和 A2o 時，直接推 10bb 和加到 4bb 有什麼差別。'},
  {key:'blind-four-nine',list:[...blindFourLast,blindAceSeven,...blindOvercall],
    name:'BTN 20bb 對盲位 10bb 和 15bb',summary:'小盲用 K9s、44 加到 4bb，遇到全下能不能跟？換到大盲，先比 77 和 A7s，再看小盲一跟，為什麼連 AQs 都要棄牌。'},
  {key:'approach-boundaries-aq',list:approachBoundaries,
    name:'同一張桌，哪一手先改變打法？',summary:'從小盲的 AQs 到大盲的 K9o，固定手牌換位置，再看開池方多了哪些牌。'},
  {key:'approach-shove-pressure',heading:'全下、只留 0.1bb 與小盲再決策',list:approachShove,
    name:'CO 推到 20bb，誰還敢跟注？',summary:'先從 CO 的 JTs 算身後三家都棄牌的機率，再換到 BTN 和兩個盲位，看 88 跟注後會碰到哪些牌。'},
  {key:'approach-last-tenth-aq',list:approachLastTenth,
    name:'小盲只差 0.1bb，誰還能再動？',summary:'10bb 小盲加到 9.9bb。從大盲的 AQo 開始，看到開池方要不要再放 7.9bb，把價格、位置和獎金壓力分開。'},
  ...blindFieldTopics,
  {key:'approach-blind-return-tens',list:[...approachBlindReturn,...blindFiveBet],
    name:'小盲 limp 或加注後，怎麼應付大盲反擊？',summary:'從 TT limp-jam，到 10bb 的 Q8s 跟注全下。先看大盲會把哪些牌拿去加注，再判斷小盲跟注能留住誰。'},
  {key:'blind-last-pair',list:blindLastCall,
    name:'盲位戰最後一次加注',summary:'小盲加注後會棄掉哪些牌？從大盲的 AA、QQ 開始，算算哪些牌最想保留對手的詐唬。'},
  {key:'bubble-blind-return',list:bubbleBlindReturn,
    name:'大盲加到 5bb，還剩 10bb',summary:'先從大盲的 AJs 與 ATo 算跟注全下的價格。再換到 HJ，看遇到同樣的 3bet，為什麼 T9s 推，KK 卻只跟。'},
  {key:'bubble-early-aces',list:bubbleEarly,
    name:'50bb 在 UTG，還是坐在 HJ？',summary:'兩桌都剩 152 人，最大的 50bb 和最短的 4bb 一起換了位置。從 AA 開到 2bb 的理由開始，看看誰能更常偷盲。'},
  {key:'bubble-cutoff-four',list:bubbleFourBlinds,
    name:'泡沫前，大盲只剩 4bb',summary:'先坐在 CO，比較 66 和 J9o 要花多少籌碼偷盲。再到大盲拿 Q9s，分清楚跟 1bb 看翻牌和跟 3bb 打光的差別。'},
  {key:'bubble-hidden-fours',list:bubbleHidden,
    name:'棄掉的牌，怎麼影響大盲跟注全下？',summary:'固定 44 對 KQo，試算前面六家棄牌以後，公共牌發出一張 4 的機會。再比較 A2o 跟 44 各有多容易出局。'},
  {key:'bubble-call-eights',list:[...bubbleCallers,...bubbleAces],
    name:'CO 推 14bb，身後三家怎麼跟？',summary:'從 BTN 的 88 和 ATo 開始，把前面四家已經棄掉的牌算進來。再換到兩個盲位，看多一個人跟注，會怎麼改變能贏的底池。'},
  {key:'bubble-two-nineteens',list:bubbleShortCo,
    name:'4bb 換到 CO，還有幾手能推？',summary:'用兩個同樣開 19% 的例子練習看範圍。再把 4bb 的座位固定，從 Chip EV 換到泡沫前，檢查最容易多推的幾手牌。'},
  {key:'bubble-isolation-kqs',list:[...bubbleIsolation,...bubbleIsolationReturns],
    name:'CO 推 4bb，平跟還是隔離？',summary:'BTN 拿 KQs 每次都棄牌，小盲卻推 14bb。換成 JJ、QQ 和 AJo，算算大盲跟進來以後，哪幾家能爭邊池。'},
  {key:'bubble-covered-six',list:shortCutoff,
    name:'大盲還有 16bb，補 3bb 跟 CO',summary:'65s 的單挑勝率明明比 K9o 高，為什麼反而要棄牌？把六家棄牌的影響拆開，再把底池賠率和獎金 EV 放在一起看。'},
  {key:'bubble-button-swap',list:bubbleButton,
    name:'BTN 12bb，身後一個短碼都沒有',summary:'大盲從 4bb 換成 16bb，先拿 98s 比較兩桌全下的代價，再算 K5s 擋掉大盲哪些會再加注的牌。'},
  {key:'bubble-button-chip-jack',list:bubbleButtonChip,
    name:'大盲反擊，從 Chip EV 到剩 152 人',summary:'同樣補 10bb 跟大盲全下，JTs 怎麼消失了？拿 K9s、88 和 AKo 看六家棄牌的影響，再看大盲加到 4bb 或 4.5bb 時，A8s 能打掉哪些牌。'},
  {key:'bubble-button-four-bet',list:bubbleButtonReplies,
    name:'BTN 開到 2bb，大盲再加注',summary:'面對 4.5bb 和直接全下，沿著 A9o 的兩個選擇算下去。大盲拿哪些牌再加注，決定了你想打掉哪些牌，又想把哪些牌留下來。'},
  {key:'bubble-button-king-five',list:bubbleButtonSide,
    name:'同樣是 BTN 開到 2bb，換成小盲再加注',summary:'從 A9o 和 K5s 擋掉哪些牌，看到 ATs 跟注全下的邊界。把兩家的底池賠率和範圍分開看，會發現比較便宜的那次，反而該棄牌。'},
  {key:'bubble-button-risk',list:bubbleButtonPrize,
    name:'K5s 平均多賺 3bb，值得冒險嗎？',summary:'把這手全下拆成四種結果，先算會有多常出局。再改變獎金分配，看多贏的籌碼對爭冠、進決賽桌和拿到門票各有多少幫助。'},
  {key:'bubble-button-sixes',list:bubbleButtonCold,
    name:'BTN 開到 2bb，兩盲都再加注',summary:'從大盲拿 66 比 99 更常推開始。換成 KQo 和 AJo，分清楚要讓兩家都棄牌，跟已經有人全下，差別在哪裡。'},
  {key:'bubble-button-kings',list:bubbleButtonMulti,
    name:'BTN 推 12bb，小盲要不要再推 2bb？',summary:'從小盲的 AA 和 KK 換到大盲的 AQs。先找出誰會因為這 2bb 改變決定，再看大盲輸掉主池時，有幾次能把邊池贏回來。'},
  {key:'bubble-blind-swap',list:[...bubbleBlindSwap,...blindReplies],
    name:'泡沫前，小盲 14bb 對大盲 16bb',summary:'剩 4bb 的 CO 已經棄牌，輪到小盲拿 T4s。從補盲、開到 2.5bb 和直接推，一路看到最後誰能跟注全下。大盲拿 A8o，怎麼要跟 13bb 就跟，只要跟 11bb 卻棄牌？'},
  {key:'bubble-resteal-kqs',list:bubbleResteal,
    name:'大盲剩 4bb，BTN 和小盲還能怎麼再加注？',summary:'輪到 BTN 拿 KQs，先看 CO 開到 2bb 和直接推，分別能做什麼。再換成 A7o，算算 3bet 到 5bb 以後，留下來的 7bb 有什麼用。'},
  {key:'approach-back-connectors',heading:'從 3bet 追到 5bet',list:approachBack,
    name:'開池遇到大盲 3bet · 怎麼一路調整？',summary:'從 30bb 對稱碼量換到非對稱碼量。先固定 3bet 尺寸，再比較平跟、非全下 4bet 和全下。'},
  {key:'bubble-utg-small',list:[...bubbleUtg,...bubbleMiddle,...bubbleSmall],
    name:'大盲 15bb，從 UTG 一路換到 HJ',summary:'千人賽剩 250、180、160 和 152 人。固定這桌的八個碼量，從大盲的 3bet 拆到開池方的 4bet，再比較大盲直接推 15bb，或加到 4.5bb、5bb，各自想打掉哪些牌。'},
  {key:'cutoff-return-ten',list:cutoffReturn,
    name:'CO 開到 2bb，大盲加回來了',summary:'先分清楚大盲全下和留後手，再看 CO 的防守。換成大盲只剩 15bb 時，跟注全下的比例下降，實際跟注的組數為什麼幾乎沒變？'},
  {key:'cutoff-even-jack',list:cutoffEvenDefence,
    name:'CO 推回 30bb，大盲的 JTs 可以跟嗎？',summary:'先看 Chip EV 為什麼拿 JTs 跟，再比剩 25% 時的大盲怎麼打。99 跟注的頻率相同，跟注的組數卻變了。'},
  {key:'cutoff-even-half',list:cutoffHalf,
    name:'剩 25%，拿一半籌碼 4bet，另一半怎麼打？',summary:'CO 加到 15bb，大盲要拿哪些牌推回來？先比較 AQo 面對兩個尺寸的權益，再到 CO 看 ATo 和 AJo，最後找出大盲拿 54s 全下的理由。'},
  {key:'cutoff-even-eight',list:cutoffEvenBubble,
    name:'剩 18%、16%、15.2%，大盲跟注全下的牌怎麼變？',summary:'先看同樣 8bb 的兩桌，QQ 到哪裡去了？再換成 10bb，看為什麼越接近泡沫，跟注率反而回升。'},
  {key:'cutoff-cover-seven',list:cutoffCoverReply,
    name:'CO 24bb，大盲 34bb，誰可以打光？',summary:'大盲輸了還有 10bb。固定 CO 先開，從大盲加到 7bb 或 6bb 開始，追到 CO 推 24bb 和只加到 12bb 時，大盲分別拿什麼牌繼續。'},
  {key:'cutoff-short-reply-five',list:cutoffShortReply,
    name:'CO 40bb，大盲只剩 15bb，怎麼回應全下？',summary:'大盲加到 5bb 或 4.5bb，CO 推回來。哪些牌還能跟注，哪些牌在前面就已經換了打法？'},
  {key:'approach-four-jacks',list:approachFour,
    name:'面對 4bet · 大盲還剩哪些牌？',summary:'沿著前一手回到大盲。從走到這一步的組數開始，找出哪些牌會跟注全下，哪些只在面對非全下 4bet 時才推回去。'},
  {key:'approach-five-ace-ten',list:approachFive,
    name:'面對 5bet · 已經放了一半還能蓋嗎？',summary:'同一手 ATo 從剩 25% 追到 18%。把跟注全下價格、攤牌權益和出局成本分開，再數一次哪些牌會蓋。'},
];

export const bubblePlay=[
  {key:'bubble-clock',heading:'泡沫前後與三家攻防',list:[...bubble,...bubbleStrategy],
    name:'逼近泡沫',summary:'沿著千人賽 11 個階段看打光的代價。對照剩 25%、18%、16%、15.2% 的開池和防守，看看誰能把誰淘汰。'},
  {key:'return-even-fives',list:returnEven,
    name:'小盲推回來，30bb 怎麼回應？',summary:'從 55、AKo 到 99 跟 AJo，先分清兩家誰要先決定，再看小盲直接推和先 3bet 再跟注全下有什麼不同。'},
  {key:'third-cover-overlap',list:thirdCoverLessons,
    name:'泡沫期，小盲比 CO、BTN 和大盲都深',summary:'先看小盲對 CO 和 BTN 都推 8% 時，換掉了哪些牌。再跟著 ATo 和 KJs，看看能淘汰對手時，為什麼敢先推卻不想跟注全下。'},
  {key:'third-eighteen-split',list:thirdEighteen,
    name:'剩 18% 的三家攻防 · 小盲加注以後',summary:'從 UTG 的 QQ 和 AKo 看起。換成大盲想一次，最後讓小盲從 36bb 變成 10bb，看誰能用 ATo 讓另一家棄牌。'},
  {key:'third-stage-flats',list:thirdStageLessons,
    name:'從剩 250 人到剩 152 人，哪些牌先換打法？',summary:'先看 30bb 小盲拿 KQs 和 A3s，全下與平跟怎麼對調。再從大盲看一次同樣的加注，最後回到 CO，對照 9.9bb 和 10bb 兩個不同的決定。'},
  {key:'third-early-wheel',list:[...thirdEarly,shortPrice],
    name:'從前位到中位，泡沫期三家怎麼互相牽制？',summary:'小盲推 10bb，大盲手上有 AQo，前面還有人沒表態。先看誰能淘汰誰，再從手上的兩張牌算起，哪些強牌還可能留在對手手上。'},
  {key:'bubble-seven-jack',list:smallReraise,
    name:'小盲 3bet 後還有籌碼，LJ 和 HJ 怎麼回應？',summary:'剩 152 人，拿 AJo、KJs、AA 和 TT 對照只算籌碼的打法。LJ 兩次都面對 7bb，HJ 卻從 7.5bb 換成 8bb。先比跟注價格，再看換了哪些牌推回去。'},
  {key:'bubble-seven-deuce',list:sevenBlinds,
    name:'LJ 和 HJ 再加一次，小盲跟還是推？',summary:'還差兩人進錢圈。小盲拿 A2s、76s 面對非全下 4bet 常推，直接面對全下卻得棄牌。換成 AJo、AQo，再看小盲能淘汰 LJ、卻可能被 HJ 淘汰的差別。'},
  {key:'third-fourbet-cover',list:thirdFourbetLessons,
    name:'CO 4bet，BTN 怎麼回應？',summary:'先確認 BTN 在每一局已經加到多少，從 KQo、99、A4s 追到 AQo 和 A9s。看哪些牌碰到非全下 4bet 願意再推，遇到全下卻要棄。'},
  ...fieldColdTopics,
  ...fieldReturnTopics,
  {key:'return-cover-refund',list:[...returnCover,...underGunAceQueen],
    name:'小盲與開池方，誰在跟注全下？',summary:'CO 拿 99，先算小盲多推的籌碼要退回多少。換大盲拿 AQo，再換小盲拿 KQo 和 AJo。最後坐 UTG 拿 AQs，對照小盲加到 4.5bb 和直接推到 34bb。'},
];

export const lateRounds=[
  {key:'late-lj',list:lateCourse,
    name:'過了泡沫之後',summary:'從剩 250 人一路到最後 8 人。固定全桌籌碼，看 UTG 的 ATo 跟 HJ 的 Q9o 為什麼在進圈後往相反方向調整。'},
  ...stageOpeningTopics,
  ...fieldDefenceTopics,
];
