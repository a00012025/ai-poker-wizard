import {evidence,sizeTable} from './evidence.js';

const unit='core-mixed-flop';
const flat='hj-7d6c5c-X-vs-R2p2-C-9c';
const flatCheck='hj-7d6c5c-X-X-9c';
const check='hj3-7d6c5c-X-X-9c';
const bet='hj3-7d6c5c-X-vs-R3p8-C-9c';
const deep='three50-hj-btn-7d6c5c-X-vs-R4p1-C-9c';
const later='three50-hj-btn-7d6c5c-X-X-9c';
const depths=['30bb','50bb'];
const before=['BTN 平跟','BTN 3bet'];
const street=['延遲下注','第二槍'];

const lead={
  id:'hijack-turn-jam',unit,sources:['hijack-turn-flush','turn-price-seats-seven','seven-path-queens'],
  title:'765 轉 9☘️，從 30bb 到 50bb，HJ 少了領打全下，BTN 還能慢打同花嗎？',
  focus:'A8s',holding:'Ah8h',
  intro:'30bb，HJ 開到 2.1bb，只有 BTN 繼續。翻牌 7🔷6☘️5☘️，HJ 過牌。BTN 翻前平跟那桌打 2.2bb，3bet 到 6.3bb 那桌打 3.8bb，HJ 都跟。轉 9☘️，第一桌 HJ 幾乎全過，第二桌卻有約 14% 直接推。先看哪一手順子願意推，再看看這些順子主動打了以後，BTN 能向誰拿價值。',
  sections:[
    {title:'翻牌都過牌跟注，轉牌一桌剩兩倍多池，一桌只剩九成池',paragraphs:[
      'BTN 平跟那桌，底池 11.1bb，HJ 剩 25.7bb。全下純靠棄牌要對方棄將近七成。BTN 3bet 那桌，底池 22.7bb，HJ 剩 19.9bb，同樣推只需要約 47%。換到 BTN，第一桌跟注要有約 41% equity，第二桌只要約 32%。',
      '第二桌的全下，按翻前和翻牌實際出現的頻率加總，有約 4.5 組單張梅花的高牌、4.5 組順子、1.6 組暗三條。已經成花的牌卻幾乎都沒推。這一批全下裡，價值牌跟半詐唬各自在意哪些河牌？',
      'A❤️8❤️ 和 Q❤️8❤️ 約九成推，T❤️8❤️ 幾乎都不推。前兩手碰到對方拿 8 很常平分，又怕對方有一張大梅花反超。T8 做出的 T 高順已經贏過對方的 9 高順，更有理由留下對方的順子，等對手自己下注。',
    ],comparison:sizeTable('轉 9☘️，HJ 在兩個底池怎麼選？',[flat,bet],before,['過牌','總下注','全下'],['X','bet','RAI'],'兩桌翻牌下注的尺寸也不同。先用剩下籌碼和底池的比例看出全下的代價。'),
    range:{label:'HJ 拿 A8s、Q8s 和 T8s，過牌跟注後還會主動推嗎？',ids:[flat,bet],labels:before,index:1,hand:'A8s',after:1}},
    {title:'A8 常推，K8 卻幾乎不推，還能照順子大小記嗎？',explains:['hijack-turn-jam'],paragraphs:[
      '反例是 K❤️8❤️。它也只有 9 高順，跟 A8、Q8 同樣會平分，卻有約 98% 過牌。A8 和 K8 的 equity 都在 76% 左右，對手的同花也都還有 0.53 組。換成 K8，BTN 的 KK 從 0.88 組降到 0.42 組，AA 卻從 0.37 組升到 0.76 組。兩種超對遇到全下要不要跟、看到過牌要不要自己打，都會影響結果。對照 BTN 的回應，AA 每次都跟，KK 也有九成跟。兩者都願意跟注，光憑組合數，還不能把差異全歸給擋住 KK。',
      '再往下看到 JJ，整格有 91% 跟注。可是拿 J♠️J❤️，對全下只有 30.9% equity，低於打平要的 31.8%，跟注要虧 0.62bb。換成 J♠️J☘️ 就有 39%，跟注多賺 4.46bb。例如碰上對方的 A❤️8❤️，沒梅花的 JJ 只能等公牌成順平分，拿著 J☘️ 卻還有九張梅花可以獨贏。',
      '再看 A❤️J☘️ 和 A☘️J❤️。前者約 85% 推，後者只有約 20%。碰到 Q♠️Q☘️，J☘️ 補到第四張梅花仍然輸。A☘️ 才能靠梅花反超。同樣全下被跟，前者有約 17% equity，後者有約 27%。',
      '既然 A☘️ 被跟比較好打，怎麼還推得少？A☘️J❤️ 過牌的 EV 也有約 8.06bb，A❤️J☘️ 過牌只有 3.39bb。兩手推和過都只差約 0.03bb。看 HJ 過牌後，BTN 打 5.7bb 的回應就很清楚。A☘️J❤️ 幾乎每次過牌全下，A❤️J☘️ 卻有 96% 跟注。前者願意先過牌，還能等對手下注再打光。',
    ],chart:evidence('hijack-turn-jam',2,'HJ 拿四組紅心 8x 和一組同花順，哪幾手直接推 19.9bb？','同一級的順子裡還有 K8 這個例外。不要把每個 8 都背成同一種打法。'),
    range:{label:'HJ 領打全下 19.9bb，BTN 的 AA、KK 和 JJ 能跟多少？',ids:[bet+'-vs-RAI'],labels:['BTN 防守'],hand:'KK',after:1}},
    {title:'換 BTN 拿 K 高同花，對手過牌後還剩多少順子？',paragraphs:[
      '翻前平跟那桌，HJ 原本約 17 組順子，轉牌過牌以後還剩約 15 組。3bet 那桌，原本約 9.5 組順子，過牌後剩 4.6 組。BTN 拿 K☘️7☘️ 希望 HJ 用順子跟注，但在 3bet 的那桌，約一半的順子在 HJ 過牌前就已經選擇下注。',
      '第一桌 K☘️7☘️ 幾乎每次打。打 3.65bb 被跟，河牌剩約 1.2 倍池。轉牌如果過牌，河牌得打超過 2.3 倍池才打得光。第二桌就算兩家都過，河牌只剩不到九成池，K☘️7☘️ 約 93% 過牌。',
      '再看第二桌，BTN 打 5.7bb，HJ 拿 T❤️8❤️ 約八成推，6❤️6🔷 幾乎全部推。A☘️2☘️、A☘️8☘️ 卻都只跟。原先較怕河牌被反超的牌，面對下注也更願意提早打光。這也是面對加注不能只想到更大同花的原因。',
    ],range:{label:'HJ 轉牌過牌，BTN 的 K7s 和 Q8s 在哪一桌急著拿價值？',ids:[flat+'-X',bet+'-X'],labels:before,hand:'K7s',after:1}},
    {title:'50bb，領打的頻率幾乎沒變，全下卻不見了',paragraphs:[
      '把兩家都換成 50bb。HJ 開到 2.3bb，BTN 3bet 到 6.9bb，HJ 跟。翻牌還是過牌跟注四分之一池，這次跟 4.1bb。轉牌底池 24.5bb，各剩 39bb。跟 30bb 一樣，HJ 大約五次會主動打一次，這次卻完全不推。',
      '30bb 的 HJ 拿 A❤️8❤️ 有九成全下，50bb 卻有 63% 過牌、35% 打 9.8bb。現在推要打近 1.6 倍池，BTN 跟注需要的勝率從 32% 升到 38%。原本希望對方拿超對跟注，打到這麼大，還能留下多少較弱的牌？',
      '50bb 打 9.8bb 被跟，河牌底池 44.1bb，身後還有 29.2bb。哪一批牌會跟？BTN 的 AA、KK 都有超過 99% 跟注。扣掉 HJ 手上的 A❤️8❤️，BTN 約 64% 跟注，這手順子對整個跟注範圍約有 71% equity。能先向超對拿價值，河牌再決定要不要打剩下的三分之二池。',
    ],comparison:sizeTable('翻牌跟四分之一池，轉牌 HJ 有多常領打？',[bet,deep],depths,['總領打','四成池','全下'],['bet',['R9.1','R9.8'],'RAI'],'總領打包含各種尺寸。30bb 全下約九成池，50bb 卻要打將近 1.6 倍池。'),
    range:{label:'固定 HJ 拿 A8s，看兩桌的領打，再看 BTN 會用哪些超對跟 9.8bb',ids:[bet,deep,deep+'-vs-R9p8'],labels:['30bb HJ','50bb HJ','50bb BTN 防守'],hand:'A8s',handsBySpot:['A8s','A8s','KK'],after:1}},
    {title:'BTN 的 JJ 有時還會主動把籌碼打光',paragraphs:[
      '面對 HJ 的 9.8bb，BTN 拿 J♠️J❤️ 每次都跟，J♠️J☘️ 卻每次都推 39bb。假設撞到剛才的 A❤️8❤️，第一手只有三張 8 能平分。第二手遇到第四張梅花，卻能贏下整個底池。',
      '回到 HJ，別把這一注想成只會被更強的牌加注。A❤️8❤️ 要跟 29.2bb，跟完底池 102.5bb，門檻約 28%。對 BTN 整段全下範圍還有約 75% equity。先打四成池，除了讓大對子願意跟注，還有機會讓帶梅花的 JJ 主動推回來。',
    ],range:{label:'50bb 看 BTN 的 JJ，帶 J☘️ 與不帶 J☘️ 有什麼不同？',ids:[deep+'-vs-R9p8'],labels:['BTN 面對 9.8bb'],hand:'JJ',after:0}},
    {title:'同樣拿 K 高同花，BTN 從九成過牌變成幾乎每次下注',paragraphs:[
      '再把 K☘️7☘️ 發給 BTN。HJ 過牌，30bb 的 BTN 約 93% 過牌。50bb，這手牌卻幾乎每次都打 6.1bb。只要跟注，河牌底池就從 24.5bb 增加到 36.7bb，剩 32.9bb，河牌全下已經不到一池。',
      '這一注能向誰拿價值？HJ 的 T❤️8❤️ 每次跟，6❤️6🔷 每次過牌加到 18.2bb。固定 BTN 拿 K☘️7☘️，HJ 約 49% 跟、24% 加注。對這兩段範圍，K 高同花都有約 94% equity。轉牌先打小注，不只收得到順子的跟注，還有機會讓暗三條自己加注。',
    ],range:{label:'50bb，BTN 的 K7s 打 6.1bb，HJ 的 T8s、66 如何回應？',ids:[deep+'-X',deep+'-X-vs-R6p1'],labels:['BTN 第二槍','HJ 防守'],hand:'K7s',after:0}},
    {title:'換回單加注底池，T7 面對第二槍比 J9 好跟',explains:['turn-price-seats-seven'],paragraphs:[
      'HJ 過牌，BTN 打 3.65bb。HJ 拿 J❤️9❤️，頂對只跟約 6%。T♠️7♠️ 只有一對 7，卻幾乎每次都跟。對上沒有梅花的 JJ，J9 的 J 被壓制，河牌出 J 會讓對方成三條。T7 卻可以出 T、7 或 8。',
      '對 BTN 整個下注範圍，只看河牌出 8 的時候，J9 約 29% equity，T7 卻有約 70%。只看其他河牌，兩手都約 37%。一張能讓你比桌面的順子多一級的 T，就讓跟注率整個反過來。',
      '若翻牌雙方過牌，轉牌 HJ 再過，BTN 打 2.2bb，也是三分之一池。這時 J❤️9❤️ 面對下注還有約 50% equity，幾乎每次都跟。翻牌已經跟過一注，遇到第二槍卻連四成都沒有，跟注和棄牌只差 0.01bb。',
    ],range:{label:'HJ 過牌，BTN 打三分之一池，J9s 怎麼跟？',ids:[flatCheck+'-X-vs-R2p2',flat+'-X-vs-R3p65'],labels:['翻牌雙過','翻牌跟注'],index:1,hand:'J9s',after:2},
    chart:evidence('turn-price-seats-seven',0,'單加注底池，HJ 過牌後面對 3.65bb，哪些一對會跟？','K9、T9 和 J9 同是頂對，跟注率分得很開。要回到對手的超對和順子逐手比較。')},
    {title:'換回 BTN，比較同樣面對兩成池的 QQ',paragraphs:[
      'HJ 翻牌跟了 2.2bb，轉牌如果先打 2.2bb，BTN 拿 Q🔷Q☘️ 約 78% 平跟。若翻牌雙過，HJ 改打 1.35bb，還是兩成池，這手 QQ 卻幾乎全部加注。前一種小注裡順子以上約 29%，後一種只有約 18%，留給超對加注的空間就比較大。',
      '要注意的是 QQ 有沒有一張梅花。翻牌雙過後，帶 Q☘️ 的三種 QQ 面對 1.35bb 全部加注，沒梅花的三種卻至少 97% 平跟。河牌來第四張梅花，拿著 Q☘️ 才有機會反超小同花或順子。兩種牌乍看各有三組，走到轉牌的 QQ 卻只有約兩成帶 Q☘️，所以整體還有約 79% 平跟。',
    ],range:{label:'BTN 面對 HJ 打兩成池，對照 QQ 的花色',ids:[flatCheck+'-vs-R1p35',flat+'-vs-R2p2'],labels:['延遲下注 1.35bb','領打 2.2bb'],hand:'QQ',after:0}},
  ],
  rule:'換碼量時先比較總領打率，再看全下有沒有變成分兩街下注。頂對或超對能不能繼續跟，比順子本身多強更能幫你選尺寸。輪到有位置的人拿強牌下注時，先扣掉對方已經拿來主動下注的順子。河牌還能用合理的大小打光，慢打的代價就比較低。',
};

const quarter={
  id:'turn-price-reraised-club',unit,
  sources:['seated-turn-button','seated-turn-ace-ten','turn-price-seats-low-card','seven-path-three'],
  title:'HJ 對 BTN 的 3bet pot，7659 上同樣打四分之一，哪些牌可以連打兩槍？',
  replayFrom:'hj3-7d6c5c-X-X-9c-X',focus:'A9o',holding:'Ah9d',
  intro:'30bb，HJ 開到 2.1bb，BTN 3bet 到 6.3bb，HJ 跟。翻牌 7🔷6☘️5☘️，轉 9☘️。HJ 兩街都過牌到 BTN。比較 BTN 在翻牌過牌、等到轉牌打 3.8bb，和翻牌打 3.8bb 被跟、轉牌打 5.7bb。兩種轉牌下注都是四分之一池，但 A9 和 AT 選擇這個尺寸的時機幾乎完全相反。',
  sections:[
    {title:'想保護頂對，要先看 KQ 還在不在',paragraphs:[
      '翻牌雙過，BTN 的 A❤️9🔷 在轉牌約 82% 打 3.8bb。拿 A🔷T☘️ 卻只有約 2% 打這個尺寸。想像 HJ 拿 K❤️Q♠️，對 A9 還有六張可以配成更大的一對。A9 趁現在收下底池有好處，AT 過牌也還領先，能免費等一張 8 或梅花。',
      '翻牌打過 3.8bb，K❤️Q♠️ 已經全部棄牌。輪到 BTN 打第二槍，A9 只剩約 1% 打 5.7bb。AT 卻有約 93% 打。固定手裡的 A🔷T☘️，HJ 轉牌過牌裡沒有梅花的高牌，從翻牌雙過的 46% 降到 12%。少了這些落後 AT 的牌，AT 原本的攤牌價值就降低了。',
      '打 5.7bb 可以打掉 A❤️Q🔷 這種領先 AT 的牌。就算 HJ 推回來，A🔷T☘️ 對全下還有約 30% equity，要補 14.2bb 爭 62.5bb，只需要約 23%。多出來的順子和同花聽牌也讓這一注容易繼續。',
    ],chart:evidence('seated-turn-button',0,'A🔷T☘️ 和 A❤️9🔷，各有多常打四分之一池？','一手想向較弱的牌收費，一手想打掉更好的牌。翻牌留下不同的高牌，轉牌剛好交換頻率。'),
    range:{label:'BTN 對照 ATo、A9o 和 KTo 的兩次四分之一池',ids:[check+'-X',bet+'-X'],labels:street,hand:'ATo',after:1}},
    {title:'K high 帶一張梅花，為什麼反而想過牌？',explains:['turn-price-seats-low-card'],paragraphs:[
      '同樣是第二槍，K♠️T❤️ 約 87% 打 5.7bb。K♠️T☘️ 和 K☘️T❤️ 用這一注都不到 1%。沒梅花的 KT 被跟只剩約 12% equity，過牌本來就很難贏，能讓沒梅花的 AT、AQ 棄牌就很有價值。',
      'K♠️T❤️ 打 5.7bb，HJ 約四分之一全下。對這一段只有約 9% equity，可以棄牌。換 K♠️T☘️，想像 HJ 拿 K❤️Q☘️ 推回來，河牌再補梅花還是輸。K☘️T❤️ 遇到同一手牌才有更大同花可以追。',
      '過牌就可以保留自己的聽牌。特別是已經有機會成花、卻又可能在被推時被迫放棄的牌，得把免費看河牌的好處算回去。不能一看到手裡有梅花，就認為它比沒梅花的牌更適合半詐唬。',
    ],chart:evidence('turn-price-seats-low-card',1,'HJ 面對第二槍，哪些 A high 會棄？','AT、AQ 沒有梅花時都會棄，帶大梅花卻幾乎都繼續。')},
    {title:'換 HJ 拿 AT，先分清楚對手是第一槍還是第二槍',explains:['seven-path-three'],paragraphs:[
      'HJ 拿 A🔷T🔷，面對延遲的 3.8bb 約 98% 跟注，面對第二槍 5.7bb 卻幾乎全棄。前者下注裡超對約 16%，後者約 42%。不同花 KQ 則從約 10% 降到 1%。',
      '對 K❤️Q♠️，AT 還能贏 38 張河牌。對 Q♠️Q❤️，只剩三張 A 和四張 8。遇到 Q♠️Q☘️，連 A☘️ 和 8☘️ 都不能算，只剩五張。面對整批第二槍，沒梅花的 AT 跟注少賺 0.8bb，換 A🔷T☘️ 就幾乎每次都跟。',
      '如果是 HJ 在翻牌雙過後先打 3.8bb，BTN 拿 A❤️K♠️ 跟注也只比棄牌多 0.01bb。這時 HJ 只有約三分之一是高牌，順子以上卻占四分之一。拿 A☘️K♠️ 跟才多賺約 5.94bb。先下注的人換了，A high 也要重新比較。',
    ],range:{label:'換到 HJ，對照兩種四分之一池的 ATs 與 ATo',ids:[check+'-X-vs-R3p8',bet+'-X-vs-R5p7'],labels:street,hand:'ATs',after:1}},
    {title:'換成 HJ 打四分之一池，BTN 要不要拿 QQ 加注？',paragraphs:[
      '回到翻牌雙過的底池。HJ 轉牌有約 52% 自己打，最常用的就是 3.8bb。這裡拿 K☘️7☘️ 是同花，約一半打這個尺寸。拿 Q🔷T🔷 只有約 14% equity，也有兩成會打 3.8bb。要讓 BTN 的高牌棄牌，這手 QT 沒補到同花聽牌，卻還能在河牌來 8 時用 T 做出更大的順子。',
      '面對這一注，BTN 拿 Q❤️Q♠️ 每次平跟，換成 Q🔷Q☘️ 卻有 74% 加到 11.3bb。拿 Q☘️ 可以擋掉一些已經成花的牌，還能靠第四張梅花反超一部分順子。不過這組牌加注和跟注只差約 0.01bb。有一張大梅花讓 QQ 能考慮加注，先跟注再看河牌也合理。',
    ],range:{label:'翻牌雙過，HJ 拿 K7s 打 3.8bb，BTN 的 QQ 如何防守？',ids:[check,check+'-vs-R3p8'],labels:['HJ probe','BTN 防守'],hand:'QQ',handsBySpot:['K7s','QQ'],index:1,after:0}},
    {title:'同樣四分之一池，50bb 的 QQ 還會加注嗎？',paragraphs:[
      '50bb，HJ 開到 2.3bb，BTN 加到 6.9bb，HJ 跟注。翻牌雙過，轉牌 HJ 打 4.1bb 進 16.3bb。BTN 的 Q♠️Q❤️ 有 92% 平跟，Q🔷Q☘️ 卻幾乎每次加到 12.2bb。跟 30bb 一樣，先看有沒有那張 Q☘️。',
      '回到 HJ。拿 K☘️7☘️，打 4.1bb 能向哪些牌拿價值？BTN 的 A❤️9🔷、A🔷T☘️ 都有 98% 以上跟注。扣掉 K☘️7☘️，BTN 約七成跟注，K 高同花對這一段有約 97% equity。就算碰上剛才會加注的 Q🔷Q☘️，河牌補第四張梅花，還是 K☘️ 贏。',
    ],range:{label:'50bb，HJ 翻牌雙過後打 4.1bb，BTN 有沒有 Q☘️？',ids:[later,later+'-vs-R4p1'],labels:['HJ probe','BTN 防守'],hand:'QQ',handsBySpot:['K7s','QQ'],index:1,after:0}},
    {title:'BTN 拿 QQ 被推，擋到詐唬和自己能成花要一起算',explains:['turn-price-reraised-club'],paragraphs:[
      '現在改成翻牌 BTN 打 3.8bb 被跟，轉牌 HJ 過牌。BTN 拿 Q♠️Q☘️，第二槍打 5.7bb 的頻率約 96%，沒梅花的 Q♠️Q🔷 只打約 24%。拿走 Q☘️，也讓 HJ 少了 K❤️Q☘️ 這種會拿來推的詐唬。如果只考慮這個阻擋效應，Q☘️ 似乎更不適合抓詐。',
      '看 HJ 的價值牌。T❤️8❤️ 在轉牌沒有先推，過牌後面對 5.7bb 卻約 83% 全下。這手 T 高順對沒有梅花的 QQ，四十四張河牌全贏。換成有 Q☘️ 的 QQ，九張梅花都能反超。',
      '兩手 QQ 遇到推的機會都在 23% 左右。對整批推回來的牌，Q♠️Q☘️ 跟注多賺 6.41bb，Q♠️Q🔷 卻少賺 0.32bb。少碰到一部分詐唬的壞處，抵不過自己可以反超順子的好處。',
    ],chart:evidence('turn-price-reraised-club',4,'BTN 打 5.7bb 遇到全下，兩種 QQ 跟注比棄牌多賺多少？','比較兩手時，對方會推的組合和對每組牌能贏的河牌都要更新。',1)},
    {title:'加深到 50bb，A9 何時可以把價值下注加大？',paragraphs:[
      '翻牌雙過，HJ 再過牌，30bb 的 A❤️9🔷 約 82% 打四分之一池。到 50bb，同樣的牌改成約 83% 打 8.15bb，也就是半池。一樣很想下注，只對照 4.1bb 這個尺寸，會誤以為它在 50bb 很少拿價值。',
      '拿同樣的 A❤️9🔷 打兩桌各自常用的尺寸，HJ 都剛好約有 37% 跟注。光看這個數字還不夠，因為換了碼量，兩家在翻前、翻牌已經用不同的範圍打到轉牌。',
    ],range:{label:'翻牌雙過後，固定 BTN 的 A9o 比較兩桌下注尺寸',ids:[check+'-X',later+'-X'],labels:depths,hand:'A9o',after:0}},
    {title:'固定 50bb，再看哪些 9x 願意多跟一倍',paragraphs:[
      '打 8.15bb 會向誰拿到價值？HJ 拿 K9s、Q9s 幾乎每次跟注，J9s 也會跟約 95%。扣掉 A❤️9🔷，HJ 有約 37% 跟注，這手頂對對這批牌約有 57.5% equity。換成 HJ 拿 88，卻每次加到 26.1bb。把跟注和加注拆開看，才看得出半池能向哪些較弱的 9x 收費。',
      '同樣 50bb，改打 4.1bb，約 44% 被跟，A❤️9🔷 被跟後的勝率升到約 65.5%。打小有更多牌願意跟注，打半池仍能向多數較弱的頂對多收約 4bb。兩種尺寸的 EV 差不到 0.02bb，最值得記的是，哪些牌即使多收一點還是會跟。',
    ],range:{label:'HJ 拿 Q9s 面對三個價格，對照 K9s、J9s',ids:[check+'-X-vs-R3p8',later+'-X-vs-R4p1',later+'-X-vs-R8p15'],labels:['30bb 對 3.8bb','50bb 對 4.1bb','50bb 對 8.15bb'],hand:'Q9s',index:2,after:0}},
    {title:'換成追同花的 AT，後手愈多，過牌愈有吸引力',paragraphs:[
      'A🔷T☘️ 又是另一回事。翻牌先打四分之一池被跟，30bb 有 93% 再打四分之一，50bb 卻有 95% 過牌。兩桌都有約三成勝率，多出來的籌碼改變了遇到加注的處境。',
      '30bb，打 5.7bb 被推，需要 23% 勝率，這手牌還能跟。50bb，打 6.1bb 被推，需要補 32.9bb 爭 102.5bb，門檻變成 32%，對全下只有約 28%。對方更常加到 18.2bb，跟了還剩 20.8bb 要打河牌。這手牌雖然能追同花和順子，過牌也能免費看河牌，下注跟過牌的 EV 差了不到 0.03bb。',
    ],range:{label:'BTN 的 ATo 打不打第二槍？最後看 50bb 的 HJ 會拿什麼加注',ids:[bet+'-X',deep+'-X',deep+'-X-vs-R6p1'],labels:['30bb BTN','50bb BTN','50bb HJ 防守'],hand:'ATo',after:0}},
  ],
  rule:'決定要不要再打四分之一池，先刪掉翻牌已經棄掉的兩張高牌。拿頂對先找願意跟注的弱牌，再看哪些高牌還可能反超。拿聽牌半詐唬，再想打完被推能不能跟。拿超對抓詐，最後要把自己能反超價值牌的河牌算進來。',
};

export const hijackSeven=[lead,quarter];
