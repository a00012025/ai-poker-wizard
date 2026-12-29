import {grid,exhibit,firstBets,defence,comboEV} from './evidence.js';

const hj='srp35-lj-hj-QhTd4h',co='srp35-lj-co-QhTd4h',btn='srp35-lj-btn-QhTd4h';
const btnAfterHJ='srp35-hj-btn-QhTd4h-X';
const first={'對 HJ':hj,'對 CO':co,'對 BTN':btn};
const reply=hj+'-X-vs-R3p8';
const aj8='srp60-co-btn-AhJd8c',aj8ip='srp60-co-sb-AhJd8c-X';

export const openseat={
  id:'same-board-two-more-queens',unit:'core-oop-field',sources:[
    '@same-board-two-more-queens','middle-flat-diamonds','middle-flat-five',
    'middle-flat-eights','middle-flat-gutshot','middle-flat-seven','middle-flat-two-jacks',
    'middle-flat-heart-ten','middle-flat-black-fives','middle-flat-three-sets',
    '@same-board-which-ace','middle-flat-two-backdoors',
  ],
  title:'固定 LJ 開池，平跟的人從 HJ 換到 BTN，底對更強卻更常過牌？',
  intro:'35bb，LJ 拿 A🔷4🔷 開到 2.2bb，後面只有一家平跟，底池 6.9bb。翻出 Q❤️T🔷4❤️。對 HJ，LJ 不到四分之一會下注，對 BTN 卻有四成多。但手裡這一組底對加後門花，下注的方向剛好反過來。先看整個範圍多打的是哪個尺寸，再來看底對的用途。',
  nodeIds:[hj,co,btn],focus:'A4s',holding:'Ad4d',
  sections:[
    {title:'換成 BTN 平跟，A4 的底對多贏了哪些牌？',paragraphs:[
      'HJ 平跟，身後還有四個位置能 squeeze。BTN 只剩兩盲。沿著翻前範圍圖看，22 和 33 加起來，HJ 只有約 1.7 組平跟，BTN 卻有完整十二組。76s 從零增加到接近四組，KJo 從不到兩組增加到接近十二組。',
      'A🔷4🔷 對 HJ 平跟的牌約有 37% equity，對 BTN 接近 47%。22、33 和 76s 都落後這手 A4，連 KJo 也是目前輸給底對、卻有機會反超的雙頭順。BTN 多跟的牌，一部分怕你下注，一部分卻正想跟你打。',
    ],range:grid('LJ 開池後三個位置的回應，先看 33，再看 KJo','33',{'HJ':'d35-LJ-HJ-2','CO':'d35-LJ-CO-2','BTN':'d35-LJ-BTN-2'}),
    chart:exhibit('middle-flat-diamonds',1,'固定 LJ 的 A🔷4🔷，這裡算的是各手牌平跟進來的組合數。',1)},
    {title:'多打的小注和底對想打的尺寸不同',paragraphs:[
      '過牌以外，LJ 對 HJ 最常用的是 3.8bb。換到 BTN，單是 1.4bb 就從約 2% 增加到 19%。面對更多沒中的高牌和小對，LJ 可以便宜地讓這些牌決定要不要再跟一次。',
      '只看 A🔷4🔷 打 3.8bb，對 HJ 約 69%，對 CO 約 35%，對 BTN 只剩約 7%。把其他尺寸也算進來，這手底對對 HJ 只有約兩成過牌，對 BTN 卻有約 64% 過牌。自己本來就贏過 BTN 多跟進來的小對子，下注讓它們棄牌的幫助有限。三個位置都還有 KJ 這類不願意放棄的聽牌，底對過牌也能保留攤牌的機會。',
    ],comparison:firstBets('LJ 在 QT4 先行，後兩欄是下注占底池的比例',first,'從 HJ 到 BTN，增加最多的是四成底池以內的小注。'),
    range:grid('回到開池者，選 A4s 裡的方塊組合','A4s',first,1)},
    {title:'LJ 打 1.4bb，多留住哪一批牌？',paragraphs:[
      '先不換位置，只看 BTN。LJ 打 1.4bb，BTN 拿 22 和 33 都有七成以上跟注。改打 3.8bb，這兩手棄牌都超過 97%。反過來，拿 KJo 面對兩個尺寸幾乎都不棄。',
      '再看 76s。兩個尺寸都能打掉黑桃和梅花的組合，7❤️6❤️ 有同花聽牌，幾乎每次都跟。LJ 拿底對打大，最容易趕走的是自己已經領先、又不太怕被反超的小對子。想向這些牌拿價值，1.4bb 反而留得住它們。',
      '換個位置再驗證一次。LJ 打 1.4bb，7🔷6🔷 在 CO 約 62% 加注，在 BTN 卻有約 82% 棄牌。看 EV，兩個位置跟注比棄牌都只多不到 0.02bb，加到 4.6bb 的差距也不到 0.02bb。這種邊緣牌不值得花時間硬記。比較穩定的是有沒有同花聽牌。7❤️6❤️ 在兩個位置都幾乎每次跟注，EV 都超過 3.5bb。',
    ],range:grid('面對 LJ 下注，從 33 比到 KJo 和 76s','33',{'BTN 對 1.4':btn+'-vs-R1p4','BTN 對 3.8':btn+'-vs-R3p8','CO 對 1.4':co+'-vs-R1p4'})},
    {title:'後門花能幫忙，但能不能打大還要另外看',paragraphs:[
      '轉牌一張 2🔷，對上 Q☘️J☘️，A♠️4♠️ 靠三張 A 和兩張 4，還有五張河牌能贏。A🔷4🔷 則多九張方塊。對方拿 A☘️Q🔷，河牌 A 反而讓他拿到更大的兩對，還得扣掉他手裡的 Q🔷。真正能贏的只剩十張。',
      '回頭核對翻牌 EV，對 HJ 或 BTN，3.8bb 和過牌都只差約 0.005bb，可能受收斂影響。兩桌都改打 8.6bb，損失反而都超過 0.1bb。實戰上先避免把能偶爾下注的底對，打成每次都要下大注。',
    ],chart:exhibit('middle-flat-diamonds',5,'縱使下注頻率相差超過 60%，真正值得避免的尺寸卻一樣。',1)},
    {title:'開池者過牌，哪些沒中對的牌值得下注？',paragraphs:[
      'LJ 過牌。HJ 拿 A♠️5♠️，連後門花都沒有，卻有約三分之二打 3.8bb。這一注打掉了約二十三組 55 到 99，還有約十五組 A6s 到 A9s、A9o。這些牌目前全部贏你。AK 和 KJ 幾乎打不掉。',
      '再站回 LJ。8♠️8☘️ 對這一注約有 42% equity，K♠️J🔷 只有約 40%。只挑 HJ 有 Q 的時候，88 卻降到約 9%，KJ 還有約 35%。對方願意再投入籌碼的時候，KJ 還有 A 和 9 讓自己補順，88 對頂對往往只剩兩張 8。',
      '現在換成 BTN 平跟。LJ 過牌後，BTN 拿 A❤️K❤️ 有 59.6% 跟著過，換成 K❤️J❤️ 卻只剩 3.6%。把開池位置換成 HJ，同樣過牌到 BTN，兩手的過牌率分別是 86.8% 和 2.7%。為什麼聽最大同花的 AK 反而更常過牌？',
      'BTN 拿 K❤️J❤️ 打 3.8bb，光看 A8 和 A9，就能打掉 LJ 約 13 組、HJ 約 24 組。這些牌目前都贏 K high，卻都輸給 AK。就算對手跟注，KJ 還有雙頭順加同花聽牌，對兩家的跟注範圍各有約 61% equity。',
      '兩手都有很強的聽牌，打掉 A high 對 KJ 卻更有幫助。兩種情境裡，K❤️J❤️ 打 3.8bb 和過牌的 EV 都只差約 0.002bb，不需要硬記下注頻率。',
    ],range:grid('HJ 打 3.8bb，先看 LJ 的 88 和 KJo。換到 BTN，選 AKs 和 KJs 裡的紅心組合，再看開池方拿 A8、A9 怎麼回應。','88',{
      'HJ 對 LJ':hj+'-X','LJ 回應 HJ':reply,
      'BTN 對 LJ':btn+'-X','LJ 回應 BTN':btn+'-X-vs-R3p8',
      'BTN 對 HJ':btnAfterHJ,'HJ 回應 BTN':btnAfterHJ+'-vs-R3p8',
    },2),
    chart:comboEV('LJ 過牌後遇到 3.8bb，跟注比棄牌多賺多少？',[
      ['8♠️8☘️',reply,'8s8c','C','F'],['K♠️J🔷',reply,'KsJd','C','F'],
    ],'8♠️8☘️ 每次都棄牌，K♠️J🔷 約有 96% 跟注。兩手的翻牌勝率很接近，但對上頂對時，KJ 有更多能反超的轉牌。',1)},
    {title:'平跟的人換到小盲，連過牌的代價都變了',explains:['same-board-lead-nine'],paragraphs:[
      '60bb，CO 開到 2.3bb，A❤️J🔷8☘️，手上 A♠️K❤️。BTN 平跟時還有 AJo。換成小盲跟，AJo 全去 3bet。手上的 A♠️ 擋掉 A♠️J♠️，對小盲能減少的 AJ 比例更高。',
      '對 BTN，CO 打 5.9bb 或 8.9bb 和過牌相差不到 0.01bb。換成小盲過牌，CO 打 5.5bb 或 8.25bb 都比過牌多賺 0.4bb 以上。前一桌過牌還可能等到 BTN 下注，後一桌過牌就直接發轉牌。少了不同花 AJ 和自己有最後行動權，兩件事都會影響頂對想不想現在收費。',
      '先看 BTN 平跟那一桌。CO 過牌後，這次換 BTN 打 5.9bb。CO 的 A♠️K❤️ 幾乎每次都加注，8♠️8🔷 卻有 69.2% 只跟。假設 BTN 拿 T🔷9🔷，轉牌 Q☘️ 讓他成順。頂對只剩三張 T 能反超，暗三條卻有十張牌能補葫蘆或四條。讓對手再看一張，兩手承擔的風險不同。',
      '換到小盲平跟那一桌。小盲過牌，CO 打 5.5bb。小盲拿 T♠️9♠️ 有 99% 跟注，拿 K♠️Q♠️ 也有 98.8%。跟注比棄牌多賺的 EV 卻分別是 3.42bb 和 0.32bb。還是看轉牌 Q☘️，T9 已經反超 AK，KQ 雖然中對，卻還是輸給每一手 Ax。',
      '那小盲拿 T9s 可以直接領打嗎？拿 T❤️9❤️ 聽雙頭順，對 CO 全部過牌，對 BTN 卻有約三成先打。對 CO，小盲的 AJo 全部拿去 3bet，T9o 一律棄牌。換成對 BTN，平跟以後卻有約 5.2 組 AJo 頂兩對，還有約 4.4 組 T9o 聽雙頭順。這時 T❤️9❤️ 領打 2.2bb 和過牌差不到 0.01bb，對 CO 卻少賺約 0.16bb。',
    ],range:{...grid('CO 拿 AK，過牌之後還有機會加注嗎？換到小盲，先比較 T9s 和 KQs 怎麼跟注，再看 T9s 會不會領打。','AKo',{
      'CO 對 BTN':aj8,'SB 過牌後的 CO':aj8ip,
      'CO 面對 5.9bb':aj8+'-X-vs-R5p9','SB 面對 5.5bb':aj8ip+'-vs-R5p5',
      'SB 對 CO':'srp60-co-sb-AhJd8c','SB 對 BTN':'srp60-btn-sb-AhJd8c',
    },2),handsBySpot:['AKo','AKo','AKo','T9s','T9s','T9s']},
    chart:exhibit('same-board-which-ace',1,'兩組 AK 的另一張都是 K❤️。在小盲那一桌，A♠️ 比 A🔷 多擋掉一半 AJ。',1)},
    {title:'輪到暗三條拿價值，小盲能有幾組頂對跟注？',explains:['same-board-red-ten','same-board-one-royal','same-board-fourth-queen'],paragraphs:[
      '回到 35bb 的 Q❤️T🔷4❤️。這次 HJ 開到 2.2bb，小盲跟注後過牌。底池 6.4bb，HJ 拿黑色 44 打 2.1bb，小盲約有 15.4 組頂對願意跟，還有約 3.1 組會過牌加注。HJ 拿黑色 QQ，前者只剩約 5.4 組，後者連一組都不到。',
      '拿黑色 44 下注比過牌多賺約 0.29bb，QQ 只多約 0.003bb。不過黑色 TT 也能留下同樣多的頂對，下注卻只多約 0.005bb。算組合能指出價值來自哪裡，還要跟過牌的 EV 一起看。',
      '換成 LJ 開池。小盲過牌，LJ 拿 Q♠️Q☘️ 有 18.8% 跟著過，換成 Q♠️Q🔷 卻只過牌 2.6%。差別之一是留給小盲的最後一張 Q。拿兩張黑 Q，只剩 Q🔷，偏偏 T🔷 在桌上，小盲又不會平跟 QTo，於是一組頂兩對都沒有。拿走 Q🔷，就留給小盲一組 Q☘️T☘️。這一組遇到 2.1bb，每次都會加注。',
      '現在換到小盲面對 HJ 的 2.1bb。拿 Q♠️T☘️ 約九成加到 7.95bb，拿 Q♠️T❤️ 只有 14%。後者擋掉對手的 A❤️T❤️、T❤️9❤️，兩手跟注和加注其實都差不到 0.01bb。拿黑色 44 就不同了。加到 7.95bb 比跟注多賺約 0.49bb。這才是實戰值得優先把握的加注。',
    ],chart:exhibit('same-board-one-royal',4,'上三列是小盲用一對 Q 跟注的組數，下三列是加注，分別扣掉 HJ 的兩張黑色底牌。'),
    range:grid('先比較 HJ 和 LJ 的 44、QQ。小盲拿 QTo，面對 HJ 開池有 30.4% 平跟，面對 LJ 則在翻前就一律棄牌。','44',{
      'HJ 下注':'srp35-hj-sb-QhTd4h-X','LJ 下注':'srp35-lj-sb-QhTd4h-X',
      'SB 對 HJ':'srp35-hj-sb-QhTd4h-X-vs-R2p1','SB 對 LJ':'srp35-lj-sb-QhTd4h-X-vs-R2p1',
    },2)},
  ],
  rule:'後位平跟越寬，先辨認多出來的是怕小注的高牌，還是能繼續的聽牌。整體可以多打小注，已經贏過前一批牌的底對卻未必跟著多打。換到有位置時再問一次，自己過牌會不會錯過這一街唯一能收費的機會？',
};

const hco='srp35-hj-co-QhTd4h',three=hco+'-vs-R3p8',raised=three+'-vs-RAI';
const sizes={'1.4bb':hco+'-vs-R1p4','3.8bb':three,'5.75bb':hco+'-vs-R5p75'};

export const fieldraise={
  id:'middle-flat-five-raises',unit:'core-oop-field',sources:[
    'middle-flat-king-block','middle-flat-shoving-aces','middle-flat-small-flush',
    'middle-flat-two-tens','middle-flat-ace-jack',
  ],
  title:'平跟進來的超對，遇到小注能加，遇到大注怎麼只剩跟注？',
  intro:'35bb，HJ 開到 2.2bb，CO 這次拿 K♠️K☘️ 平跟，後面都棄牌。Q❤️T🔷4❤️，底池 6.9bb，兩家各剩 32.8bb。遇到 1.4bb，KK 有六成多會加注，換成 5.75bb 卻全部跟注。先弄清楚對手這一注有哪些牌，再考慮加到多少。',
  nodeIds:[sizes['1.4bb'],three,sizes['5.75bb']],focus:'KK',holding:'KsKc',
  sections:[
    {title:'大注裡的強牌多了幾組？',paragraphs:[
      '先從 HJ 看。翻牌約 84% 過牌，打 1.4bb 只有約 1%，3.8bb 和 5.75bb 才是主要的下注尺寸。固定 CO 拿兩張黑 K，算一下 HJ 下注裡目前領先 KK 的 AA、兩對和暗三條。',
      '從 3.8bb 到 5.75bb，這些牌只從約 2.83 組增加到 2.89 組。真正改變的是其餘的牌。整體下注從約 21 組降到 13 組，於是領先 KK 的比例從 13% 增加到 23%。你面對的價格變差，願意先放這麼多籌碼進來的弱牌也變少。',
    ],range:grid('HJ 在 QT4 的 c-bet，從 AA 看到 KJ 和同花聽牌','AA',{'HJ 先行':hco}),
    chart:exhibit('middle-flat-five-raises',2,'每個尺寸裡的 AA 已經包含在全部領先 KK 的牌當中。',1)},
    {title:'遇到小注和大注，KK 分別加到多少？',paragraphs:[
      '遇到 1.4bb，K♠️K☘️ 約 36% 跟注，其餘大多加到 4.6bb 或 6.75bb。這兩種加注和跟注的 EV 都差不到 0.01bb。遇到 5.75bb，卻每次都跟注。換成 K❤️K☘️，面對大注也一樣。',
      '只跟注，還能向哪一手牌拿價值？例如 HJ 拿 A♠️Q♠️ 有 20.5% 會打 5.75bb。固定這兩手牌，把轉牌和河牌發完，K♠️K☘️ 有 80.2% equity。先只算這一注，兩家各放 5.75bb，合計 11.5bb。假設後面都不再下注，KK 平均分回約 9.22bb，扣掉自己跟的 5.75bb，光這一注就多賺約 3.47bb。原本底池的 6.9bb 另計。',
      '如果加到 11.8bb，就得看 AQ 願不願意再補 6.05bb。別忘了 HJ 原本打 5.75bb 的牌還有 AA、QT 和 44。有趣的是，QQ、TT 都不用這個尺寸，44 卻有 32.8% 會打這麼大。把上圖切到 5.75bb，CO 拿 QJs、JTs 每次都跟注。拿最小的暗三條，剛好一張 Q、一張 T 都沒擋到。',
      '回到 CO，K♠️K☘️ 對上整個 5.75bb 的下注範圍只剩 60.8% equity。把後續行動也算進去，加到 11.8bb 反而比跟注少賺約 0.52bb。對手已經願意拿較弱的頂對打大注，不一定要再加注才能拿價值。',
    ],comparison:defence('同一張翻牌，CO 面對 HJ 的三種下注',sizes,'拿黑 KK 面對 1.4bb 常常加注，面對 3.8bb 就已經幾乎都跟。'),
    range:grid('從 KK 切到 AA，哪一手在 3.8bb 還願意加注？','KK',sizes,1)},
    {title:'多一張 A❤️，為什麼能讓全下消失？',paragraphs:[
      '固定 HJ 打 3.8bb。CO 拿 A🔷A☘️ 有約 76% 全下，A❤️A☘️ 卻完全不推。第一手留給 HJ 約 3.51 組兩張紅心的聽牌，第二手只剩約 2.09 組。手上有 A❤️，對手少了最想繼續的堅果同花聽牌，自己在第三張紅心出來時也更有機會繼續。',
      '回到 HJ，要判斷對手能不能拿 AA 推。你拿 A❤️2❤️，雖然擋掉一半 AA，擋掉的正好都是不推的組合，能全下的還有約半組。換成 A🔷4🔷，只剩約 0.12 組。阻擋效應要算到最後一次行動。',
    ],chart:exhibit('middle-flat-shoving-aces',2,'前一個數字是翻前平跟的 AA，後一個才是面對 3.8bb 直接全下的 AA。',1)},
    {title:'小同花聽牌面對全下，哪一手剛好能跟？',paragraphs:[
      'HJ 還要跟 29bb，跟完底池 72.5bb，需要約 40% equity。8❤️7❤️、7❤️6❤️、6❤️5❤️ 對 A🔷A☘️ 都只有約 39%。對 K☘️J❤️ 的差距才出現，依序約有 45%、46%、47%。一旦轉牌來 3❤️，65 在河牌還能靠 2❤️ 或 7❤️ 補同花順，這兩張河牌雖然會讓對方補到更大的同花，卻贏不了同花順。',
      '對整個全下範圍，6❤️5❤️ 接近打平，8❤️7❤️ 跟注少賺約 0.45bb。換成 9❤️8❤️，多了 J 能補順，還擋住 A❤️9❤️，跟注比棄牌多賺將近 4bb。比起背哪一手小同花偶爾能跟，先抓聽花再加卡順的差別。',
    ],range:grid('HJ 打 3.8bb，CO 推 32.8bb。比較 65s、87s 和 98s 的紅心組合','98s',{'HJ 面對全下':raised}),
    chart:comboEV('跟注全下減去棄牌的 EV',[
      ['8❤️7❤️',raised,'8h7h','C','F'],['7❤️6❤️',raised,'7h6h','C','F'],['6❤️5❤️',raised,'6h5h','C','F'],['9❤️8❤️',raised,'9h8h','C','F'],
    ],'全下只占 CO 面對 3.8bb 的約 0.8%。這些是已經碰到全下時的差距。',1)},
    {title:'如果 HJ 先過牌，誰拿聽牌去加注？',paragraphs:[
      '同一桌，HJ 先過牌，CO 打 3.8bb。HJ 的 A☘️K❤️ 有約 71% 過牌加注，A❤️K☘️ 只有約 37%。兩手都能用 J 補順，對下注範圍都有五成左右 equity。拿 K❤️ 還留給對手不少 A❤️ 帶小張的聽牌，拿 A❤️ 則擋住更多紅心。',
      '拿到堅果同花聽牌 A❤️K❤️ 反而約 99% 跟注。這手擋掉兩排聽花，對方還能用兩張紅心下注的只剩約 1.88 組。兩手只有一張紅心的 AK，加到 11.8bb 跟平跟差不到 0.01bb，頻率可能受收斂影響。先記得堅果同花聽牌很適合跟注，別把所有 AK 都拿去過牌加注。',
    ],range:grid('HJ 過牌，先看 CO 打 3.8bb 的範圍，再看 HJ 怎麼回應','AKs',{'CO 下注':hco+'-X','HJ 回應':hco+'-X-vs-R3p8'}),
    chart:exhibit('middle-flat-king-block',0,'紅心從零張、一張到兩張，加注頻率並沒有一路上升。',1)},
  ],
  rule:'用超對加注，先看對面這個尺寸裡剩下多少較弱的價值牌和能跟注的聽牌。要判斷自己擋到什麼，沿著翻前平跟、翻牌下注、再加注逐步扣掉。擋住一半 AA，不一定擋到任何一組會推的 AA。',
};
