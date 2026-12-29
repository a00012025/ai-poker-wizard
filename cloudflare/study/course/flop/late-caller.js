import {grid,exhibit,comboEV} from './evidence.js';

const low='srp80-utg-btn-As7d2c-X',king='srp80-utg-btn-Ks7d2h-X';
const short='srp50-utg-btn-As7d2c-X',kingShort='srp50-utg-btn-Ks7d2h-X';
const one='hj-Ad6s2h-X',three='hj3-Ad6s2h-X';

export const flat={
  id:'core-board-diamond-jack',unit:'core-ip-field',sources:['@hj-ace','@checked-button-two-pair','core-board-sixes','opener-btn-underpairs'],
  title:'BTN 等到過牌，怎麼選能打一池的價值牌和詐唬？',
  intro:'80bb，UTG 開到 2.3bb，BTN 跟注，兩盲棄牌。A♠️7🔷2☘️，底池 7.1bb，UTG 過牌。BTN 拿 A❤️7❤️ 或 A❤️2❤️，對過牌範圍都有接近九成勝率。前者每次都下注，後者卻有七成 check back。先看看 UTG 到底會拿什麼跟一池。',
  nodeIds:[low,low+'-vs-R7p1',short,king,kingShort],focus:'A7s',holding:'Ah7h',
  sections:[
    {title:'能向 AK 收費，也能向口袋對收費',explains:['core-board-sixes','opener-btn-underpairs'],paragraphs:[
      'A❤️7❤️ 打 7.1bb，UTG 過牌留下來的單對 A 約有 16.36 組，從 AK 到 A3s 幾乎都跟。把全部跟注加起來卻有將近三十五組。差的那一半，光從 KK 到 88 就能找到約 15.5 組。',
      '為什麼連小一點的口袋對都值得翻回去看？這一注 UTG 的 QQ 都跟，JJ 約四分之三跟，88 還有約 46% 跟。兩對想打大，能收費的對象比只看頂對多得多。把手上的 7❤️ 換成 2❤️，這些口袋對一組也不會被擋掉。',
      '別把這個結論反過來用。如果 UTG 自己先打 2.35bb，BTN 拿 3♠️3🔷 約 42% 會加注，6♠️6🔷 卻只有約 1%。對手的 44 和 55 共約四組會下注，33 還在後面，66 卻希望讓這些牌繼續留在底池。',
    ],range:grid('先看 UTG 過牌後怎麼回應滿池，再對照 UTG 自己下注的情況','88',{
      'UTG 對滿池':low+'-vs-R7p1','UTG 先行':'srp80-utg-btn-As7d2c','BTN 對 2.35':'srp80-utg-btn-As7d2c-vs-R2p35',
    }),
    chart:exhibit('checked-button-two-pair',4,'分別固定 BTN 的兩種兩對，計算 UTG 平跟這一注的組合數。',1)},
    {title:'都是兩對，轉牌一張 7 差多少？',paragraphs:[
      '對手拿 A☘️K❤️。轉牌 7♠️，A7 補成三條 7 帶一對 A 的葫蘆，AK 只剩最後一張 A 能平分。A2 卻被公共牌上的一對 7 蓋過去，兩家都拿 A 和 7 兩對，AK 的踢腳更大。最後四十四張河牌，A2 只剩兩張 2 可以獨贏。',
      '把所有轉河牌都算進去，A7 對一對 A 約有 85% equity，A2 只有約 71%。加回那些願意跟一池的口袋對，A2 才回到約 78%。對手會拿什麼跟，對較小的兩對影響更大。',
    ],range:grid('BTN 等到過牌，對照 A7s 和 A2s。記得固定同一個花色','A7s',{'80bb':low,'50bb':short}),
    chart:exhibit('checked-button-two-pair',5,'兩對都領先，但 A2 被更好的踢腳反超的機會比較多。',1)},
    {title:'兩手都可以過牌看轉牌，打深後會少賺多少？',paragraphs:[
      '80bb，A❤️7❤️ 打一池比過牌多賺約 0.16bb。被跟以後底池 21.3bb，還有 70.6bb 可以打。少打這一街，轉河牌要從 7.1bb 開始讓底池變大。50bb 則不一樣，打 5.9bb 被跟，轉牌底池 18.9bb，後手只有 41.8bb。',
      '50bb 的 A❤️7❤️ 打 5.9bb 和過牌差不到 0.01bb。80bb 的 A❤️2❤️ 打滿一池，也和過牌差不到 0.01bb。兩桌能用的尺寸、翻前平跟的牌都不同。先抓到打深時最想及早收費的兩對，再考慮邊界怎麼混合。',
    ],chart:comboEV('兩種深度，下注相對過牌多賺多少？',[
      ['50bb A7 打 5.9',short,'Ah7h','R5.9','X'],['50bb A2 打 5.9',short,'Ah2h','R5.9','X'],
      ['80bb A7 打一池',low,'Ah7h','R7.1','X'],['80bb A2 打一池',low,'Ah2h','R7.1','X'],
    ],'四手都用紅心。接近零的差距可能受收斂影響。')},
    {title:'K72 上，為什麼反而是小 A 更想打？',paragraphs:[
      '80bb，換成 K♠️7🔷2❤️。A♠️3♠️ 和 A♠️Q♠️ 都有後門花，對 UTG 過牌的 Kx 也都只有約 14% equity。差別在對手沒中對的 A high。AQ 對這一段約有 78%，A3 只有約 26%。打掉 AJ，A3 打掉了壓制自己的牌，AQ 卻少了一手原本領先的牌。',
      'A3 約 86% 下注，AQ 約 17%。轉牌若發 4♠️，A3 除了聽最大同花，還有四張 5 可以補順，其中 5♠️ 同時補順和補花。拿它當詐唬，翻牌有更好的牌可能棄，轉牌也還有機會繼續。50bb 兩手差距縮小，順序卻相同。',
    ],range:grid('BTN 在 K72，切到黑桃的 A3 和 AQ','A3s',{'80bb':king,'50bb':kingShort}),
    chart:exhibit('checked-button-ace-high',4,'A3 可以打接近三分之二底池，AQ 用到這個尺寸，已經比過牌少賺約 0.17bb。',1)},
    {title:'同樣等到過牌，先確認翻前最後是誰加注',paragraphs:[
      '30bb，HJ 開到 2.1bb，BTN 拿 TT。除了直接全下，還有約 16% 平跟、22% 加到 6.3bb。只看兩種進翻牌的情況，A🔷6♠️2❤️，HJ 都過牌。平跟進來的 T❤️T☘️ 有約 96% 過牌，3bet 被跟後卻幾乎都下注。',
      '單次加注底池，HJ 過牌還有約 7% 是 JJ 到 KK。面對 3bet，這三手翻前都直接全下，TT 反而少了整排更好的口袋對。HJ 仍有慢打的 AA，但 BTN 可以用 1.5bb 讓沒中的高牌決定要不要跟進 15.1bb 的底池。這兩次過牌能代表的範圍差很多。',
    ],range:grid('A62 過到 BTN，同一手 TT 在兩個底池的打法','TT',{'平跟進來':one,'3bet 被跟':three}),
    chart:exhibit('hj-ace',1,'固定 BTN 的 T❤️T☘️，再數 HJ 過牌範圍裡有哪些牌贏你。',1)},
    {title:'HJ 過牌還有什麼？從兩張高牌看起',explains:['core-board-diamond-jack','hj-hearts'],paragraphs:[
      '30bb，先回到 BTN 平跟。9❤️7❤️3🔷，HJ 拿 Q🔷J🔷 約 82% 會下注，Q♠️J♠️ 卻不到 2%。兩手都過牌，遇到 BTN 打 2.2bb，一手還能靠方塊轉牌繼續聽花，另一手就很難跟。BTN 打掉的那批高牌，有些連後門花都沒有。',
      '同一個牌面改成 BTN 3bet 到 6.3bb，HJ 跟注後過牌。BTN 拿 K❤️8❤️ 約 85% 打 3.8bb。換成 J🔷5❤️3❤️，明明也有約 55% equity，卻有約 69% 過牌。為什麼？',
      '973 上，HJ 過牌後約 27% 是 A high，J53 約 22%。現在下注有機會打掉比 K high 更好的牌。被跟注也要看一張 8 發下來，973 上能贏過 7x，J53 上仍然輸給 Jx。兩桌打 3.8bb 和過牌的 EV 都差不到 0.03bb，能分辨 8 有沒有額外的價值就夠了。',
    ],chart:exhibit('core-board-diamond-jack',4,'這張圖只看 BTN 平跟的底池。973 上 HJ 過牌面對 2.2bb，方塊 QJ 跟注比棄牌多賺 0.16bb，黑桃 QJ 卻少賺 0.27bb。'),
    range:grid('改成 BTN 3bet，看兩個翻牌上的 K❤️8❤️','K8s',{'J53':'hj3-Jd5h3h-X','973':'hj3-9h7h3d-X'},1)},
    {title:'牌變強了，願意跟注的對手還剩多少？',explains:['hj-spades','hj-pair','hj-kings'],paragraphs:[
      '仍然是 BTN 3bet，HJ 跟注再過牌。K♠️7🔷2❤️，BTN 的 A♠️Q♠️ 約 97% 打 3.8bb。把翻牌全換成黑桃，拿到最大同花反而約 57% 過牌。HJ 的 A♠️J♠️ 和 Q♠️J♠️ 都不可能出現，原本最有機會跟到河牌的一群對手，少了一半以上。',
      '再看 J☘️8☘️。在 Q❤️Q🔷6❤️ 幾乎每次都下注，換到 J❤️8❤️8🔷，手上各擋一張 J 和 8，拿到葫蘆後約 73% 只打 1.5bb，另有 18% 過牌。對手少了不少能跟大注的 Jx 和 8x，還能用小注讓高牌繼續。',
      '最極端的例子是 K❤️K🔷K☘️。BTN 拿 K♠️7♠️ 約 65% 打 1.5bb，約 33% 打 3.8bb。看 HJ 遇到 3.8bb 的反應，4❤️4🔷 已經有葫蘆，還是約 79% 棄牌。A♠️J☘️ 卻擋住 AA 和 JJ，約 98% 加到 11.3bb。想拿價值，除了找能跟注的牌，也要看對手會拿哪些牌過牌加注。',
    ],chart:exhibit('hj-spades',2,'看 3bet 底池。BTN 拿紅心 AQ，HJ 過牌還有約 14.57 組同花，換成黑桃 AQ 只剩約 6.30 組。'),
    range:grid('三張 K，先看 BTN 的四條，再換到 HJ 看 44 和 AJo','K7s',{'BTN 下注':'hj3-KhKdKc-X','HJ 對 3.8':'hj3-KhKdKc-X-vs-R3p8'},1)},
    {title:'連張面要先扣掉 HJ 已經領打的牌',explains:['hj-lead','hj-straight'],paragraphs:[
      'T❤️8🔷7☘️，HJ 跟注 3bet 後約 17% 領打。K♠️T♠️ 約 64% 全下、35% 打一池，最大順 J♠️9♠️ 卻每次都過牌。BTN 拿 K❤️7❤️ 等到過牌，碰到的範圍還有最大順。底對打大很難讓更差的對子跟注，約 98% 過牌。',
      '換成 7🔷6☘️5☘️，K❤️7❤️ 的 equity 仍是 58% 左右，卻約 41% 打一池、32% 全下。同一手 7 從底對變成頂對，6x、5x 和聽順的牌都可能繼續。像 A🔷T☘️ 在 T87 上已經領先，在 765 上卻要靠後面兩張反超，現在下注連讓它棄牌都有好處。',
      'K❤️7❤️ 翻前只有約 12% 會 3bet。實戰碰到類似的牌，先看對手有沒有把一部分脆弱的頂對拿去領打，再看自己的對子打大後，還有多少更差的牌會繼續。',
    ],range:grid('BTN 拿 K❤️7❤️，從底對換成頂對','K7s',{'T87':'hj3-Th8d7c-X','765':'hj3-7d6c5c-X'})},
  ],
  rule:'有位置等到過牌，拿兩對先看一對願意跟多大。A72 打一池，KK 到 88 願意跟的組數幾乎跟 Ax 一樣多。少打一街，這些價值還拿不拿得到？換成想詐唬的牌，才要找出能打掉哪些更好的牌，被跟後還有哪些轉牌適合繼續下注。',
};

const small='hj-7d6c5c-vs-R2p2',xrs='hj-7d6c5c-X-vs-R2p2',reply=xrs+'-vs-R5p85';
const prices={'T87 彩虹':'hj-Th8d7c-vs-R2p2','973 兩紅心':'hj-9h7h3d-vs-R2p2','K72 彩虹':'hj-Ks7d2h-vs-R2p2'};

export const facing={
  id:'core-board-price',unit:'core-ip-field',sources:['@hj-priced-nines','@hj-priced-queens'],
  title:'BTN 面對三分之一池，哪些牌適合跟，哪些牌更想現在加注？',
  intro:'30bb，HJ 開到 2.1bb，BTN 跟注，兩盲棄牌。7🔷6☘️5☘️，HJ 往 6.7bb 裡打 2.2bb。BTN 的 99 幾乎每次都加注，88 只有一半，最大順 98s 約兩成。明明 88 多聽了四張 4，怎麼反而更常跟注？',
  nodeIds:[small,small+'-vs-R5p85',xrs,reply],focus:'99',holding:'9s9h',
  sections:[
    {title:'跟注能保留什麼？先從最接近棄牌的組合看',paragraphs:[
      '補 2.2bb，跟完底池 11.1bb，只要不到兩成 equity 就能直接攤牌打平。問題是後面還有 25.7bb。拿 Q🔷J♠️，分別遇到 T❤️8🔷7☘️、9❤️7❤️3🔷 和 K♠️7🔷2❤️，對這一注約有 31%、26%、29% equity。後兩張卻幾乎都棄。',
      'T87 上一張 9 就能補到 Q 高順。973 換成 Q🔷J🔷，多了一批能聽花的方塊轉牌，跟注比棄牌多賺約 0.43bb，Q🔷J♠️ 則少約 0.15bb。拿高牌多跟一街，最好先講得出來靠哪幾張轉牌繼續。',
    ],range:grid('同樣打 2.2bb，從 QJo 換到 QJs，再逐一看花色','QJo',prices),
    chart:exhibit('core-board-price',6,'只看 973。兩張方塊能補後門花，一張紅心也能在連發紅心時做成同花。',1)},
    {title:'回到 765，已經領先也要考慮跟注的價值',paragraphs:[
      '9♠️9❤️ 和 8♠️8❤️ 對 HJ 下注範圍分別約有 61% 和 65% equity。對手真的有 QQ，99 還有約 25%，88 卻有約 39%。多出來的 4 是最容易記的差別。轉牌 4❤️，88 已經成順，99 對 QQ 還在追。',
      '這讓 88 用跟注保留了很多有利轉牌。99 現在更需要向聽牌收費，也更想讓兩張高牌放棄中對的機會。9♠️9❤️ 加到 5.85bb 比跟注多賺約 0.08bb，8♠️8❤️ 則差不到 0.01bb。',
    ],range:grid('面對 2.2bb，沿著對角線看 77、88、99，再看 98s','88',{'765 兩梅花':small}),
    chart:exhibit('hj-priced-nines',2,'轉牌 4❤️，兩手都還贏 T9，但面對 QQ 只剩 88 在前面。',1)},
    {title:'加到 5.85bb，哪一種 AK 真的會棄牌？',paragraphs:[
      'HJ 還要補 3.65bb，跟完底池 18.4bb。A♠️K🔷 全棄，A🔷K🔷 卻全跟，兩手都能靠 A 或 K 超過 99。差別在後者還有 7🔷 可以配出後門花。換成 A☘️K☘️，現在就聽最大同花，跟注比棄牌多賺約 8bb。',
      '所以拿 99 加注，要同時看到兩種效果。打掉一部分本來還能補對的高牌，也能向有機會超過自己的聽牌收費。加到 5.85bb 也打不掉 AA 和暗三條，遇到對手再加注還得重新評估。',
    ],range:grid('BTN 加到 5.85bb，換 HJ 回應','AKs',{'HJ 面對加注':small+'-vs-R5p85'}),
    chart:exhibit('hj-priced-nines',5,'這是 HJ 對 BTN 整個加注範圍的跟注 EV。',1)},
    {title:'行動順序倒過來，拿 44 會推哪一組？',paragraphs:[
      '還是 765。改成 HJ 過牌，BTN 打 2.2bb，HJ 加到 5.85bb。BTN 的 4♠️4☘️ 約 75% 再推，4♠️4❤️ 卻每次都跟。兩手都聽 3 和 8，先看看轉牌 8☘️ 遇到 9♠️9❤️ 會發生什麼。',
      '44 只有 8 高順，99 已經是 9 高順。沒有梅花，剩兩張 9 可以平分。有 4☘️，九張梅花都能獨贏。看回翻牌，有梅花這組全下和跟注只差約 0.001bb，沒有梅花全下卻少賺約 0.27bb。先避免拿沒有梅花的 44 推，比背哪幾組要推幾成更有用。',
    ],range:grid('從 HJ 的過牌加注，看到 BTN 的 44 怎麼回應','44',{'HJ 防守':xrs,'BTN 回應':reply}),
    chart:exhibit('hj-priced-fours',4,'固定對面加到 5.85bb。帶梅花的兩組都接近打平。',1)},
    {title:'換到 J high，先找超對怕的高張',paragraphs:[
      'J❤️9🔷7☘️，HJ 打 2.2bb，BTN 的 QQ 約 96% 加注，AA 約 52%。對手拿 AK，QQ 約有 76% equity，AA 卻有約 97%。留給 AK 一張不用再跟加注的轉牌，兩手超對要付出的代價不一樣。',
      '再換成 J❤️8❤️8🔷，HJ 過牌遇到 BTN 打 2.2bb。這次 HJ 的 KK 約 97% 加注，AA 約 26%。拿 KK 留給 BTN 約 4.5 組 AJ 下注，拿 AA 只剩約 2.4 組。轉牌發 A，原本願意跟 KK 的 AJ 補到兩對反超。若 HJ 拿 AA 已經變成葫蘆，就能繼續向 AJ 拿價值。',
    ],range:grid('第一桌是 BTN 面對下注，第二桌換成 HJ 過牌後回應','KK',{'J97 的 BTN':'hj-Jh9d7c-vs-R2p2','J88 的 HJ':'hj-Jh8h8d-X-vs-R2p2'}),
    chart:exhibit('hj-priced-kings',1,'只看 J88 上 BTN 打 2.2bb。拿 KK 留下較多 AJ，拿 AA 留下較多 KJ。',1)},
    {title:'把 2.2bb 降到 1.35bb，先看跟注能留下哪些牌',explains:['hj-priced-wheel','hj-priced-deuce'],paragraphs:[
      'HJ 開池，BTN 平跟。A🔷6♠️2❤️，HJ 打 1.35bb，BTN 的 54s 約一半加注。換到 A❤️6🔷4❤️，54s 卻約 88% 跟注。兩個翻牌都能靠 3 補順，多了一對 4，為什麼反而少加注？',
      '拿 5♠️4♠️ 對 K🔷Q🔷 來看。A62 上 KQ 約有 61% equity，A64 上只剩約 29%。前一手加注能打掉領先自己的高牌，後一手跟注就能把落後自己的高牌留下來。兩個翻牌的花色也不同，單看黑桃 54，加注頻率一樣從約 52% 降到 12%。',
      '另一類牌剛好相反。J🔷5❤️3❤️ 面對 1.35bb，A♠️2♠️ 還有約 47% 跟注。換到 J❤️8❤️8🔷 只剩 8%，約 39% 直接棄牌。發一張 4❤️，前一手有順子，後一手連一對 8 也只能和對手共用。少了這四張 4，跟注的理由就弱了許多。',
    ],range:grid('先看 BTN 怎麼用 54s 回應 HJ 的 1.35bb','54s',{'A62':'hj-Ad6s2h-vs-R1p35','A64':'hj-Ah6d4h-vs-R1p35'}),
    chart:exhibit('hj-priced-deuce',3,'換看 A2s，兩手黑桃 A2 都有約 53% 加注。拿兩張紅心，兩桌都聽最大同花，幾乎每次都加注。',2)},
    {title:'換成 HJ 過牌加注，阻擋對手的強牌一定有利嗎？',explains:['hj-priced-quads','hj-priced-black-ace','hj-priced-bottom'],paragraphs:[
      'K❤️K🔷K☘️，這次 HJ 過牌，BTN 打 1.35bb。拿 K♠️6♠️ 幾乎每次都加注，K♠️Q♠️ 卻只加約 58%。都是四條，當然希望對手拿 QQ 來跟。自己拿走 Q♠️，對手能拿來下注的 QQ 就少了約一半。',
      'K♠️7♠️2♠️，面對同樣的 1.35bb，A🔷A☘️ 約 91% 跟注，換成 A♠️A❤️ 卻幾乎每次都加注。這次擋住的是贏過自己的最大同花。BTN 下注的同花從約 7.96 組減到 4.16 組，被更小的同花跟注，還能靠另一張黑桃反超。',
      '換成 A♠️7❤️ 和 A❤️7☘️，前者約有 74% equity，後者只有 49%，兩手卻都幾乎每次跟注。AA 能向 Kx 拿價值，一對 7 加注卻會把 Kx 留下來繼續贏你。先確認加注想找誰跟，再看自己擋掉的牌，是原本就贏你的，還是願意跟注的較弱牌。',
    ],chart:exhibit('hj-priced-quads',1,'先看前兩列。拿 KQ，BTN 能拿來下注的 QQ 和 AQ 都變少。'),
    range:grid('HJ 面對 1.35bb，從 AA 換到 A7o，對照有沒有 A♠️','AA',{'K72 彩虹':'hj-Ks7d2h-X-vs-R1p35','三張黑桃':'hj-Ks7s2s-X-vs-R1p35'},1)},
  ],
  rule:'比較跟注和加注，先挑一張會讓對手改善的轉牌。那一張既能反超你，又會讓較弱的牌不想再跟，現在加注的理由就多了一個。自己也能補成順子或同花時，先把跟注能保留的 EV 算回來。',
};
