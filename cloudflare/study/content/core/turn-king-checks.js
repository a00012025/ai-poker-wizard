import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {dealLesson} from '../../lesson-study.js';
import {madeCategory} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';
import {equity,gain,pct,rate,range,round,share} from '../turn/seated-evidence.js';
import {blindAce,blindNine,cutoff,deepAce,deepNine,early,earlyAce,earlyBets,earlyNine,earlyTails,runouts,sameCards,seat} from '../turn/king-check-lines.js';

const kings=['KdTh','KdQh'];
const leads=[blindNine,blindAce];
const probe=dealLesson(blindNine,kings[0],[blindAce,cutoff,deepNine,deepAce,blindNine+'-vs-R7p6'],{
  id:'core-turn-king-probe',topic:'turn_xx',title:'K72 兩家都過，大盲拿 KT 什麼時候先打？',
  aim:'換一張轉牌，看對手的哪些牌會從落後你、願意跟注，變成領先你、能向你拿價值',
  tags:['Chip EV','50bb','80bb','CO','BB','UTG','SRP','翻牌雙過','頂對'],
  turnAgainst:blindAce,focusByNode:{[cutoff]:'A6s',[blindNine+'-vs-R7p6']:'87s'},
  holding:'KdTh',
  intro:'8 人桌 50bb，CO 開到 2.3bb，大盲拿 K🔷T❤️ 跟。翻牌 K♠️7🔷2❤️，你過牌，對手也過。底池 6.1bb，轉牌先發 9☘️。',
  question:'CO 在翻牌選了 check back。現在你拿頂對往 6.1bb 的底池下注 7.6bb，還有哪些比 KT 弱的牌願意跟注？',
  feedback:'先挑三手放到對面。A6 可以靠一張 A 反超，QJ 剛聽到順子，TT 則已經有一對。把轉牌換成 A☘️，這三手的角色又會怎麼變？',
  sections:[
    {title:'翻牌沒下注，對面可能拿哪些牌？',paragraphs:[
      '先替 CO 想一下。拿 A❤️6❤️，碰到大盲手上的 QJ，有時候 A high 已經能贏。換成對面拿 87，你在翻牌打小也很難讓他放掉一對。這時候 check back，有機會免費中一張 A。',
      '但這桌 CO 絕大多數時候都打小注。輪到他時，只有約 0.58% 過牌。連 A6s 都只有約 3% 過，另外九成多還是直接打。既然 A6s 幾乎都下注，為什麼 CO 過牌後，還要特別留意 A high？',
      '因為別的牌也很少過。先固定大盲的 K🔷T❤️，再把 CO 每組能走到這裡的牌加起來，光是沒中對的 A high，到了 9☘️ 還占四分之一以上。'
    ],chart:chart('大盲拿 K🔷T❤️，CO 翻牌過回來的牌裡，有多少手上帶 A？',()=>{
      const nine=range(blindNine,kings[0]),ace=range(blindAce,kings[0]);
      return [['9☘️ 只有 A high',share(nine,r=>r.key.includes('A')&&madeCategory('Ks7d2h9c',r.combo)===0)],
        ['A☘️ 一對 A',share(ace,r=>r.key.includes('A')&&madeCategory('Ks7d2hAc',r.combo)===1)]];
    },'分母是各自那張轉牌上 CO 的全部合法組合。A☘️ 發出來，原本拿著 A☘️ 的組合也要扣掉。')},
    {title:'先把打不打和打多大分開',paragraphs:[
      '轉 9☘️，假設 CO 拿 T♠️T🔷。TT 贏過一對 9、一對 7 和沒成對的聽牌，卻落後 Kx。大盲打 7.6bb，這組 TT 只有約 23% 跟注。要知道 KT 能不能打這麼大，還得看 CO 有哪些比 TT 弱的牌反而願意跟。',
      '換成 A☘️，剛才的 A6 現在領先 KT。TT 多了一種要擔心的頂對，原本落後 KT 的 A6 卻更有理由繼續。這時再打超池，大盲能向哪些更弱的一對拿價值？',
      '如果癥結在 T 這張踢腳太小，改拿 KQ 應該能解決。可以對照圖裡的後兩列。'
    ],chart:chart('同一手牌，換成哪張轉牌會讓大盲停下來？',()=>sameCards(leads,kings,(id,c)=>rate(id,c,'X')),
      '圖上是過牌率。踢腳變成 Q，面對一對 A 的問題還在。兩手到了 A☘️ 都有九成以上過牌。','call')},
    {title:'河牌中兩對，反而是對手成順的那一張',paragraphs:[
      '回到 9☘️。大盲拿 K🔷T❤️，對手 Q🔷J☘️。你領先，但來一張 T，對面可以湊成 9 到 K。你剛拿到兩對，卻已經輸了。',
      '換成大盲拿 K🔷Q❤️，踢腳更好，對這組 QJ 卻從贏 41 張變成贏 40 張。原因很單純，拿 KQ 不像拿 KT 那樣擋到一張 T。再把對面換成 TT，兩手又都很安全，差別只在剩幾張 T 可以給他中三條。',
      '同一張 T，對手拿 A6 時你樂意看到，對上 QJ 或 TT 卻不想看到。這就是為什麼算 outs 要先把對手的兩張牌也發出來。'
    ],riverStudy:{board:'Ks7d2h9c',seats:['BB','CO'],hands:[kings,['Ah6h','QdJc','TsTd']],initial:'Tc'}},
    {title:'還有四分之三的權益，為什麼不做價值下注？',paragraphs:[
      'A☘️ 上，這組 KT 對 CO 全範圍還有 74.6% 的攤牌權益。這是從現在免費發到底，連 Q high、J high 都一起拿來比。KT 領先這些牌，拉高了對整個範圍的權益。但如果下注超過底池，這些牌還願意跟注嗎？',
      '在 9☘️ 上，這組 KT 約 47% 打 7.6bb。把同樣的價格搬到 A☘️，和過牌相比，EV 少了約半個大盲。再把下注尺寸加到 12.2bb，損失還會擴大。',
      '回到 9☘️，BB 打 7.6bb。CO 的範圍圖上 TT 約 10% 跟注，還有一組 T♠️T❤️ 太少走到這裡，沒有列在逐手明細。把六種花色都算回去，合計約 9% 跟注。87s 的三種花色卻都跟注。拿 TT 會擋掉不少 JT、T8、QT 這類半詐唬。碰上 KJ，87 還能靠兩張 7 或三張 8 反超，TT 只剩兩張 T。',
      'CO 拿 8☘️7☘️，對上大盲整個下注範圍，跟注比棄牌多賺 0.56bb。要是對手剛好拿 K🔷T❤️，卻只有五張能贏。換到大盲，除了這些 7x，還能向 A9 拿價值。遇到 KJ 也會被跟注，遇到 99 則幾乎每次都被加注，兩種情況都得算進去。',
      '轉 A☘️，如果大盲拿的是 K7，剛才 KT 擔心的 Ax 就成了兩對可以收費的對象。當然還得排除 AK、A7 等已經領先 K7 的牌。像 AQ 現在落後，河牌再發 A、Q 或 2 仍然能反超，讓它免費看河牌也有代價。'
    ],chart:chart('K🔷T❤️ 打 7.6bb，比過牌多賺多少？',()=>runouts(leads,id=>gain(id,kings[0],'R7.6','X')),
      '9☘️ 上常用的行動也可能略低於過牌。這條翻牌路線很少出現，細微差距可能受求解收斂影響。','raise','bb')},
    {title:'換成前位開池，還能這樣打嗎？',paragraphs:[
      '把對手換成 80bb 的 UTG。還是開到 2.3bb，還是兩家都過。轉牌發 9☘️，大盲這組 KT 的過牌率從 15% 提到約 54%，打 7.6bb 的比例已經不到 1%。',
      '固定這手 KT，對面的牌裡面有 K 的比例從約 8% 升到 12%。原本想向 9 或口袋對拿價值，現在更常遇到另一手頂對。牌力的相對位置變了，碼量也跟著換了，不能把差異全歸給其中一個條件。',
      '最需要確認的是對手真的會這樣過牌嗎？如果他翻牌常常把 KJ、KQ 留下來，9☘️ 又不會把這兩手變成輸給你的牌。想用大注拿價值，先看他肯不肯用 9 或更差的牌跟。'
    ],chart:chart('同樣轉 9☘️，固定 K🔷T❤️，對手手上帶 K 的比例',()=>[blindNine,deepNine].map((id,i)=>
      [i?'80bb UTG':'50bb CO',share(range(id,kings[0]),row=>row.key.includes('K'))]),
      '這裡也包括弱 K 和兩對。知道另一張 K 在哪一邊以後，還要繼續比較踢腳。')}
  ],
  transfer:'實戰遇到一位拿 A high 經常 check back 的對手。轉牌 A☘️，你換成大盲拿 K7，剛才的推論還能用嗎？',
  resolution:'K7 已經有兩對。一對 A 從 KT 不太想遇到的牌，變成 K7 可以拿價值的對象。還要提防 A7、AK，以及河牌再來 A 或 2 讓某些強 A 反超。',
  rule:'先列出三手比你差、可能願意跟注的牌。換一張轉牌，檢查哪些反超了，哪些依然輸卻更容易棄牌。'
});

const queens='QsQh',later=[earlyNine,earlyAce];
const allUTG=id=>seat(id,'UTG');
const caution=dealLesson(earlyNine,queens,[earlyAce,early,deepNine,deepAce],{
  id:'core-turn-king-queens',topic:'turn_xx',title:'翻牌很少過，怎麼看轉牌留下來的 QQ？',
  aim:'從一手確切花色出發，分開計算它的打法、它出現的比例和全範圍的權益',
  tags:['Chip EV','80bb','UTG','BB','SRP','翻牌雙過','口袋對','delayed c-bet'],
  turnAgainst:earlyAce,
  holding:'QsQh',
  intro:'80bb，UTG 拿 Q♠️Q❤️ 開到 2.3bb，大盲跟。翻牌 K♠️7🔷2❤️，大盲過，你也過。轉牌 9☘️，大盲又過了一次。底池還是 6.1bb。',
  question:'打開範圍圖，只看得到 QQ 這一格。大盲能不能因此推斷，UTG 幾乎只剩 QQ？',
  feedback:'這手 QQ 在整個過牌範圍裡只占一小部分。要看懂其他牌去了哪裡，先回到翻牌，算一下同一手牌會有幾次 check back。',
  sections:[
    {title:'先把分母固定在翻牌',paragraphs:[
      '拿 QQ 打這個翻牌，有些比較差的牌能跟，像是一對 7。有些會棄牌的牌也還有勝率，例如 A6 可以在下一張中 A。就算碰到 K 會落後，下小注仍然有好處。',
      '這組 Q♠️Q❤️ 在 UTG 每次都開。翻牌過到你時，這裡只有約 0.5% check back。想像每次都拿到相同底牌，也都看到這個翻牌和大盲的過牌，平均約兩百次才有一次這樣走。',
      'UTG 其他牌過得更少。把每組牌都放回來，合計只有 0.138% 左右過牌。還沒指定轉牌是 9☘️，這條路就已經很少發生。'
    ],chart:chart('假設翻牌遇到大盲過牌一萬次，有幾次 check back？',()=>[
      ['手上固定這組 QQ',round(100*rate(early,queens,'X'))],
      ['拿整個開池範圍',round(10000*nodes[early].actions.find(a=>a.code==='X').freq)]
    ],'兩列各自從一萬次開始。第一列全都拿 Q♠️Q❤️，第二列也會拿到其他牌。','call',' 次')},
    {title:'為什麼還有 193 種組合，範圍圖卻只顯示一格？',paragraphs:[
      '假設一組牌翻前每次都開，這個翻牌也每次都過，算完整的 1 組。Q♠️Q❤️ 剛才只有 0.5% 過，所以它留下來的權重是 0.005 組。換成 Q♠️Q☘️，則只剩約 0.004 組。',
      '轉牌發 9☘️，大盲再過。把 UTG 所有仍有權重的手牌按花色展開，有 193 種，加起來約 0.259 組。逐手策略表只列權重至少 0.005 組的牌，所以只有 Q♠️Q❤️ 達到顯示門檻。',
      '0.005 除以 0.259，約 1.93%。這是 Q♠️Q❤️ 在 UTG 自己的範圍裡占的比重。把另外五組 QQ 都算進來，合計 0.022 組，約占 8.5%。光是 AQ 就有 0.026 組，約占 10%。大盲要判斷一對 9 是領先還是落後，這些翻牌很少過的手牌都得算進去。'
    ],chart:chart('兩張轉牌上，Q♠️Q❤️ 各占 UTG 自己的範圍多少？',()=>runouts(later,id=>pct(allUTG(id).shownShare)),
      '換成 A☘️，扣掉原本持有這張 A 的牌，並讓拿著 9☘️ 的組合回來，剩 182 種，合計約 0.243 組。兩邊能單獨點開策略的都只有這組 QQ。')},
    {title:'如果只看 QQ，對轉牌的判斷會剛好相反',paragraphs:[
      '9☘️ 上，大盲再過，Q♠️Q❤️ 對他有約 82% 的權益。大盲有不少 9、7 和沒成對的牌，口袋 Q 都贏。轉牌換 A☘️，大盲原本的 A high 反超，這手牌降到約 71%。',
      '再看 A♠️Q♠️。這次轉 A 是自己中頂對，權益從約 48% 跳到 92%。這組 AQ 的權重低於 0.005，範圍圖沒有單獨顯示，算平均 equity 時仍然要把它放進去。',
      '把雙方所有不撞牌的組合按機率配對，UTG 的平均權益其實從約 65% 升到 70%。一手牌會變差，整個範圍卻可能變好。'
    ],chart:chart('同樣大盲再過，換一張轉牌對誰有利？',()=>[
      ...sameCards(later,[queens,'AsQs'],(id,c)=>pct(equity(id,c))),
      ...runouts(later,id=>pct(allUTG(id).equity),'整體 ·')
    ],'看一手牌，對面只能拿跟它相容的組合。看範圍平均，還要把每一手和多少對手組合相容也算進來。')},
    {title:'換到大盲拿 98，就看得出哪裡不同',paragraphs:[
      '回到 9☘️。大盲拿 9♠️8🔷，遇到 QQ 需要再中一張 9 或 8 才能反超。換成對面拿 AQ，現在領先的是大盲，輪到 AQ 找三張 A、三張 Q。',
      '再試大盲拿 Q🔷J❤️。河牌來 T，兩手都輸給順子。來 J 呢？QQ 還是贏，AQ 就輸了。這也是 QQ 比 AQ 更能讓這手 QJ 免費看下一張的原因。',
      '看到大盲過牌，你拿 QQ 可以考慮向一對 9 拿價值，也能留著攤牌價值。這手在 9☘️ 上約 62% 再過，到了 A☘️ 約 90% 過。換成 AQ，轉 A 雖然比較想拿價值，還要考慮大盲願意拿哪些比它小的牌跟注。'
    ],riverStudy:{board:'Ks7d2h9c',seats:['UTG','BB'],hands:[[queens,'AsQs'],['Ah6h','QdJh','9s8d']],initial:'Jc'}},
    {title:'拿 Q♠️Q❤️ 打 2bb，這條行動線有多常出現？',paragraphs:[
      '9☘️ 上，UTG 整體約 11.8% 打 2bb，單看這組 QQ 約 8.2%。剛才的 0.005 組還要再乘 8.2%，實際從這組牌打出來的只剩 0.00041 組。',
      '其他牌也可能更適合打這個大小。逐組核對過，9☘️ 上打完這一注，權重最大的一組只有約 0.000735，A☘️ 上約 0.000504。兩邊都沒有一組能達到 0.005 的展示門檻。',
      '這份解只看到 UTG 的下注。大盲拿 98、QJ 能贏哪些河牌可以算，至於面對 2bb 時會多常跟注或加注，還要另外看大盲的回應。這條路線很少出現，幾種打法的 EV 也很接近，不需要靠小數點去分高下。'
    ],chart:chart('UTG 打 2bb 後，這組 Q♠️Q❤️ 還剩多少權重？',()=>runouts(later,id=>
      round(suitDecision(id,queens).reach*rate(id,queens,'R2')/100,5)),
      '這次把翻前開池、翻牌過牌和轉牌下注 2bb 的頻率相乘，算出這組 QQ 在整條行動線上的權重。','raise',' 組')},
    {title:'AQ 和 AJ 都中頂對，怎麼反而更少出現？',paragraphs:[
      'UTG 翻牌偶爾會過牌的 AQ、AJ，一共有 24 種花色組合。轉 9☘️，這些牌全都還在。換成 A☘️，原本拿 A☘️ 搭配四張 Q、四張 J 的八種組合都得扣掉，只剩 16 種。',
      '把兩家都能拿到的牌按頻率配對，AQ 和 AJ 合計占 UTG 範圍的比例從 17.5% 降到 12.4%。留下來的每一組都中頂對，平均 equity 從 47.2% 升到 91.8%。',
      '再看 UTG 的強牌。轉 A☘️，整個範圍有 22.1% 的牌至少有九成 equity，當中超過一半是 AQ 或 AJ。換到大盲拿 K🔷J❤️，兩張轉牌都只中了一對 K。轉 9☘️ 贏過所有 AQ 和 AJ，轉 A☘️ 全部落後。對 UTG 整個範圍的 equity 也從 84.1% 掉到 67.4%。',
    ],comparison:earlyTails(1)},
    {title:'轉 A，UTG 打至少兩倍池的頻率怎麼反而增加了？',paragraphs:[
      '轉 9☘️，UTG 有 54.3% 會下注。轉 A☘️，雖然 AQ 和 AJ 都中頂對，整體卻只剩 41.3% 下注。單看至少兩倍池的下注，頻率卻從不到 1% 增加到約 10%。',
      '把 AQ 和 AJ 拆開。轉 9☘️，AQ 有四分之三過牌，AJ 卻有七成會打。轉 A☘️，AQ 反而比 AJ 常下注。同樣打中頂對，對上大盲的 AJ，自己拿 AQ 還能向弱一點的頂對拿價值，換成 AJ 就要跟對方分池。',
      '再沿著口袋對比較。轉 A☘️，TT、JJ 和 QQ 都不打兩倍池，55 和 66 卻有 16.5% 打至少兩倍。這兩手在 UTG 自己的範圍裡合計約 11.9%，乘上 16.5% 再除以整體打大注的 10%，算出 UTG 打這麼大時，約五次就有一次拿 55 或 66。',
      '拿 5♠️5❤️，對面一對 7 目前就贏你。還有 QJ、QT、JT 這類兩張高牌加卡順，合計占大盲過牌範圍約 7.8%。拿 T♠️T❤️，兩張 T 擋到 QT、JT，這三類合計只剩 5.3%，自己還能贏一對 7。大盲棄掉一對 7 或這些聽牌，對 55 更有幫助。單看 6.1bb 的底池打 12.2bb，扣掉 5♠️5❤️ 以後，大盲拿一對 7 約有 94% 棄牌，一對 K 也有約 61% 棄牌。換成 A❤️K❤️，跟注範圍裡光是一對 A 和一對 K 加起來就超過八成，AK 對整個跟注範圍還有約 93% equity。',
      '這條路線在翻牌只出現約 0.14%。不用記 55 打幾成。讀取這類解時，先分清楚一手牌出現的機會、它拿來下注的頻率，以及它在整段下注範圍裡占了多少。',
    ],comparison:earlyBets(0)}
  ],
  transfer:'一位現場對手習慣把中小對子都過回來。大盲在轉牌拿一對 9，能直接沿用這桌 UTG 留下來的範圍嗎？',
  resolution:'如果他連 55、66 都常過，一對 9 能領先的口袋對也變多了。若他同時也常把慢打的 K 留下來，還得估計兩邊各多多少，才知道能不能主動向較差的牌拿價值。',
  rule:'碰到很少走的路線，先算走到這裡的權重，再查一手牌占其中多少。如果範圍圖只顯示權重較高的牌，其他牌也要算進分母，否則會高估這手牌出現的機率。'
});

export const kingChecks=[probe,caution];
