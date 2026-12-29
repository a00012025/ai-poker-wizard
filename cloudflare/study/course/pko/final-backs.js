import {evidence,rates} from './figures.js';

const unit='core-pko-bubble';
const ten='return-17134-SB-C-';
const toSmall=ten+'R2p5';
const tenFinal='after17134-SB-C-R2p5-R5-R10';

export const tenBack={
  nodeIds:['return-17134-SB-C-R4'],focus:'Q3s',holding:'Qs3s',
  id:'covered-final-three-queen',unit,
  sources:['covered-final-small-queen','covered-final-five-queen','covered-final-last-queen'],
  title:'小盲剩 10bb，limp 之後遇到不同尺寸，哪些牌能跟、能推、能再加到 5bb？',
  intro:'千人 PKO 決賽桌，小盲 10bb，大盲 45bb。你拿 Q♠️3♠️，前面六家都棄牌。先 limp 到 1bb，BB 加到 4bb，這手約九成棄牌。如果前面先開到 2bb，BB 加到更大的 4.5bb，卻有九成六會跟。比較這兩個跟注前，要把你之前已經放了多少一起算進來。',
  sections:[
    {title:'先看最常走到哪一個決定',paragraphs:[
      'SB 的 Q3s 有約 95% 先補盲，另外約 5% 開到 2bb。換算成四組 Q3s，約 3.79 組走到 limp，只有約 0.21 組先開池。真正拿到這手牌，多數時候是從 1bb 往下打。',
      '再看 Q2s，每次都 limp。Q9s 卻約三組先開到 2bb，一組補盲。QQ 也有約 2.18 組在 limp。BB 加注時，不能預設小盲不會有大對子。',
      '這時 BB 會過牌約一半，加到 2.5bb 約 24%，加到 4bb 約 18%，推到 10bb 約 8%。先把最常遇到的兩個加注尺寸放一起比。',
    ],range:{label:'小盲先入池，再看大盲遇到 limp 的回應',ids:['f17134-SB','ft-17134-SB-BB-C'],labels:['SB 先行動','BB 對 limp'],hand:'Q3s',after:0},
    chart:evidence('covered-final-three-queen',0,'大盲加注之前，小盲各手牌用了幾組 limp、幾組開到 2bb？','Q3s 初次開池只有約 0.21 組。後面跟得再多，也不能當成全部四組。',1)},
    {title:'BB 加到 2.5bb，Q3s 想推，QQ 卻留下來跟',paragraphs:[
      '補 1.5bb 之後，底池有 6bb，後手 7.5bb。若現在推到 10bb，BB 還得再補 7.5bb。小盲的 Q3s 約 55% 推，42% 跟，另外少量加到 5bb。拿 Q2s 也有約 34% 直接推。',
      '換到 QQ 和 JTs，都每次跟。QQ 很多翻牌還是超對，JTs 能在連接的牌面做成強聽牌。平跟以後，底池跟後手已經差不多大，沒有必要把所有較弱的牌都趕走。',
      'Q3s 推和平跟的獎金 EV 只差約 0.00007。QQ 推卻比平跟少約 0.015。若 BB 跳過這個尺寸，直接推到 10bb，Q3s 跟注反而比棄牌低約 0.60，Q2s 也每次棄牌，跟注低約 0.74。自己先推有機會讓對手棄牌，遇到全下再跟注就只能靠攤牌。',
    ],range:{label:'小盲先 limp，大盲加到不同尺寸',ids:[toSmall,ten+'R4',ten+'R10'],labels:['對 2.5bb','對 4bb','對 10bb'],hand:'Q3s',after:0}},
    {title:'BB 加到 4bb，為什麼 Q3s 和 QQ 同時改變？',explains:['covered-final-three-queen'],paragraphs:[
      'Q3s 對 BB 加到 2.5bb 或 4bb 的整段範圍，估計 equity 都在 49% 附近。但這次要補 3bb 才能看 9bb 的底池。反推之後，BB 只要補 6bb 就能爭 21bb，能打掉的牌也得重新估計。',
      '原解 Q3s 約 91% 棄牌，QQ 和 JTs 卻分別有 94% 和 100% 推。小盲平跟後，翻牌還要先行動。Q3s 對大盲的加注範圍有將近一半 equity，不代表每次都能順利看到河牌。',
      '回到開頭，SB 若已經開到 2bb，面對 4.5bb 只要補 2.5bb，最後底池 10bb。Q3s 的估計 equity 反而只剩約 43%，跟注要付的比例卻從三分之一降到四分之一。這個價格只用來理解跟注變便宜，還得連同後續下注和出局風險一起評估。',
    ],range:{label:'Q3s 面對 4bb 或 4.5bb，先看前一步放了多少',ids:[ten+'R4','return-17134-SB-R2-R4p5'],labels:['先 limp，對 4','先開 2，對 4.5'],hand:'Q3s',after:0}},
    {title:'如果小盲只加到 5bb，換大盲決定',paragraphs:[
      '回到 SB limp、BB 加到 2.5bb 的情況。這次 SB 再加到 5bb。BB 拿 QTo，遇到這個尺寸約 79% 推到 10bb。拿 Q5o 卻幾乎不推，大多數都棄牌。只有相同的一張 Q，並不足以讓兩手都反推。',
      '面對 SB 的 5bb 範圍，QTo 估計有約 40% equity，Q5o 約 29%。BB 拿 QTo 若只跟，翻牌底池 11bb，小盲還有 5bb。若直接推，小盲加到 5bb 的 Q7o 全棄，K2o 也約九成棄牌。兩手都能打掉，但 K2o 本來靠 K high 就能贏，Q7o 則是被 QTo 壓制的牌。',
      '反過來看，如果小盲略過 5bb 直接推，QTo 也每次跟。這條路 BB 已經放了 2.5bb，補 7.5bb 就能打到攤牌。自己輸了還有 35bb，贏了能淘汰小盲。',
    ],range:{label:'BB 先加到 2.5bb，面對小盲加到 5bb 或推滿',ids:[toSmall+'-R5',toSmall+'-R10'],labels:['對 5bb','對 10bb'],hand:'QTo',after:0}},
    {title:'最後剩 5bb，Q7o 棄牌，Q3s 反而跟',paragraphs:[
      '小盲先補盲，BB 加到 2.5bb。小盲再加到 5bb，BB 推滿。剩下的 Q7o 約 1.09 組，Q3s 只剩約 0.13 組。兩手都要補最後 5bb，爭 21bb。面對 BB 先加到 2.5bb 再推的牌，Q7o 估計有約 29% equity，Q3s 約 32%。',
      '只算底池，需要約 24%。原解 Q7o 跟注仍比棄牌低約 0.073 獎金 EV，Q3s 卻高約 0.13。這個結果適用於已經放了 5bb 的那一小部分牌。不能倒過來推論，Q3s 一開始就應該常加到 5bb。',
    ],range:{label:'小盲已投入一半籌碼，最後跟注或棄牌',ids:[tenFinal],labels:['SB 面對 10bb'],hand:'Q7o',after:0},
    chart:evidence('covered-final-last-queen',4,'小盲補最後 5bb，跟注相對棄牌的獎金 EV','輸掉會被淘汰，打贏仍拿不到大盲的賞金。',1)},
  ],
  rule:'比較兩個加注尺寸，先把自己已經放的籌碼扣掉，算出要補多少、跟完還剩多少。想反推，就換成算對手還要補多少。兩邊都算過，才看得出 Q3s 哪次能讓對方棄牌、哪次只能靠攤牌。',
};

const limp='return-17142-SB-C-R3';
const pool='return-17142-SB-R2p5';
const push='after17142-SB-C-R3-R6-R17';

export const seventeenBack={
  nodeIds:['return-17142-SB-C-R3'],focus:'K2o',holding:'Kh2c',
  id:'covered-final-limp-kickers',unit,
  sources:['covered-final-price-king','covered-final-queens-to-kings','covered-final-six-jack','covered-final-last-king'],
  title:'17bb 盲戰，如何用同一個加注尺寸保留強牌和詐唬？',
  intro:'決賽桌 SB 有 26bb，BB 只有 17bb。SB 補到 1bb，BB 加到 3bb。現在拿 K2o，SB 幾乎每次都再加到 6bb。拿 TT 也是。55 反而一次都不加到 6bb，每次直接推。把這三手牌放一起看，最容易理解小盲為什麼需要兩個加注尺寸。',
  sections:[
    {title:'K2o 和 TT 都加到 6bb，各自希望對手做什麼？',paragraphs:[
      '前面六家都棄牌，SB 有約 12% 先 limp。拿 K2o 約 16% 先補盲，55 約 15%，TT 約 13%。換成組數，大概只有 1.9 組 K2o、0.9 組 55 和 0.75 組 TT。後面的加注頻率，都只適用於這一小段牌。',
      'BB 加到 3bb。K2o 如果再加到 6bb，比平跟多約 0.025 獎金 EV，直接推卻比平跟少約 0.030。K 可以擋到部分大 K，2 的踢腳卻太小。這手希望讓對方棄牌，沒有必要為此一次投入 17bb。',
      'TT 加到 6bb 比平跟多約 0.10，推比平跟多約 0.07。看 BB 拿 44 的回應。原本加到 3bb 的 44 不到一組，碰到 SB 直接推，這些牌全棄。SB 只加到 6bb，44 卻每次都推回來，TT 就能跟注拿價值。',
      '同樣是加到 6bb，拿 TT 希望 BB 再推，拿 K2o 遇到全下就棄牌。這個尺寸同時有想打光的強牌和準備棄牌的詐唬，範圍呈現極化的特徵。',
    ],range:{label:'小盲先入池，再看已經 limp 的牌面對 3bb',ids:['f17142-SB',limp],labels:['SB 第一次','SB 對 3bb'],hand:'K2o',after:0},
    chart:evidence('covered-final-limp-kickers',3,'SB 從 1bb 加到 6bb，和只跟到 3bb 相比的獎金 EV','K2o 和 TT 都適合再加注，K5s 到 K7s 則不太想加到這個尺寸。',1)},
    {title:'中間的 55 為什麼另外推？',paragraphs:[
      '55 加到 6bb 也比平跟好約 0.015 獎金 EV。可是直接推多約 0.075，優勢更明顯。先看大盲加到 3bb 的 98o。這手約有 0.91 組會走到這裡，面對小盲加到 6bb 幾乎全跟，面對 17bb 全棄。TT 對上 98o 約有 86% equity，55 卻只剩約 51%。同樣是讓 98o 棄牌，55 打掉了兩張能中對反超自己的高牌，TT 卻少了一個很想要的跟注。',
      '看 BB 面對 6bb 的打法。QJo 約 71% 跟，KTo 約 74% 跟。SB 直接推，QJo 幾乎全部棄牌，KTo 卻還有約 88% 會跟。讓 QJo 棄牌，對手就沒機會靠三張 Q、三張 J 反超 55。但換成 KTo，55 常常得和這兩張高牌打到攤牌。',
      '有了這些小對子留在推牌裡，BB 拿 88 對 SB 推的牌估計有約 71% equity，對加到 6bb 的牌卻只有約 55%。尺寸大，不一定代表這手 88 遇到更多大對子。',
    ],range:{label:'大盲已加到 3bb，面對小盲再加到 6bb 或直接推',ids:[limp+'-R6',limp+'-R17'],labels:['對 6bb','對 17bb'],hand:'98o',after:0}},
    {title:'換大盲拿 JTo，為什麼推得比 AA 還多？',explains:['covered-final-six-jack'],paragraphs:[
      'SB 加到 6bb。BB 拿 JTo 幾乎每次推，AA 和 KK 卻每次只跟。跟完底池 13bb，後手 11bb。拿 AA，有位置又只剩不到一個底池，平跟能讓小盲保留 K2o 和 K8o 這些原本會棄的牌。',
      'BB 拿 JTo 推，被跟時估計只剩約 30% equity。扣掉 JTo，小盲約一半的加注牌會棄，包含靠 K high 就能贏 JTo 的 K2o、K8o。這兩手跟注分別比棄牌低約 0.38 和 0.24 獎金 EV。換成同樣加到 6bb 的 TT，跟注卻比棄牌多約 2.08。BB 主動推能打掉兩手 K high，碰到 TT 還是得攤牌。',
      '換成 KTo，約 74% 平跟到 6bb。若推了被跟，估計也有約 31% equity，和 JTo 差不多。但 KTo 對上小盲會棄的牌，估計有約 69% equity，JTo 只有約 49%。把 K2o 打掉，兩手得到的好處不同。KTo 可以選擇平跟，把被自己壓制的 Kx 留下來。',
    ],range:{label:'BB 已經推滿，小盲拿哪些 Kx 能補最後 11bb？',ids:[push],labels:['SB 對 17bb'],hand:'K2o',after:0},
    chart:evidence('covered-final-last-king',5,'大盲拿 JTo、QJo 或 KTo，分別對小盲會棄和會跟的牌估計 equity','三手被跟時都約三成。真正拉開差距的，是被打掉的牌原本有沒有領先你。',1)},
    {title:'同樣是推到 17bb，換成小盲已經開到 2.5bb',paragraphs:[
      'K9s 的四組大約一半先 limp，一半先開到 2.5bb。BB 都直接推到 17bb，SB 先 limp 的 K9s 只跟約 23%，先開池的卻幾乎每次都跟。',
      '兩次最後底池都是 35bb。先補盲還要再跟 16bb，先開池只要跟 14.5bb。單看底池，需要的勝率從 45.7% 降到 41.4%。K9s 的估計 equity 也從約 49% 降到 45%，但後一次的價格夠便宜。',
      '最後看獎金 EV。前者跟注比棄牌低約 0.005，後者高約 0.025。SB 贏了兩次都有賞金，輸了兩次都剩 9bb。最先能分清楚的差異，是這手牌剛開始用了哪個尺寸。',
    ],range:{label:'小盲都面對 17bb，前面的投入不同',ids:['return-17142-SB-C-R17',pool+'-R17'],labels:['先補盲','先開 2.5bb'],hand:'K9s',after:0}},
    {title:'大盲改加到 6.5bb，QQ 和 KK 怎麼選？',paragraphs:[
      'SB 先開到 2.5bb，BB 只加到 6.5bb。小盲 QQ 每次推，KK 幾乎每次平跟。扣掉 QQ，BB 還有四組 AKs、約 5.6 組 AQo。扣掉 KK，AKs 只剩兩組，AQo 卻約有 11.2 組。',
      'KK 面對 AQ，Q 出現時反而可能向它拿價值。QQ 對 AK 卻有兩張高牌要擔心。QQ 推比平跟多約 0.069 獎金 EV，KK 則少約 0.007。AA 又有約 56% 推，兩個選項的差距卻不到 0.001。別把每一次頻率高低都解讀成強牌一定該慢打。',
    ],range:{label:'SB 最初開到 2.5bb，BB 兩個 3bet 尺寸',ids:[pool+'-R6p5',pool+'-R17'],labels:['對 6.5bb','對 17bb'],hand:'QQ',after:0}},
  ],
  rule:'看到兩手被跟後的勝率差不多，再去看它們打掉的牌。JTo 打掉 K2o 能讓領先自己的牌棄牌，KTo 卻失去向較差踢腳拿價值的機會。這是決定哪些牌推、哪些牌留在平跟裡的好方法。',
};
