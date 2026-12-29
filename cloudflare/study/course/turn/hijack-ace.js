import {evidence} from './evidence.js';

const unit='core-mixed-flop';
const flat='hj-Ad6s2h-X-X-9c';
const flatBet='hj-Ad6s2h-X-vs-R1p35-C-9c';
const check='hj3-Ad6s2h-X-X-9c';
const bet='hj3-Ad6s2h-X-vs-R1p5-C-9c';
const before=['BTN 平跟','BTN 3bet'];
const deep='three50-hj-btn-Ad6s2h';
const deepCheck=deep+'-X-X-9c';
const deepBet=deep+'-X-vs-R1p65-C-9c';

const queenHigh={
  id:'hijack-turn-queen-high',unit,
  sources:['branch-turn-movement-sevens','seated-turn-eight-seven','street-line-hijack-ace'],
  title:'HJ 對 BTN，A62 雙過以後，翻前的平跟和 3bet 為什麼會改變轉牌詐唬？',
  replayFrom:'hj-Ad6s2h-X-X-9c',focus:'QTs',holding:'QdTd',
  intro:'30bb，HJ 開到 2.1bb，BTN 一桌平跟，另一桌 3bet 到 6.3bb，HJ 跟注。翻牌 A🔷6♠️2❤️ 都過牌，轉 9☘️。HJ 在兩桌都打約三分之一的牌。但 HJ 拿 Q🔷T🔷，平跟的那桌幾乎每次下注，3bet 的那桌卻幾乎每次過牌。先看兩種底池各有多少 K high 能讓 QT 打掉。',
  sections:[
    {title:'翻前和翻牌兩次選擇，讓一手 KJ 從 0.77 組剩下 0.002 組',paragraphs:[
      'BTN 翻前平跟，翻牌面對過牌，約一半選擇過牌。K♠️J❤️ 翻前約 95% 平跟，接著約 81% 過牌。兩個比例相乘，從原本完整的一組牌留下約 0.77 組。',
      '換成 3bet pot，BTN 只有約 5% 在翻牌過牌。K♠️J❤️ 本來只有 4.8% 會 3bet，再乘上約 3.5% 過牌，最後剩不到 0.002 組。K♠️K🔷 翻前約 46% 3bet，翻牌仍有 28% 過牌，留下約 0.125 組。',
      '固定 HJ 拿 Q🔷T🔷。平跟那桌 BTN 有約 31% 是 K high，QQ 以上只有約 6%。3bet 那桌 K high 只剩約 17%，QQ 以上卻占一半。兩邊都沒下注，後一桌要靠詐唬打掉的那一批高牌已經少很多。',
    ],chart:evidence('hijack-turn-queen-high',2,'扣掉 HJ 手上的 QT，BTN 在轉牌有多少 K high 和大對子？','QQ 以上包括 AA、KK 和 QQ。這裡比較翻牌過牌之後留下的牌。',1)},
    {title:'同樣打半池被跟，87 有八張，QT 可能一張都沒有',paragraphs:[
      '平跟那桌 HJ 的 Q🔷T🔷 約 99% 下注，從 1.35bb 到 8.4bb 都有。到了 3bet pot，它卻約 99% 過牌。換 8🔷7🔷，在 3bet pot 幾乎每次都打 7.55bb 進 15.1bb。',
      '讓 BTN 拿 KK。河牌出 Q 或 T，QT 中一對還是輸。87 卻有四張 5 和四張 T，不管碰到 KK 還是 AA 的暗三條都能反超。碰上只有 KQ 的牌，87 還多了六張 7 和 8 可以贏。',
      '在 3bet pot 裡，改拿 8❤️7❤️ 跟 Q🔷T🔷 比較。兩手打半池都能讓對手棄牌約 28%。被跟以後，QT 只剩約 1% equity，87 卻還有約 18%。打 7.55bb 和過牌比，QT 少賺約 0.87bb，87 多賺約 0.22bb。當兩手詐唬都打掉差不多的牌，就看被跟後能贏哪些河牌。',
    ],range:{label:'HJ 的轉牌下注，切換單加注與 3bet 底池，對照 QTs、87s',ids:[flat,check],labels:before,hand:'QTs',after:0},
    chart:evidence('hijack-turn-queen-high',5,'3bet pot 打 7.55bb，對手棄牌率接近，被跟後還能不能贏？','先比對手會棄多少，再比被跟後的 equity。光看對手的棄牌率，很難挑出 87。',1)},
    {title:'轉牌打出的半池，對方真的會用大對子跟注嗎？',paragraphs:[
      '先分清楚誰握有翻前主動權。BTN 翻前平跟，HJ 轉牌主動打的是延遲 c-bet。BTN 翻前 3bet 卻在翻牌過牌，HJ 才有機會在轉牌 probe。',
      '看第二桌。面對 HJ 的 7.55bb，BTN 拿 K♠️K🔷 有 92% 跟注，A♠️A❤️ 每次都跟。固定 HJ 拿 Q🔷T🔷 再看，扣掉一張 Q 以後，BTN 的跟注裡還是有約 63% 是 AA、KK 和 QQ。這批牌正是 QT 被跟後幾乎追不上的原因。',
    ],range:{label:'翻牌雙過，HJ probe 半池，BTN 拿哪些大對子跟？',ids:[check+'-vs-R7p55'],labels:['BTN 面對 7.55bb'],hand:'KK',after:0}},
    {title:'加深到 50bb，87 仍然要打，半池卻不夠了',paragraphs:[
      '把 3bet pot 加深到 50bb。HJ 開到 2.3bb，BTN 加到 6.9bb，HJ 跟注。兩家翻牌都過牌，轉牌底池 16.3bb，只比剛才多 1.2bb，後手卻從 23.7bb 增加到 43.1bb。',
      'HJ 拿 Q🔷T🔷 還是約 99% 過牌。8❤️7❤️ 依然幾乎每次下注，這次約 55% 打 12.2bb，其餘大多直接打滿池。找一手想用這些尺寸拿價值的牌，66 約三成打 12.2bb，七成打滿池。轉牌打滿池被跟，河牌是 26.8bb 打進 48.9bb，還能向 Ax 再收半池多一點。假如只打半池被跟，河牌就得打超過一個底池才能打光。',
      '翻牌雙過後，這一桌 HJ 整個範圍打半池的頻率只剩 0.6%。BTN 拿 KK 面對半池還有約 76% 跟注，但不能拿這個數字估計 HJ 用 87 打大注的棄牌率。',
    ],range:{label:'HJ 的 87s、66 如何調整尺寸？比較兩個深度，最後再看 BTN 面對半池',ids:[check,deepCheck,deepCheck+'-vs-R8p15'],labels:['30bb HJ','50bb HJ','50bb BTN 對半池'],hand:'87s',handsBySpot:['87s','87s','KK'],index:1,after:1}},
    {title:'面對滿池，為什麼 KK 反而比 QQ、JJ 更常棄牌？',paragraphs:[
      '把 50bb 的 BTN 換成 KK。面對 12.2bb，約 37% 跟注。HJ 打到 16.3bb，KK 只剩約 13% 跟，QQ 卻有約 89% 跟，JJ 甚至約 97% 跟。想靠 66 向大對子收費，會遇到的未必是最大的那一對。固定 HJ 拿 6❤️6🔷 打滿池，BTN 有約 49% 跟注，66 對這些跟注約有 81% equity。',
      '換到 BTN。KK、QQ、JJ 都輸給一對 A，也都贏過 87 的順子聽牌。這時候才有必要比阻擋效應。拿 K♠️K🔷，HJ 打滿池的 AQ 約有 2.13 組。換 Q♠️Q🔷 只剩 0.94 組。換 J♠️J🔷，AJ 從 2.35 組減到 1.31 組。至於 KK 能擋的 AK，這條路線原本就沒有。',
      '所以才要從翻前開始看。對手若很少拿 AK 跟 3bet，手裡的 K 在這裡就很難替你擋到強 Ax。三手牌都接近跟注和棄牌的邊界，實戰上先判斷對手會拿哪些 Ax 打大，再決定要拿哪些對子抓詐。不要把 KK 的棄牌率背成通則。',
    ],range:{label:'HJ 打四分之三池或滿池，換到 BTN 對照 KK、QQ 和 JJ',ids:[deepCheck+'-vs-R12p2',deepCheck+'-vs-R16p3'],labels:['面對 12.2bb','面對 16.3bb'],hand:'KK',index:1,after:0}},
    {title:'拿 77 等到轉牌才下注，還有哪些較弱的牌會跟？',paragraphs:[
      '回到 BTN 平跟的底池。翻牌雙過，轉牌 HJ 再過。BTN 拿 7♠️7❤️ 有約 93% 會下注。打 1.35bb 進 6.7bb，對方跟注裡約 31% 是高牌，另有約 12% 是 33 到 55。這些都是可以收費的牌。',
      '改成翻牌 HJ 過牌，BTN 先打 1.35bb 被跟。轉牌 HJ 再過，77 只剩約 5% 下注。這時底池 9.4bb，BTN 主要用 7.8bb 拿強 Ax、兩對和暗三條打價值，配上 T☘️8☘️ 這種補到 7 可以成順的詐唬。',
      '兩桌 BTN 整體下注只從 42% 變 44%，77 卻幾乎完全換了打法。翻牌行動和轉牌尺寸都變了，還有哪些牌能跟注又輸給 77？',
    ],range:{label:'BTN 翻前平跟，翻牌過牌或打 1.35bb，轉牌的 77 怎麼選？',ids:[flat+'-X',flatBet+'-X'],labels:['翻牌雙過','下注被跟'],hand:'77',after:0}},
    {title:'HJ 拿 44 和 KJo，跟注能多賺多少？',paragraphs:[
      '翻牌雙過，面對 BTN 打 1.35bb，HJ 拿 44 幾乎每次都跟，跟注比棄牌多賺 0.68bb。KJo 雖然也有約 88% 跟注，兩個行動卻只差約 0.005bb。對手越少拿 Q high 這類牌打小注，KJo 越難跟。',
      '換 BTN 已經打過翻牌，轉牌再打 7.8bb。KJo 每次都棄，44 只剩約 14% 跟注，跟注比棄牌少賺約 0.03bb。BTN 想拿 77 打這個大注，連 44 都很難留下。',
    ],range:{label:'換到 HJ，先看 44 再看 KJo',ids:[flat+'-X-vs-R1p35',flatBet+'-X-vs-R7p8'],labels:['第一槍 1.35bb','第二槍 7.8bb'],hand:'44',after:0}},
    {title:'遇到 HJ 先打，BTN 的 AQ 想把底池加到多大？',paragraphs:[
      '平跟、翻牌雙過，HJ 轉牌打 2.2bb。BTN 拿 A♠️Q♠️ 約 45% 平跟，42% 加到 11.4bb。這個加注被跟，底池 29.5bb，河牌剩 16.5bb，打約 56% 就能全下。',
      '另一桌 BTN 翻前 3bet，翻牌打 1.5bb 被跟。轉牌 HJ 有 98% 過牌，只有約 1% 領打 2.7bb 進 18.1bb。拿雙頭順 87s，也只有約 4% 會打這個尺寸。但固定 BTN 拿 A♠️Q♠️，真的看到這一注，光是 87s 就占對手領打範圍的 11%。一手牌很少這樣打，仍可能是整個下注範圍裡很重要的一部分。',
      '面對這一注，A♠️Q♠️ 約三分之二加到 10.45bb。如果 HJ 跟注，底池已有 39bb，還剩 11.75bb，只要打三成池就能全下。兩個加注看起來差不多，河牌給弱 Ax 的價格卻差很多。',
      '兩桌 AQ 加注和跟注的 EV 差都不到 0.04bb。拿頂對想打兩街，先從最後希望較弱的牌跟多少回推。尤其已經 3bet，又在翻牌打過，轉牌只跟小注也還有機會打光。',
    ],chart:evidence('street-line-hijack-ace',2,'面對 HJ 先下注，AQ 和 JJ 各有多常平跟？','單加注底池是翻牌雙過。3bet pot 是 HJ 翻牌過牌跟注，轉牌領打。兩桌的翻牌行動也有變。',1),
    range:{label:'HJ 領打範圍裡的 87s 有多少？換到 BTN，比較 AQs 面對兩種小注的選擇',ids:[flat+'-vs-R2p2',bet,bet+'-vs-R2p7'],labels:['BTN 對延遲下注','HJ 是否領打','BTN 對領打'],hand:'AQs',handsBySpot:['AQs','87s','AQs'],after:0}},
    {title:'換回翻牌過牌跟注，HJ 在兩個深度都很少領打',paragraphs:[
      '30bb 那一桌，HJ 拿到領打的機會，只有約 1% 會打剛才的 2.7bb。50bb 的 HJ 跟完 1.65bb，轉牌全部過牌。兩桌都要以過牌後怎麼回應第二槍為主。',
      '想把剛才的 87 套用到其他牌局，先看翻牌誰打過。BTN 過牌讓 HJ 有機會用暗三條帶著聽牌打大注。換成 BTN 下過注，HJ 仍有 66、87，這次卻能等對方再下注才加注。',
    ],range:{label:'翻牌跟完一成池，轉牌 HJ 的 87s 還會主動打嗎？',ids:[bet,deepBet],labels:['30bb HJ','50bb HJ'],hand:'87s',after:0}},
  ],
  rule:'過到轉牌，先找對手原本可能有的兩張高牌。翻前很少 3bet 或翻牌很少過牌的組合，在這裡就會很少。對方剩下大對子多，挑詐唬時要特別重視補中以後能不能贏過超對或三條。',
};

const smallRaise={
  id:'turn-price-reraised-small-raise',unit,
  sources:['turn-price-seats-king-high','seated-turn-king-six'],
  title:'HJ 跟 3bet 後的 A62，轉牌加到 13.45bb，為什麼刻意留 8.75bb？',
  focus:'JJ',holding:'JsJh',
  intro:'30bb，HJ 開到 2.1bb，BTN 加到 6.3bb，HJ 跟。翻牌 A🔷6♠️2❤️，HJ 過牌，BTN 打 1.5bb 進 15.1bb，HJ 跟。轉 9☘️，HJ 再過，BTN 打 4.5bb。HJ 如果想拿暗三條把籌碼打光，現在可以直接推 22.2bb，但最常出現的加注是 13.45bb。先看看對手的小注會有哪些牌。',
  sections:[
    {title:'打 4.5bb 的 JJ 能向誰拿價值？',paragraphs:[
      'BTN 拿 J♠️J❤️，翻前約一半 3bet，另一半平跟。HJ 面對這次 3bet，自己拿 JJ 通常翻前就推了，AA 卻約 86% 平跟。到了翻牌，HJ 拿 A♠️A☘️ 約九成只跟 1.5bb，6❤️6🔷 也約 97% 跟。兩次過牌，HJ 還是可以有暗三條。',
      '回到 BTN。J♠️J❤️ 約有 67% 會打 4.5bb。假如是 BTN 拿 A♠️A❤️，卻只有約 1% 打這個尺寸，83% 過牌。桌上有一張 A，自己又拿了兩張。HJ 想拿頂對跟注，就只剩一張 A 能用。',
      '翻牌的 1.5bb 也留下不少弱牌。轉牌再打 4.5bb，HJ 的 T❤️T🔷 約 96% 跟，K☘️6☘️、9❤️8❤️ 幾乎每次跟。這些都是 JJ 能拿價值的牌。換成 5❤️5☘️，只剩約 4% 平跟。',
      '扣掉 BTN 的兩張 J，HJ 的回應約三分之一棄牌、41% 跟注、25% 加到 13.45bb，直接全下只有約 0.25%。所以 BTN 拿 JJ 打第二槍之前，最值得先想的是，HJ 過牌加到 13.45bb，自己還能不能跟。',
    ],chart:evidence('turn-price-reraised-small-raise',2,'BTN 拿 J♠️J❤️ 打 4.5bb，HJ 怎麼回應？','固定 BTN 手牌以後再計算，和整體下注範圍面對的回應會略有差別。',2),
    range:{label:'轉 9☘️，BTN 拿 JJ 和 AA 各有多常打 4.5bb？',ids:[bet+'-X'],labels:['BTN 第二槍'],hand:'JJ',after:0}},
    {title:'暗三條能分兩次打光，44 卻不必每次冒全部風險',paragraphs:[
      'HJ 加到 13.45bb，BTN 只要再補 8.95bb。若跟注，河牌底池 45bb，HJ 剩 8.75bb，只要再打不到兩成池就能全下。A♠️A☘️ 約 95%、6❤️6🔷 約 72% 用這個加注，已經夠讓頂對在這一街跟、下一街再跟。',
      '再找詐唬。8❤️7❤️ 有八張能補順，約 54% 加到 13.45bb。更有意思的是 4🔷4☘️。它拿著一對，跟注和加到 13.45bb 都只比棄牌多賺幾百分之一個大盲。直接全下卻比棄牌少賺 1.27bb。',
      '現在底池有 22.6bb。假設被跟注就輸，加到 13.45bb 需要 BTN 棄掉約 37% 的牌才能打平，推 22.2bb 則需要約 50%。HJ 多冒 8.75bb 的風險，BTN 要補的籌碼就從 8.95bb 增加到 17.7bb。哪些牌原本願意跟，碰到這個價格才會棄牌？這兩個門檻都還沒算進 44 被跟注以後的勝率。',
    ],range:{label:'HJ 面對轉牌 4.5bb，對照 AA、66、87s 和 44',ids:[bet+'-X-vs-R4p5'],labels:['HJ 防守'],hand:'44',after:0},
    chart:evidence('turn-price-reraised-small-raise',4,'HJ 拿 4🔷4☘️，跟、加到 13.45bb、全下分別比棄牌多賺多少？','拿強牌，兩個加注都能打光。拿詐唬，保留河牌再決定的空間就有差別。',1)},
    {title:'加深到 50bb，暗三條 66 和 99 怎麼選？',paragraphs:[
      '50bb，HJ 開到 2.3bb、跟 BTN 的 6.9bb。翻牌 HJ 過牌跟注 1.65bb。轉牌底池 19.6bb，HJ 過牌，BTN 拿 J♠️J❤️ 約 37% 打 4.9bb，62% 打 9.8bb。打 4.9bb 時，HJ 的 TT、K6s 和 98s 都有不少跟注。扣掉兩張 J，HJ 約 53% 跟，JJ 對這些跟注還有約 61% equity。',
      '換到 HJ。翻前 AA 每次都 4bet 到 16bb，現在已經沒有 AA。面對 4.9bb，66 幾乎每次都加到 21.05bb，99 卻有八成平跟。加到 21.05bb 被跟，河牌還剩 20.4bb 打進 61.7bb。就算多了 20bb，66 還是有辦法分兩街打光。',
      '兩手暗三條差在哪？拿 6❤️6🔷，BTN 打 4.9bb 的範圍裡，K9、T9 合計約 0.40 組。拿 9❤️9🔷，只剩一張 9 可用，K9、T9 也只剩約 0.10 組。更有可能跟加注的 A9 也從 0.23 組減到 0.11 組。99 比 66 強，卻也擋到更多可能拿來收費的 9x。這些是對手下注時的組合數，遇到加注還會不會跟，要另外看價格。',
    ],range:{label:'比較 50bb 的第二槍，再看 HJ 的 66 和 99 面對四分之一池',ids:[deepBet+'-X',deepBet+'-X-vs-R4p9'],labels:['BTN 第二槍','HJ 對 4.9bb'],hand:'JJ',handsBySpot:['JJ','66'],after:0}},
    {title:'如果 BTN 把第二槍加大一倍，JJ 還拿得到價值嗎？',paragraphs:[
      '打 9.8bb，HJ 的 TT 還有約 88% 跟注，K6s、98s 也都在 97% 以上。可是 44 從約 8% 棄牌變成約 59% 棄牌，33、77 也少跟了很多。固定 J♠️J❤️，HJ 的跟注率從約 53% 降到 48%，JJ 被跟時的 equity 卻從約 61% 降到 49.6%。',
      '同時，HJ 加注的機會從約 17% 降到 9%。所以加大有取捨。還能向 TT、9x、6x 收費，遇到加注的次數也少了，但每次被 Ax 跟注都得多投入 4.9bb。把河牌一起算進來，J♠️J❤️ 打半池只比打四分之一池多賺約 0.02bb。',
      'HJ 若拿 66，面對半池幾乎每次都加到 22.75bb。對方多打了一倍，66 的加注卻只從 21.05bb 增加到 22.75bb。這次加注被跟，河牌還剩 18.7bb 打進 65.1bb，一樣只要不到三成池就能打光。',
    ],range:{label:'50bb HJ 面對兩種第二槍，切換 TT、44 和 66 看各自的變化',ids:[deepBet+'-X-vs-R4p9',deepBet+'-X-vs-R9p8'],labels:['面對 4.9bb','面對 9.8bb'],hand:'TT',index:1,after:0}},
    {title:'拿 K6 防守，對方延遲 c-bet 和打第二槍差在哪？',paragraphs:[
      'HJ 拿 K🔷6🔷。面對剛才的 4.5bb 約 99% 平跟。換成翻牌雙過，轉牌 HJ 過，BTN 打 3.8bb 進 15.1bb，同樣四分之一池，這手 K6 卻只有約 23% 跟。',
      '翻牌雙過之後，BTN 的延遲下注裡 AA 占約 16%，AK 不到 1%。翻牌打過一槍，轉牌再打，AA 只剩約 0.1%，AK 卻升到約 19%。對 AA，K6 連河牌出 6 也輸給葫蘆。對 AK，至少還有兩張 6 能贏。',
      'K6 也要靠抓到 Q8、KQ 這一類詐唬才有辦法跟。實際跟注比棄牌，對延遲下注少約 0.11bb，對第二槍多約 0.66bb。價格接近，對手在翻牌怎麼慢打強牌就特別重要。',
    ],range:{label:'同一張 9☘️，HJ 的 K6s 面對 BTN 兩種四分之一池',ids:[check+'-X-vs-R3p8',bet+'-X-vs-R4p5'],labels:['延遲下注','第二槍'],hand:'K6s',after:1}},
    {title:'50bb 的 K6 又能跟延遲下注了',paragraphs:[
      '翻牌 BTN 過牌的比例從約 5% 增加到 11%。轉牌兩桌同樣過到 BTN，這次打的是 4.1bb 進 16.3bb。扣掉 HJ 的 K🔷6🔷，BTN 這一注裡的 AA 從約 16% 降到 11%，A9 也從約 10% 降到 2%。不過 99 會從不到 1% 增加到約 6%，少了 AA 不代表暗三條都不見了。',
      '把整個下注範圍算進來，這手 K6 在 50bb 面對延遲下注約 99% 跟注，比棄牌多賺 0.81bb。換成面對 4.9bb 的第二槍，跟注多賺 1.28bb。兩桌都是跟注，只剩下跟注的 EV 有差。30bb 的 K6 在延遲下注面前接近打平，不能直接記成對手只要翻牌過牌，轉牌就要棄掉 K6。',
    ],range:{label:'翻牌雙過後看 50bb 的延遲下注，再比較 HJ 拿 K6s 的三次防守',ids:[deepCheck+'-X',check+'-X-vs-R3p8',deepCheck+'-X-vs-R4p1',deepBet+'-X-vs-R4p9'],labels:['50bb BTN','30bb 對延遲下注','50bb 對延遲下注','50bb 對第二槍'],hand:'K6s',handsBySpot:['AA','K6s','K6s','K6s'],index:2,after:0}},
    {title:'BTN 拿 K8，打掉七成的牌怎麼只多賺 0.04bb？',paragraphs:[
      '換 BTN 拿 K🔷8🔷。翻牌雙過後打 3.8bb，HJ 約 68% 棄牌。翻牌打過再打 4.5bb，HJ 只棄約 33%。可是第一桌下注比過牌只多賺 0.04bb，第二桌多了約 0.36bb。',
      'HJ 拿 K☘️Q❤️ 棄牌，K8 把領先自己的牌打掉了。拿 K❤️7❤️ 棄牌，K8 本來就大幅領先。第一桌 K8 對 HJ 棄牌的那部分範圍還有約 41% equity，第二桌只剩約 15%。已經能靠過牌贏下的底池，不能全部算成詐唬的收益。',
    ],chart:evidence('turn-price-seats-king-high',3,'K🔷8🔷 在兩條線上，過牌和下注各值多少？','同一桌內先相減，再比較下注比過牌增加了多少 EV。'),
    range:{label:'兩次轉牌都打四分之一池，K8s 如何分配？',ids:[check+'-X',bet+'-X'],labels:['BTN 延遲下注','BTN 打第二槍'],hand:'K8s',after:1}},
  ],
  rule:'有機會打光時，先算較小的加注被跟，河牌還剩幾成池。強牌可以分兩街拿價值，詐唬也能用同樣的尺寸加注，保留河牌的選擇。再問加大會多打掉哪些領先你的牌。如果只是讓更多原本就輸的牌棄牌，額外的風險很難回收。',
};

export const hijackAce=[queenHigh,smallRaise];
