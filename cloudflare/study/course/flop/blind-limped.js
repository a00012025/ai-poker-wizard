import {grid,exhibit,defence} from './evidence.js';

const jack='limp-Jh9d7c',ten='limp-Th8d7c';
const bb=jack+'-vs-R1',sb=jack+'-X-vs-R1';
const sbReturn=bb+'-vs-R3p5',bbReturn=sb+'-vs-R3p5';

export const blindLimped={
  id:'blind-connected-double-high',unit:'core-bvb',sources:[
    'blind-connected-queen-again','blind-connected-four-diamonds',
    'blind-connected-queen-clubs','blind-connected-double-gutshot',
  ],
  title:'30bb 盲戰，兩家都沒加注進翻牌，J97 上的聽順該跟還是加？',
  intro:'SB 補盲，BB 過牌。底池只有 3bb，兩家各剩 29bb。翻牌 J❤️9🔷7☘️，先看兩條很像的行動線。小盲打 1bb，大盲拿 QTo，九成以上只跟。小盲過牌，大盲打 1bb，這次小盲拿 QTo，卻有一半以上過牌加注。價格、手牌、翻牌一樣，換了位置怎麼差這麼多？',
  nodeIds:[jack,jack+'-X'],focus:'QTo',holding:'QsTc',
  sections:[
    {title:'兩家都打 1bb，先看各自還有多少 T8',paragraphs:[
      'J97 只有 T8 已經成順。小盲翻前沒開池，大盲也沒有隔離加注，兩家都還有 T8o。小盲拿 T8o 約三成打 1bb，另外約三分之二過牌。大盲碰到過牌，拿 T8o 卻超過九成下注，最常打的是 2bb。',
      '整個範圍也是小盲比較常過牌，將近 87%。大盲看到過牌以後約 39% 下注，打 1bb 和 2bb 的頻率很接近。所以小盲先打 1bb，大盲面對的是小盲挑出的一小部分牌。大盲打 1bb，小盲則已經把一部分強牌留在過牌範圍，有機會過牌加注。',
    ],range:grid('J97，先從 T8o 看兩家的順子打多大','T8o',{'SB 先決定':jack,'輪到 BB':jack+'-X'})},
    {title:'小盲整體加得比較少，偏偏 QTo 加得更多',paragraphs:[
      '面對 1bb，兩家都棄約四分之一。大盲有約 12% 加注，小盲反而只有約 9%。可是拿到 QTo，大盲加注約 9%，小盲加注卻有約 55%。不能拿整體頻率的變化去推每一種牌。',
      '把 QT 換成 KT。兩手都能靠 8 成順，另一張能成順的牌分別是 K 和 Q。小盲拿 K♠️T☘️，對大盲的下注約有 61% equity，比 Q♠️T☘️ 的 57% 好一點。結果 KT 只有約 5% 加到 3.5bb，QT 卻有約 47%。兩手加注和跟注的 EV 差都不到 0.002bb。值得理解的是它們各自想遇到誰。',
    ],comparison:defence('底池 3bb，兩家分別面對 1bb 的反應',{'BB 面對下注':bb,'SB 過牌後':sb},'小盲的加注包含加到 3.5bb 和 6bb。小盲的 QTo 另有約 6% 會加到 6bb。'),
    range:grid('兩家面對 1bb，找出 QTo 和 KTo','QTo',{'BB 防守':bb,'SB 防守':sb},1)},
    {title:'先看會棄牌的 K high，再看絕不會棄的最大順',explains:['blind-connected-double-high'],paragraphs:[
      '小盲過牌加到 3.5bb，大盲的 K4o、K5o、K6o 幾乎都棄。QT 打掉的是原本領先自己的牌。KT 已經贏這些小踢腳的 K high，跟注還能讓對手留下來繼續詐唬。只留下大盲拿 K high 打 1bb 的牌，Q♠️T☘️ 約有 45% equity，K♠️T☘️ 卻接近八成。',
      '很強的那一端呢？假設大盲拿 T🔷8❤️，翻牌已經是順子。轉牌發 8☘️，QT 做成 Q 高順，大盲仍是 J 高順。剩下的四十四張河牌，只有三張 Q 會讓大盲跟你平分。你的 equity 接近 97%。',
      '改拿 KT，轉牌同樣發 8☘️。桌上有 7、8、9、J，兩家都用手裡的 T 做成 J 高順。這次只有四張 Q 能讓你獨贏，其他四十張全都平分，equity 只剩約 55%。QT 能打掉較好的高牌，遇到強牌也能追成更大的順子。',
    ],chart:exhibit('blind-connected-double-high',2,'同樣能讓聽牌成順的 8，對 QT 和 KT 的價值很不一樣。圖裡也列出兩手各自成最大順的另一張轉牌。',1),
    range:grid('小盲加到 3.5bb，大盲的 K high 和 T8o','K4o',{'BB 回應':bbReturn})},
    {title:'如果由大盲加注，還要過小盲再加注這一關',explains:['blind-connected-queen-again'],paragraphs:[
      '現在把 Q♠️T☘️ 換到大盲。小盲先打 1bb，你加到 3.5bb，小盲約 38% 棄牌、48% 跟注、15% 再加到 8.5bb。上一段小盲拿同一組牌過牌加注，大盲卻只約 1% 再加注。被再加注的機會差了十倍以上，大盲也有位置，跟注本身就能保留看轉牌再決定的好處。',
      '但大盲真的遇到 8.5bb，QT 卻有約 49% equity，比小盲只跟 3.5bb 時的約 46% 還高。把小盲的兩個範圍拆開看。只跟的牌約 57% 是一對。再加注的牌有約 23% 兩對以上，卻也有約 41% 沒中對，裡面有不少還輸給 Q high 的聽牌。',
      '8❤️5♠️ 在這裡約四分之一會再加注，Q🔷8♠️ 約有 55%。85、86、Q8 這三種牌就占了小盲再加注的兩成多，QT 對它們約有 72% equity。對手再加注變多，要分清楚他多了強牌，還是連你原本能贏的聽牌也多了。',
    ],range:grid('小盲先打 1bb，被大盲加到 3.5bb，哪些牌再加到 8.5bb？','Q8o',{'SB 回應':sbReturn}),
    chart:exhibit('blind-connected-queen-again',2,'固定大盲拿 Q♠️T☘️。把兩對以上和沒中對的牌一起挑出來，就能看見小盲再加注比跟注更極化。',1)},
    {title:'同樣能擋 T8，哪一組 84s 才值得再加注？',explains:['blind-connected-four-diamonds'],paragraphs:[
      '小盲自己拿 8🔷4🔷 打 1bb，遇到 3.5bb，約九成再加到 8.5bb。換成 8♠️4♠️，或把 8 換成更大的 Q🔷，兩手都每次棄牌。',
      '先看阻擋效果。拿大盲加注裡的 T8 來算，手上是 Q🔷4🔷，對方有約 7.8 組順子。拿兩組 84s 則都只剩六組左右。但若大盲真的拿 T♠️8❤️，轉牌發 T🔷，兩組 84s 雖然都成順，只有方塊那組多了同花聽牌。河牌九張方塊能獨贏，其餘平分。黑桃那組一張也贏不了，只能平分。',
      '8🔷4🔷 再加注只比棄牌多約 0.01bb。更嚴重的錯誤是只記得要擋順，連沒有後門花的 8♠️4♠️ 都再加注，這樣會虧約 0.47bb。',
    ],chart:exhibit('blind-connected-four-diamonds',6,'同樣有後門花，Q🔷4🔷 沒有擋到順子。只擋到順子的 8♠️4♠️，則少了後門花。',1)},
    {title:'換到 T87，先數有多少張牌能讓自己獨贏',explains:['blind-connected-queen-clubs','blind-connected-double-gutshot'],paragraphs:[
      '翻前還是補盲、過牌。翻牌 T❤️8🔷7☘️，小盲過牌，大盲打 2bb。小盲拿 Q♠️6🔷 有約 42% equity，跟了卻要虧 0.21bb。6❤️4❤️ 只有約 37%，跟注反而賺 0.52bb。',
      '兩手都等 9，但遇到大盲的 J🔷T☘️，轉 9♠️ 會先讓大盲成 J 高順。這時 Q6 要再來一張 J 才能反超，64 就算等到 J 也只能平分。64 的好處在另一邊。轉 5🔷，64 已經有 4 到 8 的順子，對手只剩四張 9 能贏。Q6 碰到這張 5 卻仍然落後。',
      '回頭看 J97 的 Q4s。大盲打 1bb，被小盲加到 3.5bb，拿 Q☘️4☘️ 跟注能賺 0.17bb。換成 Q♠️4♠️ 卻要虧 0.22bb。碰到小盲的 J🔷8❤️，轉牌發 2☘️，梅花這組除了三張 Q，還有九張梅花能贏。黑桃只剩三張 Q。換到小盲，同樣先打 1bb 遇到 3.5bb，連 Q☘️4☘️ 跟注都要虧 0.26bb。後門花讓你有更多轉牌能繼續，位置和對手加注的範圍，則會影響你能不能把這些機會用完。',
    ],range:grid('T87，把小盲過牌以後的防守和大盲面對小注的防守分開','64s',{'SB 對 2':ten+'-X-vs-R2','BB 對 1':ten+'-vs-R1'}),
    chart:exhibit('blind-connected-double-gutshot',2,'固定大盲拿 JT，兩張轉牌各自發完四十四張合法河牌。5 是 64 這手雙卡順最值得等的一張牌。',1)},
  ],
  rule:'要拿聽牌加注，先找打得掉哪些目前領先自己的牌，再看遇到順子或兩對，哪幾張轉牌能讓你獨贏。只剩幾個大盲的底池，後面卻有將近三十個大盲，保留位置、後門花和補成大順的機會，都會影響跟注本身的價值。',
};
