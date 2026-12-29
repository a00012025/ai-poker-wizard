import {evidence,rates} from './figures.js';

const unit='core-pko-bubble';
const middle=['t17636-LJ','k17128-LJ','t17636-HJ','k17128-HJ'];
const order=['LJ 一般','LJ PKO','HJ 一般','HJ PKO'];

export const middleAce={
  nodeIds:['k17128-LJ'],focus:'T9s',holding:'Th9h',
  id:'final-open-ten-nine',unit,sources:['final-open-queen-nine','final-open-two-thirties','final-open-eighteen-nine','final-open-ace-ten'],
  title:'決賽桌從前位到中位，為什麼可以多開同花連張，卻要少開不同花 A？',
  intro:'決賽桌從 UTG 排到 BB，依序有 45、50、35、25、40、20、10、15bb。你在 LJ 有 35bb，後面 HJ 有 25bb。一般賽兩個位置都開約 23%，PKO 都開約 25%。假設原本一般賽的範圍很熟了，開池率相差 2%，該直接往外加幾手牌嗎？',
  sections:[
    {title:'把 A4o 和 T9s 換算成組合數',paragraphs:[
      '從 LJ 看起。一般賽 T9s 全棄，A4o 約 56% 開到 2bb。到了 PKO，T9s 每次開，A4o 卻只剩約 4%。HJ 也一樣，T9s 從全棄變成四組都開，A4o 從約 46% 開變成幾乎全棄。',
      'LJ 的 T9s 多了四組，A4o 卻從 6.7 組減到 0.4 組。只看這兩手，PKO 反而少了兩組多。再看 LJ 的 J9s 和 K7s。J9s 從全棄變成全開，K7s 從約 8% 增到全開，兩手補回將近八組。HJ 的變化則有一部分來自 JTo。從全棄到約 92% 開池，這一手就多了十一組。',
      '再沿著範圍圖看。兩位置的 A9o、ATo、A4s、JTs 和 66，兩種賽制都會開。遇到這種變化，不需要推翻整段 Ax。先找出原本開得最勉強的不同花 A，再看有哪些同花牌補進來。',
    ],range:{label:'LJ 35bb、HJ 25bb，分別對照一般賽與 PKO',ids:middle,labels:order,hand:'A4o',after:0},
    comparison:rates('開到 2bb 的比例，從 A4o 往同花區和口袋對看',middle,order,
      ['A4o','A4s','A9o','T9s','JTs','55','66'].map(h=>[h,'R2',h]),'同花連張多了四組，對角線上還有一手在變動的 55。',1)},
    {title:'用大盲的平跟和全下範圍，檢查那張 A 的作用',paragraphs:[
      'BB 有 15bb。面對 LJ 和 HJ 開到 2bb，分別約 28% 和 31% 平跟，直接推都在 11% 左右。兩次 BB 拿 A9o 幾乎每次平跟，KJo 和 T9s 也都主要平跟。拿 JTs 和 66 卻兩次都推。',
      '假設你拿 A4o 開池，BB 平跟。翻牌 A♠️8🔷2☘️，對上 KJo 或 T9s，頂對常常已經領先，但對方不一定願意繼續跟。對上 A9o，兩邊都中頂對，反而是你比較可能在後面幾街多跟注。這就是開不同花小 A 要考慮的反向隱含賠率。',
      '改拿 T9s，兩家都中一對 9 時，一樣輸給對手平跟的 A9o。如果拿 T❤️9❤️，翻牌 8❤️7🔷2❤️，除了 6 或 J 能做成順子，還有同花聽牌。被平跟後怎麼實現 equity，和翻前能擋掉幾組強牌，都會影響開池。',
    ],range:{label:'PKO 其他人都棄牌，15bb 大盲怎麼回應？',ids:['k17128-BB-LJ','k17128-BB-HJ'],labels:['LJ 開池','HJ 開池'],hand:'A9o',after:0}},
    {title:'如果身後都比自己深，這個調整還在嗎？',paragraphs:[
      '接著看兩張平均 50bb 的決賽桌。LJ 都只有 18bb，身後每一家都能淘汰他。最大碼 82bb 一次在 BTN，一次在 SB。一般賽 A9o 分別約 90% 和 100% 開，到了 PKO，兩桌都不開。',
      '看 A9o 兩旁。這兩桌的 A7s、Q9s、JTs 都會開，T9s 也都開約八成。拿 66 則分別開約 79% 和 65%。A9o 開到 2bb 比棄牌低約 0.002 獎金 EV，直接推卻都低超過 0.22。拿著阻擋牌，也不適合一次推過五家。',
      '第一桌的 LJ 能淘汰兩盲，現在的 LJ 誰也淘汰不了。兩種條件下都能看到不同花 A 減少、同花連張留下來。只用「想拿短碼的賞金」無法完整解釋這個分配。',
    ],range:{label:'LJ 同樣 18bb，最大碼 82bb 換座',ids:['f17550-LJ','f17348-LJ','f17521-LJ','f17291-LJ'],labels:['一般 BTN','PKO BTN','一般 SB','PKO SB'],hand:'A9o',after:0}},
    {title:'剩 9bb，還能沿用前一席的同花牌嗎？',paragraphs:[
      '另一桌 LJ 有 21bb，HJ 只剩 9bb。LJ 幾乎每次開 Q9s，A2s 每次棄。往後一席，HJ 的 Q9s 卻只開約 4%，A2s 每次推。',
      '原來 LJ 入池幾乎都開到 2bb，HJ 卻約有八成的入池牌會推。拿 A2s，遇到沒有 A 的兩張大牌有機會靠 A high 贏，也能減少 AA 和大 A。Q9s 若要把 9bb 全部打進去，對上 AQ、KQ 和 QJ 都容易出問題。',
      '同桌到 BTN 有 30bb，只剩兩盲，連 T6s 都幾乎每次開到 2bb。另一桌的 HJ 同樣有 30bb，後面還有四家，T6s 一次也不開。把「中位多開同花牌」當成方向，再看自己是要推還是留籌碼看翻牌。',
    ],range:{label:'同桌的 LJ、HJ 和 BTN，先比較開池尺寸',ids:['f17139-LJ','f17139-HJ','f17139-BTN'],labels:['LJ 21bb','HJ 9bb','BTN 30bb'],hand:'Q9s',after:0},
    chart:evidence('final-open-queen-nine',2,'HJ 剩 9bb，Q9s 和 A2s 兩種開池相對棄牌的獎金 EV','Q9s 開到 2bb 和棄牌很接近。A2s 的兩種做法都明顯優於棄牌。',1)},
    {title:'回到前位，先記哪幾手？',paragraphs:[
      '最後看兩桌 UTG，分別有 37bb 和 42bb，兩桌後面都還有好幾家比自己深。拿 ATo，37bb 約 35% 開池，開池比棄牌只低 0.00001 獎金 EV，可能有收斂誤差。42bb 每次棄牌，開池也只低約 0.001。這種邊界不必背到幾成。',
      '沿著 37bb 那一桌繼續往後看，UTG+1 和 LJ 拿 ATo 都開，A9o 都棄。到了 HJ，A9o 才每次都開。先記 ATo 和 A9o 大約在哪裡交替，會比單記 UTG 開了百分之幾更方便。',
    ],range:{label:'先比較兩桌 UTG，再往後看 37bb 這桌的開池範圍',ids:['f17318-UTG','f17612-UTG','f17612-UTG+1','f17612-LJ','f17612-HJ'],labels:['UTG 42bb','UTG 37bb','UTG+1 43bb','LJ 31bb','HJ 46bb'],hand:'ATo',after:0}},
  ],
  rule:'一般賽換成 PKO，先保留兩邊都開的牌，再看 ATo、A9o 和更小的不同花 A 要拿掉哪些。若能開到 2bb 看翻牌，再找同花連張補進來。若主要靠 open jam，重新比較被跟時的高牌價值和踢腳。',
};

const q9=['f17391-LJ','f17613-LJ','f17392-HJ','f17148-HJ'];

export const shortest={
  nodeIds:['f17613-LJ'],focus:'Q9s',holding:'Qs9s',
  id:'final-open-fifteen-switch',unit,sources:['final-open-queen-seven','final-open-queen-ten-off','final-open-sixteen-seven'],
  title:'決賽桌最短碼還有 15 到 17bb，如何用同花 Q 和同花 A 找開池邊界？',
  intro:'PKO 剩八人，UTG 和 UTG+1 都棄牌。你在 LJ 有 15bb，身後五家依序是 41、45、51、33、20bb。每個人都比你深。拿 Q♠️9♠️，這裡每次都開到 2bb，A♠️3♠️ 卻每次棄牌。換成一般賽，剛好相反。這兩手都能做成同花，A3s 還能擋到大 A，為什麼先放棄它？',
  sections:[
    {title:'最短碼願意開到 2bb，為什麼很少推 15bb？',paragraphs:[
      '先從整個範圍看。一般賽 LJ 約 17% 開池，PKO 約 15%。兩次幾乎都開到 2bb。PKO 的 Q9s 開到 2bb 比棄牌多約 0.0005 獎金 EV，A3s 少約 0.007。兩手直接推卻都比棄牌少約 0.085。',
      '這裡有兩個不同強度的結論。把 15bb 全推出去，代價相當明顯。至於哪一手值得花 2bb 試著偷盲，Q9s 就在開池和棄牌之間。看到 100% 開池，不等於這手牌是很明確的價值加注。',
      '再看旁邊幾格。PKO 的 A5s 每次開，A4s 約 77% 開，A3s 全棄。Q9s 每次開，Q8s 全棄。兩條邊界都落在同花區。一般賽改成 PKO，這個位置多開約六組牌，卻少開約三十五組。',
    ],range:{label:'兩桌最短碼都是 15bb，第一桌在 LJ，第二桌在 HJ',ids:q9,labels:order,hand:'Q9s',after:0},
    chart:evidence('final-open-fifteen-switch',1,'LJ 15bb，兩種開池尺寸相對棄牌的獎金 EV','Q9s 和 A3s 最大的共同點，是全下都比棄牌差得多。',1)},
    {title:'如果只被大盲跟注，兩手牌想看到什麼翻牌？',paragraphs:[
      '假設後面四家都棄牌，BB 補 1bb。翻牌底池 5.5bb，有效後手 13bb，SPR 約 2.36。A3s 和 Q9s 都有機會拿到同花聽牌。A3s 還能在 5、4、2 直接做成順子，為什麼不能只看它能做出多強的牌？',
      '更常見的情況是中一對。BB 有約 49% 會平跟，ATo 每次都跟、A9o 約九成跟。翻牌 A❤️9🔷2☘️，A♠️3♠️ 中頂對，卻輸給這兩手。翻牌 Q❤️8🔷2☘️，Q♠️9♠️ 能向同樣平跟的 Q7s 拿價值，也得小心 QJo 和 QTo。換成 J❤️T🔷2☘️，Q♠️9♠️ 還有雙頭順聽牌。',
      '再看 JTs，BB 卻幾乎都加到 10bb 或推 15bb。不能把這四組也當成 Q9s 開池以後常見的翻後對手。前面另有四家可以先 3bet，光看 BB 的平跟可以理解一部分翻後差異，也別把兩手開池的差距全歸因於這條路。',
    ],range:{label:'LJ 剩 15bb 開到 2bb，20bb 的 BB 怎麼防守？',ids:['course-f17613-LJ-R2-BB'],labels:['BB 回應'],hand:'Q7s',after:0}},
    {title:'少過一家，先增加哪幾手？',paragraphs:[
      '把同樣八份籌碼重新安排，15bb 改坐 HJ，後面有 50、45、25、41bb。Q9s 還是開，A3s 幾乎都棄，A4s 變成每次開。這次 HJ 雖然還是最短碼，卻有約 3.5% 的牌直接推。',
      '再看另外兩桌的 16bb。第一桌在 UTG，左邊是 58bb。第二桌 58bb 在 UTG 已經棄牌，才輪到 16bb 的 UTG+1。兩桌都有 64bb 坐在 CO。拿 A7s，從全棄變成幾乎每次開。T9s 從全棄變成約 45% 開，Q9s 也從全棄變成約 68% 開。',
      'A7s 的開池頻率差了近 100%，實際開到 2bb 的獎金 EV 卻只從低於棄牌約 0.0035 變成幾乎相等。身後其他人也換了座位，實戰別把這個跳動全部算在第一家棄牌上。',
    ],range:{label:'兩桌最短碼都是 16bb，身後都有 64bb 的 CO',ids:['f17617-UTG','f17614-UTG+1'],labels:['UTG','UTG+1'],hand:'A7s',after:0}},
    {title:'到了 CO，同花 Q 能往下加到哪裡？',paragraphs:[
      '第三個例子，CO 17bb 最短，身後是 BTN 33bb、SB 27bb、BB 53bb。Q9s 和 Q8s 每次開，Q7s 約 76% 開，Q5s 已經全棄。Q7s 開池和棄牌的獎金 EV 差不到 0.001，直接推卻少約 0.11。',
      '回到 LJ，雖然有 42bb，身後卻有 52bb 的 HJ 和 53bb 的 BB 能淘汰自己。LJ 只開約 21%，Q7s 每次棄牌，開池比棄牌少約 0.005 獎金 EV。輪到 CO 先入池時，52bb 的 HJ 已經棄牌了。',
      '如果 HJ 有機會先開池，連 Q5s 都每次開。下一席 BTN 有 33bb，Q3s 也開約 94%。把三個位置接起來看，最短的 CO 在兩個更深的玩家中間，範圍反而收窄。換到 BTN，只剩兩個人要防守。BTN 能淘汰 SB，翻後又有位置，可以多留幾手同花牌。',
    ],range:{label:'同桌從 LJ 到 BTN，沿 Q9s、Q7s、Q5s、Q3s 往下看',ids:['LJ','HJ','CO','BTN'].map(p=>'f17229-'+p),labels:['LJ 42bb','HJ 52bb','CO 17bb','BTN 33bb'],hand:'Q7s',after:0}},
    {title:'用組數檢查自己有沒有多開太多',explains:['final-open-queen-ten-off'],paragraphs:[
      '最後換到 21bb 的 HJ，身後是 45、18、41、26bb。一般賽到 PKO，QTo 開池從約 95% 降到 3%，Q8s 從零升到約 43%。前者少了十一組，後者只補回約 1.7 組。',
      '換到另一桌的 21bb CO，QTo 和 Q8s 又都每次開到 2bb。這兩手能不能同時出現，要回到身後的位置和籌碼。自己簡化時，尤其要小心把開一半的不同花牌全部保留，一次就多了六組。',
    ],chart:evidence('final-open-queen-ten-off',0,'HJ 21bb，先看 QTo 和 Q8s 的開池頻率','一手不同花有十二組，同花只有四組。同樣增加一半的頻率，增加的組數會差三倍。')},
  ],
  rule:'最短碼有 15 到 17bb，先分清楚哪些牌值得花 2bb 開池、哪些真的想打光。沿著 A5s 到 A3s、Q9s 到 Q7s 找邊界。換成不同花牌時，還要把一格換算成十二組，再決定能留下多少。',
};
