import {evidence,sizeTable} from './evidence.js';

const unit='core-turn-xrc';
const btn='c30-BTN-Ks7d2h-X-vs-R1p15-vs-R3p8-C-';
const nine=btn+'9c';
const lj=nine.replace('BTN','LJ');
const blind='iso-Ks7d2h-X-vs-R2-vs-R5p95-C-9c';
const cards=[btn+'7c',nine,btn+'Ac'];
const names=['7☘️','9☘️','A☘️'];
const card={
  id:'core-turn-raise-card',unit,sources:['@raised-turn-nine'],
  title:'K72 過牌加注被跟，轉 7 有八成多會下注，轉 A 為什麼連兩對都過牌？',
  focus:'K7o',holding:'Kh7s',
  intro:'30bb，BTN 開到 2.1bb，BB 跟。翻牌 K♠️7🔷2❤️，大盲過牌，BTN 打 1.15bb，BB 加到 3.8bb，BTN 跟注。現在底池 13.3bb，各剩 24.1bb。只換一張轉牌，大盲繼續下注的頻率從 86% 降到 36%，再降到幾乎為零。',
  sections:[
    {title:'翻牌加注裡有多少 7，跟注裡有多少 A？',paragraphs:[
      '先看轉 7☘️。大盲還有約 18% 帶 7，BTN 只有約 7%。大盲在翻牌除了拿 Kx 加注，也拿一批 7x 加注。這批牌現在成了三條，對手一對 K 很難追上。',
      '換 A☘️。大盲的牌裡只有 6% 帶 A，BTN 卻有約 29%。很多在翻牌願意用 A high 跟注的牌，現在超過大盲原本在打價值的 Kx。要是大盲拿 K❤️7♠️，仍然有約 85% equity，卻也跟著其他牌一起過。',
      '9☘️ 介於中間。大盲拿 KQo 大多繼續下注，光是打 11.05bb 就占了 71%。K❤️7♠️ 兩對卻約 97% 過牌。整體打少一點，有時候是把強牌留到對方下注再回應。',
    ],comparison:sizeTable('大盲過牌加到 3.8bb 被跟，三張轉牌怎麼打？',cards,names,['總下注','4.4bb','7.3bb','11.05bb'],['bet','R4.4','R7.3','R11.05'],'三個尺寸以外，另有少量小注。轉 A☘️，大盲幾乎沒有主動下注。',1),
    range:{label:'切換轉牌，對照 BB 的 KQo、K7o 和 JTo',ids:cards,labels:names,hand:'KQo',after:2}},
    {title:'大盲難得在 7☘️ 過牌，BTN 拿 AQ 可以打掉誰？',paragraphs:[
      '大盲只剩約 15% 過牌。BTN 拿 A♠️Q❤️，這時候約九成打 2.65bb 進 13.3bb。它原本就贏 T9、98，為什麼還要拿這手牌下注？',
      '大盲拿 T🔷9❤️ 或 9🔷8❤️，面對這個小注有 95% 以上棄牌。這兩組目前都輸 AQ，卻還有六張河牌能反超。A2、K3 這些已經領先 AQ 的牌則很少棄。這一注的好處之一，是用不高的代價阻止兩張高牌免費看河牌。',
      '打 2.65bb 和過牌差約 0.01bb，打 7.3bb 卻少賺約 0.45bb。能打掉一些較弱的牌，不表示還要繼續加大。',
    ],range:{label:'轉 7☘️，大盲過牌。BTN 拿 AQo 打 2.65bb，打得掉 T9o 嗎？',ids:[cards[0]+'-X',cards[0]+'-X-vs-R2p65'],labels:['BTN 下注','BB 對 2.65bb'],hand:'AQo',handsBySpot:['AQo','T9o'],after:0},
    chart:evidence('raised-turn-seven',3,'轉 7☘️，大盲過牌後面對 2.65bb 的棄牌率','先看 T9、98，再看 A2、K3。這些牌面對的是 BTN 整段下注。',1)},
    {title:'轉 9☘️，大盲自己打到八成池，BTN 該留哪種聽牌？',paragraphs:[
      '7.3bb 和 11.05bb 都是大盲常用的尺寸。面對前者，BTN 拿 Q🔷T🔷 跟注比棄牌多賺約 0.69bb，後者卻少賺 0.74bb。8🔷6🔷 在兩個價格都能跟，面對大注還能多賺 1.78bb。換成 J🔷T🔷，跟大注更能多賺 2.79bb。J high 比 Q high 小，但 8 和 Q 都能做成順子。',
      '對上 KJ，QT 要等 J，對手又拿走一張，只剩三張。86 卻能等 5 或 T，八張都能補順。QT 遇到沒中對的詐唬時，目前比較常領先，但碰到大盲的價值牌，86 能補到可繼續拿價值的強牌。決定要拿哪些牌跟注，先比較現在能贏哪些牌，再比較落後時還有幾張 outs。',
    ],range:{label:'轉 9☘️，BTN 面對兩種價格怎麼防守？',ids:[nine+'-vs-R7p3',nine+'-vs-R11p05'],labels:['7.3bb','11.05bb'],hand:'86s',after:0},
    chart:evidence('raised-turn-nine',5,'JT、QT 和 86 跟注第二槍各比棄牌多賺多少？','比較同一手牌在兩個價格的跟注 EV，只有 QT 穿過零。',1)},
    {title:'轉 A☘️，大盲的 KQ 還比 K6 好跟多少？',paragraphs:[
      'BB 過牌，這次輪到 BTN 選價格。面對 7.3bb，BB 的 K🔷Q♠️ 跟注比棄牌多賺 5.09bb，K🔷6♠️ 只有 1.23bb。換成 11.05bb，兩者的差距從將近 4bb 縮到約 0.39bb。',
      'BTN 打 7.3bb 的牌裡還有一成多是一對 K，像 K☘️T❤️ 就很常用這個尺寸。BB 拿 KQ 能贏，K6 卻輸。換成 11.05bb，只有約 0.5% 是一對 K，約 59% 已經有一對 A。碰到 AQ，拿 KQ 只剩兩張 K 可以反超，K6 除了兩張 K 還有三張 6。',
      '因此要決定面對大注該放棄哪些第二對，還得看踢腳牌能不能幫你反超。當對方幾乎不再拿你能贏的 Kx 打價值，好踢腳原本的優勢就縮小了。',
    ],range:{label:'轉 A☘️，換到 BB 比較 KQo 和 K6o 的跟注',ids:[cards[2]+'-X',cards[2]+'-X-vs-R7p3',cards[2]+'-X-vs-R11p05'],labels:['BTN 下注','BB 對 7.3bb','BB 對 11.05bb'],index:1,hand:'KQo',after:1},
    chart:evidence('raised-turn-ace',0,'轉 A☘️，大盲過牌，BTN 怎麼打兩對、頂對和第二對？','A2 多半打 7.3bb，AJ 多半打 11.05bb。兩個尺寸的價值牌不能直接照牌力大小排列。')},
  ],
  rule:'過牌加注被跟，先數這張轉牌讓誰的跟注或加注範圍多出一整段強牌。再看輪到對方下注時，哪個尺寸還有比你弱的一對會打價值。這一段消失，好踢腳也會跟著沒那麼重要。',
};

const depth=['c20-BTN-Ks7d2h-X-vs-R1p1-vs-R3p65-C-9c',nine,'c50-BTN-Ks7d2h-X-vs-R1p2-vs-R4-C-9c'];
const price={
  id:'core-turn-raise-depth',unit,sources:['core-turn-raise-trap','@raised-turn-depth'],
  title:'過牌加注後剩多少籌碼，怎麼改變頂對、兩對和超對的取捨？',
  focus:'K9o',holding:'Kh9d',
  intro:'BTN 開池，BB 跟注。K♠️7🔷2❤️ 上，BTN 面對大盲過牌打兩成池，BB 過牌加注，BTN 跟。轉 9☘️，大盲在 20、30、50bb 都大約打三分之一的牌。要是想拿 KQo 比較三個深度，第一個問題卻發生在翻前。',
  sections:[
    {title:'20bb 的 KQo 在翻前就已經全下了',paragraphs:[
      '20bb，BTN 開到 2bb，大盲拿 KQo 每次都直接全下。30bb 面對 2.1bb 的開池，約一半平跟、另一半全下。50bb 面對 2.3bb，約 56% 平跟，剩下大多加到 9.8bb。第一桌到了轉牌，沒有 KQo 可以拿來下注。',
      '要比較同一類頂對，改看 KJo。三桌翻牌分別加到 3.65bb、3.8bb、4bb，被跟以後，轉 9☘️，KJo 從約六成下注增加到約九成七。K9o 中兩對，卻分別只打 4%、9%、45%。',
      '籌碼淺時，過牌也很容易在一兩次下注之內打光。碼量深時，如果轉牌雙方過牌，河牌想打光就要用更大的尺寸。K9o 在 50bb 比較常自己打，雖然 K❤️9🔷 在三桌都約有 93% equity。',
    ],chart:evidence('core-turn-raise-depth',0,'BTN 開池，BB 的 KQo 有多少進入翻前跟注範圍？','20bb 這一欄是翻前沒有平跟。到了翻牌，不能把它算成等待過牌加注的頂對。'),
    range:{label:'大盲過牌加注被跟，9☘️ 上先比較 KJo 和 K9o',ids:depth,labels:['20bb','30bb','50bb'],hand:'KJo',after:1}},
    {title:'30bb，大盲過牌後剩下的強牌有多少？',paragraphs:[
      'BB 在轉牌還有約 2.74 組 KQo，卻只有 5% 過牌。K9o 則有約 4.32 組，九成一過牌。輪到 BTN 下注時，KQo 只剩約 0.14 組，K9o 卻還有 3.93 組。這個過牌範圍裡確實有不少很強的牌。',
      'BTN 打 7.3bb 進 13.3bb。大盲拿 KQo、KJo 幾乎每次推到 24.1bb，兩對 K9、K7 卻主要跟注。因為 BTN 的 KT、K8 遇到全下會跟，JTo、AJo 卻會棄牌。頂對既能向較弱的 K 拿價值，也能打掉河牌還有機會反超的牌。',
      '例如對手拿 AJ，河牌來 A 可以反超 KQ，卻還是輸給 K9。現在推回去，會直接把一些本來有機會繼續詐唬的牌打掉。K❤️9🔷 全下比跟注少賺 0.53bb，K❤️Q🔷 則多賺 0.49bb。',
    ],range:{label:'BB 過牌，遇到 7.3bb 可以推哪些 Kx？換到 BTN 看 KT 和 K8 還跟不跟',ids:[nine+'-X-vs-R7p3',nine+'-X-vs-R7p3-vs-RAI'],labels:['BB 面對下注','BTN 面對全下'],hand:'K9o',after:0},
    chart:evidence('core-turn-raise-trap',4,'30bb，BB 全下比跟注多賺多少？','先看兩手一對，再看兩手兩對。這裡比較的是同一個尺寸下的防守決定。',1)},
    {title:'換成大盲主動打，BTN 的 AA 要不要直接推回去？',paragraphs:[
      '20bb，大盲轉牌打 4.2bb 進 12.8bb。BTN 拿 A🔷A☘️ 幾乎每次推到 14.35bb。大盲補 10.15bb，最後底池 41.5bb，跟注需要約 24.5%。大盲拿 JT 對上 AA，只有四張 Q 和四張 8 能補順，八張只占 44 張河牌的 18%，光靠順子不夠。',
      '50bb，大盲打 11.7bb 進 14.1bb。BTN 的 A🔷A☘️ 約 64% 加到 24.1bb。大盲跟 12.4bb 以後底池 62.3bb，兩人各剩 19.6bb。八張補順的機會約 18%，跟注門檻約 20%。和前一桌不同，補中還有機會向 AA 再拿價值。',
      '換成 K🔷8🔷，深碼直接推到 43.7bb 比跟注少賺約 1.64bb。大盲在 50bb 的大注裡有約 16% 已經兩對以上，對方願意打光的範圍還會再強一些。加注和直接全下，會讓對手做出不同的決定。',
    ],range:{label:'BTN 面對第二槍，20bb 和 50bb 分別還能加到哪裡？',ids:[depth[0]+'-vs-R4p2',depth[2]+'-vs-R11p7'],labels:['20bb','50bb'],hand:'AA',after:0},
    chart:evidence('raised-turn-depth',5,'拿 AA、AK、K8 直接全下，比平跟多賺多少？','20bb 面對 4.2bb，50bb 面對 11.7bb。深碼另有加到 24.1bb 的選擇。',2)},
    {title:'小對抓詐也要把翻牌的選擇算回去',paragraphs:[
      'BB 過牌後，20bb 面對 BTN 打 7.05bb，50bb 面對 11.7bb。大盲拿 A🔷7❤️，跟注率從 3% 增加到 90%。固定這手牌，深碼碰上 AA、AK 的比例從約 14% 降到 6%，碰上 JT、QJ 則從 6% 增加到 18%。',
      '兩次跟注的 EV 都只比棄牌高約 0.02bb。反而 8❤️7❤️ 在深碼跟注要少賺 0.33bb。遇到對手的 K9，A7 有三張 A 和兩張 7 能反超，87 很多時候只剩兩張 7。能不能補到贏對手的兩對，值得先分清楚。',
    ],range:{label:'同樣拿 A7o，大盲面對 BTN 下注的兩種防守',ids:[depth[0]+'-X-vs-R7p05',depth[2]+'-X-vs-R11p7'],labels:['20bb 對 7.05bb','50bb 對 11.7bb'],hand:'A7o',after:0},
    chart:evidence('raised-turn-blind',4,'大盲再過，三種一對 7 面對 BTN 下注的跟注 EV','以棄牌當作零。A7 的頻率變化很大，跟注價值卻很接近。')},
  ],
  rule:'換深度先檢查同一手牌翻前還在不在。再算被加注的一方跟完剩多少。短碼可以靠直接全下讓聽牌放棄，深碼還能用較小的加注拿價值，慢打的強牌也要看河牌來不來得及把底池打大。',
};

const seats={
  id:'core-turn-raise-seats',unit,sources:['@raised-turn-draws','@raised-turn-queens'],
  title:'過牌加注同樣常見，為什麼換到兩盲，轉牌從打四成變八成？',
  focus:'98o',holding:'9h8s',
  intro:'30bb，翻牌 K♠️7🔷2❤️，位置外的玩家過牌加注被跟，轉 9☘️。先看 BTN 和 LJ 開池、大盲跟注的兩桌，再換成小盲 limp 跟注大盲的隔離加注。三桌在翻牌都有約兩成選擇這次加注的尺寸。到了轉牌，小盲卻比前兩桌的大盲更常打。',
  sections:[
    {title:'先算三桌的後手各剩幾倍底池',paragraphs:[
      '前兩桌開到 2.1bb，翻牌打 1.15bb 被加到 3.8bb，轉牌底池 13.3bb，剩 24.1bb。盲戰大盲加到 3.5bb，翻牌打 2bb，被小盲加到 5.95bb。現在底池 19.9bb，只剩 20.55bb。',
      '前兩桌的大盲在 9☘️ 上打 36% 和 39%，盲戰小盲卻打 83%。小盲光是 5bb 和 9.95bb 就各有四成。過牌加注方拿到 K 的比例也從對 BTN 的 31%、對 LJ 的 36%，提高到盲戰的 41%。',
      '9❤️8♠️ 對 BTN 和盲戰大盲的 equity 都約 57%。大盲對 BTN 有 92% 過牌，小盲對大盲卻只剩 1% 過牌。同樣是第二對，要放進哪個下注範圍，得跟其他頂對的數量和剩下的籌碼一起看。',
    ],range:{label:'過牌加注方在 9☘️ 的三種策略',ids:[nine,lj,blind],labels:['BB 對 BTN','BB 對 LJ','SB 對 BB'],hand:'98o',after:0},
    chart:evidence('core-turn-raise-seats',3,'翻牌過牌加注後，這一家還有多少帶 K 的牌？','三個底池的深度都是 30bb。盲戰同時更換了翻前行動與加注尺寸。',1)},
    {title:'同樣面對大盲，先從 22 找出 LJ 和 BTN 的差異',paragraphs:[
      '面對 BTN 的 2.1bb，大盲拿 22 全部直接全下。面對 LJ 卻每次跟注。到了 K♠️7🔷2❤️，對 LJ 的三組 22 都還在，九成以上過牌加到 3.8bb。對 BTN，這三組在翻前就離開了平跟範圍。',
      '轉 9☘️，BB 打 7.3bb，開池方固定拿 K🔷8🔷。LJ 遇到兩對以上約 12%，BTN 卻只有約 0.1%。K8 在兩桌的 equity 從約 52% 到 64%。同樣的頂對，對 LJ 那桌推回去要比平跟少賺約 0.72bb，BTN 只差 0.07bb。',
    ],range:{label:'BB 轉牌打 7.3bb，換開池位置比較 K8s 的防守',ids:[lj+'-vs-R7p3',nine+'-vs-R7p3'],labels:['LJ 防守','BTN 防守'],hand:'K8s',after:1},
    chart:evidence('raised-turn-twos',3,'固定 K🔷8🔷，開池方面對 7.3bb 時遇到的牌','前兩欄數對手兩對以上，後兩欄看自己的 equity。',1)},
    {title:'大盲再過牌，QQ 和 TT 要不要拿薄價值？',paragraphs:[
      '大盲過牌，先看圖裡整格 QQ。LJ 有 76.7% 打 7.3bb，換到 BTN 只剩 0.7%。同樣的位置變化，TT 卻從 24% 增加到 83%。比 QQ 更弱的一對，怎麼反而更想打？',
      '固定拿 Q♠️Q☘️，LJ 有 93.5% 打 7.3bb，BTN 只有 1.7%。換成 T❤️T🔷，兩個位置分別打 13.6% 和 91.5%。看起來方向很明確，實際上這四組牌打 7.3bb 和過牌的 EV 都差不到 0.03bb。遇到這種情況，先別急著從下注頻率歸納哪一對適合打價值。',
    ],range:{label:'BB 過牌，LJ 或 BTN 拿 QQ 怎麼打？',ids:[lj+'-X',nine+'-X'],labels:['LJ 下注','BTN 下注'],hand:'QQ',after:0},
    chart:evidence('raised-turn-queens',5,'大盲過牌，拿 QQ 或 TT 打 7.3bb 比過牌多賺多少？','四組的差距都很小。前一段 K8 遇上暗三條，才是對大尺寸加注更有影響的變化。')},
    {title:'要向大盲的一對 9 拿價值，還得看他有幾組能跟',paragraphs:[
      '讓開池方拿 Q♠️Q☘️，先看大盲的 T9o。面對 LJ 的 7.3bb，T9o 有 94.2% 跟注，面對 BTN 有 99.1% 跟注。兩邊都願意跟，但回到翻牌，大盲拿 T9o 過牌加到 3.8bb，對 LJ 只有 5%，對 BTN 卻有 58%。所以轉牌再過牌時，對 LJ 只剩 0.46 組，對 BTN 卻有 5.12 組。',
      '再看贏過 QQ 的牌。大盲對 LJ 過牌的範圍裡，約 18% 是一對 K，對 BTN 只剩約 10%。打 7.3bb 被跟注後，Q♠️Q☘️ 坐 LJ 約有 44% equity，坐 BTN 卻有 59%。換到 BTN 確實更容易被弱牌跟注，過牌也能保留這些弱牌，等河牌再拿價值或抓詐。單看被跟注後的勝率，還不知道現在打會比過牌多賺多少。',
    ],range:{label:'大盲過牌後面對 7.3bb，對照 T9o 和 K8o 的回應',ids:[lj,nine].map(id=>id+'-X-vs-R7p3'),labels:['BB 對 LJ','BB 對 BTN'],hand:'T9o',after:0}},
    {title:'打了 7.3bb，被大盲再一次過牌全下，QQ 跟得下去嗎？',paragraphs:[
      'BB 推到 24.1bb。還要跟 16.8bb，最後底池 61.5bb，至少要有 27.3% 勝率。固定 Q♠️Q☘️，坐 LJ 約有 27.5%，跟注比棄牌多賺 0.13bb。換到 BTN 只剩約 26.2%，跟注卻虧 0.68bb。只差約 1.3%，剛好跨過跟注門檻。',
      '這兩個結果在實戰出現的機會又差很多。LJ 還有約 3.75 組 QQ 會打到這裡，BTN 只剩約 0.026 組，只有 Q♠️Q☘️ 的權重夠高，能在圖上看到逐手策略。想學 BTN 的 QQ，優先比較前一個決定。這一手在大盲過牌時就很少打 7.3bb，自然也很少遇到全下。',
    ],range:{label:'兩個位置都打 7.3bb，大盲過牌全下，對照 QQ 的跟注',ids:[lj,nine].map(id=>id+'-X-vs-R7p3-vs-RAI'),labels:['LJ 對全下','BTN 對全下'],hand:'QQ',after:0}},
    {title:'盲戰半池的價值牌和四分之一池差在哪裡？',explains:['raised-turn-draws'],paragraphs:[
      'SB 在 19.9bb 裡打 5bb，拿一對 K 的牌約占 29%，拿一對 9 的約 27%。打 9.95bb 時，一對 K 增加到 57%，一對 9 降到約 4%。BB 的 TT 很能向 9x 拿價值，對更大的下注就沒那麼舒服。',
      '聽牌也跟著換。SB 拿 J☘️T🔷 接近八成打半池，8🔷6🔷 卻只有約 12%。對上大盲的 88，JT 除了四張 Q、兩張 8 能補順，三張 J 和三張 T 也能反超，總共有十二張。86 只能等四張 5、四張 T，一共八張。小盲拿這兩手打半池都能讓大盲棄牌約 34%，被跟以後的勝率就更值得比較。',
      '換到 BB 拿 AQo，面對 5bb 還有約 58% 跟注，面對 9.95bb 卻不跟。拿 JTs 則兩次都跟。知道對方哪一段價值牌換了尺寸，才有辦法選擇要用哪種高牌防守。',
    ],range:{label:'盲戰大盲面對 SB 第二槍，切換價格看 88、TT 和 AQo',ids:[blind+'-vs-R5',blind+'-vs-R9p95'],labels:['5bb','9.95bb'],hand:'TT',after:0},
    chart:evidence('raised-turn-eights',1,'SB 的兩個尺寸分別有多少一對 K 和一對 9？','兩個尺寸的價值牌差異，比合計下注比例更有助於決定口袋對的防守。',1)},
  ],
  rule:'過牌加注以後換位置，先找翻前已經拿去全下的牌，再看剩下的底池倍數。面對大小兩種第二槍，先問一對 9 還會不會打，再決定自己的口袋對是在拿價值還是在抓詐。',
};

export const raisedKings=[card,price,seats];
