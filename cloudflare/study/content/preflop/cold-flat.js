import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {byHand,callEV,size} from '../core/rfi-evidence.js';
import {percent,versus} from '../core/defence-ranges.js';
import {reraiser,matchPrice} from './cold-field-lines.js';
import {fortyReplies} from './cold-replies.js';
import {raiseCallShares,livePairCards} from './joint-folds.js';

const co=reraiser(40),btn=fortyReplies[0].third,lj=btn+'-C-F-F';
const tags=['翻前','Chip EV','LJ','CO','BTN','40bb','冷跟'];
const pairs=['22','33','55','99','TT'];
const pairCards=h=>livePairCards(co,btn,h[0]+'s'+h[1]+'d');
const hit=(left,outs)=>1-(left-outs)*(left-outs-1)*(left-outs-2)/(left*(left-1)*(left-2));

function flopChance(h){
  const [,one,two]=pairCards(h);
  return one*hit(46,1)+two*hit(46,2);
}

const deuces={
  id:'cold-forty-deuces',focus:'22',tags:[...tags,'22','99','TT'],
  nodeIds:[lj,btn,co,'c40-LJ'],
  title:'40bb，BTN 冷跟以後，LJ 拿 22 再跟怎麼比 99 多賺 0.776bb？',
  holding:'2s2d',
  intro:'你在 LJ 拿 2♠️2🔷 開到 2.3bb，CO 加到 6.9bb，BTN 跟注，兩盲棄牌。你還要補 4.6bb。兩個對手都不像有 2，那兩張能讓你中暗三條的牌，會比平常更容易翻出來嗎？',
  question:'把 22 換成 99。你確實比較容易被對手先拿走一張 9。光靠這件事，能解釋兩手跟注相差的 0.776bb 嗎？',
  feedback:'先看跟注值多少。再暫時假設沒中就放棄，中了兩家都會把剩下的籌碼給你。這樣可以算出只改中牌機率，最多會差多少。',
  sections:[
    {title:'22 不一定開池，開完卻一路跟進去',paragraphs:[
      '你在 LJ 拿 22，六組裡有 54% 開到 2.3bb，剩下棄牌。到了現在，只剩約 3.24 組。原解全都補 4.6bb，跟注比棄牌多賺 1.362bb。',
      '把對子從 22 一直換到 99，能開池的組合在這一步都跟。33 跟注多賺 1.184bb，55 多賺 1.18bb，99 只多賺 0.586bb。換成 TT，原解才有一小部分改成全下。',
      '這裡 22 跟注賺得多，不表示你應該先把另外 46% 也拿來開池。第一次決定要算進 CO 不加注、BTN 不跟，甚至後面有人直接全下的其他結果。',
    ],chart:chart('CO 加到 6.9bb，BTN 跟注，LJ 補 4.6bb 相對棄牌的 EV',()=>byHand(pairs,h=>callEV(lj,h)),
      '只看已經開池的組合。TT 有 8% 推，可是跟注的 EV 還略高 0.093bb，混合比例要留意收斂誤差。',null,'bb')},
    {title:'分開和兩家攤牌，99 兩次都比較好',paragraphs:[
      '拿 22 單挑 CO 加到 6.9bb 的牌，大約還有 41% 權益。換成 BTN 冷跟的牌，只剩 34% 左右。BTN 會拿 2.88 組 TT 和 2.94 組 AA 平跟，光這兩手就占了約三成二。',
      '拿 99 對兩家都比拿 22 好。但你補完以後，桌上三家都放了 6.9bb，加上兩盲和前注，底池 23.2bb，後手各 33.1bb。你最先行動，還要同時贏過兩家才能獨得底池，前面兩個百分比不能直接相乘。',
      '先換一個能用兩家底牌一起算的問題。翻牌發下來，三張裡至少有一張跟你手上的對子同點數，機率有多高？',
    ],chart:chart('只選一位對手發到攤牌，LJ 的單挑權益',()=>['22','99'].flatMap(h=>[
      [h+' 對 CO',percent(versus(co,h,'R6.9').eq)],[h+' 對 BTN',percent(versus(btn,h,'C').eq)]]),
      '每列只用指定對手的組合，沒有算三家攤牌，也沒有放入翻後下注。')},
    {title:'剩下的 2，發到哪裡去了？',paragraphs:[
      '一般只看自己的兩張牌，還有五十張未知牌。兩張 2 都在裡面，翻牌至少遇到一張約 11.76%。現在先把 CO 和 BTN 的四張牌攤開來想。',
      '他們按原來的方式加注和跟注，兩家都沒有帶 2 的牌。扣完自己和兩家共六張，餘下四十六張裡還是有兩張 2。翻牌沒中就是連續三張都避開它們，機率為 44 ÷ 46 × 43 ÷ 45 × 42 ÷ 44。',
      '用 100% 減掉剛才沒中的機率，約有 12.75% 至少中一張。拆開是約 12.46% 恰好一張、0.29% 兩張都來。只來一張時，另外兩張公牌成對會是葫蘆。兩張都來則是四條。這裡只要翻出 2 都算中。',
    ],chart:chart('三張翻牌至少中一張同點數，還有幾張牌能中？',()=>[
      ['50 張中剩 2 張',percent(hit(50,2))],...[2,1,0].map(n=>['46 張中剩 '+n+' 張',percent(hit(46,n))])],
      '四十六張包括其他位置棄掉但沒有指定的暗牌。這裡假設那些棄牌沒有再提供資訊。')},
    {title:'改成 99，不能只查對方有沒有 99',paragraphs:[
      '你拿 9♠️9🔷，CO 還會用 K9s 和 Q9s 加注。假設 CO 拿 K❤️9❤️，BTN 就不能再有紅心 9。這時另有 9☘️ 還能翻出來。假設 BTN 本身就拿了 9❤️9☘️，你連一張都沒剩。',
      '把所有合法的兩家底牌配在一起。每一種配法乘上 CO 加注和 BTN 冷跟的比例，排除同一張牌被兩人拿到的情況。約 92.14% 的時候兩張 9 都還在，約 6.6% 只剩一張，約 1.26% 兩張都沒了。',
      '拿第一個比例乘上 12.75%，第二個乘上 6.52%，加起來約 12.18%。雖然比拿 22 低，仍高過只看自己兩張牌時的 11.76%。',
    ],chart:chart('LJ 拿 99，扣掉 CO 和 BTN 的暗牌，還有幾張 9？',()=>{
      const left=pairCards('99');
      return [2,1,0].map(n=>['剩 '+n+' 張',percent(left[n])]);
    },'每組權重包含兩家的翻前選擇。只有一張 9 被拿走時，翻牌中它的機率是 3 ÷ 46。')},
    {title:'22 和 33，翻中的機率一模一樣',paragraphs:[
      '兩家也沒有帶 3 的牌，所以拿 33 一樣有 12.75% 翻到至少一張 3。這兩手的跟注 EV 已經差 0.178bb，光靠中牌機率分不出來。',
      '換成 TT 反而跌到約 11.74%。可是在 9❤️7🔷3☘️ 這樣的翻牌，TT 即使沒中，對大部分兩張高牌還是超對。這手也比 99 更有機會在沒有翻出自己點數的時候領先。',
    ],chart:chart('按兩家的底牌加權，翻牌至少出現一張自己點數的機率',()=>byHand(pairs,h=>percent(flopChance(h))),
      '這張圖只問會不會中。六組 TT 約有 5.52 組跟注，跟注 EV 仍高於 99。')},
    {title:'就算翻中每次都贏滿，還差多少？',paragraphs:[
      '把兩手翻中以後的待遇固定成一樣。沒中就放棄，虧 4.6bb。翻中兩家都把 33.1bb 放完，你每次都贏。從這次跟注算起，淨贏現在的 18.6bb 再加 66.2bb，共 84.8bb。',
      '從虧 4.6bb 換成贏 84.8bb，差 89.4bb。拿兩手翻中機率差的約 0.57% 去乘，平均只差約 0.512bb。原解跟注卻差 0.776bb。',
      '這個假設特別偏袒翻中才繼續的打法，還是解釋不了全部差距。要繼續找原因，還得看沒中時的得失、翻中後能向誰拿多少價值，以及原先忽略的棄牌資訊。這筆差額不能直接算成其中一項。',
    ],chart:chart('22 比 99 多賺多少？',()=>{
      const {pot}=matchPrice(lj),behind=nodes[lj].depth-Number(size(co).slice(1));
      return [['只改翻中機率',+((pot+2*behind)*(flopChance('22')-flopChance('99'))).toFixed(3)],
        ['原解跟注差',+(callEV(lj,'22')-callEV(lj,'99')).toFixed(3)]];
    },'第一列假設兩手只要翻中都能贏滿，沒中都立刻放棄。第二列才是兩手跟注 EV 的差。',null,'bb')},
  ],
  rule:'拿小口袋對跟注，先扣掉兩家真正能拿到的牌。再問即使每次翻中都贏滿，只靠多中幾次，差距能有多大？',
  transfer:'照剛才的假設，拿 22 只要翻出 2 就贏，其他時候都放棄。翻中後還要向兩家合計多拿多少，這次跟注才打平？',
  resolution:'用 4.6bb 除以約 12.75%，再扣掉跟注後的 23.2bb，兩家合計還要再給你約 12.87bb。若翻中仍然可能輸，這個估算就偏樂觀。',
};

const aces=['ATs','AJs','AQs'];
const big=['AA','KK','QQ','AKs','AKo'];
const higher={ATs:['AKs','AKo','AQs','AQo','AJs','AJo'],AJs:['AKs','AKo','AQs','AQo'],AQs:['AKs','AKo']};

function either(hand,group){
  return percent(raiseCallShares(co,btn,'As'+hand[1]+'s',name=>group.includes(name)).either);
}

const kicker={
  id:'cold-forty-kicker',focus:'AJs',tags:[...tags,...aces,'JJ'],
  nodeIds:[lj,btn,co,'c40-LJ'],
  title:'BTN 冷跟後，LJ 拿 AJs 推 40bb 的次數怎麼比 AQs 多？',
  holding:'AsJs',
  intro:'你在 LJ 拿 A♠️J♠️ 開到 2.3bb，CO 加到 6.9bb，BTN 只跟。兩盲棄牌，桌上 18.6bb。你補 4.6bb 可以看翻牌，卻有將近九成的時候會把剩下的 37.7bb 全推進去。',
  question:'如果把 J♠️ 換成 Q♠️，你更不怕被別人的 A 壓制，卻推得少了。少擋到一張 J 會差多少？',
  feedback:'這兩手都擋到同樣多的 AA。先看兩家手上還有多少踢腳比你大的 A，再想像他們會不會拿 JJ 跟你打光。',
  sections:[
    {title:'BTN 只跟到 6.9bb，輪到你推哪一手？',paragraphs:[
      '你開池，CO 再加，BTN 只跟到 6.9bb。輪回你，推就是 4bet。兩位對手身後各 33.1bb，你要先看 CO 決定，然後 BTN 還能跟。',
      '從同花 AT 開始看。ATs 推 41.5%，只跟 3.5%，剩下棄牌。到了 AJs，87.5% 推，12.5% 跟。換成 AQs，推又降到 30.5%，剩下的都拿去跟注。',
      '這個順序有兩種解釋。可能 AQs 推出去沒有 AJs 好，也可能 AQs 跟注更划算。先試著不看 EV，只用對手可能拿的牌來判斷。',
    ],chart:chart('面對 CO 加注、BTN 冷跟，LJ 哪手牌推得最頻繁？',()=>byHand(aces,h=>rate(lj,'RAI',h)),
      '三手第一次都開池，每手四組都有機會面對這個決定。','jam')},
    {title:'如果你只跟，哪裡最容易碰到踢腳問題？',paragraphs:[
      '你拿 ATs，先看 BTN。他拿 AJs 四組全都冷跟，AQs 還有約 2.12 組冷跟。扣掉你自己的 A，兩手分別剩三組和約 1.59 組。改拿 AJs，對方那三組 AJ 就少了踢腳優勢。',
      'CO 正好相反。他的 AJs 全部跟你最初的 2.3bb，沒有加到 6.9bb。可是 AJo 約有 6.36 組加注，AKs 和 AKo 合計約 11.08 組。這些 AK 在 BTN 的冷跟裡都找不到。',
      '把兩家的牌配在一起算。你拿 ATs，至少一家拿到更大踢腳的 A，估計有 47.68%。拿 AJs 降到 25.19%，換 AQs 只剩約 12.31%。這也是 AQs 選擇跟注，等公共牌發出來再決定的一個好處。',
    ],chart:chart('CO 和 BTN 至少一家有更大踢腳的 Ax，機率多高？',()=>byHand(aces,h=>either(h,higher[h])),
      'ATs 要考慮 AJ、AQ、AK。AJs 看 AQ、AK，AQs 只看 AK。扣掉 LJ 的兩張牌，再排除 CO 和 BTN 底牌重複的配法。')},
    {title:'一張 J，能讓兩家同時拿 JJ 的機會變成零',paragraphs:[
      '你拿 A♠️Q♠️，CO 能拿 J♠️J🔷，BTN 就只剩 J❤️J☘️ 這一種 JJ。你改拿 A♠️J♠️，兩家合計只剩三張 J 可以分。CO 還是能拿 J❤️J☘️，但 BTN 一定沒辦法同時拿到 JJ。',
      '先只看 CO。有 AJs 時，CO 能拿 JJ 加到 6.9bb 的組數從 3.6 組變成 1.8 組。只看 BTN，能冷跟的 JJ 也從 1.59 組變成約 0.8 組。',
      '把兩家的組合一起算，至少一家有 JJ 的機率，從你拿 AQs 時的 16.91%，降到你拿 AJs 時的 8.68%。這兩手真正要比較的地方，是對方有 JJ 時會怎麼回應你的全下。',
    ],chart:chart('在 LJ 換一張底牌，CO 或 BTN 拿到 JJ 的機率',()=>byHand(aces,h=>either(h,['JJ'])),
      '先按兩家原來的加注和冷跟組數加權，若兩家都拿 JJ，這一手只計一次。')},
    {title:'想靠阻擋效應推，先說清楚怕哪幾手跟注',paragraphs:[
      '做兩個假設。第一種，只擔心對面拿 QQ 到 AA 或 AK 跟。拿 AQs 時，你同時擋到 AA 和 QQ。兩家至少一家有這些牌的機率約 35.44%。你換成 AJs，機率升到約 39.06%。',
      '第二種，把 JJ 也列進去。這次拿 AJs 約有 45.16% 會遇到至少一家，換成 AQs 卻升到約 47.75%。只多考慮一手牌，剛才兩手的順序就顛倒了。',
      '這兩次算的是對手拿得到哪些牌。真正推回去，CO 要顧慮身後還有 BTN，BTN 的決定也會受 CO 跟或棄影響。光拿兩家目前的底牌，還算不出他們最後會跟多少。',
    ],chart:chart('先找 QQ 以上和 AK，再把 JJ 算進來',()=>[big,[...big,'JJ']].flatMap(list=>['AJs','AQs'].map(h=>[
      h+(list.includes('JJ')?' 含 JJ':' 不含 JJ'),either(h,list)])),
      '圖中是至少一家拿到指定牌的機率。兩種假設都保留兩家原本加到 6.9bb 或冷跟的範圍。')},
    {title:'不推的時候，能用 AQs 留下什麼？',paragraphs:[
      '回到 BTN 拿 AJs 的例子。你有 A♠️Q♠️，對方剩三組同花 AJ。假如只有這一家和你攤牌，你有約 70.88% 權益。你換成 A♠️J♠️，也留著三組同花 AJ，權益卻只有一半。',
      '再看 KQs。你拿 AJs，對面有約 2.78 組能冷跟，你單挑有約 59%。換成 AQs，雖然只剩約 2.09 組，你卻有約 71.47% 權益。對面中了 Q，你還是能靠更大的踢腳領先。',
      '把 CO 也算進來，看 LJ 的原解。AQs 補 4.6bb 可以多賺 1.973bb，AJs 只多賺 0.717bb。差了 1.256bb。ATs 更是連跟注都少賺 0.064bb。',
    ],chart:chart('LJ 跟到 6.9bb，和現在棄牌差多少？',()=>byHand(aces,h=>callEV(lj,h)),
      '前面的單挑例子只用來看踢腳。這裡是三家都還在底池裡時，LJ 跟注的 EV。',null,'bb')},
    {title:'全下本身，AQs 仍然賺得比較多',paragraphs:[
      'AJs 全下多賺 0.837bb，AQs 全下多賺 1.959bb。Q 踢腳拿來推，多賺 1.122bb。但你剛才也看過，拿來跟注多賺了 1.256bb。',
      '所以拿 AJs，推比跟多賺 0.12bb。換成 AQs，推反而比跟少賺 0.014bb。原解這兩手都混合，尤其後一手差距很小，還有收斂誤差。實戰第一步是兩手都別棄牌。',
      '再換成 AQo，跟注比棄牌多賺約 0.50bb，直接推卻少賺約 0.43bb。AQo 同樣擋到 AA 和 QQ，沒了同花的機會，放棄跟注改成推，這一次就差了 0.93bb。',
    ],chart:chart('把全下和跟注直接相減，LJ 每次推多賺多少？',()=>byHand(aces,h=>gap(lj,h,'RAI','C')),
      'ATs 還有第三個選項。全下雖比跟注好，卻只比棄牌多賺 0.001bb。',null,'bb')},
  ],
  rule:'阻擋效應要連同你想擋的跟注一起說清楚。即使一手牌更常全下，也要先查它放棄跟注會犧牲多少。',
  transfer:'改拿 AQo，仍然能擋掉一半 AA 和 QQ。能照 AQs 有時推嗎？',
  resolution:'AQo 跟注多賺 0.503bb，全下卻少賺 0.428bb，十二組都跟。少了同花，改推一次要比跟注少賺 0.931bb。',
};

export const coldFlat=[deuces,kicker];
