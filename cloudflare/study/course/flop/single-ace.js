import {grid,exhibit,buttonDepth,comboEV,defence} from './evidence.js';

const dry='c30-BTN-Ad6s2h-X',half=dry+'-vs-R3p15';
const six='srp50-btn-bb-Ah6d3c-X';
const wet='c30-BTN-Ah6d4h-X',mid=wet+'-vs-R3p15',large=wet+'-vs-R4p75';
const wetPrices={'3.15bb':mid,'4.75bb':large};
const heart='hj3-Ah6d4h-X';

export const aceDry={
  id:'family-aceDry',unit:'core-ip-blinds',sources:[
    'core-ace-protect','post-position','button-depth-aces','blind-price-eight-four',
    'blind-price-jack-nine','blind-price-nine-eight','blind-price-ace-jack','postrange-kicker',
    'postrange-ace','ring-single-two-nines','ring-single-under-seven','ring-single-top-eight',
    'ace-jack-high',
  ],
  family:'aceDry',
  title:'單 A 彩虹面，怎麼決定哪些牌打大、哪些牌打小？',
  intro:'30bb，BTN 開到 2.1bb，BB 跟注，翻牌 A🔷6♠️2❤️，BB 過牌。拿 77 和 KK 都還贏過一對 6，也都輸給一對 A。底池 5.7bb，77 常常要打到 4.75bb，KK 卻大多只打 1.15bb 或 1.9bb。差別在於想讓大盲的哪一段牌留下來。',
  nodeIds:[dry,dry+'B',half,six,six+'-vs-R2',six+'-vs-R3p35'],focus:'77',holding:'7h7d',
  sections:[
    {title:'從 20bb 到 50bb，真正改變的是尺寸',paragraphs:[
      '先把單 A 彩虹面的報表攤開來看。這裡排除了已經能成順、有公對或同時有另一張高牌的翻牌。BTN 開池、BB 跟注再過牌，20、30、50bb 幾乎每手都 c-bet，直到 80bb 才開始有一成左右過牌。',
      '看超過四成底池的那一欄。20bb 的七成，到 50bb 只剩兩成多。除了後手和翻前範圍，這幾組解的開池尺寸和可選的翻牌下注尺寸也有變動。實戰記憶上，先記淺碼更常打大，再看什麼牌特別受益。',
    ],comparison:buttonDepth('BB 過牌後，BTN 在單 A 彩虹面的決定','aceDry',
      '兩欄下注都以輪到 BTN 時的整個範圍為分母。20bb 開 2bb，30bb 開 2.1bb，50bb 和 80bb 開 2.3bb。')},
    {title:'把 77 和 KK 放回 A62，先看一手 KJ',paragraphs:[
      'BB 拿 KJ，免費看到轉牌，開 K 或 J 都能反超 77。換成 KK，KJ 配到一張 J 還是落後，開 K 更讓 KK 做成暗三條。77 希望現在能打掉 KJ，KK 反而能打小一點，向 KJ 拿價值。',
      '看下注較小的那一群。AA、66 約八成只打 1.15bb 或 1.9bb，KK 更超過九成。AA 和 66 已經是暗三條，不怕兩張高牌補成一對，還分別擋到不少願意跟注的 Ax 或 6x。AKo 和 88 則都接近九成或更多打超過四成底池。AK 想向較差的 Ax 拿價值，88 還需要保護。',
    ],range:grid('A62 上，逐一對照 77、KK、AA 和 AK','77',{'BTN 下注':dry})},
    {title:'注碼多 1.25bb，能多打掉哪些牌？',paragraphs:[
      '面對 1.9bb，BB 的 KJo 全跟，KTo 有四成多棄牌，K9o 幾乎全棄。改打 3.15bb，KJo 約有四成棄牌，KTo 幾乎不再跟，K9o 當然也一樣棄牌。多打的籌碼對 K9o 沒有額外好處，有差的是前兩手。',
      '再往下看。76s、65s、K6o 面對 3.15bb 都還不太棄牌。拿 77 打大，能打掉一些仍有六張牌可以反超的高牌，同時還有機會向一對 6 收費。只看整體棄牌率從 55% 到 62%，很難看出這兩段牌的反應差這麼多。',
    ],range:grid('BB 面對兩個尺寸，從 KJo 往下比較到 K9o','KJo',{'1.9bb':dry+'B','3.15bb':half})},
    {title:'50bb，讓對手棄牌的次數比較少，得到的保護卻更多',explains:['blind-price-eight-four','blind-price-jack-nine','ace-jack-high'],paragraphs:[
      'BTN 開到 2.3bb，BB 跟。翻牌 A❤️6🔷3☘️，兩手都試著打 2bb。扣掉自己的底牌，拿 K❤️K🔷 時 BB 約棄 41%，拿 7❤️7🔷 只棄 39%。可是前一批棄牌對 KK 平均只剩約 4% equity，後一批對 77 卻還有 19%。',
      '所以選擇拿哪一手打大，除了問對手會多棄幾手，也要看多棄的牌原本有多少勝率。這裡 77 約四成打 3.35bb，KK 幾乎不用。看大盲的 QJo，打 2bb 約一半會棄牌，打 3.35bb 就增加到 95%。那些 Q 和 J 都可能在轉牌超過 77。KJo 則是兩個尺寸都跟，不能把所有高牌看成同一類。',
      '換 LJ 開池，有些後門聽牌多付 0.8bb 就跟不下去。BB 拿 8❤️4❤️ 面對 1.2bb 約 85% 跟注，面對 2bb 卻棄了 99%。反過來，打 2bb 也未必能打掉所有沒中對的牌。80bb 面對 HJ，BB 的 J❤️9❤️ 有 97% 跟注。',
    ],range:grid('50bb 的 A63，面對 BTN 看 QJo，面對 LJ 看 84s','QJo',{
      'BTN 2bb':six+'-vs-R2','BTN 3.35bb':six+'-vs-R3p35',
      'LJ 1.2bb':'srp50-lj-bb-Ah6d3c-X-vs-R1p2','LJ 2bb':'srp50-lj-bb-Ah6d3c-X-vs-R2',
    },1),
    chart:exhibit('core-ace-protect',6,'回到 BTN 對 BB。翻牌從 A63 換成 A72，77 成了暗三條，打 3.35bb 降到約 12%，88 仍有約 44%。',2)},
    {title:'大盲的一對 7 不棄牌，對哪一手口袋對是好事？',explains:['ring-single-under-seven','blind-price-nine-eight','blind-price-ace-jack'],paragraphs:[
      '同樣是 50bb，這次換成 LJ 對 BB，翻牌 A♠️7🔷2☘️，大盲過牌。LJ 的 66 和 88 都幾乎每次下注。拿 66 約 74% 打 1.2bb，拿 88 卻有約四成會打到 2bb。先挑一手大盲真的會跟兩個尺寸的牌。',
      'BB 拿 7♠️5♠️，碰到 2bb 約 97% 跟注。LJ 拿 6🔷6☘️ 對它只有約 8% equity，換成 8❤️8♠️ 卻有約 76%。反過來，BB 拿 Q❤️J❤️，面對 1.2bb 到 2bb 的跟注率從 36% 降到 14%，但兩手口袋對本來就都能贏它。',
      '所以拿 66 加大尺寸，容易打掉 QJ，卻很難讓一對 7 棄牌。拿 88，同一手 75 願意跟到 2bb，正好能向它多拿價值。要找值得加大尺寸的牌，可以先看你的口袋對在公牌第二張的上面還是下面。',
      '大盲面對兩個開池位置，也未必會用同一批牌跟注。80bb 的 A72，LJ 和 BTN 打 2bb 都讓大盲棄了約 45%。大盲拿 A❤️J☘️ 卻從對 LJ 幾乎只跟，變成對 BTN 接近九成會加注。因為 BTN 用更多 7x 下注，AK、AQ 占的比例反而低得多。',
    ],range:grid('A72，固定大盲的 75s，再看 QJs','75s',{'1.2bb':'srp50-lj-bb-As7d2c-X-vs-R1p2','2bb':'srp50-lj-bb-As7d2c-X-vs-R2'}),
    chart:exhibit('ring-single-under-seven',2,'把大盲所有過牌跟注的牌放回來。兩個價格下，88 被跟都還有超過一半的 equity，66 都不到一半。',1)},
    {title:'有時候該先改的是要不要下注',explains:['button-depth-aces','ring-single-top-eight','ring-single-two-nines'],paragraphs:[
      '100bb，BTN 同樣開到 2.3bb。翻到 A❤️7🔷5☘️，大盲可以有七組 75o 兩對，86 和 64 都聽雙頭順。8♠️6🔷 對 A♠️K🔷 還有約 34% equity。把 7 換成 9，95o 在翻前已經全部棄牌，86 也只剩卡順，對同一手 AK 的勝率降到約 19%。',
      '所以雖然同樣是單 A 彩虹面，A75 在大盲過牌後 BTN 只打 71%，A95 卻打到 97%。深碼看到兩張小牌很接近，先找大盲還有哪些 75o、86o 這類隔一張的牌，能做成兩對或強聽牌，再決定能不能照舊用整個範圍下注。',
      '翻到 A87 還能多問一步，自己的牌擋住了哪種聽牌？40bb，UTG+1 拿 9♠️9☘️，BB 的 6❤️5❤️ 還有四張 4，9 卻只剩兩張。換成 T❤️9❤️，仍有四張 J 和四張 6 能成順。對上前者 99 有約 73% equity，對後者只剩 55%。',
    ],chart:exhibit('button-depth-aces',4,'前兩欄是彩虹面。最後兩欄再用另一對有兩張紅心的翻牌驗證，小牌連得起來時，下注也明顯變少。')},
  ],
  rule:'單 A 彩虹面先看另外兩張牌讓大盲多了多少強牌和聽牌。確定自己可以打得很寬，再從口袋對往上看。想讓兩張高牌棄牌、又有較差的一對會跟注的牌，可以優先考慮較大的尺寸。',
};

export const aceWet={
  id:'family-aceWet',unit:'core-ip-blinds',sources:[
    'core-board-heart-kicker','blind-price-heart-six','flop-depth-tens','same-flop-size','draw-aces',
    'ring-single-heart-or-club','ring-single-close-aces','ring-single-lower-set',
    'ring-single-beats-five','ring-single-queen-draw','ring-single-ace-probe',
    'ring-single-red-seven-push','ring-single-weakest-ace','ring-single-two-checks',
    'ring-single-four-aces-jack','middle-deep-hearts',
  ],
  family:'aceWet',
  title:'單 A 聽花面，多一張紅心會改變誰的下注？',
  intro:'30bb，BTN 開到 2.1bb，BB 跟注。A❤️6🔷4❤️，BB 過牌。拿 A♠️K🔷，對手願意跟注的牌多了很多同花聽牌。把踢腳換成 K❤️，自己多了一個後門同花，卻也拿走了對手一部分願意跟大注的牌。這兩個效果要怎麼一起評估？',
  nodeIds:[wet,mid,large,heart,heart+'-vs-R1p5'],focus:'AKo',holding:'AsKd',
  sections:[
    {title:'先看整類牌面，再看這張 A64',explains:['family-aceWet'],paragraphs:[
      'BTN 對 BB，30bb 的單 A 聽花面和彩虹面幾乎都會 c-bet。把打到四成底池以內的下注合計，兩者也都約 34%。所以單憑多了一個同花聽牌，還沒有理由大幅增加過牌。',
      '回到 A64。底池 5.7bb，BTN 打 1.15bb 或 1.9bb 合計約 43%。看 AK 時，A♠️K🔷 有八成左右打 4.75bb，換成 A♠️K❤️ 仍有約三分之二打這麼大。手上有 K❤️ 時比較少打大注，但這兩組都還有不少較差的頂對能跟。',
    ],range:grid('大盲過牌後，A64 和 A62 的下注分配','AKo',{'A64 聽花':wet,'A62 彩虹':dry},1)},
    {title:'多打一點，最先放棄的是哪批牌？',paragraphs:[
      'BB 面對 3.15bb，K6o、76s 幾乎都跟。換成 4.75bb，兩手還是很少棄牌。Q❤️J❤️ 也兩次都跟。頂對好踢腳打到八成多底池，還能向一對 6 和強聽牌拿價值。',
      '看只有一張紅心的 Q❤️J☘️。面對 3.15bb 約 56% 跟注，和棄牌只差 0.017bb。打到 4.75bb，跟注就要少賺約 0.28bb。它現在還得連來兩張紅心才能成花。雖然也有一張大紅心，能承受的價格和 Q❤️J❤️ 差很多。',
    ],range:grid('A64 上，BB 過牌後面對兩個尺寸','QJo',wetPrices),
    chart:comboEV('Q❤️J☘️ 跟注相對棄牌的 EV',[
      ['面對 3.15bb',mid,'QhJc','C','F'],['面對 4.75bb',large,'QhJc','C','F'],
    ],'兩個價格下直接攤牌的勝率都約四成。還有兩街要打，不能只拿這個勝率和底池賠率比。',1)},
    {title:'大注也會把一部分加注變成跟注',explains:['blind-price-heart-six','ring-single-two-checks','middle-deep-hearts'],paragraphs:[
      'BB 的 64s 已經是兩對。面對 3.15bb 約 63% 加到 7.1bb，換成 4.75bb，幾乎都平跟。拿 8❤️7❤️ 同時有同花聽牌和卡順，面對前者幾乎每次加注，面對後者則有約 82% 跟注。',
      '從整個範圍看，BTN 往上加了 1.6bb，BB 的加注率從接近 5% 降到不到 1%。大注已經讓不少高牌棄掉，留下來的強牌也可以靠跟注把底池做大。BTN 被跟注以後，下一街別忘了這些兩對還在。',
      '換對手也要重算。30bb，LJ 在這張 A64 打 1.15bb，BB 拿 K❤️6❤️ 約 92% 跟注。已經有一對 6，許多會被加注打掉的高牌本來就輸給你，轉牌來紅心還可能向小同花拿價值。',
    ],comparison:defence('BTN 下注後，BB 如何重新分配跟注和加注？',wetPrices,
      '列出所有加注尺寸的合計。即使對手幾乎不加注，也要留意跟注範圍裡的兩對和強聽牌。')},
    {title:'進了 3bet 底池，K❤️ 擋掉的組合更值得算',paragraphs:[
      '同樣 30bb，這次 HJ 開到 2.1bb，BTN 加到 6.3bb，HJ 跟注。還是 A❤️6🔷4❤️，HJ 過牌。BTN 整體只打約 77%。此時 HJ 有約 12% 兩張紅心，BTN 自己卻只有約 3%。',
      '固定 BTN 拿 A♠️K🔷，扣掉底牌後，HJ 還能有約 18.9 組兩張紅心。換成 A♠️K❤️，K❤️Q❤️、K❤️J❤️ 等都不可能，總共只剩約 11.9 組。',
      '這次 A♠️K🔷 約 63% 打 3.8bb，拿 K❤️ 只剩約 16%。手上有 K❤️，少了一些能收費的聽牌。即使轉牌發出第三張紅心，河牌還能補成最大同花，過牌的代價也跟著降低。',
    ],chart:exhibit('core-board-heart-kicker',4,'這裡的底池是 15.1bb。1.5bb 和 3.8bb 約為一成和四分之一底池，其他行動沒有列出。',1),
    range:grid('HJ 跟進 3bet 底池後，先看 BTN 再看 HJ','AKo',{'BTN 下注':heart,'HJ 面對 1.5':heart+'-vs-R1p5'},2)},
    {title:'如果平跟的人也有很多 AK，AQ 還能向誰拿價值？',explains:[
      'ring-single-close-aces','ring-single-lower-set','ring-single-beats-five','ring-single-ace-probe',
      'ring-single-weakest-ace','ring-single-four-aces-jack','ring-single-queen-draw',
    ],paragraphs:[
      '換到 50bb。UTG 拿 A☘️Q☘️ 開到 2.3bb，只有 UTG+1 平跟。翻牌 A❤️8❤️4🔷。先把前面大盲的防守範圍收起來。UTG+1 翻前拿 AKo 約四分之三平跟，AJo 卻只跟四分之一左右。扣掉公牌和手上的 AQ，還有約 4.7 組 AK。',
      '只挑出平跟後中了頂對的牌，AQ 對這一群還有約 54% equity。再把 A8、A4、88、44 和少量 AA 放回來，剩下約 42%。換成 AK，對頂對以上還有約 59%。原本以為會拿去 3bet 的 AK，在這個位置卻是平跟範圍裡很重要的一部分。',
      '這張圖只用翻前範圍計算。要拿 AQ 打大，還得找出有多少聽牌、8x 或 99 到 KK 願意跟。反過來拿較弱的 A 過牌加注，就得有辦法讓踢腳更大的頂對棄牌。',
      '有位置遇到過牌也一樣。80bb，HJ 跟注 UTG 的開池，A🔷9❤️5❤️ 過到 HJ。拿 AJ 打 5bb，有沒有薄價值，很看 UTG 拿 AK、AQ 過牌多少。換成紅心聽牌要打掉更好的高牌，也要先確定那些高牌還留在對手的過牌範圍裡。',
    ],range:grid('50bb，UTG+1 面對 UTG 的開池，從 AKo 看回 AJo','AKo',{'UTG+1 回應':'d50-UTG-UTG+1-2'}),
    chart:exhibit('ring-single-close-aces',2,'固定 A84，分別對上 UTG+1 的一對 A 和頂對以上。這是攤牌 equity，沒有把翻後的跟注率算進來。',1)},
    {title:'回到單次加注底池，深碼先縮小哪一種下注？',explains:['ring-single-red-seven-push','ring-single-heart-or-club'],paragraphs:[
      '從 30bb 到 50bb，單 A 聽花面仍然接近每手下注，但超過四成底池的部分從約 65% 降到 22%。到了 80bb，連總下注也降到 86% 左右。',
      '後手多，兩邊都有空間在轉、河牌繼續下注或加注。翻牌願意把底池做大的牌，最好能先說出碰到哪種加注還願意繼續。尤其拿著一張大紅心，別把後門同花當成已經在聽花。',
      '就算已經聽最大的花，也要看哪張紅心出現。100bb，UTG+1 開池，LJ 平跟。A❤️8❤️7🔷 上，LJ 的 K❤️Q❤️ 打 5bb 被過牌加到 25bb。跟完轉牌來 7❤️，紅心到了，對方的 A7、88 也同時做成葫蘆。',
    ],comparison:buttonDepth('BB 過牌後，BTN 在單 A 聽花面的下注','aceWet',
      '20、30、50、80bb 分別開到 2、2.1、2.3、2.3bb。不同深度可選的尺寸也有差別。')},
  ],
  rule:'有兩張同花的 A high 翻牌，先檢查較差的頂對和中對肯跟多大，再數自己擋掉多少願意繼續的同花聽牌。對手原本就有很多同花組合時，同樣拿 AK，踢腳的花色可能比想像中更影響尺寸。',
};
