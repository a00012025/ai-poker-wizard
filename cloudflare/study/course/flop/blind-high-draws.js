import {grid,exhibit,firstBets} from './evidence.js';

const jack='iso-Jd5h3h',nine='iso-9h7h3d';
const jackLead=jack+'-vs-R6',nineLead=nine+'-vs-R6';
const jackCheck=jack+'-X',nineCheck=nine+'-X';
const nineBet=nineCheck+'-vs-R6';

export const blindNines={
  id:'blind-flop-tens',unit:'core-bvb',sources:[
    'core-board-scattered-nines','core-blind-path-heart','@blind-connected-ace-heart',
    '@blind-connected-king-jack','bb-flop-heart',
  ],
  title:'30bb 盲戰，J53 和 973 都沒有現成的順子，為什麼一對 6 差這麼多？',
  intro:'SB 補盲，BB 加到 3.5bb，SB 跟。翻牌底池 8bb，兩家各有 26.5bb。J🔷5❤️3❤️，小盲領打 6bb，大盲的 66 約三分之一直接推。翻牌換成 9❤️7❤️3🔷，一樣是小盲打 6bb，66 每次都棄。先看兩邊的對子，再看為什麼同樣打 6bb，有時連 Q high 都能跟注全下。',
  nodeIds:[jack,nine],focus:'87s',holding:'8d7d',
  sections:[
    {title:'先看小盲過牌的時候，TT 和 AA 各想打多大？',paragraphs:[
      '小盲過牌。大盲拿 T♠️T☘️，在 J53 只打約兩成，在 973 每次都打。同樣下 6bb，跟過牌比，在 J53 少賺 0.35bb，到了 973 多賺 0.46bb。',
      '扣掉黑色 TT，只看小盲過牌的範圍。J53 有 13.2% 是頂對，973 只有 7.1%。J53 上，大盲整體只有 1.5% 打 6bb，這組 TT 完全不用這個尺寸。打到 6bb，還能向小盲的 Q5s 收費，但 QJo 這批頂對約 97% 會跟。',
      '換成 973，TT 連頂對都能贏。大盲打 6bb，小盲的 K7o、Q7s 幾乎都跟，K9s 約 92% 直接推。黑色 TT 對跟注範圍有 69.5% equity，遇到過牌全下甚至還有 71.2%，每次都跟。',
      'QJo 現在變成兩張高牌，約 62% 棄牌。Q🔷J☘️ 對黑色 TT 有 24% equity，卻每次都棄。Q❤️J☘️ 多了後門花，對 TT 有 28%，對大盲的下注範圍則有 41%，每次都跟。前者被打掉，TT 得到保護，後者願意跟，TT 就能拿價值。再往上看，KJo 只棄約三分之一，KQo 全跟，AJ 早就不在小盲的範圍裡。',
      'A❤️A🔷 兩邊都能向頂對收費，也不怕 KQ 只中一對。在 J53，這手 AA 約 96% 打 2bb。換成 973，小盲本來就會拿一些 9x 領打，過牌後留下的頂對少了。這次 AA 有約三分之一會 check back。',
    ],comparison:firstBets('翻前固定大盲加到 3.5bb，兩張翻牌誰比較常打？',{
      'J53 小盲':jack,'973 小盲':nine,'J53 大盲':jackCheck,'973 大盲':nineCheck,
    },'小盲看的是領打。大盲看的是小盲已經過牌時的 c-bet。'),
    range:{...grid('先看大盲的 TT，再比小盲拿 QJo 面對 6bb 的回應','TT',{
      'BB J53':jackCheck,'BB 973':nineCheck,'SB J53':jackCheck+'-vs-R6','SB 973':nineBet,
    },1),handsBySpot:[null,null,'QJo','QJo']}},
    {title:'小盲領打 6bb，66 推完還有更弱的牌願意跟嗎？',paragraphs:[
      'J53 上，大盲拿 6♠️6☘️ 推到 26.5bb，小盲的 A5s、K5s 都跟。可是領打後願意跟注的這批牌裡，一對 5 只有約 1.45 組，頂對卻有 9.30 組。66 被跟只有 27.3% equity。小盲還有 42.6% 會棄牌。把這兩種結果算在一起，全下賺約 0.32bb，只比平跟多 0.05bb。',
      '被打掉的牌裡有 8🔷7🔷。對 6♠️6☘️，這手 87 還有 30% equity。對 9♠️9☘️，連中一對都追不上，只剩約 9%。同樣領先，66 比 99 更需要保護。',
      '換成 973，66 連一對 7 也贏不了。面對 6bb，6♠️6☘️ 雖有約 42% equity，卻很難應付後續下注。跟注比棄牌少賺 1.19bb，直接推少賺約 2.65bb。',
      '回到 J53。6♠️6☘️ 會擋掉小盲領打的 J♠️6♠️ 和 J☘️6☘️，卻沒有擋到 K🔷6🔷 和 Q🔷6🔷。換成 6♠️6🔷，多碰到一手頂對，又少碰到兩手落後的牌。這兩組 66 從幾乎每次加注，變成約 56% 棄牌、其餘跟注。',
    ],range:grid('小盲先打 6bb，大盲的 66、99 和 54o','66',{'J53':jackLead,'973':nineLead}),
    chart:exhibit('blind-connected-sixes',1,'固定 J53，扣掉大盲兩張牌，再算小盲領打的組數。J🔷 已經在桌上，6🔷 擋不到同花 J6。',1)},
    {title:'從小盲看，兩組 87s 跟注全下的 EV 怎麼會差到十幾個大盲？',paragraphs:[
      'J53 小盲打 6bb，大盲推到 26.5bb。拿 8🔷7🔷 補 20.5bb，跟注比棄牌少賺 5.60bb。換 8❤️7❤️ 卻多賺約 11bb。光是對剛才的 6♠️6☘️，勝率就從三成升到約 55%。',
      '大盲只加到 17bb，8❤️7❤️ 約 99.9% 全下。此時大盲只要再補 9.5bb 爭 61bb，門檻約 15.6%。連 6♠️6☘️ 對小盲再推的範圍都有約 25%，足夠跟注。',
      '大盲拿 66 加注，打掉兩張高牌有保護作用。小盲拿紅心 87 推，對手就算不棄牌也有足夠的勝率。這裡跟和推的 EV 差不到 0.001bb。',
    ],range:grid('J53，小盲領打 6bb，再比較大盲的兩種加注','87s',{'加到 17':jackLead+'-vs-R17','直接全下':jackLead+'-vs-RAI'}),
    chart:exhibit('blind-connected-heart-eight',1,'同一組 87s，對手的口袋對從 66 換到 88，本來能靠中一對反超的機會也逐步消失。',1)},
    {title:'拿一張紅心，阻擋同花聽牌和自己能反超是兩件事',paragraphs:[
      'J53 小盲領打 6bb，大盲拿 A♠️6🔷 跟注虧 0.63bb，A❤️6🔷 卻賺 0.36bb。拿 A❤️ 擋掉了最大同花聽牌嗎？分別扣掉兩手 A6，小盲拿雙紅心打 6bb 的組合都約 2.78 組。',
      '看小盲拿 Q❤️4❤️，轉牌 K❤️。A♠️6🔷 和 A♠️6❤️ 都追不上對方的同花。A❤️6🔷 卻還有七張紅心能反超。這次 A❤️ 改變的是自己的贏法。',
      '小盲過牌、大盲打 2bb，換小盲拿 A❤️6🔷，反而擋住約一半大盲會下注的同花聽牌。這次同時有後門花和阻擋效果，約 99% 過牌加到 8.6bb。',
    ],range:grid('J53，兩次都看 A6o，換成不同位置面對下注','A6o',{'BB 對 6':jackLead,'SB 對 2':jackCheck+'-vs-R2'}),
    chart:exhibit('blind-connected-ace-heart',2,'大盲手上的 A❤️ 擋不到小盲這批聽花，6❤️ 卻可以擋到 Q❤️6❤️、8❤️6❤️ 等組合。',1)},
    {title:'再發一次 973，兩家都打 6bb，誰的 Q high 能跟注全下？',explains:['blind-connected-queen-ten-price'],paragraphs:[
      '拿 Q❤️T☘️ 打 6bb 被推到 26.5bb，補 20.5bb 跟注要 33.6%。在大盲打，被小盲過牌全下，有 37.8% equity，跟注多賺 2.54bb。在小盲領打，被大盲推，卻只有 27.1%，跟注虧 3.98bb。',
      '扣掉 QT，小盲過牌全下約 38% 沒中對，像 J☘️T❤️、T♠️8❤️ 都輸給 Q high。大盲對領打全下時，沒中對的只占 17%，還有 A♠️T❤️ 這種已經贏你的牌。',
      '轉牌同樣發 T🔷，對 J☘️T❤️ 只怕三張 J、四張 8。對 A♠️T❤️，卻只剩三張 Q 能贏。想抓詐，先確認對手有哪些沒中的牌還贏你。',
    ],range:grid('973，兩邊面對 6bb，找出會全下的 T8、JT 和 AT','T8o',{'SB 過牌後':nineBet,'BB 對領打':nineLead}),
    chart:exhibit('blind-connected-queen-ten-price',2,'把全下範圍拆成一對和沒中對兩群。QT 在兩桌對一對都跟不起，真正的差距來自對手沒中對的那一群。',1)},
    {title:'不用打光，只補 11bb，真的便宜很多嗎？',explains:['blind-connected-eights-price'],paragraphs:[
      '973，大盲拿 8♠️8☘️ 打 6bb。小盲推，你有 32.6% equity，剛好不夠。只加到 17bb，補 11bb 爭 42bb，需要 26.2%。你有 33.2%，卻還是超過 99% 棄牌。',
      '跟完兩家都剩 9.5bb。小盲拿 9☘️6☘️，轉 2❤️，沒有紅心的 88 只剩兩張 8 能贏。換 8♠️8❤️，還多九張紅心。面對 17bb，前者跟注虧約 0.21bb，後者賺約 0.83bb。',
      '碰到全下，直接看對全下範圍的勝率。跟完還有籌碼，得像這手 88 一樣，再問下一街能靠哪幾張牌繼續。',
    ],range:grid('973，先比較兩家的 QT，再看大盲拿 88 面對 17bb','QTo',{'SB 對推':nineLead+'-vs-RAI','BB 對推':nineBet+'-vs-RAI','BB 對 17':nineBet+'-vs-R17'},1),
    chart:exhibit('blind-connected-eights-price',2,'兩手 88 如果都能直接攤牌，跟注都賺。真正要面對轉牌決策，沒有紅心的這組先變成負值。',1)},
    {title:'改由小盲開到 3.5bb，88 和 99 怎麼都在過牌？',explains:['core-board-scattered-nines','bb-flop-heart'],paragraphs:[
      '同樣是 973，底池 8bb。小盲補盲再跟加注時沒有 88 或 99，自己開到 3.5bb 就有。8♠️8☘️ 約八成過牌，9♠️9☘️ 約九成四過牌，Q♠️Q☘️ 卻每次都打。',
      '打 6bb，大盲的 K♠️9♠️ 約八成全下，9♠️8♠️ 每次都推。小盲拿 QQ 很希望碰到這些頂對。把所有加注算進來，88 對加注範圍只剩 32% equity，QQ 卻有 74%。',
      '拿 88 過牌能避免被加注後被迫棄牌。99 呢？剛才兩組會推的頂對都拿不到了。過牌還能等大盲自己下注，或讓他轉牌中一對再收費。',
      '大盲等到過牌，Q❤️6❤️ 每次打，6❤️4❤️ 卻約 98% 過牌。碰到小盲的 J❤️T❤️，轉牌 2❤️ 兩家都成花，Q❤️6❤️ 還能拿價值，6❤️4❤️ 卻已經落後。',
    ],range:grid('小盲開池，看 88、99、QQ，再換到大盲的頂對和同花聽牌','88',{
      'SB 開池後':'c30-SB-9h7h3d','BB 對 6bb':'c30-SB-9h7h3d-vs-R6','SB 過牌後':'c30-SB-9h7h3d-X',
    }),
    chart:exhibit('core-board-scattered-nines',4,'固定小盲拿黑色的 88 或 QQ。小盲打 6bb，大盲加注以後，兩手牌還有多少 equity？',1)},
  ],
  rule:'拿到口袋對，先看自己還能贏幾種願意跟注或加注的成牌。973 上 QQ 樂意跟頂對打光，88 卻連一對 9 都贏不了。當勝率剛好介於跟注和打光的門檻之間，再看下一街有幾張牌能讓自己繼續。',
};
