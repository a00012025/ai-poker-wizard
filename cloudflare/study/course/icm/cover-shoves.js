import {evidence,handsTable,lesson,range,replyCounts} from './comparison.js';

const unit='core-icm-rfi';
const smallBB=['ai20-UTG+1','ai20-LJ'];
const largeBB=['t11618-UTG+1','t11618-LJ'];
const lowResponse=['br-ai20-UTG+1-R2-F-F-F-F-F','br-ai20-LJ-R2-F-F-F-F'];
const highResponse=['bub-11618-UTG+1-BB-R2','bub-11618-LJ-BB-R2'];

const early=lesson(unit,'bubble-early-switch',['bubble-early-sixes','bubble-early-deuce'],'ai20-UTG+1','6s6d',{
  title:'大盲只剩 4bb，前位該多開哪些牌？從 66 和小 A 看起',
  intro:'千人賽剩 152 人，UTG+1 有 18bb、LJ 有 22bb。兩個位置都蓋住 4bb 的大盲，拿到 66，前者只有約三分之一開池，後者卻每次都開。只往後移一個位置，身後少了一個人，自己的碼量也多了 4bb。還有一件事容易被忽略。這個大盲會拿什麼跟你看翻牌？',
  evidence:[...highResponse],
  sections:[
    {title:'同一位大盲，面對不同開池者留下的牌差很多',paragraphs:[
      'UTG+1 開到 2bb，後面一路棄到 BB，BB 只平跟約 4%，再推約 8%。把平跟範圍放大看，66、77、88、99 都在裡面，55 卻不跟。拿著 66 的時候，這四手裡有三手都是比自己大的對子，另外一手也只剩一種組合。',
      '改成 LJ 開到 2bb，BB 平跟約 8%，剛才不跟的 55、A7o、KQo 幾乎都跟了。66 碰到 55 有很大的優勢，對 A7o、KQo 也常常能靠原來的對子贏。能不能向更差的牌拿價值，和這段平跟範圍有很大的關係。',
    ],range:range('BB 4bb 面對最小加注，先看平跟的口袋對',lowResponse,['UTG+1 開','LJ 開'],'77')},
    {title:'平跟的牌，還可能比再推更難打',explains:['bubble-early-sixes'],paragraphs:[
      'UTG+1 的 66 對 BB 平跟範圍估計只有 38% equity，對全下範圍反而有 44%。換成 LJ 的 66，對 BB 平跟就回到約 51%。這裡只估翻前一路攤牌能分到多少底池，沒有假設平跟後兩人一定會打光。',
      '回到 UTG+1，再把自己的牌從 66 換成 77、88。對上同一段平跟，估計 equity 從 38% 升到 47%，再升到 56%。對上再推，三手卻都在 44% 到 45% 附近。中對往上移一格的價值，剛好集中在對手只補 1bb 的那條路。',
      '所以原解裡 UTG+1 拿 66 開到 2bb 只比棄牌多 0.00008 GTOW EV，LJ 卻多約 0.042。除了後面玩家人數不同，連走到最後這一位，兩手牌的處境也還不一樣。',
    ],chart:evidence('bubble-early-sixes',1,'UTG+1 開池，對上 4bb 大盲的平跟和全下，各有多少估計 equity？',
      '每兩列比較同一手口袋對。已按大盲在兩段範圍的出現頻率加權。')},
    {title:'小 A 的優點，先從那些不會跟的牌找',paragraphs:[
      'LJ 的開池範圍連 A2o 都有。看大盲的回應，A3o 到 A6o 全部棄牌，A7o、A8o 才開始跟。小 A 一方面會擋住部分大 A，另一方面也有機會直接打掉踢腳更大的 A。這兩件事對 A2o 都有幫助。',
      '同一桌 UTG+1 的 A7o 只開約 48%，Q9s 幾乎全棄。扣掉手上的牌，拿 A7o 估計會碰到 BB 推 4bb 的機會約 6.5%，拿 Q9s 約 7.5%。被推時 Q9s 的估計 equity 卻比較高。能少遇到全下，和遇到全下能有多少勝率，要分開考慮。',
    ],range:range('BB 剩 4bb，UTG+1 和 LJ 的開池範圍',smallBB,['UTG+1 18bb','LJ 22bb'],'A7o')},
    {title:'把 4bb 換到 CO，BB 變成 16bb',explains:['bubble-early-switch','bubble-early-deuce'],
      paragraphs:[
      '另一桌 UTG+1、LJ 碼量都沒變，但 4bb 換到 CO，BB 變成 16bb，HJ 也從 24bb 變成 50bb。LJ 仍能蓋住 BB，輸了卻只剩 6bb。HJ 跟 LJ 打光要承擔的風險溢價，從約 8.1% 降到 2.2%。LJ 如果只顧著大盲，還可能漏掉身後能讓自己出局的 HJ。',
      '看 LJ 的不同花 A。A2o 全棄、A3o 只開約 8%，A4o 和 A5o 還是全開。BB 拿 A4o、A5o 時分別約 13%、22% 會加到 5bb。LJ 手裡若有那張 4 或 5，也會減少一部分這類 3bet。',
      'UTG+1 的總開池只從 20.7% 變成 19.7%，Q9s 卻從幾乎不開變成約 93% 會開，A7o 反過來只剩約 3%。大盲這次對 UTG+1 能平跟約 26%。輪到大盲行動時，Q9s 更有機會帶著位置看翻牌。要注意這兩手本來都很接近開池邊界，調整方向比確切比例重要。',
    ],range:range('BB 變成 16bb，再看兩個前位的手牌',largeBB,['UTG+1 18bb','LJ 22bb'],'Q9s')},
  ],
  rule:'只剩幾個大盲的玩家也可能把中對集中在平跟。開池前先看他願不願意帶著更小的對子和較弱的高牌進來。大盲從 4bb 換成 16bb，還要看他會不會用小尺寸 3bet，以及自己跟他打光輸掉後還剩多少。',
});

const hijackSmall='br-ai20-UTG-R2-F-F',hijackLarge='br-ai20-UTG-R24-F-F';
const earlyBig=lesson(unit,'bubble-early-aces',['bubble-early-jack','bubble-early-ajo'],'ai20-UTG','KsJs',{
  title:'UTG 50bb 偶爾加到 24bb，為什麼裡面有 KJs 卻沒有 AA？',
  intro:'千人賽剩 152 人。UTG 50bb，身後最深的是 HJ 24bb，BB 只剩 4bb。這桌 UTG 可以開約 35%，絕大多數開到 2bb，只有 1.5% 直接加到 24bb。這一小段範圍很值得看，因為它不是從最強的牌一路往下排。',
  evidence:['br-ai20-UTG-R24-F-F-F-F-F-F','br-ai20-UTG-R2-F-F-F-F-F-F'],
  sections:[
    {title:'先算 AA 直接加到 24bb，少賺在哪裡',explains:['bubble-early-aces'],paragraphs:[
      'UTG 拿 AA 開到 2bb，比直接加到 24bb 多約 0.68 GTOW EV。換成 KK，也多約 0.53。這兩手其實都很願意打光，問題是其他人有多常願意跟你打光。',
      '先看最有能力把底池造大的 HJ。UTG+1、LJ 棄牌，扣掉你手上的 AA，估計 HJ 面對 2bb 約 3.4% 平跟、5.2% 加到 5bb，另有 1.5% 直接推。如果你直接加到 24bb，HJ 只剩約 3.7% 跟注。',
      '用 KQo 來看，HJ 面對 24bb 全部棄牌。只要把開池尺寸改成 2bb，十二組裡有約四組平跟，另外八組會加到 5bb。再看 KJs 和 QJs，兩手加起來還有約 5.3 組會自己推 24bb。拿 AA 時，這些都是你想遇到的回應。',
      '再看 BB。假設前面都棄牌，拿 AA 時估計 BB 面對 2bb 會繼續約 17%，面對 24bb 也有約 13%。這一家的差距小多了，而且最多只能跟到 4bb。想讓 AA 賺得更多，別只看最常跟注的人，還要看是誰能跟你打最大的底池。',
    ],range:range('HJ 24bb 面對 UTG 兩種尺寸，先看哪些牌能再加注',[hijackSmall,hijackLarge],['開到 2bb','加到 24bb'],'KJs',1),
      comparison:replyCounts('UTG 拿 AA，HJ 願意用幾組牌跟注或 3bet？','AA',['KQo','KJs','QJs','88'],
        [['跟 2bb',hijackSmall,'C'],['加到 5bb',hijackSmall,'R5'],['推 24bb',hijackSmall,'R24'],['跟 24bb',hijackLarge,'C']],
        '前三欄是 UTG 開到 2bb，最後一欄是 UTG 加到 24bb。兩邊都假設 UTG+1 和 LJ 已經棄牌，後面四家還沒行動。',2)},
    {title:'KJs 和 QJs 加到 24bb，可以打掉 HJ 的 AQo',paragraphs:[
      'UTG 這段 24bb 裡，KJs、QJs 各四組，55 約 4.7 組，A5s 約 3.5 組。KQs 卻只有約 0.17 組。這裡有些中等牌力的牌，遇到再推很難跟，自己先加到對手的有效籌碼卻能讓不少更好的牌棄掉。',
      '例如 HJ 拿 AQo，對 2bb 約 55% 會推到 24bb。面對 UTG 直接加到 24bb，AQo 卻全部棄牌。UTG 拿 KJs 或 QJs，能直接打掉領先自己的 A high，又不用面對後續決定，收益很實際。',
      'KQs 對上 BB 跟注全下的範圍，估計 equity 還比 KJs 高約 3%。可是加到 24bb 相對於開到 2bb，KJs 多約 0.012 GTOW EV，KQs 反而少約 0.0004。拿 KQs 開到 2bb，翻後還有機會向踢腳較小的 Kx 和 Qx 拿價值。直接推會放棄這些機會。',
    ],range:range('固定前位，UTG 能不能蓋住 HJ？',['ai20-UTG','t11618-UTG'],['UTG 50bb','UTG 24bb'],'KJs')},
    {title:'換到 HJ，為什麼 AJo 竟然比 AQo 更常跟？',explains:['bubble-early-ajo'],paragraphs:[
      '從剛才的 KJs 和 QJs 就能看出差別。AJo 對 KJs 約有 70% equity，AQo 對 KJs 卻只有約 59%。因為 J 出現的時候，AJo 和 KJs 都會中對，而且 AJo 踢腳更大。AQo 沒有這個優勢。對 QJs，這兩手約有 69% equity。',
      '照 UTG 實際加到 24bb 的組合加權，AJo 對整段範圍約 60.6%，AQo 約 59.9%。這裡只估單挑，後面還有人能跟，也要承擔出局風險。原解 AQo 全棄，AJo 跟約三成，但跟注 EV 還比棄牌低約 0.012。這手接近邊界，可能有收斂誤差。AQo 跟注卻低約 0.197，差距明顯大得多。',
    ],chart:evidence('bubble-early-ajo',3,'HJ 面對 24bb，跟注相對於棄牌的獎金 EV',
      '正值代表跟注較好。AJs、AQs 多了同花潛力，兩手都願意跟。')},
    {title:'換 UTG 只剩 24bb、HJ 有 50bb，KJs 還值得推嗎？',paragraphs:[
      '另一桌 UTG 剩 24bb，HJ 變成 50bb，BB 則有 16bb。UTG 對 HJ 打光的風險溢價從約 2.4% 升到 13.2%。UTG 的 24bb 這時有機會全部輸光，對手卻能留下 26bb。',
      'UTG 幾乎不再用 24bb 這個尺寸，KJs、QJs、55 和 KQs 直接推都比最小加注少超過 0.55 GTOW EV。這次 UTG 要承擔出局風險，直接推很難再像剛才那樣打掉 HJ 的強牌。前面比較 AJo 和 AQo 的前提也跟著變了。',
    ],chart:evidence('bubble-early-jack',4,'UTG 只剩 24bb，直接推比開到 2bb 多多少？',
      '第二桌後面有 50bb 的 HJ，這一推可能讓自己出局。')},
  ],
  rule:'看到很窄的全下範圍，先數最強牌有沒有留在最小加注，再找直接加到有效籌碼能打掉哪些 3bet。跟注時也要照這段範圍重新比較踢腳，別直接沿用面對一般開池時的牌力順序。',
});

const lateBig=lesson(unit,'bubble-early-eight',['bubble-early-queen'],'t11618-HJ','8s7s',{
  title:'身後最深都是 16bb，為什麼 HJ 的 87s 和 KQs 正好交換開池尺寸？',
  intro:'千人賽剩 152 人，前面棄到 HJ。第一桌 HJ 有 24bb，後面是 16、12、14、4bb。第二桌 HJ 有 50bb，後面是 4、12、14、16bb。兩桌都能用 16bb 讓後面每個人面對全下。可是第一桌 87s 每次都開到 2bb，第二桌卻每次都推。',
  evidence:['br-ai20-HJ-R2-F-F-F','br-ai20-HJ-R16-F-F-F','as20-HJ','f7965-HJ'],
  sections:[
    {title:'身後沒有人能讓你出局，打光輸了還剩多少？',paragraphs:[
      '第一桌打輸最大的底池，HJ 從 24bb 變成 8bb。第二桌輸了還有 34bb。前者少掉三分之二的籌碼，接下來就比原本的 BTN 和 SB 都短。後者輸完仍然有很多機會施壓。能不能被淘汰，只是判斷風險的第一步。',
      '打 Chip EV，兩桌 HJ 都玩約 25% 的牌。進到泡沫前，第一桌變成約 49%，第二桌約 62%。加到 16bb 的部分也從約 13% 增到 22%。除了自己更深，第二桌 16bb 的對手坐在盲位，這也會改變最小加注有多好用。',
    ],range:range('兩桌都蓋住四家，HJ 會把哪些牌加到 16bb？',['ai20-HJ','t11618-HJ'],['24bb 對 BB 4','50bb 對 BB 16'],'87s')},
    {title:'原本能推回來的 44 和 66，現在都得棄牌',paragraphs:[
      '第二桌 HJ 開到 2bb，CO、BTN、SB 都棄牌，BB 16bb 拿 44 每次都推，66 也有約 22% 會推。換成 HJ 直接加到 16bb，這兩手全部棄牌。77 則不一樣，對 2bb 常常會推，面對 16bb 也都跟。',
      '拿 87s 直接打掉 44、66，有多大好處？每組對戰各模擬 25 萬次，87s 對 44 約有 51% equity，對 66 約有 49%，兩邊都接近五五開。直接贏下底池，就不用跟這些對子拚攤牌。對 BB 願意跟 16bb 的那段範圍，87s 估計只有約 34% equity，還比碰到 BB 主動再推時低約 8%。',
      '同一區的 76s、65s、54s 也從來不加到 16bb，變成每次都用這個尺寸。87s 在第二桌直接加到 16bb 比棄牌多約 0.083 GTOW EV，最小加注只多約 0.052。加注後讓對手直接棄牌的收益，值得放棄部分看翻牌的機會。',
    ],range:range('第二桌 BB 16bb，能再推和只能跟注時各拿哪些牌？',['bub-11618-HJ-BB-R2','bub-11618-HJ-BB-R16'],['HJ 2bb','HJ 16bb'],'44')},
    {title:'同一桌的 KQs，卻有很好的理由讓 BB 跟',paragraphs:[
      'BB 面對最小加注約 42% 平跟，KJs 就在這一段裡面。拿 KQs 讓 KJs 平跟，中 K 時有機會向更差的踢腳拿價值。加到 16bb 會把 KJs 打掉，留下比較多 AJo、AQo 這些 KQs 原本就落後的牌。',
      'KQs 對 BB 平跟範圍估計有約 64% equity，對 BB 跟注全下的範圍只剩約 40%。KQo 也有類似的差距，卻少了同花潛力。看兩個尺寸的 EV，KQs 最小加注多約 0.0085，KQo 則是加到 16bb 多約 0.005 GTOW EV。兩手選擇相反，代價其實都不大。',
    ],chart:evidence('bubble-early-queen',6,'第二桌只剩大盲跟注，HJ 對兩種跟注範圍的估計 equity',
      '對手跟 2bb 後還要打翻牌。這裡比較範圍強弱，沒有把攤牌 equity 直接當成收益。')},
    {title:'更小的同花 Q 也能用這個方式檢查',explains:['bubble-early-queen'],paragraphs:[
      'Q2s 對 BB 平跟範圍估計只有約 45% equity。即使兩家都中 Q，你的踢腳也常常是落後的那一邊。和 KQs 相比，讓 BB 便宜看翻牌的好處小得多。第二桌 Q2s 直接加到 16bb，第一桌則只開到 2bb。',
      '回到第一桌，87s 加到 16bb 比棄牌多約 0.003 GTOW EV，最小加注卻比棄牌多約 0.013。即使對手全都比你短，推有賺，也還得看看平常的開池打法能不能賺更多。',
    ],comparison:handsTable('同樣加到 16bb，兩桌分別有多常用這個尺寸？',['ai20-HJ','t11618-HJ'],['HJ 24bb','HJ 50bb'],
      ['87s','76s','KQs','KQo','QJs','Q2s'],'jam','16bb 是後面玩家中最大的碼量，HJ 自己至少還有 8bb。')},
  ],
  rule:'大碼偷盲，先估計加到有效籌碼能打掉幾手本來會推回來的牌，再想最小加注會留下多少被你壓制的平跟。前者幫助同花連張，後者能讓 KQs 這類牌即使有能力施壓，也願意把底池留小。',
});

export const coverShoves=[early,earlyBig,lateBig];
