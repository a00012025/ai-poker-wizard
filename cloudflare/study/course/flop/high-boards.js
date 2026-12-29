import {grid,exhibit,buttonDepth,defence,firstBets} from './evidence.js';

import {chart} from '../../lesson-chart.js';
import {madeShare} from '../../content/flop/deep-first-evidence.js';

const kingX='c30-BTN-Ks7d2h-X',kingSmall=kingX+'-vs-R1p15',kingRaise=kingSmall+'-vs-R3p8';
const kingLJ='c30-LJ-Ks7d2h-X-vs-R1p15';
const shortKing='c20-BTN-Ks7d2h-X-vs-R1p1',deepKing='c50-BTN-Ks7d2h-X-vs-R1p2';

export const king={
  id:'family-king',unit:'core-ip-blinds',sources:[
    '@open-boundary-k72','@same-board-missing-seven','button-depth-kings',
    'ring-single-queen-jack','ring-single-second-queen','ring-single-eight-or-seven',
  ],
  family:'king',
  title:'K72 彩虹面，大盲過牌加注的牌有多少連頂對都不到？',
  intro:'30bb，BTN 開到 2.1bb，BB 跟。K♠️7🔷2❤️，BB 過牌，BTN 拿 K☘️9🔷 打 1.15bb。BB 加到 3.8bb。這張牌面連一手現成的同花聽牌都找不到，對手拿什麼加注？如果只想到 Kx、兩對、暗三條，很容易把一手能再加注拿價值的牌打得太保守。',
  nodeIds:[kingRaise,kingX,kingSmall,kingLJ],focus:'K9o',holding:'Kc9d',
  sections:[
    {title:'先看 K72 和整類單 K、單 Q 差多少',explains:['button-depth-kings','ring-single-queen-jack','ring-single-eight-or-seven'],paragraphs:[
      '30bb 對大盲，BTN 在單 K 或單 Q 的牌面，平均約 74% 下注，當中以四成底池以內為主。挑出這張 K72 彩虹面，下注升到約 90%，光是打 1.15bb 就占整個範圍的 80%。',
      'BB 拿 QJ，轉牌中 Q 還是輸給 K9。換到 K98，QJ 已經能靠一張 T 成順。翻牌是 Q96，JT 更有兩個點數能成順。即使都只有一張 K 或 Q，小注遇到的抵抗也會差很多。',
    ],comparison:buttonDepth('BB 過牌後，BTN 在單 K 或單 Q 翻牌的下注','king',
      '20、30、50、80bb 的開池尺寸分別為 2、2.1、2.3、2.3bb。只看同一類牌面的平均，不把單張 K72 外推。')},
    {title:'小注把哪些牌留在 BTN 的範圍裡？',paragraphs:[
      '看這張 K72。BTN 拿 AA 幾乎每次打 1.15bb，K9o 也有約 85%。再往下看，76s、A8o 約八到九成也打這個尺寸，連 QJo 都有六成多。拿到 BB 的一對 7，要先確定自己目前還贏過哪些下注。',
      'BB 拿 87 只跟，對方的 QJ 還有六張高牌可以反超。A8 卻只有三張 A，轉牌一張 8 會讓 87 同時中兩對。BB 加到 3.8bb，BTN 的 QJo 約三分之一棄牌，A8o 卻約 85% 跟注。拿 87 能打掉一部分 QJ，還能向 A8 收費。',
    ],range:grid('K72 彩虹面，從 AA 往下看到 QJo','K9o',{'BTN 下注':kingX})},
    {title:'換一個開池位置，A5 和 87 往相反方向調整',explains:['same-board-more-threes'],paragraphs:[
      'BB 對 BTN 的 1.15bb，整體約 28% 過牌加注，8❤️7❤️ 有約 72% 加注。換成 LJ 開同樣的尺寸、翻牌也打 1.15bb，這組 87 只剩約 22% 加注。反過來看 A♠️5♠️，對 BTN 只加注約 9%，對 LJ 卻會加到 84%。',
      '拿 A♠️5♠️ 時，BTN 的小注裡有四成左右是 Q high 或更差的牌，LJ 卻只有約 27%。對 BTN，跟注能留下許多自己還贏得過的高牌。對 LJ，自己更常撞到大踢腳的 A high，加注還能用一張 A 擋掉 AK，也有後門同花和順子可以改善。',
    ],chart:exhibit('open-boundary-k72',2,'對方下注範圍變強，中對較難加注拿價值。較差的 A high 則少了很多單靠跟注能贏的對手。'),
    range:grid('同樣面對 1.15bb 的小注，BB 的過牌加注','87s',{'對 BTN':kingSmall,'對 LJ':kingLJ},1)},
    {title:'回到 K9，跟注和再加注各留下什麼牌？',paragraphs:[
      '固定 BTN 的 K☘️9🔷，BB 加到 3.8bb 的牌有約 45% 沒中對、26% 是一對 7，還有 4% 是一對 2。加起來，約四分之三連頂對都不到。對上這群加注的牌，K9 仍有約 77% equity，約四分之三跟注，另一部分幾乎都加到 8.2bb。兩者 EV 只差約 0.002bb，兩種打法都合理。',
      '再看 A❤️J❤️。LJ 下注被跟，面對大盲的跟注範圍約有 40% equity，換成 BTN 卻還有約 52%。這次 BTN 遇到 3.8bb 加注，AJ 還有約 44%，跟注比棄牌多約 1.28bb。連這些牌都留得下來，就能理解為什麼 BB 的一對 7 可以主動加注。',
    ],chart:chart('BTN 拿 K☘️9🔷，BB 加到 3.8bb 的牌怎麼組成？',()=>[
      ['高牌',0],['一對 2',1,'2'],['一對 7',1,'7'],['一對 K',1,'K'],['兩對',2],
    ].map(([name,category,rank])=>[name,madeShare(kingRaise,'Kc9d',category,rank)]),
      '先扣掉 K☘️ 和 9🔷。這次只算加到 3.8bb 的組合，其他加注尺寸另有不同的分配。',null,'%',0),
    range:grid('BTN 打 1.15bb，面對 BB 加到 3.8bb','K9o',{'BTN 回應':kingRaise},1)},
    {title:'同樣拿 K9，換到大盲，20bb 和 50bb 還會加注嗎？',explains:['same-board-missing-seven','same-board-both-sevens'],paragraphs:[
      '把 K❤️9🔷 發給大盲。20、30、50bb，BTN 開池被跟，在 K♠️7🔷2❤️ 上分別打 1.1、1.15、1.2bb，都約兩成池。大盲選擇加到 3.65、3.8、4bb 的頻率從 89% 降到 58%，再降到 38%。剩下的牌裡，有一部分加得更大，跟注也從不到 1% 升到 44%。',
      '如果是擔心加注以後只會被更好的牌跟，先看一個數字。固定大盲手上這兩張牌，各自加到剛才的尺寸，遇到跟注時還有約 76%、78%、80% equity。其實愈深愈高。要找差別，就得看被跟以後還剩多少籌碼。',
      '想慢打暗三條，也可以先數對方能用來跟注的兩對。35bb，LJ 開池，BB 跟。K❤️7🔷3☘️ 上，大盲的 7♠️7☘️ 擋掉 LJ 全部的 K7s，拿 33 卻一組都沒擋。面對 1.95bb，33 加到 7.35bb 比只跟多賺約 0.17bb，這組 77 反而少賺約 0.29bb。',
    ],range:grid('大盲先過牌。選 K9o，固定 K❤️9🔷 比較三個深度','K9o',{'20bb':shortKing,'30bb':kingSmall,'50bb':deepKing},1)},
    {title:'翻牌能向一對 7 收費，後手還有三倍底池，準備再打幾街？',paragraphs:[
      '換到 BTN。三個深度面對這次過牌加注，8♠️7♠️ 幾乎每次都跟，K🔷8❤️ 至少也有八成跟注。拿 K❤️9🔷 確實能向它們拿價值。但跟完以後，20bb 的底池 12.8bb，剩 14.35bb。50bb 的底池 14.1bb，剩 43.7bb。',
      '一對 7 願意跟一次便宜的加注，接下來卻得面對兩街。越深，想繼續向一對 7 收費，就越要控制後面的下注尺寸，也得顧慮遇到 KQ、兩對和暗三條可能多輸多少。',
      '如果轉牌發 9☘️，大盲現在是頂兩對，連 KQ 也落後了。三個深度的 K❤️9🔷 都有約 93% equity，這次打深後，主動下注的頻率反而上升。這手牌到了轉牌，想跟對手打的底池大小已經不同了。',
    ],range:grid('BTN 面對過牌加注，先看 87s，再看 K8o 和 KQo','87s',{'20bb':shortKing+'-vs-R3p65','30bb':kingRaise,'50bb':deepKing+'-vs-R4'},1)},
    {title:'手上只有 Q high，什麼樣的過牌加注還能跟？',explains:['ring-single-second-queen','three-boundary-king'],paragraphs:[
      '50bb，CO 開池，BB 跟注。K♠️7🔷2❤️，CO 打 2bb，被大盲加到 7.55bb。你拿 Q🔷J🔷，對這個尺寸約有 35% equity。換成 Q☘️J☘️ 也有約 34%。要補 5.55bb 爭 21.2bb，看起來都超過 26% 的門檻。',
      '但跟完還有 40.15bb。轉牌發 T🔷，兩手都在等 A 或 9 成順，方塊那組最多還有七張不重複的方塊能成花。翻牌跟注比棄牌多賺約 0.85bb，梅花那組卻只多約 0.07bb。',
      '這個大尺寸很少出現。固定任一組 QJ，BB 都不到 1% 加到 7.55bb。梅花那組雖然以棄牌為主，跟注的 EV 也略高於棄牌，可能有收斂誤差。複盤先看有後門花時，哪幾張轉牌能繼續對抗大注，比背下兩組 QJ 的頻率更有用。',
    ],range:grid('K72，CO 打 2bb，大盲怎麼加？遇到 7.55bb 時，CO 怎麼跟？','QJs',{'BB 對 2bb':'srp50-co-bb-Ks7d2h-X-vs-R2','CO 對 7.55':'srp50-co-bb-Ks7d2h-X-vs-R2-vs-R7p55'},1),
    chart:exhibit('ring-single-second-queen',3,'先找桌上沒有的花色。只有梅花這一組，轉河都來梅花也不能成花。',1)},
    {title:'同樣的 K72，4bet 底池要重新找能跟注的口袋對',explains:['four-boundary-kings'],paragraphs:[
      '80bb，CO 開到 2.3bb，BTN 加到 8bb，CO 4bet 到 21bb，BTN 跟注。CO 拿 QQ 打四分之一池，BTN 的 99 到 JJ 幾乎全跟。換成 LJ 開 2.3bb、SB 加到 10.3bb、LJ 再加到 22bb，SB 跟注後過牌，面對同樣比例的下注，連 JJ 都只跟約 17%。',
      '拿 J🔷J☘️ 來看，LJ 下注裡的 AA 和 AK 合計約 45%，CO 只有約 28%。同樣面對小注，先看對方還有多少 AA 和 AK，再決定自己的口袋對能跟到哪一手。',
    ],chart:exhibit('four-boundary-kings',1,'同一張 K72 彩虹面。第一桌 BTN 有位置，第二桌 SB 沒位置，翻前範圍和後續實現 equity 的機會都不同。')},
  ],
  rule:'乾燥面看到過牌加注，先用自己下注的弱牌估計對方一對能加到多薄。下注範圍裡還有大量高牌，對手不必等到頂對才加注。翻前已經多次加注，就先確認這些弱牌還在不在。',
};

const broadX='c30-BTN-KhTd5h-X',broadSmall=broadX+'-vs-R1p15';
const flat='hj-KhTd5h-X',reraised='hj3-KhTd5h-X';

export const broad={
  id:'family-broad',unit:'core-ip-blinds',sources:[
    'core-board-two-high-cards','@ring-single-broad','ring-single-red-queen','ring-single-four-king',
    'ring-single-ace-high','ring-single-nine-turns','ring-single-price-of-gutshots',
    'ring-single-price-of-jack-ten','ring-single-gutshot-four','ring-single-two-pair-jam',
    'ring-single-jack-fold','deep-seats-double-gutshot','deep-seats-hearts','opener-btn-lower-hearts',
  ],
  family:'broad',
  title:'兩張高牌的翻牌，先找願意跟注的中對，再選下注的聽牌',
  intro:'30bb，BTN 開到 2.1bb，BB 跟注。翻牌 K❤️T🔷5❤️，BB 過牌。K🔷J☘️ 可以向哪些牌拿價值？很多人第一個想到更差的 K，其實面對常見的小注，較差的 K 很常直接加注。想知道下注以後有哪些牌願意跟，也得看看 Tx 和聽牌。',
  nodeIds:[broadX,broadSmall,flat,flat+'-vs-R3p7',reraised],focus:'KJo',holding:'KdJc',
  sections:[
    {title:'兩張高牌，讓哪一邊多了可以下注的牌？',explains:['family-broad','ring-single-ace-high','ring-single-nine-heart'],paragraphs:[
      'BTN 對 BB，30bb 的多高張翻牌平均約 89% c-bet，只有單 K、單 Q 則約 74%。K 和 T 同時出現，BTN 有全部 KK、TT，還有 AK、KQ、KJ，很多沒中對的 QJ、Q9、J9 也帶順子聽牌。翻前沒選 3bet 的 BB，則少了一些最強的高牌。',
      '固定 KT5，BTN 的下注率和這一類平均相近，約 89%。BTN 拿 K🔷J☘️，約 63% 打 1.15bb。把目光移到 ATs、T9o 和 QJo，這幾手也都常用這個尺寸。BB 的一對 K 對這批下注還很有價值。',
    ],range:grid('K❤️T🔷5❤️，BTN 過牌和各尺寸下注的分配','KJo',{'BTN 下注':broadX},1)},
    {title:'小注被跟，對手的 Kx 可能比預期少',explains:['ring-single-red-queen'],paragraphs:[
      'BB 面對 1.15bb，K9o 超過九成加到 5.55bb。相反地，T9o 約 96% 平跟，A5o 幾乎全跟，QJo 和 Q9s 都有四分之三左右跟注。BTN 拿 KJ，跟注和加注兩邊都找得到自己領先的牌。',
      '這時拿 K🔷J❤️ 擋掉對手的 Q❤️J❤️，少了一手同時聽雙頭順和同花的強牌。它打超過四成底池的比例從 K🔷J☘️ 的 14% 增到 43%。兩手都能向 Tx 收費，但別只因為拿了一張大紅心就預設一定要打大。K🔷J❤️ 打 1.15bb 和 4.75bb 的 EV 差不到 0.03bb。',
      '還要看同一張紅心擋不掉什麼。80bb，CO 對 BB。翻到 A❤️T❤️8🔷，拿 A♠️Q❤️ 擋住 K❤️Q❤️ 和 Q❤️J❤️，卻沒擋住 J❤️9❤️。這手牌除了紅心，還有 Q 和 7 能反超。',
    ],range:grid('面對 1.15bb，對照 K9o、T9o 和 QJo','T9o',{'BB 回應':broadSmall})},
    {title:'同樣拿 KQ，從 KT4 換成 AK4，還有誰願意跟小注？',explains:[
      'ring-single-four-king','ring-single-low-kicker','ring-single-pair-sevens','ring-single-nine-turns',
      'deep-seats-double-gutshot','deep-seats-hearts','opener-btn-lower-hearts',
    ],paragraphs:[
      '60bb，HJ 開池，BB 跟注。把 K❤️T❤️4🔷 的 T❤️ 換成 A❤️。兩張翻牌，HJ 的範圍 equity 都在 62% 附近，翻牌報表的下注率卻從約 99% 降到 50%。差距最大的是小注。KT4 有約 61% 的牌打不超過四成池，AK4 連 3% 都不到。',
      '拿 K☘️Q❤️，先看大盲的 A♠️J♠️。在 KT4 上你對它還有約 78% equity。換成 AK4，對手中了頂對，剩下約 23%。但大盲拿 K🔷T♠️ 時剛好反過來。KT4 他有兩對，AK4 他卻只剩一對 K，踢腳還比你小。',
      '這兩組是指定對手後的攤牌比較，報表只能確認整體少打。想把這個判斷帶到其他牌面，先挑兩三手原本願意跟小注的牌，問自己換了牌面以後，還能向哪幾手收費。',
      '拿兩對也能這樣比。QJ7 上拿 Q7 還贏 J7。換成 AQ7，一樣是 Q7，卻已經沒有更小的兩對。遇到大盲過牌加注時，他會不會拿一對 A 這樣打，就比他有多少兩對重要得多。',
    ],chart:exhibit('ring-single-four-king',3,'以大盲已經過牌為前提，小注和較大下注加起來才是 HJ 的總下注率。',1)},
    {title:'把 BTN 換成平跟的人，同樣的 KT5 還能打多少？',paragraphs:[
      '現在 HJ 開到 2.1bb，BTN 平跟，兩盲棄牌。底池 6.7bb，HJ 過牌。BTN 的 AKs 在翻前都已經 3bet，KQs 四組都會平跟，QJs 則只留下約 1.8 組。翻牌發出 K❤️，KQs 又少了一組。HJ 過牌仍然能有 AK 和 TT。這時 BTN 只打約四成。',
      '如果 BTN 改成 3bet 到 6.3bb，HJ 跟注再過牌，AKs 就全在 BTN，HJ 的 AK 則已經全下。這張翻牌上，BTN 能打到約 73%。同樣有位置、同樣看到對手過牌，兩個範圍裡用來拿價值的頂對已經完全不同。',
    ],comparison:firstBets('K❤️T🔷5❤️，輪到 BTN 時',{'開池對 BB':broadX,'平跟 HJ':flat,'3bet HJ':reraised},
      '開池和 3bet 的兩欄是 c-bet。平跟 HJ 的一欄是看到開池方過牌後，BTN 主動下注。',1)},
    {title:'平跟進來，卡順怎麼比雙頭順更常下注？',explains:['ring-single-gutshot-four','ring-single-price-of-gutshots'],paragraphs:[
      '只看 HJ 開池、BTN 平跟。BTN 的 Q♠️J♠️ 有雙頭順，對 HJ 的過牌範圍約 45% equity。Q♠️9♠️ 只等一張 J，約 31%。但是前者只有約 12% 下注，後者卻有 42%。',
      'BTN 有位置，過牌就能免費看下一張。QJ 可以靠 A 或 9 做成最大順，一旦下注再被加注，就得再跟一次才能看轉牌。Q9 目前還輸給不少沒中對的高牌，打掉其中一部分有好處，但碰到對方的 AQ，轉牌來 J 就是兩家一起成順，自己的還比較小。',
      '拿 Q❤️J❤️，遇到加注還有約 51% equity，下注也回到六成左右。決定要不要打，除了數 outs，也要比較過牌的 EV。',
    ],chart:exhibit('core-board-two-high-cards',4,'都在 HJ 過牌後決定。Q❤️9❤️ 同時聽花和卡順，J❤️ 既補順又補花，只能算一次。')},
    {title:'用 HJ 的防守檢查哪些詐唬能成功',explains:['ring-single-jack-fold','ring-single-two-pair-jam','ring-single-price-of-jack-ten'],paragraphs:[
      'BTN 打 3.7bb，HJ 拿 99 約有 58% 棄牌，但 ATs、QJs 幾乎都跟，AKo 過半會加注。拿 Q9 不容易直接打掉 QJ，確實有機會打掉一些領先自己的口袋對。',
      '再看 TT 和 55。TT 幾乎全跟，55 卻常加到 8.35bb。TT 擋到一大塊願意跟的 Tx，讓 BTN 保留更多詐唬有好處。拿 55，對方的頂對、中對和順子聽牌都還在，比較有機會現在就把底池做大。',
      '想用卡順加大詐唬尺寸，先問被你針對的中對會不會棄。像 CO 平跟 UTG+1，在 A❤️J❤️2🔷 拿 Q❤️T❤️，若對方拿一對 J 跟 2bb 也跟 9bb，打大就沒能多打掉任何一手 Jx。要是 Jx 開始棄牌，才有機會補回被其他強牌跟注的損失。',
    ],range:grid('HJ 過牌後面對 3.7bb','TT',{'HJ 回應':flat+'-vs-R3p7'})},
  ],
  rule:'多高張翻牌先找誰有頂對好踢腳，再看次一級的對子願意跟到多大。拿聽牌則要算兩次，一次看免費發下張牌值多少，一次看被加注還剩多少機會。雙頭順有時更值得留下來免費看轉牌。',
};

const jackLJ='c30-LJ-Jd5h3h-X',jackBtn='c30-BTN-Jd5h3h-X';
const jackBets={LJ:jackLJ,BTN:jackBtn};
const jackPrices={'對 LJ':jackLJ+'-vs-R1p15','對 BTN':jackBtn+'-vs-R1p15'};

export const jack={
  id:'family-jack',unit:'core-ip-blinds',sources:[
    'core-board-density','@ring-single-jack-hearts','same-flop-jack','draw-heart',
    'ring-single-lead-three','ring-single-nine-cut','ring-single-lost-runouts','ring-single-ace-catch',
    'ring-single-jack-again','ring-single-big-ten','ring-single-two-low-draws','deep-seats-tens',
  ],
  family:'jack',
  title:'單 J、單 T 面，為什麼從中位到後位要逐步增加過牌？',
  intro:'30bb，LJ 拿 K☘️T☘️ 開到 2.1bb，只有 BB 跟注。翻牌 J🔷5❤️3❤️，BB 過牌。K high，沒有紅心，也沒有現成的順子聽牌，LJ 卻每次都下注。改成 BTN 開一樣大，這組 KT 約八成過牌。手牌沒變，有位置的優勢也沒變，差別從其他手牌找。',
  nodeIds:[jackLJ,jackBtn,...Object.values(jackPrices)],focus:'KTs',holding:'KcTc',
  sections:[
    {title:'從 UTG 往後移，超對有沒有變少？',explains:['family-jack','deep-seats-tens'],paragraphs:[
      'BB 跟注、過牌，單 J 或單 T 的翻牌，UTG 約 98% 下注，LJ 約 95%，到了 CO 約 81%，BTN 約 68%。拿出 J53，LJ 和 BTN 明明都有全部的 QQ、KK、AA，一樣是十八組超對。',
      '但加上其他牌後，這十八組占 LJ 約 5.8%，在 BTN 只占約 3.1%。BTN 多開的牌裡有不少 T8o、K6o 這種沒配到也沒強聽牌的牌。若每一手都打，BB 只要拿到普通的一對，對整段下注的勝率就會比面對 LJ 好得多。',
    ],chart:exhibit('family-jack',2,'開池越晚，範圍多出來的牌通常比超對弱。這張圖比較整類翻牌，接下來只看 J53。')},
    {title:'先看弱牌少打了多少，再看中間的一對',paragraphs:[
      'J53 上，LJ 幾乎每手都打。BTN 的 KQo 有約 43% 過牌，KTs 約 59%。同樣是 KT，兩張紅心有同花聽牌，過牌只有約 31%。沒紅心、沒配對的 K☘️T☘️，就有接近八成留在過牌。',
      '再找 88。這手牌暫時領先兩張高牌，BTN 卻有一半以上過牌。面對 BB 的 KQ，下一張 K 或 Q 都會反超。對上 76，轉牌開 7 或 6 還是自己贏，真正怕的是一張 4。想靠下注保護，得先看這些牌願不願意棄牌。',
    ],range:grid('BB 過牌，對照 LJ 和 BTN 的 KTs、88','KTs',jackBets)},
    {title:'下注能不能打掉原本擔心的高牌？',explains:['ring-single-two-ends','ring-single-lead-three'],paragraphs:[
      '面對 BTN 的 1.15bb，BB 的 KQo 幾乎都繼續，76s 還有約六成加注。拿 88 打這個尺寸，既打不掉上述兩手，碰到加注還得再投入籌碼。8🔷8☘️ 打 1.15bb 和過牌的 EV 只差約 0.005bb。',
      '換成 K☘️T☘️ 打同一注，扣掉自己手牌後，BB 對 LJ 約有 34% 棄牌，對 BTN 卻只棄 25%。看一個具體例子，BB 的 A🔷8♠️ 對 LJ 直接棄牌，對 BTN 卻幾乎全跟。想靠 K high 打掉一手更好的高牌，後位確實比較難。',
      '中對需要保護，小盲平跟進來也可能有理由領打。30bb，CO 開池，SB 平跟。T❤️6❤️3🔷 上，如果 CO 的 AK 沒有聽花，兩家過牌發出一張 A 或 K，幾乎威脅不到 33，卻直接反超 65。這才是 65 比 33 更希望現在就打掉 AK 的原因。',
    ],comparison:defence('BB 過牌後面對 1.15bb 的整體回應',jackPrices,
      '整體和指定 KT 後的棄牌率會有一點差別，因為實際拿到的兩張底牌不能再出現在另一家手上。'),
    range:grid('BB 的 A8o、KQo 和 76s 怎麼防守？','A8o',jackPrices,1)},
    {title:'A high 想過牌加注，紅心放在哪一張？',explains:['ring-single-ace-diamond','ring-single-ace-catch','ring-single-jack-again'],paragraphs:[
      '對 LJ 的 1.15bb，拿 A❤️8♠️ 約 65% 加注。換成 A🔷8❤️，同樣有後門同花，卻只剩約 8%。拿 A❤️，對手不可能有 A❤️K❤️ 或 A❤️Q❤️，少了幾手很難棄牌的強聽牌。轉牌發紅心，自己也多了河牌能補成最大同花的機會。',
      '對 BTN，兩手都幾乎只跟。BTN 多出的弱高牌讓 A high 的跟注更有價值。回到對 LJ 的 A❤️8♠️，跟注和加到 5.55bb 也只差約 0.004bb，可能在收斂誤差內。記得哪些花色有加注的理由，就比硬背加注率實用。',
      '到了轉牌，這個效果可能反過來。你拿 A❤️A🔷 在 J❤️9❤️6🔷 過牌跟注，轉牌 2☘️。自己已經不可能補成同花，手上的 A❤️ 卻還擋住好幾組本來可能繼續半詐唬的聽花。這時候想抓詐，反而不希望拿著那張 A❤️。',
    ],chart:exhibit('core-board-density',4,'先固定一個對手比較花色，再固定 A❤️8♠️ 比較開池位置。兩次改變的條件不同。')},
    {title:'從 20bb 加深到 80bb，哪些牌更怕被加注？',explains:['ring-single-two-low-draws','ring-single-lost-runouts'],paragraphs:[
      '只看 BTN 對 BB，單 J、單 T 平均約七成 c-bet，20bb 到 80bb 之間來回變化，沒有一路下降。反而是超過四成底池的下注從約 22% 增到 33%。改碼量時，多看尺寸和後續加注的代價。',
      '回到實戰的 K☘️T☘️。這手在 BTN 雖然常常過牌，打最小注和過牌的 EV 還是很接近。這一課真正可以帶走的是，當自己開池多出很多沒中對的牌，要有一部分願意過牌，優先從沒有好後門、又打不掉較好高牌的組合開始。',
      '遇到大注，把能繼續的牌先找出來。50bb，LJ 開池，CO 跟。T❤️7🔷4❤️ 上，假設 LJ 打 4bb，CO 用暗三條、聽花和 AT 全下，跟注要 42.6% equity。拿 9❤️8❤️ 約有 44%，6❤️5❤️ 卻只有 40%。兩手都聽花和雙頭順，碰到對方也聽花，成花後能贏哪些小同花才有差。',
    ],comparison:buttonDepth('BB 過牌，BTN 在單 J 和單 T 翻牌的決定','jack',
      '以 BTN 到達決策時的整個範圍比較。20bb 開到 2bb，30bb 開到 2.1bb，50bb、80bb 都是 2.3bb。')},
    {title:'沒有大盲參與時，還要看後位少了哪些不同花牌',explains:['ring-single-nine-cut','ring-single-three-sets','ring-single-big-ten'],paragraphs:[
      '50bb，CO 開池，BTN 平跟，兩盲都棄牌。J🔷3❤️2❤️ 和 J🔷9❤️3❤️ 都有紅心聽牌。翻牌報表裡 CO 的 c-bet 從約 8% 增到 23%。這次換了中間那張牌，多出來的兩對並沒有平均分給兩家。',
      '翻前 CO 拿 J9o 會開，BTN 拿 J9o 跟注卻要虧約 0.18bb，整手都棄。扣掉桌上的 J🔷 和 9❤️，J9 還有九組，CO 九組都在。BTN 只剩黑桃和梅花兩組 J9s，各自約 96% 平跟。',
      'J32 上，CO 兩對以上的比例比 BTN 低。換成 J93，反過來略高。這是兩邊翻前範圍碰到這兩張牌的結果。要再判斷哪一手 Jx 該打，還需要看 BTN 能跟注的較弱對子和聽牌。',
      '翻牌中暗三條，也得把自己的牌扣進去。例如 50bb，UTG 對 BB。J❤️9🔷5❤️ 上，拿 JJ 讓大盲的頂對從約 58 組降到 19 組。若一對 9 會棄牌，拿 99 反而留下更多能跟大注的 Jx。',
    ],range:grid('CO 有哪些 J9，BTN 又留了哪些？','J9o',{'CO 開池':'c50-CO','BTN 回應':'d50-CO-BTN-2'}),
    chart:exhibit('ring-single-nine-cut',1,'只比較拿到兩對以上的比例。J9o 在 CO 的開池 EV 約 0.001bb，本身就接近邊緣。',1)},
  ],
  rule:'換位置先比超對和強頂對占整個範圍多少，再檢查小注能否打掉 A high、兩張高牌或帶後門的牌。碰到對手還能用一對和聽牌大量加注，先讓部分有攤牌價值的牌留在過牌。',
};

const lowBtn='c30-BTN-9h7h3d-X',lowLJ='c30-LJ-9h7h3d-X';
const nines='core-middle-deep-nines',overpair='core-middle-deep-overpair';

export const small={
  id:'family-small',unit:'core-ip-blinds',sources:[
    'core-middle-deep-overpair','core-middle-deep-nines','low-open','button-depth-nines',
    'ring-single-eight-turn','ring-single-change-eight','ring-single-aces-jam',
    'ring-single-ten-point','ring-single-nine-red','ring-single-six-five',
    'ring-single-small-stab','ring-single-heart-nine','ring-single-equal-raises',
    'ring-single-low-draw-bet','ring-single-free-river',
  ],
  family:'small',
  title:'低張散面，什麼時候該少打幾手，留下來的卻打更大？',
  intro:'30bb，BTN 開到 2.1bb，BB 跟注。翻牌 9❤️7❤️3🔷，BB 過牌。A☘️Q🔷 兩張高牌沒中，KJ 也沒中。如果這一注只能打掉 KJ，卻連一對 3 都打不掉，AQ 還有多想下注？先用這兩手找出詐唬的對象，接著再回頭看超對。',
  nodeIds:[lowBtn,lowBtn+'-vs-R3p15',lowLJ,lowLJ+'-vs-R4p75'],focus:'AQo',holding:'AcQd',
  sections:[
    {title:'碼量加深，總下注率沒變，尺寸卻變大了',explains:['low-open'],paragraphs:[
      'BTN 對 BB，低張散面從 20bb 到 80bb，平均下注都在六成附近。改看超過四成底池的部分，卻從約 26% 漲到 44%。翻牌沒有現成的順子，雙方仍可能有很多一張牌就能成順的聽牌。',
      '只看 30bb 的 973。BTN 約 39% 過牌，另有約 45% 打超過四成底池。88、87s 這類能贏高牌、被加注卻很難受的牌，和想趁現在向頂對、聽牌拿價值的超對，不一定適合用相同尺寸。',
    ],comparison:buttonDepth('低張散面，BB 過牌後 BTN 的下注','small',
      '20、30、50、80bb 分別開到 2、2.1、2.3、2.3bb。兩個下注欄都以完整範圍計算。')},
    {title:'AQ 下注，先看對手肯不肯棄掉一對',explains:['family-small'],paragraphs:[
      '底池 5.7bb，BTN 打 3.15bb。BB 的 KJo 約有一半棄牌，43s、K3o 和 A3o 卻幾乎都繼續。打掉 KJ 能保護 AQ 目前的領先，若能打掉 43，才是把一手已經領先 AQ 的牌直接逼走。',
      '所以拿 A☘️Q🔷，有接近九成會過牌。換成 A❤️Q❤️，對手若用一對跟，還可以聽最大同花，下注就多了一些。再看 KTo，約 58% 下注。大盲拿 A6o 遇到 3.15bb，約四分之三棄牌。打掉 A6 對 K high 有價值，對 AQ 卻少了一手自己領先的牌。選詐唬時要知道，對手棄掉的那一批和自己的牌現在誰領先。',
    ],range:grid('9❤️7❤️3🔷，BB 面對 3.15bb','43s',{'BB 回應':lowBtn+'-vs-R3p15'})},
    {title:'TT 和 AA 都能向一對 7 拿價值，誰更需要保護？',explains:['ring-single-small-stab','ring-single-heart-nine'],paragraphs:[
      'BTN 的 TT 有約 88% 打 4.75bb，AA 只有約 18%。兩手都是超對，為什麼反而是比較小的那手更常打大注？',
      '換到同樣開 2.1bb 的 LJ，還是這張 973。先看大盲碰到 4.75bb 怎麼回應。連 87s、Q7s 這些第二對都會跟注。扣掉 LJ 自己的底牌，T♠️T☘️ 對大盲整個跟注範圍有 70.8% equity，A♠️A☘️ 有 71.6%。兩手打這一注，都能向不少弱牌拿價值。',
      '差別還在大盲棄掉的牌。假設對手有 KQ，面對 TT 有六張高牌能在轉牌反超，面對 AA 卻連中一對都贏不了。實際上，LJ 拿這兩組超對打 4.75bb，大盲都接近一半棄牌。這批棄牌對 TT 平均還有 17.6% equity，對 AA 只剩 9.5%。同樣是價值下注，TT 多了保護自己這一對的好處。',
    ],range:grid('TT 和 AA 的下注尺寸，換到 BB 看 87s、Q7s 和 KQo 怎麼回應 LJ','TT',{
      'BTN 開池':lowBtn,'LJ 開池':lowLJ,'BB 對 LJ':lowLJ+'-vs-R4p75',
    },1),
    chart:exhibit(overpair,4,'固定 LJ 開池。打 4.75bb 比過牌多賺的 EV，從 TT 到 AA 逐步下降。',1)},
    {title:'只換一張小牌，能讓大盲多幾組強聽牌？',explains:['button-depth-nines','ring-single-free-river'],paragraphs:[
      '35bb，UTG+1 開到 2.2bb，BB 跟注再過牌。9🔷4❤️2❤️ 改成 9🔷8❤️2❤️，BB 沒有一對、卻能靠兩種點數補成順子的牌，從約 5.5 組增到 35 組。JT 就是差別最大的其中一手，現在 7 或 Q 都能成順。',
      '拿 A♠️K♠️ 對上不同花 JT，在 942 有約 74% equity，換成 982 只剩約 51%。對手有 J❤️T❤️，到了 982 更只剩約 30%。雖然都是低張散面，AK 想便宜地一路贏到攤牌，難度已經完全不一樣。',
      '換 BTN 開池也能用這個方法。35bb，翻牌從 932 換成 963，BB 除了 54，又多了 75 和 87 能靠兩個點數成順。75 看起來少了一張 4，但轉牌不只 4 能用，還能靠一張 8 和桌上的 9 做成九高順。',
    ],chart:exhibit(nines,3,'固定兩張高牌和翻牌的花色。先只把 4 改成 8，再讓 JT 多一個同花聽牌。')},
    {title:'20bb，CO 在 742 少打，拿 88 也要一起少打嗎？',explains:['ring-single-change-eight','ring-single-eight-turn','ring-single-low-draw-bet'],paragraphs:[
      'CO 開池，BB 跟。9🔷4❤️2❤️，大盲幾乎全部過牌，CO 約 87% 下注。換成 7🔷4❤️2❤️，大盲約 12% 領打，過牌以後 CO 也只打約 56%。換算每一百次發出 742，大約四十九次由 CO 先打。',
      '先看翻前。大盲的 65s 和 65o 都會平跟。942 上，65 只等 3。換到 742，又多了 8 能成順。原本就在聽雙頭順的 53 也沒少，於是大盲的雙頭順從十六組增加到三十二組。',
      '但 CO 拿 8♠️8☘️，剛好擋掉兩張 8。大盲若是 6♠️5♠️，只剩六張牌能在轉牌補順。若是 9♠️7♠️，CO 的 88 從落後頂對變成領先一對 7。整體少打有翻牌報表支持，這手超對卻還有很多能收費的牌。單靠這張報表，無法判定它也要少打。',
    ],range:grid('20bb，大盲面對 CO 開池，65o 和 53o 留了幾組？','65o',{'BB 翻前':'c20-BB-CO'}),
    chart:exhibit('ring-single-change-eight',1,'兩對只多約一組。比起只數兩對，更值得看的是 65 從卡順變雙頭順。',1)},
    {title:'總下注變少，大注次數反而增加',explains:['core-middle-deep-nines'],paragraphs:[
      '回到 UTG+1 的範圍。942 上每一百次會下注約 91 次，其中約 18 次超過四成底池。982 只下注約 60 次，卻有約 54 次超過四成。也就是一旦決定下注，九成都打得比較大。',
      '這兩個調整可以一起發生。沒中又怕被加注的 AK 可以多過牌。拿到能承受加注的手牌，又有許多更差的一對和聽牌可以收費，便更有理由現在多打一些。實戰看到 9 高，第二張究竟是 4 還是 8，可能比那張 9 本身還重要。',
    ],chart:exhibit(nines,0,'四欄的分母都是輪到 UTG+1 的所有牌。要算下注中有多少打大，用大注頻率除以總下注頻率。')},
    {title:'下注被推，先看對手願意用哪些聽牌全下',explains:[
      'ring-single-aces-jam','ring-single-ten-point','ring-single-nine-red',
      'ring-single-six-five','ring-single-equal-raises',
    ],paragraphs:[
      '30bb，UTG 開到 2.1bb，BB 跟注。9❤️8🔷4❤️ 上，BB 過牌，UTG 拿 A♠️A❤️ 打 2bb。如果 BB 把剩下的 27.9bb 都推進來，你要補 25.9bb 爭 61.5bb，需要約 42% equity。',
      '先假設大盲只會拿兩對以上和同時聽順、聽花的牌推。這組 AA 對上 J❤️T❤️ 有約 48%，把兩對和暗三條加回去，卻只剩約 32%。再假設他連只聽花的牌也推，才回到約 49%。兩次的 AA 都有同一張 A❤️，決定能不能跟注的關鍵，是他願意推哪些牌。',
    ],chart:exhibit('ring-single-aces-jam',3,'固定兩對以上都推。每一種 AA 各比兩次，先只加同時聽順和聽花的牌，再把所有聽花都放進來。這裡用翻前範圍試算勝率，沒有假設大盲實際會推這麼多。',1)},
  ],
  rule:'低張散面先看大盲有多少一對和聽牌願意跟大注。兩手超對都能拿到價值時，再比哪手更怕讓高牌免費看轉牌。換成沒中的高牌想詐唬，才需要確認這個尺寸能打掉哪些原本領先自己的牌。',
};
