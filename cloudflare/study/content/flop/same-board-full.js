import nodes from '../../data.js';
import {showdownRates} from '../../runout.js';
import {chart} from '../../lesson-chart.js';
import {equity,gain,round} from '../turn/seated-evidence.js';
import {chips,mass,share} from './ring-four-table.js';
import {left} from './ring-four-spot.js';
import {spot} from './same-board-study.js';
import {calling,eq} from './priced-four-study.js';

const flop='f40-hj-bb-KhThTd',checked=flop+'-X';
const call='br-c40-BB-HJ-R9.3-R17',raise=nodes[call].parent;
const aj=['AsJh','AhJs','AsJd'],pair='KsKc';
const colors=['紅心 J','紅心 A','沒有紅心'];
export const redJack=spot('red-jack',flop,aj[0],[checked,call,raise,'c40-BB-HJ'],{
  title:'翻牌已經輸給葫蘆，拿紅心 J 怎麼比紅心 A 好？',
  tags:['4bet','BB','HJ','AJo','KK','同花順','葫蘆','四條'],
  focusByNode:{[raise]:'KK',[checked]:'KK'},
  intro:'40bb，HJ 開到 2.3bb，你在大盲拿 A♠️J❤️ 加到 9.3bb。HJ 再加到 17bb，你跟。翻牌 K❤️T❤️T🔷，底池 35.5bb，雙方各剩 23bb。先把 HJ 的牌翻開，他拿 K♠️K☘️，已經有葫蘆。',
  question:'只剩兩張牌。你拿紅心 J 一共有六種轉河能贏。換成 A❤️J♠️，為什麼少了一種？',
  feedback:'桌上有 K❤️、T❤️。拿著 J❤️，能等 Q❤️ 搭 A❤️，也能等 Q❤️ 搭 9❤️。換成手上拿 A❤️，就只剩 Q❤️ 搭 J❤️ 這一種同花順。兩手牌都還有四種不用靠同花順的贏法。',
  transfer:'桌上連發 T♠️ 和 T☘️，你拿 A♠️J❤️，對方是 K♠️K☘️。兩家都有四條，為什麼你能贏？換成 Q♠️Q☘️ 呢？',
  resolution:'兩家都用桌上的四張 T。你還能拿手裡的 A 當踢腳，對手最大只有 K。換成 QQ，桌上的 K 比你的 Q 大，兩個人都用公共牌的四條 T 配 K，平分底池。',
  rule:'看到對手有葫蘆，先排除只成普通同花或順子的贏法。能追的通常很少，倒可以逐一核對。最後把機會除以全部轉河，不要因為算出了幾張漂亮的牌就急著下注。',
  sections:[
    {title:'讓他拿 KK，是刻意挑最強的牌嗎？',paragraphs:[
      '先看你自己的牌怎麼到這裡。大盲拿 AJo，面對 2.3bb 約 44% 加到 9.3bb。遇到 HJ 再加到 17bb，只剩約 11% 跟注。十二種 AJo 到翻牌一共只剩約 0.58 組。',
      '再看 HJ。他拿六組 KK，面對 9.3bb 約 95% 跟注，5% 加到 17bb。這一小部分 KK，剛好就是這份解裡所有加到 17bb 的牌。翻牌再用掉 K❤️，剩下黑桃、方塊、梅花 K 任選兩張，每種權重 0.05 組。',
      '這種情境極少碰到。翻前 HJ 拿 KK 的三種繼續方式，EV 相差不到 0.02bb，分配可能受收斂誤差影響。實戰看到 17bb 不能直接認定對手一定拿 KK。這裡只沿著這一手的原解看下去。'
    ],chart:mass('大盲拿黑桃 A、紅心 J，還有哪些 HJ 的牌？',()=>[
      ...['KsKc','KsKd','KdKc'].map((h,i)=>[['黑桃配梅花','黑桃配方塊','方塊配梅花'][i],left(flop,aj[0],r=>r.combo===h)]),
      ['其他手牌',left(flop,aj[0],r=>r.key!=='KK')]],
      '三種 KK 都拿到三張 K 配一對 T。大盲的三種 AJ 均未用到 K，這四個數字不隨 AJ 的花色改變。')},
    {title:'先發 Q❤️，讓你有一條順子',paragraphs:[
      '你拿 A♠️J❤️，桌上是 K❤️T❤️T🔷Q❤️。手上兩張牌都用得上，現在已經有 T 到 A 的順子。可是對手有葫蘆。河牌發 2❤️，換成同花仍然輸。',
      '紅心 9 就不同了。你能把手上的 J❤️ 插進 9、T、Q、K 中間，連成 K high 同花順。發紅心 A，你可以往上連到 A。這兩張都能贏。',
      '改拿 A❤️J♠️，轉牌也是 Q❤️。你手上雖然有最大的紅心，卻只有 J❤️ 能把缺口補上。兩張底牌都沒紅心的 A♠️J🔷，這次一張也追不到。'
    ],chart:chart('固定對方拿黑色 KK，轉牌 Q❤️ 後能分多少？',()=>aj.map((h,i)=>
      [colors[i],share('KhThTdQh',h,pair)]),
      '先發 9❤️，再把你的紅心從 J 換到 A。兩次都能成花，只有拿紅心 J 的那次是同花順。'),
      riverStudy:{board:'KhThTdQh',seats:['BB','HJ'],hands:[aj,[pair]],initial:'9h'}},
    {title:'沒有 Q❤️，還能靠哪四種轉河贏？',paragraphs:[
      '回到翻牌，先不指定轉牌。你拿一張 A，還有三張 A 沒露面。連發其中兩張，你有三張 A 配一對 T，大過他的三張 K 配一對 A。三張任選兩張，有三種。',
      '第四種是發完剩下兩張 T。這時候你靠 A 踢腳拿走整個底池。再放回剛才的同花順，紅心 J 合計六種，紅心 A 五種，沒有紅心的 AJ 四種。',
      '拿 QQ 試試看。兩張 Q 都發出來，你補到四條 Q。兩張 T 一起來，你平分。Q♠️Q☘️ 只拿得到一個半底池。換成 Q♠️Q❤️，還能等 J❤️ 搭 A❤️ 或 9❤️，增加到三個半。'
    ],chart:chart('固定黑色 KK，990 種轉河中你能拿到幾個底池？',()=>[...aj,'QsQh','QsQc'].map((h,i)=>
      [[...colors,'紅心 QQ','黑色 QQ'][i],round(990*showdownRates(nodes[flop].board,h,[pair])[0])]),
      '兩家底牌和翻牌共七張已知，剩 45 張任選兩張。每次平分計半個底池，不另外區分發牌順序。',null,' 個')},
    {title:'多追一種，值不值得先打 3.55bb？',paragraphs:[
      '你拿紅心 J，多贏一次除以 990，只多約 0.10 個百分點。即使能把對手全下的 23bb 一起贏來，最後底池 81.5bb，多這一種贏法也只值約 0.08bb。',
      '大盲在這張牌先過牌。黑桃 A 配紅心 J，自己打 3.55bb 比過牌少約 3.22bb，直接推少約 22.52bb。換成另外兩種花色，第一步也都是過牌。',
      '輪到 HJ，過牌、打 3.55bb、打 8.9bb、全下都會出現。他拿黑色 KK，後面三種下注的 EV 同樣是 35.5bb，過牌只少約 0.01bb。你還有機會免費看到轉牌。看到 Q❤️ 時，記得剛才數過的贏法有多少。'
    ],chart:chips('大盲拿三組 AJ，先過牌比下注多多少 EV？',()=>['R3.55','RAI'].flatMap(code=>
      aj.map((h,i)=>[colors[i]+(code==='RAI'?' 比全下':' 比小注'),gain(flop,h,'X',code,3)])),
      '每一列都從大盲第一次行動比較。下注 3.55bb 是一成底池。全下只剩 23bb，並沒有一整個底池。')},
  ],
});

const tenth=checked+'-vs-R3p55',boat=['KdTc','KsTc'];
const prices=[tenth,checked+'-vs-R8p9',checked+'-vs-RAI'];
const familiarKings=['KsKc','KsKd','KdKc'],labels=['黑桃配梅花','黑桃配方塊','方塊配梅花'];
export const foldABoat=spot('fold-a-boat',tenth,boat[0],[...prices.slice(1),flop,checked,call,raise,'c40-BB-HJ'],{
  title:'翻出葫蘆，連 3.55bb 都跟不起？',
  tags:['4bet','HJ','BB','KTo','KK','葫蘆','四條','隱含賠率'],
  focusByNode:{[raise]:'KK',[checked]:'KK'},
  intro:'40bb，HJ 開到 2.3bb，你在大盲拿 K🔷T☘️ 加到 9.3bb，他再加到 17bb，你跟。翻牌 K❤️T❤️T🔷，底池 35.5bb，雙方各剩 23bb。你過牌，對手只打 3.55bb。你手上是三張 T 帶一對 K 的葫蘆。',
  question:'假設你跟了，之後都不用再花錢看牌。每次你反超，對方還會把剩下的籌碼全給你。這樣能賺回現在要跟的 3.55bb 嗎？',
  feedback:'如果他照這份翻前解走到這裡，又不讓你靠詐唬拿下底池，就算這樣也還差約 0.79bb。關鍵在於 HJ 留下的牌和你的葫蘆剛好相反。他有三張 K 帶一對 T。',
  transfer:'假設實戰對手拿到這個尺寸的牌，除了 KK，還有一部分你現在就領先的牌。若只想知道跟完兩家都過牌能不能打平，應該重算哪個數字？',
  resolution:'跟 3.55bb 的價格沒變，門檻還是 8.33%。要換的是對手打出這一注的手牌和分量，再重算 KT 對這批牌的攤牌權益。不能繼續拿它只對 KK 的 4.44% 來算。',
  rule:'遇到便宜的下注也要先算能不能追上。把對手剩下的籌碼全算進贏時的收入，自己輸時一分也不多放。如果這樣還不夠，單靠之後贏更多籌碼，救不了眼前的跟注。',
  sections:[
    {title:'把手上的方塊 K 亮出來，就能確定他拿哪兩張',paragraphs:[
      '這一手在翻前就很少見。HJ 遇到 9.3bb，六種 KK 都只有 5% 加到 17bb，其他手牌沒有用這個尺寸。KK 改成跟注或全下，和加到 17bb 的 EV 相差不到 0.02bb，打法比例可能受收斂誤差影響。',
      '你拿的 KTo 也只有一小部分先加到 9.3bb，遇到 17bb 再跟。這次跟注比棄牌少約 0.34bb。既然兩家都到了翻牌，K❤️ 在桌上，K🔷 在你手裡，HJ 只剩 K♠️K☘️。',
      '換到 HJ 看。你拿黑色 KK，只剩方塊 K 能發給大盲，它可以配黑桃 T 或梅花 T。換成 K♠️K🔷，大盲只能拿梅花 K。梅花 T 會變成同花 KT，大盲這裡只帶進不同花 KT，就只剩一種搭配。'
    ],chart:mass('HJ 拿三種 KK，大盲各能剩幾組 KTo？',()=>familiarKings.map((h,i)=>
      [labels[i],left(checked,h,r=>r.key==='KTo')]),
      '從大盲已經過牌、HJ 還沒下注的時候算起。每種不同花 KT 乘完翻前加注與跟注的頻率，只剩約 0.034 組。')},
    {title:'只要一成底池，打平還是得贏十二次裡的一次',paragraphs:[
      '回到你拿 K🔷T☘️。底池已經有 35.5 加 3.55，合計 39.05bb。再跟 3.55bb，桌上就有 42.6bb。假如不用再下注，3.55 除以 42.6，打平要 8.33%。',
      '對方有最後兩張 K，剩下能讓你贏的只有 T♠️。現在七張牌已知。45 張沒露面的牌裡，先發這張 T 的機會是四十五分之一，後發也是四十五分之一。這兩件事不會同時發生，所以合計 4.44%。',
      '如果這張 T 出來，你有四條。對方沒有第四張 K 可以追。至於其他發法，他都能保住三張 K 帶一對 T，或是更大的葫蘆。兩家也沒有平分的發法。'
    ],chart:chart('跟完不再下注，葫蘆還差多少才打平？',()=>[
      ['對 KK 的權益',eq(tenth,boat[0])],['跟注打平',calling(tenth,boat[0]).needed]],
      '這裡先忽略轉牌和河牌的下注。下一步才把對手還沒放進底池的 19.45bb 算進來。')},
    {title:'如果追到了能再贏 19.45bb 呢？',paragraphs:[
      '先算跟完直接攤牌。42.6bb 乘上四十五分之二，再扣跟注的成本 3.55bb，結果是負的 1.66bb。要靠以後多贏的籌碼補這個缺口，你每次真的追到，還得向對手多贏多少？',
      '把 3.55bb 除以四十五分之二，代表贏的時候平均得拿到 79.875bb。先扣掉桌上的 42.6bb，對手還得額外給你 37.275bb，才有機會打平。',
      '但你跟完，雙方各剩 19.45bb。即使自己能預知轉河，輸的時候再也不放籌碼，贏的時候又能拿光他的 19.45bb，也只拿得到 62.05bb。自己為了讓他跟而放進去的那一份，贏回來只是取回本金。'
    ],chart:chips('兩種假設，跟 3.55bb 比棄牌多多少？',()=>{
      const {paid,final,checkdown}=calling(tenth,boat[0]);
      return [['直接攤牌',checkdown],['贏時多拿後手',round(equity(tenth,boat[0])*(final+23-paid)-paid,3)]];
    },'第二列假設對手不會棄掉最後能贏的牌。這是故意給跟注最有利的條件，並非原解的轉河策略。','call')},
    {title:'原解真的會把葫蘆棄掉嗎？',paragraphs:[
      '會。這張翻牌，大盲過牌遇到 HJ 打 3.55bb，所有手牌都棄牌。你拿方塊 K 配梅花 T，跟注比棄牌少約 2.15bb，直接推 23bb 更少約 19.38bb。',
      '把你的方塊 K 換成黑桃 K，對方就只剩 K🔷K☘️。你仍然只有 T♠️ 可以反超，跟注比棄牌少約 2.19bb。原解這兩組都沒有跟注。約 0.04bb 的微小差距可能來自收斂誤差，不宜解讀成某一種花色比較能藏牌。',
      '你跟完還有 19.45bb。假設直接攤牌只虧 1.66bb，原解跟下去卻虧 2.15bb，表示後面還能下注這件事，對你反而不利。如果現在就遇到全下，兩種算法還會差多少？'
    ],chart:chips('大盲都拿梅花 T，跟注或全下比棄牌多多少 EV？',()=>['C','RAI'].flatMap(code=>
      boat.map((h,i)=>[(i?'黑桃 K':'方塊 K')+(code==='C'?' 跟注':' 推'),gain(tenth,h,code,'F',3)])),
      '原解已保留兩家後續決策，和上一張圖的假設分開看。',['call','call','jam','jam'])},
    {title:'同一副 KK 改打 8.9bb 或推 23bb',paragraphs:[
      '你仍拿 K🔷T☘️。對手改打 8.9bb，跟完底池 53.3bb，雙方各剩 14.1bb。直接攤牌得有 16.70% 才打平。拿原來的 4.44% 去算，這次少約 6.53bb。原解保留轉河的下注，跟注比棄牌少約 7.38bb。',
      '如果他直接推 23bb，跟完底池 81.5bb。這回有 28.22% 才能跟。最後一張 T 還是只出現四十五分之二，平均拿回 3.62bb，付了 23bb 就少了 19.38bb。已經沒有後手，不會再有別的決定改變這筆帳。',
      '坐到 HJ，三種下注都讓大盲所有手牌棄牌。你拿黑色 KK，三次拿走的也都是下注前那 35.5bb。現在就知道為什麼不用猜對手拿這副 KK 最喜歡打哪一注。更值得核對的是，他拿其他底牌會不會也在翻前加到 17bb。'
    ],chart:chips('拿 K🔷T☘️ 跟注，比棄牌多多少 EV？',()=>['直接攤牌','原解'].flatMap((line,i)=>
      prices.map(id=>{
        const {paid,checkdown}=calling(id,boat[0]);
        return [line+' '+round(paid),i?gain(id,boat[0],'C','F',3):checkdown];
      })),
      '列名的數字是現在要跟的 bb。兩組第三列都跟 23bb 全下，兩種算法相同。實戰若 HJ 還有 KK 以外的牌，三個尺寸的權益都得重算。','call')},
  ],
});
