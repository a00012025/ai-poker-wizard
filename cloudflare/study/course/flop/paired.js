import {grid,exhibit,buttonDepth,defence,firstBets,afterWager} from './evidence.js';

const kings='c30-BTN-KhKdKc-X',kingsThree='c30-BB3-KhKdKc';
const queens='c30-BTN-QhQd6h-X',eights='c30-BTN-Jh8h8d-X';
const queensCall=queens+'-vs-R1p15',eightsCall=eights+'-vs-R1p15';
const smallQQ='c20-BTN-QhQd6h-X-vs-R1p1';
const ak='three40-hj-btn-AhKhKd',k9='three40-hj-btn-KhKd9h';

export const pairHigh={
  id:'family-pairHigh',unit:'core-ip-blinds',sources:[
    'core-middle-short-aces','core-board-six-on-pairs','core-board-ace-king','@open-boundary-qq6',
    'blind-price-king-nine','blind-price-rare-ace','button-depth-queens','ring-single-king-turn',
    'ring-single-jack-boats','ring-single-jack-to-jam','ring-single-quads-wait',
    'ring-single-king-heart','ring-single-one-queen','ring-single-queen-boat','ring-single-quad-trap',
    'ring-single-smallest-king','ring-single-missing-nine','ring-single-off-jack',
    'ring-single-lower-nine','opener-btn-backdoor',
  ],
  family:'pairHigh',
  title:'高疊牌面，為什麼一對 6 也能過牌加注拿價值？',
  intro:'30bb，BTN 開到 2.1bb，BB 跟注。Q❤️Q🔷6❤️，BB 拿 A♠️6♠️ 過牌，BTN 往 5.7bb 打 1.15bb。這手牌約七成加注。牌面已經有兩張 Q，對手手上還能有幾種比 A6 強的牌？先看 BTN 怎麼安排小注，就知道大盲為什麼能加得這麼寬。',
  nodeIds:[queensCall,queens,eightsCall,'c30-LJ-Jh8h8d-X-vs-R1p15',ak,k9],focus:'A6s',holding:'As6s',
  sections:[
    {title:'小注裡的 Qx 受限於牌面，沒中的高牌卻幾乎沒少',explains:['blind-price-rare-ace'],paragraphs:[
      'BTN 的 KQo 從十二組剩六組，QJs 從四組剩兩組。AKo、KJo、JTo 卻各有完整的十二組。BB 就算沒有 Q，也能領先很多高牌。',
      '大盲領打 1.9bb 的頻率只有 0.09%。過牌後，BTN 約九成下注，幾乎都打 1.15bb。77 約 96% 打這個尺寸，KJo 也約 84%。大盲的 A6 輸給 77，卻還贏 KJ。',
    ],range:grid('BB 過牌，BTN 能在哪張翻牌打更多小注？','77',{'QQ6':queens,'J88':eights},1)},
    {title:'77 和 A6 都想保護，還要向誰拿價值？',explains:['family-pairHigh','button-depth-queens'],paragraphs:[
      'BTN 拿 77 能向 A6 收費，也希望 KJ 棄牌。轉牌發 K 或 J，這手高牌就能反超 77。',
      'BB 拿 A♠️6♠️ 對這批小注有約 62% equity。加注能向 76s、65s 這些踢腳更小的 6x 和聽花收費，也能讓一些高牌棄牌。',
      '大盲拿 A6o 約七成加注，76s 將近六成，KJo 也會混合加注。BTN 只打五分之一池，未必能用這個價格看到轉牌。',
    ],range:grid('BB 面對 1.15bb，哪些牌會過牌加注？','A6s',{'QQ6':queensCall,'J88':eightsCall},1)},
    {title:'同一張 QQ6，換到 20bb，連 K9o 也能拿來加注嗎？',explains:['blind-price-king-nine'],paragraphs:[
      '固定 BTN 開池，BB 跟注。Q❤️Q🔷6❤️，20、30、50bb，BTN 分別打 1.1、1.15、1.2bb，都約五分之一池。大盲拿 K9o，跟注從 15% 增到 39%，最後到 86%。',
      '看沒有紅心的 K♠️9🔷。20bb 每次都棄，50bb 卻約 98% 跟注。扣掉 K 和 9，JT、87 這類沒中對、兩張都比 K 小的下注，從約 74 組增到 108 組，占小注的比例也從約 21% 增到近三成。大盲的 K high 能贏更多牌了。',
      '回到 20bb，把黑桃 K 換成 K❤️。K❤️9🔷 約 89% 加到 3.65bb，跟注和加注的 EV 都約 0.24bb。轉牌來紅心可以繼續聽花，跟沒紅心時直接棄牌差很多。先記住哪些組合值得繼續。',
    ],range:grid('QQ6，大盲的 K9o 從哪幾組開始跟？','K9o',{'20bb':smallQQ,'30bb':queensCall,'50bb':'c50-BTN-QhQd6h-X-vs-R1p2'}),
    chart:exhibit('blind-price-king-nine',3,'固定大盲拿 K♠️9🔷。圖裡只看一部分原本輸給你的牌，還沒算進 K8 這些踢腳更小的 K high。',1)},
    {title:'同樣加到 3.65bb，A6 和 76 都在拿價值嗎？',explains:['three-boundary-queen','four-boundary-queens'],paragraphs:[
      '還是 20bb，BTN 打 1.1bb。大盲拿 A♠️6♠️ 和 7♠️6♠️ 都有七成多加到 3.65bb。扣掉自己的牌，BTN 兩次都約 73% 跟注。可是被跟之後，A6 有約 51% equity，76 只剩約 45%。',
      'BTN 的 7🔷6🔷 每次都跟，A6 在拿價值，76 只能跟它平分，還常碰到對手的 A6。再看會棄的 A☘️2♠️。轉牌發 A，這手原本能反超 76，對上 A6 卻只能平分。換成大盲拿 K❤️9🔷，打掉這手 A high，更是直接贏下原本落後的底池。',
      'BTN 有哪些高牌會繼續？A☘️J♠️ 幾乎每次都跟，J♠️T🔷 約一半會跟。換成 J❤️T🔷 能靠紅心轉牌多一種聽牌，約 99% 跟注。把大盲加注改成 5.35bb，後兩手分別約 23% 和 72% 跟注。這個大尺寸在大盲的範圍只占約 1%，用來看後門花的影響就好。',
      '遇到全下就不用考慮下一街了。30bb，HJ 跟了 BTN 的 3bet，QQ6 過牌，BTN 打 3.8bb 被推，跟注要 31.8%。A❤️K☘️ 有約 32%，A☘️K❤️ 卻只有約 28%。一張紅心除了能補後門花，還會擋住對手推的聽牌。',
    ],comparison:afterWager('大盲加到 3.65bb，被跟注後還剩多少 equity？',smallQQ+'-vs-R3p65',['As6s','7s6s','Kh9d'],
      '這張圖把轉河都發完。就算被跟後低於五成，還要看加注能打掉哪些牌，以及跟注原本能賺多少。'),
    range:grid('BTN 遇到兩種加注，先看 JTo，再找 A2o 和 76s','JTo',{'到 3.65bb':smallQQ+'-vs-R3p65','到 5.35bb':smallQQ+'-vs-R5p35'},2)},
    {title:'換到 J88，A6 轉牌中 6 還能贏哪些牌？',paragraphs:[
      '回到 30bb，大盲同樣拿 A♠️6♠️，換成 J❤️8❤️8🔷。現在已經沒有一對 6，轉牌補到 6 能反超 AK、AQ，卻還是輸給 Jx。面對 BTN 的 1.15bb，直接攤牌約有四成勝率，幾乎都跟注。只要對手還拿 65、T9 下注，這手 A high 就有攤牌價值。',
      '開池位置從 BTN 換到 LJ，A♠️6♠️ 卻幾乎全棄。扣掉這兩張牌，對方小注裡兩對以上的比例從約 34% 增到 41%。這手牌在 J88 沒有後門同花，再遇到一注，很難靠現在的 A high 一路跟下去。',
    ],chart:exhibit('core-board-six-on-pairs',4,'固定 J88 和 1.15bb，只換開池位置。對 BTN 還能勉強跟，對 LJ 跟注已經比棄牌少賺。',1,'J88 拿 A♠️6♠️，跟注 1.15bb 比棄牌多多少 EV？')},
    {title:'公對上拿到強牌，你擋掉的是想遇到的牌嗎？',explains:[
      'ring-single-off-jack','ring-single-jack-boats','ring-single-king-heart','ring-single-one-queen',
      'ring-single-lower-nine','ring-single-smallest-king','ring-single-jack-to-jam',
      'ring-single-queen-boat','opener-btn-backdoor','ring-single-missing-nine',
    ],paragraphs:[
      '30bb，UTG+1 開池，BTN 拿 QJs 全推，QJo 卻約 73% 平跟。翻牌 Q❤️Q🔷9❤️，能在 BTN 拿 QJ 中三條的反而只剩不同花。',
      'BTN 拿 Q♠️J❤️，UTG+1 還有四組 AQ、四組 KQ，踢腳都更大。J❤️ 又擋掉了你想收費的 A❤️J❤️、K❤️J❤️。這手牌少遇到的都是你贏的牌。',
      '反過來看。100bb，LJ 開池，HJ 平跟，T🔷T☘️9❤️。HJ 拿 9🔷9☘️ 打 2.3bb，LJ 過牌加到 14bb。這裡沿用牌例的試算。假設他只拿 TT、T9s 和 ATs 加注，每張轉牌都打 20bb，HJ 只能跟或棄，跟完就攤牌。',
      '翻牌補 11.7bb，平均少賺 0.93bb。換成 9♠️9☘️，對手唯一的 T♠️9♠️ 不見了，跟注反而多賺 8.59bb。這只是試算。只要對手多拿一組 A♠️T❤️ 這樣打，連 9🔷9☘️ 跟注也能多賺 4.83bb。範圍越窄，少掉一組領先或落後的牌就越重要。',
    ],range:grid('30bb，BTN 面對 UTG+1，從 QJs 換到 QJo','QJs',{'BTN 翻前':'d30-UTG+1-BTN-2'}),
    chart:exhibit('ring-single-off-jack',0,'圖中只列翻前平跟的比例。QJs 這一列是零，原因是全下的 EV 更高。',1)},
    {title:'高疊牌面也可能是跟進來的那一方想領打',explains:['core-middle-short-aces','ring-single-king-turn','ring-single-quad-trap','ring-single-quads-wait'],paragraphs:[
      '40bb，HJ 開到 2.3bb，BTN 3bet 到 6.8bb，HJ 跟注。底池 16.1bb。A❤️K❤️K🔷 和 K❤️K🔷9❤️ 都有兩張 K、兩張紅心。HJ 在 AKK 約三成會先打，在 KK9 卻幾乎全部過牌。',
      '假設過牌，BTN 在 KK9 幾乎都下注，在 AKK 卻只打約 56%。拿著 KQ 希望向 Ax 這類較差的牌拿價值，在 AKK 過牌，這條街就很可能沒有下注。HJ 的 KQo 約 46% 會自己先打半池。換成 AA 已經是葫蘆，又擋掉很多 Ax，反而不走半池這個尺寸。',
      '真的打 8.05bb，BTN 連 A5s 都有約 98% 跟注。QQ 約七成跟，TT 還有三成多。拿 KQ 可以向頂對和一部分口袋對收費。看到 BTN 平跟，仍要留意他有 AA、AK 這些每次都跟的葫蘆。',
      '大盲跟注的底池也能看到這個差異。14bb，HJ 對 BB，大盲過牌後，HJ 在 AKK 彩虹面只打約 37%，換成 KK6 卻幾乎每手都打。A9 在 AKK 已經贏過大部分高牌，又不怕它們在轉牌中對，下注能拿到的保護有限。',
    ],range:grid('40bb，AKK 先看 HJ 的 KQo，再看 BTN 的 A5s 和 QQ','KQo',{'HJ 領打':ak,'BTN 回應':ak+'-vs-R8p05'},1),
    comparison:firstBets('HJ 跟 3bet，翻牌先行時',{'AKK 聽花':ak,'KK9 聽花':k9},
      '只看 HJ 的第一個動作。BTN 看到過牌之後的下注率，要另外用 HJ 留在過牌的範圍計算。')},
    {title:'同一張 AKK，從 30bb 到 60bb 又變一次',paragraphs:[
      '30bb，HJ 在翻前拿 AA 約有 5.1 組跟注 3bet，35bb 六組都跟，40bb 剩約 2.3 組。到了 50、60bb，已經沒有 AA 選擇跟注。',
      '30、35bb 先打四成多，40bb 接近三成，50bb 不到 4%。後手和翻前尺寸也有改變，AA 不能單獨解釋全部差距。想慢打之前，先確認對方會不會拿願意跟你一注的牌自己下注。',
    ],chart:exhibit('core-board-ace-king',7,'同樣 HJ 開池、BTN 3bet、HJ 跟。先確認最強的葫蘆還在不在跟注範圍。')},
  ],
  rule:'高疊牌面先數沒中對的高牌還剩多少，再看沒配對的那一張能讓誰拿價值。對手小注很寬，就從一對好踢腳開始找過牌加注。若自己翻前慢打了大對子，對方又很常過牌，還要把領打算進來。',
};

const eightsIp={'20bb':'c20-BTN-Jh8h8d-X','30bb':eights,'50bb':'c50-BTN-Jh8h8d-X'};
const eightsBb={'20bb':'c20-BTN-Jh8h8d-X-vs-R1p1','30bb':eightsCall,'50bb':'c50-BTN-Jh8h8d-X-vs-R1p2'};

export const pairLow={
  id:'family-pairLow',unit:'core-ip-blinds',sources:[
    'core-board-depth','core-bb-three-ranges','@middle-deep-boats','blind-price-jacks',
    'button-depth-fours','flop-depth-house','same-flop-pair','reply-jack-eights',
    'ring-single-short-nine','ring-single-both-hearts','ring-single-extra-jack',
    'ring-single-weaker-draw','ring-single-two-trip-eights','ring-single-king-deuce',
    'ring-single-nine-hearts','ring-single-little-hearts','ring-single-tiny-aces',
    'ring-single-no-big-ace','ring-single-paired-six','ring-single-kick-seven','deep-seats-sixes',
    'opener-btn-five-kicker','opener-btn-king-high','opener-btn-threes','opener-btn-nine-kicker',
  ],
  family:'pairLow',
  title:'低疊牌面，為什麼加深碼量後整體少打，J88 卻多打？',
  intro:'BTN 開池，BB 跟注再過牌。看到一對 9 或更小的公對，從 20bb 到 80bb，BTN 平均 c-bet 從約 75% 降到 62%。但如果只看 J❤️8❤️8🔷，從 20bb 到 50bb，下注卻從 64% 增到 87%。這個例外剛好能用來練習，怎麼從翻牌報表走到自己手上的兩張牌。',
  nodeIds:[eights,eightsCall,...Object.values(eightsIp).filter(id=>id!==eights)],focus:'99',holding:'9d9c',
  sections:[
    {title:'同樣有兩張 8，先比較旁邊是一張 J 還是 7',explains:['core-bb-three-ranges','middle-deep-deuces','ring-single-paired-six','ring-single-king-deuce'],paragraphs:[
      '拿 99 在 J88 已經輸給所有 Jx。換成 887，除了不再怕對手配到頂對，還拿走兩張 9，擋掉不少 98、T9、96。這些牌分別能做成三條或聽順。先把公對旁邊那一張看清楚，才知道對手能用什麼牌跟注或加注。',
      '整類牌面有一件事相當穩定。輪到 BTN，超過四成底池的下注通常只有 1% 左右。牌面和碼量帶來的改變，主要落在過牌和打小注之間。',
    ],comparison:buttonDepth('低疊牌面，BB 過牌後 BTN 的選擇','pairLow',
      '20bb 開到 2bb，30bb 開到 2.1bb，50bb、80bb 開到 2.3bb。J88 是整類中的一張。',1)},
    {title:'J88 上，多出來的小注可以從 99 和 AT 找到',explains:['family-pairLow'],paragraphs:[
      '20bb，9🔷9☘️ 幾乎全部過牌。30bb 仍有約九成，50bb 就只剩約 39%。A☘️T☘️ 也是從約 64% 過牌，一路降到約 12%。',
      '把 A☘️T☘️ 的 equity 放回來，三次對上大盲過牌範圍都約 58%。這手牌並沒有因為變深就大幅領先。真正要找的差別，是打完這個小注以後，大盲給不給你便宜看轉牌。',
    ],range:grid('J❤️8❤️8🔷，依序比較 99 和 ATs','99',eightsIp)},
    {title:'大盲少加注的牌去了哪裡？',explains:['button-depth-fours','ring-single-kick-seven'],paragraphs:[
      '固定下注約五分之一池。20bb 打 1.1bb，BB 約有 35% 加注，平跟只有 19%。50bb 打 1.2bb，加注降到約 24%，跟注卻升到 39%。大盲變得更常防守，卻更少用加注讓 BTN 立刻面對困難的決定。',
      '拿 K🔷T♠️ 來看。20bb 約九成加注，50bb 降到約三成。BB 拿 QJo 也從約九成加注，變成接近八成只跟。BTN 的 99 面對 KT 想保護，對上 QJ 又需要控制底池，這兩種牌都改成常跟，打小注就比較容易保留有位置的好處。',
      '若拿的是三條，先找能跟你加注的兩對。K77 上拿 87，BTN 要是連一對 K 都肯跟，踢腳小一點沒什麼關係。若對方只跟三條以上，你跟對方往往都要用到手上的另一張牌比大小，踢腳就重要多了。',
    ],comparison:defence('J88，BB 面對約五分之一池的防守',eightsBb,
      '20、30、50bb 各自面對 1.1、1.15、1.2bb。加注包含所有尺寸。'),
    range:grid('BB 面對小注，哪一段從加注轉向跟注？','QJo',eightsBb,1)},
    {title:'被加注以後，後手還有幾倍底池？',explains:['ring-single-nine-hearts','ring-single-little-hearts'],paragraphs:[
      '20bb，遇到 BB 加到 3.65bb，跟完底池 12.8bb，後手 14.35bb。轉牌再遇到全下，當下就得決定 99 要不要抓詐。50bb，BB 加到 4bb 被跟，底池 14.1bb，後手還有 43.7bb。',
      '50bb 的 BB 也能加得更大。這裡比較的是兩次最常見的加注，不宜單靠後手解釋所有頻率。像 9🔷9☘️，50bb 下注 1.2bb 和過牌也只差約 0.02bb。實戰更重要的是認得哪些對手願意用 KT 不斷施壓。',
      '同樣的道理也適用於聽牌。9❤️9🔷5❤️ 上拿 7❤️6❤️，翻牌跟完加注還有一大筆後手，光算兩張牌成花的機會會高估跟注的收益。轉牌沒成花，得先看有沒有多一個聽順的機會能幫你再跟一街。',
    ],chart:exhibit('core-board-depth',4,'KT 沒有配到 J 或 8，兩家都能用公共牌上的一對 8。')},
    {title:'碼量只剩 10bb，翻到最多葫蘆的那一桌反而常過牌',explains:[
      'ring-single-short-nine','ring-single-no-big-ace','ring-single-tiny-aces','ring-single-extra-jack',
      'opener-btn-threes','opener-btn-nine-kicker',
    ],paragraphs:[
      'UTG+1 直接全下約 16.5%，只有 2.6% 開到 2bb。這次他開到 2bb，大盲跟。翻牌 A❤️9🔷9☘️，先看哪些葫蘆真的會走到這裡。A9s 全下了，A9o 卻有一半開到 2bb，AA 也全部開到 2bb。',
      '扣掉公牌，五組不同花 A9 各留一半，加上三組 AA。翻到葫蘆的 5.5 組，已經超過 UTG+1 整個範圍的兩成。這兩種葫蘆不太怕對手免費看一張，又都擋掉會跟注的 A。',
      '把 A❤️ 換成 6❤️，996 上 UTG+1 連一組葫蘆都沒有了。翻牌報表卻顯示，每發出一百次 A99，約四十三次由 UTG+1 先下注，996 接近一百次。短碼看到強牌很多，記得再問那些強牌是否還需要保護。',
    ],range:grid('10bb，只留下開到 2bb 的組合，對照 A9s、A9o 和 AA','A9o',{'UTG+1 開池':'c10-UTG+1'}),
    chart:exhibit('ring-single-short-nine',2,'分母是發到這張翻牌的次數。A99 還有約四次由大盲先打，不能把四十三次當成過牌後的 c-bet 率。',1)},
    {title:'回到 887，這次別等大盲過牌才開始分析',explains:[
      'middle-deep-boats','blind-price-jacks','ring-single-both-hearts','ring-single-weaker-draw',
      'ring-single-two-trip-eights','deep-seats-sixes','opener-btn-five-kicker','opener-btn-king-high',
    ],paragraphs:[
      '60bb，LJ 開到 2.3bb，BB 跟注。8🔷8☘️7❤️ 大盲領打約 31%，換成 8🔷8☘️3❤️ 只剩約 4%。兩邊各自發出這張牌時，BB 的三條以上都約 66 組。差別之一是 887 的 T9 和 65 都聽雙頭順。',
      '這兩手對 AA 都約有三成勝率，碰到 99 卻完全不同。65 等到 9 成順，99 同時成葫蘆。換成 T9 補到 6，對 99 卻已經領先。這解釋了為什麼公共牌有一對，仍需要把旁邊的連張和自己擋住的牌一起算進來。',
      '回到 BTN 對 BB 的 J❤️8❤️8🔷。大盲領打約三分之一池，20bb 只占 1.67%，30bb 更少，約 0.76%。拿 Q♠️Q☘️ 面對這一注，跟注從約 7% 增到 58%。20bb 這筆領打裡，J 和 8 兩對占約 24%，三條以上只有約 16%。30bb 反而是三條以上比較多。',
      '20bb 不必執著於 QQ 加到多少。這組 QQ 跟注比棄牌多賺約 6.50bb，全下約 6.52bb。最常見的加到 4.8bb 反而只有約 6.39bb。這一注出現得太少，頻率和 EV 排序的差異可能受收斂誤差影響。',
    ],range:grid('J❤️8❤️8🔷，大盲領打約三分之一底池，BTN 的 QQ 怎麼回應？','QQ',{
      '20bb 對 1.8':'c20-BTN-Jh8h8d-vs-R1p8','30bb 對 1.9':'c30-BTN-Jh8h8d-vs-R1p9',
    },2),
    chart:exhibit('middle-deep-boats',3,'固定翻牌 887。兩手牌看似有一樣多的 outs，但對上特定的口袋對，能讓你贏的牌就不一樣。')},
  ],
  rule:'低疊牌面先看公對旁邊的點數，找出能成兩對、葫蘆和聽順的手牌。對手過牌後再問小注被加注有多常、會被加到多大。整類翻牌的平均方向，到了指定牌面仍可能反過來。',
};

export const trips={
  id:'family-trips',unit:'core-ip-blinds',sources:[
    'core-board-fourth-king','bvb-trips','@ring-single-nine-aces','blind-price-trip-kings',
    'same-flop-trips','bb-flop-sevens','ring-single-three-kings','ring-single-last-ten',
    'ring-single-spade-block','after-check-kings-full','short-report-trips',
  ],
  family:'trips',
  title:'翻牌三張 K，小葫蘆想打大，進了 3bet 底池連 AA 都常過牌？',
  intro:'30bb，BTN 開到 2.1bb，大盲跟注。翻牌 K❤️K🔷K☘️，BB 過牌。BTN 拿 5🔷5☘️ 已經是葫蘆，底池 5.7bb。假設大盲有 QJ，讓他免費看一張牌，最不想看到的除了 Q 和 J，還有哪一張？',
  nodeIds:[kings,kings+'-vs-R1p9',kingsThree,kingsThree+'-vs-R1p8',kingsThree+'-X'],focus:'55',holding:'5d5c',
  sections:[
    {title:'最後一張 K 會把 55 變成什麼？',explains:['family-trips','bb-flop-sevens','ring-single-nines-aces'],paragraphs:[
      '大盲的 QJ 碰到 Q 或 J 就做出更大的葫蘆。轉牌若是 K♠️，桌上四條兩家共用，對手靠 Q 踢腳領先。55 明明是葫蘆，卻有七張轉牌會讓 QJ 反超。手牌名稱很強，不代表適合讓對手免費看下一張。',
      '換成 AA。QJ 配到一對仍然輸，最後一張 K 也讓自己有最大的 A 踢腳。從 55 一路換到 AA，對手兩張高牌有多少機會反超，才是考慮保護的起點。',
      '盲戰可以挑一張卡在兩副對子之間的牌來記。30bb，小盲開到 3.5bb，大盲平跟。在 KKK 上，對手拿 6x，轉牌配到一張 6，能反超 55，卻還是輸給 77。拿 77 願意多留的一些高牌，換成 55 就更希望打掉。',
    ],range:grid('KKK，BTN 從小對子往上比較','55',{'BTN 下注':kings},1)},
    {title:'幾乎都下注，差別在小葫蘆多常打得比較大',explains:['bvb-trips','ring-single-three-kings'],paragraphs:[
      '公共牌三條，20bb 到 80bb 的 BTN 對大盲幾乎每手都打。30bb 單看 KKK，55 約有 56% 打 1.9bb，還有約 28% 打 3.15bb。AA 有七成多只打 1.15bb，幾乎從不打到 3.15bb。',
      '拿 55 想向更小的口袋對收費，也希望打掉兩張能反超的高牌。AA 可以讓對手用高牌便宜跟注。拿最後一張 K 已經是四條，更希望對手下一街補成葫蘆，願意繼續跟注。',
    ],comparison:buttonDepth('公共牌三條，BB 過牌之後的 BTN','trips',
      '這一類也包含 222 和 AAA。20、30、50、80bb 分別開到 2、2.1、2.3、2.3bb。')},
    {title:'打三分之一池，QJ 和 J9 哪一手還能跟？',explains:['ring-single-last-spades'],paragraphs:[
      '面對 1.9bb，BB 約 69% 棄牌。T9o、J9o 都有約 96% 棄牌，QJo 卻幾乎全跟。55 的這注能保護一部分勝率，碰到 QJ 跟注，則是讓落後的牌花 1.9bb 看下一張。',
      '大盲的 Q🔷J☘️ 對這段下注仍有約 47% equity。BTN 連 98o 都會下注，而且這個尺寸用得不少。大盲拿 Q 高踢腳，還沒有配成葫蘆就已經可以贏過一些牌。只把 BTN 想成口袋對和帶 K 的牌，會把跟注範圍縮得太多。',
    ],range:grid('KKK，BB 過牌後面對 1.9bb','QJo',{'BB 回應':kings+'-vs-R1p9'})},
    {title:'桌上三張 T，同花 AK 的花色會擋掉四條嗎？',explains:['ring-single-last-ten','ring-single-spade-block'],paragraphs:[
      '50bb，UTG 開池，LJ 平跟，翻牌 T❤️T🔷T☘️。只剩一張 T♠️。LJ 翻前保留約一半的 ATs 和 54% 的 KTs，所以拿 A♠️K♠️ 剛好擋住 A♠️T♠️ 和 K♠️T♠️。換成 A🔷K🔷，LJ 的四條就從約 2.33 組增到 3.37 組。',
      '有趣的是，真的碰到 T♠️9♠️，反而是方塊 AK 能贏。必須連續發到 J🔷 和 Q🔷，補成皇家同花順。順序不重要，九百九十種轉河組合只贏一種。實戰比較花色，這種例外遠比不上擋掉整整一組四條來得重要。',
      '別忘了還有不同花的 AK。80bb，UTG 對 LJ，翻出 A❤️A🔷A☘️。此時 LJ 面對 UTG 開池，AKs 全部加注，AKo 卻留了一部分平跟。你拿 K♠️K🔷，擋掉的 A♠️K♠️ 本來就沒有，反而留下兩組不同花 AK 能湊成四條。',
    ],range:grid('50bb，LJ 面對 UTG，哪些同花 Tx 會平跟？','KTs',{'LJ 翻前':'d50-UTG-LJ-2'}),
    chart:exhibit('ring-single-last-ten',1,'固定 TTT，扣掉兩家不能同時拿到的底牌，按 LJ 的翻前平跟率加權。這個差距不能直接換算成下注頻率。',1)},
    {title:'同一張 KKK，換成 BB 翻前 3bet',explains:['after-check-kings-full','short-report-trips'],paragraphs:[
      'BTN 開 2.1bb，BB 加到 8.2bb，BTN 跟。底池變成 17.9bb，後手 21.8bb。公共牌三條的報表中，BB 平均約七成先打，但 KKK 這一張只有 24%。',
      '把 AA 算進來，BB 的最大葫蘆比例約 7.4%，BTN 約 2.8%。再往下看到所有葫蘆，BB 只有約 21%，BTN 卻有約 30%。最後那張 K，BTN 也比 BB 更常拿到。BB 的 A♠️A🔷 約八成會先過牌，等 BTN 的 87s 之類的牌主動下注。',
      '若換成 HJ 開到 2.1bb，跟了 BTN 的 6.3bb，翻牌過牌。HJ 拿 4❤️4🔷 的小葫蘆，對 1.5bb 約 28% 棄牌，對 3.8bb 增到約 79%。改成 A♠️J☘️ 卻幾乎每次對 3.8bb 加到 11.3bb。AJ 擋掉一半的 AA、JJ，轉牌補到 A 還能反超其他大對子。',
    ],chart:exhibit('core-board-fourth-king',2,'光比 AA，BB 領先。把翻前選擇平跟的中小對子算回來，葫蘆的總量就換邊了。'),
    range:grid('前兩欄比較 BB 和 BTN，後兩欄看 HJ 的 44 和 AJo','AA',{
      'BB 先行':kingsThree,'BTN 下注':kingsThree+'-X',
      'HJ 對 1.5':'hj3-KhKdKc-X-vs-R1p5','HJ 對 3.8':'hj3-KhKdKc-X-vs-R3p8',
    },1)},
    {title:'最強的牌留在跟注，加注反而比較弱',explains:['ring-single-last-eight'],paragraphs:[
      'BB 拿 A♠️A🔷 打 1.8bb。BTN 的 K♠️5♠️ 已經是四條，這裡每次都跟。跟完底池 21.5bb，後手剩 20bb，還有兩街可以拿價值。先加注可能讓大盲沒成葫蘆的牌直接棄牌。',
      '反而是 BTN 的 55 幾乎都加到 8.9bb，A☘️9☘️ 也經常加注。對上這批加注，BB 的 A♠️A🔷 有約 99% equity，碰到跟注卻只剩 87%。評估一般的大葫蘆時，記得替對手的慢打留下位置。',
      '即使是四條，你的另一張牌也可能影響選擇。50bb，UTG+1 對 LJ，8❤️8🔷8☘️ 上拿 9♠️8♠️，會拿走 LJ 約 1.6 組願意跟注的 99。換成 A♠️8♠️，LJ 的 AA 翻前已經全部 3bet，一組葫蘆也沒少。',
    ],range:grid('BB 打 1.8bb，切換 BTN 的 K5s、55 和 A9s','K5s',{'BTN 回應':kingsThree+'-vs-R1p8'}),
    chart:exhibit('core-board-fourth-king',3,'兩欄分別只看跟注或加注。被加注時勝率更高，並不表示對手所有強牌都會慢打。',1)},
  ],
  rule:'公共牌三條，先用對手兩張高牌測試小葫蘆有多脆弱，別漏掉第四張公牌同點數時要比踢腳。進到 3bet 底池，重新數兩邊所有口袋對，最後再問最強的四條有沒有理由現在就加注。',
};
