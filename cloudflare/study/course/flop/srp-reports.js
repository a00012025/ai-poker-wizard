import {dealReport,grid,exhibit,reportBets,firstBets} from './evidence.js';

import {chart} from '../../lesson-chart.js';
import {range,portion} from '../../content/flop/short-report-study.js';

function broadwayShares(){
  const spots=['UTG','BTN'].map(opener=>({depth:50,pot:'3bet',opener,defender:'BB'}));
  const atFlop=(m,seat)=>range(m,seat,'KsQd5h');
  return [
    ...spots.map(m=>[m.opener+' 兩對以上',portion(atFlop(m,m.opener),x=>x.category>=2)]),
    ...spots.map(m=>['BB 對 '+m.opener,portion(atFlop(m,'BB'),x=>x.hand==='AA'||x.hand.startsWith('AK'))]),
  ];
}

export const report={
  id:'report-first-size',unit:'core-ip-blinds',sources:[
    'flop-depth-gaps','flop-depth-seven','utg-caller','blind-leads','co-pots','mono-lead',
    'rare-fourbet','wet-stab','blind-reraised','report-low-pair','report-weights','report-bvb',
    'report-sb-three','report-four-open',
  ],
  title:'讀翻牌報表，怎麼從一樣的下注率找出兩種策略？',
  intro:'UTG 開池，只有大盲跟注。BB 過牌後，20bb 和 30bb 的 UTG 都有約九成 c-bet，差不到 0.1%。如果只看第一欄，很容易一起記成高頻小注。挑出單 A 彩虹面，20bb 反而有七成以上打超過四成底池。我們先拆開大小注，再看同一組牌放到兩張相似的翻牌上，怎麼從幾乎全過牌變成幾乎全下注。',
  ...dealReport({depth:20,pot:'SRP',opener:'UTG',defender:'BB'},{hero:'UTG',board:'Ad6s2h',afterCheck:true}),
  nodeIds:['c20-BB-UTG','c30-BB-UTG','d50-UTG-BB-3','d50-BTN-BB-3'],focus:'AQo',holding:'AsQd',
  sections:[
    {title:'先固定牌面類型，分開看兩個尺寸',explains:['blind-reraised','report-sb-three'],paragraphs:[
      '20bb，UTG 開到 2bb。30bb，UTG 開到 2.1bb。大盲都跟注。遇到 A62、A83 這種只有一張 A、沒公對、沒人能成順的彩虹面，兩次 BB 幾乎都過牌，UTG 也都接近每手下注。',
      '20bb，超過四成底池的下注約 71%，30bb 只剩約 44%。再換到單 J 或 T 的翻牌，方向卻剛好相反。20bb 比 30bb 更常打小注，頻率相差超過 20%。不同類型的變化放在一起，有時會互相抵銷。',
    ],comparison:reportBets('BB 過牌，UTG 在兩類翻牌的行動',[
      ['單 A 彩虹 · 20',20,'SRP','UTG','BB','UTG','aceDry'],
      ['單 A 彩虹 · 30',30,'SRP','UTG','BB','UTG','aceDry'],
      ['單 J、T · 20',20,'SRP','UTG','BB','UTG','jack'],
      ['單 J、T · 30',30,'SRP','UTG','BB','UTG','jack'],
    ],'左欄的 20 和 30 是碼量。兩個尺寸欄相加才是這一類牌面的下注率。',1)},
    {title:'尺寸差很多，往前追到 AQ',explains:['utg-caller','wet-stab'],paragraphs:[
      '20bb，BB 拿 AQo 完全不平跟，AQs 約有兩組會平跟。30bb，AQo 有約 10.7 組平跟，AQs 四組都在。翻出一張 A，再把含那張公共牌的組合扣掉，兩個深度的大盲仍然差了好幾組強頂對。',
      'UTG 有 AK，想向較差的頂對拿價值。換成 AJ 或 AT，就得顧慮有多少時候會被 AQ 跟住。改碼量同時改變了後手、開池尺寸和雙方範圍，這些數字解釋的是哪一批牌受影響，不能單靠 AQ 算出最佳下注尺寸。',
    ],range:grid('面對 UTG 開池，大盲把多少 AQ 留在跟注裡？','AQo',{'20bb':'c20-BB-UTG','30bb':'c30-BB-UTG'})},
    {title:'同一類翻牌，QT 有時想打掉一對，有時想要一對跟注',explains:['flop-depth-gaps'],paragraphs:[
      '再來看單一牌面。20bb，BTN 開到 2bb，大盲跟注後過牌。翻牌 J❤️9🔷7☘️ 和 T❤️8🔷7☘️，兩次大盲都有順子，BTN 拿 Q☘️T☘️ 卻從幾乎都過牌，變成幾乎都下注。',
      '在 J97 上，QT 聽雙頭順。大盲只要有一對，QT 現在就落後。過牌能免費看有沒有 K 或 8，就算沒中，轉牌還有機會詐唬。到了 T87，QT 已經是頂對。大盲的第二對、弱 T、帶 9 的聽牌都可能繼續，現在就有機會拿價值。',
      '換到 50bb，開池變成 2.3bb，J97 上這組 QT 的 equity 還是約 58%，下注率卻從 11% 升到 89%。後手較多，現在先下注，轉牌成順時還能向對手的大牌多拿價值。不過下注 2bb 跟過牌只差約 0.009bb，這裡更值得記的是頂對跟聽牌各自希望對手做什麼。',
    ],chart:exhibit('flop-depth-gaps',0,'上圖固定兩張梅花。下方範圍圖選 QTs，可以再比較其他花色。',1),
    range:grid('BTN 拿 QTs，先換牌面，再換碼量','QTs',{'20 J97':'c20-BTN-Jh9d7c-X','20 T87':'c20-BTN-Th8d7c-X','50 J97':'c50-BTN-Jh9d7c-X','50 T87':'c50-BTN-Th8d7c-X'})},
    {title:'反過來，76 中了第二對，為什麼更常過牌？',explains:['flop-depth-seven'],paragraphs:[
      '同樣是 20bb 的 BTN，現在拿 7🔷6🔷。翻出 J🔷5❤️3❤️，只有 7 高，約 41% 會下注。翻出 9❤️7❤️3🔷 已經有第二對，equity 從 35% 增加到 66%，下注卻只剩約 11%。',
      '比較大盲會棄掉的 K 高就很清楚。J53 上打掉 K 高，能贏下一個本來落後的底池。973 上打掉 K 高，也能保護自己的第二對，但過牌本來就有機會贏。要向更差的牌拿價值，又會遇到踢腳的問題。很多願意跟注的 7x 都比 76 大。',
      '50bb 兩邊都打得更多，仍是拿 7 高時更常打。',
    ],chart:exhibit('flop-depth-seven',0,'兩個深度都用同一組方塊 76，比較有沒有中對時，下注的動機差在哪裡。',1),
    range:grid('BTN 拿 76s，中第二對後少了哪些下注？','76s',{'20 J53':'c20-BTN-Jd5h3h-X','20 973':'c20-BTN-9h7h3d-X','50 J53':'c50-BTN-Jd5h3h-X','50 973':'c50-BTN-9h7h3d-X'})},
    {title:'用大盲的 K🔷8☘️ 檢查剛剛的推論',paragraphs:[
      '固定 20bb，J97 面對 3bb，K🔷8☘️ 幾乎都棄牌。連中了一對的 7♠️6♠️ 都會棄。換成 T87 面對 1.8bb，K🔷8☘️ 中了第二對，每次都跟。對 QT 來說，前一注能打掉一對，後一注能向一對拿價值。',
      '再看 76 的兩張翻牌。J53 面對 1.1bb，973 面對 3bb，大盲拿這手 K8 都棄牌。在 973 上，讓 K8 棄牌，可以避免轉牌發出 K 或 8 被反超。同樣打 3bb，踢腳更好的 Q☘️7♠️ 卻每次都跟，也難怪 76 很少在 973 打到 3bb。',
    ],range:grid('大盲拿 K8o，牌面旁的數字是 BTN 下注幾 bb','K8o',{'J97 3':'c20-BTN-Jh9d7c-X-vs-R3','T87 1.8':'c20-BTN-Th8d7c-X-vs-R1p8','J53 1.1':'c20-BTN-Jd5h3h-X-vs-R1p1','973 3':'c20-BTN-9h7h3d-X-vs-R3'})},
    {title:'過牌後打九成八，不代表一百次翻牌能打九十八次',explains:['report-bvb','co-pots','mono-lead'],paragraphs:[
      '換成兩盲。SB 開到 3.5bb，BB 加到 9bb，SB 跟。30bb 和 50bb 都是 19bb 的底池。在單 A 彩虹面，SB 過牌後，BB 分別約 99% 和 98% 下注。可是 30bb，SB 約有 23% 自己先打，50bb 幾乎沒有。',
      '所以這類翻牌發一百次，30bb 約有七十七次輪到 BB 決定是否 c-bet，50bb 則幾乎每次都有機會。兩個深度的 AA 剛好值得追蹤。30bb，BB 拿 AA 全部平跟 SB 的開池。換成 SB 拿 AA 面對 BB 的 3bet，六組 AA 也全部平跟。50bb 的 BB 拿 AA 全部 3bet，SB 只留約 1.4 組在跟注裡。',
    ],chart:exhibit('report-bvb',2,'扣公共牌之前，計算兩家在這個 3bet 底池各有幾組 AA。翻出一張 A，組數還要再減半。',1)},
    {title:'十三類裡有九類打得更多，總下注卻更少',explains:['report-weights','report-low-pair'],paragraphs:[
      '50bb，UTG 或 BTN 開 2.3bb，BB 都 3bet 到 9.8bb，開池方跟注。改對 BTN 以後，BB 在公共牌三條的下注率從 64% 增到 98%。多高張則從 91% 降到 55%。兩邊幅度差不多，為什麼最後平均會下降？',
      '22,100 種翻牌裡，公共牌三條只有 52 種，多高張卻有 4,200 種。乘上各自出現的比例，兩者對整體下注率的影響分別是 +0.08% 和 −6.82%。',
      '其他類型也算進來，BB 平均少打約 3.35%。報表按五十二張牌能發出的翻牌組合加權，沒有另扣自己的底牌。',
    ],chart:exhibit('report-weights',1,'把每一類的下注率變化乘上出現比例。這張圖只列四類，不能直接相加當成全體。',1)},
    {title:'跟注方的兩對以上多了一倍，大盲就更容易遇到嗎？',explains:['blind-leads'],paragraphs:[
      '固定 50bb，BB 加到 9.8bb。翻出 K♠️Q🔷5❤️，UTG 跟進來的牌約 104 組，兩對以上占 7.16 組。換成 BTN 有 17.62 組，但跟注範圍也擴到約 255 組。各自除回去，竟然都是 6.9% 左右。',
      '只算 KQ 和 KK，占比從 3.3% 增到 4.2%。更大的變化在 BB 自己。面對 UTG，3bet 的牌有四分之一是 AA 或 AK，面對 BTN 卻只剩約 11%。碰到願意跟注的 KJ，AK 依然能拿價值，但大盲更常拿到其他沒這麼好打的牌。',
      '回到多高張的整類報表。對手從 UTG 換成 BTN，大盲的平均勝率從 57.31% 降到 52.96%，c-bet 從 90.92% 降到 55.05%。KQ5 示範的是怎麼查兩家的範圍，不能把整類的頻率當成這張翻牌的解。',
    ],range:grid('前兩欄看開池方怎麼跟，後兩欄看 BB 拿哪些牌 3bet','KQo',{
      'UTG':'d50-UTG-BB-3','BTN':'d50-BTN-BB-3','BB 對 UTG':'c50-BB-UTG','BB 對 BTN':'c50-BB-BTN',
    }),chart:chart('K♠️Q🔷5❤️ 上，跟注方的兩對以上和 BB 的 AA、AK 各占多少？',broadwayShares,
      '前兩列除以開池方的跟注範圍。後兩列只算大盲的 AA 和 AK，除以大盲的 3bet 範圍。兩邊都已扣掉三張公牌。')},
    {title:'報表上幾乎全打，這條線要花多少時間練？',explains:['rare-fourbet','report-four-open'],paragraphs:[
      '還是 BTN 面對 BB 3bet。50bb，BTN 加到 18bb，BB 跟注，翻牌過牌給 BTN。報表寫 BTN 的 c-bet 超過 99%。往前查一步，BTN 面對 9.8bb，大約一萬次才有一次會加到 18bb。AA 全跟，四組 AKs 只有約 0.04 組加到 18bb，幾乎都直接全下。',
      '80bb 的 BTN 加到 22bb，頻率約 2.6%。光 AKs 四組就都在，AA 也有約一組。想練 4bet 底池拿 AK 沒中對，這時才比較有機會遇到。看到特別極端的數字，先看自己有幾手牌會走到這裡，再決定要花多少時間研究。',
    ],range:grid('BTN 面對 BB 的 3bet，AKs 選擇哪個尺寸？','AKs',{'50bb':'d50-BTN-BB-3','80bb':'d80-BTN-BB-3'}),
    chart:exhibit('rare-fourbet',0,'只算已經加到 18bb 或 22bb、被跟注再遇到大盲過牌的牌局。',1)},
  ],
  rule:'報表先固定輪到誰，再拆牌面和大小注。比較第一注出現的機會，要扣掉前一家已經下注的情況。比較整體頻率，要把各類實際出現的次數乘回去。最後至少找出一種受影響的頂對、兩對或聽牌，檢查推論。',
};

export const short={
  id:'short-seats-eight',unit:'core-ip-blinds',sources:[
    'core-middle-short-kings','short-seats-tens','short-seats-queen','short-seats-run',
    'short-seats-sevens','short-seats-pocket','middle-short-kickers','middle-short-straights',
    'middle-short-redraw','middle-short-twos','middle-short-set','middle-short-wheel',
    'middle-short-ladder','middle-short-queen','middle-short-price','button-depth-sevens',
    'button-depth-sixes','button-depth-broadway','button-depth-rare','ring-single-ace-tens',
    'ring-single-fourth-eight','ring-single-seven-four',
  ],
  title:'10 到 25bb，翻前沒全下的牌，怎麼改變翻牌的頂對和暗三條？',
  intro:'12bb，UTG 開到 2bb，棄牌到 BB。你拿 9♠️8☘️ 跟注，翻出 9❤️7❤️3🔷，中了頂對。把開池的人換成 BTN，這手牌翻前就該棄了。短碼時，後位入池比較寬，為什麼這手牌反而比較難打？關鍵是對手哪些牌已經 open jam，哪些會用最小加注跟你一起看翻牌。',
  ...dealReport({depth:12,pot:'SRP',opener:'UTG',defender:'BB'},{hero:'BB',board:'9h7h3d'}),
  nodeIds:['c12-BB-UTG','c12-BB-BTN','c12-UTG','c12-BTN','d10-HJ-BB-2','c25-BB-HJ'],focus:'98o',holding:'9s8c',
  sections:[
    {title:'98o 最希望中頂對，對 BTN 卻更容易輸踢腳',paragraphs:[
      '12bb，UTG 約 15% 入池，BTN 約 38%。只看開到 2bb 的部分，兩者分別是 7.7% 和 10.4%。大盲補 1bb 時，對手已經先把一大批牌拿去全下了。',
      'UTG 沒用 K9o、Q9o、J9o 開到 2bb，BTN 卻會。例如 Q9o，扣掉手上那張 9，再乘上約 77% 的開池頻率，就剩下約七組。大盲拿 98o，翻牌中了頂對 9 卻輸踢腳，還可能一路跟注到轉牌。這就是反向隱含賠率。跟注對 UTG 多賺 0.06bb，對 BTN 則少約 0.05bb。',
    ],range:grid('開到 2bb 的 9x 有哪些？先看兩位開池者','Q9o',{'UTG':'c12-UTG','BTN':'c12-BTN'}),
    chart:exhibit('short-seats-eight',2,'扣掉 98o，再看對手開到 2bb 的牌裡，有多少帶 8 或 9，而且踢腳更大。',1)},
    {title:'換成能跟的 98s，853 和 953 有什麼不同？',paragraphs:[
      'BB 拿 98s 對 BTN 可以跟。翻牌 853，先不指定手牌，把兩家跟到這裡的整段範圍算進來。BTN 只有一對 8 的牌約占 8%，BB 約 13%。換成 953，BTN 的一對 9 增到 17%，BB 約 14%，領先的那家換了。',
      '兩張翻牌大盲都幾乎全過牌。BTN 在 853 只打七成，953 卻幾乎全打，多出來的主要是小注。這就是翻前多留幾手不同花 9x，到了翻牌會影響整個範圍的例子。',
    ],chart:exhibit('short-seats-eight',4,'固定 12bb 的 BTN 對 BB。先看小注那兩欄，超過四成底池的下注兩次都很少。')},
    {title:'10bb 的 HJ 開到 2bb，連常見的 KQ 都不在裡面',paragraphs:[
      '10bb，HJ 約 27% 入池，卻只有不到 1% 開到 2bb。AA 大約占這批牌的四分之一，KQ 都已經直接全下。這種少見的開池不能直接拿 27% 的入池範圍來分析。',
      'BB 跟注後，K❤️8🔷5☘️ 和 Q❤️8🔷5☘️，BB 都約有 14% 的牌是頂對。HJ 卻從約 4% 增到 10%，因為 QTo、QJo 還有一部分會開到 2bb。BB 在 K85 約 37% 領打，在 Q85 幾乎全過牌。這兩張只差一個點數，對 HJ 小範圍的影響就很大。',
    ],range:grid('10bb，分開看 HJ 的開池和 BB 的防守','KQo',{'HJ 開池':'c10-HJ','BB 回應':'d10-HJ-BB-2'}),
    chart:exhibit('middle-short-kickers',1,'只算中頂對但沒有兩對以上的牌，各自除以該玩家到達翻牌的範圍。',1)},
    {title:'14bb，看見小牌先問大盲還有沒有 22',explains:['short-seats-sevens','short-seats-pocket','middle-short-twos'],paragraphs:[
      '面對 HJ 的最小加注，BB 的 22 從 12bb 全部跟注，變成 14bb 全部全下。但同樣是 14bb，面對 UTG+1 和 LJ 卻還是全部跟注。對 HJ 直接推比跟注多約 0.09bb，對 LJ 則只差 0.001bb。',
      '回到 14bb 的 UTG+1。BB 能用 22 跟到翻牌，在 932 和 732 都能中最小的暗三條。這兩張牌，BB 過牌後 UTG+1 分別約 98%、69% 下注。想設計過牌加注的時候，除了確認自己有這種暗三條，還要想對手多常會讓你加注。',
      '再看 14bb 的 CO 對 BB。CO 拿 77 每次都 open jam，BB 拿 77 面對 CO 的最小加注也每次都推。這樣在 K77 上，雙方的範圍都沒有四條。就算一手口袋對確實留到翻牌，也別把兩張補成暗三條的牌直接算成 outs。12bb，BB 拿 22 跟了 UTG+1，在 543 上轉牌來 2，對手的 AK 也跟著成順了。',
    ],range:grid('BB 拿 22，對照 12bb、14bb 與開池位置','22',{'12 HJ':'c12-BB-HJ','14 HJ':'c14-BB-HJ','14 LJ':'c14-BB-LJ','14 UTG+1':'c14-BB-UTG+1'})},
    {title:'25bb 的 KQo，原本十二組怎麼只剩三組？',explains:['middle-short-price'],paragraphs:[
      'HJ 開到 2.1bb。BB 的 KQs 全跟，KQo 只跟約 54%，其他直接推。翻出 K❤️Q❤️8🔷，KQo 扣掉兩張公共牌，能用的不同花組合從十二組減到六組，再乘上跟注率，只剩約 3.2 組。原本只有四組的 KQs，倒是還有三組。',
      '把 K❤️ 換成 A❤️。BB 的 KQo 多回來約 1.6 組，卻已經從兩對變成中對。HJ 遇到過牌，KQ8 約六成下注，AQ8 卻超過九成。最希望對手下注的那一次，反而更常等不到他打。',
      '現在把 HJ 換成 LJ。KQo 和 T9s 都變成每次平跟。對 HJ，T9s 只有約 18% 平跟，約 27% 加到 7.6bb，其他直接全下。同樣是 KQ8，兩桌大盲的 T9s 都等一張 J 補順，能等這張牌的組合卻差了五倍多。',
      '再往前看 UTG。大盲的 77 約 96% 平跟，換成 CO 開池就每次都推。翻出一張 7，面對 UTG 的大盲有機會中暗三條，面對 CO 的大盲根本沒有 77。',
    ],range:grid('25bb，換掉開池者，比較大盲的 KQo、T9s 和 77','KQo',{'對 UTG':'c25-BB-UTG','對 LJ':'c25-BB-LJ','對 HJ':'c25-BB-HJ','對 CO':'c25-BB-CO'},2),
    chart:exhibit('middle-short-queen',6,'翻前同花和不同花走的路不同，不能直接用十二比四估計翻牌的 KQ。')},
  ],
  rule:'短碼的單次加注底池，先分開最小加注和 open jam，再看大盲拿哪些口袋對和高牌推回去。看到可能中頂對的牌，先數不同花組合。看到低張，先確認小對子真的還在跟注裡。',
};

const ljAce='srp80-lj-bb-Ah6d3c-X',btnAce='srp80-btn-bb-Ah6d3c-X';
const ljNine='srp80-lj-bb-Ah9d6c-X',btnNine='srp80-btn-bb-Ah9d6c-X';
const widthPrices={'對 LJ':ljAce+'-vs-R2','對 BTN':btnAce+'-vs-R2'};

export const width={
  id:'core-ace-caller',unit:'core-ip-blinds',sources:[
    'core-ace-mix','core-ace-kicker','ring-single-button-aces','ring-single-six-heart',
    'deep-seats-sets','ace-nine-second','ace-nine-under','ace-nine-sets',
  ],
  title:'80bb 從 LJ 換到 BTN，單 A 面為什麼反而能多打？',
  intro:'80bb，開池到 2.3bb，只有大盲跟注。翻牌 A❤️6🔷3☘️，BB 過牌。LJ 整個範圍有約 60% equity，BTN 只有 55%。下注卻是 LJ 約 71%，BTN 約 87%。要理解這個方向，先看大盲把幾組強 A 留到翻牌，再回到 K high 找出哪兩種牌的打法互換了。',
  focus:'KQs',holding:'KdQd',nodeIds:[ljAce,btnAce,...Object.values(widthPrices),'c80-BB-LJ','c80-BB-BTN'],
  sections:[
    {title:'這個例外從哪個位置開始？',paragraphs:[
      '如果把所有翻牌放在一起，UTG 約八成下注，BTN 約七成。只看單 A 彩虹，從 UTG 到 LJ，下注率從 84% 降到 71%。但再往後，HJ 回到約八成，CO 和 BTN 還繼續上升。',
      '現在先固定兩個差距最大的座位。LJ 和 BTN 打超過四成底池的比例只差約 3%，反而是四成以內的小注，從 LJ 的 55% 增到 BTN 的 76%。這樣就知道要去哪一個尺寸，看大盲拿什麼牌跟。',
    ],chart:exhibit('core-ace-caller',0,'同樣 80bb，單 A 彩虹面，所有位置都在大盲跟注再過牌後比較。')},
    {title:'先看翻前，哪些 AQ、AJ 會走到這裡？',explains:['ring-single-six-heart'],paragraphs:[
      'BB 面對 LJ 的 2.3bb，AQo 約 44% 跟注，AJo 約 88% 跟。面對 BTN，AQo 每次都 3bet，AJo 也只跟約 37%。所以翻到 A63，大盲對 LJ 還有約四組 AQo 和八組 AJo。對 BTN 只剩約三組 AJo。',
      '假設自己在 BTN 拿較差的 Ax，打小注被跟，比較少遇到這兩手壓住自己的踢腳。即使自己只有 K high，也要看大盲拿哪些牌補上這幾組頂對的位置。',
    ],range:grid('BB 對兩個位置各留多少強 A 平跟？','AQo',{'對 LJ':'c80-BB-LJ','對 BTN':'c80-BB-BTN'})},
    {title:'同樣是 K high，KQ 和 K7 往相反方向調整',paragraphs:[
      'LJ 和 BTN 都會開 KQs、K7s。翻牌 A63，KQs 從約三成下注變成 95%，K7s 卻從約八成降到五成。兩家的差距不只是 BTN 多開了一些弱牌，連兩邊都有的手牌也改了打法。',
      '大盲拿 KT 或 K9，現在贏 K7，卻輸 KQ。若一個小注能把這兩手打掉，K7 就能把本來落後的底池拿走。若大盲都願意跟，KQ 反而有機會讓踢腳更差的高牌跟進來。',
    ],range:grid('A63 上的 K 高牌，固定牌面換開池位置','KQs',{LJ:ljAce,BTN:btnAce}),
    chart:exhibit('core-ace-mix',3,'合計所有下注尺寸。KQs 和 K7s 各包含四種花色，不能用一組花色代替整手。',1)},
    {title:'換到大盲，KTo 到底贏過多少下注？',paragraphs:[
      '面對 2bb，BB 的 KTo 和 K9o 對 LJ 幾乎全棄，對 BTN 幾乎全跟。固定 K♠️T🔷，當下領先的牌占 LJ 小注約 32%，對 BTN 卻有約 51%。跟注相對棄牌的 EV 從少約 0.03bb，變成多約 0.41bb。',
      '再看花色。面對 LJ，K❤️T❤️ 有後門同花，跟注很合理。K♠️T♠️ 即使沒有後門花，也有約 85% 跟注。這組跟注只多約 0.02bb。兩手都位在邊界，先記住對手位置改變的方向，不用為這點 EV 去硬背每一種花色。',
    ],range:grid('BB 面對相同 2bb，先看 KTo 再看 K9o','KTo',widthPrices),
    chart:exhibit('core-ace-kicker',3,'看不同花 Kx 的平均跟注價值。對 LJ，從 KJ 往下很快就變成負值。',0,'合併所有花色後，跟注比棄牌多多少 EV？')},
    {title:'換成 A96，哪一手暗三條最想打滿池？',explains:['deep-seats-sets','ace-nine-sets'],paragraphs:[
      '還是 80bb，翻牌換成 A❤️9🔷6☘️。大盲過牌，BTN 約九成下注，LJ 只有 74%。先看 LJ 拿暗三條會打多大。底池 6.1bb，AA 從不打滿池，99 約一成，66 卻有 27%。',
      '三手都想向 AJ、AT 拿價值。拿 A♠️A☘️，桌上又有 A❤️，大盲只剩一張 A 可以中頂對。把願意跟滿池、剛好一對 A 的牌算在一起，約有 31 組。換成 99 或 66，約有 94 組。',
      '那 66 為什麼比 99 更常打滿池？連大盲的 K9o 都有約 85% 願意平跟。拿 9♠️9☘️，願意跟的第二對只剩約 14 組，拿 6♠️6❤️ 卻有約 48 組。改拿 66 會少遇到約 17 組願意跟注的 6x，卻多了約 34 組願意跟的 9x。',
      '拿 A♠️A☘️ 打 2bb，光是還沒中暗三條的口袋對就有將近四十組會跟，打滿池卻不到一組。這手 AA 打 2bb 比打滿池多賺約 0.43bb。換成 6♠️6❤️，兩種尺寸只差約 0.03bb。實戰要找能打大的牌，從沒有擋到對手頂對和第二對的暗三條開始。',
    ],chart:exhibit('ace-nine-sets',1,'每次都固定 LJ 的兩張牌，數 BB 剛好有一對 A 又願意平跟 6.1bb 的組合。',1),
    range:grid('先看 LJ 的暗三條，再換到大盲比較 AJs、K9o 和 88','66',{'LJ 下注':ljNine,'BB 對 2':ljNine+'-vs-R2','BB 對 6.1':ljNine+'-vs-R6p1'},2)},
    {title:'同樣是第二對，拿 T9 面對哪一家的滿池比較願意跟？',explains:['ace-nine-second','ace-nine-under'],paragraphs:[
      'LJ 有約 11% 會打滿池，BTN 卻只有約 2%。但大盲拿 T9o 面對 LJ 約八成棄牌，對 BTN 卻約 98% 跟注。',
      '固定大盲拿 T♠️9☘️。LJ 打滿池的牌裡，剛好一對 A 和沒中對的牌各約十組。BTN 的一對 A 只有約三組，沒中對的卻有六組。前面看到三種暗三條，換成 BTN，每一種都至少九成打 2bb。對手很少打大，也可能是連強牌都更偏好小注。',
      '同一個尺寸，換成 LJ 拿 22 或 55，就得改看能打掉誰。BB 的 33 面對 2bb 幾乎不棄，面對滿池卻全部棄牌。22 能打掉比自己好的 33，55 本來就領先。LJ 的 22 約 23% 打滿池，55 只有約 7%。',
      '把位置的影響放回其他翻牌。A72 上 BTN 約 98% 下注，LJ 約 87%。換成整類單 A 聽花面，BTN 約 86%，LJ 約 62%。',
      '但到 50bb，單 A 彩虹面，LJ 的平均已經回到約 97%，BTN 接近每手都打。翻前繼續的牌、後手和翻牌可用的最小尺寸都變了。80bb 的大盲敢用 KTo 對 BTN 跟，不能保證換個深度、換個價格還能照做。',
    ],range:grid('大盲拿 T9o 面對滿池，換位置比較兩家的下注與回應','T9o',{
      'BB 對 LJ':ljNine+'-vs-R6p1','BB 對 BTN':btnNine+'-vs-R6p1','LJ 下注':ljNine,'BTN 下注':btnNine,
    },1),
    chart:exhibit('core-ace-caller',5,'同一類翻牌換深度，位置差在 80bb 才特別明顯。')},
  ],
  rule:'換開池位置，先看大盲有多少強 A 留在平跟。拿價值牌，想一下哪些踢腳較差的頂對或第二對願意跟，自己擋掉了幾組。輪到你防守，先找對手哪些強牌偏好打小注，才知道他打大注時，手上的第二對還能贏過多少牌。',
};

const low='srp35-lj-bb-7h5d4c',high='srp35-lj-bb-Kh7d3c';

export const deep={
  id:'middle-deep-fours',unit:'core-ip-blinds',sources:[
    'middle-deep-six-or-eight','middle-deep-two-red-cards','middle-deep-one-more-seven',
    'middle-deep-which-straight','middle-deep-eight-check','middle-deep-which-card-came-first',
    'middle-deep-over-fives','middle-deep-pocket-price','middle-deep-bare-jack','middle-deep-ace-wheel',
    'middle-deep-seven-six','middle-deep-seven-deuce','middle-deep-king-eight','middle-deep-last-price',
    'middle-deep-kicker','middle-deep-sixes','middle-deep-eights','deep-seats-connectors',
    'deep-seats-six-high',
  ],
  title:'35bb 的低張翻牌，先算對手有多少高牌能靠一張牌成順',
  intro:'35bb，UTG+1 開到 2.2bb，BB 拿 5♠️4♠️ 跟注。翻牌 7❤️5🔷4☘️ 是底兩對，改成 5🔷4☘️2❤️ 則是頂兩對。BB 在第一張翻牌約有 37% 領打，第二張卻只剩 4%。明明兩邊都有順子，換成頂兩對的牌面，怎麼反而更常等對手打？',
  ...dealReport({depth:35,pot:'SRP',opener:'UTG+1',defender:'BB'},{hero:'BB',board:'7h5d4c'}),
  nodeIds:['c35-BB-UTG+1','c35-UTG+1',low,high,'c35-BB-LJ','c35-BB-HJ'],focus:'54s',holding:'5s4s',
  sections:[
    {title:'別只比順子的總數，先找誰能拿到最大順',explains:['middle-deep-sixes','deep-seats-connectors','deep-seats-six-high'],paragraphs:[
      '754 上，BB 平跟進來的牌約有十八組順子，當中超過十四組是 86。UTG+1 卻沒有開 86s 和 63s。542 上，BB 也有將近二十組順子，但最大順 63 只有四組。UTG+1 還有 A3s 能做成小順。',
      '所以兩張牌面上，大盲都有很多順子。但在 754，更常能拿著最大順向開池方的超對和聽牌收費，也能讓部分兩對、一對加聽牌一起領打。',
    ],chart:exhibit('middle-deep-fours',1,'先看所有順子，再只看最大的那一種。第二次比較的結果才和領打方向一致。'),
    range:grid('35bb，從 UTG+1 開池到 BB 防守，哪些小牌留了下來？','86s',{'UTG+1':'c35-UTG+1','BB':'c35-BB-UTG+1'},1)},
    {title:'轉牌一張 3，對手有幾組 A high 會成順？',paragraphs:[
      '754 上 UTG+1 還有約 86 組沒中對的 A high，其中約十四組能在轉牌成順。換成 542，先扣掉已經成順的 A3，剩下約 83 組 A high，全部都能靠一張 3 補成順子。',
      '把 BB 的 5♠️4♠️ 對上 A♠️K☘️。在 754，底兩對有約 93% 勝率。換成 542，頂兩對反而只剩約 83%。對手拿著的 AK 本來很難追，現在已經是卡順。比起 754，大盲打小注想讓這批高牌放棄，碰到的阻力會更大。',
    ],chart:exhibit('middle-deep-fours',2,'兩次 A high 總量很接近，能靠一張牌成順的組合數卻差了接近七十組。')},
    {title:'在 754 領打，66 擋住哪些牌？63s 會遇到幾組大順？',paragraphs:[
      '把開池位置換到 LJ。35bb 還是開 2.2bb，BB 跟注。754 上，BB 整體約 43% 領打 1.95bb。66 有八成多先打，88 卻只有約 11%。',
      'LJ 的 86s 翻前只有約 14% 開池。固定兩手都是黑桃和梅花，對手的 8♠️6♠️、8☘️6☘️ 都會被擋到。差別在 76s。7❤️ 已在桌上，拿 6♠️6☘️，對方只剩一組 76s，拿 8♠️8☘️ 還有三組。這手頂對加雙頭順，是 66 很希望少遇到的牌。',
      '再看被超對跟注。轉牌開 2♠️，對手拿 KK。66 的四張 3、四張 8、兩張 6 都能獨贏。88 只剩四張 6 和兩張 8。自己現在落後，後面能追過的機會仍然會影響下注。',
      '同一張 754，改拿 6♠️3♠️。大盲對 LJ 有 52.9% 領打，換成 HJ 開池卻只剩 14%。扣掉手上的 6♠️，LJ 開池範圍裡的 86s 只剩約 0.41 組，HJ 卻有完整三組。這手七高順更容易撞到大順，而且遇到 1.95bb，HJ 拿這三組 86s 約有四分之三會加注。',
      '固定 HJ 開池，把翻牌換成 5🔷4☘️2❤️。大盲整體領打從約 32% 降到 22%，6♠️3♠️ 卻有 75.6% 領打。現在六高順已經是最大順，還能向 A3s 的小順拿價值。面對 1.95bb，HJ 拿 A3s 約九成跟注，其餘都加注。',
      '同樣拿 63s 領打，先看對手會拿哪種順子加注。在 754 可能遇到大順，在 542 卻能向小順多拿價值。至於 6♠️3♠️ 領打和過牌的 EV，兩張翻牌都差不到 0.01bb。',
    ],range:grid('先比較大盲對 LJ 時 66 和 88 的領打。改拿 63s，看 HJ 在 754 的 86s 和 542 的 A3s 怎麼回應。','66',{
      'BB 對 LJ · 754':low,'BB 對 LJ · K73':high,
      'BB 對 HJ · 754':'srp35-hj-bb-7h5d4c','HJ 回應 · 754':'srp35-hj-bb-7h5d4c-vs-R1p95',
      'BB 對 HJ · 542':'srp35-hj-bb-5d4c2h','HJ 回應 · 542':'srp35-hj-bb-5d4c2h-vs-R1p95',
    },3),
    chart:exhibit('middle-deep-six-or-eight',3,'固定對手 K♠️K☘️，轉牌是 2♠️。四十四張未知牌裡，一手有十張能獨贏，另一手只有六張。',2)},
    {title:'LJ 看見大盲領打，拿 76s 會加到多少？',explains:['middle-deep-last-price','middle-deep-eights'],paragraphs:[
      '換到 LJ。碰到 1.95bb 領打，光是拿 76s 加到 7.35bb 就有約 88%，拿 66 卻有約 95% 平跟。兩手同樣有雙頭順，76s 還有頂對，能向較小的一對加聽牌收費。大盲拿黑色 66 先打，碰到這筆加注也會跟。這就是 66 擋住 76s 的好處。',
      '還要記得，35bb 大盲面對 LJ，六組 66 有約 5.6 組跟進來，88 只有不到一組。換成 HJ 開池，66 剩約四組，88 已經沒有一組平跟。翻前已經 3bet 的牌，不能再算進這裡的領打。',
      '固定 754，6♠️6☘️ 和 8♠️8☘️ 領打相對過牌都只差約 0.01bb。換成 K❤️7🔷3☘️，沒有一張轉牌可以直接成順，兩手若先打，分別少賺約 0.24 和 0.30bb。需要優先修正的是換了牌面還繼續打。',
    ],range:grid('754，大盲先打 1.95bb，LJ 會拿哪些牌加注？','76s',{'LJ 回應':low+'-vs-R1p95'}),
    chart:exhibit('middle-deep-six-or-eight',6,'754 上兩個行動都很接近，微小差距可能受收斂誤差影響。K73 的過牌優勢明顯得多。',2)},
    {title:'最後把領打換算成開池方實際可以下注幾次',paragraphs:[
      '回到 UTG+1。754 上 BB 約 37% 領打，過牌後開池方約 48% 下注。每一百次發到這張翻牌，約六十三次輪到開池方決定是否 c-bet，最後只有三十一次真的下注。',
      '542 上 BB 幾乎都過牌，結果由開池方先打的次數增到四十五次左右。站在大盲的角度，想用兩對等過牌加注，得先看當自己真的過牌時對手有多常會打。想評估哪一張翻牌值得多練領打，才看一百次裡誰真正下了第一注。',
    ],chart:exhibit('middle-deep-fours',0,'分母都是翻牌剛發出來的一百次。兩家的數字相加不到一百，剩下的是雙方都過牌。')},
  ],
  rule:'低張面想領打，先找到自己獨有的最大牌，再看對方的高牌能不能靠一張牌成順。挑搭配領打的牌，除了能打掉哪些高牌，也要算被超對跟注後還有幾張牌能真正反超。',
};
