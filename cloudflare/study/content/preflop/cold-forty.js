import nodes from '../../data.js';
import {handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {byHand,callEV} from '../core/rfi-evidence.js';
import {equityWithout,percent,versus} from '../core/defence-ranges.js';
import {reraiser} from './cold-field-lines.js';
import {breakEven,fortyReplies} from './cold-replies.js';

const [btn,sb,bb]=fortyReplies;
const firstTwo=[btn,sb];
const tags=['翻前','Chip EV','冷 4b','LJ','CO','BTN','SB','BB','40bb'];
const lowPairs=['55','66','77','88','99','TT'];
const shoves=(spot,hero)=>versus(spot.third,hero,'RAI');

function byCaller(read){
  return ['lj','co'].flatMap(actor=>firstTwo.map(spot=>[
    actor.toUpperCase()+' 對 '+spot.seat,read(spot[actor])]));
}

const jacks={
  id:'cold-forty-jacks',focus:'JJ',tags:[...tags,'JJ','TT'],
  nodeIds:[btn.lj,btn.co,sb.lj,sb.co,btn.third,sb.third,bb.lj,bb.third,reraiser(40)],
  title:'LJ 拿 JJ，BTN 推 40bb 幾乎都棄牌，換成小盲推怎麼每次都跟？',
  holding:'JsJd',
  intro:'你在 LJ 拿 J♠️J🔷 開到 2.3bb，CO 加到 6.9bb，BTN 全下，兩盲棄牌。還要補 37.7bb，你看了一眼左邊的 CO，他還有 33.1bb。',
  question:'假設 BTN 棄牌，改成小盲推 40bb，大盲棄牌。你要補的一樣多，底池還少了半個大盲。哪幾手牌能讓你更想跟？',
  feedback:'可以先比兩家推多少 AA，看看自己又多了幾組能壓住的小對子。最後回到 CO，算他還能拿哪些牌跟進來。',
  sections:[
    {title:'你跟了以後，CO 還留在牌局裡',paragraphs:[
      'BTN 推的這桌，你跟、CO 棄牌，兩家各放 40bb，加上 CO 的 6.9bb、兩盲和前注，一共 89.4bb。你再放 37.7bb，要拿回約 42.17% 才能打平。',
      '換成小盲推，他原本那 0.5bb 已經算進 40bb。最後底池少了半個大盲，你要分到約 42.41%。要是 CO 也跟進來，兩桌分別有 122.5bb、122bb。這次你得算三家攤牌時的權益。',
      '如果你先棄牌，輪到 CO 補 33.1bb。此時底池裡你留下 2.3bb，跟完就能確定單挑。CO 需要的權益比你少 3% 左右。',
    ],chart:chart('只有一家跟注 40bb 全下，跟注方要多少權益？',()=>byCaller(breakEven),
      '前兩列假設 CO 會棄牌，後兩列輪到 CO 的時候，LJ 已經棄牌。')},
    {title:'小盲多推的牌裡，也多了將近三組 AA',paragraphs:[
      '拿 JJ，看到 BTN 拿 TT 推，發完五張牌能分到約 81.9%。這樣的對手有 3.12 組。小盲的 TT 多 0.63 組，還多了 1.89 組 66 和 0.09 組 55。這三手加起來，從 3.12 組增加到 5.73 組。',
      '再看另一頭。BTN 拿 AA 還有近一半平跟，只有 3.06 組拿去推。小盲卻推了 5.91 組。你對 AA 只剩 18.94% 權益，剛才多出來的兩組多小對子，並不能讓你放心跟注。',
      '還有兩大群牌不能漏掉。兩家都推十六組 AK，但你領先一點的 AQs 從 1.88 組變成 3.92 組，KQs 也多了 1.14 組。',
    ],chart:chart('誰會拿這三手推 40bb？',()=>['TT','66','AA'].flatMap(h=>firstTwo.map(({seat,third})=>[
      seat+' '+h,handCombos(third,h,'RAI')])),'三手都不會被你手上的 JJ 擋到。','jam',' 組')},
    {title:'把 TT 和更小的對子先抽出來',paragraphs:[
      '有個方法可以看出剛才那幾組小對子有多重要。假設對手從 TT 到 55 都不推，其他牌照舊。兩家推的牌都會變強，你只和全下那一家攤牌，對 BTN 還有約 43.22%，對小盲卻只剩約 42.08%。',
      '把小對子放回去，兩邊的順序顛倒。對 BTN 是 46.08%，對小盲約 46.53%。小盲那些小對子讓你的單挑權益提高超過 4%，對 BTN 只多不到 3%。',
      '這裡只差了約 0.5%，能不能解釋跟注頻率差了將近 100%？要先看原來的跟注離打平有多遠。',
    ],chart:chart('拿 JJ 單挑，對手少推比你小的對子，權益差多少？',()=>firstTwo.flatMap(spot=>{
      const range=shoves(spot,'JJ');
      return [[spot.seat+' 原本',percent(range.eq)],[spot.seat+' 去掉小對子',equityWithout(range,lowPairs)]];
    }),'扣掉你的兩張 J，再按對方全下組數加權。只改動小對子，沒有假設對手會另外挑牌全下。')},
    {title:'原來只差 0.051bb',paragraphs:[
      '你在 LJ 面對 BTN 全下，拿 46.08% 乘上 89.4bb 再扣 37.7bb，估計多賺 3.5bb。可是 CO 光是加到 6.9bb 的 QQ、KK 和 AA 就有約十五組。你跟以後他還能繼續，你又一張都沒擋到。剛才的單挑估算沒有處理這件事，也沒考慮棄牌透露的資訊。',
      '看完整決策，跟 BTN 少賺 0.051bb，原解還有 3.5% 跟注，這麼小的差距要留意收斂誤差。換成小盲推，跟注多賺 0.261bb。只改善 0.312bb，六組 JJ 就從幾乎都棄牌變成每次都跟。',
      '換到 CO，讓 LJ 先棄牌。這裡的 JJ 只有六成加到 6.9bb，這 3.6 組碰到哪一家推都跟。跟注分別多賺 5.862bb、6.102bb。把 LJ 那次棄牌照搬過來，代價會大得多。',
    ],chart:chart('拿 JJ 跟注全下比棄牌多賺多少？',()=>byCaller(id=>callEV(id,'JJ')),
      '每列都用當事人自己的決定。CO 的兩列不能拿來當作 LJ 跟注後，CO 也會跟的證據。',null,'bb')},
    {title:'再往左移，換大盲推',paragraphs:[
      '這次 BTN 和小盲都棄牌，大盲推 40bb。你在 LJ，單挑門檻又升到 42.65%。可是 TT 已經有 5.64 組，還多了約 2.2 組 99。對這兩手你都有八成多權益。',
      '拿掉所有比 JJ 小的對子，對大盲估計還有 43.42%。把它們放回來，單挑權益第一次高過一半。原解裡 LJ 拿 JJ 跟注也從多賺 0.261bb 增加到多賺 2.434bb。',
      '拿 TT 卻不能這樣推論。LJ 拿 JJ 時，大盲原本有約 5.64 組 TT，這些都是 JJ 明顯領先的牌。LJ 改拿 TT，大盲的 TT 只剩約 0.94 組，碰上也只有約一半的 equity。LJ 拿 TT 跟注比棄牌少賺約 2.52bb。',
    ],chart:chart('小盲和大盲的全下範圍，少了小對子會差多少？',()=>[false,true].flatMap(remove=>[sb,bb].map(spot=>{
      const range=shoves(spot,'JJ');
      return [spot.seat+(remove?' 去掉小對子':' 原本'),remove?equityWithout(range,lowPairs):percent(range.eq)];
    })),'只和推的盲位單挑。兩家實際推的口袋對，最小都到 55。')},
  ],
  rule:'拿 JJ 跟注全下，先找對面比你小的口袋對，再數你身後還有誰能拿更大的對子跟進來。',
  transfer:'大盲連 99 都能推，LJ 的 TT 能跟了嗎？',
  resolution:'TT 跟注還是少賺 2.521bb。剛才最想遇到的 5.64 組 TT，扣掉你自己的兩張 T 只剩 0.94 組，而且現在雙方權益各半。',
};

const pairs=['66','77','88','99'];
const sixes={
  id:'cold-forty-sixes',focus:'66',tags:[...tags,...pairs,'TT'],
  nodeIds:[btn.co,sb.co,bb.co,btn.third,sb.third,bb.third,reraiser(40)],
  title:'BTN 推 40bb，CO 拿 66 每次都跟，99 反而全部棄牌？',
  holding:'6s6d',
  intro:'LJ 開到 2.3bb，你在 CO 拿 6♠️6🔷 加到 6.9bb，BTN 全下，兩盲和 LJ 都棄牌。你要補 33.1bb。攤開原解，66 居然每次都跟。往上看，77 跟一半，88 幾乎都棄牌，99 乾脆一組都不跟。',
  question:'把六組 66 和六組 77 從發牌開始算，最後哪一手跟注的組數比較多？換成小盲推，哪一手最吃虧？',
  feedback:'第一個問題要回到你加到 6.9bb 之前。第二個問題要找出兩個全下範圍裡，你很想遇到、卻可能被自己擋掉的對子。',
  sections:[
    {title:'這六組 66，幾組會先加注？',paragraphs:[
      '第一次輪到你，拿 66 平跟 LJ 的 2.3bb，可以多賺 0.288bb。加到 6.9bb 也多賺 0.287bb。兩個選擇都能用，原解把 98% 拿去平跟，只有 2% 加注。',
      '六組的 2% 是 0.12 組。假設你每次都拿 66 加到 6.9bb，光這一步，帶去面對 BTN 的 66 就變成原來的五十倍。對手如果知道你會這樣加注，推的牌也可能改變。後面那個百分之百跟注，得連同原本的兩家策略一起看。',
      '77 第一次加注約一成，88 有三成一。走到這次全下，能看到的 88 是 66 的十五倍多。99 卻多半選平跟，只有 8% 加到 6.9bb。',
    ],chart:chart('輪到 CO 面對 BTN 全下，每手還有幾組？',()=>byHand(pairs,h=>nodes[btn.co].hands[h].reach),
      '每手原本六組，先按 CO 加注的比例折算。圖上取回到 CO 決定時的組數。兩次決策的顯示精度不同，77 約有 0.63 組。','raise',' 組')},
    {title:'百分之百跟注，還是比跟一半的少',paragraphs:[
      '拿 77 面對全下，跟注占 50.94%。把剛才那 0.636 組乘回去，約 0.32 組跟注，已經是 66 的兩倍多。88 的 1.86 組雖多，只跟 1.93%，約 0.036 組跟注。',
      '再看跟注和棄牌的 EV 差。66 多賺 0.093bb，77 多賺 0.006bb，88 少賺 0.009bb，99 少賺 0.087bb。四手全都離打平不到 0.1bb，尤其 77 和 88 還要留意收斂誤差。',
      '你可以把跟注的好壞換成需要多少權益。跟進去底池 84.8bb，33.1 除以 84.8，打平約要 39.03%。把那 0.093bb 也加回分子，66 的跟注價值相當於有約 39.14% 權益。',
    ],chart:chart('已經加到 6.9bb，面對 BTN 推 40bb，CO 各跟多少？',()=>byHand(pairs,h=>rate(btn.co,'C',h)),
      '百分比最高的是 66，把第一張圖各自的組數乘回去，跟注組數最多的是 77。','call')},
    {title:'換成 99，想贏的 88 在哪裡？',paragraphs:[
      '你拿 99，最喜歡遇到比自己小一點的口袋對。可是 BTN 全下的口袋對最小就到 TT。拿 66 或 99，都要面對同一批約 45.85 組牌，連最小的那手 TT 都壓著你。',
      '99 遇到 AKo 約能分到 55.24%，比 66 多 0.24%。換成對 TT，99 只剩 18.08%，反而比 66 少了將近 1%。把所有配對放進來，這四手單挑權益只差不到 0.1%。',
      '你會發現連 66 都算不到剛才的 39.14%。這次只扣了你自己的底牌，沒有把兩盲和 LJ 等人選擇棄牌透露的資訊算進去。這個估算能看出四手很接近，精度卻不足以決定誰該跟。',
    ],chart:chart('只把 BTN 全下的牌攤開，CO 各能分到多少？',()=>byHand(pairs,h=>percent(shoves(btn,h).eq)),
      '依 BTN 全下組數加權，打平各分一半。圖中的權益沒有根據其他人先前的行動調整。')},
    {title:'小盲全下，最想遇到的是他手上那兩張 6',paragraphs:[
      '現在 BTN 棄牌，小盲推，大盲和 LJ 都棄牌。小盲推了 1.89 組 66。你拿 77，這些組合全在，對它們有約 81.78% 權益。',
      '你換成 6♠️6🔷，小盲只剩 6❤️6☘️ 這一種花色。原本 1.89 組只剩 0.315 組，權益也降到一半。剛才拿 77 最想碰到的對手，自己先擋掉六分之五，剩下的也沒了優勢。',
      '如果讓小盲單獨拿掉 66，兩手單挑權益都剩約 37.3%。把 66 放回去，你拿 77 增加 1.5%，拿 66 卻只增加 0.07%。',
    ],chart:chart('只改小盲推不推 66，CO 拿不同對子的單挑權益',()=>['66','77','99'].flatMap(h=>{
      const range=shoves(sb,h);
      return [[h+' 原本',percent(range.eq)],[h+' 去掉 66',equityWithout(range,['66'])]];
    }),'每兩列看同一手牌，先算原來的單挑權益，再把小盲的 66 拿掉。其他牌保持原來的全下組數。')},
    {title:'哪一次跟錯的代價最大？',paragraphs:[
      '對小盲，最後底池 84.3bb，打平要約 39.26%。價格比對 BTN 差一點。拿 77 跟注少賺 0.017bb，原解還跟了六成左右。拿 66 跟注卻要少賺 1.043bb，一組都不跟。',
      '實戰要是記成「有人推 40bb，我拿 66 都跟」，漏了對方的位置，還可能漏了自己第一次只加注 2%。把 66 的首次加注和平跟比例調錯一些，原解兩個選擇只差 0.001bb。這次遇到小盲推，跟錯一次就差了一整個大盲。',
      '再看 TT。兩桌都跟，兩次都多賺約 1.4bb。真要找一手面對這兩家都能放心跟注的口袋對，可以從這裡開始。',
    ],chart:chart('CO 拿這四手跟注各比棄牌多賺多少？',()=>['66','77','99','TT'].flatMap(h=>firstTwo.map(spot=>[
      h+' 對 '+spot.seat,callEV(spot.co,h)])),'每次都讓 LJ 先棄牌。圖中是遇到全下這一次的 EV 差，還沒有乘上先前加注的機率。',null,'bb')},
    {title:'換成大盲推，99 終於有了優勢',paragraphs:[
      '大盲推，LJ 棄牌。大盲會推約 2.2 組 99。你拿 88，一組都沒擋，對它們只分到約 18%。你拿 99，對面剩約 0.37 組，碰到時兩家權益各半。',
      '把大盲的 99 暫時拿掉，兩手單挑權益只差 0.01%。放回去，88 降到 39.22%，99 卻有約 40.01%。這一桌打平要約 39.5%，兩手剛好落在門檻兩邊。',
      '實際上你拿 88 跟注多賺 0.004bb，原解跟約 35%。拿 99 多賺 0.603bb，加到 6.9bb 的 0.48 組全都跟。這回能避開對手的大對子，才真的讓你手上的那兩張 9 值錢。',
    ],chart:chart('只改大盲推不推 99，CO 的 88 和 99 各有多少權益？',()=>['88','99'].flatMap(h=>{
      const range=shoves(bb,h);
      return [[h+' 原本',percent(range.eq)],[h+' 去掉 99',equityWithout(range,['99'])]];
    }),'從大盲全下的牌單獨拿掉 99。大盲仍然有 55、66 和少量 77 全下。')},
  ],
  rule:'口袋對升一級，先找全下方有幾組牌從領先你變成跟你平分權益，或從平分變成落後。對手沒推那些對子，升一級未必多賺。',
  transfer:'拿 77 遇到大盲推，能像 99 一樣每次都跟嗎？',
  resolution:'大盲推的 66 全都在，推的 99 也都在。原解跟注比棄牌少 0.009bb，跟了約 48%。77 和 88 才是這一桌最靠近打平的兩手對子。',
};

const dominated=['AJs','KQs'];
const queen={
  id:'cold-forty-queen',focus:'AQs',tags:[...tags,'AQs',...dominated],
  nodeIds:[bb.co,bb.lj,bb.third,sb.co,sb.third,btn.co,btn.third,reraiser(40)],
  title:'CO 拿 AQs 跟注 40bb 全下，大盲如果少推兩手牌呢？',
  holding:'AsQs',
  intro:'你拿 A♠️Q♠️ 在 CO 加到 6.9bb。BTN 和小盲棄牌，大盲推 40bb，原本開到 2.3bb 的 LJ 也棄牌。對面翻出 A❤️J❤️ 的時候，你很高興自己跟了。這樣的對手夠多嗎？',
  question:'假設大盲把 AJs 和 KQs 全部改成平跟，其他牌照舊。你拿 AQs，原本多賺的 2.55bb，估計還能剩多少？',
  feedback:'把大盲這兩手拿去跟注的牌從全下範圍抽掉，剩下的牌要重新算一次平均。先看這次跟注需要的權益。',
  sections:[
    {title:'同樣要補 33.1bb，面對大盲的跟注門檻最高',paragraphs:[
      '跟 33.1bb，兩家各放 40bb。加上 LJ 留下的 2.3bb、小盲的 0.5bb 和前注 1bb，最後底池 83.8bb。這裡打平要約 39.5% 權益。',
      '如果換成小盲推，大盲棄牌，就會多半個大盲留在底池裡。換成 BTN 推，兩盲都棄牌，比剛才再多半個大盲。對 BTN 跟注，打平只要約 39.03%。',
      '三個位置分別推多少？BTN 約 3.46%，小盲約 4.21%，大盲約 5%。面對 BTN 全下時，CO 的底池賠率最好，偏偏 BTN 推得最少。大盲比 BTN 多推的那批牌裡，會不會剛好有你最想看到的牌？',
    ],chart:chart('LJ 棄牌，CO 跟注不同位置的全下，要多少權益？',()=>fortyReplies.map(spot=>[spot.seat+' 推',breakEven(spot.co)]),
      '每一桌都只有 CO 和全下的玩家攤牌。盲位自己推的時候，原本的盲注已經包含在 40bb 裡。')},
    {title:'你拿 A♠️Q♠️，先把兩組黑桃拿走',paragraphs:[
      '大盲拿 AJs 全下 83.5%，四組合計 3.34 組。可是你有 A♠️，黑桃那組沒了。剩三種花色，各推 83.5%，合計 2.505 組。你對這手有約 70.88% 權益。',
      'KQs 也一樣，少了 Q♠️。大盲每種花色推 91.5%，剩下的三組合計 2.745 組。你對它能分到約 71.47%。這兩手加起來有 5.25 組，占扣牌以後約 52.39 組全下的十分之一。',
      '換成小盲，AJs 一組也不推，KQs 只剩約 0.855 組推，兩手合計占全下的不到 2%。再換到 BTN，AJs 每次都平跟，KQs 多半平跟，剩下棄牌。這次連一組都找不到。',
    ],chart:chart('你拿 AQs，三個位置各還有幾組 AJs 和 KQs 推 40bb？',()=>fortyReplies.flatMap(spot=>{
      const range=shoves(spot,'AQs');
      return dominated.map(h=>[spot.seat+' '+h,+(range.kept.find(k=>k.name===h)?.w??0).toFixed(3)]);
    }),'每手都只有三種花色能拿到。兩手各自乘上全下頻率。','jam',' 組')},
    {title:'少掉十分之一的組合，AQs 的權益會降多少？',paragraphs:[
      '只看大盲沒了 AJs 和 KQs 以後的全下，你的 AQs 估計剩 39.46% 權益。乘上底池 83.8bb，約拿回 33.07bb，和你再補的 33.1bb 幾乎相等。',
      '現在把兩手放回去。大約九成的時候你有 39.46%，一成的時候有 71% 左右，加權後約 42.64%。多出來的 3.18%，乘上 83.8bb，約值 2.66bb。',
      '小盲原本只推一點 KQs，拿掉後也從 39.31% 落到 38.67%。和 39.26% 的打平門檻比，那不到一組的 KQs 已經足以左右這個估算。',
    ],chart:chart('只和推的玩家單挑，去掉 AJs 和 KQs 前後的權益',()=>fortyReplies.flatMap(spot=>{
      const range=shoves(spot,'AQs');
      return [[spot.seat+' 原本',percent(range.eq)],[spot.seat+' 去掉兩手',equityWithout(range,dominated)]];
    }),'只扣你自己的底牌，沒有還原其他人棄掉的牌。對手若改推其他牌來補，得再按新的組合計算。')},
    {title:'回到 CO，原解有幾組真的跟？',paragraphs:[
      '你在 CO 拿 AQs，面對 LJ 開池，原解 82% 平跟，18% 加到 6.9bb。四組剩下 0.72 組會遇到這次全下。對大盲全部跟注，比棄牌多賺 2.55bb。剛才只用單挑估算，42.64% 乘上 83.8bb 再扣 33.1bb，約多賺 2.63bb。',
      '對小盲跟注只多賺 0.039bb，約 84% 跟，乘回去約 0.61 組。對 BTN 卻要少賺 0.585bb，一組都不跟。最便宜的那次，少了這兩手能靠踢腳壓住的牌，也少了小盲會推的 66。',
      '假設大盲確實把兩手都改成平跟，單挑估算裡跟注和棄牌就非常接近。原解和估算本來就差了約 0.08bb，不能用試算少賺的 0.03bb 斷定一定要棄牌。',
    ],chart:chart('CO 拿 AQs，跟注全下比棄牌多賺多少？',()=>fortyReplies.map(spot=>[spot.seat+' 推',callEV(spot.co,'AQs')]),
      '三列都回到對手原本的全下策略。沒有把拿掉兩手的假設當成重新求解的結果。',null,'bb')},
    {title:'如果 AQs 在 LJ 手上呢？',paragraphs:[
      '這次由 LJ 開到 2.3bb，CO 加注，大盲全下。你拿 AQs 仍然喜歡看到大盲的 AJs 和 KQs。只和大盲攤牌，37.7 除以 88.4，打平要約 42.65%。剛才原封不動保留那兩手算出的 42.64%，已經只夠打平。',
      '你身後還有 CO。拿 A♠️Q♠️，擋到一半 AA 和 QQ，卻還讓他留著約 5.31 組 AKo、三組 AKs 加到 6.9bb。這些牌遇到你都能靠踢腳領先。完整決策裡你拿 AQs 跟注少賺 2.715bb，四組全部棄牌。',
      '換成 AKo，CO 先前加注的 AK 剩約 6.13 組，兩家踢腳相同，遇到他的 AKs 也還有約 47.5% 權益。你自己對大盲單挑的權益又提高到約 47.91%。即使身後還有人，原解也已經每次都跟。',
    ],chart:chart('大盲推 40bb，LJ 拿這三手跟注比棄牌多賺多少？',()=>byHand(['AQs','AKo','JJ'],h=>callEV(bb.lj,h)),
      '這一張圖的決定發生在 CO 行動之前。前面估算 CO 的 AK 有幾組加注，還沒指定大盲的底牌，也不表示它們都會跟進來。',null,'bb')},
  ],
  rule:'想拿 AQs 跟注全下，先找對手有幾組會拿來推的同花 AJ 和 KQ。只要其中幾組改成平跟，你原本多出來的權益就可能用完。',
  transfer:'現在你坐大盲拿 AJs 推，LJ 棄牌。剛才的 0.72 組 AQs，還能有幾組跟你？',
  resolution:'你自己拿走一張 A，四種同花 AQ 剩三種。每種有 18% 加到 6.9bb，又每次都跟大盲全下，合計約 0.54 組。換到另一邊，剛才壓著你的 AQs 也得扣牌。',
};

export const coldForty=[jacks,sixes,queen];
