import {evidence,rates} from './figures.js';

const unit='core-pko-bubble';
const format=['一般賽','PKO'];
const five=['f17464-BTN','f17131-BTN'];

export const lastFive={
  nodeIds:['f17131-BTN'],focus:'K8o',holding:'Ks8d',
  id:'final-open-eight-kicker',unit,sources:['short-bounty-last-pair','final-open-blind-king-four','short-bounty-blind'],
  title:'決賽桌只剩 2 到 5bb，拿不到賞金也要調整 open jam 嗎？',
  intro:'千人賽剩最後八人。你在 BTN 是全桌最短碼，只剩 5bb。前面棄牌到你，兩盲有 10bb 和 11bb。一般賽可以推 35%，PKO 推 33%。只差 2%，直接把一般賽的範圍最下面幾手拿掉，會選對牌嗎？',
  sections:[
    {title:'先看三手不同花牌，哪一手被換進來？',paragraphs:[
      '從 K9o 往下看。兩種比賽都推 K9o、棄 K7o。夾在中間的 K8o，一般賽一次也不推，PKO 卻有約 98% 推。換成 T9o，剛好相反，從幾乎每次都推變成每次都棄。',
      '這兩種不同花牌各有十二組。拿掉一手，換進一手，整體推的頻率幾乎不變。可是單看 PKO 的獎金 EV，K8o 推比棄多約 0.004，T9o 推比棄少約 0.077。真正要優先修正的是 T9o。',
      'T 和 9 變成同花呢？T9s 兩種比賽都推。PKO 的 T9s 推比棄牌高約 0.13。翻前全下被跟，BTN 沒機會再利用位置向弱牌拿價值，卻能看到五張公牌。同花潛力仍能直接提高被跟注時的勝率。',
    ],range:{label:'同一張決賽桌，BTN 拿 5bb 直接推的範圍',ids:five,labels:format,hand:'K8o',after:0},
    comparison:rates('一般賽和 PKO，BTN 拿到這些牌有多常推？',five,format,
      ['K9o','K8o','K7o','T9o','T9s'].map(h=>[h,'jam',h]),'先沿著 K9o、K8o、K7o 比較踢腳，再比較 T9 同花和不同花的差別。',1)},
    {title:'你拿不到賞金，兩盲為什麼還是會影響你的打法？',paragraphs:[
      '假設 SB 棄牌，BB 只要再補 4bb，最後底池有 11.5bb。BB 輸了還有 6bb，贏了就能淘汰你。跟注時能拿賞金的人是 BB，這會影響到他願意拿哪些牌跟，進一步改變 BTN 各手牌的價值。',
      '看 BB 約 38% 的跟注範圍。K7o、Q9o、QTo、JTo 都跟，J9o 和 T9o 會棄牌。你拿 K8o，BB 還有一手被你壓制的 K7o 會跟。你拿 T9o，碰上 Q9o，兩家中 9 會輸踢腳。碰上 QTo、JTo，兩家中 T 也一樣。',
      'K8o 也會遇到 K9o、KTo 這些踢腳更大的 K，推的好處才會這麼小。這裡只看了 SB 棄牌後的大盲，SB 先跟注或兩盲都跟的底池，也都會影響原本 BTN 的選擇。',
    ],range:{label:'BTN 推 5bb、SB 棄牌，11bb 大盲願意跟到哪一手？',ids:['course-f17131-BTN-R5-BB'],labels:['BB 跟注'],hand:'K7o',after:0}},
    {title:'同樣剩 5bb，改在 CO 先入池',paragraphs:[
      '第二桌前面四家依序有 8、7、9、24bb，CO 剩 5bb，BTN 6bb，兩盲還是 10bb 和 11bb。CO 拿 K8o，兩種賽制都棄牌。多了一個有能力淘汰自己的 BTN，剛才在邊緣的 K8o 已經推不動。',
      '往上一格，K9o 一般賽約 26% 推，PKO 約 94% 推。再把位置換到 BTN，現在有 6bb，K8o 仍然每次棄牌。這一桌雖然只多了 1bb，身後要經過的人一樣，前面卻還留著一位比自己短的 5bb。',
      '所以不能把第一桌的 K8o 記成「BTN 剩 5bb 左右都能推」。把 K9o 當成優先考慮的牌，再用還有幾家沒行動、自己是不是最短碼，決定要不要往下加到 K8o。',
    ],range:{label:'兩盲都是 10bb 和 11bb，移動短碼的位置',ids:['f17131-BTN','f17132-CO','f17132-BTN'],labels:['BTN 5bb','CO 5bb','BTN 6bb'],hand:'K8o',after:0}},
    {title:'只剩 2bb，也得看後面有幾家能跟',paragraphs:[
      '第三桌，LJ 只有 2bb，身後依序有 14、4、18、8 和 16bb。只看 Chip EV，能推約 61%。一般賽縮到 29%，PKO 約 31%。五家都能淘汰你。光是 BB，前面若都棄牌，只要再補 1bb 就能爭 5.5bb。',
      '這次 PKO 多了 22 和 K9o。對上一手 AKo，22 約有 53% equity，K9o 卻約 24%。換成 TT，22 只剩 18%，K9o 還有約 28%。小對子怕的是更大對子，K9o 更在意被大 K 壓制。',
      '這些都是單挑的例子。只剩 2bb，很可能不只一人跟注，不能按其中一個對手的價格就決定。回到整個解，22 推比棄牌多約 0.024 獎金 EV，K9o 多約 0.039。K8o 卻已經少約 0.089。',
    ],range:{label:'LJ 只剩 2bb，三種賽制一起看',ids:['f8080-LJ','f17310-LJ','f17125-LJ'],labels:['Chip EV',...format],hand:'22',after:0},
    chart:evidence('short-bounty-last-pair',1,'假設只被一人跟注，22 和 K9o 對兩手牌的估計 equity','對手只換一手牌，兩手的勝率順序就可能反過來。這張圖沒有把多人池算進去。',1)},
    {title:'回到第一桌，改成小盲只差大盲 1bb',paragraphs:[
      '棄牌到 SB，自己 10bb，BB 有 11bb。也是輸掉就出局、贏了拿不到賞金。這裡 K3o 卻幾乎每次開到 2.25bb，76s 每次推。',
      '拿 K3o 遇到 KJo，只有約 27% equity。76s 對 KJo 約 40%，對 ATo 也有約 41%。跟需要靠 K high 贏的 K3o 相比，76s 遇到這兩手大牌，兩張底牌都還有機會中對反超。K3o 開到 2.25bb 比棄牌多約 0.039 獎金 EV，直接推反而少約 0.015。',
      '再換成 SB 8bb、BB 16bb，K4o 每次推，65s 卻幾乎全棄。到了 SB 4bb、BB 6bb，兩手又都推。盲戰只剩一家，自己已經放了半個盲，別把剛才 BTN 的全下範圍直接搬過來。',
    ],range:{label:'都比 BB 短，SB 在三種碼量下先行動',ids:['f17131-SB','f17125-SB','f17129-SB'],labels:['10 對 11','8 對 16','4 對 6'],hand:'65s',after:0}},
  ],
  rule:'最短碼也有 PKO 的調整。先看可能有幾個人跟、他們要補多少。拿 K8o、T9o 這類不同花牌，在意的是踢腳和高牌能不能贏，小對子在意較大對子的比例，同花連張則要分清楚能不能讓對手棄牌，以及被跟以後還剩多少勝率。',
};

const leader=['f17125-BTN','f17129-BTN'];
const blinds=['SB 8、BB 16','SB 4、BB 6'];

export const leaderJam={
  nodeIds:['f17125-BTN'],focus:'Q3o',holding:'Qs3d',
  id:'short-bounty-cover',unit,sources:['final-open-fourteen-hijack','final-open-ten-eight'],
  title:'身後都是短碼，什麼時候適合一次推過兩盲？',
  intro:'決賽桌剩八人，平均只有 10bb。你在 BTN 有 18bb，SB 8bb、BB 16bb，拿 Q3o。一般賽幾乎每次都推，PKO 卻每次都棄牌。換到另一桌，BTN 有 16bb，兩盲只有 4bb 和 6bb，Q3o 又從一般賽的棄牌變成 PKO 每次都推。同樣能淘汰兩盲，差別在哪裡？',
  sections:[
    {title:'假設只有大盲跟注，打光輸了還剩多少？',paragraphs:[
      '第一桌從 UTG 到 BB 依序有 6、12、2、14、4、18、8、16bb。你雖然是最大碼，輸給 BB 就只剩 2bb，跟原本全桌最短的 LJ 一樣。反過來說，BB 已經有全桌第二多的籌碼，旁邊還有好幾家不到 10bb。',
      '看一般賽的風險溢價。BTN 跟 BB 打光，BTN 的風險溢價約 16.5%，BB 則約 20.1%。最大碼可以讓第二大碼很難跟，但一旦被跟，自己也承擔很大的損失。',
      '第二桌依序有 12、8、18、14、2、16、4、6bb。這次你跟 BB 打光輸了，還有 10bb。一般賽 BTN 對 BB 的風險溢價降到約 4.9%。這是先用一般賽認識兩張桌子的壓力，後面還要另外看 PKO 的解。',
    ],chart:evidence('short-bounty-cover',1,'一般賽單挑打光，BTN 和 BB 的風險溢價各是多少？','前兩行是 BTN 18bb 對 BB 16bb，後兩行是 BTN 16bb 對 BB 6bb。',1)},
    {title:'換成 PKO，哪一桌的 Q3o 還值得推？',explains:['short-bounty-cover'],paragraphs:[
      '第一桌從一般賽換成 PKO，BTN 的入池率從約 82% 降到 60%，其中直接推從約 67% 降到 29%。很多原本能直接推的不同花牌，需要重新考慮開到 2bb 或放棄。Q3o 推比棄牌低約 0.082 獎金 EV，開到 2bb 也低約 0.010。',
      '再看第二桌，BTN 的入池率從約 70% 到 72%。這一桌兩種賽制都只有推到 6bb 和棄牌。Q3o 在 PKO 推比棄牌多約 0.018。同樣拿 Q3o，這次最多只需要冒 6bb 的風險。',
      '現在只看 PKO。BTN 直接推、SB 棄牌，16bb 的 BB 只跟約 11%，連 66 和 A5s 都幾乎每次棄牌。6bb 的 BB 卻跟約 35%，44、A2o、Q9o 都會跟。反而是大盲更常跟的那一桌，BTN 更願意推 Q3o。兩桌的 BB 要補多少才能跟、BTN 被跟後最多會輸多少，差別都很大。',
      '第一桌 BB 的賞金折合約 2.4bb，第二桌只有約 0.92bb。拿得到的賞金大，贏下這筆賞金之前要賭的籌碼也多。只比賞金會把這兩手的順序排反。',
    ],range:{label:'PKO 的 BTN 推滿、SB 棄牌，輪到大盲',ids:['course-f17125-BTN-R16-BB','course-f17129-BTN-R6-BB'],labels:['BB 16bb','BB 6bb'],hand:'66',after:1}},
    {title:'先找值得玩的牌，再挑適合的尺寸',paragraphs:[
      '第一桌還有最小加注。從 Q9o 往下看，Q9o 幾乎每次推，Q8o 幾乎每次開到 2bb，Q4o 已經大多棄牌。Q8o 推比棄牌其實高約 0.038 獎金 EV，開到 2bb 又多約 0.004。不能因為算出推比棄牌好，就跳過最小加注。',
      '再看同花的 QTs、JTs 和 T8s，三手都直接推。拿 T8s 遇到 AK，兩張牌都能靠中對反超，還有順子和同花的機會。拿 Q3o 遇到 AQ，就算同樣中 Q 還是輸。只比第一張牌的大小會低估這些同花牌。',
    ],range:{label:'同一手 Q3o，固定每桌的籌碼再換賽制',ids:['f17310-BTN',leader[0],'f17467-BTN',leader[1]],labels:['一般 8／16','PKO 8／16','一般 4／6','PKO 4／6'],hand:'Q3o',after:0},
    comparison:rates('兩桌 PKO，BTN 直接推到 BB 碼量的頻率',leader,blinds,
      ['Q3o','Q8o','Q9o','QTs','T8s','66','AJo'].map(h=>[h,'jam',h]),'第二桌沒推就棄牌。第一桌的 Q8o、66 和 AJo 大多改用 2bb。',1)},
    {title:'同一手牌往前移到 HJ，後面又多了誰？',paragraphs:[
      '這兩桌 HJ 都有 14bb。第一桌除了 BB 16bb，還有 BTN 18bb 能淘汰你。第二桌只剩 BTN 16bb 能淘汰你，而且 CO 只剩 2bb。拿 AJo，直接推的頻率從約 74% 降到 2%。第二桌幾乎每次開到 2bb，已經能讓 CO 面對全下。',
      '拿 66 剛好相反，第一桌只開到 2bb，第二桌每次推。AJo 遇到較弱的 Ax 或 Jx，保留對手繼續玩的機會有好處。拿 66 只開到 2bb，BB 還能補 1bb 拿兩張高牌看翻牌，66 就得面對被反超的風險。',
      '這只是理解兩手牌的出發點。兩桌的 AJo 推和開到 2bb 都只差不到 0.004 獎金 EV。KJo 兩次都主要開到 2bb，QTs 兩次都推。實戰先分清楚哪些牌適合兩種尺寸，會比背 AJo 各推幾成有用。',
    ],range:{label:'固定 HJ 14bb，換掉身後四家籌碼',ids:['f17125-HJ','f17129-HJ'],labels:blinds,hand:'AJo',after:0},
    chart:evidence('final-open-fourteen-hijack',2,'兩張 PKO 決賽桌，HJ 開到 2bb 的頻率','AJo 減少全下，66 卻從最小加注改成直接推。',1)},
    {title:'把同花牌帶到另一張桌子驗證',paragraphs:[
      '第三桌從 HJ 開始依序有 23、17、19、7、9bb。拿 T8s，HJ 和 CO 都只開到 2bb，BTN 每次推。輪到 HJ，直接推要打到 19bb，CO 自己也要冒 17bb 的風險。輪到 BTN，最多只打到 9bb。',
      'HJ 拿 T8s 推比開到 2bb 少約 0.145 獎金 EV，CO 少約 0.022，BTN 反而多約 0.033。位置往後，少了一家要過，這裡還少了一位可以讓你損失大半籌碼的對手。這兩件事要分開看。',
    ],range:{label:'同桌從 HJ 到 BTN，SB 7bb、BB 9bb',ids:['HJ','CO','BTN'].map(p=>'f17554-'+p),labels:['HJ 23bb','CO 17bb','BTN 19bb'],hand:'T8s',after:0}},
  ],
  rule:'身後都比你短，先找出輸給誰會讓你變成短碼。若有人只比你少一兩個盲，不能把他當成 4bb 的對手一起推。決定尺寸時，先看最小加注已經能讓哪一位短碼打光。若還想直接推，想清楚多冒的籌碼能打掉哪些對自己有威脅的牌。',
};
