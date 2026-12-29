import nodes from '../../data.js';
import {pct} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {againstBet,spot} from '../flop/opener-btn-study.js';
import {group,opening,portion,range,round,topPair} from '../flop/short-report-study.js';
import {gain,mass,range as opposite} from '../turn/seated-evidence.js';
import {dealEquity,percent,rate,scene} from './board-measures.js';

const high='hj-KhTd5h',low='hj-9h7h3d';
const highReply=high+'-vs-R1p35',lowReply=low+'-vs-R2p2';
const checkedHigh=high+'-X-vs-R3p7',checkedLow=low+'-X-vs-R2p2';
const aces='AhAd',tens='TsTc',diamond='QdJd',spade='QsJs';
const seats=['UTG','LJ','HJ','CO'],ends=['UTG','CO'];
const field={depth:30,pot:'SRP',opener:'HJ',defender:'BTN',role:'oop'};
const seatRates=f=>seats.map(p=>[p,group(spot(30,p,f)).bet]);

function kt5(){
  const board=nodes[high].board;
  return ends.flatMap(p=>[p,'BTN'].map(s=>[
    s==='BTN'?'BTN 對 '+p:p,
    portion(range(spot(30,p,'broad'),s,board),r=>r.category>=2||r.hand==='AA'||topPair(r,board))
  ]));
}

function topOrOver(p,over){
  const board=nodes[low].board,rows=range(spot(30,p,'small'),p,board);
  return portion(rows,r=>over?['TT','JJ','QQ','KK','AA'].includes(r.hand):topPair(r,board));
}

function both(hands,read){
  return hands.flatMap(h=>[['KT5',high,checkedHigh],['973',low,checkedLow]].map(([label,id,checked])=>[
    label+' · '+boardText(h),read(id,h,checked)
  ]));
}

const sameRate=scene('oop_field','same-rate',high,tens,[highReply,checkedHigh,low,checkedLow],{
  title:'UTG 和 CO 的下注率差 51%，到了低張為什麼只差 4%？',
  aim:'把開池位置、翻牌類型和手上這兩張牌，分三步看',
  tags:['30bb','50bb','80bb','SRP',...seats,'BTN','多高張','低張散面','超對'],
  matchup:{...field,family:'broad'},replyStudy:{id:highReply,combo:tens},
  focusByNode:{[highReply]:'AJs'},
  holding:'TsTc',
  intro:'30bb，棄牌到 HJ，你拿 T♠️T☘️ 開到 2.1bb，BTN 平跟，兩盲棄牌。底池 6.7bb。先看 K❤️T🔷5❤️，再看 9❤️7❤️3🔷。一邊是暗三條，一邊只有超對。',
  question:'兩張翻牌，HJ 整體都差不多三次打一次。那手上這對 T，在哪一張比較想先打？',
  feedback:'先把 T 蓋住，從不同位置的開池範圍開始看。兩組翻牌換位置時，變化的幅度差很多。等到輪到手上的 TT，還會再換一次順序。',
  sections:[
    {title:'位置往後移，開池方多了什麼？',paragraphs:[
      '固定 30bb，每個位置都開到 2.1bb，唯一的跟注方都是 BTN。UTG 開約 19%，一路放寬到 CO 的約 37%。',
      '多出來的牌，可以先想成一手不同花的 Q9。UTG 會棄牌，CO 十二組都開。AA、KK 呢？換到 CO 還是各六組，跟 UTG 一樣。',
      '所以「開池範圍裡有多少強牌」可以有兩個意思。一個是手上到底有幾組，一個是把所有開池的牌攤開，平均多久會遇到一次。先看什麼翻牌最容易把這個差距放大。'
    ],chart:chart('前面還沒人入池，四個位置各有多少牌開到 2.1bb？',()=>seats.map(p=>[
      p,pct(opening(spot(30,p,'all')),a=>a.code==='R2.1')
    ]),'這裡看非全下開池。翻牌報表也只跟著這個尺寸和 BTN 的平跟往下看。','raise')},
    {title:'先看兩張大牌加一張小牌',paragraphs:[
      'K❤️T🔷5❤️ 這種多高張翻牌，兩張不同的大牌都在 T 以上，剩下一張離得夠遠。範圍裡的 AK、KQ 可以配到頂對，AA 還是超對。',
      '這一整組翻牌，UTG 平均約打七成，LJ 降到四成多，到了 CO 只剩不到兩成。開池方和 BTN 的相對位置都沒變，光換開池的位置就差了 51%。',
      '回到 Q9，在 KT5 還沒有一對。發一張 J 能成順，卻還可能遇到更大的 AQ。CO 比 UTG 多帶了不少要追牌的組合。BTN 會不會也剛好多帶很多沒中的牌進來？'
    ],chart:chart('多高張翻牌，開池方先下注的平均頻率',()=>seatRates('broad'),
      '這是整組翻牌的平均。下一步只用一張 KT5 來看兩邊的組成。','raise')},
    {title:'在 KT5，把 BTN 的牌也攤開來算',paragraphs:[
      '先找一批會讓較弱牌跟注的牌。AA、頂對 K、兩對和暗三條。每一手都扣掉三張公共牌，再乘上翻前開池或平跟的比重。',
      'UTG 有約 31% 的牌到達這個標準，BTN 約 21%。換成 CO，開池方約 23%，BTN 仍然接近 22%。原來 10% 的差距，現在只剩 1%。',
      'BTN 面對 UTG 和 CO 跟注的總量不一樣，這裡每一家都除以自己帶進來的組合數。這種分法能檢查一大批強牌的密度，還沒有算聽牌、下注尺寸和轉牌。'
    ],chart:chart('固定 KT5，頂對或更強的牌各占自己範圍多少？',kt5,
      '每兩列是一局，先看開池方，再看面對他平跟的 BTN。')},
    {title:'如果翻出三張小牌，剛才的規律還在嗎？',paragraphs:[
      '換成 9❤️7❤️3🔷 這類低張散面。最高一張只有 9，沒有疊牌面，現在還做不成順子。UTG 的 AK、KQ 都失去配到頂對的好處。',
      '這一組 UTG 打約 35%，CO 約 31%。最前和最後只差 4% 以上。LJ 的下注頻率甚至略低於 HJ。',
      '問題來了。UTG 在這種牌面還是有很多超對，CO 的範圍幾乎是他兩倍寬，怎麼差距會這麼小？'
    ],chart:chart('仍然是 30bb，改看低張散面',()=>seatRates('small'),
      '同一個開池位置，先看翻牌類型，再決定能不能沿用剛才的印象。','raise')},
    {title:'剛才沒中的 Q9，現在輪到它拿價值',paragraphs:[
      '只看 973，UTG 和 CO 都有 TT 到 AA，合計三十組超對。除以各自範圍，一邊約 13%，另一邊不到 7%。',
      '再往下看一對 9。UTG 有六種同花 9，各剩三組，合計十八組。CO 光是不同花 A9、K9、Q9，每手就有九組。還沒加 J9、T9，已經比 UTG 全部的頂對都多。',
      '結果 CO 超對少了約 6%，頂對剛好多了 6% 以上。兩類牌不能當成一樣強，卻能看出低張面為什麼給了後位另一批能向較弱牌拿價值的牌。'
    ],chart:chart('973 上，兩邊先比超對，再比剛好一對 9',()=>[true,false].flatMap(over=>
      ends.map(p=>[p+(over?' 超對':' 頂對'),topOrOver(p,over)])),
      '97s 已經是兩對，99 已經是暗三條，都沒有算進頂對。')},
    {title:'最後回到 HJ，翻開手裡的牌',paragraphs:[
      '現在只看這兩張有逐手解的翻牌。KT5 整體打約 30%，973 打約 34%。如果只記得 HJ 兩邊都打三分之一，很難用在這手 TT。',
      'K❤️T🔷5❤️ 上，T♠️T☘️ 有中暗三條，先打只有約 7%。到了 9❤️7❤️3🔷，只剩一手超對，下注卻接近 77%。',
      '換成 A❤️A🔷，兩邊都是超對，卻反過來在 KT5 常打，973 常過。要把整體的三分之一分配給不同的牌，還得看哪些較弱牌願意跟注，哪一手比較怕讓對方免費看下一張。'
    ],chart:chart('HJ 先行，固定花色以後，AA 和 TT 各打多少？',()=>both([aces,tens],(id,h)=>rate(id,'bet',h)),
      '每一列只看這一組花色，其他花色的 AA 和 TT 可能分配得不一樣。','raise')},
    {title:'自己拿了兩張 T，對手能跟的牌也跟著變了',paragraphs:[
      'KT5 上 HJ 拿 AA，除了 K 以外，對手還有不少 T 可以考慮跟一注。換成 T♠️T☘️，公共牌已經有 T🔷，牌堆裡只剩一張 T❤️。',
      '只看 BTN 拿到的牌裡有沒有 T，組合數從約 31 組降到 12 組。中暗三條很強，卻也擋掉不少願意跟小注的牌。過牌可以讓還沒中的牌有機會主動下注。',
      '到了 973，手裡的 TT 並沒有把對方的一對 9 大量擋掉。反而是 J、Q、K、A 出來都會讓 TT 比較難打。AA 沒有這個顧慮，更有條件把一部分強牌留在過牌裡。',
      '換成同樣是 9 高的 987，TT 仍是超對，這次卻要先看 JT、T6 和 65 有多少組能進底池。兩張 T 能擋到前兩種順子，卻擋不到 65。光記住對手有多少 9x，在 987 就不夠了。'
    ],chart:chart('固定 HJ 底牌，BTN 在 KT5 有幾組帶 T，在 973 有幾組帶 9？',()=>[
      [high,'T'],[low,'9']
    ].flatMap(([id,rank])=>[aces,tens].map(h=>[
      boardText(h)+' 對 '+rank+'x',round(mass(opposite(id,h).filter(r=>r.key.includes(rank))))
    ])),'只統計手裡帶這一張的牌，包括兩對和暗三條。這個數字還沒篩過誰會跟注。','call',' 組')},
    {title:'過牌以後，看到 BTN 下注怎麼防守？',paragraphs:[
      'KT5 上，假設 HJ 過牌，BTN 打 3.7bb。T♠️T☘️ 幾乎都跟，A❤️A🔷 卻幾乎都加注。過牌後的強牌還會再分成兩條路。',
      '973 上換看 BTN 打 2.2bb。這次 TT 都加注，AA 卻有約 86% 只是跟。這兩個尺寸不同，不能把所有差距都歸給牌面。',
      '還有一個容易看錯的地方。973 的 TT 原本就有約 77% 直接打，只有先過牌、又剛好遇到 2.2bb，才會用到這裡的百分之百。'
    ],chart:chart('HJ 已過牌，面對指定下注時的加注率',()=>both([aces,tens],(_,h,id)=>rate(id,'bet',h)),
      'KT5 面對 3.7bb，973 面對 2.2bb。這裡加總所有加注尺寸。','raise')},
    {title:'換碼量，低張面還是差不多嗎？',paragraphs:[
      '回到整組低張散面。50bb，UTG 和 CO 都約打 43%，CO 還稍微多一點。80bb，前者仍然打約 43%，後者卻降到約 34%。',
      '兩個深度都開 2.3bb，BTN 平跟，底池同為 7.1bb。可是翻牌剩下的籌碼從約六個半底池增加到將近十一個底池。打出去被加注，或者連續幾條街都得先行，後面能再放的錢更多。',
      '實戰先看哪個位置平跟，再看翻牌幫到開池範圍裡的哪些牌。像 TT 在 973 和 987 都是超對，到了 987 卻還要考慮自己擋到多少 JT 和 T6，才知道面對加注能繼續多常。'
    ],chart:chart('50bb 和 80bb，仍然是 UTG、CO 分別開池，BTN 平跟',()=>[50,80].flatMap(d=>
      ends.map(p=>[d+'bb · '+p,group(spot(d,p,'small')).bet])),
      '除了後手，開池和跟注的組合也會隨深度調整。不能只拿其中一項當成原因。','raise')}
  ],
  rule:'先分翻牌，接著比雙方有哪些較弱的牌會跟注，再從自己的阻擋牌和怕哪些轉牌，決定這手比較想早一點打還是讓對方先動。',
  transfer:'看見一張 9 高面，能直接拿這篇的 TT 策略來用嗎？',
  resolution:'先看有沒有連起來。973 目前做不成順子，987 卻已經有 JT、T6、65。手上兩張 T 會擋掉兩種可能的順子，跟剛才只數對手有幾組 9x 又不同。'
});

const qj=[diamond,spade];
const after=(ids,read)=>ids.flatMap(id=>qj.map(h=>[
  (id===checkedHigh?'KT5':'973')+' · '+boardText(h),read(id,h)
]));

const diamondJack=scene('oop_field','diamond-jack',low,diamond,[lowReply,checkedLow,high,checkedHigh],{
  title:'973 拿 Q🔷J🔷 常常先打，換成黑桃為什麼幾乎都過？',
  aim:'從兩張高牌和後門花，判斷被跟以後還能怎麼繼續',
  tags:['30bb','SRP','HJ','BTN','低張散面','多高張','後門花','底池賠率'],
  matchup:{...field,family:'small'},replyStudy:{id:lowReply,combo:diamond},
  focusByNode:{[lowReply]:'AJs'},
  holding:'QdJd',
  intro:'30bb，HJ 拿 Q🔷J🔷 開到 2.1bb，BTN 平跟，兩盲棄牌。底池 6.7bb，翻牌 9❤️7❤️3🔷。你有兩張高牌，現在連卡順都沒有。換成 K❤️T🔷5❤️，發 A 或 9 都能成順。',
  question:'同樣有一張方塊在公共牌上，兩張翻牌都還能靠轉河連發方塊做成同花。哪一張比較想自己先打？',
  feedback:'Q🔷J🔷 在 973 先打超過八成，在 KT5 卻不到一成。把兩張底牌都換成黑桃，這個順序還會反過來。',
  sections:[
    {title:'先固定點數，只換花色',paragraphs:[
      '973 上，Q🔷J🔷 約 82% 自己先打。換成 Q♠️J♠️，卻連 2% 都不到。兩手都能靠一張 Q 或 J 配到頂對，差在桌面上有一張 3🔷，卻沒有任何黑桃。',
      '如果把它記成「有後門花就多打」，到了 KT5 會立刻出問題。這次一樣有 T🔷 可以配合手上的兩張方塊，Q🔷J🔷 只打約 7%，Q♠️J♠️ 反而超過四成。',
      '先別急著把某一種花色歸給下注。過牌以後對手有機會打回來，這兩手牌在兩張翻牌會怎麼防守？'
    ],chart:chart('HJ 翻牌先下注的頻率，兩張牌面分別換一次花色',()=>both(qj,(id,h)=>rate(id,'bet',h)),
      '這裡加總所有下注尺寸。每一列只計指定花色，整格 QJs 還包含另外三種。','raise')},
    {title:'多一個後門花，攤牌權益差了多少？',paragraphs:[
      '後門花是指手上兩張跟公共牌一張同花色，還需要轉牌和河牌連著兩張同花色，才能湊到五張。先假設沒有人再下注，把所有轉河牌發完。',
      '973 上，方塊的權益比黑桃高約 3.6%。KT5 上也高約 2.4%。兩個地方方塊都比較有機會贏，現在卻只有一張翻牌願意常常拿它先打。',
      '想想後面兩條街。即使最後沒有成花，只要轉牌先來一張方塊，河牌就多了成花的機會。反過來，如果現在過牌已經很好打，也有理由把它留在過牌裡。'
    ],chart:chart('固定 HJ 手牌，對 BTN 平跟範圍的攤牌權益',()=>both(qj,(id,h)=>percent(dealEquity(id,h))),
      '兩種 QJ 在 KT5 都有雙頭順，原本就有比較多轉牌能直接改善。')},
    {title:'先假設 HJ 過牌，看哪一手還能跟',paragraphs:[
      '在 KT5，假設 BTN 打 3.7bb。Q🔷J🔷 和 Q♠️J♠️ 都有九成以上會跟。即使沒方塊，A 或 9 還能讓自己湊成順子。',
      '在 973，改看 BTN 打 2.2bb。Q🔷J🔷 約八成跟，剩下約兩成加注。Q♠️J♠️ 卻全部棄牌。',
      '這裡比較的是兩條真的有解的路，對手的下注尺寸和範圍都不同。值得注意的是，973 的黑桃 QJ 面對較小的注，連跟一次的價值都沒有。'
    ],chart:chart('HJ 已經過牌，遇到該尺寸以後的跟注率',()=>after([checkedHigh,checkedLow],(id,h)=>rate(id,'C',h)),
      'KT5 面對 3.7bb，973 面對 2.2bb。跟注以外還可能加注，不能把剩下的比例全部算成棄牌。','call')},
    {title:'底池 6.7bb，對手打 2.2bb，要幾成才能跟？',paragraphs:[
      '先做一個簡化。假設這一注跟完就不再下注，花 2.2bb 可以看完剩下的公共牌，最後底池是 6.7 加兩份 2.2，合計 11.1bb。打平需要約 19.8%。',
      '現在把 BTN 的牌縮到他真的會打 2.2bb 的那一批，再算一次。Q🔷J🔷 還有約 29%，Q♠️J♠️ 也有約 26%。照剛才的算法，兩手都夠。',
      '但跟完以後，兩家還各有 25.7bb，轉牌輪到 HJ 先行。現在付的 2.2bb 只保證看到一張轉牌。如果掉了 2☘️，對方再打很大一筆，自己還剩多少機會看到河牌？'
    ],chart:chart('973 過牌，BTN 打 2.2bb，現在只對這個下注範圍算',()=>[
      ['發完的門檻',percent(2.2/(nodes[checkedLow].pot+2.2))],
      ...qj.map(h=>[boardText(h),againstBet(checkedLow,h,{})])
    ],'前一張權益圖對的是翻前平跟。這張圖只對翻牌打 2.2bb 的組合。')},
    {title:'如果把轉牌和河牌可能發生的行動算回來呢？',paragraphs:[
      '直接看 HJ 在這個決定點跟注比棄牌多賺多少。973 上，方塊 QJ 約多賺 0.16bb，黑桃卻少賺約 0.27bb。這就解釋了黑桃為什麼會棄牌。',
      '換成 KT5，兩手都聽雙頭順，過牌後面對下注都有足夠的理由跟注。拿兩張方塊，轉牌再來一張方塊還能聽花，跟注的 EV 更高。',
      '這裡的收益只比較跟注和棄牌。不能從跟注多賺 0.16bb，就說翻牌一開始過牌比主動下注也多賺 0.16bb。那是前一步的決定。'
    ],chart:chart('各自面對指定下注，跟注相對棄牌的 EV',()=>after([checkedLow,checkedHigh],
      (id,h)=>gain(id,h,'C','F',3)),
      '兩張翻牌各有自己的下注尺寸。同一張翻牌的兩種花色，可以直接比較。',null,'bb')},
    {title:'把剛才那張 2☘️ 換成 2🔷',paragraphs:[
      '回到 973，保留 BTN 打 2.2bb 的同一套牌。先不讓他在轉牌繼續下注，只是看看不同的 2 發出來以後，假設能看到河牌，自己能拿回多少。',
      '2☘️ 上，兩手 QJ 都只剩約兩成。換成 2🔷，Q🔷J🔷 卻還有約 36%。這一手現在有四張方塊，除了配對，還多了一整批有機會靠同花贏的河牌。',
      '同一個後門在 KT5 和 973 的用途有差別。在 KT5，黑桃原本也能跟。到了 973，方塊能把一些原本很難再放錢的轉牌，變成自己有理由繼續的牌。'
    ],chart:chart('973 上，BTN 打 2.2bb 的範圍遇到不同花色的轉牌',()=>['2d','2c'].flatMap(turn=>
      qj.map(h=>[boardText(turn)+' · '+boardText(h),againstBet(checkedLow,h,{turn})])),
      '每次扣掉跟轉牌重複的組合。這是單看轉牌的攤牌權益，沒有推定 BTN 會再打多少。')},
    {title:'如果 HJ 一開始就打 2.2bb，想得到什麼？',paragraphs:[
      '把行動順序換回來。973 上，這次是 HJ 拿 Q🔷J🔷 先打 2.2bb。對方約 17% 棄牌、69% 跟注、14% 加注。',
      '假設對方一跟注或加注，你就只能放棄底池，這筆下注光靠拿走 6.7bb，要讓約 25% 的牌棄牌才打平。現在只讓 17% 棄牌。好在對方跟進來，Q🔷J🔷 還有約 29% 權益，並且有剛才看到的那些轉牌。',
      '最後回去看翻牌起手的收益。先打 2.2bb 跟過牌相差不到 0.01bb，細小差距可能受收斂誤差影響。真正值得帶走的是，當完全沒中的牌也想爭底池，哪一手在被跟以後還找得到下一步？'
    ],chart:chart('973 上 HJ 先打 2.2bb，這次換 BTN 回應',()=>{
      const reply=replyEquity(lowReply,diamond);
      return [['棄牌',percent(reply.fold.share)],['跟注',percent(reply.call.share)],
        ['加注',percent(reply.raise.share)],['被跟權益',percent(reply.call.equity)]];
    },'前面三列是 BTN 的行動比例。最後一列才是 Q🔷J🔷 對上跟注組合的攤牌權益。')}
  ],
  rule:'拿到高牌，先問過牌遇到下注還能不能跟。再想自己先打被跟後，除了配對，哪些轉牌還能讓這手牌繼續爭底池。',
  transfer:'如果 BTN 打的是另一個尺寸，還能用 19.8% 當門檻嗎？',
  resolution:'價格要照實際尺寸重算，對手拿來下注的牌也會變。就算新權益高過打平門檻，桌上還有後手，仍要比較跟注、棄牌和加注的實際收益。'
});

export function buttonFieldLessons(){
  return [sameRate,diamondJack];
}
