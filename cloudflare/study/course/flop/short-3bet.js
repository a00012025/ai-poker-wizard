import {dealReport,grid,exhibit} from './evidence.js';

const sb='x-MTTMRonlyGeneral-25.0-F-R2.1-F-F-F-F-R7.1-F';

const jackTenNine='three25-utg+1-sb-JhTd9c';
const tenNineEight='three25-utg+1-sb-Td9c8h';

export const three25={
  id:'sb25-sevens',unit:'core-three-oop',sources:[
    'sb25-nines','sb25-jack','sb25-offsuit','sb25-kings','ring-three-eight-nines','ring-three-tens-ace',
    'ring-three-high-card-call','ring-three-six-inside','ring-three-ace-eights-price',
    'ring-three-nine-outs-price','ring-three-ten-rivers-ace-king','ring-three-eights-half',
  ],
  title:'盲位 3bet 後只剩一池，為什麼 JT9 打小、T98 卻打大？',
  intro:'25bb，UTG+1 開到 2.1bb，小盲加到 7.1bb，大盲棄牌，UTG+1 跟。底池 16.2bb，還有 17.9bb。J❤️T🔷9☘️，小盲打超過四成底池只有約 7%。換成 T🔷9☘️8❤️，卻增加到約 82%。先從小盲的 77 開始。換個位置開池，這手牌還會留到翻牌嗎？',
  nodeIds:[jackTenNine,tenNineEight,'d25-UTG+1-SB-2',sb],focus:'77',holding:'7s7c',
  sections:[
    {title:'先確認手裡這對 7 真的會進到 3bet 底池',explains:['sb25-sevens','sb25-nines','sb25-jack'],paragraphs:[
      'UTG+1 開池，小盲的 77 七成平跟，其餘加到 7.1bb。改成 LJ 開池，77 卻每次都推。小盲推 25bb、大盲棄牌後，兩家都棄約 65%，包括對 77 還有約 46% equity 的 KQo。',
      '看願意跟的牌。UTG+1 拿 66 全棄，AJo 只跟 41%。LJ 拿 66 跟 51.5%，AJo 全跟。77 被跟注時的勝率從約 37% 升到 40%，換 BTN 更接近五成。即使如此，對 LJ 全下也只比加到 7.1bb 多賺 0.015bb。對 UTG+1，77 加到 7.1bb 被推還能跟，跟注比棄牌多賺約 2.75bb。',
      '遇到 CO，小盲拿 A9s 推比 A8s 多賺 0.19bb，平跟卻多賺 0.26bb。結果 A8s 推，A9s 反而跟。遇到 BTN，小盲拿 QJo 推可以打掉 KJo，只加到 6bb，KJo 全跟。',
    ],range:grid('小盲面對 2.1bb，先看 77 在哪個位置開始直接推','77',{'UTG+1 開':'d25-UTG+1-SB-2','LJ 開':'d25-LJ-SB-2','CO 開':'d25-CO-SB-2','BTN 開':'d25-BTN-SB-2'}),
    chart:exhibit('sb25-sevens',2,'只看大盲已棄牌、開池者跟注小盲全下的情況。',1,'大盲棄牌，小盲拿 77 對上開池者跟注全下的範圍有多少 equity？')},
    {title:'JT9 的最大順從哪裡來？',explains:['sb25-offsuit','sb25-kings'],paragraphs:[
      'UTG+1 面對 7.1bb，KQo、KQs 各跟約一半，共 7.94 組。小盲的 KQo 卻只有約兩組。翻出 JT9，其他順子也算進來，前位約 14%，小盲約 7%。77 轉牌等到 8 做成 J 高順，還是輸給 KQ。',
      '換到 T98，最大順改成 QJ。小盲有 3.42 組 QJo 加到 7.1bb，對面只留下約 2.78 組 QJs。那些 KQ 現在要靠 J 補順，AJo 從頂對變成聽雙頭順。兩手都在聽順，哪一手還願意打光？',
      '小盲若改成面對 LJ，A9s 都跟注，A9o 卻約 54% 加到 7.1bb。對照 KKT 和 KK9，前者小盲的 ATo 只剩約半組，後者 A9o 卻有 4.82 組。小盲下注從三成升到 97%，多出的 9x 有機會向 66 和沒中對的高牌收費。',
    ],range:grid('翻前一來一回，先比 KQo，再看 QJo 和 QJs','KQo',{'小盲 3bet':'d25-UTG+1-SB-2','前位回應':sb}),
    chart:exhibit('sb25-sevens',4,'JT9 前位的順子比例約為小盲兩倍，T98 小盲反而略高。',1)},
    {title:'看完報表，再看 77 和 AA 怎麼選尺寸',paragraphs:[
      'J❤️T🔷9☘️，小盲最常用的尺寸是 4.05bb，占全部手牌約 32%。拿 7♠️7☘️，卻有約 84% 過牌，打 4.05bb 只占約 8%。',
      'T🔷9☘️8❤️，卡順變成雙頭順，這組 77 每次都打。約 63% 打 8.1bb，其餘打 12.15bb 或直接推 17.9bb。三個尺寸的 EV 相差不到 0.003bb。',
      'A♠️A☘️ 對 UTG+1 的 equity 從 56% 升到 64%，過牌從 46% 變成零。換成 QQ，equity 反而從 68% 降到 64%。JT9 上，QQ 擋掉一半 KQ，自己還聽雙頭順。到了 T98，只剩 J 能立刻成順。',
    ],chart:exhibit('sb25-sevens',7,'這裡是整個範圍。JT9 過半的手牌會下注，T98 超過八成，連主要尺寸也換了。',1),
    range:grid('小盲的 77、AA 和 QQ，哪幾手會過牌？','77',{'JT9':jackTenNine,'T98':tenNineEight},2)},
    {title:'小盲打半池，UTG+1 的 KQ 和 AJ 誰還願意打光？',paragraphs:[
      'JT9 面對 4.05bb，UTG+1 的 KQo 約 92% 跟注，AJo 約 95% 跟注。最大順和頂對都常平跟。換成 T98 面對 8.1bb，KQo、KQs 全棄，AJo 卻幾乎每次都直接推。這次小盲拿 AA，能向 AJo 拿價值，KQ 卻連半池都不跟。',
      'T98 上，UTG+1 整體約 77.1% 全下。小盲只要補 9.8bb 爭 52bb，約需 18.8% equity。面對這段全下範圍，A♠️A☘️ 還有 57.6%，連 7♠️7☘️ 都有 42.7%。拿 77 打半池，不怕對方推回來。',
      '小盲過牌，UTG+1 拿 AJo 在 JT9 約 6% 全下，到了 T98 約 38%。同樣是雙頭順，這次 AJo 有兩成會 check back。',
    ],range:grid('UTG+1 拿 AJo 和 KQo 面對下注，或等到小盲過牌','AJo',{
      'JT9 小注':jackTenNine+'-vs-R4p05','T98 半池':tenNineEight+'-vs-R8p1',
      'JT9 過牌':jackTenNine+'-X','T98 過牌':tenNineEight+'-X',
    },1)},
    {title:'同樣有八張能補順，兩端價值差很多',explains:['ring-three-eight-nines','ring-three-tens-ace'],paragraphs:[
      '回到 T98，先看 UTG+1 翻前跟注的牌。轉牌發 J，77 做成 J 高順，KQ 卻做成 K 高順。發 6，77 一樣有順子，這次大幅領先 KQ。兩張轉牌，77 分別有約 66% 和 84% equity。',
      '25bb，HJ 跟大盲到 7.6bb，8🔷7❤️6❤️ 拿黑桃 98，轉牌 5❤️。對 A♠️A☘️ 只怕三張 9 平分。遇到 T☘️9☘️ 只剩三張 T 能平分，遇到 A❤️K❤️ 連平分的機會都沒有。',
      '換到 CO 拿黑色 TT 跟大盲到 7.1bb。K🔷Q❤️J❤️ 轉牌 A♠️ 已經做成最大順，對 A❤️T🔷 最多平分，對 9❤️T❤️ 只分到約 40%。拿這手想打光，得找願意跟的 KK。對上這手暗三條，自己還有約 75% equity。',
    ],chart:exhibit('sb25-sevens',6,'仍保留 UTG+1 翻前跟到 7.1bb 的牌。KQo 面對半池全部棄牌，打完半池不能直接套用這裡的數字。',1)},
    {title:'先打一注被跟，轉牌還剩哪些牌能收費？',explains:['ring-three-high-card-call','ring-three-six-inside'],paragraphs:[
      '25bb，UTG 跟大盲到 7.5bb。7❤️6🔷2☘️，大盲的 A♠️K❤️ 對 UTG 翻前跟注的牌約有 58% equity。假設打三分之一池，UTG 只跟一對以上，AK 只剩 18%。轉牌 8☘️，對方的 88 從六組變三組，卻都中暗三條。AK 對留下的牌僅有 8%，直接拿翻前範圍算卻還有 54%。',
      '同樣算一次。LJ 跟到 7.6bb，大盲拿 6♠️6❤️。7❤️5❤️2🔷 轉牌 8❤️，多了雙頭順和同花聽牌。假設 LJ 在翻牌跟一對以上和兩張紅心，66 對這批牌卻從 25.8% 掉到 23.2%。自己的紅心剛能追，對手兩張紅心都已成花。這兩組是指定跟注條件的試算，不能當成實際跟注率。',
    ],chart:exhibit('ring-three-six-inside',4,'同一手 66。保留所有翻前跟注時，到了 8❤️ 的 equity 反而上升。',1)},
    {title:'17bb 和 25bb，跟注全下的門檻差幾張牌？',explains:['ring-three-ace-eights-price','ring-three-nine-outs-price','ring-three-ten-rivers-ace-king','ring-three-eights-half'],paragraphs:[
      '17bb，CO 跟大盲到 6bb，A❤️8🔷6☘️。假設大盲打 4.5bb，CO 推 11bb。大盲拿 A🔷K🔷 對 A♠️8♠️ 有 19.65% equity，補 6.5bb 爭 35.5bb 只要 18.31%。換成 25bb 的翻前尺寸，同樣先打三分之一池，跟注卻要 24.60%。',
      'UTG 跟大盲到 5.5bb，J❤️5❤️2🔷 跟三分之一池，轉牌 4♠️。大盲拿 A♠️K♠️ 過牌，假設 UTG 拿 Q☘️J☘️ 推。三張 A、三張 K、四張 3 合計十張，約 22.73%。17bb 這桌要 20.66%，25bb 卻要 23.30%，得再找第十一張。',
      '同樣 17bb，BTN 拿 8♠️8❤️ 跟到 6bb，9🔷7❤️3❤️ 跟三分之一池，轉牌 6❤️ 面對全下需要 18.31%。對 K🔷K☘️ 有十七張能贏，對手若有 K❤️，只剩八張，約 18.18%。就差這麼一點。',
      '換小盲拿 A❤️Q❤️，UTG 跟到 5.5bb。7❤️7🔷7☘️ 打三分之一池被跟，轉牌 8❤️。對 66，三張 A、三張 Q、最後一張 7 能贏，三張 8 平分，約 19.32%。算進大盲的 1bb，門檻是 19.91%。這時還要看對手會不會拿高牌詐唬。',
    ],chart:exhibit('ring-three-ten-rivers-ace-king',4,'J52 轉 4 的例子。兩桌都按翻牌打三分之一池、轉牌過牌遇到全下計算。',1)},
  ],
  rule:'只剩一池，先看哪一方比較容易拿到最大順，再分清楚哪些聽牌願意打光。T98 上，KQ 聽卡順，面對半池就棄。AJ 聽雙頭順，幾乎都推回來。拿超對想打大，後者才是拿價值的對象。拿 77 也要先算好被推時的跟注價格。',
};

export const blindHighCards={
  id:'reraise-depth-bb-second-pair',unit:'core-three-oop',sources:[
    'ring-three-five-flip','ring-three-queen-ten-check','lj-3bet-nines','late-3bet-fours','late-3bet-wheel',
    'late-3bet-jack-ten','utg-threebet-top-pair','utg-threebet-ten-pair','second20-hearts','lj-3bet-kicker',
    'second20-kings','reraise-depth-bb-small-kicker','ring-three-nine-suit','ring-three-queen-eight-redraw',
  ],
  title:'盲位 3bet，怎麼知道開池者會留下哪些不同花高牌？',
  intro:'20bb，BTN 開到 2bb，大盲拿 J♠️T♠️ 加到 6bb，BTN 跟注。A🔷K❤️9❤️ 和 A🔷T❤️9❤️，大盲下注從約 44% 增加到 84%。改成 UTG+1 開池，K 換成 T 卻讓大盲更少下注。先從一手 KJo 找原因。誰會開池，誰又會跟到 6bb？',
  ...dealReport({depth:20,pot:'3bet',opener:'BTN',defender:'BB'},{hero:'BB',board:'AdKh9h'}),
  nodeIds:['c20-BB-BTN','d20-BTN-BB-3','d20-UTG+1-BB-3'],focus:'JTs',holding:'JsTs',
  sections:[
    {title:'讓 BTN 留下來的 KJo 和 KQo 先各翻中一次',explains:['reraise-depth-bb-second-pair','ring-three-five-flip','ring-three-queen-ten-check'],paragraphs:[
      'UTG+1 跟進來的 KQo 約 2.7 組，KJo 一組也沒有。BTN 卻有 10.56 組 KQo、7.32 組 KJo。遇到 A🔷K❤️9❤️，這些牌都有一對 K，大盲的 J♠️T♠️ 對 K♠️Q☘️ 只有約 14% equity。',
      'A🔷T❤️9❤️，KQ 只剩高牌，JT 卻多了一對，對它有約 68% equity。換 UTG+1 開池，A❤️K🔷9❤️ 變成 A❤️T🔷9❤️，下注從 72% 降到 22%。兩組紅心位置不同，先各自比較換掉中間那張的方向。',
      '25bb，BTN 跟大盲到 6.3bb，4❤️3❤️2🔷 也要查不同花的牌。A5s 約 99.5% 直接推，跟注只剩 0.02 組。A5o 卻約 97% 跟注，有 11.64 組。看到對手拿 A5 成順，幾乎都是不同花。',
      '若換成 17bb UTG 跟大盲到 5.5bb，Q❤️T❤️5🔷 大盲沒有過牌，約九成只打 3.25bb。想練習 UTG 拿 99 怎麼打，應該先從面對小注開始。若遇到少見的全下，要區分對方拿 Q🔷8☘️ 或 A🔷K🔷。同樣的 9❤️9☘️，對前者約有 15% equity，對後者卻約 59%。',
    ],range:grid('固定大盲加到 6bb，兩個開池位置保留的 KJo 和 KQo','KJo',{'UTG+1 跟':'d20-UTG+1-BB-3','BTN 跟':'d20-BTN-BB-3'}),
    chart:exhibit('reraise-depth-bb-second-pair',0,'兩家都只剩 14bb，底池同為 13.5bb。對手從前位換到 BTN，下注方向反過來。',1)},
    {title:'大盲的尺寸多了半個大盲，為什麼有些牌反而想跟？',explains:['lj-3bet-nines','late-3bet-fours','late-3bet-wheel','late-3bet-jack-ten'],paragraphs:[
      '再回到 20bb。HJ 拿 44 面對小盲 5.5bb 每次跟，遇到大盲 6bb 只跟約 9%。若沒中三條就放棄，中了就能打光，跟小盲至少要 12.73% 的機會中 4 才回本。即使知道對手沒有 4，機會也只有 12.23%。所以 HJ 還得靠沒中 4 的翻牌賺錢。',
      '改拿 A♠️2♠️，對小盲只跟約 0.4%，對大盲卻跟約 99.6%。扣完手牌，AA 和更大踢腳的 Ax 占小盲 3bet 的約 60%，大盲只有約 39%。大盲雖然加得比較大，A2 中 A 以後，被壓制的機會也比較小。',
      '這也解釋了為什麼不能從價格直接猜對手翻後的牌。LJ 拿 98s 對小盲跟約 62%，對大盲約 95%。大盲打 A98 彩虹面約 52%，換成 A85 卻幾乎全打。前一張多出的 98s，正是 LJ 能帶到翻牌的兩對。',
      '最後回頭看開頭的 JTs。大盲加到 6bb，BTN 推，補 14bb 爭 41.5bb，跟注比棄牌多約 1.95bb。BTN 只跟才要留意。QQ 以上十八組都留在跟注，反而是 AJo、ATo 約十八組會推。翻前沒被推，翻到一對也不能直接打光。',
    ],chart:exhibit('late-3bet-wheel',0,'只看 HJ 的 A2s，分開比較補到 5.5bb 和 6bb 的成本與跟注率。',1)},
    {title:'換回小盲，前位開池跟了哪些 Ax？',explains:['utg-threebet-top-pair','utg-threebet-ten-pair','second20-hearts','lj-3bet-kicker','second20-kings'],paragraphs:[
      'UTG 開到 2bb，小盲加到 5.5bb，UTG 跟。J❤️4🔷3☘️，光 AJo 就有 8.51 組頂對。T❤️4🔷3☘️，ATo 卻只有 1.08 組。小盲有 AA 想向前者收費，整體卻在 J43 只打 57%、T43 打 98%。一手超對容易拿價值，和整個範圍能不能多打，是兩個判斷。',
      '換成 LJ，AJo 約七成推回去，ATo 卻都跟小盲。A❤️T❤️7🔷 留下六組 ATo、1.74 組 ATs，都是能贏過小盲 A9 的頂兩對。若是 UTG 跟大盲到 6bb，在 A❤️T❤️T🔷 有約 3.84 組 AT 做葫蘆，大盲只打三成。T❤️T🔷5❤️，AT 退成三條，AQ、AJ 都落後 KK，大盲幾乎全打。',
      '再把 UTG 換成 UTG+1，看看 A❤️7❤️6❤️。小盲的 KQs 大多直接推，沒有加到 5.5bb。UTG+1 跟注卻留下整組 K❤️Q❤️。換成 7❤️6❤️4❤️，小盲原本拿去加注的不同花 Ax 有機會帶著 A❤️。兩面小盲的平均 equity 都約 55%，下注卻從約 38% 變成 99%。',
      '最後再換大盲對 UTG+1。AJT 拿 KK 擋掉一半 KQ，大盲卻只打 7%。AKT 擋不到 QJ，但大盲有三組暗三條 K，UTG+1 只有 1.11 組。大盲下注升到 62%。看到自己有阻擋效應，還得回頭查兩家真正留了幾組強牌。',
    ],chart:exhibit('second20-hearts',0,'兩桌各自能成花、能追花的牌都不一樣。先找紅心 A 在誰手上。',2)},
    {title:'對手很少 3bet 較弱的 Kx，KJ 還有多少踢腳優勢？',explains:['reraise-depth-bb-small-kicker','ring-three-nine-suit','ring-three-queen-eight-redraw'],paragraphs:[
      '20bb，K❤️4🔷3☘️。BTN 拿 K♠️6♠️ 對大盲 3bet 範圍約有 68% equity，K♠️J♠️ 卻只有約 66%。大盲的 KJo、KTo 都沒有 3bet，KJ 能靠踢腳贏過的 Kx 比想像中少。反過來，K6 還能連補兩張做順子。',
      '轉牌 5❤️，面對 AA，兩手都還有兩張 K、三張踢腳可以反超。K6 多了四張 2 和四張 7。即使對方也能用 A 做小順，2 出來你仍然是更大的 6 高順。翻前扣掉被壓制的 Kx 以後，踢腳能不能接上小牌就有差了。',
      '25bb，小盲拿 Q♠️8♠️，UTG 跟到 7.1bb，8❤️6❤️3🔷 對 Q❤️J❤️ 約有 53% equity，拿 K♠️8♠️ 卻約 46%。因為對手補到 Q 時，前者也一起做成兩對。',
      '同樣 25bb，UTG+1 跟大盲到 7.8bb。9❤️4🔷3❤️，大盲拿 A♠️9☘️ 是頂對頂踢腳，對 Q❤️J❤️ 卻只有約 45% equity。對手的兩張高牌都能反超。若想加大下注，先看他還會不會用 88 跟，對這手牌自己就有約 91%。',
    ],chart:exhibit('reraise-depth-bb-small-kicker',4,'對 AK，河牌 K 讓兩家都成三條，對手踢腳還是較大。K6 仍然比 KJ 多八張能補順的牌。')},
  ],
  rule:'先固定開池位置，分開查同花和不同花的牌有多常平跟、直接推或棄牌。輪到選擇 c-bet，先找對手留下數量最多、這張牌面能中對的那批牌。自己若只有一對，再問較弱的踢腳會不會從翻前就走了別條路。',
};

const vsCo='x-MTTGeneral-35.0-F-F-F-F-R2.2-F-F-R8.8';
export const three40={
  id:'ring-three-sevens-red-price',unit:'core-three-oop',sources:[
    'reraise-depth-bb-kicker','reraise-depth-bb-fives','reraise-depth-bb-red-king','reraise-depth-bb-jack-nine',
    'reraise-depth-bb-royal','reraise-depth-bb-wheel','@ring-three-sevens-red-price','@ring-three-ace-king-tenth',
  ],
  title:'大盲 3bet 遇到聽花面，哪一張牌能讓對手的 outs 失效？',
  intro:'35bb，CO 開到 2.2bb，大盲加到 8.8bb，CO 跟。K❤️9🔷5❤️，底池 19.1bb，還有 26.2bb。遇上 Q❤️9❤️，K♠️Q♠️ 約有 57% 勝率，A♠️K♠️ 卻不到五成。手裡的 Q 除了讓對手少一張可以補兩對的牌，還改變了另外兩張 Q 的結果。',
  ...dealReport({depth:35,pot:'3bet',opener:'CO',defender:'BB'},{hero:'BB',board:'Kh9d5h'}),
  nodeIds:['c35-BB-CO',vsCo],focus:'KQs',holding:'KsQs',
  sections:[
    {title:'拿著相同的踢腳，對手補兩對，你也補兩對',explains:['reraise-depth-bb-kicker'],paragraphs:[
      '對 Q❤️9❤️，AK 要避開九張紅心、兩張 9 和三張 Q。拿 K♠️Q♠️，Q♠️ 在手裡。轉牌來 Q🔷 或 Q☘️，對手補成 Q 和 9 兩對，你卻有更大的 K 和 Q 兩對。',
      '遇到 A❤️9❤️，換成 AK 希望轉牌發 A，兩家一起補兩對。KQ 卻只剩約 48% equity。哪手頂對更有利，得看對手拿哪一手中對聽花。',
    ],chart:exhibit('reraise-depth-bb-kicker',1,'兩手頂對都沒有紅心。對方拿 Q9 還是 A9，會讓 AK 和 KQ 的順序對調。',1)},
    {title:'把所有中對放回來，大盲還能不能常打小注？',explains:['reraise-depth-bb-red-king','reraise-depth-bb-jack-nine'],paragraphs:[
      'CO 拿 Q9s、J9s、T9s 都會跟 3bet，換成 Q7s、J7s、T7s 卻全棄。K95 上 CO 有約十六組中對，大盲只有六組。9🔷 換成 7🔷，CO 剩不到五組，反而少於大盲的七組。',
      'K95 大盲下注約 36%，K75 卻打九成，多出來的主要是小注。對 CO 所有中對，AK 和 KQ 都有約 72% equity。對其他頂對，AK 的 84% 又高過 KQ 的 76%。',
      '再看 40bb，HJ 跟大盲到 9.3bb。A❤️6🔷5❤️ 對 A♠️T♠️，大盲的 K♠️K☘️ 換成 K♠️K❤️，勝率從 8.79% 變 13.33%。對手沒有紅心，差的正是剩下十張紅心任選兩張的 45 種轉河牌。',
      '同一桌的 JT8，大盲有 2.58 組 Q9 成順。換成 T87，HJ 有 2.74 組 J9，大盲拿 J9s 只跟，J9o 想加注也都加到 14bb。計算兩家補到最大順的機會，得先分清楚翻前的尺寸。',
      '同樣道理，35bb，CO 跟大盲到 8.8bb。A❤️5🔷5☘️，大盲很少過牌，過牌後 CO 又只打約 16%。每百次翻出 A55，平均只有 0.19 次由 CO 先打。要算 CO 拿 55 能下注幾次，還得扣掉那兩張 5 重算。',
    ],range:grid('35bb，CO 和大盲各怎麼處理 Q9s、Q7s 和 A7o？','Q9s',{'大盲 3bet':'c35-BB-CO','CO 回應':vsCo}),
    chart:exhibit('reraise-depth-bb-kicker',6,'換了中間那張以後，打小注的比例從約 24% 增到 86%。',1)},
    {title:'三張紅心，A❤️ 一次擋掉多少組成花？',paragraphs:[
      '35bb，UTG 跟大盲到 8.8bb。7❤️5❤️3❤️，大盲約 85% 打小注。拿 A♠️A🔷，UTG 有 8.85 組同花。換 A❤️A♠️，只剩 4.89 組，暗三條卻還是約四組。',
      '轉牌 6❤️，拿 A❤️ 做成 A 高同花。對 7♠️7☘️ 要避開河牌配對，約有 76% 勝率。河牌發 4❤️，公牌同花順，兩家平分。對手若拿 4❤️4☘️，轉牌早已經是同花順。',
    ],range:grid('UTG 開池，大盲加到 8.8bb，前位跟哪些小對子和同花牌？','44',{'UTG 回應':'br-c35-BB-UTG-R8.8'}),
    chart:exhibit('ring-three-sevens-red-price',2,'A❤️ 會移除接近四組同花，卻沒有擋到任何一組暗三條。',1)},
    {title:'T98 三張紅心，J❤️ 會把同花順換成普通順子',explains:['reraise-depth-bb-royal','ring-three-jack-of-hearts-price','ring-three-ten-or-jack-heart'],paragraphs:[
      '35bb，UTG+1 跟到 8.8bb。T❤️9❤️8❤️，大盲拿 J☘️J♠️，對方的 Q❤️J❤️ 是同花順，Q🔷J🔷 是順子。J☘️ 換成 J❤️，對方少了同花順，卻能多拿 Q☘️J☘️ 成順。',
      'J❤️J♠️ 還聽 7 和 Q，7❤️、Q❤️ 更能補同花順。對 9♠️9☘️ 約有 49% equity，對 K❤️Q❤️ 卻只剩約 7%。面對全下，要先比較暗三條和同花各占多少。',
      '60bb，HJ 跟大盲到 10.3bb。Q❤️J❤️T❤️，大盲拿 A♠️K❤️，擋住兩組同花順。換成 A❤️K♠️，雖然讓對手多了 K❤️9❤️，卻擋住所有 A 高同花，對 HJ 的勝率反而從約 87% 升到 90%。',
      '40bb，CO 跟大盲到 9.2bb，9🔷8❤️6❤️ 轉 Q❤️。大盲拿 J♠️T❤️，CO 約有 8.74 組同花。換 J❤️T♠️，對方有 9.66 組，自己卻多了河牌反超 T❤️9❤️ 的機會。',
    ],chart:exhibit('ring-three-jack-of-hearts-price',2,'QJs 翻前約八成跟注，所以少掉的那種花色是 0.8 組。')},
    {title:'面對全下，先試算對手只推同花，再把暗三條放回來',explains:['ring-three-king-queen-aces','ring-three-queen-denies-straight','ring-three-ace-king-tenth'],paragraphs:[
      '35bb，大盲加到 8.8bb 被跟。以下是牌例裡的試算。假設大盲打 4bb，被推 26.2bb，補 22.2bb 爭 71.5bb，跟注門檻 31.05%。',
      'A❤️8❤️3❤️，LJ 只推同花，K❤️K♠️ 有 31.66% equity。加入暗三條反而剩 31.04%，因為 AA 輸給轉牌同花，河牌配對還能贏回來。連 A8s 都推就有約 33%。換成 Q❤️Q♠️ 卻只有 26%，對手拿 K❤️ 成花，第四張紅心也沒用。',
      '換 BTN 跟，K❤️J❤️5❤️。對 T❤️9❤️，A🔷Q❤️ 約 29%，A❤️Q🔷 卻只有 24%，因為 Q❤️ 留在牌堆，對方可能補成同花順。把所有同花、暗三條和兩對算進來，擋住 A 高同花的 A❤️Q🔷 就有 37%，A🔷Q❤️ 只剩 28%。',
      '40bb，UTG 跟到 9.2bb，Q❤️T🔷9❤️。大盲打 5bb 被推，跟注要約 32%。若只對暗三條和順子，兩手 AK 都等 J，A🔷K🔷 約 16%，多了同花聽牌的 A❤️K❤️ 卻有 37%。',
    ],chart:exhibit('ring-three-king-queen-aces',4,'先回到 A83。這三種是假設 LJ 願意推的牌，圖中未替他指定詐唬頻率。',1)},
    {title:'兩張紅心都拿在手上，小同花反而比較能跟？',explains:['ring-three-smaller-flush-call'],paragraphs:[
      '35bb，換 HJ 跟。K❤️9❤️8❤️，大盲過牌，HJ 打 4bb。沿用牌例的假設，大盲只拿 A❤️Q❤️、99 和 88 全下。',
      '對 A❤️Q❤️，J❤️T❤️ 聽同花順的 Q❤️ 被拿走了，只剩 7❤️。7❤️6❤️ 卻還有 5❤️、T❤️。加回翻前約 0.69 組的 99 和 88，大同花勝率 30.2%，小同花 32.7%，剛好落在 31.05% 兩邊。',
      '只要大盲也願意拿三組 KK 推，兩手就都有約 54% equity。實戰先估計對手的暗三條多常打光，再看多一張能反超的牌會不會影響跟注。',
    ],chart:exhibit('ring-three-smaller-flush-call',4,'固定 HJ 已經下注，三種範圍分別只推同花、加 99 和 88、再加 KK。',1)},
    {title:'從 35bb 到 40bb，哪些看似能反超的牌其實不能算？',explains:['reraise-depth-bb-wheel','ring-three-seven-no-win','ring-three-seven-and-six-full'],paragraphs:[
      'UTG+1 開池，35bb 大盲拿 98s 幾乎都平跟，44 面對 8.8bb 也不跟。40bb，大盲的 9❤️8❤️ 約 15% 加到 9.2bb，UTG+1 的 44 約 36% 跟注，兩手牌才有機會碰上。',
      '6❤️5🔷3☘️ 轉 7❤️，44 補到 7 高順，98 卻是 9 高順。對 A❤️4❤️ 還得看河牌。七張紅心裡 5❤️、T❤️ 都讓 98 成同花順，只有五張能讓對手反超。',
      '60bb，HJ 跟到 10.3bb。4🔷3❤️2❤️ 拿 55 聽雙頭順，還擋掉大盲一半 A5o、65s。對大盲有 64% equity，比 JJ 的 59% 高。轉牌發 5 補成暗三條，卻輸給 AK 的順子。',
      '40bb，LJ 跟到 9.2bb，6❤️4🔷3☘️ 轉 5🔷。大盲的黑色 77 對 K🔷7🔷，河牌方塊就輸，其他全平分。35bb 的 LJ 還多了 0.28 組更大的順子 87s。',
      '同樣 40bb，換 BTN 跟。9❤️7🔷6☘️，大盲拿 9🔷7♠️，對手的 76s 只剩 7❤️6❤️。轉牌 6❤️，這手牌就不可能出現。換成 9🔷7☘️，翻牌能向兩組 76s 收費，轉牌卻還有 7♠️6♠️ 能贏你。',
    ],range:grid('大盲拿 98s，對手拿 44。比較兩個深度的翻前選擇','98s',{'35bb 大盲':'c35-BB-UTG+1','40bb 大盲':'c40-BB-UTG+1','40bb 前位':'br-c40-BB-UTG+1-R9.2'}),
    chart:exhibit('ring-three-nine-eight-two-roads',5,'轉牌 7❤️，對普通 44 已經穩贏，碰到 A❤️4❤️ 卻只有約 89% 勝率。',1)},
  ],
  rule:'遇到一對加聽花或連張同花面，先把兩家都會改善的牌圈出來。自己擋掉一張，可能連另外兩張都讓對手追不上。自己補到 A 高同花，也可能同時讓更低的牌補成同花順。',
};
