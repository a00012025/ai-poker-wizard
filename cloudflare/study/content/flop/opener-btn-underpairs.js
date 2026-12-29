import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {dealLesson} from '../../lesson-study.js';
import {showdownRates} from '../../runout.js';
import {dealEquity,percent,rate} from '../core/board-measures.js';
import {gain,range,share} from '../turn/seated-evidence.js';
import {againstBet} from './opener-btn-study.js';

const ace='srp80-utg-btn-As7d2c',king='srp80-utg-btn-Ks7d2h',short='srp50-utg-btn-As7d2c';
const small=id=>id+'-vs-R2p35';
const three='3s3d',six='6s6d';
const byHand=read=>[['33',three],['66',six]].map(([label,h])=>read(label,h));
const between=r=>r.key==='44'||r.key==='55';
const runouts=(id,h)=>Math.round(990*showdownRates(nodes[id].board,h,['AcKh'])[0]);

export const openerButtonUnderpairs=dealLesson(small(ace),three,[ace,small(king),king,small(short),short],{
  id:'opener-btn-underpairs',
  title:'A72 上，為什麼 BTN 拿 33 比拿 66 更常加注？',
  tags:['Chip EV','50bb','80bb','SRP','UTG','BTN','單 A 彩虹','單 K / Q','口袋對','後門順子'],
  matchup:{depth:80,pot:'SRP',opener:'UTG',defender:'BTN',role:'oop',family:'aceDry'},
  focusByNode:{[ace]:'55',[king]:'55',[short]:'55'},
  holding:'3s3d',
  intro:'80bb，UTG 開 2.3bb，你在 BTN 拿 3♠️3🔷 跟，兩盲棄牌。翻牌 A♠️7🔷2☘️，底池 7.1bb，UTG 打 2.35bb。這手牌有時候會直接加到 12.15bb。把手上的 3 換成 6，卻幾乎都只跟。',
  question:'如果加注想讓 KQ、KJ 這些兩張高牌棄牌，33 跟 66 應該都很樂意。哪一批牌棄牌後，只有其中一手特別受益？',
  feedback:'先挑一個夾在中間的點數。假設 UTG 拿 55，面對加注願意棄牌。這手 55 對 33、66 的價值差很多。先查 UTG 真的有多少這一類牌會打 2.35bb，再檢查它們能解釋多少差距。',
  sections:[
    {title:'先把口袋對從 33 一路排到 66',paragraphs:[
      '80bb 面對 UTG，BTN 拿 33、44、55 在翻前都只跟，66 也有約 96% 跟。翻牌四手都輸給一張 A 或一張 7，都贏一張 2。',
      '遇到這個小注，33 大約三次會有一次加注。往上到 44、55，加注逐步減少，到了 66 只剩 1% 多。這四手牌幾乎都繼續，主要差別在跟還是加。',
      '圖中每種口袋對都把六種花色搭配合起來算。下面固定一張黑桃配一張方塊，只換點數。'
    ],chart:chart('A72，BTN 面對 2.35bb 的加注率',()=>['33','44','55','66'].map(h=>
      [h,rate(small(ace),'bet',h)]),
      '這是 BTN 遇到小注以後的回應。下方翻牌報表則是 UTG 還沒下注時，整個單 A 彩虹家族的打法。','raise')},
    {title:'33 會加到多大？',paragraphs:[
      '只看 3♠️3🔷，大約 42% 加注，其中超過一半選到 12.15bb。同樣花色的 6♠️6🔷，所有尺寸加起來也只有約 1% 加注。',
      '把 2.35bb 加到 12.15bb，UTG 若跟，還得再放 9.8bb，跟完的底池有 31.4bb。輪到他考慮一手 55 要不要跟注這筆加注，後面還有兩條街。',
      '這裡有 BTN 面對小注的逐手解，沒有 UTG 面對這個加注的逐手解。接下來可以確認 55 有沒有下注、對兩手牌有多少權益，但不能先假定它一定會棄牌。'
    ],chart:chart('指定黑桃和方塊，從 BTN 面對下注開始算',()=>[
      ...byHand((label,h)=>[label+' 加注合計',rate(small(ace),'bet',h)]),
      ...byHand((label,h)=>[label+' 到 12.15bb',rate(small(ace),'R12.15',h)])
    ],'後兩列是前兩列的一部分。22.7% 已經包含了選擇加注的機會。','raise')},
    {title:'44、55 在小注裡只占約 4%，值得拆開看嗎？',paragraphs:[
      '拿 5❤️5☘️ 當例子。UTG 翻前會開，到了 A72，這手牌有約 37% 打 2.35bb。把所有 55 和 44 的花色都加起來，再按它們開池、選到這個尺寸的頻率折算，合計約 3.94 組。',
      'BTN 拿 33，對上這批牌，發到攤牌只有約 8%。如果能讓它們棄牌，原本常輸的底池就直接拿下來了。拿 66 則有九成權益，對方棄牌的好處只剩下少給他幾次反超的機會。',
      '兩手都不擋 44 或 55，扣掉自己的手牌後，這 3.94 組都還在。但兩張 3 和兩張 6 會擋到不同的其他下注，分母有一點差別。',
      '55 在 A72 也有後門順，轉河來 3 和 4 就能成順。可是碰到 UTG 的 44，55 已經領先，33 卻落後。面對同一注，55 合計約 7% 加注，33 約 33%。想靠加注打掉一手目前領先自己的牌，兩手的機會不同。'
    ],chart:chart('固定 BTN 手牌，先只跟 UTG 下注的 44、55 比',()=>[
      ...byHand((label,h)=>[label+' 對這兩手',againstBet(small(ace),h,{keep:between})]),
      ...byHand((label,h)=>[label+' 看到的占比',share(range(small(ace),h),between)])
    ],'上面是 BTN 的攤牌權益，下面是這兩種口袋對占 UTG 小注的比重。')},
    {title:'拿掉這 4%，剩下的牌還差多少？',paragraphs:[
      '先把 UTG 所有會打 2.35bb 的牌放回來。33 攤牌約能拿到 31%，66 約 35%，原本差 3.62%。',
      '現在只從 UTG 的下注範圍裡拿掉 44、55，其他組合維持原來的比重，再各算一次。差距縮小到 0.28%。剛才那小小的一群，就能解釋大部分的攤牌權益差。',
      '實戰如果對手習慣拿小對子一路過牌，輪到他下注，已經很少有這兩手。這時用 33 加注、讓它們棄牌的好處就小得多。要決定還加不加，得往下看被跟的時候怎麼贏。'
    ],chart:chart('對 UTG 小注範圍的攤牌權益，拿掉 44 和 55 前後',()=>[
      ...byHand((label,h)=>[label+' 原本',percent(dealEquity(small(ace),h))]),
      ...byHand((label,h)=>[label+' 拿掉後',againstBet(small(ace),h,{keep:r=>!between(r)})])
    ],'拿掉以後只重算攤牌結果。對手面對加注會怎麼選，跟這個計算是兩件事。')},
    {title:'如果遇到一手不太會棄牌的 AK，33 還有什麼？',paragraphs:[
      '固定 UTG 拿 A☘️K❤️。這手牌在 A72 會選到 2.35bb。33 和 66 都還有兩張牌可以中暗三條，但 33 另外有一條路。轉牌和河牌一張 4、一張 5，就能用 A、2、3、4、5 做成順子。',
      '四張 4 可以配四張 5，不計先後剛好十六種。兩家手牌都知道，剩下四十五張，兩張一組有 990 種。數完 33 能贏 103 種，66 能贏 87 種，相差就這十六種。',
      '公共牌換成 K♠️7🔷2❤️，對手還是 A☘️K❤️，仍然是頂對頂踢腳。現在就算轉河來 4、5，少了一張 A，這十六種也一起消失了。'
    ],chart:chart('只對 A☘️K❤️，990 種轉河牌裡能贏幾種？',()=>[ace,king].flatMap(id=>
      byHand((label,h)=>[(id===ace?'A72':'K72')+' · '+label,runouts(id,h)])),
      '兩張牌面都是彩虹，這兩組手牌也都沒有後門花。這次可以把十六種差距直接對到後門順子。',null,' 種',2)},
    {title:'K72 上，44 和 55 更多，33 卻更少加注',paragraphs:[
      '對 3♠️3🔷，UTG 打 2.35bb 的範圍裡，44、55 的比重從 A72 的 4.07% 升到 K72 的 4.61%。假如只靠這個數字選詐唬，會猜 K72 可以多加一點。',
      '實際上，33 的加注率從約 42% 降到 9%。加到 12.15bb 和跟注相比，在 A72 只差約 0.004bb，可能落在解算收斂誤差裡。K72 上卻比跟注少約 0.07bb。',
      '除了少了剛才那條後門順子，對手的下注範圍也變了。單靠讓一小群中間牌棄牌，無法還原加注的完整價值。尤其是 66，在 K72 上用這個大尺寸，比跟注少了約 0.73bb。'
    ],chart:chart('加到 12.15bb，比直接跟注多賺多少？',()=>[ace,king].flatMap(id=>
      byHand((label,h)=>[(id===ace?'A72':'K72')+' · '+label,gain(small(id),h,'R12.15','C',4)])),
      '正值代表加注較好，負值代表跟注較好。只比較這個尺寸，沒有把其他加注的 EV 平均進來。',null,'bb')},
    {title:'同樣的 2.35bb，改成 50bb 再打一遍',paragraphs:[
      '翻前仍開 2.3bb，也仍然看到 A♠️7🔷2☘️。再拿一次 3♠️3🔷，50bb 有約 29% 加注，卻只剩約 1% 會加到 12.15bb。比較常見的是 6.25bb 和 8.85bb。',
      '如果兩家都投入 12.15bb，底池同樣是 31.4bb。50bb 只剩 35.55bb，轉牌再打一個底池就幾乎全下。80bb 則還有 65.55bb，超過兩個底池。相同的加注替後面留下不同的空間。',
      '還有一個差別。50bb UTG 可以打 1.4bb，這張翻牌約 34% 選了這個小注。80bb 無此行動。兩次雖然都遇到 2.35bb，走進這次下注的牌不會完全一樣。'
    ],chart:chart('同一手 3♠️3🔷，換碼量後的加注頻率',()=>[
      ['50bb 加注合計',rate(small(short),'bet',three)],['80bb 加注合計',rate(small(ace),'bet',three)],
      ['50bb 到 12.15bb',rate(small(short),'R12.15',three)],['80bb 到 12.15bb',rate(small(ace),'R12.15',three)]
    ],'小對子想加注，先看對手的下注尺寸，再決定跟注和加注各要投入多少。','raise')}
  ],
  rule:'決定拿哪一手小對子加注，先找夾在兩手之間的牌。再找一手很可能跟注的強牌，算算自己被跟注後還有什麼改善方式。',
  transfer:'換成 55，在 A72 也有後門順子。是不是就能照 33 的打法加注？',
  resolution:'55 要連來 3 和 4 才能做成順子。但遇到 UTG 的 44，55 本來就領先，33 則落後。80bb 在 A72 面對同一注，55 合計約 7% 加注，33 約 33%。有後門順子只是比較的一部分。'
});
