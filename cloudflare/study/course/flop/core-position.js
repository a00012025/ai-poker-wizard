import {grid,exhibit,firstBets,defence,comboEV} from './evidence.js';

const oop='core-oop-field',ip='core-ip-field',bvb='core-bvb';
const dry='hj-Ad6s2h',wet='hj-Ah6d4h',connected='hj-7d6c5c';
const stab=dry+'-X-vs-R1p35',raised=stab+'-vs-R4p45';

export const opener={
  id:oop,unit:oop,sources:['core-board-same-rate','deal-wide'],
  title:'開池被後位平跟，哪些頂對值得留在過牌範圍？',
  intro:'30bb，HJ 開到 2.1bb，BTN 平跟，兩盲棄牌。翻牌 A🔷6♠️2❤️，HJ 拿 AK 有頂對頂踢腳，整體卻只打約 35%，連 AKo 也有將近六成過牌。BTN 願意平跟的牌，跟大盲有什麼不同？這些牌怎麼影響 HJ 拿頂對的打法？',
  focus:'AKo',holding:'AsKd',nodeIds:[dry,connected,dry+'-X',stab,raised,'c30-HJ'],
  sections:[
    {title:'同樣是跟注，BTN 和 BB 各要承擔什麼？',paragraphs:[
      '面對 HJ 開池，BB 補 1.1bb 就能結束翻前行動。BTN 要跟足 2.1bb，後面兩個盲位還能 squeeze。這兩個條件，讓 BB 願意平跟約六成半，BTN 卻只平跟約兩成。',
      '兩家平跟的強牌也不一樣。BB 拿 AA 每次都會再加注，BTN 卻有約 58% 平跟。先只扣掉翻牌的 A🔷，三組 AA 乘上 58%，BTN 還有約 1.74 組。',
      '回到這手牌，HJ 拿 A♠️K🔷，BTN 只剩 A❤️A☘️ 這一組可能。乘上同樣的平跟率，只剩約 0.58 組。看整個範圍時要記得 BTN 會慢打 AA，換成自己拿 AK 做決定，還要再扣掉手上這張 A。',
    ],range:grid('30bb，HJ 開到 2.1bb，面對同一位開池者','AA',{'BTN':'d30-HJ-BTN-2','BB':'c30-BB-HJ'})},
    {title:'有 AK 的優勢，為什麼全範圍只拿到一半 equity？',paragraphs:[
      'BTN 翻前拿 AK 都會 3bet。HJ 的 AK 倒是全在，對 BTN 的平跟範圍有接近九成 equity。問題是 HJ 還有一大批沒成對的 KQ、QJ 和同花連張。沒中對的牌合起來，出現的機會比 AK 高出十五倍以上。',
      '把所有口袋對和中牌的組合也算進來，HJ 的平均 equity 只有 50.4%。開池方有一手特別強的牌，跟整段範圍都能從小注獲利，差別就在這裡。換到 765，HJ 連優勢最明顯的強 Ax 都失去了，先下注的頻率再降到 25%。',
    ],chart:exhibit(oop,1,'第三列把前兩群牌按加權組數合併。最後一列才是 HJ 翻牌前帶進來的全部手牌。'),
    range:grid('同一組 HJ 對 BTN，換牌面看 HJ 的 c-bet','AKo',{'A62 彩虹':dry,'765 聽花':connected},1)},
    {title:'過牌能保留頂對的兩種價值',paragraphs:[
      'HJ 過牌後，仍然有接近七組 AK，還有約 1.87 組 AA。BTN 如果拿較弱的 Ax 下注，HJ 可以跟注或加注拿價值。BTN 拿 QJ 詐唬，HJ 也能讓對手主動把籌碼放進來。',
      '算組合時，AKo 的過牌率雖然比 KK 低，兩手相差超過 30%，留下來的量卻差不多。牌面擋掉一張 A 後，AKo 還有九組，KK 從頭到尾只有六組。想估計過牌後的範圍夠不夠強，這個乘法不能少。',
    ],chart:exhibit(oop,4,'只扣掉公共牌，尚未指定 BTN 底牌。過牌的 AKs 和 AKo 合計約七組。')},
    {title:'BTN 打 1.35bb，為什麼 AKo 比 AA 常加注？',paragraphs:[
      'HJ 手上有 A♠️K🔷，把 BTN 翻前平跟、翻牌打 1.35bb 的 AJ 加起來，剩約 2.94 組。改拿 A♠️A❤️，這批 AJ 只剩一半。QJ 則兩次都留下約 4.23 組。最強的 AA 擋掉了想跟注的牌，沒有擋到同樣多的詐唬。',
      'HJ 拿 AKo 約 88% 會過牌加注，AA 卻幾乎都只跟。繼續追到 HJ 加到 4.45bb 這一條線。BTN 拿 AJo 約 97% 會跟，QJo 只跟約 12%。這就是為什麼留下更多 AJ 的頂對，反而有理由先把底池做大。',
    ],range:grid('HJ 過牌面對 1.35bb，接著看 BTN 如何回應 4.45bb','AJo',{'HJ 防守':stab,'BTN 防守':raised}),
    chart:exhibit(oop,7,'這是 BTN 已打 1.35bb、碰到過牌加注後的平跟率。QJs 和 QJo 的差別，也提醒我們別把全部 QJ 當成同一種詐唬。',1)},
    {title:'換成 UTG 開池，哪些翻牌能把差距拉開？',explains:['core-board-same-rate'],paragraphs:[
      '同樣是 30bb，BTN 平跟。報表裡的多高張翻牌，UTG 平均打約 71%，CO 只打約 19%。在 K❤️T🔷5❤️，UTG 有頂對以上的牌約占 31%，CO 只有約 23%。原本遇到 BTN 有位置的壓力還在，能拿大量強牌先下注的機會卻不同。',
      '改成低張散面，UTG 和 CO 的下注率只剩約 4% 的差距。9❤️7❤️3🔷 上，UTG 帶來更多超對，CO 則多了不少 9x。這次後位多開的一批牌剛好補上頂對，不能直接套用高張面上的差距。',
    ],chart:exhibit('core-board-same-rate',3,'這裡比較低張散面整組報表。973 用來解釋頂對與超對的組成，個別翻牌的下注率還會不同。')},
  ],
  rule:'被後位平跟，先看對手翻前要跟多少、哪些強牌可能慢打。自己有頂對優勢，也要估計過牌後能等到哪些較弱的牌下注。越不擋這些牌、越有理由現在保護的頂對，越值得考慮過牌加注。',
};

export const caller={
  id:ip,unit:ip,sources:['core-board-stab'],
  title:'BTN 平跟後遇到過牌，怎麼選 stab 的價值牌和詐唬？',
  intro:'30bb，HJ 開到 2.1bb，BTN 平跟，兩盲棄牌。翻牌 A🔷6♠️2❤️，HJ 過牌。現在換到 BTN。拿 66，約九成會下注。拿最大的暗三條 AA，卻只有約四分之一下注。同樣有位置，對手的過牌範圍怎麼決定哪手強牌該先打？',
  nodeIds:[dry+'-X',dry,stab,wet+'-X',wet+'-X-vs-R1p35'],focus:'66',holding:'6d6c',
  sections:[
    {title:'先決定想向誰拿價值',paragraphs:[
      'BTN 拿 6🔷6☘️，扣掉翻牌的 A🔷，HJ 最多有十二組 AK。每個花色分別乘上 HJ 的過牌頻率，加起來約 6.98 組。換成 BTN 拿 A♠️A☘️，外面只剩一張 A，最多四組 AK。過牌後還有約 2.33 組。',
      '這些 AK 會怎麼回應下注？固定 BTN 拿 6🔷6☘️ 打 1.35bb。HJ 過牌留下的 AK 裡，有 5.21 組是 AKo。只有約 12% 會跟注，合計 0.63 組。約 88% 會過牌加注，合計 4.58 組。換成 AJo，跟注才是最常見的選擇，約占 59%。',
      '所以 66 希望遇到頂對，還有一個理由。BTN 只打了 1.35bb，HJ 拿 AKo 卻常會主動加到 4.45bb 或 6.5bb。AA 擋掉許多會跟注的 AJ，也擋掉了這批願意加注的 AK，現在就下注的好處少了很多。',
    ],range:{...grid('A🔷6♠️2❤️，從 HJ 過牌看到 BTN 打 1.35bb 後的回應','AKo',{'HJ 先行':dry,'BTN 下注':dry+'-X','HJ 回應':stab}),handsBySpot:[null,'66',null]},
    chart:exhibit(ip,1,'拿 66，HJ 用頂對跟注或加注都能讓你拿到價值。換成 KK，碰到同一批頂對卻都是自己落後。',1)},
    {title:'同一筆小注，對不同的高牌有不同價值',paragraphs:[
      '底池 6.7bb，BTN 打 1.35bb。先算一手純詐唬，假設 HJ 只要不棄牌，BTN 就輸掉這一注。打平所需的棄牌率是 1.35 ÷ 8.05，約 17%。HJ 整體會棄約 25%。這並不代表每一手未成對的牌都該下注，因為 BTN 過牌就能免費看轉牌。',
      'HJ 拿 QTo 幾乎都棄牌，KTo 約七成棄牌，KQo 卻不棄。對 54s 來說，打掉前兩手都能讓原本領先的牌離開底池。QJo 能打掉 KTo，但原本就贏 QTo。換成 KQo，兩手本來都落後自己，下注的好處主要剩下保護。',
    ],range:grid('BTN 打 1.35bb 後，HJ 願意放棄哪些高牌？','KTo',{'HJ 回應':stab}),
    chart:exhibit(ip,3,'54s 還能靠轉牌的 3 成順。用這手牌下注，現在打掉較好的牌、被跟後仍有機會改善，兩個理由都成立。',1)},
    {title:'A 高聽花面，拿最大同花聽牌就該下注嗎？',paragraphs:[
      '位置和翻前行動不變，翻牌改成 A❤️6🔷4❤️。除了出現同花聽牌，最小的那張牌也從 2 換成 4。先固定這個 A64 牌面，比較 HJ 過牌後 BTN 的兩手牌。K❤️Q❤️ 拿著最大同花聽牌，對 HJ 整段過牌範圍有約 66% equity。手上的兩張紅心擋掉了對手的 K❤️J❤️、Q❤️J❤️ 等原本能繼續的同花聽牌。',
      '把這兩張紅心扣掉，面對 1.35bb 這一注，HJ 有約 28% 棄牌。BTN 改拿 9♠️8♠️，對手只棄約 23%。單看阻擋效應，很容易判斷 K❤️Q❤️ 更想下注。實際上，9♠️8♠️ 約七成會打，K❤️Q❤️ 卻只打 3.5%。',
    ],chart:exhibit('core-board-stab',1,'同樣是 98，帶兩張紅心的組合也更願意 check back。比較三手牌時，要把現在就能贏的牌算進來。')},
    {title:'把對手會棄掉的那群牌單獨拿出來看',paragraphs:[
      '對上 HJ 願意棄牌的組合，K❤️Q❤️ 本來就有約 91% 的攤牌權益。9♠️8♠️ 卻只有約 23%。譬如 HJ 拿 Q♠️J☘️，面對這筆小注約九成棄牌。打掉 QJ 對 98 很重要，KQ 卻本來就贏，連兩邊都中一對 Q 時也贏踢腳。把所有花色的 QJo 放回去，棄牌約 74%。想知道一組沒有後門花的 QJ 多常棄牌，記得點開它的花色。',
      '這解釋了為什麼一手沒有紅心、只有九高的牌也有詐唬動機。它不能單靠成花拿下底池，卻更常需要對方棄牌。要比較整筆下注的 EV，還要納入對手跟注、過牌加注和後兩街的行動。',
    ],range:grid('A64，BTN 打 1.35bb，HJ 會放棄哪些兩張高牌？','QJo',{'HJ 防守':wet+'-X-vs-R1p35'}),
    chart:exhibit('core-board-stab',3,'每一手對到的棄牌範圍都已扣掉自己的兩張底牌。這裡是 equity，和對手的棄牌率是兩件事。')},
    {title:'被過牌加注，才看得出哪些詐唬還有後續',paragraphs:[
      '回到 A🔷6♠️2❤️，BTN 打 1.35bb，HJ 加到 4.45bb。QJo 只有約 12% 平跟。拿到卡順的 54s 幾乎都跟，連 QJs 也幾乎每次都跟。那同花的 QJ 有沒有後門花，還有差嗎？',
      '拿 Q♠️J♠️，轉牌再來一張黑桃就有同花聽牌。換成 Q☘️J☘️，翻牌一張梅花都沒有，已經不可能成花。兩組都至少有 99% 平跟，跟注比棄牌多賺的 EV 卻從 0.73bb 降到 0.07bb。只看跟注頻率，很容易低估後門同花的價值。',
      '再對照 765。HJ 過牌後，BTN 下注約 56%，只比 A62 稍高，但打 2.2bb 的比例從約 18% 增到 31%。能用哪些牌向對方收費、哪些聽牌值得給壓力，都得跟著牌面重新找。',
    ],range:grid('A62，HJ 加到 4.45bb，BTN 的 QJo、QJs 和 54s 怎麼打？','QJs',{'BTN 回應':raised}),
    chart:comboEV('BTN 面對過牌加注，跟注比棄牌多賺多少？',[
      ['Q♠️J♠️',raised,'QsJs','C','F'],['Q☘️J☘️',raised,'QcJc','C','F'],
    ],'兩手都要補 3.1bb，花色也會改變 HJ 還能拿到的組合。',1),
    comparison:firstBets('30bb，HJ 過牌後 BTN 的下注分配',{'A62 彩虹':dry+'-X','765 聽花':connected+'-X'},
      '2.2bb 仍在四成底池以內。兩邊都以小注為主，不能把小注當成單一尺寸。',2)},
  ],
  rule:'面對過牌，拿價值牌先找哪些較弱的牌願意跟注、哪些還會主動加注，再看自己擋掉幾組。拿詐唬牌則反過來，找一手領先自己又會棄牌的牌。被跟或被加注後，還能在哪些轉牌繼續？把這三個問題想過，才知道要不要放棄免費看牌的機會。',
};

const open='c30-SB-Ad6s2h',walk='limp-Ad6s2h',isolated='iso-Ad6s2h';

export const blinds={
  id:bvb,unit:bvb,sources:['core-board-blind-pairs','reply-blinds','bb-flop-price'],
  title:'盲戰的翻牌策略，先分清楚 SB 開池、limp 和 limp-call',
  intro:'30bb，棄牌到 SB。兩家都投入 3.5bb，加上前注，底池 8bb，後手各 26.5bb。翻牌 A🔷6♠️2❤️，輪到 SB。光知道這些還不夠。SB 直接開池被跟，這裡幾乎每手都打。SB 先 limp 再跟注 BB 的加注，卻每手都過牌。',
  nodeIds:[open,isolated,isolated+'-X',walk,open+'-B',open+'-vs-R4'],focus:'AKs',holding:'AhKh',
  sections:[
    {title:'從 AK 開始追，誰能帶著最強的頂對進來？',paragraphs:[
      'SB 拿 AKs 會直接開到 3.5bb。BB 面對開池時，AK 都會再加注。沿著開池、跟注這條線走，AK 留在 SB，BB 雖然還有慢打的 AA，卻少了整批能用踢腳壓制對方的頂對。',
      '如果 SB 先 limp，還剩哪些強 A？AKs 和 AA 都已經拿去開池了，AKo 倒有 17% 會 limp。但遇到 BB 加到 3.5bb，這些 AKo 全都再加注，其中約 93% 直接全下。',
      '所以當 SB 只是跟注 3.5bb，範圍裡仍有 A2s 這種兩對，卻不會有 AK。反過來 BB 既能有 AK，也能有 AA。底池和後手都跟剛才一樣，這次 SB 全過牌，BB 幾乎都 c-bet。',
    ],range:grid('A🔷6♠️2❤️，SB 先行時，先找 AKs，再看 A2s','AKs',{'SB 開池':open,'limp-call':isolated,'limp 過牌':walk})},
    {title:'BB 沒有加注，兩邊都還剩哪些 Ax？',paragraphs:[
      'SB limp、BB 過牌，底池只有 3bb。BB 拿 AKs 會加注，A5s、A2s 卻可以過牌。SB 自己也把這兩手留在 limp 範圍。決定要不要下注時，兩邊依然有不少頂對和兩對。',
      'SB 拿 A2s 最常打 1bb。先看 BB 的回應圖，拿 A5o 約 77% 跟注，其餘會加到 3.5bb。再扣掉 SB 實際拿的牌，SB 拿 A♠️2♠️ 時，BB 的 A5o 約 75% 跟注，換成 SB 拿 A☘️2☘️ 時約 81%。不管哪個花色，兩對都能向頂對拿價值。換成拿 54s 打 1bb，連 QJo 都有約 95% 跟注。這筆下注能打掉的高牌有限，54s 被跟以後還能等一張 3 就很重要。',
    ],range:grid('A62 的 limp pot，小盲打 1bb，大盲怎麼回應？','A5o',{'BB 防守':walk+'-vs-R1'}),
    chart:exhibit(bvb,1,'SB 開池與 limp-call 的底池相同，結果剛好相反。limp 後 BB 過牌時，兩家都沒有翻前加注者。',1)},
    {title:'看到 765，原本會加注的高牌還有多少優勢？',paragraphs:[
      '翻牌換成 7🔷6☘️5☘️。BB 拿 76s 或 87s 面對 limp 可以過牌，這兩手不會跟著 AKs 一起加到 3.5bb。SB 卻能拿它們 limp-call，分別中兩對、頂對加雙頭順。於是原本在 A62 全過牌的 SB，到了 765 會領打約 22%。',
      '回頭看 BB 不加注的 limp pot。這次 BB 的 76s、87s 還在，SB 反而整段過牌。翻前跟注方少了 AK，和翻牌後沒有強牌，是兩回事。每換一張翻牌，就得再找一次哪些翻前沒加注的牌現在變得特別強。',
    ],chart:exhibit(bvb,2,'同樣是 SB 先行，765 上的下注順序和 A62 不同。注意 BB 哪條線保留了 76s、87s。')},
    {title:'同樣是疊牌面，三條的踢腳差在哪裡？',paragraphs:[
      '固定 SB limp-call。J❤️8❤️8🔷 和 Q❤️Q🔷6❤️ 都有兩張紅心。SB 在 J88 上約 12% 帶 8，在 QQ6 上也約 12% 帶 Q，領打率卻從約 49% 降到 1%。帶 8 和帶 Q 的牌裡，還包括 J8、Q6 這些葫蘆。只看 SB 有多常中三條以上，很難理解這個落差。',
      'BB 在 QQ6 還有不少 AQ，拿 A♠️Q☘️ 對 SB 整段範圍約有 93% equity。J88 換成 A🔷8♠️ 約 88%。圖中把門檻設在九成，是為了看清楚最強那一小群牌的差距。兩手明明都很強，卻剛好落在門檻兩邊。不能把沒超過九成的牌都當成弱牌。',
    ],chart:exhibit('core-board-blind-pairs',2,'兩張翻牌上，SB 達到九成 equity 的比例接近。差別出在 BB 的最強牌還剩多少。'),
    range:grid('SB limp-call，再看兩種疊牌面的領打','98s',{'J88':'iso-Jh8h8d','QQ6':'iso-QhQd6h'},1)},
    {title:'換到 BB，跟這一注會拿到哪些好轉牌？',explains:['bb-flop-price'],paragraphs:[
      '回到 SB 開池、BB 跟注，翻牌 A🔷6♠️2❤️。SB 往 8bb 打 4bb，跟注後底池 16bb。若直接攤牌需要 25% equity。BB 的 J♠️T🔷 有約 37% 卻棄牌，8♠️7♠️ 只有約 24% 反而跟注。',
      '轉牌出 5♠️，87 同時多了同花聽牌和雙頭順。JT 還是沒對，河牌就算再來黑桃也無法成花。跟 4bb 只保證能看轉牌。轉牌再遇到下注時，能不能跟下去甚至主動加注，才決定現在這筆跟注的價值。',
    ],range:grid('SB 開池後在 A62 下注，BB 如何防守？','87s',{'2bb':open+'-B','4bb':open+'-vs-R4'}),
    comparison:defence('同一張 A62，BB 面對 SB 下注',{'開池打 2bb':open+'-B','開池打 4bb':open+'-vs-R4','limp 打 1bb':walk+'-vs-R1'},
      '最後一列底池只有 3bb。遇到兩個不同尺寸就改用同一套防守比例，會忽略兩邊翻前的差異。',1)},
  ],
  rule:'BvB 固定是 BB 有位置，但好牌不一定在同一邊。先找翻前是哪一家加注，再找當時選過牌、平跟或 limp 的牌裡，哪些剛好配上這張翻牌。判斷防守時，再把後兩街能實現多少 equity 算進來。',
};
