import {grid,exhibit,buttonDepth} from './evidence.js';

import {chart} from '../../lesson-chart.js';
import {jointDeal} from '../../deal-mass.js';
import {legalReplies} from '../../reply-weights.js';
import {mass,round} from '../../content/turn/seated-evidence.js';

const short='c20-BTN-7d6c5c',shortShove=short+'-vs-RAI',low='c30-BTN-7d6c5c';
const lead='core-board-lead';
const ljStraight={'765 聽花':'c30-LJ-7d6c5c-X','T87 彩虹':'c30-LJ-Th8d7c-X','J97 彩虹':'c30-LJ-Jh9d7c-X'};

export const run={
  id:'family-run',unit:'core-ip-blinds',sources:[
    'core-board-lead','core-sb-flat-wheel','button-depth-straights','@lead-straight',
    'flop-depth-shove','post-stacks','same-flop-lead','equity-depth','reply-straight',
    'ring-single-king-end','ring-single-wheel-lead','ring-single-fives-outs',
    'ring-single-nineteen-straights','ring-single-lower-two','ring-single-rare-jack-ten',
    'ring-single-rare-eight','ring-single-top-king','ring-single-low-five',
    'ring-single-lead-queen','ring-single-wheel-size','ring-single-two-baselines',
    'ring-single-ten-good-turns','ring-single-one-fewer-chop','ring-single-pair-or-nuts',
    'ring-single-five-of-diamonds','ring-single-ten-below','ring-single-lone-queen',
  ],
  family:'run',
  title:'三連面從 765 到 A32，誰的範圍裡真的有這些順子？',
  intro:'30bb，BTN 拿 8❤️8🔷 開到 2.1bb，大盲跟注。翻牌 7🔷6☘️5☘️。超對加雙頭順，兩張 8 還擋到對手的最大順。把牌面換成 A32，三張牌仍然連在一起，這兩張 8 卻連一組順子都擋不到。學這類翻牌，最有用的一步是把能成順的底牌逐一放回雙方的翻前範圍。',
  nodeIds:[low+'-X',low,low+'-XB',short,shortShove],focus:'88',holding:'8h8d',
  sections:[
    {title:'先列點數，再扣掉翻前不會這樣打的組合',explains:[
      'button-depth-straights','ring-single-fives-outs','ring-single-low-five','ring-single-ten-below',
      'ring-single-ten-good-turns','ring-single-five-of-diamonds',
    ],paragraphs:[
      '765 可以用 98、84、43 成順。先不看 BTN 底牌，BTN 有完整十六組 98，84 和 43 都沒開。BB 跟注卻留有四組 84s 和十六組 43，這兩種加起來就超過 BTN 全部的順子。',
      '大盲的 98 呢？面對 BTN 開池，大盲拿 98s 有 98% 會 3bet，四組只留了 0.08 組平跟。加上十二組 98o，大盲約有 12.08 組 98。現在放回 BTN 的 8❤️8🔷，對方的 98 剩 6.04 組，84s 從四組變兩組，43 卻完全沒變。',
      '轉牌若出 9♠️，88 能反超 43，遇到 98 卻是兩家都能用一張 8 拼成 9 高順。換成 9☘️，就連 4☘️3☘️ 都有同花。能成順和能贏下整個底池，還要分開。',
    ],chart:chart('大盲跟注進來，扣掉 BTN 的兩張 8 之後，順子剩幾組？',()=>{
      const {rows}=jointDeal(low).find(p=>p.pos==='BB');
      return ['98','84','43'].flatMap(hand=>{
        const hands=rows.filter(r=>r.key.startsWith(hand));
        return [[hand+' 扣牌前',round(mass(hands))],[hand+' 扣牌後',round(mass(legalReplies('8h8d',hands)))]];
      });
    },'大盲尚未選擇領打或過牌，先按翻前平跟頻率計算，再扣掉與 8❤️8🔷 重疊的牌。',null,' 組',1),
    range:grid('765，先看 BB 的 98o 會不會領打，再看 BTN','98o',{'BB 先行':low,'BTN 下注':low+'-X'},2)},
    {title:'換成 543 和 A32，順子的上限就不一樣了',explains:['core-sb-flat-wheel','ring-single-wheel-lead','ring-single-wheel-size'],paragraphs:[
      '543 的 A2、62、76 都能成順。A32 只有 54，還同時讓不少 Ax 有了頂對。大盲過牌之後，同一組 30bb 的翻牌報表，5❤️4🔷3☘️ 上 BTN 只打約 43%，A❤️3🔷2❤️ 卻幾乎每次都打。',
      '再換對手。80bb，HJ 開到 2.3bb，SB 平跟，BB 棄牌。A🔷3❤️2❤️ 上，HJ 有 AA，卻沒有一組 54s，SB 還留約 2.6 組。只用 A high 判斷開池方有優勢，會漏掉跟注方獨有的最大順。',
    ],chart:exhibit('core-sb-flat-wheel',1,'HJ 開池、SB 平跟。三個深度下，54s 走到翻牌的組合數都不同。',1)},
    {title:'同樣面對一手跟注，88 的贏法可能完全相反',explains:['ring-single-top-king','ring-single-two-baselines','ring-single-lower-two'],paragraphs:[
      '回到 30bb 的 765。BB 過牌，BTN 打 1.9bb。BB 拿 6❤️5❤️ 或 K☘️J☘️，都有八成以上只跟。8❤️8🔷 對前者約 49% equity，對後者也約 49%。',
      '對 65，88 目前落後，轉牌掉 7 能靠更大的兩對反超。對兩張高牌加同花聽牌，88 反而是領先的那手，卻有很多轉牌會被追過。把大盲的 A6 這類跟注也加回來，88 對整段跟注還有約 75% equity。這一注有不少價值來自普通的一對。',
      '換成 KQJ 拿 AK，道理也一樣。對手有一張 K，不見得就是你要的跟注。KQ 和 KJ 現在都是兩對。對手還願不願意拿 KT 或 QT 這種一對兼聽順的牌跟，才會影響你的頂對還能打多大。',
    ],range:grid('面對 1.9bb，哪些牌留在平跟？','A6s',{'BB 回應':low+'-XB'})},
    {title:'大盲有四十八組順子，為什麼前位還能幾乎全打？',explains:['ring-single-king-end','ring-single-rare-eight','ring-single-lone-queen','ring-single-nineteen-straights'],paragraphs:[
      '17bb，UTG+1 開池，BB 跟注。J❤️T🔷9❤️，BB 連 KQo、Q8o 和 87o 都平跟。三種順子各有十六組。UTG+1 不開 87s，Q8s 只開約 35%，算 1.4 組。但能做成最大順的 KQ 十六組都在。',
      '先把兩家範圍的大小算進去。扣掉公牌，UTG+1 剩約 197 組，大盲卻將近 878 組。同樣十六組 KQ，UTG+1 約有 8.1% 是最大順，大盲只占 1.8%。只看大盲所有順子的組數，會高估他能在加注以後繼續打光的優勢。',
      '這張翻牌，大盲幾乎每次過牌。報表裡 UTG+1 約 94% 打不超過四成池，連大注也算進來接近每次都打。要把 765 的判斷帶到 JT9，記得先查開池者有沒有保留完整的最大順。',
      '再看第二大順子。50bb，LJ 拿 Q♠️8♠️ 開池，HJ 平跟。翻到 J❤️T❤️9🔷，扣完自己的牌，HJ 還有 7.2 組 KQ，比你小的 87s 卻只剩約 0.26 組。你拿 Q8 想打大，就得先找到兩對、暗三條願意跟的價格。',
    ],range:grid('17bb，先比 KQo，再看 Q8s 和 87o','KQo',{'UTG+1 開池':'c17-UTG+1','BB 回應':'c17-BB-UTG+1'}),
    chart:exhibit('ring-single-king-end',1,'每一列各用自己的翻前範圍作分母。換成 T98，兩家能有的最大順都變成 QJ，比例仍然差很多。',1)},
    {title:'20bb，大盲拿底對直接推三倍池',explains:['ring-single-lead-queen','ring-single-pair-or-nuts','ring-single-rare-jack-ten'],paragraphs:[
      'BTN 開到 2bb，BB 跟。765 上底池 5.5bb，BB 約有 52% 領打，其中直接推 18bb 占整個範圍約 18%。拿 5♠️4♠️，底對加雙頭順，每次都推。拿最大順 9❤️8♠️ 卻完全不用這個尺寸。',
      '對 BTN 會棄牌的牌，54 還有約七成勝率。讓對方直接放掉剩下三成很有價值。就算被跟，54 對跟注範圍還有約 44%。最大順沒有同樣的保護需求，反而想讓較差的牌多留一街。',
    ],chart:exhibit(lead,0,'固定 765。從 20bb 到 50bb，第一個下注的人就已經很不一樣，不能只看 BTN 可以 c-bet 的情況。'),
    range:grid('20bb，大盲拿 54s 和 98o 各打多大？','54s',{'BB 先行':short},1)},
    {title:'換到 BTN，一對 6 怎麼跟不下去，A9 卻能跟？',explains:['ring-single-one-fewer-chop'],paragraphs:[
      '跟 18bb 後底池共 41.5bb，需要 43.4% equity。A♠️6♠️ 約 43.3%，A♠️9♠️ 卻有 44.3%。碰到一對 7，A9 有兩張高牌和卡順，勝率比 A6 多約 13%。遇到一對 5 或 6，A6 目前常領先，這時才是 A6 有利。',
      '還有約三分之一的全下沒中對。對手拿 K8，轉牌發 8 能反超 A6，碰到 A9 卻讓對方成順。把這批牌也算進來，A9 才剛好超過門檻。兩手都很接近，遇到不願意拿聽牌推的對手，要重新估一次自己的勝率，門檻還是 43.4%。',
      '平分很多的時候更容易高估跟注。100bb，UTG+1 對 HJ，K❤️Q🔷J☘️ 轉 2❤️。假設對手只會把翻前平跟的 ATs 全下，自己拿 A♠️T☘️ 就只會遇到紅心或方塊。對方塊必定平分，對紅心卻有九張河牌會輸。兩者各占一半，算出來連 45% 都不到。這是極端的例外，對方多推幾組小順，結果就會改變。',
    ],chart:exhibit(lead,4,'門檻固定，會改變的是對手全下的牌。兩手的勝率都在門檻附近。'),
    range:grid('BTN 面對大盲直接全下 18bb','A9s',{'BTN 回應':shortShove},1)},
  ],
  rule:'看到三連先列出所有順子，再用翻前行動、手上阻擋牌和對手領打扣掉不可能留下來的組合。淺碼面對全下，把已經中對和只有聽牌的部分分開估算，才知道自己的一對有多大價值。',
};

const btnGap='c30-BTN-Th8d7c-X',hjGap='hj-Th8d7c',threeGap='hj3-Th8d7c';
const price='core-board-three-price';

export const gap1={
  id:'family-gap1',unit:'core-ip-blinds',sources:[
    'core-board-three-price','core-board-top-set','@ring-single-nine-gap',
    'middle-deep-broadway','button-depth-wheel','core-board-straight-gaps','same-flop-gaps',
    'ring-single-same-straights','ring-single-ten-draw','ring-single-lead-seven',
    'ring-single-exchange-nine','ring-single-queen-bluff','ring-single-hearts-raise',
    'ring-single-split-six','ring-single-seven-price',
  ],
  family:'gap1',
  title:'單缺口的 T87，拿著一張 9 或一張 T 會擋掉誰？',
  intro:'30bb，BTN 開到 2.1bb，BB 跟，翻牌 T❤️8🔷7☘️，BB 過牌。99 有雙頭順，還少掉對手一半的 J9 和 96。這麼好的阻擋牌，卻有一半會 check back。同一張翻牌拿 T9o，反而幾乎每次下注。差別從對手願意跟注和加注的牌開始看。',
  nodeIds:[btnGap,btnGap+'-vs-R1p9',hjGap,hjGap+'-X-vs-R2p2',threeGap,threeGap+'-vs-RAI'],focus:'99',holding:'9d9c',
  sections:[
    {title:'一個缺口，順子反而可能比三連面更多',explains:['ring-single-bare-seven','ring-single-high-gap'],paragraphs:[
      '先把開池者換成 LJ。765 有三種順子，但 BB 對 LJ 只跟 84s、43s 和全部 98，合計二十四組。T87 只有 J9 和 96，兩種不同花都能跟到翻牌，反而有三十二組。',
      '765 上還有約兩成先領打，過牌後剩約 17.5 組順子。T87 上幾乎全過牌，三十二組都留下來。不過，LJ 拿 A♠️Q♠️ 在 T87 反而比 765 更常打。大盲過牌範圍裡沒中對、也沒順子或同花聽牌的部分，T87 約 28%，765 只有兩成。強牌多，弱牌也可能更多。',
      '如果是前位開池、BTN 平跟，順子甚至可能完全消失。30bb，UTG 對 BTN，翻到 9❤️8🔷6☘️，T7 和 75 兩家都沒有。UTG 的 77 不只聽雙頭順，還能向 BTN 的 76s 拿價值。',
    ],chart:exhibit('core-board-straight-gaps',1,'先看發牌時的組合數，再扣掉領打。J97 只有 T8 一種順子，留到過牌後還有十六組。'),
    range:grid('大盲過牌，LJ 拿 AQs 在三張翻牌的決定','AQs',ljStraight,1)},
    {title:'回到 BTN，99 和 T9 都擋順，為什麼不一起打？',explains:['family-gap1','ring-single-queen-bluff','ring-single-split-six','ring-single-seven-price'],paragraphs:[
      '99 拿走兩張 9，會擋掉 J9、96，也擋掉想用一對加聽牌繼續的 T9、98、97。它仍輸給所有 Tx。T9 已經是頂對，對 98、97 和不少兩張高牌都領先，既有保護的需求，也能在對手跟注時拿價值。',
      '看 BB 面對 1.9bb 的反應。T9o 幾乎每次都加注，96s 有將近九成加注，最大順 J9o 約四分之三只跟。拿 99 看到加注，對方就算沒有順子，還可能拿著領先自己、也有一張 9 的牌。',
    ],range:grid('T87 上，先看 BTN 下注，再看 BB 防守','T9o',{'BTN 下注':btnGap,'BB 面對 1.9':btnGap+'-vs-R1p9'})},
    {title:'最大的暗三條擋掉了哪些願意跟的牌？',explains:['ring-single-jack-both'],paragraphs:[
      '這次 HJ 開到 2.1bb，BTN 平跟，兩盲棄牌。底池 6.7bb。HJ 拿 T♠️T☘️ 約 73% 過牌，面對 BTN 打 2.2bb 又幾乎全部跟注。換成 7♠️7🔷，約 78% 會過牌加注。',
      '原因之一是 T♠️T☘️ 拿走兩張 T，BTN 用這個尺寸下注的普通一對 T 約剩五組。換成 HJ 拿 A♠️A🔷，這些牌還有十二組左右。拿 77，還能讓對方保留 T8 兩對。想趁危險轉牌出現前加注，先看自己擋掉多少願意跟的牌。',
    ],chart:exhibit('core-board-top-set',5,'T87 上的三種暗三條。即使同樣是 88，擋到哪一組同花 T8 也會改變結果。'),
    range:grid('HJ 過牌面對 2.2bb，從 TT 看到 77','TT',{'HJ 回應':hjGap+'-X-vs-R2p2'},1)},
    {title:'大盲都有三十二組順子，領打卻從七成掉到一成多',explains:['ring-single-same-straights','button-depth-wheel','ring-single-lead-seven'],paragraphs:[
      '20bb，HJ 開池，BB 跟注。7❤️6🔷4☘️，BB 能拿 85、53 成順，連不同花都會跟。9☘️7❤️6🔷，換成 T8 和 85。兩邊各有三十二組順子，同一手 85 的處境卻不同。',
      '764 上，85 是最大順，HJ 連 85s、53s 都不開。976 上，85 輸給 T8，而 HJ 會開全部四組 T8s。再看大盲的 98，在 764 是雙頭順，遇到高張願意棄牌可以直接贏下底池。在 976 除了雙頭順，還中了頂對，讓對方留下高牌繼續詐唬也有價值。',
      '從翻牌報表看，大盲在 764 約 71% 領打，976 卻只剩約 13%。只靠順子當然打不到七成。把頂端的差異看完，再回頭看中間那一批對子和聽牌，才知道領打範圍怎麼可能擴得這麼寬。報表沒有告訴我們每一組 98 的確切頻率。',
      '反過來看 A43。100bb，BTN 對 BB，BTN 沒開 52，大盲有四組 52s，翻牌卻幾乎都過牌。只要 BTN 拿了一張 A，如果你想靠領打直接贏下底池，很難打掉這一大批頂對。',
    ],range:grid('20bb，檢查兩家是否有 T8s、85o 和 53o','T8s',{'HJ 開池':'c20-HJ','BB 回應':'c20-BB-HJ'}),
    chart:exhibit('ring-single-same-straights',3,'每次發出翻牌都算進來。HJ 先下注的比例，已經扣掉大盲先領打的情況。',1)},
    {title:'到了 3bet 底池，AJ 能跟注全下，AK 卻不行',explains:['middle-deep-broadway','ring-single-ten-draw'],paragraphs:[
      'BTN 改成 3bet 到 6.3bb，HJ 跟。底池 15.1bb，HJ 約有 11% 直接推 23.7bb。BTN 跟完共有 62.5bb，需要 37.92% equity。A♠️K🔷 約有 37.3%，A♠️J🔷 卻有 41.8%。',
      '翻牌還是 T87。對手有一對 T，AJ 除了補 A 和 J，轉牌來 9 還能成順。只對這批頂對，AJ 的勝率比較高，和 AK 相差約 13%。但對方也有不少 AJo，AK 本來靠踢腳領先，換成 AJ 只剩平分的機會。兩部分的 EV 增減幾乎互相抵銷。',
      '即使聽雙頭順，也要分開算兩端。Q❤️J❤️9🔷 拿 A♠️T♠️ 碰上 KT 的最大順，來 8 只能做出 Q 高順，還是落後。來 K 才能用 A 反超。',
    ],range:grid('HJ 跟 3bet 之後，哪些牌直接推？','AJo',{'HJ 先行':threeGap,'BTN 回應':threeGap+'-vs-RAI'})},
    {title:'最後拉開差距的還有一張 K',explains:['ring-single-hearts-raise','ring-single-exchange-nine'],paragraphs:[
      '拿 A♠️K🔷 會擋到對手推進來的 K🔷9🔷。換成 A♠️J🔷，HJ 能拿到的 K9s 從約 1.7 組增到 2.3 組，AJ 對這些牌仍有約 62% equity。碰到 86s、66，還多了四張 9 能補成順子。',
      '全部算完，AJ 跟注比棄牌多賺約 2.41bb，AK 少約 0.42bb。只把這手記成 AJ 有卡順，很難解釋這麼大的差距。卡順能追過哪些牌，K 和 J 又各自擋掉哪一群全下，兩件事都要看。',
    ],chart:exhibit(price,4,'把 AK 換成 AJ，分別計算對各群全下牌的跟注 EV 變化，四欄相加就是兩手的差額。')},
  ],
  rule:'單缺口翻牌先圈出補缺口的點數，再把阻擋效果分兩次算。拿價值時看自己少了哪些較差的跟注，面對全下時看自己擋到哪些詐唬和聽牌。只數少了幾組最大順，常常會得出相反的結論。',
};

const lj='c30-LJ-Jh9d7c-X',btn='c30-BTN-Jh9d7c-X',flat='hj-Jh9d7c-X';
const raises={'對 LJ':lj+'-vs-R1p9','對 BTN':btn+'-vs-R1p9'};

export const gap2={
  id:'family-gap2',unit:'core-ip-blinds',sources:[
    'core-board-two-pair','core-board-king-queen','middle-deep-sevens','button-depth-gaps',
    'draw-jack','ring-single-three-red','ring-single-six-club',
    'ring-single-same-thirty-eight','ring-single-little-six','ring-single-ace-ten-mix',
    'ring-single-raise-fold','ring-single-nine-checks','ring-single-set-to-ten',
    'ring-single-one-more-pair','ring-single-four-inside',
  ],
  family:'gap2',
  title:'雙缺口的 J97，兩對要不要加注，先找對手剩下多少頂對',
  intro:'30bb，LJ 開到 2.1bb，BB 跟。翻牌 J❤️9🔷7☘️，BB 過牌，LJ 打 1.9bb。大盲拿 9♠️7♠️ 幾乎每次加注，換成較大的兩對 J♠️7♠️，卻有約 99% 只跟。兩手都沒擋到 T8，差別在哪裡？',
  nodeIds:[...Object.values(raises),lj,btn,flat,flat+'-vs-R2p2'],focus:'97s',holding:'9s7s',
  sections:[
    {title:'J97 只剩一種順子，卻有很多手牌可以補順',explains:['family-gap2','middle-deep-sevens','button-depth-gaps'],paragraphs:[
      '兩個點數沒連起來，這裡只有 T8 能做成順子。但拿 KT、QT，下一張 8 就能成順，拿 Q8 或 KQ 也在等一張 T。大盲拿兩對，希望這些聽牌願意繼續，也希望在轉牌出 T、8 以前先向一對 J 收費。',
      '換到另一張雙缺口 632，只有 54 現在成順。AK 遇到 JT，在 J97 上轉牌中 A 或 K 就能反超，回到 632 遇到 A6，補 A 卻讓對手做成兩對。缺口一樣多，能用來追牌的高張不見得一樣多。',
    ],comparison:buttonDepth('雙缺口翻牌，BTN 開池、BB 跟注過牌','gap2',
      '從 20bb 到 80bb，總下注接近七成。開池尺寸依序為 2、2.1、2.3、2.3bb。接下來只看 J97。')},
    {title:'拿 J7，把對手能跟注的一對 J 拿走了多少？',explains:['ring-single-three-red','ring-single-raise-fold','ring-single-nine-checks'],paragraphs:[
      '先只看 LJ 打 1.9bb 的牌。BB 拿 J♠️7♠️ 時，LJ 還能有約 14.7 組 AJ、KJ、QJ 和 JT。換成 9♠️7♠️，LJ 的這批牌回到約 22 組。底兩對一方面有更多頂對可以收費，另一方面也比 J7 更怕轉牌再掉一張 J。',
      '這兩手對 LJ 的下注範圍都還有約四分之三的勝率。加到 7.1bb 和平跟相比，J♠️7♠️ 少賺約 0.08bb，9♠️7♠️ 多賺約 0.015bb。加注頻率差很多，後一手卻很接近兩種打法都行。',
      '只要分開看加注後對方跟的牌和推的牌，拿暗三條加注後也可能棄牌。35bb，UTG 開池，CO 在 KT9 拿 99。假設加到 8bb，UTG 願意拿一對 K、聽順平跟，只把更大的暗三條和順子推回來，CO 仍有理由向跟注的牌收費，遇到全下再棄牌。',
    ],chart:exhibit('core-board-two-pair',2,'這裡用的是 LJ 已經打出 1.9bb 的組合。要問加注能向誰拿價值，就要先扣掉沒下注和用其他尺寸的牌。')},
    {title:'開池位置換到 BTN，底兩對也開始大量平跟',explains:['ring-single-ace-ten-mix','ring-single-same-thirty-eight'],paragraphs:[
      'BTN 的 T8o 和 T8s 都能開池。固定 BB 拿 9♠️7♠️，面對同一注，LJ 約有 1.6 組 T8，BTN 卻有約 5.6 組。底兩對加注的時候碰到順子的機會變多了。',
      '這時 9♠️7♠️ 只剩約 30% 加注，J♠️7♠️ 約 4%。再往上看，J♠️9♠️ 仍有約 75% 加注。頂兩對除了領先所有較小兩對，轉牌出 7 也還能贏過普通的 Jx。上面兩張都配到，跟只有底兩對要保護的程度不同。',
    ],range:grid('BB 拿兩對，面對同樣的 1.9bb','97s',raises),
    chart:exhibit('core-board-two-pair',1,'對 BTN 的三組兩對。拿到較大兩對不一定加注更多，J7 是最明顯的例子。',1)},
    {title:'想詐唬時，把同樣的問題換成哪些更好的牌會棄',explains:['ring-single-one-more-pair'],paragraphs:[
      '現在 HJ 開到 2.1bb，BTN 平跟，兩盲棄牌。J97 上 HJ 過牌，BTN 拿 K🔷Q🔷 或 A🔷Q🔷，對過牌範圍都有約 43% equity，下注卻分別是約 80% 和 11%。',
      '底池 6.7bb，打 2.2bb，HJ 的 A☘️5☘️ 幾乎每次都棄牌，A☘️T☘️ 帶卡順卻幾乎都跟。打掉 A5，對 KQ 是當下就拿走原本對手領先的底池。換成 AQ，面對 A5 本來就領先，過牌保留這些牌也有價值。',
    ],range:grid('HJ 過牌，先從 BTN 看 KQs、AQs，再看 HJ 的 ATs','KQs',{'BTN 下注':flat,'HJ 面對 2.2':flat+'-vs-R2p2'}),
    chart:exhibit('core-board-king-queen',1,'兩手下注都能打掉約三成。只看會棄牌的部分，AQ 原本就領先得比較多。',1)},
    {title:'100bb，兩張牌都只可能有一種順子，誰手上真的有？',explains:['ring-single-little-six','ring-single-four-inside'],paragraphs:[
      'UTG 開到 2.3bb，UTG+1 平跟。翻牌 7❤️6🔷3☘️，現在只有 54 是順子。UTG 拿 54s 約 1% 開池，UTG+1 拿同一手卻有約 23% 平跟。換成 7❤️5🔷3☘️，能成順的變成 64。回頭查兩家的翻前範圍，連 64s 都沒有。剛才那手 54 則變成一對 5 加雙頭順，等 2 或 6。',
      '兩張牌 UTG 幾乎都先過牌。報表裡 UTG+1 在兩張翻牌的範圍 equity 都約 54%，下注率卻從 763 的 88% 變成 753 的 64%。兩桌都是小注為主。翻前留下哪些同花連張，會決定這些小注裡有機會放進哪些強牌。',
      '還有一個容易低估的地方。拿 5♠️4♠️ 在 763 碰到 9♠️8♠️，雖然目前是最大順，發到底只有約 71% equity。轉牌發 5 或 T，對手立刻補成更大的順子。拿最大順也可能需要保護。',
      '同一張 763，30bb，HJ 開池，CO 平跟。HJ 拿 6♠️5♠️，轉牌 5🔷 讓你變成兩對，卻也讓 CO 的 98s 成順。對上 9☘️8☘️，你的勝率反而從約 53% 降到 9%。',
    ],range:grid('100bb，從兩個前位的 54s 看回 64s 和 98s','54s',{'UTG 開池':'c100-UTG','UTG+1 回應':'d100-UTG-UTG+1-2'}),
    chart:exhibit('ring-single-little-six',0,'UTG 過牌以後才計算 UTG+1 的下注比例。兩家都只剩少數小同花連張，這裡沒有假設每手順子都下注。',1)},
    {title:'再把 J97 換成 T87，驗證這手 KQ 需要什麼條件',explains:['ring-single-set-to-ten'],paragraphs:[
      '同樣 HJ 開池、BTN 平跟，換成 T❤️8🔷7☘️，K🔷Q🔷 已經沒有卡順。這時 HJ 過牌，BTN 只剩約 14% 下注。若自己改成 HJ 開池，拿這組 KQ 在 T87 先下注反而約有 84%。',
      '所以要帶到下一手的，是怎麼在當前範圍裡找出願意跟、願意棄的對象。少了一個卡順，或是把平跟的位置換成開池的位置，連相同的兩張高牌也得重新判斷。',
      '加注也一樣，挑尺寸時得從第一個決定算起。40bb，LJ 對 HJ，A❤️J🔷T☘️ 上 LJ 拿 TT 過牌。假設 HJ 用一對兼聽順和兩對以上打 5bb，遇到加注棄一對、跟兩對，暗三條以上推，任何一方跟注後都過牌到攤牌。LJ 加到 13bb 被推，跟注比棄牌多賺約 2.15bb。但先加注再跟注全下，卻比一開始只跟 5bb 少賺約 0.88bb。',
    ],chart:exhibit('core-board-king-queen',5,'前兩欄站在 BTN，看到 HJ 過牌後再決定。後兩欄是 HJ 第一次行動。')},
  ],
  rule:'有價值的兩對要算自己擋掉多少頂對，還要看對手翻前會不會用 T8o 這類不同花的牌跟注或開池。詐唬則反過來看，打得掉的牌原本有沒有領先自己，再看被跟注後還有幾張乾淨的 outs。',
};
