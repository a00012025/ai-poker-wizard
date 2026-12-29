import {evidence,lesson,range} from './comparison.js';

const unit='core-icm-short-rfi';
const btn='br-t11618-CO-R4';
const sb=btn+'-F';
const bb='bub-11618-CO-BB-R4';
const over=btn+'-C';
const calls=[over+'-R14-F',over+'-F-R12'];
const first=lesson(unit,'bubble-isolation-kqs',['bubble-isolation-pairs','bubble-isolation-jack','bubble-isolation-ace-king','bubble-isolation-deuces','bubble-isolation-raise-eight'],btn,'KsQs',{
  title:'泡沫前 CO 推 4bb，BTN 和 SB 要不要再推一次，讓其他人棄牌？',
  intro:'千人賽剩 152 人。CO 推最後 4bb，BTN 有 12bb，SB 14bb，BB 16bb。BTN 拿 KQs 每次棄牌。換成 BTN 棄牌、輪到 SB，KQs 卻每次推到 14bb。兩個位置碼量都比 CO 深，對手推的牌也一樣，為什麼做法差這麼多？',
  evidence:['t11618-CO','f7965-CO','ft-7965-CO-BTN-RAI',...calls],
  sections:[
    {title:'同樣推 4bb，泡沫前 CO 的範圍強了多少？',paragraphs:[
      '先固定桌上碼量，只換 Chip EV 和泡沫期。KQs 對 CO 的全下範圍，估計單挑勝率從約 58% 掉到約 45%。只差兩個人進錢圈，CO 雖然是全桌最短，還是能放棄這手，等別桌有人出局。現在願意打光的牌也跟著變強。',
      'BTN 跟 4bb，如果後面都棄牌，底池有 10.5bb，算籌碼只需要約 38% 勝率。問題是跟注沒有結束行動。即使換成 Chip EV，22 對 CO 有約 47% 單挑勝率，實際算進兩個盲位以後，BTN 跟注比棄牌還少約 0.05bb。',
    ],range:range('CO 只剩 4bb，先看他兩次願意全下的牌',['f7965-CO','t11618-CO'],['Chip EV','剩 152 人'],'A7o')},
    {title:'BTN 要過兩個能讓自己出局的人，SB 只剩一個',paragraphs:[
      'BTN 面對 CO 的風險溢價約 2.3%，面對 SB 和 BB 卻都超過 16%。輪到 SB，不但已經繳了 0.5bb，後面也只剩 BB。直接加到 14bb，BB 得冒著只剩 2bb 的風險才能跟注。BB 棄牌，SB 超過 4bb 的部分會退回來。',
      '這桌 BTN 只繼續約 8.5%，SB 卻能繼續約 15%。KQs 在 BTN 棄牌、在 SB 直接推，AJo 在 BTN 幾乎每次平跟、到了 SB 幾乎每次推。第一步的差別先看後面還有幾個人，再看高張能不能把他們的跟注組合擋掉。',
    ],range:range('CO 推 4bb，輪到 BTN，或 BTN 棄牌後輪到 SB',[btn,sb],['BTN 12bb','SB 14bb'],'KQs')},
    {title:'BTN 的 88 平跟、JJ 推，QQ 怎麼又回到平跟？',explains:['bubble-isolation-pairs'],paragraphs:[
      'BTN 拿 88 對 CO 約有 54% 勝率，拿 JJ 約有 64%。手牌變強，從 88 約 95% 平跟，到 JJ 幾乎每次加到 12bb，很容易理解。可是再往上看，QQ 超過 99% 平跟，KK 和 AA 也都跟。差別出在哪裡？',
      '先把 CO 放在一旁，假設大盲拿的是 AQo。對上 JJ，A 和 Q 都是高張。對上 QQ，只剩 A 是高張，翻出一張 Q 還會讓 BTN 中暗三條。這對 JJ 和 QQ 怎麼選尺寸有什麼影響？',
    ],chart:evidence('bubble-isolation-pairs',2,'換成 88、JJ、QQ，遇到 AJo 和 AQo 時的攤牌勝率',
      '這裡單獨比較兩手牌，幫助判斷哪兩張高牌對自己的口袋對有威脅。整體打法還要算進 CO 和兩盲的範圍。')},
    {title:'BTN 拿 QQ，怎麼讓大盲的 AQo 願意打到 12bb？',paragraphs:[
      '固定 SB 棄牌。BTN 直接推 12bb，BB 的 AQo、KQs、99 都會棄牌。BTN 只跟 4bb，這三手卻每次都加到 12bb。BB 整體有約 9.4% 會再加注，只跟到 4bb 的牌還不到 0.2%。',
      '所以 BTN 拿 QQ 先跟，還有機會向這些牌拿價值。BB 加到 12bb，BTN 補最後 8bb，兩人各多放 8bb，形成 16bb 的邊池。就算 CO 贏了主池，只要打贏 BB，BTN 還能拿回 16bb。',
      '遇到 BB 加到 12bb，或是 SB 推 14bb、BB 棄牌，BTN 拿 QQ 都跟，88 卻都棄牌，保留 8bb。兩手一開始都平跟，遇到盲位再加注的打算完全不同。',
      '算進所有人的回應，BTN 拿 JJ 直接推比平跟多約 0.046 獎金 EV，QQ 平跟只多約 0.006，AA 平跟則多約 0.112。越不怕對手的高張，讓對手自己再加注就越有吸引力。',
    ],range:range('CO 推 4bb，SB 棄牌，比較 BTN 怎麼打會讓 BB 的 AQo 繼續',[over+'-F',btn+'-R12-F'],['BTN 跟 4bb','BTN 推 12bb'],'AQo')},
    {title:'SB 想讓 BB 棄牌，有必要特別練加到 8bb 嗎？',explains:['bubble-isolation-ace-king','bubble-isolation-raise-eight'],
      paragraphs:[
      'SB 拿 KQo，約九成平跟，另外約 5% 加到 8bb。按組合估算，BB 從約 88% 棄牌增加到約 96%。但 SB 所有手牌裡只有不到 0.4% 走這個尺寸，投入變大後，還會遇到 BB 推回來。',
      '再看 AKs。它有約七成平跟，讓 BB 出現在翻牌的機會多一些。兩張同花在多人池還能做最大的同花，跟注保留的價值比 AKo 高。AKs 平跟和直接推只差約 0.0025 GTOW EV。實戰先看懂平跟和隔離短碼各有什麼好處，再考慮要不要加入 8bb 這個很少用的尺寸。',
    ],chart:evidence('bubble-isolation-raise-eight',1,'SB 面對 CO 全下，平跟或加到 8bb，BB 估計有多常棄牌？',
      '只計入已知手牌和各行動的加權組數，兩條線面對的再加注風險不同。')},
  ],
  rule:'要不要隔離短碼，看後面還有幾個人能讓自己出局，以及多進來一家的高張對自己威脅多大。能先跟再棄的中等牌和願意誘發再加注的大對子，都可能出現在平跟範圍裡。',
});

const protect=lesson(unit,'bubble-isolation-last-eight',['bubble-isolation-blind-tens','bubble-isolation-button-queen','bubble-isolation-small-fives'],calls[0],'8s8d',{
  title:'BTN 跟了短碼的 4bb，盲位再推，要不要補最後 8bb？',
  intro:'千人賽剩 152 人，還差兩人出局就進錢圈。CO 4bb 全下，BTN 12bb 跟注。SB 14bb 推，BB 16bb 棄牌。BTN 拿 88 只要再補 8bb，就有機會贏 30bb。這次要先分清楚，哪一個底池要打贏 CO，哪一個底池只要打贏 SB。',
  evidence:[btn],
  sections:[
    {title:'SB 拿 TT，為什麼看到 BTN 平跟反而棄牌？',paragraphs:[
      'CO 推 4bb，BTN 棄牌，SB 拿 TT 每次全下。BTN 如果平跟，SB 的 TT 卻幾乎每次都棄牌。因為 BTN 會把 AA、KK 各六組和接近六組 QQ 留在平跟。拿 TT 一組都沒擋到，算進 CO 的全下和撞牌後，這批大對子占 BTN 平跟範圍約 31%。',
      '換到 SB 拿 AQo，AA 和 QQ 都各少三組，這批大對子的占比降到約 25%。BTN 平跟以後，SB 推的比例從約 7% 降到約 4.6%。AQo 幾乎每次推，TT 卻每次棄牌。',
    ],range:range('SB 面對 CO 的 4bb，先看 TT，再看 AQo',[sb,over],['BTN 棄牌','BTN 平跟'],'TT')},
    {title:'BTN 跟下去，有三種主要結果',paragraphs:[
      'SB 推 14bb，BB 棄牌，BTN 最多只能再放 8bb。SB 多出的 2bb 退回。三人各出 4bb，加上前注和棄牌的大盲，主池 14bb。SB 和 BTN 各再出 8bb，邊池 16bb。',
      '先忽略平分。打贏兩家，BTN 拿 30bb。輸給 CO 但贏 SB，還能拿到 16bb。只要輸給 SB，兩池都拿不到，直接出局。棄牌則保留 8bb。把 8 除以 30 得到 26.7%，並不能告訴你要有多少機會打贏三人底池。',
      '實際看 SB 再推的範圍，BTN 拿 88、99 和 AJo 都要放棄。QQ 可以跟。前一步選平跟，正好讓這些牌在遇到強範圍時有不同的後續選擇。',
    ],range:range('BTN 跟 4bb 後，面對兩個盲位分別推回來',calls,['SB 推，BB 棄','SB 棄，BB 推'],'88',1)},
    {title:'換成 BB 推，仍然補 8bb，AQ 為什麼能多跟？',explains:['bubble-isolation-button-queen'],paragraphs:[
      'SB 推時，身後的 BB 還能跟注。換成 SB 棄牌、BB 推到 12bb，只有 BTN 還能跟。這次少了半個大盲的死錢，主池是 13.5bb，邊池仍是 16bb。扣掉 BTN 的 AQo 後，SB 的全下範圍裡 QQ 以上和 AK 約占 56%，BB 卻只占 23%。BB 還有約 18% 是 AJo 或 KQo，兩手都被 AQo 壓制。',
      '所以 AQo 遇到 SB 推每次棄牌，面對 BB 推有約 28% 跟。不過 AQo 面對 BB 推，跟注 EV 仍比棄牌低約 0.030 GTOW EV。可以記住兩個盲位的差別，不必把 28% 當成必須照做的比例。AQs 面對 BB 推每次跟，但第一步只有約 0.03 組會平跟，遠少於 AQo 的 7.6 組。',
    ],chart:evidence('bubble-isolation-button-queen',4,'BTN 已經跟了 4bb，最後跟注比棄牌多多少獎金 EV？',
      '單位為 GTOW EV。AQo 面對 BB 推接近邊界，面對 SB 推時繼續的代價明顯大得多。')},
    {title:'SB 自己先加到 8bb，也不代表就要跟到底',paragraphs:[
      '改成 CO 推，BTN 棄牌，SB 拿 55 可以先跟 4bb，也可以偶爾加到 8bb。BB 再推，兩種情況都是主池 13bb、邊池 20bb，差別是 SB 還要補 10bb 或 6bb。',
      '加到 8bb 確實讓最後的價格便宜不少，可是 BB 願意再推的牌也更強。55 對 BB 這兩段全下的估計勝率從約 44% 變成 34%。即使只差 6bb，跟注還是比棄牌少約 0.9 GTOW EV。',
    ],range:range('SB 先跟注或先加注，BB 都推到 14bb',[sb+'-C-R14',sb+'-R8-R14'],['先跟 4bb','先加到 8bb'],'55')},
  ],
  rule:'有短碼先全下，跟注之前把主池、邊池分開。先比誰能贏邊池，再看贏主池還要過誰。遇到再推，對手身後還有沒有其他人能跟注，常常比還要補多少更能解釋他的牌力。',
});

const closing=lesson(unit,'bubble-covered-six',['bubble-covered-price'],bb,'6s5s',{
  title:'BB 最後一個決定，為什麼不能把前面六家的棄牌當作沒發生？',
  intro:'千人賽剩 152 人，CO 4bb 全下，BTN 和 SB 棄牌。BB 16bb 只要再補 3bb。只拿 CO 的全下範圍來算，65s 約有 36% 勝率，K9o 約 35%。結果 K9o 跟注，65s 卻幾乎每次棄牌。這次要找的差異藏在前面六家的棄牌裡。',
  evidence:['t11618-CO','t11618-UTG','t11618-HJ',btn,sb],
  sections:[
    {title:'BB 補 3bb 就能攤牌，先算打平需要多少勝率',paragraphs:[
      'CO 有 4bb，SB 棄掉 0.5bb，全桌前注合計 1bb。BB 跟到 4bb，最後底池是 9.5bb。補 3bb 的籌碼打平點約 31.6%，跟輸還有 12bb。這桌 BB 對 CO 的風險溢價約 1.37%，是兩家各投相同籌碼時的比較。這手 BB 多冒 3bb 的風險，贏了卻比棄牌多拿 6.5bb，不能直接把 1.37% 加在 31.6% 上。',
      '要找跟注的界線，先看原解裡哪些牌跟注和棄牌幾乎打平。98o 和 T8o 都有時跟、有時棄。再比 K9o 和同花連張，K9o、76s 都跟，65s 卻幾乎都棄。光看兩家攤牌，65s 好像比 K9o 更值得跟。要解釋這一小段，不能只考慮還在底池裡的人。',
    ],range:range('BB 面對 CO 4bb 全下，沿著同花連張找出跟注邊界',[bb],['剩 152 人'],'65s')},
    {title:'六家棄牌，哪一些牌比較可能已經不在牌堆裡？',paragraphs:[
      'UTG 拿到 AA 會開池，拿到 65o 多半棄牌。看到他棄牌，不能確定他拿了哪兩張，但他拿小牌的機會提高了。從 UTG 到 HJ 已經四個人棄牌，這些資訊會一起改變剩下的手牌和公共牌分布。',
      '按每個位置拿到不同牌的棄牌頻率重新加權。只算前四家，65s 的估計勝率就從 35.8% 降到 33.5%，K9o 還有 34.4%。BTN 和 SB 面對 CO 全下後也棄牌，再按他們面對全下的策略加權，最後是 33.0% 和 34.1%。',
    ],chart:evidence('bubble-covered-six',1,'同一手牌，逐步加入已經知道的棄牌資訊',
      '每手牌採 128 批、每批八萬次加權抽樣。計入六家棄牌後的抽樣誤差約 ±0.007%，沒有涵蓋模型假設的誤差。')},
    {title:'對 65s 影響最大的是接下來的五張公共牌',explains:['bubble-covered-six'],paragraphs:[
      '把影響分開。先調整 CO 拿到各種牌的機會，65s 的勝率反而多約 0.35%。再把剩下來能發到公共牌的牌一起算進去，少了約 3.21%。65s 要中對、做順，都很需要附近的小牌。',
      'K9o 的變化小得多，公共牌這部分只少約 0.05%。這就是為什麼看到前面很多人棄牌時，低張同花連張和帶一張高牌的牌，不能一律加減相同的勝率。',
    ],chart:evidence('bubble-covered-six',2,'從只看兩家到計入六家棄牌，勝率各改變多少？',
      '先重算 CO 的手牌組成，再計算剩餘公共牌的影響。兩項合起來是圖中兩個端點的差。')},
    {title:'都在 33% 附近，哪些牌值得跟？',explains:['bubble-covered-price'],paragraphs:[
      '65s、54s、98o、T8o 加權後都在 33% 附近。再看跟注和棄牌的差，98o 和 T8o 一負一正，差距卻都不到 0.001 GTOW EV。再往上到 76s，跟注才有比較明顯的好處。',
      '還有平分底池。BB 平分後有 16.75bb，剛好介於輸掉的 12bb 和獨贏的 21.5bb 中間。籌碼在正中間，獎金價值卻不必剛好在中間。用一個四捨五入後的勝率，很難替這幾手排出精準順序。',
    ],chart:evidence('bubble-covered-price',2,'BB 面對 4bb 全下，跟注比棄牌多多少獎金 EV？',
      '單位為 GTOW EV。極小的正負差可能受收斂誤差影響。')},
  ],
  rule:'八人桌一路棄到最後幾個位置，前面的棄牌也提供資訊。小連張靠低牌中對或做順。接近跟注邊界時，只算兩家可能高估它的攤牌勝率。不要把這一桌的修正幅度照搬到其他桌。',
});

export const isolation=[first,protect,closing];
