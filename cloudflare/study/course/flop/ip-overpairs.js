import {dealReport,grid,exhibit,reportBets} from './evidence.js';

export const three30={
  id:'ring-three-small-wheel',unit:'core-three-ip',sources:[
    'ring-three-wheel-four','ring-three-top-wheel','ring-three-kings-wheel','ring-three-queen-low-button',
    'ring-three-queen-low-blind','ring-three-red-seven','reraise-depth-tens','ring-three-low-ace-king',
    'ring-three-low-jacks',
  ],
  title:'3bet 後翻出 432，AA 和 JJ 哪一手更需要保護？',
  intro:'30bb，UTG+1 開到 2.1bb，LJ 拿 A♠️A❤️ 加到 6.3bb，UTG+1 跟。4🔷3❤️2❤️，對手過牌。你有超對，也等一張 5。轉牌真的發 5♠️，AA 做成順子，只看對手翻前跟進來的牌，equity 卻從約 86% 掉到 72%。這次先不按翻牌動作篩選，單獨看那張 5 讓哪些牌反超或追平。',
  nodeIds:['three30-utg+1-lj-4d3h2h-X','d30-UTG+1-LJ-2','d30-UTG+1-LJ-3'],focus:'AA',holding:'AsAh',
  sections:[
    {title:'先把補到 5 以後贏不了的牌找出來',explains:['ring-three-small-wheel'],paragraphs:[
      'UTG+1 拿 66 約有 5.7 組跟 3bet，55 有約 4.74 組。翻出 432，兩手都只是比 AA 小的口袋對。轉牌 5♠️，55 雖然補到暗三條，還輸給你的順子，66 卻已經湊出 6 高順。對手只要有 A，原本被 AA 壓制的牌也可能追平。',
      'A♠️A❤️ 對 6♠️6☘️ 的 equity 從約 77% 變成 2%。河牌發 6，五張公共牌剛好湊成 6 高順，也只能平分。看到超對外帶卡順，先把補中卻輸、補中只能平分的牌分開。',
    ],range:grid('跟到 6.3bb 的 UTG+1，從 66、55 看到 A6s','66',{'面對 LJ':'d30-UTG+1-LJ-3'}),
    chart:exhibit('ring-three-small-wheel',4,'固定轉牌 5♠️。對方拿 66 和拿 55，AA 都做成同一條順，結果差得很遠。',1)},
    {title:'同樣是 432，20bb 和 30bb 哪一桌有人翻出順子？',paragraphs:[
      '先回到還沒發 5 的翻牌。30bb 這桌，兩邊的 A5、65 都沒有走到這裡。UTG+1 剩約 2.15 組 44，能拿到最大的暗三條。LJ 拿 A♠️A❤️ 約 59% 打 1.5bb，約 23% 過牌，幾乎不直接推。換成 J♠️J☘️，約 62% 推、34% 打一池。JJ 全下和打滿池的 EV 只差約 0.02bb。A♠️A❤️ 如果也直接推，卻比打 1.5bb 少賺約 0.81bb。',
      '20bb，UTG+1 開到 2bb，跟 LJ 到 5bb。這次沒有 44，卻保留約四組 A5s，已經是順子。UTG+1 過牌，LJ 仍有約 35% 直接推。注意把 AA 和 QQ 分開。AA 約 79% 打 1.35bb，QQ 卻約 63% 推。拿 AA，沒那麼怕高張反超，還擋住對手兩組 A5s，能讓更多牌便宜跟注。',
    ],range:grid('UTG+1 過牌，LJ 的 AA、QQ 和 JJ 怎麼選尺寸？','AA',{'20bb':'three20-utg+1-lj-4d3h2h-X','30bb':'three30-utg+1-lj-4d3h2h-X'})},
    {title:'JJ 全下，還有哪些更弱的牌願意跟？',paragraphs:[
      '回到 30bb。LJ 推 23.7bb，UTG+1 拿 55、66、99 每次都跟。圖上 UTG+1 跟注約 46%。固定 LJ 拿 J♠️J☘️，擋掉的 K♠️J♠️、Q☘️J☘️ 都是準備棄牌的組合。扣掉這兩張 J，跟注率升到約 50.8%。JJ 對跟注範圍仍有 60.4% equity，可以向比較小的超對拿價值。',
      '再看兩張高牌。面對 1.5bb，AQo 從不棄牌，KQo 也只棄 1.9%。面對全下，KQo 每次都棄，AQo 卻有約 83% 跟注。差別在於 AQ 除了能中 A 或 Q，還能靠 5 補順。同一個全下，對 KQo 有保護作用，對 AQo 卻常能拿到價值。',
      'LJ 拿 AA 打小，還有機會讓對方主動加注。UTG+1 拿 55 是超對加雙頭順，30bb 面對 1.5bb，幾乎每次都會加到 7.45bb，被跟還有 16.25bb 打 30bb。20bb 面對 1.35bb，若加到 6.7bb 被跟，只剩 8.3bb 打 25.9bb。後手只剩三成池左右，55 有七成直接在翻牌推。',
      '20bb 的 A5s 和 30bb 的 44 反而幾乎都只跟這一成池。拿 AA 打小被跟，轉牌還得把順子或暗三條算進去。',
    ],range:grid('UTG+1 面對全下和一成池，先比 55，再看 AQo 和 KQo','55',{'30bb 全下':'three30-utg+1-lj-4d3h2h-X-vs-RAI','30bb 小注':'three30-utg+1-lj-4d3h2h-X-vs-R1p5','20bb 小注':'three20-utg+1-lj-4d3h2h-X-vs-R1p35'})},
    {title:'翻牌同一手 55，為什麼對頂對反而比較難追？',explains:['ring-three-wheel-four','ring-three-top-wheel','ring-three-kings-wheel','ring-three-queen-low-button','ring-three-queen-low-blind'],paragraphs:[
      '30bb，UTG 跟 BTN 到 6.3bb，Q❤️3🔷2☘️，BTN 拿 A♠️Q☘️。轉牌 4♠️，對方的 55 有雙頭順。發 A 可以做成 5 高順，發 6 可以做成 6 高順。你擋掉一張 A，兩端合計七張。再來 5 看起來很危險，對方雖然有暗三條，你卻用手上的 A 做成順子。',
      '換成大盲加到 8.2bb，UTG 跟。同樣翻牌和轉牌，拿 K♠️K❤️ 對 55。這次 A 沒有少，兩張 5 也都能讓對手反超，七張變成十張。超對比一對 Q 大，面對這一手反而更需要保護。',
      '如果公共牌自己能成順，就把平分算進去。A❤️5🔷4☘️ 轉牌 3❤️，拿 AK 對 AQ，河牌 2 讓你少贏半個底池。改拿 KK 對 AQ，這四張 2 卻能讓你拿回一半，還有兩張 K 能贏。再看 A❤️5❤️3🔷2❤️ 拿黑桃 A4，河牌 4❤️ 對 A☘️Q🔷 平分，對 K❤️Q🔷 卻輸給同花。',
    ],chart:exhibit('ring-three-queen-low-button',4,'先看 BTN 拿 AQ 對 55。七張能反超，代表 AQ 贏 37 ÷ 44，約 84%。',1)},
    {title:'換成 953，最怕的聽牌真的常見嗎？',explains:['ring-three-red-seven'],paragraphs:[
      '30bb，改成 UTG 開池，跟了 LJ 的 6.3bb。9❤️5❤️3🔷，A♠️A❤️ 碰到 8❤️7❤️ 只剩約 57% 勝率。對方有同花聽牌，又有 6 能補順。看翻前防守，UTG 的 87s 一旦開池確實每次都跟。',
      '但 UTG 只有 3% 會開 87s，四組合計只進來 0.12 組，8❤️7❤️ 只有 0.03 組。99 卻有完整的三組暗三條。拿 AA 要評估強烈抵抗，先把對手能拿到的牌乘上開池率，不能只看他跟 3bet 的那張圖。',
    ],range:grid('UTG 的 87s，從開池追到面對 6.3bb','87s',{'開池':'c30-UTG','面對 3bet':'d30-UTG-LJ-3'}),
    chart:exhibit('ring-three-red-seven',0,'牌面跟 AA 都沒有擋掉 87s。組合少，原因在翻前第一個決定。',1)},
    {title:'低張面想打大，對手最想等哪一張轉牌？',explains:['reraise-depth-tens','ring-three-low-ace-king','ring-three-low-jacks'],paragraphs:[
      '同樣 30bb，LJ 跟到 6.3bb。8❤️5🔷2☘️，CO 的 A❤️K🔷 對 7♠️7🔷 只有約 26% equity，對 Q♠️J♠️ 卻有約 77%。如果下注讓 77 棄牌，你打掉的是一手現在領先的牌。讓 QJ 棄牌，主要是少給對手約 23% 的機會反超。',
      '換成 BTN 拿 J♠️J🔷。對 9♠️9🔷 約有 90% equity，對 7♠️7🔷 約 88%。差距不大，卻可以用來檢查自己有沒有漏看後門順。轉河來 4 和 6，77 可以湊出 4 到 8，99 就不行。',
      '再看 40bb，HJ 跟 BTN 到 6.8bb。852 和 982 都有 76 能聽雙頭順。前者等 4 或 9，後者等 5 或 T。拿 TT 在 982 剛好擋掉兩張 T，對這手聽牌比拿 AA 更安全。要看超對保護了什麼，先把對手兩端需要的牌寫出來。',
    ],chart:exhibit('reraise-depth-tens',1,'固定對手拿 76，換成 982，只有 TT 擋掉了對方成順的牌。',2)},
  ],
  rule:'遇到小牌連在一起，先看跟注的一家能不能拿到 A5、65。像 432 上的 JJ，對手連 55、66 都願意跟注全下，打大就能同時拿價值和保護。判斷自己還有幾張牌能改善時，像 AA 在 432 等 5，得扣掉會讓 66 成更大順子、讓其他 Ax 平分的情況。',
};

export const threeBroadway={
  id:'ring-three-offsuit-king',unit:'core-three-ip',sources:[
    'ring-three-broadway','ring-three-ace-two','ring-three-big-two','reraise-depth-broadway',
    'late-3bet-broadway','second20-straights','ring-three-double-queen','ring-three-ace-queen-ten',
    'ring-three-overpair-queen','ring-three-diamond-king','ring-three-ten-six','ring-three-nine-five',
    'lj-connected',
  ],
  title:'從 QJT 換成 JT9，哪一家握有最多最大順？',
  intro:'30bb，HJ 開到 2.1bb，CO 拿 K♠️Q🔷 加到 6.3bb，HJ 跟。翻出 J❤️T🔷9☘️，CO 拿到最大順。這批 KQ 可以讓 CO 用大注向兩對和暗三條收費嗎？把 KQs 和 KQo 分開看，這一桌反而是跟注的 HJ 留下更多順子。',
  ...dealReport({depth:30,pot:'3bet',opener:'HJ',defender:'CO'},{hero:'CO',board:'JhTd9c'}),
  nodeIds:['d30-HJ-CO-2','d30-HJ-CO-3'],focus:'KQo',holding:'KsQd',
  sections:[
    {title:'兩家都能拿到 KQ，先看有沒有在翻前 3bet',explains:[
      'ring-three-broadway','ring-three-offsuit-king','ring-three-ace-two','ring-three-big-two',
      'lj-connected',
    ],paragraphs:[
      'CO 拿 KQs 全部平跟，只有 KQo 約 18% 會 3bet。這桌 CO 的最大順約 2.11 組，沒有任何一組能靠轉河兩張補成同花。',
      'HJ 則把 KQo 全部跟進來，還有 87s 等較小的順子。合計約二十組順子，CO 全部順子只有約三組。這些是各自的組合數，兩家範圍寬度不同。要判斷誰更常有順子，接著得除回每家在這張翻牌還剩多少牌。',
      '50bb，CO 跟大盲到 9.8bb。K❤️Q🔷J☘️ 上，CO 有約 18.92 組順子，大盲只有約 6.82 組。這時拿 A♠️T☘️，把對手的順子再分一次。對上 CO 約 6.37 組 ATo，兩家目前打平。對上剩下三組 T9s，你有更大的順子。',
      '再看 30bb，UTG+1 跟 BTN。A❤️K🔷Q☘️ 拿 AQ 會希望對手有 AT 或 KQ。轉牌 J 讓 AT 反超，KQ 仍然落後。反過來 UTG 跟小盲到 7.5bb，A❤️K❤️3🔷 上小盲拿黑桃 AK，UTG 還有約 1.65 組 AQo、4.35 組 KQo，JTs 卻只剩約 0.54 組。轉牌 Q❤️ 雖然讓 JT 成順，也讓很多較弱的牌補到兩對。',
    ],range:grid('先看 CO 的 3bet，再看 HJ 的跟注。KQs 和 KQo 各走哪一條？','KQo',{'CO 回應':'d30-HJ-CO-2','HJ 回應':'d30-HJ-CO-3'}),
    chart:exhibit('ring-three-offsuit-king',2,'HJ 的暗三條卻不到一組，JJ、TT 都在翻前再推，99 也只有部分跟注。',1)},
    {title:'同樣的三連張，哪一家真的能打大？',explains:['reraise-depth-broadway','late-3bet-broadway','second20-straights'],paragraphs:[
      '40bb，HJ 開到 2.3bb，BTN 加到 6.8bb，HJ 跟。Q❤️J🔷T☘️，HJ 翻前沒把 AK 留在跟注，BTN 卻有約十五組 AK。除回各自範圍，BTN 約 19% 順子，HJ 不到 5%。HJ 過牌後，BTN 幾乎每次都打，約 32% 超過四成底池。',
      '把 Q❤️ 換成 9❤️。HJ 現在有完整十六組 KQ，BTN 只剩約兩組。兩家的順子占比變成 HJ 約 13%，BTN 約 5%。BTN 下注降到約 58%，打超過四成底池只剩約 1%。三張連在一起，最大順從 AK 換成 KQ，方向就反了。',
      '回到 HJ 對 CO，縮短到 20bb。HJ 跟到 5bb，JT9 的 KQ 約 14.61 組都是最大順，到了 QJT 約 10.96 組變成頂對加雙頭順。過到 CO，大注都約 16%，打四成池以內卻從 34% 升到 77%。這次想多下注，靠的是小注。',
      '還得留意超對能追幾張。UTG+1 跟 CO 到 5bb，987 約 39% 領打，876 只剩 2%。後者有更多最大順，TT 卻從雙頭順變成只能等 9，JJ 連卡順都沒了。這是檢查範圍的線索，報表沒有直接給 TT 的領打率。',
    ],chart:exhibit('reraise-depth-broadway',1,'這次比較順子在各自範圍裡的比例。'),
    range:grid('40bb，跟到 6.8bb 的 HJ 還有沒有 AK？','AKo',{'BTN 做 3bet':'d40-HJ-BTN-2','HJ 回應':'x-MTTGeneral-40.0-F-F-F-R2.3-F-R6.8-F-F'},1)},
    {title:'在 JT9 拿 QQ，轉牌 8 可以反超哪幾手？',explains:['ring-three-double-queen'],paragraphs:[
      '50bb，HJ 開 2.3bb，跟了 BTN 的 6.9bb。J❤️T🔷9☘️，Q♠️Q❤️ 擋掉 HJ 一半 KQs，卻沒擋住四組 87s。轉牌 8☘️，QQ 能反超 87，AA 卻要擔心對手任何一張 Q 或 7。',
      '對同一批翻前跟注牌，QQ 從約 77% equity 增加到 86%，AA 從 63% 降到 47%。兩手原本都是超對，QQ 除了讓對手少拿 KQ，還能在 8 出來時贏過原本領先你的 87。拿 AA 就少了這條反超的機會。',
    ],chart:exhibit('ring-three-double-queen',2,'只換公共牌，沒有額外指定翻牌下注和跟注。面對第二槍還要重新估計對手留下的牌。')},
    {title:'補到暗三條，為什麼還是不能把 J 算進去？',explains:['ring-three-ace-queen-ten','ring-three-overpair-queen','ring-three-diamond-king','ring-three-ten-six','ring-three-nine-five'],paragraphs:[
      '30bb，小盲 3bet 到 7.5bb，HJ 跟。A❤️Q🔷T☘️ 拿 J♠️J☘️，K 能讓你成順，J 能讓你中暗三條，卻同時讓所有 Kx 有最大順。手上的 JJ 已經擋掉一半 KJ，還是有約 1.94 組 KJs 和 1.79 組 KJo 直接成順。',
      '改成 UTG+1 跟小盲，T❤️9❤️8🔷 拿相同的黑色 JJ，轉牌 Q❤️。對 99 還有 75% equity，遇到 A❤️J❤️ 卻完全沒有獨贏或平分的機會。再換成 UTG 開池，T🔷6❤️2❤️ 轉牌 J🔷，HJ 拿 A♠️Q🔷 對 K❤️Q❤️。A 讓你中對卻同時讓對手成順，反而是 K 讓你成順。',
      '同樣的道理也能拿來檢查頂對。30bb，UTG 跟 CO 的 6.3bb，J❤️9🔷5☘️ 拿 A☘️J♠️ 會想向 Q❤️T❤️、T♠️8♠️ 收費。轉牌 Q🔷，前者有了更大的頂對，後者已經成順。同一張 Q 讓兩批原本落後的牌一起反超，這時不能再把翻牌想收費的對象照搬到轉牌。',
      '轉牌中 K 也會有同樣的情況。UTG 跟 UTG+1 到 6.3bb，9❤️4🔷2☘️，A♠️K❤️ 對 A🔷Q🔷 約有 81% equity。轉牌 K🔷，雖然剛中頂對，對手卻從後門花變成九張方塊都能補花。現在只剩約 80%。',
    ],chart:exhibit('ring-three-nine-five',4,'這一張 Q 讓 AJ 對 QT 還剩五張能贏，對 T8 卻已經追不到。',2)},
  ],
  rule:'三張高牌連在一起，把第一手會做成最大順的牌寫出來，再追它翻前走平跟、3bet 還是全下。最大順從 AK 換成 KQ，能打大的一方就可能對調。換成自己拿超對，先問有沒有擋住這批順子，補到的牌又能不能贏它。',
};

export const three80={
  id:'deep-three-kings',unit:'core-three-ip',sources:[
    'reraise-depth-sevens','reraise-depth-nine','deep-three-threes','deep-three-jacks','deep-three-run',
    'deep-three-hearts','deep-three-overpairs','ring-three-red-kings-low','ring-three-top-two-king',
    'ring-three-seventy-six','ring-three-ace-six-four','ring-three-ace-six-eight','ring-three-ace-six-set',
    'ring-three-ace-queen-six','ring-three-ace-jack-red','ring-three-broadway-draw',
  ],
  title:'深碼 BTN 拿 KK，從 T64 到 T94，哪些原本會跟的牌反超了？',
  intro:'80bb，UTG+1 開到 2.3bb，BTN 加到 8bb，UTG+1 跟。底池 18.5bb，後手 72bb。T❤️6🔷4☘️ 過到 BTN，約 74% 打超過四成底池。換成 T❤️9🔷4☘️，BTN 總下注更多，大注卻只剩約 26%。拿 K♠️K☘️，先替這一注挑三手原本希望對方跟的牌。',
  ...dealReport({depth:80,pot:'3bet',opener:'UTG+1',defender:'BTN'},{hero:'BTN',board:'Th6d4c',afterCheck:true}),
  nodeIds:['d80-UTG+1-BTN-2','d80-UTG+1-BTN-3'],focus:'KK',holding:'KsKc',
  sections:[
    {title:'第一批能跟大注的牌，兩張翻牌都沒換',explains:['deep-three-jacks','deep-three-threes'],paragraphs:[
      'UTG+1 面對 8bb，AA 全加到 20.9bb，KK 也都 4bet 或全下。QQ 約七成跟，JJ 八成多跟，合計約九組。T64 拿 KK 想打大，先找這批較小的超對。',
      '換成 T94，這九組還在。要解釋尺寸變化，得往下看 99 和 T9s。',
      '同樣 80bb，換自己在 LJ 拿 JJ 跟 BTN 到 8bb。Q54 上，BTN 的 AQ 有 4.76 組，K54 上，AK 卻有 9.28 組。都只出現一張比 J 大的牌，JJ 的 equity 卻從 54% 降到 47%。',
      '低疊牌面也一樣。LJ 跟 CO 到 8bb，332 上，LJ 有 2.38 組 22 中葫蘆，CO 沒有。換成 K33，CO 的 AK 中兩對，過到 CO 的小注從 12% 增到 49%。',
    ],range:grid('UTG+1 面對 8bb，從 AA、KK 看到 JJ、99 和 T9s','QQ',{'BTN 的 3bet':'d80-UTG+1-BTN-2','UTG+1 回應':'d80-UTG+1-BTN-3'}),
    chart:exhibit('deep-three-kings',0,'分別把 AA、KK 和 QQ、JJ 相加。BTN 有全部十二組最大的超對，次一級的口袋對卻集中在前位。',1)},
    {title:'第二批原本希望跟的牌，現在已經贏你了',explains:['deep-three-overpairs'],paragraphs:[
      'T64 上，99 比頂對小，T9s 是一對 T。換成 T94，UTG+1 有 2.63 組 99 中暗三條、1.37 組 T9s 中頂兩對。KK 原本對 99 有約 90% equity，現在只剩 11%。',
      'T64 也有三組 66 的暗三條。差別在 9 同時改變 99、T9s，又多出兩張高牌聽順的組合。過到 BTN，小注從不到 5% 增到約 69%。這是整個範圍的變化，還看不出 KK 這一手打多大。',
      '換 CO 跟 BTN 到 8bb。983 上，CO 的 98s 中頂兩對，過到 BTN，小注約 39%。853 上，98s 只中頂對，小注反而降到 9%。一手牌的強弱無法代表整個範圍。',
    ],chart:exhibit('deep-three-kings',3,'T64 整體約 78% 下注，T94 約 94%。只比總下注率，會漏掉兩張牌面最明顯的差別。',1)},
    {title:'QJ 和 87 都能補順，哪一手更怕你拿 KK？',paragraphs:[
      'T94 的 Q♠️J♠️ 等 8 或 K。你拿走兩張 K，對手只剩六張能成順。補到 K 還讓你中暗三條，河牌配對就能反超。換成 8♠️7♠️ 等 6 或 J，你一張也沒擋到。',
      '回到 T64，87 等 5 或 9，還是八張。QJ 卻得連補兩張。面對 KK，87 在兩邊都約三分之一勝率，QJ 才是從不到 5% 增到約 24% 的那一手。',
    ],chart:exhibit('deep-three-kings',4,'這次改從前位的聽牌看，對手固定拿兩張黑 K。')},
    {title:'BTN 的最大順變多，為什麼 HJ 反而更常領打？',explains:['deep-three-run','reraise-depth-sevens'],paragraphs:[
      '80bb，HJ 跟 CO 到 8bb。7❤️6❤️5🔷 上，HJ 的 98 約 2.3 組，CO 約 0.8 組。8❤️7❤️6🔷 上，HJ 的 T9 約四組，CO 約 1.14 組。兩次 HJ 都超過六成領打。CO 拿 KK 想再加注拿價值，要先找還能跟的較小超對。',
      '固定 6❤️5❤️4🔷，換 HJ 跟 BTN。40bb，BTN 一組 87s 都沒有，HJ 只領打約 4%。100bb，BTN 多了 1.26 組 87s，HJ 卻領打約 86%。只數最大順就會漏掉 HJ 自己的超對。',
      '40bb，HJ 的 TT 到 QQ 都不會平跟 6.8bb。100bb 面對 8bb，卻留了 8.28 組可以先打的超對。報表能驗證領打頻率，不能直接讀出這三手牌各打幾成。',
    ],chart:exhibit('reraise-depth-sevens',0,'看兩組低連張。加深到 100bb 的同時，BTN 的翻前尺寸也從 6.8bb 變成 8bb。',1)},
    {title:'兩家各剩一個半底池，還需要第一槍就打大嗎？',explains:['deep-three-hearts','reraise-depth-nine'],paragraphs:[
      '回到 UTG+1 跟 BTN。30bb 跟到 6.3bb，底池 15.1bb。翻牌打半池被跟，轉牌底池 30.2bb，剩 16.15bb，再打半池多就能打光。80bb 也打半池被跟，轉牌底池 37bb，卻還剩 62.75bb。',
      '碼量越深，能連續拿價值的牌越在意第一槍大小。單 J、單 T 這組翻牌，過到 BTN，打超過四成底池從 30bb 的 8%，增到 50bb 的 36%、80bb 的 51%。',
      '同樣的判斷能用在 A 高面嗎？35bb，HJ 跟 BTN 到 6.6bb。BTN 的 A9s 都平跟開池，A9o 卻約一半 3bet。HJ 的黑桃 AQ 對 A9o 在 A65 有約 83%，A95 只剩 14%。對 BTN 全範圍卻只差約 4%。',
      '80bb，HJ 跟 BTN 到 8bb。同樣兩張紅心，A97 上 HJ 沒有 97s，A76 卻有三組 76s 中兩對。過到 BTN，四成池以內的小注從 72% 降到 47%，大注只從 10% 降到 9%。',
    ],comparison:reportBets('UTG+1 跟 3bet，單 J、單 T 過到 BTN 的下注尺寸',
      [30,50,80].map(d=>[d+'bb',d,'3bet','UTG+1','BTN','BTN','jack']),
      '同一組牌面的平均值，80bb 的 T64 和 T94 剛好落在平均的兩側。',1)},
    {title:'換成 A high，打掉兩手小對子的價值一樣嗎？',explains:['ring-three-red-kings-low','ring-three-top-two-king'],paragraphs:[
      '50bb，UTG+1 跟 LJ 到 6.9bb。A❤️3❤️2🔷，LJ 拿 K♠️K❤️，對手的 55、66 各六組。KK 對 55 有約 76% equity，對 66 卻有 91%。轉牌發 4，55 成順，66 還得再等一張。',
      '這次 KK 已經輸給 Ax。下注能向願意跟的小對子收費。同樣碰到棄牌，讓 55 棄牌又比讓 66 棄牌更有好處。',
      '換 HJ 加到 6.9bb，轉牌 K❤️。A☘️K☘️ 對 K🔷Q🔷 每張河牌都贏，對 Q♠️Q❤️ 卻只贏 75%。剛中一對 K 的對手可能更願意跟，拿 Q❤️ 的反而比較有機會追過兩對。',
    ],chart:exhibit('ring-three-red-kings-low',2,'55 能靠 4 補順，翻牌就比 66 更有機會反超。')},
    {title:'A64 轉牌 5，下注想留的和想打掉的牌就不同了',explains:['ring-three-seventy-six','ring-three-ace-six-four','ring-three-ace-six-eight','ring-three-ace-six-set'],paragraphs:[
      '50bb，UTG 跟 CO 到 6.9bb。A❤️6🔷4☘️ 轉 5🔷。CO 拿 A🔷Q❤️，對 A♠️T♠️ 只怕三張 T，對 7♠️7☘️ 卻要躲兩張 7 和八張成順的牌。能讓較弱的 A 跟、77 棄的尺寸，兼顧了價值和保護。',
      '換小盲加到 9.2bb 拿 AA，對 66 只怕最後一張 6，對 77 還得躲八張。換 BTN 加到 6.9bb 拿 8♠️7♠️，已有最大順，對 66 卻得躲十張葫蘆或四條。',
      '再看 UTG+1 跟 CO，A❤️3❤️2🔷 轉 4🔷。CO 拿 7🔷6🔷，對 A♠️Q♠️ 有九張方塊和另三張 5，約 27%。對 5❤️5☘️，少兩張 5，只剩 23%。只算跟到攤牌，兩手剛好落在半池跟注門檻 25% 的兩邊。',
    ],chart:exhibit('ring-three-ace-six-four',5,'先固定 CO 拿 A🔷Q❤️。這張 5 讓 77 比原本的 AT 更有機會追過 AQ。',0)},
    {title:'兩張高牌等著中對，哪一張也會讓對手成順？',explains:['ring-three-ace-queen-six','ring-three-ace-jack-red','ring-three-broadway-draw'],paragraphs:[
      '80bb，UTG 跟 HJ 到 8bb。J❤️T🔷5☘️，HJ 的 A♠️K❤️ 聽卡順，K♠️Q♠️ 聽雙頭順，對 UTG 都約有 44% equity。AK 有時光靠 A high 就贏。若對手拿 KQ，補到 Q 還讓 AK 成最大順。',
      '看 AQ6 轉 T。UTG+1 拿 AK，對 QQ 有四張 J 獨贏。對 KJ，剩下三張 J 卻只能平分。LJ 拿 AJ 在 AJ2 轉 T，還領先 AT 的兩對，卻已經輸給 KQ 的順子，只剩兩張 A 和兩張 J 能反超。',
      '回到 KK，轉牌發 K，面對頂對能繼續拿價值。T94 的 QJ 卻同時補到順子。比完對手跟注時的牌力，還要再想一次各自想看哪張轉牌。',
    ],chart:exhibit('ring-three-broadway-draw',3,'JT5 轉牌 Q🔷，原本 equity 很接近的 AK 和 KQ，現在差了約 25%。',0)},
  ],
  rule:'選第一槍大小，先列願意跟注的次一級超對，再往下找翻牌剛好中暗三條或兩對的組合。原本能收費的牌已經反超，對手又多了強聽牌，整體多打小注和減少大注可以同時發生。',
};

export const splitTurn={
  id:'ring-three-jacks-under',unit:'core-three-ip',sources:[
    'ring-three-sevens-full','ring-three-queen-nine-ace','ring-three-kings-aces','ring-three-kings-high',
    'ring-three-ace-kings','ring-three-aces-king','ring-three-queen-eights','ring-three-jacks-trips',
    'ring-three-jacks-broadway','ring-three-fives',
  ],
  title:'3bet 底池的公對，怎麼分清楚哪張能反超、哪張只能平分？',
  intro:'50bb，UTG 開到 2.3bb，你在 UTG+1 拿 K♠️K❤️ 加到 6.9bb，UTG 跟。翻牌 A🔷A☘️J❤️，對手過牌。假設轉牌是 T♠️，對手有 JJ，河牌來 A，你贏。把對手換成 AQ，河牌還是這張 A，這次卻是你輸。手上都會做成一樣大的葫蘆，為什麼結果相反？',
  ...dealReport({depth:50,pot:'3bet',opener:'UTG',defender:'UTG+1'},{hero:'UTG+1',board:'AdAcJh',afterCheck:true}),
  nodeIds:['d50-UTG-UTG+1-2','d50-UTG-UTG+1-3'],focus:'KK',holding:'KsKh',
  sections:[
    {title:'KK 對 JJ 有四張能贏，對 AQ 只剩兩張',explains:['ring-three-jacks-under'],paragraphs:[
      '先從翻前範圍確認對手有多常拿到這幾手。UTG 的 88 幾乎六組全跟。JJ 面對 3bet 會分一部分再加注，扣掉桌上的 J，還有約 0.81 組留在跟注。翻牌發出來，你對 88 有約 92% 勝率，對 JJ 只剩約 17%。翻前兩手都比 KK 小，到了這張翻牌卻一手在前、一手在後。',
      '轉牌 T♠️。對方拿 J♠️J🔷，現在是 JJJAA。河牌發 K，你有 KKKAA。河牌發 A，你拿 AAAKK，他只能用 AAAJJ。兩張 K、兩張 A 都能獨贏。',
      '對方拿 A♠️Q♠️，河牌 A 會讓他完成四條。就算發 Q，你做出最大順，還是輸給對手的 AAAQQ。你能贏的只剩 K🔷 和 K☘️。圖中都固定對手的兩張牌，逐張檢查剩下的 44 張河牌，平分只算一半。',
    ],range:grid('50bb，先看 UTG+1 拿 KK 面對開池，再看 UTG 的 JJ 有多常跟注 3bet','JJ',{'UTG+1 防守':'d50-UTG-UTG+1-2','UTG 回應':'d50-UTG-UTG+1-3'}),
    chart:exhibit('ring-three-jacks-under',4,'對 88 還領先。若對手只剩 AQ 和 JJ 會打，兩手都遠低於跟四分之一池所需的 16.7%。',2)},
    {title:'AAJ 這麼常下注，轉牌要先問原本想向誰拿價值',explains:['ring-three-jacks-trips'],paragraphs:[
      '換成 LJ 3bet，還是 6.9bb。UTG 過牌以後，LJ 在這張翻牌有約 97% 下注。拿 A❤️K❤️，最想留下來的一手是 A♠️Q♠️。A❤️Q❤️ 被你擋掉，這組還在。兩家都有三條，你靠踢腳領先，約能分到八成底池。',
      '轉牌 Q🔷，AQ 變成 AAAQQ。三張 K 可以反超，兩張 Q 只能平分。把兩張平分折半，相當於四張能贏，約 9%。換成對手拿 JJ，同樣兩張底牌的 AK 反而有七張能贏。三張 K、三張 Q，還有最後一張 A。翻牌比較想被 AQ 跟，現在比較想碰到 JJ。',
      '這時若還想用 AK 下大注，得找更弱的 Ax 願意跟。假如打得越大，越容易只留下 AQ、AJ，翻牌拿來收費的理由就不見了。',
    ],chart:exhibit('ring-three-jacks-trips',4,'同樣改善成葫蘆，打贏 JJ 的 Q，碰上 AQ 就只能平分。',1)},
    {title:'補到最大順，反過來看對手還有幾張能贏',explains:['ring-three-jacks-broadway','ring-three-queen-nine-ace'],paragraphs:[
      '同一張 AAJ，讓 HJ 拿 K♠️Q🔷 做 3bet。這次轉牌 T🔷，你成了最大順。JJ 的葫蘆已經贏你，沒有必要再算追牌。對 A♠️Q♠️ 卻還領先，可以繼續拿價值。',
      '算一次他怎麼追。河牌一張 A 能做四條，三張 J、三張 T、兩張 Q 都能做成葫蘆。還有三張 K 讓兩家平分。你有 32 張能贏、三張平分，能分到約 76% 底池。光說「對手還有九張 outs」會漏掉三張 K 的影響。',
      '再看 80bb，HJ 跟大盲的 3bet。Q🔷Q☘️9❤️T♠️，BB 拿 A♠️K❤️。對 KQ，四張 J 都能反超。對 JJ，發 J 反而輸給葫蘆，發 K 又讓 JJ 成順。把自己能進步的牌列完，還要問對手會變成哪五張。',
    ],chart:exhibit('ring-three-jacks-broadway',4,'A♠️Q♠️ 和 88 都落後，都想看河牌，能跟的尺寸卻不一樣。',1)},
    {title:'牌面再配對，重點是兩家各用哪一對',explains:['ring-three-ace-kings','ring-three-aces-king','ring-three-queen-eights'],paragraphs:[
      '80bb，UTG+1 跟 LJ 的 3bet。Q❤️8❤️5🔷Q♠️，LJ 拿 A❤️Q🔷。河牌 5❤️，碰上 K☘️Q☘️，兩家都排 QQQ55，原本領先的 A 踢腳用不上。碰上 8♠️8☘️，這張 5 卻能讓你從落後變成贏他的 888QQ。換成 J❤️T❤️，對方補成同花，也輸給你的葫蘆。',
      '同樣的判斷還能用在 A❤️K❤️K🔷。50bb 的小盲拿 AQ，對手 AJ。轉牌 Q🔷 之後，兩家的最佳五張都是 AAKKQ。河牌還有兩張 Q 能幫 AQ 獨贏，四張 T 能幫 AJ 做成順子，其餘都平分。這手 AQ 現在對 AJ 連一半底池都分不到。',
      '把翻牌換成 A🔷A☘️K❤️，換大盲拿 KK，轉牌一樣是 Q🔷。對方拿 AQ 已經是 AAAQQ，這次你的 KKKAA 只剩最後一張 K 能救。比較葫蘆，先看哪一家用的三條比較大。',
    ],chart:exhibit('ring-three-queen-eights',4,'對 88，AQ 只有三張 5、三張 A 和一張 Q 能贏。剩下那張 8 會讓對手做成四條。')},
    {title:'公共牌出現四條，最後一張比的是誰的踢腳？',explains:['ring-three-kings-aces','ring-three-kings-high','ring-three-fives'],paragraphs:[
      '50bb，LJ 跟 HJ 的 3bet。K❤️K🔷K☘️J♠️，HJ 拿 A☘️Q❤️。對 99，三張 A、三張 Q 能補到更大的葫蘆，最後一張 K 也能贏。四條在桌上，對方只能用 J 當踢腳，你有 A。三張 J 則讓兩家都用 KKKJJ。七勝三平，約能分到 19.3%。',
      '對 AJ，最後那張 K 只能平分，因為兩家都有 A。能獨贏的只剩三張 Q，兩張 A、兩張 J 也都平分。三勝五平，能分到的底池只剩 12.5%。跟四分之一池需要 16.7%。如果這是最後一次下注，兩個對手剛好讓你做出相反的決定。',
      '再看 30bb，HJ 拿 AA，K❤️K🔷K☘️T♠️ 對上 TT。最後一張 K 仍然是你贏，只有最後一張 T 能讓對手用四條 T 反超你的葫蘆。若翻牌已經落後四條，則要連中兩張。像 444 上的 55 碰到 A4，只能連發兩張 5，990 種轉河牌裡只有一種。',
    ],chart:exhibit('ring-three-kings-high',4,'這裡假設兩家打到攤牌。跟完還要面對河牌下注時，要另外考慮能不能看到攤牌。',1)},
    {title:'能不能再收費，拿領先的那一手驗證一次',explains:['ring-three-sevens-full'],paragraphs:[
      '50bb，CO 跟了 BTN 的 3bet。7❤️6🔷6☘️，BTN 的 A♠️7♠️ 對 CO 翻前跟注範圍約有 73% 勝率。轉牌 7🔷，對同一批牌增加到約 98%。我們還沒依照翻牌動作縮小 CO 的範圍，所以這個數字只告訴你換了一張牌的影響。',
      '如果對手拿 8☘️7☘️，兩家現在都是 77766。三張 A 讓你獨贏，三張 8 讓他獨贏，另外 38 張都平分。多下一注被這手牌跟，你只能拿回自己多放的那一份。要拿價值，得看 65s 和 88 願不願意跟，它們分別只剩一張、兩張能贏。',
    ],chart:exhibit('ring-three-sevens-full',4,'對 87 幾乎都平分。用這段範圍決定下注尺寸，先找到跟注以後仍然落後的牌。')},
  ],
  rule:'遇到公對，先列對手可能跟注的兩三手牌，逐一檢查自己希望補到的牌。能獨贏算一張，只能平分算半張，讓對手做成更大牌的刪掉。輪到你拿強牌下注，再倒過來問一次，真正願意跟注的那批牌還會輸給你多少。',
};

export const flushTurn={
  id:'ring-three-double-nine',unit:'core-three-ip',sources:[
    'ring-three-jack-heart','ring-three-king-draw','ring-three-eight-flush','ring-three-jack-hearts',
    'ring-three-jack-six-four','ring-three-royal','deep-three-flush','ring-three-wheel-hearts',
    'ring-three-king-queen-red','ring-three-queen-deuce','ring-three-mono-kings','ring-three-mono-ace',
    'ring-three-shared-nuts','ring-three-king-high-red','ring-three-queen-of-hearts-nine',
  ],
  title:'雙頭順遇到第三張紅心，八張 outs 哪幾張要打折？',
  intro:'80bb，UTG 開到 2.3bb，BTN 拿 K♠️T♠️ 加到 8bb，兩盲棄牌，UTG 跟。底池 18.5bb。Q🔷J❤️5❤️，對方過牌。你可以靠四張 A、四張 9 成順。把兩張黑桃換成紅心，仍然是這八張。要拿一手來打半詐唬，兩者怕的過牌加注有什麼不同？',
  ...dealReport({depth:80,pot:'3bet',opener:'UTG',defender:'BTN'},{hero:'BTN',board:'QdJh5h',afterCheck:true}),
  nodeIds:['d80-UTG-BTN-2','d80-UTG-BTN-3'],focus:'KTs',holding:'KsTs',
  sections:[
    {title:'先問誰會跟，才能判斷紅心 A 和 9 有沒有用',explains:['ring-three-double-nine'],paragraphs:[
      'BTN 拿 KTs 約 88.5% 平跟、11.5% 做 3bet，EV 只差 0.002bb，可能有收斂誤差。這裡只看加到 8bb 的 0.46 組。UTG 的 87s 有 1.22 組跟注，能在 Q🔷J❤️5❤️ 聽花的只有 8❤️7❤️。',
      'UTG 過牌後，BTN 約 89% 下注。牌例用打 5bb 遇到加注 20bb 試算，補 15bb 爭 58.5bb，直接攤牌需要 25.6%。K♠️T♠️ 對 JJ 有 25.9%，對 8❤️7❤️ 約 49%。跟完還剩 52bb，卻未必看得到河牌。',
      '碰到紅心 87，A❤️ 或 9❤️ 讓你成順，卻也讓對手成花。對黑桃 AQ，這兩張紅心都能讓你反超。該不該扣掉這兩張，得看對手是哪一手牌。',
    ],range:grid('80bb，先看 BTN 如何用 KTs 防守，再看 UTG 的 87s 有多常跟到 8bb','KTs',{'BTN 防守':'d80-UTG-BTN-2','UTG 回應':'d80-UTG-BTN-3'}),
    chart:exhibit('ring-three-double-nine',2,'整體一列按翻前跟注範圍加權，沒有假設對方會拿這整段牌過牌加注。',1)},
    {title:'轉牌 9❤️，手上的順子能向哪一對收費？',paragraphs:[
      '先拿黑桃 KT。對 A♠️Q♠️，每張河牌都贏，最希望這手頂對跟注。對 J♠️J☘️，得避開十張讓對手補葫蘆或四條的牌。對 8❤️7❤️，一張也贏不了。',
      '換 K❤️T❤️，現在是 K 高同花。對 8❤️7❤️ 只輸 6❤️，這張能幫他補成 5 到 9 的同花順。對 JJ，原本危險的 Q❤️ 卻讓你補成 9 到 K 的同花順，十張危險牌剩九張。',
      '拿黑桃只想向頂對和暗三條收費。拿紅心，連小同花都能成為拿價值的對象。要決定打多大，還得看對方有多少組 A 高同花。',
    ],chart:exhibit('ring-three-double-nine',4,'先固定黑桃 KT。換成紅心 KT 之後，要重新扣掉對手不可能持有的兩張牌。')},
    {title:'自己只拿一張紅心，先刪掉會讓對手變成葫蘆的牌',explains:['ring-three-mono-kings','ring-three-mono-ace','ring-three-king-high-red','ring-three-queen-of-hearts-nine','ring-three-king-draw','ring-three-eight-flush','ring-three-queen-deuce','ring-three-king-queen-red'],paragraphs:[
      '80bb，UTG 跟小盲的 3bet。9❤️7🔷3❤️ 轉 T❤️，小盲拿 A♠️K❤️ 對 99，7❤️ 讓你成花，卻讓對手補成葫蘆，九張紅心只有八張能贏。對 88，7❤️ 又算回來，還有五張非紅心的 A、K 能贏。對 A❤️Q❤️ 則一張也沒有。',
      '換大盲拿 Q♠️Q❤️，9❤️7❤️3🔷 轉 T❤️。黑色 88 原本有 J、6、8 共十張補順或暗三條。J❤️、6❤️、8❤️ 都會讓你成花，真正會輸的只剩七張。',
      '換 J❤️6❤️3❤️ 轉 A♠️，小盲的 K❤️K♠️ 對 66 要扣掉 A❤️。轉牌改發 7❤️，大盲拿 A❤️K🔷 有了最大同花，K❤️Q❤️ 追不到你，可以放心向它收費。66 卻還有十張能贏。',
      '80bb，CO 跟小盲到 10.3bb，8❤️6❤️2❤️ 轉 8♠️。小盲拿 A♠️A❤️ 對 K❤️Q❤️ 有十一張能贏，對 66 只剩兩張 A、兩張 8，對 88 一張都沒有。CO 若跟大盲到 10.2bb，A🔷8❤️6❤️7❤️ 拿 K♠️K❤️，對手的 T❤️9❤️ 已是同花順，第四張紅心也沒用。',
      '80bb，UTG+1 跟 CO 到 8bb。Q❤️9🔷2❤️Q🔷，AA 對 J❤️T❤️。A❤️ 在不在自己手上，對手都一樣難追。因為河牌 A❤️ 讓 JT 成花，卻也讓 AA 補成葫蘆。',
      '80bb，UTG+1 跟 HJ 到 8bb。Q❤️6🔷3❤️ 轉 K❤️，黑桃 KQ 反超 A☘️Q☘️，只怕三張 A，可以向它拿價值。碰到 J❤️T❤️，自己卻得靠兩張 K 或兩張 Q 補葫蘆。',
    ],chart:exhibit('ring-three-king-high-red',4,'小盲拿 A♠️K❤️ 的例子。對 99 是八張，對黑色 88 是十四張，對 A❤️Q❤️ 一張都沒有。')},
    {title:'拿著最大同花，還有哪幾張要再檢查？',explains:['ring-three-jack-six-four','ring-three-wheel-hearts','deep-three-flush','ring-three-jack-hearts'],paragraphs:[
      '50bb，LJ 跟 BTN 的 3bet。J❤️6❤️4🔷5❤️，BTN 拿 A❤️K❤️。對手的 8❤️7❤️ 已經做成小同花，還有 4❤️、9❤️ 兩張能反超。換成 66，希望避開的是所有讓公共牌成對的牌，包含剛才的 4❤️，卻不包含 9❤️。',
      '同樣是 BTN 的 A❤️K❤️，換 UTG+1 跟注，翻牌 A🔷3❤️2❤️，轉牌 5❤️。河牌 4❤️，A 到 5 已經是同花順，怎麼還輸？桌上只有四張紅心，A❤️ 在你手上，對手如果有 6❤️6🔷，剛好做成 2 到 6 的同花順。',
      '回到翻牌就能做同一個檢查。80bb，LJ 的 8❤️7❤️ 跟了 HJ 的 3bet。翻牌 6❤️5❤️4❤️，連 A❤️K❤️ 都一張也追不到。把 4❤️ 換成 Q❤️，8❤️7❤️ 反而得靠 4❤️ 或 9❤️ 來反超。只記得三張都是紅心，會把兩手牌的強弱完全看反。',
      '80bb，小盲加到 10.3bb，HJ 跟，J🔷7❤️3❤️8❤️。小盲拿 J❤️J♠️ 對 T❤️9❤️，七張剩下的紅心要先扣掉 6❤️，否則對手做成同花順。加上十張能補葫蘆或四條的牌，還有十六張能贏。改對 A❤️K❤️，六張能追過同花的紅心就都沒用了。',
    ],chart:exhibit('ring-three-jack-six-four',4,'同樣已經落後，對手拿 66 還有十張能贏，拿 8❤️7❤️ 卻只剩兩張。')},
    {title:'少一張能反超的牌，會改變跟注嗎？',explains:['ring-three-royal','ring-three-jack-heart'],paragraphs:[
      '30bb，UTG+1 跟大盲的 3bet。大盲拿 A☘️A🔷，翻牌 A❤️K❤️Q🔷，轉牌 J☘️。對方有 J♠️T♠️，這次你落後順子，一張 A、三張 K、三張 Q 和兩張 J 能讓你反超。另外三張 T 讓兩家平分，合計等於 10.5 張，約有 23.9% equity。',
      '如果對方是 J❤️T❤️，河牌 Q❤️ 會讓你做成葫蘆，卻讓他做成皇家同花順。九張獨贏剩八張，加上三張平分，約有 21.6% equity。假設最後一次下注是四成池，跟注要 22.2%，這一張就能讓決定反過來。',
      '再換成 K🔷T❤️9❤️J❤️，大盲拿 A♠️A❤️。還是那張 Q❤️，對手拿 TT，你補到最大同花能贏。對方拿 K❤️K♠️，他卻有 9 到 K 的同花順。先看對手底牌的花色有沒有剛好接上公共牌，再把 Q❤️ 算回去。',
    ],chart:exhibit('ring-three-royal',4,'四成池是用來比較的價格。兩手 JT 分開算，實戰要按對手採用這個尺寸的組數加權。',1)},
    {title:'兩手都是最大順，可能只有一邊值得加注',explains:['ring-three-shared-nuts'],paragraphs:[
      '80bb，CO 拿 K♠️Q🔷 3bet，UTG 跟。A❤️J🔷6☘️T❤️，兩家如果都有 KQ，表面上都是最大順。但對手拿 K❤️Q❤️，你有九張河牌會輸，另外 35 張平分，沒有一張能獨贏。你只分到 35 ÷ 88，約 39.8%。',
      '假如雙方再放 10bb，你從多出的 20bb 只能拿回約 7.95bb。對方換成 JJ，雖然有十張河牌能反超你，另外 34 張卻都是你獨贏。如果對手願意拿 JJ 跟注，就有機會向這批牌拿價值。對手也拿 KQ 時，先確認哪一邊還能補花。',
    ],chart:exhibit('ring-three-shared-nuts',4,'對 K❤️Q❤️ 的九張輸牌，比對 JJ 的十張輸牌更不利。差別在其餘河牌能贏整池還是只能平分。')},
  ],
  rule:'轉牌多了一張同花色，先挑對方最常跟的強牌和聽牌各一手。自己落後時，扣掉補到仍然輸的牌，把平分折半。自己領先時，改算對方真正能反超的牌，再看有多少較弱的牌願意跟你的下一注。',
};
