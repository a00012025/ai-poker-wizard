import {grid,exhibit,comboEV,firstBets} from './evidence.js';

import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {comparison} from '../../lesson-comparison.js';
import {replyEquity} from '../../reply-equity.js';
import {replyLine} from '../../reply-weights.js';
import {suitDecision} from '../../suit-decisions.js';
import {jointDeal} from '../../deal-mass.js';
import {boardText} from '../../notation.js';
import {showdownRates} from '../../runout.js';

const paths=board=>({'補盲過牌':'limp-'+board,'BB 加到 3.5':'iso-'+board,'SB 開到 3.5':'c30-SB-'+board});
const ace=paths('Ad6s2h'),flush=paths('Ks7s2s'),dry=paths('Ks7d2h');
const shortAce='srp20-sb-bb-Ad6s2h',deepAce='srp50-sb-bb-Ad6s2h';
const aceDepth={'20bb':shortAce,'30bb':'c30-SB-Ad6s2h','50bb':deepAce};
const draw='iso-Ks7d2h-X-vs-R2-vs-R5p95',turn=draw+'-C-9c';

// Keep K♦9♦ fixed through all three actions. The legal SB combo mass
// changes after a check. replyEquity includes even the rarest replies.
function kingNinePath(id){
  const {from,index}=replyLine(id,nodes);
  const mass=key=>jointDeal(key).find(s=>s.pos==='BB').rows.find(r=>r.combo==='Kd9d').available;
  const check=mass(from)/mass(nodes[from].parent);
  const bet=check*suitDecision(from,'Kd9d').freq[index];
  return [nodes[id].depth+'bb',[check,bet,bet*replyEquity(id,'Kd9d').call.share]];
}

export const high={
  id:'blind-flop-ace',unit:'core-bvb',sources:[
    'blind-flop-spade','blind-high-ace-six','blind-high-queen-nine','blind-high-queen-ten',
    'blind-high-bottom-five','blind-high-jack-seven','blind-high-low-heart','blind-high-king-jack',
    'blind-high-eight-spades','blind-high-small-flush','core-blind-path-queen','core-blind-path-raise',
    'core-blind-path-flush',
  ],
  title:'盲戰單 A、單 K，翻前誰加到 3.5bb，為什麼會決定頂對怎麼收費？',
  intro:'30bb，小盲拿 A♠️3☘️。第一桌小盲補盲，大盲過牌。第二桌小盲補盲，跟了大盲加到 3.5bb 的隔離加注。第三桌小盲直接開到 3.5bb，大盲跟。翻出 A🔷6♠️2❤️，第二桌的 A3 有約 82% equity，卻是唯一完全不先下注的一桌。',
  nodeIds:['iso-Ad6s2h','c30-SB-Ad6s2h','limp-Ad6s2h'],focus:'A3o',holding:'As3c',
  sections:[
    {title:'先追一手 AQo，看到它最後留在哪裡',paragraphs:[
      'SB 拿 AQo 約七成先 limp。走到這裡，確實還有很多 AQ。可是 BB 加到 3.5bb，SB 的 AQo 幾乎都再推，剩下也會再加注。等到小盲只跟，已經一組都沒有。換成大盲拿 AQo，幾乎都會用這個尺寸加注。',
      '把 AT 到 AK 一起算，翻出 A62，小盲 limp-call 後這四手都不在，大盲卻有約一成是大踢腳頂對。小盲自己開池那桌，換成大盲的 AQo、AJo 拿去 3bet，剩下的好 A 就少得多。',
    ],range:grid('沿著三個決定看 AQo，中間一格換到 BB','AQo',{'SB 先行':'c30-SB','BB 對 limp':'c30-BB-limp','SB 對加注':'bc30-C-R3.5'}),
    chart:exhibit('blind-flop-ace',1,'翻牌還沒指定 A3，先看 AT、AJ、AQ 和 AK 兩家各有多少。',1)},
    {title:'小盲過牌，大盲會拿高牌自己打嗎？',paragraphs:[
      '大盲翻前加注那桌，小盲在 A62 全範圍過牌，大盲幾乎每手都打。拿弱頂對等他下注，既留住較弱的高牌，也不必讓他拿很強的 A 對著你領打的範圍加注。A♠️3☘️ 主動打 2bb 比過牌少約 0.12bb。',
      '小盲自己開池那桌，大盲等到過牌只打約 35%。A3 幾乎每次都先打，主要選 4bb，也有約兩成打 2bb。就算只打 2bb，還是比過牌多約 0.16bb。換成兩家翻前都沒加注，底池只有 3bb，這組 A3 則約七成下注。',
    ],range:grid('A62，小盲在三種翻前行動之後的下注範圍','A3o',ace),
    chart:exhibit('blind-flop-ace',2,'這是已經過牌到大盲時的下注率。小盲開池那桌其實很少過牌到大盲。',1)},
    {title:'固定小盲開池，越深就一定越常過牌嗎？',paragraphs:[
      '20bb，小盲開到 3bb。30bb 和 50bb 都開到 3.5bb。大盲跟注，同樣翻出 A🔷6♠️2❤️。小盲過牌依序約 6.4%、0.3%、30.6%。中間那桌幾乎每手都打，不能順著兩端的頻率去猜。',
      '看大盲的 AJo。20bb 每次都推，30bb 也都再加注，50bb 卻有約九成平跟。翻出這一張 A，大盲就多了約 8.15 組頂對。另一方面，Q6o 從 20bb 全部平跟，變成 50bb 只跟約 28%。拿 A3 要找一對 6 收費，桌上這兩個變化都讓它更難打。',
      '小盲拿 A♠️3☘️，20bb 和 30bb 都幾乎每次下注，50bb 約 15% 過牌。同一張 A，先確認大盲帶進多少踢腳比你好的 Ax，再看最想讓他跟的那些 6x 還剩多少。',
    ],comparison:firstBets('小盲在 A62 的第一個決定',aceDepth,'20bb 的底池是 7bb，另外兩桌是 8bb。每一列分別看過牌、打四成池以內和打更大的比例。'),
    range:grid('A62，小盲從 A3o 往上看 A7s，再比較 99','A3o',aceDepth,1)},
    {title:'大盲拿 K🔷9🔷，有多少機會輪到自己下注？',paragraphs:[
      '20bb，小盲過牌以後，大盲的 K🔷9🔷 約 41% 打 2.1bb。50bb 面對過牌，約 31% 打 1.6bb。只看這兩個數字，很容易以為 20bb 更常遇到這個局面。',
      '從翻牌剛發下來重算一次。固定大盲拿 K🔷9🔷，20bb 小盲只有約 6.45% 過牌，再乘上 40.5% 打 2.1bb，合計約 2.61%。50bb 小盲有三成會過牌，乘上 31.2% 以後，反而有約 9.57% 走到這一步。',
      '再乘上小盲的跟注率。以大盲在這個翻牌拿到方塊 K9 的次數來算，20bb 走完過牌、下注、跟注約有 1%，50bb 約 6%。30bb 那桌大部分時候已經由小盲先打，這裡只剩約 0.03%。',
    ],range:grid('小盲已經過牌，大盲拿 K9s 和 97s 怎麼打？','K9s',{'20bb':shortAce+'-X','30bb':'c30-SB-Ad6s2h-X','50bb':deepAce+'-X'}),
    comparison:comparison('從發出 A62 開始，累計有多少機會走到這一步？',['碼量','SB 過牌','BB 下注','SB 跟注'],()=>
      [shortAce+'-X-vs-R2p1','c30-SB-Ad6s2h-XB',deepAce+'-X-vs-R1p6'].map(kingNinePath),
      '固定大盲拿 K🔷9🔷。只計入 20bb 打 2.1bb、30bb 打 2bb、50bb 打 1.6bb 的情況。後兩欄都已經乘過前一欄的機率。',{after:1,columnColors:['call','raise','call']})},
    {title:'跟注後底池都是 11.2bb，小盲跟進來的牌一樣嗎？',paragraphs:[
      '20bb，面對 2.1bb，小盲過牌的 99 幾乎都加注，66 卻有約 99% 跟注。大盲會拿 KTo 打這一注，轉牌發 K 或 T 都能反超 99，讓它棄牌有好處。拿 66 已經是暗三條，反而希望大盲轉牌中一對繼續打。',
      '50bb，面對 1.6bb，99 約 87% 跟注。KQs 也從 20bb 幾乎都加注，變成約 97% 跟注。這桌跟注只要補 1.6bb 爭 11.2bb，約 14% 就能在直接攤牌時打平。20bb 要補 2.1bb，約需 19%。兩家翻前範圍和下注尺寸都不同，這兩張圖要一起看。',
      '現在發 9☘️，小盲再過牌。大盲拿 K🔷9🔷 從 K high 變成第二對。小盲跟過翻牌的 KQs 還能不能跟第二槍？跟過的 99 變成什麼牌？把這兩手分開想，就能接著判斷要不要下注拿價值。',
    ],range:grid('回到小盲的回應，從 99 和 66 換到 KQs','99',{'對 2.1bb':shortAce+'-X-vs-R2p1','對 1.6bb':deepAce+'-X-vs-R1p6'})},
    {title:'沒中對，為什麼由誰加注會影響現在該不該跟？',explains:['blind-high-queen-nine','blind-high-low-heart'],paragraphs:[
      '翻牌 A❤️6🔷4❤️，小盲過牌，大盲往 8bb 裡打 2bb。拿 Q🔷T☘️，翻前是大盲加注，現在約 98% 棄牌。翻前是小盲開池，走到同一個價格卻約 95% 跟注。大盲這一注裡 AT 以上的頂對，兩桌分別約 11% 和 2%。',
      '小盲自己開池時，這組 QT 只有約 6% 先過牌。過牌以後幾乎都跟，不代表每次都該過牌。',
      '切到 K❤️T🔷5❤️，改看小盲的 A🔷3❤️。遇到 2bb，加到 8.6bb 比跟注好嗎？小盲自己開池時，多賺約 0.013bb，大盲翻前加注時卻少賺約 0.106bb。',
      '差別之一是 8❤️3❤️、7❤️3❤️、9❤️3❤️ 都能平跟小盲的開池，再打這個 2bb。自己拿著 3❤️ 就少碰到一批聽花。換成大盲翻前加注，這三手都不在，3❤️ 能擋到的聽花從約 3.16 組降到 0.15 組。兩桌都拿 A high，這一張紅心的影響卻差很多。',
    ],range:{...grid('小盲過牌遇到 2bb，對照翻前由誰加注。A64 看 QTo，KT5 看 A3o','QTo',{
      'A64 大盲':'iso-Ah6d4h-X-vs-R2','A64 小盲':'c30-SB-Ah6d4h-X-vs-R2',
      'KT5 大盲':'iso-KhTd5h-X-vs-R2','KT5 小盲':'c30-SB-KhTd5h-X-vs-R2',
    },1),handsBySpot:[null,null,'A3o','A3o']},
    chart:exhibit('blind-high-queen-ten',1,'三桌一開始能過牌到大盲的機會差很多。',1)},
    {title:'把牌面換成三張黑桃，這次要看誰的同花多',explains:['blind-high-bottom-five','blind-high-king-jack'],paragraphs:[
      '固定大盲翻前加注。K♠️7🔷2❤️，小盲約一成領打。K♠️7♠️2♠️，小盲領打升到約三成。小盲跟進來的牌有將近 9% 已經成花，大盲只有約 2%。剛才單 A 面缺少好踢腳的小盲，現在有一大批牌能主動拿價值。',
      '可是 A♠️2☘️ 只有約 7% 下注，A❤️2☘️ 卻有約 51%。拿著 A♠️，大盲已經成花的機會從約 1.94% 降到 0.74%，自己還聽最大同花。多了 A♠️，比較能讓高牌免費看轉牌，對手下注時也更容易繼續。回頭看兩張紅心的 KT5，A❤️5🔷 也是底對，卻得再發兩張紅心才能成花。',
    ],comparison:firstBets('K72 同花面，小盲先行。後兩欄按底池比例分尺寸',flush,'對照 A62。大盲翻前加注，小盲也會在有同花優勢的牌面領打。'),
    range:grid('固定大盲加注，看看底對加一張大黑桃的打法','A2o',{'K72 彩虹':dry['BB 加到 3.5'],'K72 同花':flush['BB 加到 3.5']},1)},
    {title:'彩虹面被小盲過牌加注，六高也能留下來？',explains:['blind-high-jack-seven'],paragraphs:[
      '回到 K♠️7🔷2❤️。小盲過牌，BB 打 2bb，小盲加到 5.95bb。大盲補 3.95bb 爭 19.9bb。6☘️5♠️ 只有約 16% equity，跟注卻比棄牌多賺約 0.30bb。Q♠️6☘️ 有約 31%，跟注反而略虧。65 能靠轉河來 3 和 4、4 和 8、8 和 9 成順，Q6 跑完兩張也做不出順子。',
      '試著發一張 9☘️。小盲再打 5bb，65 跟注多賺約 1.25bb，打 9.95bb 卻少賺約 0.90bb。前者跟完還有 15.55bb，有機會在補順時拿價值，也有空間在河牌詐唬。這只是其中一張轉牌，不能據此推論其餘轉牌都能跟。',
    ],range:grid('大盲打 2bb，小盲加到 5.95bb。先看 SB 的 65s，再換到 BB 看 65o','65s',{'SB 防守':'iso-Ks7d2h-X-vs-R2','BB 回應':draw}),
    chart:comboEV('大盲拿 6☘️5♠️，跟注相對棄牌的 EV',[
      ['翻牌補 3.95',draw,'6c5s','C','F'],['轉牌跟 5',turn+'-vs-R5','6c5s','C','F'],['轉牌跟 9.95',turn+'-vs-R9p95','6c5s','C','F'],
    ],'翻牌的決定包含所有轉牌，後兩欄只看已經發出 9☘️ 的情況。',1)},
  ],
  rule:'兩盲翻前投入一樣多，先看踢腳較大的 Ax 和同花牌各留在哪家。拿一對想收費，再看過牌能不能等到對手自己下注。需要靠下一街改善的牌，記得把跟完還有多少籌碼一起算進去。',
};

const out='iso-Th8d7c',raised='c30-SB-Th8d7c';
const six={'limp-call':out+'-vs-R6','小盲開池':raised+'-vs-R6'};
const allIn={'limp-call':out+'-vs-R6-vs-RAI','小盲開池':raised+'-vs-R6-vs-RAI'};
const straight='iso-7d6c5c-X-vs-R8';

export const low={
  id:'blind-connected-king-seven',unit:'core-bvb',sources:[
    'blind-connected-overpairs','blind-connected-fifty-four','blind-connected-low-pair',
    'blind-connected-ace-eight','blind-connected-ace-six','@blind-connected-short-end',
    'core-board-blind-size','core-blind-path-eights','post-turn-blinds','bb-flop-gaps',
    'blind-flop-straight','blind-flop-jam','post-blinds','ring-single-high-straight',
  ],
  title:'盲戰 T87、J97 和 765，怎麼判斷一對加聽牌能不能打光？',
  intro:'30bb，小盲在 T❤️8🔷7☘️ 往 8bb 打 6bb。翻前小盲 limp、跟了大盲加到 3.5bb，或者小盲自己開到 3.5bb、大盲跟。大盲整體防守率只差約 2%，拿 K♠️7❤️ 卻從每次跟注變成每次棄牌。這一注裡，小盲的超對去哪裡了？',
  nodeIds:[out+'-vs-R6',raised+'-vs-R6'],focus:'K7o',holding:'Ks7h',
  sections:[
    {title:'小盲有更多兩對，底對反而可以跟',explains:['blind-flop-straight'],paragraphs:[
      '固定大盲拿 K♠️7❤️。小盲 limp-call 再領打 6bb，兩對以上約占 9%，自己開池再打 6bb 卻只占約 3%。再往下看，小盲領打的牌裡沒有超對，自己開池那桌卻有約四分之一是超對。',
      '還有一批牌容易漏看。沒中對、也沒拿 9 或 6 的牌，兩桌都占兩成左右。K7 對前一桌這一段有約 82% equity，後一桌卻只有約 72%。兩邊一起算，跟注從多賺約 0.40bb 變成少賺約 0.11bb。',
      '再換到小盲。T87 拿 J☘️9♠️ 已經有最大順，還擋住一部分願意跟注聽順的 K9。拿 T🔷8❤️ 頂兩對卻沒擋到 K9，對手等的 J 或 6 都會讓你落後。這手兩對比最大順更有理由現在收費。',
    ],chart:exhibit('blind-connected-king-seven',1,'把兩對以上、頂對和超對分開。不拿超對領打，並不妨礙小盲有很多頂對和兩對。'),
    range:grid('大盲面對 6bb，同一手 K7o 在兩桌各怎麼防守？','K7o',six,1)},
    {title:'換成 J97，看同一批超對會不會再出現',explains:['bb-flop-gaps'],paragraphs:[
      'J❤️9🔷7☘️，小盲還是打 6bb。大盲拿 8🔷8☘️，除了口袋對，還有 T 能補順。小盲翻前開池，這次超對約占 22%。小盲 limp-call，領打裡一樣沒有超對。',
      '再找同花 A、K、Q 搭 2 到 6 的牌。前一桌只占約 2%，後一桌超過三成。88 對 K❤️5❤️ 約有 81% equity，對 J♠️T☘️ 卻只剩約 15%。面對小盲領打，88 跟注多賺約 1.52bb，面對小盲 c-bet 卻少約 0.09bb。',
    ],range:grid('J97，小盲開池後看 QQ，limp-call 後換成 K5s','QQ',{'小盲開池':'c30-SB-Jh9d7c','limp-call':'iso-Jh9d7c'}),
    chart:exhibit('core-blind-path-eights',6,'同樣的卡順，對手多出一大群同花高牌，讓口袋 8 目前領先的機會大幅增加。',1,'大盲拿 8🔷8☘️，跟注比棄牌多多少 EV？')},
    {title:'回到 T87，領打後遇到全下，底對還是中對比較好？',paragraphs:[
      '小盲跟了隔離加注，領打 6bb，大盲推 26.5bb。再補 20.5bb 爭 61bb，需要約 33.6%。小盲拿 7❤️6❤️ 每次都跟，換成 A♠️8❤️ 卻全棄。先找大盲最常拿來推的頂對 AT。',
      'AT 面對 A8，轉牌發 A 兩家都中兩對，AT 仍在前面。76 在這張翻牌只有卡順。轉牌出 9 能補成 T 高順，中 6 或 7 也會反超。對 A❤️T♠️，底對加卡順有約 37% equity，中對 A 踢腳只有約 10%。把全部推的牌放回來，兩手跟注 EV 差了八個大盲以上。',
    ],range:grid('小盲領打後，對照大盲推的 AT、QQ，再看小盲拿 76s 怎麼跟','ATo',{'BB 面對 6bb':out+'-vs-R6','SB 面對全下':out+'-vs-R6-vs-RAI'}),
    chart:exhibit('blind-connected-low-pair',4,'面對同一個全下，K7 有 K 能反超 AT，76 還多了四張能補順的 9。',1)},
    {title:'5 和 9 都靠近 76，為什麼轉 5 還是落後？',paragraphs:[
      '固定小盲的 7❤️6❤️，對大盲的 A❤️T♠️。轉 5♠️，從 5 數到 8 只有四張連在一起。現在才開始聽雙頭順，河牌四張 4、四張 9、三張 6 和兩張 7 可以贏，加起來十三張。',
      '轉 9♠️ 就完全不同。這時小盲已經成順，河牌再發一張 6 或 J 會讓兩家平分，其餘都能獨贏。對同一手頂對，只換一張轉牌，轉 9♠️ 能分到的底池已經超過轉 5♠️ 的三倍。',
    ],chart:chart('7❤️6❤️ 對 A❤️T♠️，轉牌之後的四十四張河牌能分到幾份？',()=>
      ['5s','9s','6s','7s'].map(t=>[boardText(t),44*showdownRates(nodes[out].board+t,'7h6h',['AhTs'])[0]]),
      '獨贏一張算一份，平分算半份。轉 9♠️ 有七張河牌平分，共能拿到 40.5 份。',null,' 份',0)},
    {title:'同一手 A8，自己開池那桌為什麼跟得起？',explains:['blind-connected-fifty-four'],paragraphs:[
      '換成大盲翻前跟注，翻牌全下的牌裡，97、98 和 K9 從約 15% 增加到 45%。A8 目前領先這三種牌，對它們合起來還有五成多勝率。同時大盲少推六組 QQ，AT 也從八組多降到不到三組。',
      'T9 的確也從約一組增加到十一組，A8 仍然落後它。但把其他牌一起算，A8 的 equity 從約 24% 提高到 35%，跟注約賺 0.88bb。這手 A8 自己開池時只有約 2.5% 在翻牌打 6bb。先決定有沒有理由用這個尺寸，再來複習少見的跟注。',
      '拿 54s 看同一個問題。小盲開池後在 T87 過牌，大盲打 2bb。四種花色只有黑桃常常棄牌，整手卻有約 58% 棄牌。因為 5♠️4♠️ 在翻牌幾乎都先過牌，其他三種花色反而大多先下注。走到這裡，光是黑桃就占了近六成。',
    ],range:grid('T87，前兩欄對照 A8o 面對全下，後兩欄看 54s 過牌後的選擇','A8o',{
      ...allIn,'SB 先行':raised,'對 2bb':raised+'-X-vs-R2',
    }),
    chart:exhibit('blind-connected-ace-eight',2,'看的是大盲真的拿來全下的組合。拿 97、98 推的增加，對 A8 和多出 T9 的效果相反。',1)},
    {title:'765 已經成順，還要分拿哪一端嗎？',explains:['ring-single-high-straight'],paragraphs:[
      '小盲跟隔離加注。7🔷6☘️5☘️，小盲過牌，BB 打滿池 8bb。小盲拿最小順 43s 每次都推，最大順 98s 反而只有約 8% 推。對方拿 A❤️8☘️，轉牌 4❤️，43 幾乎只能等平分，84 正在平分，98 還是領先。',
      '小盲拿 4♠️3♠️ 推，被跟還有約 86% equity。連半詐唬也能照同一個方向選。A8o 和 A4o 都有雙頭順，A8o 幾乎全推，A4o 不推。對手拿 95，轉牌 8 讓 A4 成順卻同時輸給對方更大的順。拿 A8 補到一對 8，還能直接贏過原本的頂對 7。',
      '兩家都拿最大順時，也要看有沒有其他贏法。20bb 小盲開到 3bb、BB 跟，J❤️T🔷9❤️ 拿 K♠️Q☘️，對 K🔷Q♠️ 保證平分。碰到 K❤️Q❤️，對手卻有機會補成同花獨贏。這手牌最想收費的對象是 Q8、87 這些小順。',
    ],range:grid('面對大盲滿池，從 43s、98s 比到 A4o、A8o','43s',{'SB 回應':straight,'BB 面對全下':straight+'-vs-RAI'}),
    chart:exhibit('blind-connected-top-end',5,'同樣聽八張，對超對的差距不大，對頂對卻差了約 9%。',1)},
    {title:'小盲自己開池，為什麼打滿池反而少了強牌？',explains:['core-board-blind-size','post-turn-blinds','blind-flop-jam','post-blinds'],paragraphs:[
      '還是 7🔷6☘️5☘️。小盲自己開到 3.5bb，大盲只跟。小盲能拿 TT 打滿池，甚至直接推 26.5bb。拿最大順 9☘️8☘️，直接推卻比過牌少賺約 2.66bb。你把對手可能跟注的一對加聽順、兩張梅花都擋掉一部分，又很少怕免費發牌，過牌能留住更多比較弱的牌。',
      '換成大盲拿 A♠️A🔷。小盲打 2bb，兩對以上約占這一注的 16%，打 8bb 卻幾乎找不到兩對以上。面對 8bb 要付的錢多了，對這批下注的勝率反而從約 63% 升到 76%。99、54s 都能打到這麼大，AA 對這個尺寸約八成直接推。',
      '如果小盲過牌，大盲拿 7❤️6❤️ 打 2bb，對跟注範圍約有 74% equity，對加注範圍也還有 64%。A8 這種有機會追到順子的牌願意跟，就能拿價值。等小盲跟注、轉牌 9☘️ 再過牌，現在 8x 都成順了，還有哪一手一對肯跟？',
      '大盲打 3bb，連 K❤️9🔷 也會跟。這一注仍然能向頂對收費，但 7❤️6❤️ 對整個跟注範圍只剩約 55% equity。轉牌值得繼續拿價值，不代表要把尺寸加大。',
    ],range:grid('小盲開池，在 765 比較先打和過牌後的選擇','AA',{
      'SB 先行':'c30-SB-7d6c5c','BB 對 2':'c30-SB-7d6c5c-B','BB 對 8':'c30-SB-7d6c5c-vs-R8','SB 對 2':'c30-SB-7d6c5c-XB',
    },1),
    chart:exhibit('core-board-blind-size',2,'固定大盲的 A♠️A🔷，只改小盲的下注尺寸。這裡兩列都是面對下注的攤牌勝率。',1)},
  ],
  rule:'遇到大注先從翻前找超對，遇到全下再看有多少一對加聽牌還落後自己。想用聽牌打光，把順子的兩端各發一張。補中以後可能輸給更大的順，或只剩平分，就不能把八張都當成乾淨的 outs。',
};
