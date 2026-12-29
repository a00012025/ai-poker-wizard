import {dealReport,grid,exhibit,reportBets} from './evidence.js';

export const field={
  id:'core-board-cold-call',unit:'core-oop-field',sources:[
    'opener-btn-nines','opener-btn-paired','opener-btn-straight','opener-btn-hearts',
    'opener-btn-ace-nine','opener-btn-two-pair','opener-btn-jack-ten','opener-btn-middle-king',
    'opener-btn-royal','opener-btn-free-card','ring-single-button-trap','short-report-jack',
  ],
  title:'後位平跟了哪些不同花牌？從一張 9 看到整組 c-bet',
  intro:'20bb，CO 開到 2bb，BTN 跟注，兩盲棄牌。7❤️5🔷2☘️，CO 約七成會打超過四成底池。把 7❤️ 換成 9❤️，連小注一起算，下注率卻不到 1%。這兩張翻牌都沒出 A、K、Q，CO 的超對也只少了 88 和 99。最值得回頭找的，其實是 BTN 的 A9o。',
  ...dealReport({depth:20,pot:'SRP',opener:'CO',defender:'BTN'},{hero:'CO',board:'7h5d2c'}),
  nodeIds:['c20-CO','d20-CO-BTN-2'],focus:'88',holding:'8s8d',
  sections:[
    {title:'BTN 面對 CO 開池，Axo 從哪一手開始跟注？',paragraphs:[
      '把開池的位置從 HJ 往後移到 CO。面對 HJ，BTN 拿 A9o 都棄牌。換成 CO，A9o 已經有將近六成跟注。A7o 還是全棄，A7s 也只跟約 28%。',
      '翻出 9❤️，A9o 能配的九組乘上 59.5%，約有 5.36 組頂對頂踢腳。加上三組 A9s，光是 A9 就超過八組。翻出 7❤️，A7s 卻連一組都不到。這就是不同花牌進入平跟範圍時，為什麼多一個點數，翻牌可以差這麼多。',
    ],range:grid('20bb，BTN 拿 A9o，開池者往後移一位','A9o',{'對 HJ':'d20-HJ-BTN-2','對 CO':'d20-CO-BTN-2'}),
    chart:exhibit('opener-btn-nines',2,'頂對只算剛好一對。CO 也多了 9x，但是 BTN 的頂對從不到 4% 增加到約 21%。',1)},
    {title:'看完 A9，繼續沿著 9 這排往下看',explains:['short-report-jack'],paragraphs:[
      'K9s、Q9s、J9s、T9s，BTN 幾乎都跟。換成 7，從 K7s 到 T7s 加起來連一組都不到。再加上翻前把 AA、KK 全部平跟，這時 CO 想打大注，BTN 除了十二組慢打的超對，還多了一大批能跟的頂對。',
      '拿 8♠️8🔷，對整個平跟範圍從約 66% equity 降到 52%。換成 T♠️T🔷，從 69% 降到 67%。同樣多了一排 9x，TT 還能向它們收費，88 卻得追。這也是為什麼過牌後還要留足夠的強牌，讓 BTN 拿到頂對不能放心連打三街。',
    ],chart:exhibit('opener-btn-nines',3,'兩手牌分居 9 的兩側，先固定自己的口袋對，再換牌面。')},
    {title:'把每一百次翻牌拆開，下注的機會去了哪裡？',paragraphs:[
      '在 752，CO 約 74 次先打，BTN 約 14 次等到過牌再打。到了 952，CO 先打不到一次，BTN 卻有約 61 次下注。拿 TT 過牌，還有很多機會讓對手自己把籌碼打進來。',
      '不要把 752 當成所有低張散面的打法。20bb 這個位置組合，整組的 CO 平均下注率只有約 24%。翻出來的最高張，剛好落在對手哪一批牌裡，才是最先要看的差別。',
    ],chart:exhibit('opener-btn-nines',5,'以發到這張翻牌一百次為準。扣掉 BTN 先打和兩家都過牌的次數，就是 CO 先打的次數。')},
    {title:'過牌留下超對，BTN 真打了要怎麼回應？',explains:['core-board-cold-call'],paragraphs:[
      '改成 30bb，HJ 開到 2.1bb，BTN 跟。J🔷5❤️3❤️，HJ 的範圍約 83% 過牌。把超對單獨挑出來，Q♠️Q☘️ 約 70% 過牌，A♠️A🔷 更有約 84%。看到對手過牌，BTN 還不能拿一手 J 就準備打光。',
      '現在 BTN 打 1.35bb。Q♠️Q☘️ 約 97% 加注，A♠️A🔷 卻有六成以上跟注。想一下對手拿 KQ 會怎麼發展。轉牌發 K，QQ 被反超，AA 卻多了一手可以拿價值的頂對。拿 QQ 現在加注，還能趁沒發高牌前向 Jx 收費。',
      '回頭算一次。拿 Q♠️Q☘️ 看一百次翻牌，約七十次先過牌。扣掉手上兩張 Q，BTN 只有約 30.5% 打這個小注。最後每一百次裡約二十一次會走到過牌、遇到 1.35bb 再加注。知道每一步都留下哪些牌，比只看最後的 97% 更有用。',
    ],range:grid('J53，從 HJ 過牌一路看到對小注的回應','QQ',{'HJ 先行':'hj-Jd5h3h','BTN 下注':'hj-Jd5h3h-X','HJ 回應':'hj-Jd5h3h-X-vs-R1p35'},1),
    chart:exhibit('core-board-cold-call',5,'固定 HJ 拿這手牌看到 J53，把三個動作的機會一起算進來。')},
    {title:'9 也有幫開池方的時候',explains:['opener-btn-ace-nine'],paragraphs:[
      '往後打到 60bb，HJ 開到 2.3bb，還是 BTN 跟。A❤️6🔷5☘️，HJ 約 31% 下注。換到 A❤️9☘️6🔷，增加到 56%。剛才 9 是 BTN 能多拿很多頂對的那張牌，這一次誰多了頂兩對？',
      '兩家都有 A9s。扣掉公共牌，剩兩組。七組不同花 A9 在 HJ 全部都開，BTN 卻只平跟約 14%，連一組都不到。HJ 拿 A♠️9🔷，原本被 AJ、AT 壓制，現在都能向它們拿價值。換成 A♠️K♠️，兩張牌面對 BTN 平跟範圍的 equity 幾乎一樣。',
    ],range:grid('60bb，A9o 開池以後，BTN 拿同一手會跟多少？','A9o',{'HJ 開池':'c60-HJ','BTN 回應':'d60-HJ-BTN-2'}),
    chart:exhibit('opener-btn-ace-nine',2,'先扣掉三張公共牌，看看哪一家多出來的兩對占範圍的比例比較高。',1)},
    {title:'最高張沒變，也可以用同一個方法看順子',paragraphs:[
      '改成 UTG 開到 2bb，還是 BTN 跟。K❤️J🔷T❤️ 和 K❤️Q🔷T❤️，UTG 都有二十組順子。關鍵在 BTN 拿 AQo 翻前都直接全下，AJo 卻幾乎每次都跟。KJT 上，BTN 只剩部分 AQs 和四組 Q9s 能成順。換成 KQT，光是 AJo 就有接近十二組順子。',
      'UTG 拿 A♠️K♠️ 對 A☘️J☘️，從約 84% equity 掉到 9%。對 A☘️Q☘️ 剛好反過來，但後一手出現的機會小很多。結果從 KJT 幾乎全範圍下注，變成 KQT 只打約四成小注。',
    ],range:grid('BTN 面對 UTG，從 AQo 往下一格看 AJo','AQo',{'20bb':'d20-UTG-BTN-2','30bb':'d30-UTG-BTN-2','100bb':'d100-UTG-BTN-2'}),
    chart:exhibit('opener-btn-royal',2,'還沒固定 UTG 拿哪一手牌。BTN 的順子從六組半變成將近二十組。',1)},
    {title:'對手不再把 AQo 全下，差別還剩多少？',explains:['opener-btn-middle-king'],paragraphs:[
      '30bb，UTG 開到 2.1bb，BTN 拿 AQo 約 78% 平跟，AJo 約 71%。把同花也加進來，兩手各有十二組多。到 100bb，兩手還是很接近。原本 KJT 可以常打的一個重要條件，從 30bb 就開始改變。',
      '另一個容易漏掉的地方是小對子。30bb，CO 開到 2.1bb，BTN 跟注。T🔷5❤️2❤️，CO 連 22 都沒有開池，BTN 拿 22 卻幾乎都跟，還有全部的 AA。這張牌 CO 在報表裡全過牌。看起來很小的一張 2，也可能只替對手增加暗三條。',
    ],chart:exhibit('opener-btn-royal',6,'這裡加總翻前平跟的所有 AQ 和 AJ，還沒有指定公共牌。'),
    range:grid('30bb，對照 CO 和 BTN 留下的 22、55 與 AA','22',{'CO 開池':'c30-CO','BTN 回應':'d30-CO-BTN-2'},1)},
    {title:'換成中張連在一起，找 J9o 和 J8o 的分界',explains:['opener-btn-straight'],paragraphs:[
      '80bb，CO 開到 2.3bb，BTN 跟。T❤️8🔷7☘️ 和 T❤️9🔷7☘️，兩家都能成順。CO 的範圍 equity 只從約 52% 變成 51%，下注卻從 58% 降到 17%。',
      'T87 最大順是 J9，T97 是 J8。CO 的 J9o 約 77% 開池，J8o 全棄。BTN 這兩手不同花都不跟。所以從 T87 換成 T97，光 CO 就少了九組多最大順。再往下看，BTN 的 96s 不跟，86s 卻全跟，換到 T97 還多了四組小一點的順子。',
    ],range:grid('先比較 J9o 和 J8o，再看 96s 和 86s','J9o',{'CO 開池':'c80-CO','BTN 回應':'d80-CO-BTN-2'}),
    chart:exhibit('opener-btn-straight',1,'加總所有已經成順的牌。兩家進翻牌的範圍大小不同，還要各自除以總組數。',1)},
    {title:'整個範圍更怕順子，手上的兩對卻可能更強',explains:['opener-btn-two-pair'],paragraphs:[
      '100bb，HJ 開到 2.3bb，BTN 跟。Q❤️J🔷T☘️，HJ 約 57% 下注。換成 J🔷T☘️9❤️，只剩約 19%。兩次 HJ 剛好都有二十四組順子。差在 BTN 的 AKo 只有 16% 跟，KQo 卻有 73%。連同同花牌，最大順從不到兩組增加到十一組以上。',
      '站在 HJ 拿 J♠️T♠️ 的角度，從底兩對變成頂兩對，原本會輸給 QJ 和 QT，現在能贏 J9 和 T9。對平跟範圍的 equity 反而從 69% 增到 72%。範圍的方向能告訴我們先注意哪些牌。最後還得看手上這一組，多贏了誰，又多輸給誰。',
    ],range:grid('BTN 的 KQo 和 AKo，各有多少平跟？','KQo',{'HJ 開池':'c100-HJ','BTN 回應':'d100-HJ-BTN-2'}),
    chart:exhibit('opener-btn-two-pair',2,'先找這兩張牌面的最大順。兩家只要拿 KQ 或 AK 就能成順，差別出在翻前。',1)},
  ],
  rule:'遇到後位平跟，先找兩個邊界。不同花牌從哪一手開始願意跟，往上又從哪一手開始拿去 3bet？翻牌剛好讓留在中間的那批牌中頂對或成順，c-bet 前，先確認自己原本想拿價值的牌，還贏不贏得過它們。',
};

const depths=[20,30,50,80];
export const fielddepth={
  id:'short-report-jacks',unit:'core-oop-field',sources:[
    'short-report-fives','short-report-straight','short-report-gap','short-report-queens',
    'short-report-broadway','short-report-nines','short-report-bigs','deep-flat-straight',
    'deep-flat-broadway','deep-flat-full','deep-flat-eights','deep-flat-queens','deep-flat-jack-ten',
    'deep-flat-overpairs',
  ],
  title:'都是前位開池，打深後高疊牌多打，連張面卻少打？',
  intro:'UTG+1 開池，後面只有一家平跟。從 20bb 加深到 80bb，假如跟注的是 HJ，翻牌公對是 T 或更大時，UTG+1 的下注率從三成多增加到六成。換成 BTN 跟注，翻出 754 這類中間隔一張的牌面，下注卻從超過一半降到兩成。要分清楚碼量和位置各自的影響，先把兩個位置放回同一組翻牌比較。',
  ...dealReport({depth:20,pot:'SRP',opener:'UTG+1',defender:'HJ'},{hero:'UTG+1',board:'JdJc6h'}),
  nodeIds:['c20-UTG+1','d20-UTG+1-HJ-2'],focus:'AKs',holding:'AsKs',
  sections:[
    {title:'20bb 的 HJ，只有不到 5% 平跟',paragraphs:[
      'UTG+1 開到 2bb。HJ 拿 AA 有 73% 平跟，AJo 有 71% 跟注。KJo 和 QJo 都棄牌，JJ 卻是加注或全下。翻出 J🔷J☘️6❤️，要算三條，先找 AJ 和 JTs。要算四條，最後那組 JJ 已經不在了。',
      '把 6❤️ 換成 A❤️，HJ 有約 4.55 組 AJ 和 2.19 組 AA 成了葫蘆，占剩下來的平跟範圍約 14%。就算如此，UTG+1 在 JJ6 幾乎都過牌，在 AJJ 卻有約 93% 下注。少數能打光的牌，解釋不了大部分牌要怎麼打。',
    ],range:grid('UTG+1 開池，HJ 怎麼分配 AA、JJ 和 AJo？','AA',{'20bb':'d20-UTG+1-HJ-2','50bb':'d50-UTG+1-HJ-2','80bb':'d80-UTG+1-HJ-2'}),
    chart:exhibit('short-report-jacks',3,'分母是看到這張翻牌的次數。HJ 得先等 UTG+1 過牌，才有機會主動下注。',1)},
    {title:'把沒有 J 的那一大段放回來',explains:['short-report-fives'],paragraphs:[
      'UTG+1 拿 A♠️K♠️，在 JJ6 對口袋對還要追，AQ 和 KQ 反而是本來就贏的牌。換到 AJJ，現在可以向 AQ 收費，連 QQ、KK 都已經落後。AK 對 HJ 的平均 equity 從約 47% 變成 77%。原本的超對 QQ 則從 59% 降到 52%。',
      '打到 50、80bb，UTG+1 開 2.3bb。HJ 的 AA、KK 都拿去 3bet，JJ 則有約六成平跟。翻出 AJJ 要把四條算回來，卻少了 AA 的葫蘆。看整組高疊牌，打深後開池方更常打小注。AJJ 是 20bb 罕見的高頻下注例子，不能直接代表這一組。',
    ],chart:exhibit('short-report-jacks',2,'兩張 J 都留著，換掉第三張牌。AK 和 QQ 剛好往兩個方向變化。')},
    {title:'換成 BTN 跟注，位置差距隨碼量縮小',explains:['deep-flat-overpairs'],paragraphs:[
      '20bb，BTN 對同一個開池平跟約 11%，差不多是 HJ 的兩倍多。BTN 雖然幾乎把 AA 全都留下來，還會跟更多 98s、T9s、同花小 A。這些牌在高疊牌常常只有公共牌上的一對。UTG+1 對 HJ 只有約 48% equity，對 BTN 已經有約 54%。',
      '到 80bb，兩個位置都不再平跟 AA。UTG+1 對 HJ 和對 BTN 的平均下注率只差約 2%。這次若只記「打深了，高疊牌多打」，拿去對 BTN 反而會調錯方向。',
    ],comparison:reportBets('高疊牌，UTG+1 先行。後兩欄按底池比例分尺寸',
      [20,80].flatMap(d=>['HJ','BTN'].map(pos=>[d+'bb 對 '+pos,d,'SRP','UTG+1',pos,'UTG+1','pairHigh'])),
      '20bb 的差距主要在小注。80bb 對兩家都很少打超過四成底池。')},
    {title:'從 JJ6 換到 AJJ 的想法，能不能用在 KJJ？',explains:['deep-flat-queens'],paragraphs:[
      '80bb，HJ 開到 2.3bb，CO 跟注。J❤️J🔷2❤️ 上，兩家都有接近三組 22。把 2 換成 K，CO 的 KK 卻都已經 3bet 到 8bb，只有 HJ 還有三組 KK。換到 K❤️J❤️J🔷，HJ 的下注率增加了約 41%，多出來的幾乎都是小注。',
      '這次也用 QQ 和 AK 檢查。Q♠️Q☘️ 原本領先 KQ 和 KT，一張 K 就讓兩手都反超，對平跟範圍的 equity 下降約 5%。A♠️K☘️ 剛好相反，原本連 33 都輸，現在能向一大批更差的 Kx 收費，equity 增加超過 30%。',
    ],range:grid('80bb，CO 的 KK 和 KQ，哪一手留在平跟？','KK',{'HJ 開池':'c80-HJ','CO 回應':'d80-HJ-CO-2'}),
    chart:exhibit('deep-flat-queens',4,'固定拿 QQ 和 AK，分開看兩張翻牌對同一批平跟手牌的 equity。',1)},
    {title:'再把位置固定在 BTN，沿著同花連張往下看',paragraphs:[
      '20、30bb，BTN 拿 86s 都不跟。50bb 跟約四成，80bb 已經全跟。固定 UTG+1 對 BTN，只看三張公共牌跨四個點數、缺中間一張的翻牌，開池方的平均下注頻率一路下降。',
      '80bb，7🔷5❤️4❤️。UTG+1 沒有開 86s，BTN 卻能拿到全部四組。就算 BTN 拿著 8♠️6♠️ 擋到 88，對面還有三十九組超對。可是 UTG+1 在這張翻牌只打約 0.2%。BTN 拿最大順想等對手先打，幾乎等不到。',
    ],range:grid('面對 UTG+1，BTN 從多深開始跟 86s？','86s',Object.fromEntries(depths.map(d=>[d+'bb','d'+d+'-UTG+1-BTN-2']))),
    comparison:reportBets('UTG+1 對 BTN，單缺口翻牌的下注尺寸',
      depths.map(d=>[d+'bb',d,'SRP','UTG+1','BTN','UTG+1','gap1']),
      '20bb 開 2bb，30bb 開 2.1bb，50、80bb 都開 2.3bb。最後兩個深度連開池尺寸也一樣。',1)},
    {title:'後位拿到最大順，要不要多等一張？',paragraphs:[
      '754 過到 BTN，整體有約 67% 下注。拿 8♠️6♠️，翻牌還能向 88 收費。轉牌發 6☘️，原本的三組 88 都跟你平分，對手拿 98s 更能用 9 高順反超。紅心也可能讓超對不想再打大。位置讓你可以決定要不要看免費牌，卻不保證下一張出來還有同樣多的牌會跟。',
      '換成 875，86 已經只是一對加雙頭順。對 A♠️A☘️，從約 97% 勝率降到 46%。兩張都叫單缺口，少的是哪個點數，會決定那批剛加進來的同花牌究竟是強牌，還是很有機會追上的聽牌。',
    ],chart:exhibit('deep-flat-straight',2,'從 AA 的角度讀。換到 875，86s 和 76s 都能靠 4 或 9 成順。')},
    {title:'20bb，沒帶進來的同花連張，可能已經換成 KQo',explains:['short-report-straight','short-report-bigs'],paragraphs:[
      '回到 20bb，LJ 開到 2bb，HJ 只約 4.3% 平跟。打這麼少，翻到三連面，應該也沒什麼順子吧？挑 J❤️T❤️9🔷 來看，HJ 的 KQs 翻前都全下，KQo 卻約 88% 平跟。十二組乘上 88%，光最大順就有 10.56 組，約占這張翻牌上 HJ 範圍的五分之一。',
      '換到 T❤️9🔷8❤️，最大順變成 QJ。HJ 拿 QJs 全下，QJo 都棄牌，連小一點的順子 J7 和 76 也沒有。第一張牌面 LJ 幾乎全過牌，第二張約七成下注。LJ 拿 A♠️A🔷，對平跟範圍的 equity 也從 51% 增到 71%。',
    ],range:grid('面對 LJ 開池，HJ 的 KQo 和 QJo 從哪裡開始平跟？','KQo',{'20bb':'d20-LJ-HJ-2','80bb':'d80-LJ-HJ-2'}),
    chart:exhibit('short-report-straight',1,'先扣公共牌，分開算兩家的順子占自己範圍多少。',1)},
    {title:'同樣的位置打到 80bb，QJ 已經回來一部分',explains:['deep-flat-broadway'],paragraphs:[
      'LJ 現在開 2.3bb，HJ 拿 QJo 仍然不跟，但 QJs 約 63% 跟，合計約兩組半。KQo 則剩 38% 跟，加上幾乎每次都跟的 KQs，還有八組多。把翻牌換成 A❤️J🔷T☘️ 和 A❤️K🔷T☘️，前面找的兩手牌剛好各是一次最大順。',
      'LJ 拿 A☘️A♠️，兩張翻牌都是最大暗三條。扣掉自己手上兩張 A，AJT 遇到順子的機會約 11.6%，AKT 只有約 3.4%。報表裡 LJ 在 AJT 幾乎全過牌，AKT 卻有約三分之二下注。復盤時先試著找出最大順需要哪兩張手牌，再沿著平跟範圍，把同花和不同花分開數一次。',
    ],range:grid('80bb，QJo、QJs 和 KQo 在這兩個範圍各有幾組？','QJo',{'HJ 平跟':'d80-LJ-HJ-2','LJ 開池':'c80-LJ'}),
    chart:exhibit('deep-flat-broadway',3,'這張圖看的是兩家整個範圍。拿著 AA 等加注時，還得另看對手會用哪些牌加注。',1)},
  ],
  rule:'碼量改變時，先看平跟範圍的兩端。大對子都去 3bet，乾燥高疊牌有機會多打小注。同花隔張開始平跟，低張連在一起就得先數對手的順子。最後固定同一個位置看報表，才不會把換對手的差距記成碼量規則。',
};
