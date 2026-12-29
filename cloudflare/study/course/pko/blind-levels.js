import {evidence,rates} from './figures.js';

const unit='core-pko-open';
const reply=['response-10088-R5-R10','response-10088-R5-R34'];

export const pressure={
  nodeIds:['response-10088-R5-R10'],focus:'QJo',holding:'QhJc',
  id:'covering-blind-jacks',unit,sources:['@bubble-hunt-ace-jack','covering-blind-aces','covering-blind-last','covering-blind-folds','covering-blind-direct','ko-bubble-blinds'],
  title:'小盲開到 5bb，面對大盲加到 10bb 和直接推，要分開準備什麼？',
  intro:'千人 PKO 剩 180 人，SB 有 36bb，BB 有 34bb。SB 拿 QJo 開到 5bb，BB 加到 10bb。SB 一次也不棄牌，約一半會推回去。可是 BB 直接推滿，SB 拿 QJo 每次都棄。換成 KK，遇到 10bb 又為什麼每次都推？把大盲會棄和會跟的牌分開看，這兩手推的理由剛好不同。',
  sections:[
    {title:'BB 同樣棄了六成，留下來的四成是哪些牌？',paragraphs:[
      '對照一般賽，兩種賽制的 BB 遇到 5bb 都約 60% 棄牌。PKO 的 SB 每次都拿 AJo、A9s 開到 5bb，KJo 和 88 也有超過一半開到這個尺寸。一般賽裡 A9s 和 88 都不這樣開，KJo 也只有約 8%。',
      'BB 的 AJo 在 PKO 每次推到 34bb，AJs 卻每次加到 10bb。兩手都能對付較差的 Jx，差在 AJs 加注被跟，還可以利用位置和同花潛力繼續拿價值。拿 88 也幾乎每次推，但直接推比平跟只多約 0.003 獎金 EV，AJo 推比平跟卻多約 0.18。',
      'BB 加到 10bb 的牌裡還有 Q9o、K5o。Q9o 能減少 SB 的 QQ、99 和 QJo，K5o 能擋到部分 KK、55 和 KJo。先看這些牌遇到全下會怎麼打，再換回 SB 選出適合推的牌。',
    ],range:{label:'剩 180 人，SB 開到 5bb，BB 的回應',ids:['t10246-BB-SB','k10088-BB-SB'],labels:['一般賽','PKO'],hand:'AJo',after:0},
    chart:evidence('bubble-hunt-ace-jack',3,'BB 遇到 5bb，拿到這手牌直接推的頻率','同為 34bb 對 36bb。即使整體棄牌率幾乎相同，AJo、88、KJo 選擇全下的比例都不同。',1)},
    {title:'QJo 主動推，和被動補 29bb，爭取的是不同結果',paragraphs:[
      'SB 已經投入 5bb。BB 加到 10bb 時，底池有 16bb。SB 補 5bb 就能看翻牌，也可以推回去。BB 原本拿來加注的 K5o、A7o，遇到反推都棄牌。這兩手現在只靠高牌就領先 QJo。',
      'BB 先推到 34bb，SB 還要補 29bb，爭 69bb。QJo 不可能再讓 AJo、ATo 棄牌。碰到 AJo，即使中 J 也可能輸給踢腳。BB 願意自己推的範圍，跟原本加到 10bb 還願意再棄牌的範圍，相差很大。',
      '原解裡 QJo 遇到 10bb 約 54% 推，跟注和推的獎金 EV 相差約 0.001。遇到直接全下，跟注比棄牌少約 0.77 獎金 EV，每次都棄。再看 KQo 和 A9o，面對直接推也只各跟約一半和六成。SB 能拿賞金，仍有不少大牌要棄。',
    ],range:{label:'SB 先開 5bb，面對 BB 兩個加注尺寸',ids:reply,labels:['加到 10bb','推 34bb'],hand:'QJo',after:0}},
    {title:'兩手大對子，為什麼 KK 全推，AA 卻每次平跟？',explains:['covering-blind-aces'],paragraphs:[
      'BB 加到 10bb，SB 拿 KK 每次推。先看會跟的牌。BB 用這個尺寸加注的 QQ、JJ 各有六組，TT 約有 2.4 組，遇到全下都跟。光是這三手比 KK 小的對子，就有約 14.4 組願意跟你打光。',
      '再看剛才的 A7o。拿 QJo 推，能打掉一手原本領先自己的牌。拿 KK 已經領先 A7o，讓它棄牌還能避免對手靠剩下三張 A 反超。KK 推比平跟多約 0.25 獎金 EV。',
      '換成 AA，對手拿 A7o 翻到頂對，反而有機會再跟注。AA 推出去，被跟注時估計有約 84% equity，卻會讓 BB 放棄約 42 組原本加到 10bb 的牌。平跟能把這些牌也留下來，跟完底池 21bb，有效後手只有 24bb，翻後仍然很容易打光。這次是平跟比推多約 0.27 獎金 EV。',
    ],chart:evidence('covering-blind-aces',1,'SB 開到 5bb，遇到 BB 加到 10bb，直接反推的頻率','最想推的牌未必是最強的牌。AA 平跟後的有效 SPR 約 1.14，翻後仍有足夠機會打光。')},
    {title:'回到 BB，已經放了 10bb，還要棄牌嗎？',paragraphs:[
      '要看最後 24bb。SB 推回來，BB 補到 34bb，最後底池 69bb。只算籌碼需要約 34.78% equity。拿 Q9o，只把兩家的牌拿來算，估計有 34.82%，剛好看似可以跟。',
      '但這手牌是在前面六家都棄牌後發生的。能走到盲戰，前面這六家的牌就不太像隨機抽出的十二張牌。按各位置的棄牌範圍重新估算，Q9o 降到約 34.42%。這時只算籌碼，跟注也已經略虧。',
      '更重要的還是出局風險。BB 跟輸就出局，贏了 SB 還有 2bb。原解的 Q9o 跟注比棄牌低約 2.15 獎金 EV，A7o 即使估計有約 40% equity，也低約 0.58。ATs 和 AJs 才是很明確的跟注。',
    ],range:{label:'BB 已經加到 10bb，面對 SB 推回 34bb',ids:['response-10088-push'],labels:['BB 回應'],hand:'Q9o',after:0},
    chart:evidence('covering-blind-last',5,'BB 再補 24bb 跟注，相對於棄牌的獎金 EV','已經放進去的 10bb 是兩種選擇共同的成本。要比較的是現在還要不要跟 24bb。',1)},
    {title:'小盲先補盲，AA 和 22 還各剩幾組？',explains:['ko-bubble-blinds'],paragraphs:[
      '同樣剩 180 人，SB 若先 limp，BB 的 A9o 約 61% 推，其餘加到 4bb。到了剩 160 人，BB 的 A9o 不再推，約八成加到 3bb。兩個時點，SB 留在 limp 的 A5s 從幾乎全部降到不到 3%，AJo 卻從幾乎沒有升到約兩成。',
      '到了剩 152 人，拿同樣的籌碼去跟一般賽比。一般賽 SB 約 76% limp、15% 開到 4bb，PKO 約 44% limp、43% 開到 4bb。SB 更常加注，兩種加起來卻反而更少入池。',
      '一般賽的 SB 約有一組 AA、兩組 22 開到 4bb，PKO 則接近六組 AA、零組 22。反過來看，PKO 的 limp 範圍裡只剩約 0.19 組 AA，22 卻幾乎六組都在。BB 拿 A9o 準備打光前，先確認哪些能壓制自己的大 A 和大對子還留在裡面。',
    ],range:{label:'SB 先補到 1bb，BB 拿 A9o 怎麼打？',ids:['k10088-BB-limp','k11964-BB-limp'],labels:['180 人','160 人'],hand:'A9o',after:0},
    chart:evidence('ko-bubble-blinds',1,'剩 152 人，SB 的 AA 和 22 各有幾組開到 4bb？','同一桌 36bb 對 34bb。加注的比例增加，對子卻分成兩個方向。',1)},
  ],
  rule:'準備從 5bb 反推，先找 BB 加到 10bb 又會棄牌的 Kx、Ax。BB 直接推，則只看自己補 29bb 能不能跟。反過來坐 BB，先加到 10bb 也不用勉強跟滿，已投入的籌碼不會替你消除出局風險。',
};

const before='contrast-12478-SB-F-F-F-F-F-F-C-R3p5';
const after='contrast-12478-BB-F-F-F-F-F-F-C-R3p5';
const first=after+'-R8';
const next=before+'-R8-R16';

export const lastSixteen={
  nodeIds:['k12478-BB-limp'],focus:'77',holding:'7s7d',
  id:'prize-comparisons-sevens',unit,
  sources:['prize-comparisons-short-five','prize-comparisons-trap-twos','prize-comparisons-limp-price',
    'prize-comparisons-eight-back','prize-comparisons-limp-ace-ten','prize-comparisons-limp-tens',
    'prize-comparisons-limp-deuces','prize-comparisons-limp-three','prize-comparisons-limp-queen-ten','endgame-table-over-queen'],
  title:'最後兩桌的盲戰，從 limp 一路加到 16bb，哪些牌還能棄？',
  intro:'千人賽剩 16 人，SB 有 36bb，BB 有 34bb。棄牌到 SB，他補到 1bb。一般賽 BB 拿 77 有九成過牌，換成 PKO 幾乎每次加注。先看 SB 的大對子跑到哪裡，再沿著 3.5bb、8bb、16bb 一步步比較兩邊還願意投入多少。',
  sections:[
    {title:'BB 拿 77，先數 SB 有多少更大的對子',paragraphs:[
      '固定 BB 的 77。一般賽 SB 的 limp 裡，88 到 AA 約有 23 組，PKO 卻只剩不到九組。22 到 66 在兩邊都約 21 組。能壓制的對子沒變，會壓制自己的對子卻少了一大半。',
      'PKO 的 BB 拿 77，約 74% 加到 3.5bb，26% 推滿。要比較這兩個尺寸，得看 SB 會拿哪些牌跟 3.5bb，卻不跟注全下。96o 兩次都棄牌，96s 卻每次都跟 3.5bb。對上 96s，77 只怕一張高牌，估計有 67% equity。55 卻有兩張高牌要躲，只剩約 51%。同樣把 96s 留在底池，77 更有機會向它拿價值。',
      '往前看最後三桌，BB 拿 55 約 41% 推，77 卻全都加到 3.5bb。可是 55 三種行動只差不到 0.001 獎金 EV，77 加到 3.5bb 卻比過牌多約 0.071。與其記住 55 的全下率，更值得記的是拿 77 要主動加注。',
      '再看 SB 的回應。從最後三桌到兩桌，SB 拿 KTs 都先 limp，面對 BB 直接推，補 33bb 的獎金 EV 從略高於棄牌轉為低約 0.038。KJs 在兩個時點卻都願意跟。即使 BB 把同一個尺寸留給同類型的牌，SB 能跟到哪一手還是可能變。',
    ],range:{label:'千人賽剩 16 人，SB limp 後 BB 的對子',ids:['t12335-BB-limp','k12478-BB-limp'],labels:['一般賽','PKO'],hand:'77',after:0},
    chart:evidence('prize-comparisons-sevens',2,'固定 BB 拿 77，SB 補盲的對子還有幾組？','兩桌碼量分布相同。PKO 的 88 以上少很多，較小的對子幾乎沒有減少。',0),
    comparison:rates('PKO，SB 已經 limp，面對兩個尺寸有多常跟注？',[before,'contrast-12478-SB-F-F-F-F-F-F-C-R34'],['BB 加到 3.5bb','BB 全下 34bb'],
      ['96o','96s','KTs','KJs'].map(h=>[h,'C',h]),'96s 願意補 2.5bb，卻不會跟注全下。KTs 和 KJs 都跟 3.5bb，面對全下才看得出差別。',1)},
    {title:'從 1bb 加到 34bb，為什麼這段牌裡有很多小對子？',paragraphs:[
      'BB 加到 3.5bb，SB 約 44% 棄牌、47% 跟、4% 加到 8bb、5% 直接推。22 六組幾乎都直接推，88 原本 limp 的約 3.56 組，也有約 3.42 組直接推。TT 卻把先 limp 的牌全部加到 8bb。',
      '換到 SB，拿 22 平跟，翻牌一定會有比 2 大的牌。舉例來說，BB 拿 76s，加到 8bb 他每次跟，直接推他每次都棄。22 很想打掉這兩張高牌，TT 對上 76s 卻有約 79% equity，可以加到 8bb 讓他跟。',
      '這個分配會讓 BB 的跟注牌力順序改變。BB 拿 99，對上 SB 直接推的範圍估計有 72% equity，AKo 卻約 58%。原因是 99 遇到 22、88 都有約八成，AKo 遇到它們還不到一半。',
    ],range:{label:'SB 已補盲，面對 BB 加到 3.5bb',ids:[before],labels:['SB 回應'],hand:'22',after:0},
    chart:evidence('prize-comparisons-eight-back',1,'SB limp jam 34bb，BB 對整段推牌的估計 equity','一般賽是 AKo 較高，PKO 則是 99 較高。關鍵在 SB 用這個尺寸推的口袋對變多了。',1)},
    {title:'SB 加到 8bb，BB 推回來，跟注要再補多少？',paragraphs:[
      'SB 加到 8bb 後，BB 拿 22、AJo 幾乎每次都推，拿 99 卻有將近七成平跟。22 讓 A6o、K5o 這類手牌棄牌，等於打掉兩張可以反超自己的高牌。99 對上這兩手牌，卻只需要擔心一張高牌。',
      '拿 KQo 推，估計能讓 SB 棄牌約 59%，比拿 22 的 56% 還高。不過真的被跟，KQo 估計只剩 33% equity，22 卻有約 39%。碰到 AK 或 AQ，KQo 可能中對還是輸，22 至少暫時領先。',
      'BB 推到 34bb，SB 從 8bb 再補 26bb，最後底池 69bb。拿 ATo，一般賽對推牌範圍估計有 44.4% equity，PKO 約 42.9%。但跟注相對棄牌的獎金 EV 從低約 0.12 變成高約 0.52。',
      '這一桌 SB 輸了還有 2bb，贏了能拿賞金。再看 A9o，跟注還是比棄牌低約 0.41。ATo 會擋掉一半 TT，A9o 擋住的是 99，前者正好更常被 BB 拿來推。兩手都擋大 A，第二張牌卻影響到不同的口袋對。',
    ],range:{label:'SB 已經加到 8bb，先看 BB 怎麼打，再看 SB 遇到全下的回應',ids:[first,before+'-R8-R34'],labels:['BB 對 8bb','SB 對 34bb'],hand:'ATo',after:0}},
    {title:'BB 再加到 16bb，還有幾手牌真的想看翻牌？',paragraphs:[
      'BB 換成加到 16bb。SB 約 53% 棄牌、42% 推滿，只有約 5% 平跟。TT 約 95% 推，JJ、QQ、KK 幾乎都推。AA 卻有將近八成只跟。',
      'SB 的 A3o 到這裡每次都棄。換成 AA，SB 若跟，底池 33bb，有效後手 18bb，翻牌只剩約半個底池。對手用 A3o 加注時，TT 推能讓對方棄牌，免得翻出 A 被反超。AA 反而希望對方繼續。',
      'SB 拿 QTo 也約 88% 只跟，但從第一次 limp 算起，會再加到 8bb 的 QTo 只有約 0.19 組。若高估了前面拿 QTo 加注的頻率，現在的跟注範圍也會過寬。',
      '最後輪到 BB。A3o 已經放了 16bb，遇到 SB 推滿還是棄牌。再補 18bb，單看籌碼只需要約 26.1% equity，這手估計有 30.6%。但 BB 輸掉會出局、贏了不能淘汰 SB，原解跟注低了約 0.26 獎金 EV。',
    ],range:{label:'BB 加到 16bb 後，SB 選擇跟注或推滿，再看 BB 的最後決定',ids:[next,first+'-R16-R34'],labels:['SB 對 16bb','BB 對 34bb'],hand:'A3o',after:0},
    chart:evidence('prize-comparisons-limp-tens',4,'SB 已經加到 8bb，現在遇到 16bb，推滿的比例','大對子大多直接推。AA 留在平跟裡的比例，在 PKO 比一般賽高很多。',1)},
    {title:'SB 一開始就開到 4bb，這些對子還在嗎？',paragraphs:[
      '最後回到 SB 的第一個動作。最後兩桌，SB 的 AQo 幾乎每次都開到 4bb，AJo 約七成開。BB 拿 AQo，每次加到 8bb，AJo 卻有約 74% 直接推。',
      'AQo 對 SB 的 AJo 約有 74% equity，留下這些牌有價值。AJo 遇到 AQo 剛好相反，更想現在就拿下底池。再數一次對子。SB 的 AA 約 91% 開到 4bb，22、33 卻幾乎全都 limp。BB 面對 4bb，已經很少碰到剛才那兩手小對子。',
    ],range:{label:'最後三桌、兩桌，SB 開到 4bb，BB 的回應',ids:['k12208-BB-SB','k12478-BB-SB'],labels:['24 人','16 人'],hand:'AQo',after:0}},
  ],
  rule:'盲戰每次再加注後，把已經改走其他尺寸的牌扣掉。小對子先推，下一次對上 8bb 就少碰到它們。一路打到 16bb，也只算剩下的 18bb 值不值得補。能淘汰誰、誰會出局，仍會改變最後的跟注。',
};
