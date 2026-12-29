import {grid,exhibit,firstBets,afterWager} from './evidence.js';
import sbReply from './blind-akt-call.json' with {type:'json'};

const blind35='br-c35-SB-R3.5-R9',blind40='br-c40-SB-R3.5-R9';
const queens='f40-sb-bb-QhJh2d';
const jackPrice='f40-sb-bb-JhTd9h-X-vs-R3p5';

export const bvb40={
  id:'ring-four-rare-kings',unit:'core-fourbet',sources:[
    'ring-four-both-check','ring-four-two-missing','ring-four-high-king','ring-four-high-boat',
    'ring-four-little-boat','ring-four-ace-blocks','ring-four-dry-nine','ring-four-single-gap',
    'ring-four-high-kicker','ring-four-ten-heart','ring-four-missed-queen','ring-four-kings-or-queens',
    'ring-four-small-six','ring-four-six-heart','ring-four-high-draw',
  ],
  title:'盲戰 4bet 後都只剩三分之二池，35bb 和 40bb 可以共用打法嗎？',
  intro:'小盲開到 3.5bb，大盲加到 9bb。35bb 小盲再加到 15bb，剩 20bb 打 31bb。40bb 加到 17bb，剩 23bb 打 35bb。跟注全下都要約 28% 勝率。A🔷A☘️8❤️，小盲拿 8♠️8☘️，大盲能拿哪一手贏你？',
  replayFrom:'f40-sb-bb-AdAc8h',
  nodeIds:[blind35,blind40],focus:'88',holding:'8s8c',
  sections:[
    {title:'先看哪一家帶了 AA 進來',explains:['ring-four-rare-kings','ring-four-both-check','ring-four-two-missing'],paragraphs:[
      '兩桌小盲拿 AA 都跟到 9bb，大盲的 AA 則跟注 4bet。差別是大盲原本拿 AA 加到 9bb 的組數，從約 1.96 組變成 5.80 組。小盲拿 AKs 在 35bb 約 93% 直接推，到了 40bb 卻都加到 17bb。',
      '算進全部手牌，35bb 小盲面對 9bb 只有 0.59% 加到 15bb，40bb 有 5.48% 加到 17bb。翻牌後能推的尺寸差不多，40bb 的小盲卻有將近十倍的機會選擇這條 4bet 路線。',
      '以共同的 21,400 種翻牌來看，每一百次，35bb 約 1.27 次兩家都過，40bb 有 3.48 次。40bb 的三連張約 8% 兩家都過，和雙缺口接近。雙缺口的翻牌種類接近三倍，實際看見雙方都過的次數也更多。',
    ],range:grid('小盲面對 9bb，先看 AKs，再換 AA','AKs',{'35bb':blind35,'40bb':blind40}),
    chart:exhibit('ring-four-rare-kings',1,'AA 在兩桌都留下來跟注。站在小盲看是跟 3bet，站在大盲看是跟 4bet。',1,'這個 4bet 底池裡，兩家各有幾組 AA？')},
    {title:'AA8，小盲的葫蘆怎麼反而比三條少了 11% equity？',explains:['ring-four-high-king','ring-four-high-boat','ring-four-little-boat','ring-four-ace-blocks'],paragraphs:[
      '40bb，小盲拿 8♠️8☘️ 有約 82.2% equity，換成 A♠️K♠️ 卻有 93.4%。自己拿 88，大盲有 5.6% 是 A❤️A♠️ 的四條。手裡有 A♠️，這一組直接消失。',
      '再讓大盲拿 9♠️9🔷，轉牌發 2☘️，河牌 A❤️。拿 88 最後是三張 A 帶一對 8，輸給對手三張 A 帶一對 9。拿 AK 卻補成四條。比較葫蘆和三條，還要看對手怎麼反超。',
      '35bb，小盲幾乎全打 3.1bb。40bb，約 65% 打 3.5bb，35% 打 8.75bb。8♠️8☘️ 每次打小，A♠️K♠️ 約 28% 打大，但兩個尺寸的 EV 只差約 0.004bb。',
      'A❤️K❤️8❤️ 上，小盲拿 KK，大盲的 AA 有三種花色組合。拿 A♠️K♠️ 只剩一種。K❤️5❤️5🔷，大盲的 K☘️5♠️ 是葫蘆，小盲只剩一組 KK 能領先。',
      '有時連哪張 A 都有差。35bb，K❤️K🔷Q❤️，大盲拿 A☘️A🔷 擋住小盲的 A☘️K☘️。若把 A☘️ 換成 A❤️，雖然多了後門花，卻把梅花 AK 放回去。A❤️K❤️ 本來就不可能出現。',
    ],range:grid('AA8，兩桌都先看 88，再看 AKs','88',{'35bb':'f35-sb-bb-AdAc8h','40bb':'f40-sb-bb-AdAc8h'},1),
    chart:exhibit('ring-four-high-boat',0,'固定小盲拿 8♠️8☘️ 或 A♠️K♠️，扣掉撞牌後，對大盲整個跟注範圍計算。',1)},
    {title:'面對兩種尺寸，大盲拿 99 怎麼都比 TT 更常跟注？',paragraphs:[
      '40bb，小盲從 3.5bb 加大到 8.75bb，大盲跟注率從 51% 降到 43%。TT 從 41% 降到 18%，99 從 85% 降到 69%。面對哪個尺寸都是 99 跟得更多。',
      '小盲打 8.75bb，A9o 約 0.76 組，ATo 不到 0.01 組。大盲拿 9❤️9🔷，A9o 少一半。換 T❤️T🔷，擋到的 ATo 本來就幾乎沒有。TT 沒多贏幾手牌，反而讓對手保有更多三條。',
      '兩手跟注 8.75bb 和棄牌的 EV 都差不到 0.03bb，頻率可能受收斂影響。數的是打 8.75bb 的 A9o 和 ATo。只看翻前，會把不用這個尺寸的三條也算進去。',
    ],range:grid('大盲先比較 99 和 TT，再回看小盲的 A9o 和 ATo','99',{'對 3.5bb':'f40-sb-bb-AdAc8h-vs-R3p5','對 8.75bb':'f40-sb-bb-AdAc8h-vs-R8p75','小盲下注':'f40-sb-bb-AdAc8h'})},
    {title:'大盲少跟了哪些 Ax，會讓小盲的 66 更難打？',explains:['ring-four-dry-nine','ring-four-single-gap','ring-four-high-kicker','ring-four-ten-heart'],paragraphs:[
      'J❤️T❤️8🔷，大盲的 A2o、A3o、A4o 和 A6o 從 35bb 的 23% 減到 40bb 的 3.5%。AA 從 14% 增到 25%。小盲拿 6♠️6☘️ 能贏的牌變少，勝率從 36% 掉到 26%。',
      'A❤️K❤️J🔷，那批 Ax 都中頂對。少了它們，66 反而多一點勝率。碼量變深，同樣三張比 6 大的牌，在 JT8 從幾乎都打變成幾乎都過牌，在 AKJ 卻從一半過牌變成幾乎都打。',
      '35bb 小盲拿 A♠️K♠️，A❤️9🔷8☘️ 換成 A❤️9🔷3☘️，大盲的 A3o 多了約 0.38 組兩對。可是 T8o、J8o 合計 1.84 組都少了一對，TT 也比較難補順。AK 從 77.1% equity 升到 80.6%。先看對手有多少 Ax，再決定哪一張小牌真的重要。',
      '在 40bb 的 A❤️K❤️8❤️，反過來坐大盲拿 A♠️J♠️，對小盲過牌有 60% equity，A♠️Q♠️ 卻只有 55%。拿走 Q♠️，少了三種會過牌、現在又落後你的 QQ。',
      '花色也要跟著看。35bb 的 AKJ，小盲打 7.75bb，大盲拿 T❤️8☘️ 約 71% 跟，T♠️8❤️ 只跟 0.5%，跟注 EV 卻差不到 0.1bb。轉牌 Q❤️，碰到 A♠️9❤️ 兩手都已成順。河牌再來紅心，只有 T❤️ 能壓過 9❤️。',
    ],range:grid('大盲跟 4bet 的範圍，哪些小 Ax 變少了？','A6o',{'跟到 15bb':blind35+'-R15','跟到 17bb':blind40+'-R17'}),
    chart:exhibit('ring-four-single-gap',0,'固定黑色 66。弱 Ax 的變化能解釋勝率往哪邊走，實際下注還要看小盲其餘手牌。',1)},
    {title:'回到 J❤️T❤️8🔷，先看小盲用哪些超對打一成池',explains:['ring-four-missed-queen','ring-four-kings-or-queens','ring-four-small-six','ring-four-six-heart','ring-four-high-draw'],paragraphs:[
      '40bb，小盲拿 K♠️K☘️ 約 10% 推 23bb，Q♠️Q☘️ 卻約 95%。遇到大盲的 A♠️A☘️，QQ 還能靠 9 成順，有 24% equity，KK 只有 11%。',
      '小盲只打一成池，大盲的 A❤️6🔷 在 35bb 跟注少賺 0.49bb，40bb 卻多賺 1.22bb。35bb 這一注兩成是暗三條。40bb 暗三條沒用這個尺寸，四成半是 KK。一張 A 能反超 KK，對暗三條卻不夠。',
      '大盲拿 A♠️Q♠️，35bb 面對小注推能打掉 55 和 66，77 多了卡順就跟。黑桃 AQ 約 96% 推，和跟注只差 0.009bb。40bb，拿 66 打一成池的組數只剩四分之一，黑桃 AQ 幾乎都跟，比推多約 0.28bb。',
      '換成 40bb 小盲直接推。6❤️6🔷 約 97% 跟，卻比棄牌少賺 0.04bb，可能有收斂誤差。6♠️6🔷 跟注少賺約 2bb。記得放棄沒有後門花的 66 就好。',
      '換 JT9，35bb 大盲沒有 Q8o、87o，40bb 跟到 17bb 卻會帶進這兩手順子。小盲的 KK 擋住 KQ，卻擋不到任何 Q8 和 87。',
    ],chart:exhibit('ring-four-small-six',1,'兩桌都拿 A6，固定小盲打十分之一池。先比較相同的紅心 A，再看沒有紅心時還能不能跟。',1)},
  ],
  rule:'跟注全下的門檻相近，翻牌範圍卻要重算。先看大盲翻前留下的 AA 和小 Ax，判斷你的口袋對能贏誰。遇到小注，再看這個尺寸裡還有幾手能靠一張 A 反超的超對。',
};

export const bvbFirstBet={
  id:'ring-four-two-sizes',unit:'core-fourbet',sources:[
    'ring-four-low-flush','ring-four-three-hearts','ring-four-low-queen','ring-four-low-price',
    'ring-four-low-nine','ring-four-low-ace','ring-four-wet-two','ring-four-spade-king',
    'ring-four-heart-broadway','ring-four-rare-shove','ring-four-one-size','ring-four-block-quads',
    'ring-four-red-nine','ring-four-eight-of-hearts','ring-four-sixes-first','ring-four-queen-eight',
    'ring-four-nine-last-price',
  ],
  title:'盲戰 4bet 後拿到強牌，過牌和打一成池分別能留下誰？',
  intro:'40bb，小盲開到 3.5bb，大盲加到 9bb，小盲再加到 17bb，大盲跟。底池 35bb，後面還有 23bb。8❤️7❤️5❤️，小盲拿 A❤️K❤️。先替大盲拿一手 A♠️T🔷。面對全下你會棄牌，若小盲過牌，你有沒有可能自己下注？',
  nodeIds:['f40-sb-bb-8h7h5h','f35-sb-bb-8h7h5h',queens],focus:'AKs',holding:'AhKh',
  sections:[
    {title:'翻到 A 高同花，過牌能讓對手多打哪些牌？',explains:['ring-four-low-flush','ring-four-three-hearts'],paragraphs:[
      '先和 35bb 比。這桌小盲加到 15bb 被跟，剩 20bb 打 31bb。紅心 AK 在兩桌勝率都超過 97%。35bb 每次推，卻只比過牌多 0.025bb，可能在收斂誤差內。40bb 約八成過牌，推比過牌少 0.51bb。',
      '40bb 大盲拿 A♠️T🔷，遇到全下都得棄牌。小盲過牌，這手卻有約 35% 會打 3.5bb。小盲拿紅心 AK 再跟注約 87%。連對手轉牌中 T 都不用擔心，讓他保留沒中的高牌，就有機會多拿到這筆籌碼。',
      '換成 T❤️9❤️6❤️ 就要小心了。40bb，小盲還是拿 A❤️K❤️，若大盲有 8❤️7☘️，轉牌 7❤️ 一出，他就做成同花順。那一張 8❤️ 已經讓他有機會反超，不能只找大盲有多少兩張紅心的牌。',
    ],range:grid('同一手 A❤️K❤️ 在兩桌怎麼打？','AKs',{'35bb':'f35-sb-bb-8h7h5h','40bb':'f40-sb-bb-8h7h5h'}),
    chart:exhibit('ring-four-low-flush',9,'只看 40bb。前兩欄是大盲的 A♠️T🔷，後兩欄是小盲拿 A❤️K❤️ 過牌後遇到 3.5bb。',1)},
    {title:'換成大盲，手上有紅心，會想把哪些牌留下來？',explains:['ring-four-low-queen','ring-four-low-price','ring-four-low-nine','ring-four-low-ace','ring-four-wet-two'],paragraphs:[
      '還是 40bb 的 8❤️7❤️5❤️，小盲過牌。大盲的 A❤️Q❤️ 跟 A♠️Q♠️ 分別有約 98% 和 28% equity，卻都超過 96% check back。大盲拿 9♠️9☘️ 約 98% 推，改拿 9❤️9☘️ 卻一次都不推。兩手全下都能讓約 29% 的牌棄牌。差別是對方會棄的牌如果留到攤牌，黑色 99 有約 79% equity，有紅心的 99 卻接近 90%。拿 9❤️ 不急著打掉這些牌，還能靠 6❤️ 反超小盲慢打的 A❤️K❤️。',
      '再把翻牌換成 7🔷6❤️5❤️，小盲過牌，大盲的 A❤️Q❤️ 約三分之二打 3.5bb，A❤️T❤️ 卻不打這個尺寸。遇到過牌全下，AQ 可以碰到 A♠️T❤️、A🔷T❤️ 和 A☘️T❤️。踢腳領先，兩家一起成花也還是你贏。改拿 A❤️T❤️，這三手都被自己擋掉了。這次是想把會拿來加注的弱牌留在對方手上。',
      '不要把兩家先後順序弄反。765，40bb 小盲約 78% 直接推，35bb 卻每手推。換成大盲拿 A♠️Q♠️ 面對全下，兩個碼量都超過 31% equity，875 兩次卻都不到跟注要的 28%。同樣沒有一張紅心，也要看小盲拿哪些更差的 Ax 推。',
      '換成 A🔷8❤️2❤️，40bb 的大盲拿 A♠️Q♠️，小盲約有 1.09 組同花聽牌，光 A❤️K❤️ 就占 0.84 組。換成 A❤️Q❤️，自己有堅果同花聽牌，也擋掉了對方的 A❤️K❤️。想向同花聽牌收費，先數對手還剩幾組。',
    ],chart:exhibit('ring-four-low-ace',5,'在 765 打 3.5bb，遇到小盲過牌全下時，單看對方的 ATo。',1)},
    {title:'Q❤️J❤️2🔷，拿 QQ 怎麼只打一成池？',explains:['ring-four-two-sizes','ring-four-spade-king','ring-four-heart-broadway','ring-four-rare-shove','ring-four-one-size','ring-four-block-quads'],paragraphs:[
      '40bb 小盲拿 Q♠️Q☘️。大盲的 AA、TT 願意跟注全下，但小盲只打 3.5bb，還能留下約 2.46 組 A9o 跟注。打 23bb 只剩約 0.03 組 A9o 跟。小盲拿 QQ 全部打 3.5bb，比直接推多約 1.15bb。',
      '換成 5❤️5🔷5☘️，同一手 QQ 已經是葫蘆，大盲的 AA 卻從遠遠落後變成大幅領先。小盲整體幾乎不用一成池，約六成半直接全下。牌面比較乾，下注反而大了。',
      '如果這次小盲先打 8.75bb 再被推，哪一張牌能幫上忙？拿 K❤️Q🔷 擋到大盲的 K❤️5♠️，拿 K♠️Q🔷 卻擋不到任何四條，跟注的 EV 約差 0.13bb。拿 A🔷2♠️ 雖然沒擋到四條，卻擋掉一半會推的 AA，跟注比棄牌多約 0.65bb。小盲拿 K♠️Q🔷 時，光是大盲推的 AA 就有約 5.34 組，四條卻只有約 0.44 組。',
      '回到 QJ2，A❤️K❤️ 甚至有機會補皇家同花順，也全部只打 3.5bb。別看到小盲整體還有約 2% 推，就把最強的聽牌都拿去推。',
      '試著每張翻牌只留一個尺寸。555 在有逐手 EV 的牌裡，全部打 8.75bb，沒有一手少賺超過 0.1bb。全部全下，卻有約 4% 超過這個數字。要簡化策略，還要看哪幾手牌會因為只能用最常見的尺寸而少賺太多。',
    ],range:grid('小盲拿 QQ 選尺寸，大盲拿 A9o 會不會跟？','A9o',{'面對 3.5bb':queens+'-vs-R3p5','面對全下':queens+'-vs-RAI'}),
    comparison:firstBets('40bb，小盲先下注用多大的尺寸？',{'QJ2 兩紅心':queens,'555 彩虹':'f40-sb-bb-5h5d5c'},'這兩張牌面超過四成池的尺寸都是 23bb 全下。',1)},
    {title:'小盲改打 8.75bb，大盲哪一手小對子更想推？',explains:['ring-four-red-nine','ring-four-eight-of-hearts','ring-four-sixes-first','ring-four-queen-eight','ring-four-nine-last-price'],paragraphs:[
      '回到 QJ2。小盲打一成，黑色 66、99 都不推。改打四分之一池，黑色 66 約八成全下，黑色 99 卻只有一成。小盲有紅心的 A9o 遇到全下都會跟，能打掉的是沒紅心那一群。拿 99 先擋掉其中四種，能讓 A9o 棄牌的組數就從約 0.57 降到 0.19。',
      '站回小盲看。A♠️9❤️ 打 8.75bb 被推，只要再補 14.25bb 爭 81bb，約 17.6% 就打平。對上全下有 20.2%，跟注比棄牌多 2.09bb。若先打 3.5bb，被推要補 19.5bb，門檻變成 24.1%，這次有 23.9% 卻還差一點。',
      '換成大盲拿 Q♠️8❤️ 面對 3.5bb，頂對只跟。面對 8.75bb，卻會直接推。如果小盲一開始就推 23bb，要重新看他全下的範圍。大盲的 A❤️9🔷 跟注多約 0.20bb，A🔷9❤️ 卻少 7.26bb。小盲會推的 A9o 都帶 9❤️，自己拿著這張 9，最有機會平分的那批牌就全不見了。換成 T8o，改拿 T❤️ 或 8❤️ 都不影響他的全下組數，這時才適合只比較後門花。',
    ],range:grid('大盲面對小盲不同尺寸，66、99 怎麼回應？','66',{'3.5bb':queens+'-vs-R3p5','8.75bb':queens+'-vs-R8p75'}),
    chart:exhibit('ring-four-nine-last-price',6,'同一手 A9，先出多少、遇到哪一批全下牌，都會改變跟注 EV。',1)},
  ],
  rule:'強牌想慢打，先找一手他面對全下會棄牌、看到過牌卻願意自己打的牌。換成他不想主動下注、但願意跟一注的牌，就比較有理由先打小。輪到自己在大盲想推回去，把他的跟注成本重新算一遍，再確認自己有沒有擋到最想讓他棄的牌。',
};


const afterCheck={'35bb AKT':'f35-sb-bb-AhKdTc-X','40bb AKT':'f40-sb-bb-AhKdTc-X'};

export const bvb50={
  id:'ring-four-backdoor-king',unit:'core-fourbet',sources:[
    'ring-four-queen-turns','@ring-four-backdoor-king','@ring-four-unblock-eights','@ring-four-five',
  ],
  title:'盲戰 4bet 後小盲過牌，大盲怎麼判斷有沒有價值可拿？',
  intro:'小盲開到 3.5bb，大盲拿 9♠️9☘️ 加到 9bb，跟注 4bet。翻出 A❤️K🔷T☘️，小盲過牌。三張都比 9 大，通常會想 check back。小盲手上要有什麼牌，99 才能對他的過牌範圍有六成勝率？',
  nodeIds:Object.values(afterCheck),focus:'99',holding:'9s9c',
  sections:[
    {title:'一手 88 在兩桌過牌範圍裡占了多少？',explains:['ring-four-queen-turns'],paragraphs:[
      '35bb 跟到 15bb。扣掉大盲兩張 9，小盲過牌只剩 0.019 組，其中 88 約 0.010 組，占 54%。99 對 88 有 89% equity，對其他牌只有 25%。加權後接近六成。',
      '40bb 跟到 17bb，過牌的 88 多到 0.11 組，卻只占 1.3%。因為小盲過牌合計有 8.27 組，光 QQ 就占三成。KK 過牌也從 35bb 的 1% 增到 82%。大盲拿 99 只剩 22% equity。',
      '改看 A❤️K❤️J🔷。35bb，大盲拿 A♠️Q♠️。小盲過牌後，88 占 44%，KK 還有約 14%，AQ 的 equity 從 57% 升到 73%。想下注拿價值，得看 88 願不願意跟。',
      '回到 AKT。35bb，小盲拿 77，留給大盲 1.30 組 J8o，拿 88 反而少了一半落後的牌。40bb，A♠️9🔷 約 93% 打四分之一池，A♠️8🔷 卻約 91% 過牌。連頂對都要留意自己擋住哪些較弱的 8x。',
    ],range:grid('小盲會拿什麼牌過牌？先看 88，再換 KK 和 TT','88',{'35bb':'f35-sb-bb-AhKdTc','40bb':'f40-sb-bb-AhKdTc'}),
    chart:exhibit('ring-four-rare-check',0,'兩次都拿同一手黑色 99。35bb 時，翻牌很少等得到過牌，一旦等到，牌力評估卻差很多。',1)},
    {title:'99 有六成勝率，為什麼被跟注後只剩 3.4%？',paragraphs:[
      '35bb，大盲往 31bb 推 20bb。小盲補 20bb 爭 71bb，需要 28.2% equity。88 的六組花色對全下範圍只有 15.4% 到 18.3%，全部棄牌，55 到 77 也一樣。',
      '跟注的是 TT、KK 和 Ax。按小盲所有過牌的手牌加權，圖上有 34.7% 跟注。固定大盲拿 9♠️9☘️，能跟的 A9o 少了一半，跟注率降到 34.3%。',
      '大盲的 99 對過牌有六成勝率，對願意跟的這 34.3% 卻只剩 3.4%。全下能直接贏很多次，可是棄牌的對手原本都輸你。',
      '黑色 99 推的 EV 是 14.33bb，過牌 16.02bb，打 3.1bb 或 7.75bb 都約 16.5bb。這個局面很少出現，過牌仍用了約 47%，頻率和 EV 排序不同，可能有收斂誤差。',
    ],range:{...grid('小盲過牌後，大盲推 20bb，哪些牌能跟？','88',{'小盲':'f35-sb-bb-AhKdTc-X'},1),allInReply:sbReply},
    chart:exhibit('ring-four-rare-check',4,'四種行動都從小盲已經過牌、大盲還沒投入翻牌籌碼時算起。')},
    {title:'A 高面拿 J high，為什麼希望對手有 88？',explains:['ring-four-backdoor-king','ring-four-similar-equity','ring-four-unblock-eights','ring-four-heart-five'],paragraphs:[
      '換 A❤️T❤️5🔷。35bb，小盲拿 K❤️K☘️ 約 54% 打小注，黑色 KK 約 69%。大盲能跟到 15bb 的同花牌只有 AQs，A❤️ 又在桌上。K❤️ 擋不到雙紅心，卻有後門花，還能擋掉一些單張紅心。小注和過牌 EV 很接近。',
      '小盲過牌，大盲拿 J☘️7♠️ 連 88 都輸，讓它棄牌有價值。這手約 91% 打 7.75bb，換成 J8 卻只剩 5%。手上一張 8，已經擋掉一半會過牌的 88。',
      '40bb，小盲的 A♠️T☘️ 和 T♠️T☘️ 都約有 80% equity。TT 雖然贏過 AT，卻把一張 A 放回去，大盲的 AA 從 0.97 組多到 2.90 組。',
      '換到大盲。拿 K❤️5♠️ 或 K♠️5❤️，小盲的 KK 原本都有 1.58 組。過牌後，前者遇到 0.16 組 KK，後者 0.27 組。各擋一張 K，擋到的 KK 卻沒有一樣常過牌。',
    ],chart:exhibit('ring-four-heart-five',1,'40bb，固定大盲的底對。先扣掉手牌，再算小盲拿各種 KK 的過牌頻率。',3)},
    {title:'40bb，換成 JT9，大盲拿哪一種順子還能向 QQ 收費？',explains:['ring-four-bottom-or-draw','ring-four-high-straight','ring-four-seven-rivers'],paragraphs:[
      'J❤️T🔷9❤️，小盲的 K❤️Q♠️ 約 98% 過牌。大盲拿 Q♠️8❤️ 對過牌有 85% equity，8❤️7♠️ 約 79%。兩手都想向 QQ 收費，也都怕 KQ。',
      '從 87 換成 Q8，小盲過牌的最大順從 0.57 組降到 0.43 組，QQ 卻從 2.24 組剩 1.16 組。87 約 95% 打一成池，和過牌只差 0.007bb。Q8 如果直接推，比過牌少賺 1.26bb。',
      '小盲拿 K❤️Q♠️ 不怕大盲的 A♠️9🔷 轉牌中 A 或 9，甚至可能再拿到價值。換成 K♠️K☘️，這兩張都會讓你落後，過牌就從 98% 降到 42%。',
      '35bb，小盲沒有 KQ 會加到 15bb。拿 A♠️8🔷 聽雙頭順每次都推，A♠️9🔷 中底對卻不推。牌例只算大盲一對以上的牌，A8 對這批有 28% equity，A9 只有 20%。A9 有攤牌價值，把沒中的高牌都打掉反而可惜。',
    ],range:grid('小盲過牌後，大盲的兩種順子和超對怎麼打？','Q8o',{'大盲對過牌':'f40-sb-bb-JhTd9h-X'}),
    chart:exhibit('ring-four-seven-rivers',1,'Q 能擋最大順，卻同時減少了更多目前落後的 QQ。',1)},
    {title:'大盲打 3.5bb，小順子面對全下的 equity 怎麼反而更高？',paragraphs:[
      '40bb 的 JT9，小盲過牌，大盲拿 8❤️7♠️ 打 3.5bb。被跟注有約 75% equity，遇到全下反而有 82%。Q♠️8❤️ 也更喜歡遇到全下。',
      '小盲的 KQo 和 TT 都只跟，AJs 卻每次都推。最大順能留住大盲的詐唬。跟完底池 42bb，後手 19.5bb，往後還能打光。AJ 卻有很多不想看到的轉牌。',
      '小盲過牌的 QQ 約 85% 跟注、15% 全下，沒有棄牌。大盲拿 8❤️7♠️ 有 1.90 組 QQ 跟注，換成 Q♠️8❤️ 卻只剩 1.05 組。這就是擋住最大順的代價。',
    ],comparison:afterWager('40bb，兩手順子在小盲回應前後的 equity',jackPrice,['Qs8h','8h7s'],
      '固定大盲的花色，把小盲跟注和全下的牌分開，分別發完轉牌和河牌。這裡的加注只有全下。',{jamOnly:true}),
    range:grid('小盲面對一成池，先看 QQ，再看 KQo、TT 和 AJs','QQ',{'小盲':jackPrice},2)},
    {title:'50bb，頂對踢腳變大，對面的弱牌也變少了',paragraphs:[
      '50bb，小盲加到 17bb，大盲跟完剩 33bb。J❤️7❤️4🔷，小盲有頂對約兩組，超對卻有十二組多。大盲的 J♠️T♠️ 換成 J♠️5♠️，很少因踢腳變小就多輸給其他 Jx。',
      '對黑色 AA，J5 多了補順的機會。轉河發 3、6 或 6、8 都成順，JT 只靠 8、9。JT 還擋掉約一組 TT，J5 只擋掉 0.19 組 55。這裡算整個 4bet 範圍，過牌後還得再看 TT 留下多少。',
    ],range:grid('50bb，小盲對 9bb 怎麼分配口袋對？','TT',{'小盲':'d50-SB-BB-3'}),
    chart:exhibit('ring-four-five',2,'兩個踢腳都擋掉一半較小的口袋對，但小盲原本用 TT 做 4bet 的機會高得多。',1)},
    {title:'60bb 和 100bb，哪幾張牌值得先研究過牌後的打法？',explains:['ring-four-paired-denominator'],paragraphs:[
      '60bb，小盲開 4bb，大盲加到 11bb，跟注 4bet 到 20bb。A❤️8🔷8☘️，大盲光 AA 就有三組葫蘆，小盲約 78% 下注。9❤️8🔷8☘️，大盲的 99、98 合計不到 0.55 組，KK 又領先 AQ、AJ，小盲幾乎每手都打。',
      '100bb，翻前改成 4bb、12bb、27bb。5❤️4❤️3🔷，大盲有 76s 和 54s，小盲還是打約 62%。8🔷7❤️6❤️，大盲的 T9s、54s 都成順，87s、76s 都有兩對，小盲只打約 4%。每百次有約七十次由大盲先下注。',
      '用報表估兩家都過牌的機會，要把同一張翻牌上的兩個過牌頻率相乘。固定自己的牌，兩個頻率都要重算。40bb 的 AKT，大盲拿 T♠️T🔷，兩家過牌的機會約 23%。',
    ],range:grid('大盲面對 4bet，兩桌各留下哪些同花連張？','76s',{'60bb':'br-c60-SB-R4-R11-R20','100bb':'br-c100-SB-R4-R12-R27'}),
    chart:exhibit('ring-four-hundred',4,'100bb，小盲過牌的機會乘上大盲遇到過牌的下注率，才是每百次翻牌由大盲先打的次數。',1)},
  ],
  rule:'先算有多常等到過牌，再看過牌裡留下的強牌和弱牌。想向某一批牌拿價值，先扣掉自己的阻擋牌，還要分清楚對方會不會過牌，以及過牌後願意跟多大。',
};
