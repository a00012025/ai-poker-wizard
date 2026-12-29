import {dealReport,grid,exhibit} from './evidence.js';

const eight='srp25-co-sb-Th8d2c',five='srp25-co-sb-Th5d2c';
const faces={'T52 彩虹':five,'T82 彩虹':eight};
const afterCheck={'T52 彩虹':five+'-X','T82 彩虹':eight+'-X'};

export const sb={
  id:'core-sb-flat-eights',unit:'core-blinds-ip',sources:[
    'core-sb-flat-same-eight','core-sb-flat-bet-eight','sb25-top-set','sb25-bottom-straight',
    'sb25-kicker-lead','sb25-jack-lead','sb-suits-straight','sb-suits-king','short-report-low',
    'short-report-tens','short-report-oct','short-report-eights',
  ],
  title:'小盲平跟後，哪張中間牌會讓兩家交換主動權？',
  intro:'25bb，CO 開到 2.1bb，BTN 棄牌，SB 跟注，BB 棄牌。翻牌 T❤️5🔷2☘️，小盲幾乎都過牌。把 5🔷 換成 8🔷，小盲有四成多會往 6.2bb 的底池打 2.05bb。換成開池的 CO 拿 8♠️7♠️，小盲過牌後，CO 在 T82 中了中對，反而比在 T52 更常過牌。兩家在保護的牌到底差在哪裡？',
  nodeIds:[eight,five,eight+'-X',five+'-X'],focus:'87s',holding:'8s7s',
  sections:[
    {title:'先把翻前已經全下的牌劃掉',paragraphs:[
      '對 CO 的開池，SB 有約 15% 直接全下，只剩約 8% 平跟。看口袋對，55、88、TT 都拿去全下，22 也不平跟。小盲在 T52 沒有暗三條，換到 T82 一樣沒有。兩張翻牌 CO 都有 TT，還多了 55 或 88。',
      '看到 T82，SB 多了接近兩組 T8s 兩對，但 CO 的兩對以上也從六組增加到八組。光看哪一家能拿到大牌，很難解釋小盲的下注率怎麼會相差 40%。',
    ],range:grid('25bb 面對 CO，先看 88，再看 87s 和 T8s','88',{'SB 翻前回應':'d25-CO-SB-2'}),
    chart:exhibit('core-sb-flat-eights',0,'以每一百次發到該翻牌計算。小盲先打的機會變多，能過牌到 CO 的次數也會跟著減少。',1)},
    {title:'小盲平跟的是哪些帶 8 的牌？',explains:['short-report-eights'],paragraphs:[
      '沿著 8 這一排找，87s、98s、J8s 都可以中對，沒中對的 97s、J9s、QJ 還能補順。小盲中對的比例從不到 4% 增加到約 18%，連有機會在轉牌直接成順的聽牌也從約 5% 增加到 19%。這兩批牌都很在意 CO 會不會過牌看轉牌。',
      '拿 8♠️7♠️ 來看，這手牌從 T52 幾乎全部過牌，到 T82 約 22% 領打。碰到 AK 有約 76% 勝率，對 QJo 只剩約 62%。讓對手免費看一張，A、K、Q、J 都可能讓自己從領先變落後。現在打小注，能向願意跟的高牌收費，也讓棄掉的高牌放棄補對的機會。',
    ],chart:exhibit('core-sb-flat-eights',2,'兩家都多了中對，但增幅差得很遠。主要差別出在翻前保留了多少帶 8 的牌。'),
    range:grid('小盲先行，沿著 87s 往上看 K8s，再看 97s','87s',faces,1)},
    {title:'CO 為什麼能拿 AK 跟注？',paragraphs:[
      'CO 拿 A☘️K🔷，補 2.05bb 之後底池有 10.3bb。對小盲這一手 87 只有約 24% equity，對整個領打範圍卻有約 44%。差距來自小盲主動下注的高牌和聽牌，AK 對沒中對的那一段有約 71% 勝率。',
      '所以 AK 幾乎都跟。再從小盲看，拿 8♠️7♠️ 打出去，對 CO 跟注的牌還有約 57% equity，碰到加注卻剩約 43%。這解釋了為什麼中對能主動拿價值，卻也留了不少在過牌，尤其這組黑桃連後門花都沒有。',
    ],range:grid('小盲領打 2.05bb，CO 的 AK、QJ 和 K8 怎麼防守？','AKo',{'T82 彩虹':eight+'-vs-R2p05'}),
    chart:exhibit('core-sb-flat-bet-eight',5,'把 8♠️7♠️ 固定在小盲，再分開看 CO 的三種回應。',1)},
    {title:'輪到 CO 拿 87，過牌就能直接看轉牌',paragraphs:[
      '小盲過牌。CO 在 T52 拿 8♠️7♠️ 只有約 21% equity，卻有約七成會下注。到了 T82，equity 上升到約 59%，下注卻只剩約三成。兩邊都打 2.05bb，試著只看小盲的 Q♠️J🔷。',
      '在 T52，QJ 本來領先 87，面對小注卻有約一半棄牌。T82 的 QJ 已經落後，卻多了四張 9 可以補順，完全不棄牌。把小盲棄掉的牌合起來，這一段對 87 的 equity 從約 74% 降到 17%。能打掉更好的牌，是 CO 拿八高下注的關鍵。中了中對以後，CO 過牌就能保留攤牌價值，也不必面對加注。',
    ],range:grid('小盲過牌後，換成 CO 拿 87s','87s',afterCheck),
    chart:exhibit('core-sb-flat-same-eight',6,'Q♠️J🔷 在 T82 多了卡順，可以跟注也可以過牌加注。',1),
    },
    {title:'小盲哪些牌在 T52 願意棄，到了 T82 反而會跟？',paragraphs:[
      '先把剛才那組 Q♠️J🔷 換成所有 QJo。T52 上約四成棄牌，T82 幾乎全部繼續。往範圍圖下半部找，76s 更明顯。面對同樣的 2.05bb，從約 99% 棄牌變成約 94% 跟注。',
      '把 5 換成 8，QJ 可以等 9 補到 Q 高順，76 也能等 9 補到 T 高順。即使 76 沒有兩張高牌，也有理由繼續。兩手在同一張轉牌都會變強，把底池造大時卻要分清楚誰有機會拿到最大順。',
    ],range:grid('小盲過牌，CO 打 2.05bb，先比 QJo，再找 76s','QJo',{'T52 彩虹':five+'-X-vs-R2p05','T82 彩虹':eight+'-X-vs-R2p05'})},
    {title:'把 25bb 的讀法帶去深碼，先重查平跟範圍',paragraphs:[
      '同一張 T82，30bb 小盲中對還有約 13%，到 50、80bb 只剩約 8%。把所有單 J、單 T 的牌面合起來看，25bb 平均約 27% 領打，到 80bb 只剩約 2%。中間那張 8 還在，翻前留下來的牌已經不同了。',
      '換個方向看，30bb 面對 UTG，小盲整體只有約 2% 領打，A❤️3❤️2🔷 卻有約 16%。這次先找 54s。能在翻牌直接成順的牌，和 T82 那一大批怕高張的中對，給了小盲兩種不同的領打理由。',
    ],chart:exhibit('core-sb-flat-eights',8,'固定 CO 對小盲和同一張 T82，只換碼量。')},
    {title:'如果翻前只有 20bb，一張 8 能讓小盲多出哪些價值牌？',explains:['short-report-low','short-report-tens','short-report-oct'],paragraphs:[
      'CO 開到 2bb，小盲跟。T🔷T☘️2❤️，小盲幾乎都過牌。把 2❤️ 換成 8❤️，願意先打小注的牌卻增加到約 65%。小盲的三條反而從約十七組降到十五組。',
      '先看 A8o。小盲平跟留下約 9.18 組。拿 A☘️8♠️ 對上 CO 的 A❤️K🔷，在 TT2 約有 20% equity，在 TT8 卻有 77%。CO 如果願意拿 AK 跟，現在就能向他收費。這批能打小注的 8x，才是換牌後多出來的成牌。',
      '再把 T 和 8 對調。20bb，BTN 開池，SB 平跟。T88 上小盲有約 99% 領打，換成 885 卻剩約 5%。遇到 HJ 開池，K99 和 992 也有類似落差。只看誰多幾組三條，會錯過公對旁邊那張牌幫了誰。',
    ],chart:exhibit('short-report-tens',3,'每一百次發出這張翻牌，分別有幾次是小盲或 CO 先下注。兩列相加以外的部分是兩家都過牌。',1),
    range:grid('20bb，小盲面對開池，切換 A8o、KTo 和 KJo','A8o',{'對 CO':'d20-CO-SB-2','對 HJ':'d20-HJ-SB-2','對 BTN':'d20-BTN-SB-2'},1)},
  ],
  rule:'小盲平跟後先找翻前沒有拿去 3bet 的牌。中間那張牌讓一大批同花牌同時中對或聽順，就要比較領打能向哪些高牌收費。換成有位置的一方，拿中對過牌已經可以看轉牌。要下注，先確認哪些更弱的牌會跟，再權衡被加注後要付出的代價。',
};

const flats={'35bb':'d35-CO-SB-2','40bb':'d40-CO-SB-2','100bb':'d100-CO-SB-2'};

export const sbdeep={
  id:'ring-single-value-ace',unit:'core-blinds-ip',sources:[
    'sb-hijack-straight','sb-hijack-two-pair','sb-hijack-sixes','sb-hijack-boats','sb-hijack-ducks',
    'sb-cutoff-aces','sb-cutoff-hearts','sb-cutoff-trips','sb-cutoff-twos','sb-cutoff-wheel',
    'short-report-kings','sb-suits-bottom','short-report-ace',
  ],
  title:'小盲平跟率差不多，為什麼打深了，CO 的頂對更常被壓制？',
  intro:'CO 拿 A♠️T♠️ 開池，BTN 棄牌，SB 跟注，BB 棄牌。A❤️7🔷2☘️，小盲過牌。35bb 和 100bb，CO 都開約 37%，SB 都跟約 15%。如果只記這兩個數字，很容易把 35bb 那套常常下注的打法一路用到 100bb。先想想小盲拿 AQo 會怎麼打。',
  ...dealReport({depth:35,pot:'SRP',opener:'CO',defender:'SB'},{hero:'CO',board:'Ah7d2c',afterCheck:true}),
  nodeIds:['d40-CO-SB-2','c40-CO','c35-CO','c100-CO'],focus:'ATs',holding:'AsTs',
  sections:[
    {title:'只看 ATo、ATs 和 AQo，平跟的內容就很不一樣',paragraphs:[
      '35bb，CO 開 2.2bb。40 和 100bb 都開 2.3bb。把後面兩個深度並排，40bb 小盲四組 ATs 全跟，ATo 只跟約五組。100bb 的 ATs 留不到半組平跟，ATo 卻有十組多。小盲同樣能拿到 AT，但同花和不同花的比例整個反過來。',
      '再往上看，35 和 40bb 的 AQo 完全不平跟，100bb 卻有約 47% 跟注。這件事對 CO 拿 AT 更重要。小盲多跟 AT，兩家遇到 A 常常平分。小盲多跟 AQ，兩家都想拿價值的時候，AT 很可能一路跟注到河牌。',
    ],range:grid('面對 CO，切換碼量看小盲留下的 AQo、ATo 和 ATs','AQo',flats),
    chart:exhibit('sb-cutoff-aces',3,'這裡看的是實際平跟的組合數。ATo 最多十二組，ATs 只有四組。',1)},
    {title:'扣掉手上的 A，較好踢腳還剩多少？',paragraphs:[
      '你拿 A♠️T♠️，桌上有 A❤️。小盲只剩 A🔷 和 A☘️，各能搭三張不同花的 Q。100bb 的 AQo 還有六組乘上 46.5%，也就是 2.79 組。再加上 AJo 約 2.7 組、AKo 約 0.45 組、AJs 約 0.18 組，合計 6.12 組。',
      '35bb 只剩兩組 AJs 各跟 2.6%，合計約 0.05 組。把小盲所有只中一對 A 的牌當分母，35bb 幾乎找不到踢腳比 T 好的，40bb 約一成，100bb 已經接近三成。',
    ],chart:exhibit('sb-cutoff-aces',6,'這裡只比一對 A，A7、A2 和暗三條另外算。',1)},
    {title:'對整個範圍還有八成多勝率，為什麼要在意？',paragraphs:[
      'AT 對小盲全部平跟牌的 equity，從 35bb 的約 87% 降到 100bb 的約 84%。可是對小盲同樣中頂對的部分，從 72% 降到 56%。你希望下注後留下來、轉牌還可能再跟的牌，剛好是改變最多的那一群。',
      '回到翻牌報表。小盲過牌後，CO 在這張 A72 彩虹面的下注率從約 82% 降到 44%。打深後還有更多籌碼能在轉河牌下注，踢腳落後時可能多輸的籌碼也變多。這是全範圍的調整，不能把 44% 直接套給 AT。',
    ],chart:exhibit('sb-cutoff-aces',7,'固定 A♠️T♠️，限定小盲也中頂對。這是發完轉河牌的 equity，還沒考慮小盲後面願意跟注幾次。')},
    {title:'換成 UTG，哪一種較弱的牌願意跟？',explains:['short-report-kings','short-report-ace'],paragraphs:[
      '50bb，UTG 開到 2.3bb，小盲平跟。A❤️8🔷2☘️，分別拿 A♠️K♠️ 和 A♠️6♠️ 看看。同樣碰到 9♠️9☘️，兩手都有約 91% 勝率。碰到 A🔷9🔷，AK 還有約 83%，A6 卻只剩約 16%。',
      '小盲翻前約七成會平跟 99，A9s 卻有九成多會跟，88、22 也都在。評估薄價值時，光找到一手可能跟注的 99 還不夠。A6 需要看有多少較弱的口袋對願意繼續，AK 除了這些牌，還能向 A9 這一整段頂對收費。',
    ],range:grid('面對 UTG，先找 99，再看 A9s、88 和 22','A9s',{'50bb 小盲':'d50-UTG-SB-2'}),
    chart:exhibit('ring-single-value-ace',4,'把大踢腳換小，對口袋對幾乎沒差，兩家都中 A 時才差得多。',1)},
    {title:'三連張也能用同一個方法讀',explains:['sb-suits-bottom'],paragraphs:[
      '40bb，HJ 開到 2.3bb，小盲跟。HJ 拿 J♠️T♠️，Q❤️J❤️T🔷 是底兩對，J❤️T🔷9❤️ 是頂兩對。對小盲的兩對，勝率從約 16% 變成 79%。對整個平跟範圍卻都在七成左右，因為對手的順子從三組增加到十五組多。',
      '回頭看翻前，HJ 有 AK，小盲平跟很少留下 AK。換到 JT9，小盲有 KQ、Q8、87，你手上的 J 和 T 一張都沒擋到。小盲過牌後，HJ 打超過四成底池的比例從約 41% 降到 1%。即使自己的兩對變大，也要重算大注會遇到哪些牌。',
    ],range:grid('40bb 的 HJ 開池與小盲平跟，對照 AK、KQ 和 87s','AKo',{'HJ 開池':'c40-HJ','SB 回應':'d40-HJ-SB-2'}),
    chart:exhibit('sb-hijack-two-pair',1,'這裡還沒指定 HJ 手上的 JT。QJT 上 HJ 的順子較多，到了 JT9 剛好相反。',1)},
  ],
  rule:'開池率和平跟率接近，先從自己打算收費的那一段開始比。單 A 面數大踢腳，三連張數順子。平均 equity 沒變多少，但對手願意把底池造大的範圍已經變強，就得重新評估價值下注的尺寸和次數。',
};
