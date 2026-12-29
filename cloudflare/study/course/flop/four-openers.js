import {dealReport,grid,exhibit,firstBets,defence} from './evidence.js';

const aceFour='f50-utg-lj-AhAd4h';

export const four50={
  id:'check-reach-aces',unit:'core-fourbet',sources:[
    'check-reach-jacks','ring-four-boats','ring-four-dry','ring-four-queens','check-reach-kings','fifty-price',
    'ring-four-calls','ring-four-king','ring-four-broadway','ring-four-double',
  ],
  title:'50bb 前位做 4bet，只剩一池，為什麼還要分一成和四分之一池？',
  intro:'UTG 開到 2.3bb，LJ 加到 6.9bb，UTG 再加到 16bb，LJ 跟。A❤️A🔷4❤️，底池 34.5bb，還有 34bb。UTG 拿 A♠️A☘️ 已經是四條，每次都只打 3.45bb。拿 AK 卻大多打 8.6bb。明明兩手都想打光，選尺寸以前，先把留給對方的牌攤開來看。',
  nodeIds:[aceFour,'d50-UTG-LJ-3','d50-UTG-LJ-4'],focus:'AA',holding:'AsAc',
  sections:[
    {title:'四條拿走了對手最可能跟到底的牌',explains:['check-reach-aces','check-reach-jacks','ring-four-boats'],paragraphs:[
      'UTG 拿 A♠️A☘️，四張 A 用完了。換成 A♠️K♠️，光 A☘️5☘️、A☘️T☘️ 和不同花 AQ，LJ 就有 1.95 組三條願意跟四分之一池。',
      '打 3.45bb 被跟，剩 30.55bb 打 41.4bb。打 8.6bb 被跟，剩 25.4bb 打 51.7bb。兩個尺寸都能在轉牌用不到一池打光。自己拿 AA，更在意口袋對和高牌願不願意跟第一注。',
      '換 UTG+1 對 BTN，K❤️J🔷J☘️ 拿 K🔷K☘️，對方的 AKo、KQs 和 KTs 只剩 0.76 組。拿 A☘️J♠️，卻有約 2.02 組。KK 約 10% 打 8.6bb，AJo 卻有 95%。三條反而留下更多能跟較大注的 Kx。',
      '同花和不同花兩種都得算。LJ 對 BTN，A❤️Q🔷Q☘️ 拿 A♠️K🔷 擋掉最後一組 AQs，BTN 還有約 1.31 組 AQo。換 A🔷K♠️，雖然多了 A♠️Q♠️，卻少了一組不同花 AQ，合計反而只剩 1.28 組。',
    ],range:grid('LJ 跟到 16bb，A5s、ATs、AQo 各留下多少？','AQo',{'LJ 面對 4bet':'d50-UTG-LJ-4'}),
    chart:exhibit('check-reach-aces',2,'UTG 在這張翻牌全部下注。沒用 8.6bb 的部分，都選了 3.45bb。',1)},
    {title:'多打 5.15bb，哪一批牌不跟了？',paragraphs:[
      'LJ 的 99 面對 3.45bb 約 55% 棄牌，面對 8.6bb 約 85%。QQ 兩邊卻幾乎都跟。AA 已經擋掉所有 Ax，打小能留下多一批 99。',
      '66 面對 8.6bb 剛好一半跟注。6❤️6♠️ 約 98% 跟，6♠️6☘️ 只有 9%。後者還有 19% equity，高於直接攤牌要的 16.6%。但跟完還有 25.4bb。轉牌來紅心，前者多了同花聽牌，後者就很難再跟。',
      '換 UTG 拿 A♠️K♠️，LJ 的 A☘️5☘️ 面對 8.6bb 完全不棄，面對 3.45bb 還有約 53% 加到 17.1bb。這批踢腳較小的三條不只跟，還會主動加注。',
    ],range:grid('AA4，先看 UTG 拿 AA、AKs 的尺寸，再換到 LJ 比較 66 和 A5s','AA',{'UTG 下注':aceFour,'對 3.45bb':aceFour+'-vs-R3p45','對 8.6bb':aceFour+'-vs-R8p6'}),
    comparison:defence('LJ 面對同一張翻牌的兩種小注',{'3.45bb':aceFour+'-vs-R3p45','8.6bb':aceFour+'-vs-R8p6'},'表格還沒扣 UTG 的底牌。固定 A♠️A☘️ 打 3.45bb，LJ 跟注約 51.6%。換成 A♠️K♠️ 打 8.6bb，LJ 還有不少三條，跟注約 51.4%。多打 5.15bb，仍然有接近一樣多的跟注機會。',1)},
    {title:'LJ 翻前慢打 AA，換到 K 高面要小心哪幾手牌？',explains:['ring-four-dry','ring-four-queens'],paragraphs:[
      'LJ 拿 AA 面對 16bb 約九成跟注，KK 卻都全下。換 HJ 先加到 6.9bb，再跟到 16bb，也有約 5.3 組 AA，一組 KK 都沒有。',
      'K🔷9❤️6❤️，UTG 有三組 KK 和約 4.46 組 AK。HJ 只剩 0.72 組 AK，卻有五組多 AA。UTG 約八成打 8.6bb，沒有直接推。',
      'A❤️9🔷2☘️，UTG 對 UTG+1 加到 15.4bb，AK 有 3.33 組對 1.55 組。對 CO 加到 16bb，變成 5.12 組對 0.9 組。只有 CO 留了半組 A9s 中頂兩對，UTG 對 CO 卻更常打，約 95%，對 UTG+1 只有 68%。',
      '換 UTG+1 加到 16bb、LJ 跟，翻出 AAA。LJ 拿 QQ 已經是葫蘆，UTG+1 有六組 KK，JJ 卻一組也沒有，往下才有約 3.33 組 TT。再想一次這手 QQ 能向誰收費。',
    ],range:grid('面對前位 4bet，LJ 和 HJ 的 AA、KK 怎麼分配？','KK',{'LJ':'d50-UTG-LJ-4','HJ':'d50-UTG-HJ-4'}),
    chart:exhibit('check-reach-kings',1,'兩家先只扣公共牌。UTG 的頂對頂踢腳比較多，卻仍要面對 HJ 慢打的 AA。',1)},
    {title:'拿 AQ 沒中，想讓小對子棄牌，需要推一池嗎？',explains:['check-reach-kings'],paragraphs:[
      '回到 UTG 對 HJ 的 K🔷9❤️6❤️。UTG 拿 A♠️Q☘️ 打 8.6bb，EV 約 6.79bb，直接推 34bb 剩約 5.75bb。換成 A❤️Q☘️，推的 EV 增加到 8.74bb，可是小注已經到 10.60bb。拿到有利的阻擋牌，反而更不想現在就全下。',
      '拿 A❤️，轉牌第三張紅心能讓你聽堅果同花。先打四分之一池，只剩半池仍可以看完轉牌再決定推不推。這是保留籌碼的好處，單靠 EV 卻不能算出後門花貢獻多少。',
    ],chart:exhibit('check-reach-kings',4,'兩手 AQ 的直接全下 EV 都是正的。真正的比較是和原本可以打的 8.6bb 相差多少。')},
    {title:'讓你領先的聽牌跟注全下，就一定比較好嗎？',explains:['fifty-price','ring-four-calls'],paragraphs:[
      '換成 UTG+1 對 BTN，加到 16bb 被跟，翻出 A❤️Q🔷3❤️。假設拿 A♠️K🔷 推 34bb，BTN 只拿頂對以上跟，AK 被跟時約有 38% equity。再把兩張紅心的 KQ、KJ、65 等聽牌加進跟注，這個數字升到約 42%。',
      '只看多跟的那一批。AK 對它們有約 58% equity。被跟能拿回 102.5 × 58% − 34，約 25.4bb。但它們棄牌，大盲和前注都算進去，直接贏 34.5bb。每次多被它們跟注，反而少賺約 9bb。這批牌約占 BTN 的 8.85%，整手推的 EV 從 22.43bb 降到 21.62bb。',
      '再試一次。HJ 對 CO，Q❤️6🔷4❤️ 拿 K♠️Q☘️。把跟注從頂對以上改成聽花也跟，被跟後的 equity 從 18% 升到 27%。這些數字是在假設的跟注條件下試算。實戰還要比四分之一池和過牌的 EV。',
    ],chart:exhibit('fifty-price',5,'前兩列只看多跟的紅心聽牌。後兩列才包含 BTN 全部走到翻牌的手牌。',1)},
    {title:'要讓對方願意跟注，自己的牌得強到哪裡？',explains:['ring-four-king','ring-four-broadway','ring-four-double'],paragraphs:[
      '換 UTG+1 對 HJ，翻出 J❤️T🔷9☘️。UTG+1 拿 K❤️Q♠️ 擋住 QJ、AQ，沒擋到 JTs 或暗三條。對 AA、JTs 和暗三條分別還有 96%、80% 和 65% equity。推一池想多拿價值，先找仍然很難棄牌、又沒太多機會反超你的 AA。',
      'CO 跟 LJ 到 16bb，Q❤️J🔷9☘️ 拿 Q♠️T♠️。對 K♠️K🔷，發 K 或 8 都能反超。K❤️ 讓 KK 同時補成暗三條，還有九張能贏、三張 T 平分，QT 只剩 76% equity。轉牌發 8，順子比較小反而有 93%。',
      '換 UTG 對 CO，A❤️Q❤️T❤️ 拿 K♠️J♠️，遇到 8❤️7❤️ 只剩兩種轉河能平分。把 K 換成 K❤️，七張紅心能讓你在轉牌反超，發完兩張約有 29% equity。碰到同花面，最大順也得先分花色。',
    ],chart:exhibit('ring-four-double',2,'固定 CO 的 Q♠️T♠️。K 和 8 對 KK 的差異，換成 AA 就小得多。',1)},
  ],
  rule:'想打光，先找願意跟注又沒太多機會反超的牌。若推一池被跟，最後底池是三倍，對手多跟的那手牌得讓你贏超過三分之二，才比他棄牌多賺。自己擋掉大部分強牌時，一成池能留下更多口袋對，轉牌仍能打光。',
};

const queen='f80-hj-co-Qh8d7h',king='f80-hj-co-Kh8d7h';
const two={'Q87 兩紅心':queen,'K87 兩紅心':king};
const defence11={'Q87 兩紅心':queen+'-vs-R11p5','K87 兩紅心':king+'-vs-R11p5'};

export const fourseat={
  id:'fourbet-position-aces',unit:'core-fourbet',sources:[
    'reraise-depth-kicker','fourbet-texture-queen','fourbet-texture-nine','fourbet-position-ace-kick',
    'fourbet-texture-checked','ring-four-order','reraise-depth-royal','flop-four-jack','fourbet-position-jacks',
    'fourbet-position-price','fourbet-position-low-pair','ring-four-kicker',
  ],
  title:'80bb 走到 4bet，K87 幾乎都打，Q87 怎麼反而常過牌？',
  intro:'HJ 開到 2.3bb，CO 加到 8bb，HJ 再加到 21.8bb，CO 跟。底池 46.1bb，兩家各剩 58.2bb。拿 K♠️Q☘️ 坐 HJ，Q❤️8🔷7❤️ 和 K❤️8🔷7❤️ 都是頂對。前一張約六成四過牌，後一張卻有六成多打半池。先不用管自己的踢腳，沿著兩家最常走到這裡的 AK 和 AQ 看。',
  nodeIds:[queen,king,queen+'-X'],focus:'KQo',holding:'KsQc',
  sections:[
    {title:'翻出一張 K 或 Q，兩家有多少頂對頂踢腳？',explains:['reraise-depth-kicker','fourbet-position-aces','fourbet-texture-queen'],paragraphs:[
      'Q87，HJ 有約 14.5 組 AK，CO 只有約 1.27 組。這批 AK 都還沒中對，CO 卻有不少 AQ。換到 K87，HJ 變成約 10.88 組頂對頂踢腳，CO 的 AK 只剩約一組。對面的 AQ 現在剩 A high，連轉牌發 A，都要擔心 AK 做成兩對。',
      '用兩家實際翻前選牌的頻率配對，HJ 的 AK 從約 37% equity 升到 73%，CO 的 AQ 從約 69% 降到 30%。只換掉這張高牌，兩邊最有機會向較弱頂對收費的牌就對調了。',
      '再用 100bb CO 對 BTN 驗一次。CO 加到 21bb，BTN 拿 K♠️Q☘️ 跟。K❤️4🔷2☘️ 會遇到約 6.65 組 AK，Q❤️4🔷2☘️ 卻只有 4.68 組 AQ。兩次扣掉公牌和手牌都剩八種搭配，但 CO 的 AQs 全平跟 3bet，走到 4bet 底池的 AQ 比較少。',
      '同樣 80bb，面對 UTG+1 的 20.9bb，CO 還有約 5.28 組 AA 跟注，KK 卻只剩 0.04 組。看到對方會慢打 AA，別直接把 KK 也留在他的跟注範圍。',
    ],range:grid('兩家走到 4bet 的範圍，從 AKo、AQo 看到 AA','AKo',{'HJ 對 3bet':'d80-HJ-CO-3','CO 對 4bet':'d80-HJ-CO-4'}),
    chart:exhibit('fourbet-texture-queen',1,'固定兩張小牌，最高張換掉，原本領先的 AQ 就落後 AK 了。',1)},
    {title:'哪些比較弱的牌還願意跟？',paragraphs:[
      'Q87，HJ 約六成過牌。K87 幾乎都打，主要用 11.5bb。單看 KQo，從約 73% 過牌變成約 54% 打半池。CO 很少有 AK，KQ 能向較弱的 Kx、口袋對和聽牌拿價值。',
      '先固定 HJ 打 11.5bb。Q87，CO 拿 AQo 約七成跟，三成直接推。K87，這批 AQo 卻約 68% 棄牌。再看 K87，K9s 約三分之二跟注，其餘大多全下。JJ、QQ 也都跟注。這證實 KQ 打小注有不少較弱的牌可以跟。換成半池，不能預設口袋對還會跟得一樣多。',
    ],comparison:firstBets('HJ 在 4bet 底池先行，後兩欄按底池比例區分',two,'K87 整體雖以小注為主，KQo 這一手卻有一半以上選半池。'),
    range:grid('看 HJ 的 KQo，從 Q87 切到 K87','KQo',two,1)},
    {title:'拿到 AQ 的 CO，看到下注和看到過牌各怎麼打？',explains:['fourbet-texture-nine'],paragraphs:[
      'CO 面對 11.5bb 的整體棄牌率，從 Q87 的 14% 增到 K87 的 32%。AQ 幾乎不棄牌，換張最高牌卻常常棄牌，不能把兩張翻牌一起平均。',
      'Q87，HJ 過牌。CO 拿 AQo 約 61% 打 11.5bb，約 33% 打 4.6bb。T9s 聽雙頭順，卻主要過牌或打 4.6bb。HJ 有很多 AK 會過牌，但 AA 也約四成過牌，QQ 中最大暗三條更有六成多過牌。AQ 能擋到 AA、QQ，T9 一張都擋不到。',
      '面對 11.5bb 再看 K9s。Q87 只有 K❤️9❤️ 會推，約 85%。K87 這一組剛好被公牌擋住，另外三組都中頂對，K♠️9♠️ 和 K☘️9☘️ 各有約 44% 推。前一張靠聽花，後一張有成牌能收費。',
    ],comparison:defence('CO 面對 11.5bb，固定尺寸再換最高張',defence11,'兩張翻牌的加注主要都用全下。'),
    range:grid('從被下注換成等到過牌，CO 的 AQo 和 T9s 怎麼打？','AQo',{...defence11,'Q87 過牌後':queen+'-X'},1)},
    {title:'單 K、單 Q 平均下注約 46%，過到 CO 卻有 68%',explains:['fourbet-position-ace-kick','fourbet-texture-checked','ring-four-order'],paragraphs:[
      '把同一類的翻牌逐張平均，CO 約 46% 下注。真正輪到 CO 決定時，K87 這種 HJ 幾乎全打的翻牌很少出現，Q87 這種 HJ 常過牌的翻牌反而更常見。',
      '每一百次，HJ 約 83.24 次先打，剩 16.76 次能過到 CO。CO 約 11.34 次下注，除回去就是 68%。單看 Q87，過到 CO 也約 69% 下注。',
      '80bb，UTG 加到 20.9bb，BTN 跟。5❤️4🔷3☘️，兩家輪到自己都約 56% 下注。每一百次 UTG 約 56 次先打。BTN 只剩 44 次有機會，真正先打約 24 次。',
      '再把 CO 換成 BTN，跟 HJ 到 20.7bb。CO 和 BTN 翻前各有約一組 AKo 平跟，AKs 則從 CO 的 0.24 組變成 BTN 的 2.28 組。到了單 A 彩虹面，過到 CO 卻有約 49% 下注，過到 BTN 只剩約 39%。增加的是一手 AKs，判斷的卻是整個過牌後的範圍。',
    ],chart:exhibit('fourbet-texture-checked',1,'先扣 HJ 已經下注的次數，再把 CO 先打的次數除以剩下的機會。')},
    {title:'換成 J、T 領頭，先把 KK 放回來看',explains:['reraise-depth-royal','flop-four-jack','fourbet-position-jacks','fourbet-position-price','fourbet-position-low-pair','ring-four-kicker'],paragraphs:[
      '80bb，LJ 4bet 到 20bb，HJ 跟。J 或 T 領頭的單高張面，LJ 平均約 95% 下注。單 A 兩張同花的牌面只有 58%。換成自己拿 KK，T❤️8🔷5❤️ 可以向還想看轉牌的 AQ 收費，A❤️9❤️4🔷 卻已經落後。',
      '換 CO 加到 21bb、BTN 跟。J🔷5❤️3❤️，CO 拿 A♠️J☘️ 約 72% 打半池，A❤️J☘️ 卻只有 0.1%。前者留給 BTN 的雙紅心占約 14%，後者只剩 9%，A❤️Q❤️ 和 A❤️4❤️ 都不見了。兩手都能向較弱的 J 拿價值，但只有第一手還能向這些聽花收費。它打半池和四分之一池的 EV 只差 0.04bb。',
      'UTG+1 加到 20.9bb、HJ 跟，翻出 J❤️T🔷7☘️，過到 HJ 拿 K♠️J♠️。對方 A☘️Q❤️ 還有約 34% equity。A、Q 都能反超，發 K 讓你中兩對，卻也讓他成順。換成 AK 就得留意 Q。',
      '60bb，CO 加到 17bb、BTN 跟。J❤️9❤️7🔷 拿 A❤️K❤️ 對 AJo，有九張紅心、三張 K 能在轉牌反超。J❤️T❤️7🔷 還多三張 Q，Q❤️ 已算進同花裡。A 卻不能算，因為 AJ 也一起補成兩對。',
      '回到 80bb，LJ 加到 21bb。多高張面對 CO 或 BTN 都約 94% 下注，打超過四成池卻從 19% 增到 30%。固定 BTN 跟注，低張散面換低疊牌，LJ 的小注從 55% 升到 76%。像 973 換成 773，99 從暗三條變成 AA 可以收費的對象，AK 也有六張高牌能反超。',
    ],chart:exhibit('flop-four-jack',0,'同樣拿頂對頂踢腳，對 BTN 和對小盲不能套用同一套半池頻率。',1)},
  ],
  rule:'最高張換了，先看自己被多少 AK 或 AQ 壓制，再找願意跟注的口袋對和聽牌。要估實戰過牌後多常遇到下注，就用每張翻牌真的過到那一家的次數加權。',
};

export const lowFour={
  id:'ring-four-lead',unit:'core-fourbet',sources:[
    'reraise-depth-bb-middle','ring-four-lower','fourbet-position-connectors','fourbet-position-eights',
    'fourbet-texture-run','priced-four-the-six','fifty-wheel','ring-four-sixes','ring-four-bottom',
    'fifty-middle','sb-four-eights','sb-four-hearts','core-board-four-jam','flop-four-gaps','four-lead',
  ],
  title:'大盲跟完 4bet，低連張能領打嗎？',
  intro:'80bb，UTG+1 開到 2.3bb，大盲拿 9♠️8♠️ 加到 10.3bb，跟到 22bb。7❤️6🔷5☘️ 大盲有最大順。算進所有手牌，兩家誰比較常先下注？先從底下的兩對和暗三條找起。',
  ...dealReport({depth:80,pot:'4bet',opener:'UTG+1',defender:'BB'},{hero:'BB',board:'7h6d5c'}),
  nodeIds:['d80-UTG+1-BB-3','d80-UTG+1-BB-4'],focus:'98s',holding:'9s8s',
  sections:[
    {title:'765 和 653，只換一個點數，誰能先拿價值？',explains:['ring-four-lead','reraise-depth-bb-middle','ring-four-lower'],paragraphs:[
      '7❤️6🔷5☘️，兩家都沒有暗三條，只有大盲保留了約 0.83 組 98s。即使沒順子，76s、65s 也都領先對方最強的一對。',
      '大盲約 55% 領打。UTG+1 等到過牌會打約 61%，但只有約 45% 的機會輪到他決定。算回每一百次翻牌，大約只有 27 次由他先下注。換到 653，98s 已經沒有順子，兩家先下注的次數就接近了。',
      '100bb，改成大盲跟 BTN 到 24bb。8❤️7❤️6🔷，大盲有四組 T9s、2.86 組 54s。7❤️6🔷5❤️ 還是四組最大順 98s，卻沒有 84 或 43 來補上第二批。',
      '有第二批也要看大小。80bb，BTN 加到 22bb，大盲跟，翻出 T❤️9🔷8☘️。大盲約 4.68 組順子裡有四組 76s，BTN 最小的順子都是 J7。拿 76 想打光，得找出哪些比順子小的牌願意跟。',
    ],range:grid('大盲的 98s、76s 和 65s，對面也有嗎？','98s',{'UTG+1 4bet':'d80-UTG+1-BB-3','BB 對 4bet':'d80-UTG+1-BB-4'}),
    chart:exhibit('ring-four-lead',3,'每張翻牌各算一百次，沒人先下注的部分是雙方過牌。',1)},
    {title:'一樣是 76s 跟 4bet，翻前有多常先拿它做 3bet？',explains:[
      'fourbet-position-connectors','fourbet-position-eights','fourbet-texture-run','priced-four-the-six',
      'four-lead',
    ],paragraphs:[
      '同樣是 UTG+1 開到 2.3bb，CO 或 BTN 加到 8bb，跟到 20.9bb。兩家拿 76s 面對 4bet 都跟，可是 CO 只有 5% 拿它 3bet，BTN 卻有 26%。7🔷6☘️5☘️，BTN 的 76s 兩對約是 CO 的五倍。',
      '整組三連張，UTG+1 對 CO 約 68% 下注，對 BTN 約 61%。再看 HJ 加到 21.8bb 對 CO 或 20.7bb 對 BTN，低張散面約 67% 和 81%，雙缺口卻只有 76% 和 73%。像 863 上的 54s 還在聽順，到了 763 已經是最大順。',
      '再換成 LJ 加到 21bb，BTN 跟。9❤️8🔷7❤️ 和 A❤️K❤️Q🔷 都能用 JT 做成最大順。前一張 BTN 還有 99、88、77，後一張變成 LJ 的 AA、KK、QQ 同時中暗三條，約占他整體的 23%。LJ 在 987 只打約 13%，在 AKQ 卻全部下注。找完最大順，還要往下比誰有更多暗三條和兩對。',
      '再看 987 過到 BTN，BTN 打 4.45bb。LJ 拿黑色 TT 約 99% 跟注，黑色 JJ 卻都加注。TT 有雙頭順，對這一注約有 58% equity，JJ 約 54%。TT 不急著打掉對手的高牌，推比跟少約 0.67bb。JJ 的保護價值更高，這次推比跟多約 0.16bb。',
    ],range:grid('UTG+1 開池，76s 先加到 8bb 再跟到 20.9bb 的機會有多大？','76s',{'CO 加注':'d80-UTG+1-CO-2','BTN 加注':'d80-UTG+1-BTN-2','CO 跟注':'d80-UTG+1-CO-4','BTN 跟注':'d80-UTG+1-BTN-4'}),
    chart:exhibit('fourbet-position-connectors',2,'76s 和 87s 都有機會在 765 繼續，但只有 76s 這次直接中兩對。',1)},
    {title:'低張面最怕的 A5s，有多少在翻前就平跟了？',explains:['fifty-wheel','ring-four-sixes','ring-four-bottom'],paragraphs:[
      '50bb，UTG 開到 2.3bb，LJ 加到 6.9bb。UTG 拿 A5s 約 95% 平跟，只有 5% 加到 16bb。LJ 卻有約 1.5 組 A5s 做 3bet，面對 16bb 全部跟。',
      '4🔷3❤️2❤️，UTG 仍約 78% 下注。自己拿 AK，兩張都沒紅心時，LJ 還有約 1.65 組雙紅心。拿 A❤️K❤️，對面只剩不到 0.1 組。對整個跟注範圍，AK 從約 44% equity 變成 66%。同樣是兩張高牌，手上的花色同時改變自己補花和對方能拿來抵抗的牌。',
      '再固定 UTG 拿 K♠️K☘️，BTN 跟到 16bb。從 6❤️5❤️4🔷 換到 7❤️5❤️4🔷，BTN 的 87s 少了一手順子，KK 對整體的 equity 卻只從 61.85% 升到 63.21%。差異要乘上它出現的機會。',
      'LJ 對 HJ，8🔷4❤️2❤️ 拿 A♠️2♠️ 或 A♠️K♠️，對 HJ 的 AQ 都有約 82% equity。A 來了，前者靠兩對，後者靠踢腳贏。打小注能讓 AQ 放棄約 18% 勝率，願意跟也常常領先。',
    ],range:grid('同一手 A5s，分別站在 UTG 和 LJ 看','A5s',{'UTG 回應':'d50-UTG-LJ-3','LJ 回應':'d50-UTG-LJ-4'}),
    chart:exhibit('fifty-wheel',1,'把 LJ 換成 HJ，還是跟注 4bet 的一方有比較多 A5s。',1)},
    {title:'對手換一個位置，873 上的 TT 還能不能拿價值？',explains:['fifty-middle'],paragraphs:[
      '50bb，UTG+1 開到 2.3bb，對後位的 6.9bb 加到 16bb。翻出 8❤️7🔷3❤️，T☘️T♠️ 對 HJ 的跟注範圍約有 54% equity，對 CO 約 48%，對 BTN 約 50%。最難打的是中間那個位置。',
      '三個位置的 88 遇到 16bb 都會跟，但 CO 最常先用它 3bet。再加 77、87s，兩對以上約占 CO 的 5.6%，HJ 卻只有約 2.3%。看整組低張散面，UTG+1 對 HJ 約 99% 下注，對 CO 約 70%，對 BTN 約 82%。把 3bet 的選牌和 4bet 後的跟注連起來看，才找得到這種例外。',
    ],chart:exhibit('fifty-middle',2,'固定同一組黑色 TT，三個位置都已跟到 16bb。')},
    {title:'面對領打全下，哪一手超對能追過兩對？',explains:['sb-four-eights','sb-four-hearts','core-board-four-jam','flop-four-gaps'],paragraphs:[
      '80bb，小盲跟 CO 到 22bb，7❤️6❤️5🔷。CO 拿 88、99 都擋掉小盲一半 98s。對上 76，88 有約 49% equity，99 只有 39%。88 等 4 或 9，99 只能等 8，差在自己能補哪一端。',
      '拿 AA 時，擋住聽花也不一定有利。假設小盲只拿兩對以上和兩張紅心推，A♠️A☘️ 有約 41% equity，A❤️A☘️ 反而只有約 39%。因為第二手讓同花聽牌從約七組剩四組，兩對以上卻還是五組多。你擋掉的剛好是比較想碰到的那一批。',
      '換 CO 對 BTN，CO 有時會直接推。T❤️8🔷7☘️ 約 22% 推，J❤️9🔷7☘️ 幾乎不推。小盲跟 LJ 到 22bb 卻反過來，T87 不到 2% 領打全下，J97 約 10%。小盲拿 J♠️T♠️，遇到 AJ 還能靠 8 或 T 反超，推 58bb 比過牌多約 0.24bb。',
      '回頭看 CO 在 T87 推 59bb 的對象。A♠️T🔷 被跟有 46% equity，比 Q♠️Q☘️ 的 48% 低。AT 卻能讓對手棄牌 42%，QQ 只有 34%。兩手推都約賺 27.5bb，靠的理由卻不同。',
    ]},
  ],
  rule:'先追翻前留下的同花連張。若只有跟注方有順子，兩對也領先對方最強的一對，就值得考慮領打。拿超對遇到加注，再問能不能追過兩對，擋掉的是順子還是聽牌。',
};
