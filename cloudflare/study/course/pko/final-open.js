import {evidence,rates} from './figures.js';

const unit='core-pko-bubble';
const first=['f17259-UTG','f17565-UTG','f17259-LJ','f17565-LJ'];
const early=['UTG 一般','UTG PKO','LJ 一般','LJ PKO'];

export const earlyPair={
  nodeIds:['f17565-UTG'],focus:'77',holding:'7h7c',
  id:'final-open-pair-sevens',unit,sources:['final-open-last-wheel','short-bounty-blocker','final-open-thirteen-sevens'],
  title:'決賽桌前位剩 8 到 19bb，哪些中對和同花 A 能開？哪些又適合推？',
  intro:'千人賽剩八人，從 UTG 開始依序有 9、19、17、7、13、11、30、14bb。先拿一手 77，分別坐 UTG 和 LJ。兩次都是前面沒人入池，一般賽兩次都棄，PKO 兩次都開。但是在 UTG 有約四分之三直接推，在 LJ 幾乎每次都只開到 2bb。',
  sections:[
    {title:'對子進了開池範圍，還要再問一次要打多大',paragraphs:[
      '只看兩盲，SB 30bb，BB 14bb。UTG 跟任何一盲打光都會冒出局風險，卻只有 9bb 可推。換到 LJ，身後少了兩家，自己有 17bb，打得贏 BB 就能拿賞金，輸給 SB 卻可能一次賠掉整整 17bb。',
      '從 66 往上看。PKO 的 UTG 拿 66 還是棄牌，77 和 88 已經常推。LJ 拿 66 偶爾開到 2bb，77 和 88 都用 2bb。UTG 拿 77，兩種尺寸比棄牌都高約 0.034 獎金 EV。LJ 開到 2bb 高約 0.009，推卻低約 0.041。',
      '拿 77 平常最想打掉兩張高牌。不過要打掉同樣一手 KQ，冒 9bb 和冒 17bb 的風險不同。LJ 還有另一個好處，先開到 2bb，可以讓 7bb 的 HJ 或 11bb 的 BTN 有機會先推回來。',
    ],range:{label:'同一桌拿 77，從一般賽換到 PKO',ids:first,labels:early,hand:'77',after:0},
    chart:evidence('final-open-pair-sevens',1,'PKO 拿 77，開到 2bb 和全下各比棄牌好多少？','UTG 9bb 選哪個尺寸都很接近。LJ 17bb 時，直接推的獎金 EV 已低於棄牌。',1)},
    {title:'全下想打掉兩張高牌，也要看能不能被更小的對子跟',paragraphs:[
      'UTG 推 9bb，其餘六家都棄牌。BB 已經放了 1bb，只要再補 8bb，最後底池有 19.5bb。BB 輸了還有 5bb，贏了則可以淘汰 UTG。換到前面的 HJ，雖然遇到的也是 UTG 推 9bb，自己卻只有 7bb，跟注最多放 7bb。跟贏 UTG 沒有賞金，跟輸卻會出局，不能套用 BB 的跟注範圍。',
      '實際上，BB 只跟約 8%。55 每次棄，66 有約六成跟，77 開始每次都跟。再看兩張大牌，連 KQo、ATo 和 JTs 都棄。UTG 拿 77 推，能打掉一批還有六張高牌可以反超的手牌，甚至能讓比自己小的 66 跟一部分。',
      '但別把能拿賞金的 BB 想成會用所有小對子跟注。光是 55 就每次棄，更大的 88 卻每次跟。這一手 77 夠不夠好，還要算進前面另外六家能拿什麼牌跟注。',
    ],range:{label:'UTG 推 9bb，其他人棄牌，14bb 的 BB 要不要跟？',ids:['course-f17565-UTG-R9-BB'],labels:['BB 回應'],hand:'66',after:0}},
    {title:'換成全桌最短的 13bb，對子和同花連張怎麼選？',paragraphs:[
      '第二桌平均 50bb。UTG 29bb 棄牌，輪到 UTG+1 只有 13bb，身後六家依序有 61、21、45、125、37、69bb。這次比誰都短。一般賽的 77 約三分之一會開，JTs 卻有九成以上會開。換成 PKO，77 全開，JTs 只剩三分之一。',
      '看兩種價格。77 開到 2bb 或直接推，獎金 EV 只差約 0.00001。JTs 開到 2bb 和棄牌很接近，但推比棄牌低約 0.009。拿 JTs，在 J high 牌面遇到 AJ、KJ，要小心踢腳。還有籌碼留到翻牌，才有機會在這些牌面少輸，在順子或同花聽牌上繼續打。',
      '所以把前面「77 能推」帶過來可以，卻不能把 JTs 一起放進去。這桌的 66 更早就棄牌，88 則用兩種尺寸開池。先找出動作穩定的相鄰兩手，中間的混合會比較好記。',
    ],range:{label:'UTG+1 是最短碼，13bb 的口袋對和同花連張',ids:['f17188-UTG+1','f17435-UTG+1'],labels:['一般賽','PKO'],hand:'JTs',after:0}},
    {title:'同樣擋住一張 A，為什麼要分 A5o 和 A5s？',paragraphs:[
      '回到第一桌，UTG 棄牌，UTG+1 有 19bb。一般賽換成 PKO，入池率從約 16% 升到 19%。但原本約 7.5 組會開的 A5o 只剩 1.7 組，JTs 卻從完全不開變成四組都開。A5s 也四組都開。',
      '拿一張 A，能擋掉三組 AA、四組 AK。但要是被 AKo 跟，A5o 估計只有 27% equity，JTs 卻約 41%。對上 KJo，A5o 約 58%，JTs 反而只剩約 32%。先想對手用哪些牌繼續，才知道這一張 A 是不是比同花連張更有用。',
      'A5s 同樣有 A，還保留做成最大同花的機會。它和 A5o 的差別，尤其會出現在被跟注之後。這也是為什麼遇到前位多開了一些牌，不能只把不同花 A 往下多加一格。',
    ],range:{label:'第一桌 UTG+1 有 19bb，最大碼 30bb 在小盲',ids:['f17259-UTG+1','f17565-UTG+1'],labels:['一般賽','PKO'],hand:'A5o',after:0},
    chart:evidence('short-bounty-blocker',2,'假設單挑打光，A5o 和 JTs 對指定手牌的估計 equity','這是兩個例子。實際上還要按對手各手牌的跟注頻率加權。',1)},
    {title:'同花 A 可以從哪一手開始往下試？',paragraphs:[
      '另外兩張桌子，UTG+1 分別剩 8bb 和 14bb。PKO 的 A3s 兩次都棄，A4s 都只開約 4%，A5s 兩次都開。能否入池很接近，尺寸卻不同。8bb 拿 A5s 約 92% 直接推，14bb 每次開到 2bb。',
      '兩桌其他位置也換了。8bb 是全桌最短，14bb 身後還有 8bb 和 11bb。後者拿 A5s 開到 2bb 比棄牌多約 0.006 獎金 EV，直接推卻少約 0.17。看到 A5s 可以開，還不能省去檢查尺寸這一步。',
    ],range:{label:'兩張決賽桌的 UTG+1，同花小 A 怎麼開？',ids:['f17534-UTG+1','f17561-UTG+1'],labels:['8bb','14bb'],hand:'A5s',after:0}},
  ],
  rule:'前位短碼先找 66 到 88、A3s 到 A5s 的開池界線，再替還想玩的牌選尺寸。拿 77 可以推 9bb，拿 A5s 可以推 8bb，換到更深的桌子，卻可能只適合開到 2bb。對手願意跟的牌和你被跟時要冒的風險，兩個都要看。',
};

const six=['UTG','UTG+1','LJ','HJ','CO','BTN'];
const queen=six.map(p=>'f17541-'+p);
const cutoff=['f17258-CO','f17570-CO'];

export const lateSize={
  nodeIds:['f17541-UTG'],focus:'QTs',holding:'QsTs',
  id:'final-open-queen-ten',unit,sources:['short-bounty-sizes','final-open-sixteen-four'],
  title:'從前位到 CO、BTN，哪些牌要改用大尺寸開池？',
  intro:'PKO 決賽桌，從 UTG 開始分別有 17、14、12、18、13、11、19、16bb。看一手 QTs，前六個位置都會玩。前四個位置每次開到 2bb，到了 CO 卻一次都不開 2bb，BTN 則每次推。假設只背哪些牌能開，會完全看不出這個轉變。',
  sections:[
    {title:'前四席都開到 2bb，為什麼要特別比較 LJ 和 HJ？',paragraphs:[
      'LJ 有 12bb，身後五家，除了 11bb 的 BTN 都比他深。HJ 有 18bb，身後四家，只有 SB 的 19bb 能淘汰他。拿 QTs，兩個位置都開到 2bb。若改成直接推，LJ 少約 0.026 獎金 EV，HJ 少約 0.28。',
      'HJ 開到 2bb，就有機會讓 13bb 的 CO 或 11bb 的 BTN 主動推回來。HJ 若直接推，遇到 SB 可能一次賠掉 18bb。要是前面都棄了，BB 也有 16bb，輸給他就只剩 2bb。HJ 能淘汰很多人，卻也有很充分的理由控制第一次開池的尺寸。',
      '再看 A8o 和 44。HJ 拿 A8o 每次開到 2bb，44 則每次棄牌。A8o 至少能減少 AA 和 AK，遇到較小的 Ax 還有踢腳優勢。44 比較想直接打掉兩張高牌，但在這個位置，直接推的代價很高。',
    ],range:{label:'從 UTG 往後看，同一桌的 QTs 在哪個位置改變尺寸？',ids:queen,labels:six,hand:'QTs',after:0},
    chart:evidence('final-open-queen-ten',2,'PKO 拿 QTs，直接推相對開到 2bb 的獎金 EV','前面兩席用 2bb 更有利，從 CO 開始，直接推反而賺得更多。',1)},
    {title:'CO 拿 13bb，開到 12bb 要算在哪一邊？',paragraphs:[
      'CO 身後有 11bb、19bb、16bb。拿 QTs，約 42% 開到 12bb，約 58% 推 13bb。對 BTN，這兩個尺寸都是全下。SB 或 BB 繼續打，最後 1bb 才有差別。',
      '如果只統計推滿的手牌，會以為另外四成還想留很多籌碼看翻牌。其實兩個大尺寸的獎金 EV 差不到 0.001，都比開到 2bb 高約 0.046。同一位置的 JTs 也全用 12bb 和 13bb，44 則約 95% 用這兩個尺寸。',
      'A8o 有一張 A，卻每次只開到 2bb。身後三家都棄牌，開到 2bb 和直接推一樣能拿下盲注和前注。要把 13bb 全部打進去，還要看被跟之後，有沒有足夠勝率。例如對手拿 AK，A8o 中 A 卻輸踢腳。QTs 和 JTs 則各有兩張牌可以靠中對反超。',
    ],chart:evidence('final-open-queen-ten',1,'CO 拿 QTs，三個開池尺寸相對棄牌的獎金 EV','先比較 2bb 和兩種大尺寸，再看把最後 1bb 留下來的差別。')},
    {title:'換成 14bb 的 CO，為什麼 PKO 更常全下，和一般賽相差超過 10%？',paragraphs:[
      '第二桌 CO 有 14bb，後面是 BTN 9bb、SB 13bb、BB 30bb。一般賽的 CO 直接推不到 1%，PKO 卻推約 15%。但一般賽還有約 16% 會開到 12bb，PKO 這一桌沒有提供 12bb。',
      '兩邊都把投入至少 12bb 的牌加起來，一般賽約 16.5%，PKO 約 14.5%。拿 JTs，一般賽幾乎每次開到 12bb，PKO 每次推 14bb。看似從來不推的牌，原本就已經願意讓 BTN 面對全下。',
      '兩種尺寸還是有差。SB 有 13bb，跟 12bb 能剩 1bb，面對 14bb 就可能出局。拿 JTs 在一般賽直接推，獎金 EV 比開到 12bb 少約 0.073。把兩個尺寸一起算能看清楚整體打多大，實戰還得分開判斷多出的 2bb 改變了誰的決定。',
    ],range:{label:'CO 有 14bb，先比較一般賽和 PKO 提供哪些開池尺寸',ids:cutoff,labels:['一般賽','PKO'],hand:'JTs',after:0},
    chart:evidence('short-bounty-sizes',0,'同一桌 CO，直接推滿和至少投入 12bb 的比例','只看前兩行會以為 PKO 推得多很多。後兩行把一般賽的 12bb 也算進去。',1)},
    {title:'拿 JTs 推滿，最想讓大盲放棄什麼牌？',paragraphs:[
      '在這張 PKO 決賽桌，CO 推 14bb，BTN 和 SB 都棄。30bb 的 BB 只跟約 14%。KJo、QJo 和 QTo 每次都棄。CO 拿 JTs，能打掉兩家都中 J 或 T 時自己會輸給踢腳的好幾手牌。',
      'BB 拿 44、55 和 66 卻每次跟，A9o 和 KQo 也跟。對上這些小對子，J 和 T 都有機會中更大的對子。對上 KQo，即使兩張高牌都比你大，兩家沒有相同點數，仍然能靠中對反超。這些是 JTs 被跟之後保留勝率的地方。',
    ],range:{label:'CO 推 14bb，30bb 大盲的跟注範圍',ids:['course-f17570-CO-R14-BB'],labels:['BB 回應'],hand:'KJo',after:0}},
    {title:'位置不變，CO 多了 2bb，44 還能繼續推嗎？',paragraphs:[
      '第三桌 CO 有 16bb，後面是 BTN 12bb、SB 18bb、BB 53bb。這次 44 每次棄牌。開到 2bb 比棄牌少約 0.006 獎金 EV，推也少約 0.0015。A8o 則有約六成開到 2bb，和棄牌的 EV 幾乎一樣。',
      'QTs 仍然幾乎每次推，JTs 也約 88% 推。把剛才的三張 CO 範圍圖對在一起，QTs、JTs 在這三桌都經常直接推，或加到只剩一兩個大盲。小對子和不同花 A 的打法，卻會隨著身後幾家有能力淘汰自己而變。',
    ],range:{label:'PKO 的 CO 有 13、14 或 16bb，兩盲和 BTN 也一起變動',ids:[queen[4],cutoff[1],'f17127-CO'],labels:['13bb','14bb','16bb'],hand:'44',after:0}},
  ],
  rule:'比較全下率前，把會讓同一位短碼面對全下的尺寸找出來。再看多投入最後一兩個盲，究竟改變了哪一家的出局風險。QTs 能推的桌子，A8o 可能只想開 2bb，44 甚至可能直接棄牌。',
};
