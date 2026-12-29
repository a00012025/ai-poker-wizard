import {dealReport,grid,exhibit,defence} from './evidence.js';
import {comparison} from '../../lesson-comparison.js';
import {madeCategory} from '../../runout.js';
import nodes from '../../data.js';
import {fixedReply,replyMass} from '../../content/turn/turn-responses.js';

const tinyBoat='f40-hj-bb-KhThTd-X-vs-R3p55';

export const fourblind={
  id:'sb-four-ace-ten',unit:'core-fourbet',sources:[
    'sb-four-jacks','ring-four-royal','ring-four-weaker-king','ring-four-last-six',
    'reraise-depth-bb-eights','reraise-depth-bb-lead','ring-four-two-kickers','ring-four-queen-river',
    'ring-four-missing-hijack','flop-four-pairs','ring-four-fives','ring-four-trapped-ten',
    'ring-four-last-king','same-board-red-jack','same-board-fold-a-boat','report-four-lead',
  ],
  title:'盲位跟了 4bet，怎麼判斷哪幾張高牌對自己有利？',
  intro:'80bb，CO 開到 2.3bb，小盲拿 JJ 加到 10.3bb，再跟到 22bb。翻出 T42 是超對，Q43 呢？先站在 CO 想想，拿 AQo 會不會做 4bet？',
  ...dealReport({depth:80,pot:'4bet',opener:'CO',defender:'SB'},{hero:'SB',board:'Th4d2c'}),
  nodeIds:['d80-CO-SB-4','d80-CO-SB-3'],focus:'JJ',holding:'JsJc',
  sections:[
    {title:'CO 留著 AQo 跟注，反而會用 ATo 加到 22bb',explains:['sb-four-ace-ten'],paragraphs:[
      'CO 拿 AQo 全部跟注，拿 ATo 卻有約一成加到 22bb。兩手都能擋掉小盲三組會全下的 AKo。AQo 還能擋 QQ，怎麼反而沒有用來 4bet？',
      'AQo 平跟有 2.77bb 的 EV，4bet 只有 2.62bb。平跟能留下小盲較弱的 Ax 和 Qx，自己翻後又有位置。ATo 跟注和加注卻都只比棄牌好不到 0.01bb，差距可能來自收斂誤差。4bet 同樣有阻擋效應，AQo 放棄平跟要犧牲更多 EV。',
    ],range:grid('跟注和 4bet 怎麼分配？把 CO 換成 HJ 再看一次','AQo',{'CO 對小盲':'d80-CO-SB-3','HJ 對小盲':'d80-HJ-SB-3'}),
    chart:exhibit('sb-four-ace-ten',1,'固定 CO 面對小盲的 10.3bb，比較兩手牌各自的跟注和 4bet。',1)},
    {title:'小盲的 JJ 遇到 Q，真正要怕的是哪個位置？',explains:['sb-four-jacks','report-four-lead'],paragraphs:[
      'CO 在 Q43 用 KQo、Q9s、Q8s 中頂對，加起來約 0.6 組。T42 光 ATo 就有 12 × 9.5% × 3/4，約 0.86 組。AT 落後 JJ，卻多了補兩對和三條的機會。',
      '小盲的黑色 JJ 對 CO，在兩張翻牌都有約 49% 到 50% equity。換 HJ，AQo 約一成會加到 21.3bb，Q43 上的頂對占比從 CO 的 7% 變成 15%。這次 JJ 遇到 Q 的勝率比遇到 T 低約 7%。',
    ],chart:exhibit('sb-four-jacks',1,'固定小盲的黑色 JJ，對上各自做 4bet 的範圍。這裡比較的是攤牌勝率，還沒有指定翻牌尺寸。',0,'小盲 JJ 的 equity，換一個對手再看 Q 和 T')},
    {title:'輪到大盲先動，哪一張高牌會多出一批頂對？',explains:['ring-four-royal','ring-four-weaker-king','ring-four-last-six'],paragraphs:[
      '60bb，UTG+1 開池，大盲 3bet 到 10.3bb 再跟到 20.7bb。K❤️9🔷4☘️，光 KTs 就有 1.37 組，加上 KJs、AKo，約 19% 的範圍有頂對。Q❤️9🔷4☘️ 卻只剩少數 AQo，因為 QTs 和 QJs 面對 4bet 已經全棄。',
      '大盲在 K94 彩虹面約 56% 領打，Q94 彩虹面全部過牌。不過 K♠️T♠️ 贏不了對方任何頂對，還是得靠 QQ、JJ 跟注。再把 4☘️ 換成 4❤️，領打就掉到約 6%。頂對的多寡能提醒你留意這張高牌，還不能直接決定下注頻率。',
      '100bb，LJ 加到 24bb，大盲跟。866 和 K66 都只有大盲能拿到 6，領打卻從約 59% 變成 0.1%。K 讓 LJ 的 KK 有葫蘆，也讓大盲的 5.61 組 QQ 都不再是超對。能領打保護的對子少了。',
      '80bb，小盲跟 HJ 到 21.3bb，A❤️Q❤️J🔷 拿 KT 是最大順。對手拿黑色 AA，轉牌 J 讓他補成葫蘆。若自己拿 K❤️T❤️，唯一能讓你從六成多勝率跳到全贏的，偏偏就是 J❤️。',
    ],range:grid('哪些同花高牌先做了 3bet，遇到 4bet 又放棄？','QJs',{'大盲對開池':'c60-BB-UTG+1','大盲對 4bet':'br-c60-BB-UTG+1-R10.3-R20.7'}),
    chart:exhibit('ring-four-weaker-king',5,'同一組 K 或 Q 高的牌面，平均值會掩蓋 K94 彩虹面這個例外。',1,'大盲先下注的頻率')},
    {title:'同一手 KQ，更想看到 K 還是 Q？',explains:['reraise-depth-bb-eights','reraise-depth-bb-lead','ring-four-two-kickers','ring-four-queen-river'],paragraphs:[
      '80bb，CO 開池，大盲拿 K♠️Q♠️ 加到 10.2bb，跟到 22bb。Q❤️7❤️2🔷，CO 的 AQo 約 5.5% 用這個尺寸，AQs 都平跟。扣掉兩張 Q，六組 AQo 乘上 5.5%，只剩 0.33 組。K❤️7❤️2🔷 卻有約 1.52 組 AK 會壓制你。',
      '100bb，改成 BTN 開池，大盲拿 A♠️Q♠️ 加到 11.5bb，翻出 A❤️9🔷8☘️。BTN 只跟，AK 約 0.66 組。BTN 加到 24bb、大盲跟，AK 就有 4.31 組，AQ 的 equity 從約 81% 降到 72%。',
      '若在 BTN 拿 JJ，反而想見到 K96。大盲拿 AK 面對 24bb 從來不跟，Q96 只算 AQ 就有 10.63 組。換 K96，JJ 遇到頂對的機會從 25% 掉到 11%。同一手 AK，要看是哪家加注、哪家跟注。',
      'HJ 加到 24bb，大盲的 J♠️T♠️ 跟，對上 K☘️J🔷。T85 轉河發 9、Q，Q 高順輸給 K 高順。J85 同樣發 9、Q，對手湊不成順子，大盲卻能靠 T 反超。',
    ],chart:exhibit('reraise-depth-bb-lead',2,'100bb，固定 BTN 拿 J♠️J☘️。大盲剩下的頂對更難追，但遇到的機會少了一半。',2)},
    {title:'有些尺寸只用一手牌，遇到時能推論到什麼程度？',explains:['ring-four-missing-hijack'],paragraphs:[
      '40bb，HJ 面對大盲 9.3bb，只用 KK 加到 17bb，連 KK 也只有 5% 這樣打。跟注和全下的 EV 差不到 0.02bb。HJ 整體只有 0.08% 用 17bb，大盲的 K🔷T☘️ 跟注比棄牌少 0.34bb，兩邊真的打到翻牌的情況非常少見。',
      '60bb，LJ 面對大盲的 10.3bb 可以加到 20.1bb。換 HJ，4bet 卻全部直接推。HJ 拿 KK 跟到 10.3bb，看見的 A95 還是 3bet 底池。',
    ],range:grid('先看 HJ 拿 KK 會不會加到 17bb，再看大盲拿 KTo 的回應','KK',{'HJ 對 3bet':'br-c40-BB-HJ-R9.3','BB 對 4bet':'br-c40-BB-HJ-R9.3-R17'})},
    {title:'大盲拿 KT 已經有葫蘆，面對一成池還不夠跟？',explains:['flop-four-pairs','ring-four-fives','ring-four-trapped-ten','ring-four-last-king','same-board-red-jack','same-board-fold-a-boat'],paragraphs:[
      '回到 40bb。K❤️T❤️T🔷，大盲過牌，HJ 打 3.55bb。大盲的 K🔷T☘️ 已經是葫蘆，對面卻只剩 K♠️K☘️。轉牌或河牌得補 T♠️ 才能贏，只有 4.44% 勝率，連直接攤牌需要的 8.33% 都不到，跟注比棄牌少 2.15bb。',
      '最希望碰到的 AA 都跟 9.3bb，AK 全部推 40bb。少了這兩手，才有這個棄牌的理由。若轉牌 Q❤️，拿 A♠️J❤️ 追 KK 也只剩 9❤️、A❤️ 能補同花順。改拿 A❤️J♠️，只剩 J❤️。',
      '60bb，BTN 面對大盲的 10.3bb，只有 0.0065% 加到 20bb，都是 QQ 和 AKs。A❤️K🔷K☘️，大盲拿 K♠️Q♠️，最後一張 K❤️ 只能配 A❤️ 組 AKs，偏偏 A❤️ 在桌上。對面只剩 QQ。自己若拿 K❤️Q❤️，卻還有 A♠️K♠️ 會贏你。',
      '80bb，LJ 拿 K♠️Q☘️ 加到 22bb，小盲跟。Q❤️Q🔷6❤️ 剩下的 Q♠️ 要配 K♠️ 才是同花 KQ。小盲 KQo 全棄，K♠️ 在手上，於是他一組 KQ 都沒有。CO 加到 21bb、BTN 跟，BTN 卻保留三組 KQo。',
      '反過來，UTG 加到 21.2bb，小盲跟，5❤️5🔷5☘️ 拿 6♠️5♠️ 或 A♠️5♠️ 都有四條。後者擋掉一半 AA。想讓對手拿葫蘆跟注，手上這張 A 反而多餘。',
    ],range:grid('KTT 上 HJ 打一成池，大盲拿 KTo 能不能跟？','KTo',{'BB 防守':tinyBoat}),
    chart:exhibit('same-board-fold-a-boat',3,'只要 HJ 仍是 KK，換掉 K 的花色，兩種 KT 都只剩一張 T 可以贏。',1)},
  ],
  rule:'先查對方會用哪些高牌做 4bet，再看發出 K 或 Q，頂對會多在哪一家。翻前範圍越窄，越要核對尺寸。對手若會拿 AA、AK 加到 17bb，KTT 棄葫蘆的推論就得重算。',
};


const aceSixTwo={'BTN 對 CO':'f80-co-btn-Ad6s2h-B','小盲對 LJ':'f80-lj-sb-Ad6s2h-B'};
const aceSixFour={'BTN 對 CO':'f80-co-btn-Ah6d4h-vs-R4p45','小盲對 LJ':'f80-lj-sb-Ah6d4h-X-vs-R4p6'};

export const foursize={
  id:'deep-reply-kings',unit:'core-fourbet',sources:[
    'four-range','four-ace','flop-four-aces','deep-reply-second-barrel','priced-four-lead-or-check',
    'priced-four-two-jacks','priced-four-under-the-ace','priced-four-six-hearts','postrange-jacks',
  ],
  title:'80bb 的 4bet 底池，A 高面打一成池，為什麼 JJ 在小盲常棄牌？',
  intro:'A🔷6♠️2❤️，對手打一成池。你手上拿 JJ，跟注只需要約 8.3% 勝率就能打平，前提是這一注跟完就能攤牌。實際上雙方還有一池多。先看看同樣這手 JJ，坐在 BTN 和小盲遇到的問題差在哪裡。',
  nodeIds:Object.values(aceSixTwo),focus:'JJ',holding:'JsJc',
  sections:[
    {title:'BTN 拿 JJ 幾乎都跟，小盲卻常棄牌',explains:['four-range','four-ace','postrange-jacks'],paragraphs:[
      '第一桌 CO 開到 2.3bb，BTN 加到 8bb 再跟到 21bb，CO 打 4.45bb。第二桌 LJ 開到 2.3bb，小盲加到 10.3bb 再跟到 22bb。小盲過牌，LJ 打 4.6bb。兩桌先各找一手 J❤️J☘️ 和 T♠️T☘️。',
      'BTN 拿這兩手幾乎都跟，小盲的 JJ 約 8% 跟，TT 不到 1%。再看小盲的 A❤️Q❤️ 和 8❤️7❤️，兩手都約 97% 加到 22.8bb。AQ 可以向 KK 拿價值，87 只剩後門花、後門順，希望打掉口袋對。小盲有些牌用來過牌加注，JJ 和 TT 這批則常常直接棄牌。',
      '翻前先看 AA。BTN 拿 AA 幾乎都跟 21bb，小盲卻約 73% 直接推。換成 QQ，BTN 來到翻牌只剩約 0.76 組，遇到 4.45bb 幾乎都跟。小盲過牌後約有 4.05 組 QQ，遇到 4.6bb 真正跟下去卻只剩約 0.51 組。起初握有較多 QQ 的位置，跟完反而比較少。',
    ],range:grid('A62 彩虹面，面對一成池先比較 JJ，再找 AQ、87s','JJ',aceSixTwo),
    comparison:defence('一成池遇到的整體防守',aceSixTwo,'按各自走到這一步的範圍計算。兩桌除了位置不同，翻前 3bet 和 4bet 的範圍也不同。',1)},
    {title:'站回下注那邊，KK 被跟以後還領先嗎？',explains:['flop-four-aces','deep-reply-kings','deep-reply-second-barrel'],paragraphs:[
      '固定 4bet 的人拿 K♠️K☘️。LJ 下注前對小盲約有 66% equity，比 CO 對 BTN 的 59% 還高。只看被跟注的情況，LJ 卻掉到約 40%，CO 還有 54%。',
      '小盲的跟注裡約六成有 A，BTN 只有約四成。KK 希望收費的 JJ、TT，正好是小盲經常棄掉的牌。兩桌 KK 打一成池都比過牌多約 0.2 到 0.3bb，但 CO 比較常有更弱的口袋對願意跟，LJ 卻更常直接拿下底池。',
      '同一張 A62，CO 拿 A♠️A☘️ 約 98% 只打 4.45bb，A♠️K♠️ 剩約 42%。換成 LJ 等到小盲過牌，反而是 AK 比 AA 更常打十分之一池，約 88% 對 71%。拿 AA 會擋掉較弱的 Ax，但能不能打更大，還要看剩下的口袋對願意跟到哪個尺寸。',
      '小盲跟注以後，大部分手牌都有一張 A，怎麼還能詐唬？轉牌 9☘️，LJ 拿 K🔷J♠️，對小盲約有 4% equity，打 13.8bb 卻能讓他棄牌約 22%。底池 55.2bb，連被跟就認輸都只需要 20% 棄牌。把河牌也算進去，下注比 check back 多賺約 0.47bb。',
    ],chart:exhibit('deep-reply-kings',0,'只用跟注範圍重算，過牌加注和棄牌都不在第二組比較裡。')},
    {title:'換到 A❤️6🔷4❤️，跟注的難處在下一街',explains:['priced-four-lead-or-check','priced-four-two-jacks','priced-four-under-the-ace'],paragraphs:[
      '兩桌維持相同尺寸。拿 J♠️J☘️，LJ 這一注約 54% 帶 A，77 到 TT 只占 2%。換成 CO 打，帶 A 的約 42%，77 到 TT 卻接近 12%。BTN 現在領先一批能跟著他過牌攤牌的對象。',
      '黑色 JJ 對 LJ 的下注還有 19% equity。小盲跟了，下張牌要先動，過牌還得面對第二槍，跟注 EV 反而比棄牌少 0.28bb。BTN 對 CO 有 31% equity，看到對手過牌可以 check back，跟注多約 4.56bb。把梅花 J 換成紅心 J，多了後門花，也擋到不同的 Jx。兩邊跟注的 EV 都提高了。',
      '再看 CO 過牌後拿 T♠️T☘️。A62 遇到 BTN 打 4.45bb，跟注多約 3.27bb。換成 A64 面對 11.1bb，只多約 0.08bb。兩次都有約 36% equity，但牌面、下注範圍和價格都變了。',
      'J🔷5❤️3❤️ 上，CO 過牌，拿 A♠️Q☘️ 對 BTN 的 11.1bb 有約 37% equity，跟注只多約 0.08bb。換成 LJ 拿同一手牌，面對小盲領打 4.6bb，只有約 28% equity，跟注卻多約 2.10bb。後者付得少，還有位置，可以等對方過牌再決定要不要繼續。',
    ],range:grid('牌面改成兩張紅心，JJ 的哪些花色繼續？','JJ',aceSixFour),
    chart:exhibit('priced-four-two-jacks',4,'黑色是 J♠️J☘️，有紅心是 J♠️J❤️。數字比較跟注相對棄牌多多少 EV。',1)},
    {title:'小盲改領打四分之一池，LJ 的 AK 和 AA 怎麼回應？',explains:['priced-four-six-hearts'],paragraphs:[
      '還是 A❤️6🔷4❤️。小盲只有約 2% 先打 11.5bb。碰到這一注，LJ 拿 A♠️K♠️ 約三成跟、近四成加到 34.25bb，另外三成直接推。回到 A62 彩虹面，遇到同樣尺寸幾乎全部跟。',
      '小盲拿 8❤️7❤️ 在 A64 有同花聽牌加卡順，約兩成會領打 11.5bb。黑桃 AK 對它只剩 52% 勝率，轉牌 5❤️ 時河牌已經沒得贏。換成 A♠️A☘️，還有九張能反超。原本能補葫蘆的 6❤️ 會讓對方成同花順，要先扣掉。',
      '拿 AA 又擋掉更多小盲會領打的 AQ、AJ。A♠️A☘️ 跟注比加到 34.25bb 多約 6.4bb。AK 的跟注和加注卻只差約 0.05bb，細微的頻率分配可能受收斂誤差影響。這裡拿最大的暗三條跟注，可以留下對手的詐唬。換成頂對，轉牌一旦完成順子或同花，就很難再向較弱的 Ax 拿價值。',
    ],range:grid('LJ 拿 AK 或 AA，面對小盲領打 11.5bb','AKs',{'A62 彩虹':'f80-lj-sb-Ad6s2h-vs-R11p5','A64 兩紅心':'f80-lj-sb-Ah6d4h-vs-R11p5'}),
    chart:exhibit('priced-four-six-hearts',2,'只對照 8❤️7❤️ 這一手，拆開看轉牌成花後還有幾張牌能贏。',1)},
  ],
  rule:'小注給了很好的底池賠率，能不能跟還要看兩件事。第一，對手會不會拿比 JJ 小的口袋對下注。第二，沒改善時有沒有機會過牌看到河牌。反過來拿 KK 打一成池，也要分清楚哪些位置的 JJ 願意跟，哪些只會直接棄牌。',
};

const ninesAllIn={
  'CO 回應':'f80-co-btn-9h7h3d-vs-R11p1-vs-RAI',
  'BTN 回應':'f80-co-btn-9h7h3d-X-vs-R11p1-vs-RAI',
};
const blackTens='TsTc';

export const fourLines={
  id:'priced-four-black-tens',unit:'core-fourbet',sources:[
    'flop-four-low','priced-four-ten-comes','priced-four-missing-nines','flop-four-price','flop-four-spade',
    'priced-four-spade-queen','priced-four-queen-between','priced-four-heart-or-club','priced-four-one-ten',
    'ring-four-last-jack','priced-four-one-king','priced-four-ace-or-queen',
  ],
  title:'同樣是四分之一池，對手先打或等你過牌再打，會差多少？',
  intro:'80bb，CO 加到 21bb，BTN 跟，底池 44.5bb。9❤️7❤️3🔷，你拿 T♠️T☘️，面對 11.1bb。先坐 BTN，這是 CO 的 c-bet。再換到 CO，你過牌後，BTN 打同樣的 11.1bb。兩手都有超對，為什麼只有後者幾乎每次都推？',
  nodeIds:['f80-co-btn-9h7h3d-vs-R11p1','f80-co-btn-9h7h3d-X-vs-R11p1'],focus:'TT',holding:blackTens,
  sections:[
    {title:'11.1bb 裡有多少對子輸給 TT？',explains:['flop-four-low','priced-four-black-tens'],paragraphs:[
      'BTN 遇到 CO c-bet，對方的 AA、KK、QQ 約有 9.55 組，占這一注的 39%。改成 CO 拿 TT 過牌，遇到 BTN 打 11.1bb，大對子只剩 2.83 組，約占 16%。',
      '少掉的大對子換成了什麼？兩張都比 T 大、還沒中對的高牌，占比也從 43.93% 降到 23.92%。反而是 88 和只有一對 9 的牌，從 3.56% 增到 21.74%。',
      'BTN 拿這組 TT，跟注、加到 33.1bb 和全下各占約三分之一。全下比跟注少約 0.02bb，幾乎沒差。換 CO 過牌後面對下注，卻有 99.6% 全下，比跟注多賺 1.69bb。',
      '再看為什麼 BTN 願意拿 TT 下注。CO 過牌後只有 0.24% 是 JJ，AK 卻占約 21%。換成 LJ 4bet 到 22bb、小盲跟注，過到 LJ，小盲的 JJ 占 7.49%，AK 約 11%。黑色 TT 在 BTN 打約 81%，換到 LJ 更常撞上 JJ，只打 16.6%。',
    ],range:grid('973，先比面對 11.1bb 的兩家，再看遇到過牌的 BTN 和 LJ','TT',{
      'BTN 對 CO':'f80-co-btn-9h7h3d-vs-R11p1','CO 對 BTN':'f80-co-btn-9h7h3d-X-vs-R11p1',
      '過到 BTN':'f80-co-btn-9h7h3d-X','過到 LJ':'f80-lj-sb-9h7h3d-X',
    }),
    chart:exhibit('priced-four-black-tens',0,'兩家都扣掉黑色 TT，再算對方拿來下注的 QQ、KK 和 AA。',1)},
    {title:'兩邊都跟七成，TT 被跟注時能贏誰？',paragraphs:[
      '兩家拿 88、K9s 都跟注全下。BTN 推 59bb 時，CO 的跟注範圍只有約 5% 是 88 或一對 9。CO 過牌全下，這兩類牌卻占 BTN 跟注範圍將近三分之一。',
      '拿 T♠️T☘️，BTN 推完被跟只有約 35% equity，換到 CO 還有 52.8%。這些比較弱的對子除了打 11.1bb，還願意把剩下的 47.9bb 都跟進來。',
      '那兩張高牌呢？遇到全下，CO 有 52.4% 會棄，BTN 則有 78.2%。但 BTN 原本拿來下注的兩張高牌就少。換算成每 100 手打 11.1bb 的牌，CO 約有 23 手兩張高牌會棄，BTN 反而只有 19 手。拿 TT 過牌全下，值得記的是那些願意打光的 88 和 9x。',
    ],range:grid('面對 59bb，從 88、K9s 看到 KQo 和 AJo','88',ninesAllIn),
    comparison:comparison('固定 T♠️T☘️ 全下，對手跟注時還剩下哪些牌？',['推的人','對手跟注','88、9x','TT equity'],()=>
      Object.values(ninesAllIn).map(id=>{
        const {call}=fixedReply(id,blackTens);
        const hero=nodes[nodes[id].parent].actor;
        const lower=replyMass(id,blackTens,'C',h=>(h[0]==='8'&&h[2]==='8')||(h.includes('9')&&madeCategory(nodes[id].board,h)===1));
        return [hero,[call.share,lower/call.mass,call.equity]];
      }),'扣掉黑色 TT 後重算。88 和一對 9 占的是跟注範圍的比例，最後一欄是 TT 對跟注範圍的 equity。',{after:1,columnColors:['call','call','jam']})},
    {title:'翻出 J97，換誰下注，哪些牌會消失？',explains:['priced-four-ten-comes','priced-four-missing-nines'],paragraphs:[
      'J❤️9🔷7☘️，小盲拿 AA 過牌，LJ 打 4.6bb，這一注裡連一張 9 都沒有。反過來 LJ 拿 AA，遇到小盲領打 4.6bb，光 99 就有 0.55 組，還有 T9s 和 98s。',
      '改成 CO 打半池。BTN 拿 K♠️Q☘️ 約 65% 跟，A♠️Q☘️ 每次都棄。KQ 更常遇到 AA，卻能靠 T 補成最大順。AQ 等到 T 還得再補 K 或 8。KQ 跟注比棄牌少約 0.04bb，可能在收斂誤差內。AQ 跟注卻少 1.81bb。',
    ],chart:exhibit('priced-four-ten-comes',1,'固定 CO 拿 A❤️A🔷。只換一張轉牌，就能看出 KQ 和 AQ 的差別。',1)},
    {title:'同樣多一張黑桃 Q，能追過哪幾手成花？',explains:['flop-four-price','flop-four-spade','priced-four-spade-queen'],paragraphs:[
      '同樣 80bb，CO 4bet 到 21bb，BTN 跟。K♠️7🔷2❤️，CO 拿 Q❤️Q☘️，打 11.1bb 比過牌多約 0.30bb，直接推 59bb 卻少約 1.55bb。四分之一池還能向 BTN 的 JJ 和 TT 拿價值。',
      '換成 LJ 加到 22bb，小盲跟，翻牌 K♠️7♠️2♠️，小盲過牌。LJ 拿 Q♠️Q☘️，打 11.5bb 比過牌多約 0.70bb。換成沒黑桃的 QQ，同樣這一注卻少約 0.38bb。拿 Q♠️ 除了能擋掉一些同花，遇到 J♠️J🔷，第四張黑桃也不怕他反超。',
      '再讓小盲自己拿 Q♠️Q☘️。LJ 打 11.5bb 的成花只剩 A♠️4♠️、A♠️8♠️ 這類拿著 A♠️ 的牌。現在第四張黑桃救不了你。換回 CO 對 BTN，CO 過牌，BTN 打 4.45bb，他的同花卻有約七成沒有 A♠️。同一張 Q♠️ 可以追過多少成花，得看是哪一家下注。',
    ],chart:exhibit('priced-four-spade-queen',1,'這次固定拿 Q♠️Q☘️ 的人正面對下注。兩桌的下注者和下注尺寸都不同。',2)},
    {title:'KT5 上的 AQ，握住哪一張 A 能擋掉更多 AK？',explains:['priced-four-queen-between','priced-four-heart-or-club','priced-four-one-ten'],paragraphs:[
      'K❤️T🔷5❤️，小盲遇到 LJ 打 11.5bb。拿 Q♠️Q☘️ 跟注比棄牌少約 2.02bb，改拿 Q❤️Q☘️ 卻多約 0.18bb。換到 CO 對 BTN，BTN 拿黑色 QQ 遇到 CO 打 11.1bb，跟注比棄牌多約 16.33bb。紅心 Q 在兩桌都有幫助，只有小盲這一桌，拿不到就要考慮棄牌。',
      '坐小盲，拿 A❤️Q☘️ 約 98% 跟，改拿 A☘️Q❤️ 卻有約 65% 直接推。LJ 常拿 A☘️K☘️ 加到 22bb，現在手上的 A☘️ 擋掉約 0.44 組會打 11.5bb 的頂對。拿 A❤️ 卻擋不到任何 AKs，因為 K❤️ 就在桌上。',
      '換到 BTN 則相反。CO 用 A❤️ 配其他三種 K 下注的機會多得多。拿 A❤️Q☘️ 會遇到約 2.97 組 AK，拿 A☘️Q❤️ 約 3.79 組。現在換成拿 A❤️ 的那一手更常推。',
      '換成 A❤️K❤️Q🔷，LJ 對 BTN 打 11.1bb。BTN 拿黑色 TT 和 JJ 都有卡順。TT 約兩成會遇到帶 J 的牌，少了補順的機會。JJ 卻已經領先約 1.6 組 TT。結果黑色 TT 全棄，黑色 JJ 約六成跟注。',
    ],chart:exhibit('priced-four-heart-or-club',1,'KT5 上的 AQ，只看對手會拿幾組 AK 打四分之一池。',2)},
    {title:'沒有聽牌時，花色還有什麼用？',explains:['ring-four-last-jack','priced-four-one-king','priced-four-ace-or-queen'],paragraphs:[
      '翻出 K❤️K🔷K☘️，兩家都拿 AQ 來比較。小盲過牌後 LJ 打 4.6bb，這一注有 A♠️K♠️，沒有 K♠️Q♠️。換成小盲先打 4.6bb，恰好相反。',
      '固定比較跟注 EV。小盲拿 A♠️Q🔷 有約 6.93bb，換成 A🔷Q♠️ 降到 2.05bb。輪到 LJ 面對領打，前者只有 4.44bb，後者反而有 6.90bb。同一張黑桃 A 能不能擋掉對方的四條，要先看對方會拿哪一組 Kx 下注。',
      '小盲的 A♠️Q🔷 跟注比較賺，跟注率卻只有 48%，比 A🔷Q♠️ 的 58% 還低。因為 A♠️Q🔷 加注的 EV 也高，有超過一半會加注。',
      '再看 80bb CO 對 BTN 的 KKK。BTN 拿黑色 AA 面對 CO 打 11.1bb，約有 2.74 組四條，占這一注的 10%。換 CO 拿黑色 AA 先過牌，遇到 BTN 打 4.45bb，四條只剩約 0.91 組，卻占這一注的 19%。要看自己有多常落後，記得除以對方所有這樣下注的牌。',
      '80bb，BTN 4bet 到 22bb，小盲跟。J❤️J🔷J☘️，BTN 拿 AQ 想擋掉最後一張 J♠️，會更在意 Q♠️。小盲的 A♠️J♠️ 和 A☘️J♠️ 一樣常拿到，擋哪張 A 都一樣。QJo 卻全部棄牌，擋住 Q♠️ 才能讓最後一組 QJs 消失。',
    ],range:grid('KKK 打 4.6bb，比較兩個位置的 AQo','AQo',{'小盲防守':'f80-lj-sb-KhKdKc-X-vs-R4p6','LJ 防守':'f80-lj-sb-KhKdKc-vs-R4p6'}),
    chart:exhibit('priced-four-ace-or-queen',3,'兩家面對的都是一成池，一次是過牌後防守，一次是回應領打。',1)},
  ],
  rule:'遇到同樣的下注，先分清楚誰做了 4bet、誰剛才過牌。拿 TT 想打光，找出比自己小的對子，先看對手拿幾組下注，再看願意跟注全下的占多少。換成拿 AQ 想擋住四條，也要先確認對手真的會拿那一手牌下注。',
};


export const fourPair={
  id:'ring-four-seven-kicker',unit:'core-fourbet',sources:[
    'ring-four-wheel','ring-four-nines','ring-four-turn-eight','ring-four-low-two','ring-four-full',
    'ring-four-second-boat','priced-four-six-pairs',
  ],
  title:'4bet 底池翻到兩對，對手的 AK 和 KK，哪一手更值得留住？',
  intro:'60bb，LJ 開到 2.3bb，你在大盲拿 A♠️7♠️ 加到 10.3bb，跟了他的 20.1bb。翻牌 A❤️9🔷7☘️，底池 41.7bb，兩家還有 39.9bb。只剩一池，很自然會想怎麼跟 AK 打光。可是對手拿 KK 的機會是 AK 的兩倍多。先把這兩手牌都留下來看，差別會一路影響到轉牌再發一張 9 要怎麼打。',
  ...dealReport({depth:60,pot:'4bet',opener:'LJ',defender:'BB'},{hero:'BB',board:'Ah9d7c'}),
  nodeIds:['br-c60-BB-LJ-R10.3-R20.1','br-c60-BB-LJ-R10.3'],focus:'A7s',holding:'As7s',
  sections:[
    {title:'能跟到翻牌的 A7s，比 A9s 多了十幾倍',paragraphs:[
      '拿 A7s 或 A9s，大盲面對 2.3bb 都有約 26% 加到 10.3bb。四種花色各乘 26%，兩手各留下約 1.04 組。遇到 20.1bb，A7s 每次都跟，A9s 卻有九成多直接推，只有約 0.08 組跟注。',
      '換成 LJ，77 大多會跟 10.3bb，只有 2.5% 加到 20.1bb。六組裡還有 0.15 組。再扣掉 7☘️ 和手上的 7♠️，只剩 7🔷7❤️ 這種配法，乘上剛才的頻率只剩 0.025 組。這裡跟注和 4bet 的 EV 相差 0.004bb，可能有收斂誤差。複盤要知道自己輸給 77，也要知道它出現的機會有多小。',
    ],range:grid('先比較大盲的 A7s 和 A9s，再看 LJ 如何分配 77、AK 和 KK','A7s',{'大盲對開池':'c60-BB-LJ','LJ 對 3bet':'br-c60-BB-LJ-R10.3','大盲對 4bet':'br-c60-BB-LJ-R10.3-R20.1'}),
    chart:exhibit('ring-four-seven-kicker',2,'A7 對 LJ 的整個範圍約有 86% equity。最需要分開看的是兩種常見的跟注對象。',1)},
    {title:'只要四分之一的 KK 跟注，就可能比所有 AK 跟注更賺',paragraphs:[
      '先做一個簡化的估算。假設大盲打 10bb，LJ 跟注以後雙方一路過牌。只看新放進去的 20bb。每次 AKs 跟注，A7 能分到約 70.2%，扣掉自己下注的 10bb，淨賺約 4.04bb。遇到 KK 有約 91.6%，淨賺約 8.32bb。',
      '再算每一手出現的機會。扣掉五張已知牌，LJ 共約 7.60 組，AK 約 1.31 組，KK 約 3.03 組。用剛才的勝率估算，AK 全跟，平均每手從 AK 賺到約 0.70bb。KK 只跟四分之一，就有 3.03 ÷ 7.60 × 25% × 8.32，約 0.83bb。',
      '要比較主動下注和過牌，還得知道過牌會發生什麼。A97 上大盲整體只領打約 1.2%，過牌後 LJ 卻有約 99.5% 下注。對方的 KK 也很難全部過牌。原本打算靠小注留住的牌，過牌也有機會向它拿價值。這裡估的是一批跟注帶來的收益，不能直接當成領打的 EV。',
    ],chart:exhibit('ring-four-seven-kicker',6,'三列是假設對手用不同頻率跟注。沒有指定他實際面對 10bb 的打法。',1)},
    {title:'轉牌 9♠️，寧願對手拿葫蘆，還是拿 AK？',explains:['ring-four-seven-kicker'],paragraphs:[
      '9♠️ 出來，A7 只用得到一張 7 當踢腳。KK 還落後，但 AK 現在用一對 A、一對 9，加上 K 贏你。對 A🔷K🔷，河牌兩張 7 可以反超，最後一張 A 和兩張 9 只能平分。把平分算一半，等於 44 張裡有 3.5 張能贏。',
      '要是他拿 7🔷7❤️，已經是葫蘆。這次 7 全沒了，卻有兩張 A 和兩張 9 能讓你獨贏。補到 9，你用三張 9 帶一對 A，他只能配一對 7。四張都比剛才的 3.5 張有用。',
      '假如這時對方推 39.9bb 進 41.7bb，跟注要約 32.8% equity。只對 AK 和 77，兩種都不到一成。真正會改變決定的是他還有多少落後你的牌會推。翻牌認為 KK 願意跟一次，到了這裡也不能直接算成 KK 會拿來全下。',
    ],chart:exhibit('ring-four-seven-kicker',3,'先固定對手的兩張牌，再逐一發完 44 張河牌。這裡不含 KK，也沒有假設真的遇到全下。',1)},
    {title:'把 A7 換成底兩對，超對能靠哪張公共牌反超？',explains:['ring-four-turn-eight','ring-four-low-two'],paragraphs:[
      '在 A85 拿 A5 對 AK，也要小心 8。轉牌再發一張 8，兩家都用一對 A 和一對 8，改比踢腳。若自己拿 A8，轉牌再來一張 5，自己的第二對 8 還是比對手能用的那一對 5 大。',
      '換一桌 80bb，UTG+1 加到 21.2bb，小盲拿 6♠️5♠️ 跟。J🔷6❤️5❤️，UTG+1 的範圍有三成半是 AA、KK、QQ，這些牌是底兩對很想收費的對象。轉牌 J☘️，AA 配桌上的 J，已經贏了你的 J 和 6。剩下兩張 6 和兩張 5 可以反超，勝率只剩 9.09%。',
      '實戰看到轉牌配對，先問自己原本領先的那一手現在用哪兩對。若它能用同一對公共牌把你原有的小對子換掉，下一槍能拿價值的對象就會少很多。',
    ],chart:exhibit('ring-four-low-two',1,'固定對手拿 A❤️A☘️。轉牌同樣沒有出 A，J 和 9 讓這手牌的勝率差了七成多。',1)},
    {title:'補成葫蘆，哪些牌會跟著變成更大的葫蘆？',explains:['ring-four-second-boat','priced-four-six-pairs','ring-four-wheel','ring-four-nines'],paragraphs:[
      '100bb，CO 4bet 到 24bb，大盲拿 T♠️9♠️ 跟。翻牌 A❤️T🔷9❤️，轉牌 9☘️。對手拿 AK，現在只有兩張 A 能反超。拿 AT，還多一張 T☘️ 可以贏。這兩手都可能讓你想加注。',
      '換成 AA 或 TT，對手也一起補成葫蘆，只有最後一張 9🔷 能救你。好在這兩手出現的機會很不一樣。扣掉公牌和手牌，CO 加到 24bb 的 AA 還有約 1.89 組，TT 卻只剩約 0.03 組。',
      '換到 80bb，CO 對 BTN 的 4bet 底池。CO 拿 AQ，翻出 QQ6 遇到 66，轉牌 2，河牌再來一張 2 可以靠三張 Q 帶一對 2 贏。河牌再發 6 卻會輸給四條。看到哪些牌能補成葫蘆之後，還要把對方也會變強的牌刪掉。',
      '50bb 也能這樣檢查。UTG+1 對 CO，933 拿 A3，轉牌 A，還是輸給 99。HJ 對 BTN，A❤️9🔷5❤️ 上的 A♠️9☘️ 遇到 A🔷A☘️，得連來兩張 9 才能贏。拿 A♠️9❤️ 則多了 45 種連發兩張紅心的贏法，約有 4.65% equity。',
    ],chart:exhibit('ring-four-second-boat',2,'都是 T9，對手有沒有在翻牌中暗三條，轉牌之後的勝率相差超過九成。',1)},
    {title:'兩手牌強度不同，對最想收費的那手牌卻可能沒差',explains:['ring-four-full'],paragraphs:[
      '最後看 80bb，LJ 加到 21.9bb，大盲跟注。8🔷8☘️7❤️，拿 8♠️7♠️ 有葫蘆，9♠️8♠️ 只有三條。若 LJ 拿 A🔷A☘️，兩手的勝率卻都是約 91.4%。AA 得等到一張 A，還得避開讓你做成四條的 8❤️。兩張轉河牌共 990 種配法，有 A 的 87 種，再扣掉同時有 8❤️ 的兩種，只剩 85 種能贏你。',
      '自己拿 A♠️8♠️，還是三條，這次卻擋掉一張能讓 AA 反超的 A，勝率升到約 95.7%。所以要安排兩街拿價值，先講得出第一注希望哪一手跟，再想哪些轉牌會讓那手牌反超。從這裡回頭看 A97，AK 和 KK 能不能用同樣的尺寸收費，就有了判斷的依據。',
    ],chart:exhibit('ring-four-full',1,'這裡只固定 LJ 的 AA。換成他的整個範圍，還得考慮 8x 之間的踢腳。',0)},
  ],
  rule:'兩對想打光，先看還有幾組頂對和超對肯跟。轉牌配對，再用這些牌把雙方最好的五張排一次。原本最希望對方拿的那一手，可能正是現在不能再向它拿價值的原因。',
};

export const fourPrice={
  id:'priced-four-queen-clubs',unit:'core-fourbet',sources:[
    'fourbet-position-offsuit','four-wet','deep-reply-backdoors','deep-reply-shove','deep-reply-bluff-catch',
    'deep-reply-rejam','priced-four-fifty-three',
  ],
  title:'4bet 底池翻出 765，對手直接推，哪一手 A high 還能跟？',
  intro:'80bb，CO 開到 2.3bb，你在 BTN 加到 8bb，跟了對方的 21bb。翻牌 7🔷6☘️5☘️，底池 44.5bb。CO 只有約 6% 直接全下 59bb，這次遇到了。你拿 A♠️Q☘️，沒有對子，下一張也補不到順子或同花。要跟這一注，最想知道的是對手有沒有拿比你差的 A high 推。',
  nodeIds:['f80-co-btn-7d6c5c-vs-RAI','f80-co-btn-7d6c5c-vs-R22p25'],focus:'AQo',holding:'AsQc',
  sections:[
    {title:'AJo 和 ATo 占了對方全下的兩成，剛好讓 AQ 夠跟',explains:['priced-four-queen-clubs'],paragraphs:[
      '補 59bb 去爭 44.5 + 59 × 2，約要 36.3% equity。扣掉你的 A♠️Q☘️，CO 推的牌約 3.96 組，JJ、QQ 合計超過六成。光看這些超對，AQ 很難跟。但 CO 還有約 0.48 組 ATo 和 0.34 組 AJo。你現在就領先，發完轉河約有 82% equity。',
      '把兩批牌分開。AJo、ATo 占 20.6%，其餘占 79.4%，AQ 對後者只有約 25%。合起來，20.6% × 82% 加上 79.4% × 25%，約 37%，剛好超過門檻。解裡跟注比棄牌多 1.13bb。',
      '改拿 K♠️Q☘️，少擋一張 A，對面的 AJo 和 ATo 反而更多。問題是你連它們都打不贏。對這兩手和對其他全下都只剩兩成多，跟注比棄牌少約 17.45bb。遇到全下，先列出對手可能拿來詐唬的手牌，再看其中有幾手是你現在就贏的。',
    ],range:grid('先看 CO 哪些 AJo、ATo 會全下，再切到 BTN 比較 AQo 和 KQo','AQo',{'CO 翻牌先行':'f80-co-btn-7d6c5c','BTN 防守':'f80-co-btn-7d6c5c-vs-RAI'},1),
    chart:exhibit('priced-four-queen-clubs',3,'固定手上的 Q☘️，比較 A♠️ 和 K♠️。數字表示跟注相對於棄牌多賺或少賺多少 bb。',2)},
    {title:'CO 只打四分之一池，為什麼 KQ 還要挑花色？',explains:['fourbet-position-offsuit'],paragraphs:[
      '同一桌，CO 改打 11.1bb。如果跟完就攤牌，只需要約 16.6%。但兩家還剩 47.9bb。拿 K❤️Q♠️，即使對這一注有兩成以上 equity，也常常得在轉牌面對第二槍。解裡跟注比棄牌少約 0.93bb。',
      '拿 K♠️Q☘️，轉牌第三張梅花，可以再追一張梅花。解裡約 86% 跟注，跟注和棄牌的 EV 只差約 0.03bb，可能有收斂誤差。比較值得記的是沒有後門花的 K❤️Q♠️。改拿 K☘️Q🔷，也有後門花，跟注就比棄牌多約 0.05bb。',
      '把下注加到半池，K♠️Q☘️ 有約 26% equity，仍比跟完直接攤牌的 25% 略多。實際跟注卻比棄牌少 1.63bb。只有面對全下，才可以完全照攤牌勝率和底池賠率的差決定跟棄。',
    ],range:grid('同一張 765，BTN 面對兩種還會留下後手的尺寸','KQo',{'11.1bb':'f80-co-btn-7d6c5c-B','22.25bb':'f80-co-btn-7d6c5c-vs-R22p25'}),
    chart:exhibit('fourbet-position-offsuit',4,'只看跟 11.1bb。這四手裡，沒有梅花的 KQ 最難實現權益。',1)},
    {title:'換自己先打，再遇到全下，先扣掉剛才下注的錢',explains:['priced-four-fifty-three','deep-reply-backdoors'],paragraphs:[
      '現在坐 CO，拿 AK 打 11.1bb，BTN 推回來。還要補 47.9bb，跟注門檻降到 29.48%。A🔷K🔷 有 7🔷 可以搭配，連來兩張方塊能成花。對全下有約 32.1% equity，跟注多約 4.27bb。換成 A❤️K❤️，牌面沒有紅心，跟注只多約 0.17bb。',
      '同樣 80bb，換成 LJ 4bet 到 22bb，小盲跟。翻牌還是 765，小盲過牌，LJ 打 4.6bb，小盲推 58bb。這次要再補 53.4bb，底池最後是 162bb，約要 32.96%。LJ 拿 A♠️K♠️ 跟注比棄牌只多 0.003bb，拿 A☘️K☘️ 卻多 31.23bb。',
      '拿 A☘️K☘️，你有最大同花聽牌，還擋掉小盲原本會拿來推的同花聽牌。拿黑桃 AK 會遇到約 0.81 組雙梅花，拿梅花 AK 就一組都沒有。面對全下先算要補多少，再看這一次對手能拿哪些聽牌推。不能直接沿用剛才打 11.1bb 的判斷。',
    ],range:grid('LJ 打 4.6bb，面對小盲過牌全下，比較 AKs 和 AQo','AKs',{'LJ 面對全下':'f80-lj-sb-7d6c5c-B-vs-RAI','小盲防守':'f80-lj-sb-7d6c5c-B'},1),
    chart:exhibit('priced-four-fifty-three',0,'固定 LJ 打 4.6bb 再面對小盲全下。兩手顯示 32.96% 的牌都接近打平。',2)},
    {title:'如果翻牌只跟，9☘️ 上先看 CO 的 AJ 為什麼還推',explains:['deep-reply-shove'],paragraphs:[
      '回到 CO 打 11.1bb、BTN 跟，轉牌 9☘️。底池 66.7bb，剩 47.9bb。現在有 8 就是順子，兩張梅花已經成花。CO 拿 A❤️J☘️ 全下，被跟只有約 20.4% equity。從這一刻算，每次被跟平均少約 14.8bb。',
      '可是對手有約 28.4% 棄牌，這時能贏原本的 66.7bb。把兩種結果加起來，約 19bb 減 10.6bb，推還有約 8.4bb EV。過牌也值約 8.4bb。拿 A☘️J❤️，自己能追最大的同花，也擋住對手的 A 高同花。全下比原本的 AJ 更賺，過牌的 EV 卻也一起升到約 21.6bb。',
      '換到 BTN，看到第三張梅花又有四張連牌，最怕的可能是順子和同花。可是 CO 拿這兩類牌都沒有直接推。拿 A☘️Q❤️ 面對全下，雖然輸給 CO 的超對，卻還領先幾乎每次都推的 A❤️J☘️、K🔷Q☘️。',
    ],range:grid('轉牌 9☘️，CO 的 AJ、KQ 和 QQ 各有多常推？','AJo',{'CO 先行':'f80-co-btn-7d6c5c-9c'}),
    chart:exhibit('deep-reply-shove',2,'同一手 AJ 換一張梅花。先比自己的全下和過牌，才知道推有沒有多賺。',1)},
    {title:'回到 BTN，同一手 AQ，梅花是哪一張差很多',explains:['deep-reply-bluff-catch'],paragraphs:[
      '你面對 47.9bb 全下，也是再跟 47.9bb 爭 162.5bb，和剛才翻牌打了 11.1bb 被推一樣，約要 29.48%。拿 A☘️Q❤️ 有約 37.6% equity，拿 A❤️Q☘️ 約 29.5%，拿 A❤️Q🔷 只剩約 20.7%。',
      'CO 會推的 KQo 有三組，K🔷Q☘️、K❤️Q☘️、K♠️Q☘️，全都帶 Q☘️。你拿 A☘️Q❤️，這三組都還在，而且你現在就領先。就算來第四張梅花，你也能拿到最大的同花。換成 A❤️Q☘️，三組詐唬一次全擋掉，補到同花還可能輸給 A☘️ 或 K☘️。',
      'J♠️J❤️、A❤️Q☘️、A🔷K🔷 的 equity 都顯示約 29.5%，前兩手跟注多賺 0.052bb 和 0.050bb，最後一手卻少賺 0.030bb。四捨五入和收斂誤差都可能影響這種邊緣決定。要複習，先分清楚哪一手 AQ 有三成七、哪一手只剩兩成。',
    ],range:grid('BTN 在同一張 9☘️ 面對全下，先選 AQo 再看花色','AQo',{'BTN 防守':'f80-co-btn-7d6c5c-9c-B'},1),
    chart:exhibit('deep-reply-bluff-catch',1,'這次比較的是 CO 整個全下範圍，包含 A high 和 K high。',0)},
    {title:'轉牌打小，能讓哪一手現在領先你的牌棄牌？',explains:['deep-reply-rejam','four-wet'],paragraphs:[
      '換回 LJ 對小盲。翻牌打 4.6bb 被跟，9☘️ 出來時底池 55.2bb，還有 53.4bb。小盲再過牌。剛才 CO 只剩七成池，QQ 約 87% 推，這次 LJ 還有將近一池，QQ 主要打 5.5bb 或 13.8bb。兩桌走到轉牌的範圍和後手都變了。',
      'LJ 拿 K❤️Q☘️ 打 13.8bb，小盲的 A❤️Q❤️ 現在領先，卻有約 91% 棄牌。A☘️Q☘️ 已經成花，會跟注，但剛好被手上的 Q☘️ 擋掉。改拿 K☘️Q❤️，擋的卻是願意棄牌的那一手。',
      '拿 K❤️Q☘️，打 13.8bb 比過牌多約 0.83bb。小盲如果推，補 39.6bb 卻比棄牌少約 6.47bb。能打掉更好的 A high，這筆下注已經有用。等對手真的推回來，再換成只對全下範圍算一次。',
    ],range:grid('LJ 拿 KQo 打 13.8bb，換到小盲看 AQs 怎麼回應','KQo',{'LJ 下注':'f80-lj-sb-7d6c5c-9c-X','小盲防守':'f80-lj-sb-7d6c5c-9c-B'},1),
    chart:exhibit('deep-reply-rejam',1,'LJ 拿 Q☘️，遇到棄牌比拿 K☘️ 多。小盲全下的機會也較低。',1)},
  ],
  rule:'先分清楚跟完能不能攤牌。還有後手，想好哪一張轉牌能讓你繼續。跟完就打光，算還要補多少，再從對手的全下裡找兩批牌。你現在就能贏的有哪些？落後的那一批，靠哪些牌能反超？',
};

export const fourFlush={
  id:'ring-four-shared-flush',unit:'core-fourbet',sources:[
    'reraise-depth-red','@ring-four-hearts','ring-four-freeroll','ring-four-two-flushes','ring-four-second-heart',
    'ring-four-ace-fills','priced-four-two-tens',
  ],
  title:'4bet 底池翻到 K 高同花，還有哪一手小同花能跟你打光？',
  intro:'60bb，UTG 開到 2.3bb，你在大盲拿 K❤️J❤️ 加到 10.3bb，跟了 20.7bb。翻牌 6❤️5❤️4❤️，底池 42.9bb，後手 39.3bb。拿 K 高同花，最希望自己下注之後對方不肯放掉的，通常是 Q 高同花或更小的同花。但這個 4bet 底池裡，連一組比你小的同花都找不到。',
  ...dealReport({depth:60,pot:'4bet',opener:'UTG',defender:'BB'},{hero:'BB',board:'6h5h4h'}),
  nodeIds:['br-c60-BB-UTG-R10.3-R20.7','br-c60-BB-UTG-R10.3'],focus:'KJs',holding:'KhJh',
  sections:[
    {title:'先讓 UTG 把能加到 20.7bb 的紅心亮出來',explains:['ring-four-shared-flush'],paragraphs:[
      '大盲拿 KJs 約 91% 會 3bet，碰到 20.7bb 只跟約兩成，留下約 0.73 組。跟注 EV 比棄牌少約 0.06bb，可能有收斂誤差。這次先看少數已經跟注，還翻到同花的情況。',
      'UTG 面對 10.3bb，只有約 1% 加到 20.7bb。翻出 6❤️5❤️4❤️，他的同花只剩 A❤️K❤️ 和 A❤️8❤️，按翻前頻率加權約 0.144 組和 0.04 組。K❤️ 在自己手上，對手就只剩 A❤️8❤️。這一組贏你。想向 Q❤️J❤️、J❤️T❤️ 這類小同花拿價值，卻連一組也找不到。',
      '換成自己拿 8❤️7❤️，翻牌就有同花順，A❤️8❤️ 被你擋住，卻留下了 A❤️K❤️。能不能打到全下，要看的就是這個差別。拿 K❤️J❤️ 想向較弱的牌收費，這次得回頭找超對或只有一張紅心的牌。若真的撞到 A❤️8❤️，轉牌 3❤️ 之後，河牌 2❤️ 才能靠公牌的同花順平分。7❤️ 會讓對手用 8❤️ 接到更大的一端。',
    ],range:grid('UTG 拿 AKs、A8s、QJs 怎麼回應 3bet？再看大盲拿 KJs 有多常跟注','A8s',{'UTG 回應':'br-c60-BB-UTG-R10.3','大盲跟 4bet':'br-c60-BB-UTG-R10.3-R20.7'}),
    chart:exhibit('ring-four-shared-flush',1,'先扣公共牌，再扣掉大盲不同的兩張底牌。圖上只算 UTG 能拿到的同花。',1)},
    {title:'換成自己有 A❤️，哪一批牌會一起消失？',explains:['ring-four-hearts','reraise-depth-red'],paragraphs:[
      '80bb，UTG 4bet 到 20.3bb，UTG+1 跟。K❤️7❤️6❤️，分開算，UTG 有約 1.07 組成花，UTG+1 有約 1.43 組。可是兩邊的同花都要用到 A❤️。對手雖然有 KQs、KJs 和 65s 跟到翻牌，紅心 K 和紅心 6 都已經在桌上。',
      '所以 UTG 拿 A❤️J❤️，對方不會有同花。還有約 1.78 組暗三條，對它們有約 66% equity。這些牌有機會靠公牌配對反超，自己拿到最大的同花，也要先想好能向哪幾手拿到價值。',
      '再看 100bb，CO 4bet 到 21bb，BTN 跟。Q❤️J❤️T❤️ 上拿 A❤️K❤️ 是皇家同花順。三張紅心各往下移一個點數，換成 J❤️T❤️9❤️，BTN 就有 8❤️7❤️ 的同花順。BTN 拿 87s 先加到 8bb 約 37%，遇到 21bb 這批全跟。真遇到它，A❤️K❤️ 得等唯一一張 Q❤️ 才能贏。',
    ],chart:exhibit('ring-four-hearts',0,'K76 的兩欄都要用到同一張 A❤️，兩家不可能同時拿到同花。',0)},
    {title:'順子和同花都在聽，紅心會幫到誰？',explains:['ring-four-second-heart','ring-four-combo'],paragraphs:[
      '100bb，UTG 4bet 到 24bb，大盲拿 8❤️7❤️ 跟。K❤️T🔷9❤️，有雙頭順和同花聽牌。遇到 A♠️A🔷 還有約 55% equity。換成 A❤️T❤️，連 6❤️ 和 J❤️ 都只能讓對手的同花壓過你，剩約 22%。',
      '把 K❤️ 換成 6❤️，你在 T🔷9❤️6❤️ 已經有順子。對手還是 A❤️T❤️，第三張紅心多半會讓他反超，卻有一張 5❤️ 能讓你直接做成同花順。另一頭的 T❤️ 已經在他手上，這次不能算。',
      '如果對方拿的是一對，也要檢查他有沒有拿到順子需要的點數。80bb，UTG 4bet 到 20.9bb，CO 拿 8❤️7❤️ 跟，9❤️6❤️4🔷 對 AA 約有 54% equity，對 TT 只剩約 48%。TT 先擋掉兩張讓你成順的 T。就算轉河發 8 和 7，你做成兩對，對手卻能用 T 接成順子。',
    ],chart:exhibit('ring-four-second-heart',2,'先看 100bb 對 UTG 整個 4bet 範圍。把底牌換成黑桃，就看得出同花聽牌對 KT9 有多重要。',1)},
    {title:'轉牌配對，原本可以用的 outs 也要重算',explains:['ring-four-ace-fills','priced-four-two-tens'],paragraphs:[
      '100bb，UTG+1 加到 24bb，大盲拿 Q❤️Q♠️ 跟。K❤️J❤️7❤️，轉牌 J🔷，對方拿 A♠️A☘️。剩下九張紅心，A❤️ 讓你成花也讓他做成葫蘆。八張有效的紅心加兩張 Q，44 張裡贏十張。對方換成 A❤️A☘️，現在連那八張都不能算，只剩兩張 Q。',
      '80bb，CO 加到 21bb，BTN 拿 T❤️T☘️ 跟。J❤️8❤️8🔷 面對 11.1bb 跟注，轉牌 9❤️。要是 CO 拿 A❤️K❤️，有兩張 T 和兩張 8 可以做葫蘆，Q❤️ 和 7❤️ 還能補同花順。一起算，44 張贏六張。換成 J🔷5❤️3❤️，轉牌仍是 9❤️，對同一手 A❤️K❤️ 一張也追不到。',
      '只看一張紅心 T，很難想像兩桌為什麼差這麼多。把它接回翻牌，J88 已經有一對，8❤️ 到 J❤️ 又是四連張。兩種贏法都從同一張翻牌來。'
    ],chart:exhibit('priced-four-two-tens',1,'兩張翻牌都固定轉牌 9❤️。有公對的那一桌，黑色 TT 也還有四張能贏。',1)},
    {title:'兩手都拿最大順，同花聽牌的價值怎麼算？',explains:['ring-four-freeroll'],paragraphs:[
      '80bb，HJ 4bet 到 21.9bb，大盲跟，翻出 K🔷J❤️T❤️。HJ 加到這裡的 AQ 都是不同花。大盲拿 A❤️Q❤️，碰到 A♠️Q☘️，雙方都有最大順。你只要再拿到一張紅心就能獨贏，沒等到也能平分。',
      '扣掉七張已知牌，45 張裡有九張紅心。完全沒紅心有 36 × 35 ÷ 2，合計 630 種。全部 990 種轉河，360 種能獨贏，630 種平分，最後能拿到約 68% 的底池。看起來是兩手一樣大的牌，還是有多拿價值的空間。',
      '反過來，拿沒有紅心的 AQ，對手能有同花 AQ 時，兩家現在同樣是最大順，後面加注卻可能只會多承擔風險。要把這個判斷用在別桌，先回到翻前，看對手的 AQs 有沒有跟到這裡。'
    ],chart:exhibit('ring-four-freeroll',1,'對手固定拿不同花 AQ。自己只有一張紅心時，必須兩張都發紅心才能獨贏。',1)},
    {title:'找得到一種會輸的牌，還要看它實際有多常出現',explains:['ring-four-two-flushes','ring-four-eights'],paragraphs:[
      '60bb，CO 面對大盲的 10.3bb，只有約 0.11% 加到 20bb。這桌大盲拿 9❤️7❤️ 跟。J❤️T❤️8🔷，比你大的 Q9 全都沒有用這個尺寸加注。CO 卻可能拿 A❤️K❤️。轉牌 8❤️，自己已經是同花順，河牌還是會輸給 Q❤️。對這手牌仍有 43 張能贏。',
      '更極端的是 80bb，UTG 對 LJ 的 4bet 底池，翻出 9❤️9🔷8❤️。T❤️T☘️ 遇到四條 9，除了連發兩張 T，還有 6❤️7❤️、7❤️J❤️ 和 J❤️Q❤️ 三種贏法。四種聽起來不少，除以 990 只有約 0.4%，連跟一成池都差很遠。',
      '這些例外適合拿來檢查自己有沒有數錯。真正決定要怎麼打，先把對手最常出現的幾手找出來。自己拿著最大的紅心，擋掉的是哪一批願意跟的牌？拿不到最大的紅心，又有幾張真能反超？'
    ],chart:exhibit('ring-four-two-flushes',2,'60bb 的 JT8，固定轉牌 8❤️。這裡顯示的是遇到特定兩張底牌的 equity，沒有假設 CO 一定會全下。',0)},
  ],
  rule:'同花面先把沒走到這裡的同花牌刪掉，再扣公牌和自己的花色。拿成牌要找比你小而且願意跟的牌。還在聽牌，就把對手想跟你打光的幾手逐一代入，刪掉兩家一起補到、你卻還是落後的 outs。',
};
