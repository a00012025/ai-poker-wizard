import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {rate} from '../../third-weights.js';
import {showdown} from './deep-family.js';
import {bbPot} from './bb-reraised-study.js';
import {reraiseLesson} from './reraise-depth-study.js';
import {boards} from './small-depth-study.js';
import {caller,firstBets,shares,topPair,versus} from './short-report-study.js';

const low=bbPot(20,'BTN','king'),shortCall='br-c17-BB-BTN-R6';
const kickers=['Ks6s','KsJs'];

const smallKicker=reraiseLesson('bb-small-kicker',low,'AA',{
  seat:'BB',extra:[shortCall],tags:['17bb','頂對','踢腳','後門順子','超對'],
  focusByNode:{[caller(low)]:'K6s',[shortCall]:'K6s'},
  title:'K43 翻到頂對，BTN 拿 K6s 怎麼比 KJs 多兩個百分點？',
  intro:'20bb，BTN 拿 K♠️6♠️ 開到 2bb，小盲棄牌。大盲拿 A❤️A☘️ 加到 6bb，BTN 跟。底池 13.5bb，雙方各剩 14bb。翻牌 K❤️4🔷3☘️。',
  question:'如果 BTN 已經知道對手拿 AA，會想把 6♠️ 換成 J♠️ 嗎？現在把大盲的牌蓋起來，改跟整個 3bet 範圍比，答案又會不會變？',
  feedback:'先找最常靠踢腳贏錢的那幾手 K，看看它們有沒有加到 6bb。再把兩個人手上的牌都翻開，試著發一張 5。',
  sections:[
    {title:'一樣跟到 6bb，從 17bb 換到 20bb',paragraphs:[
      '17bb，BTN 拿 K6s 開到 2bb，面對大盲加到 6bb，四組都跟。20bb，開池和再加注一樣大，K6s 改成大約四分之三跟注，剩下棄牌。',
      '這裡 K6s 的跟和棄，期望值顯示到小數第三位都是零。KJs 也有七成左右平跟，另外三成卻是推回去。光看這兩手都有不少平跟，會漏掉翻前強度的差距。',
      '現在只看兩手都平跟了的情況。翻出 K43 時，J 踢腳要比 6 踢腳值錢，最直接的方式是遇到對手剛好拿 KT、K9、K8 之類的牌。'
    ],chart:chart('BTN 面對大盲加到 6bb，同花 K 平跟多少？',()=>['K6s','KJs'].flatMap(h=>
      [shortCall,caller(low)].map((id,i)=>[(i?20:17)+'bb '+h,rate(id,'C',h)])),
      '兩個深度翻牌底池都會是 13.5bb，身後分別剩 11bb 和 14bb。近乎打平的細微頻率可能受收斂誤差影響。','call')},
    {title:'翻到頂對之前，那些中間的 K 去哪裡了？',paragraphs:[
      '20bb，面對 BTN 開池，大盲拿 KTo、K9o 都平跟，K8o 也只有 1.5% 加到 6bb。KTs、K9s、K8s 三手同花都沒有加到這個尺寸。',
      '再看另一頭。大盲拿 AKo、KQo 直接推，AKs 則幾乎全部加到 6bb。少量拿來加注的 K4o 和 K3o，碰到這張翻牌已經有兩對。',
      '所以拿 KJ，最希望對手帶進來的那些比較小的 K，現在幾乎碰不到。遇到 AK 或兩對，J 踢腳跟 6 踢腳一樣，都還要追。'
    ],chart:chart('20bb，大盲面對 BTN，這一手加到 6bb 的比例',()=>['AKs','KQo','KTo','K8o'].map(h=>[
      h,rate('c20-BB-BTN','R6',h)
    ]),'大盲加到 6bb 和直接全下的範圍要分開看。','raise')},
    {title:'把大盲所有加到 6bb 的牌放回來',paragraphs:[
      '在 K❤️4🔷3☘️ 上，K♠️6♠️ 對大盲有約 68% 攤牌權益。換成 K♠️J♠️，反而掉到約 66%。',
      '把 K❤️ 換成 Q❤️，變成 Q❤️4🔷3☘️。兩手現在都只剩 K 高，KJ 又略高一點。剛才那兩個百分點，只出現在兩手都配到頂對的那張翻牌。',
      '想知道這張 6 的好處，先把對手換成最不想碰到的牌。大盲拿 K🔷K☘️，自己拿 K♠️，公牌又有一張 K❤️，外面一張 K 都沒了。'
    ],chart:chart('BTN 兩種黑桃 K 對大盲完整 3bet 範圍的權益',()=>versus(low,'BB',kickers.map(h=>[boardText(h),h])),
      '扣掉公牌和 BTN 的底牌，按大盲翻前加到 6bb 的比重計算。還沒發生翻牌下注。')},
    {title:'對上暗三條，從一張順子都沒有開始數',paragraphs:[
      'K♠️J♠️ 碰到頂暗三條，轉河就算連續來兩張 J，自己做成 J 葫蘆，對手也有 K 葫蘆。這張翻牌連一張黑桃都沒有，還湊不成同花。',
      '把踢腳換成 7♠️，轉河有 5 和 6 可以追順子。再往下到 6♠️，可以靠 2 和 5，或 5 和 7。每種點數各四張，兩條路合計 32 種轉河牌。',
      '5♠️ 還多一條路。可以來 A 和 2、2 和 6，或 6 和 7。踢腳一路變小，對這一手 KK 的權益反而從零增加到將近 5%。'
    ],chart:chart('K43 上，大盲固定有 K🔷K☘️，BTN 還能贏多少？',()=>{
      const b=boards(low)[0].board;
      return ['KsJs','Ks8s','Ks7s','Ks6s','Ks5s'].map(h=>[boardText(h),showdown(b,h,'KdKc')]);
    },'已知七張牌，還有 990 種不分先後的轉河牌。K♠️6♠️ 贏其中 32 種。')},
    {title:'回到一開始那手 AA，翻牌先過到轉牌 5❤️',paragraphs:[
      '現在桌上是 K❤️4🔷3☘️5❤️。大盲拿 A❤️A☘️，BTN 拿 K♠️J♠️。剩下兩張 K 和三張 J 可以反超，五張補牌，河牌有 44 種可能。',
      'BTN 改拿 K♠️6♠️。一樣有兩張 K，原本三張 J 換成三張 6。再加四張 2 和四張 7，變成十三張。就算來 2 也不用怕大盲有 A，小順還是輸給 6 高順。',
      '對手換成 A🔷K🔷，兩張 K 就不能再算。雙方會一起做成三條，A 踢腳還是贏。這時 KJ 只能靠三張 J，K6 除了三張 6 還多八張順子補牌。'
    ],chart:chart('轉牌固定 5❤️，BTN 對 AA 和 AK 的攤牌權益',()=>{
      const b=boards(low)[0].board+'5h';
      return ['AhAc','AdKd'].flatMap(h=>kickers.map(k=>[
        'K'+k[2]+' 對 '+h[0]+h[2],showdown(b,k,h)
      ]));
    },'轉牌是指定來做比較的。兩個人如果還有籌碼可以下注，後面的跟注期望值要另外算。')},
    {title:'從一手頂對回到兩家的範圍',paragraphs:[
      'K43 上大盲先下注約 26%。Q43 上卻打到約 72%。如果認為大盲換到 Q 高面比較容易配到頂對，先把兩家的頂對比例都算出來。',
      'BTN 拿 KQo 平跟的有約 10.56 組，KJo 約 7.32 組，KTo 約 5.64 組。KQo 翻到 K 或 Q 都中，另外兩手改拿 QJo 和 QTo，翻前跟進來的只剩約 4.86 組和 1.62 組。',
      '扣完公牌，BTN 在 K43 的確有更多頂對。但大盲自己的頂對也從約 8% 掉到 3%。所以還得往上找，換成 Q 高面，到底多了哪些能收錢的牌？'
    ],chart:chart('只看剛好頂對，超對和兩對都先不算',()=>shares(low,topPair),
      '頂對占各自到達翻牌範圍的比例。這裡還沒有指定誰拿 K♠️6♠️。')},
    {title:'把原本的暗三條換成六組超對',paragraphs:[
      '大盲的 AA 和 KK 都是六組加到 6bb。K43 上，AA 有六組超對，KK 剩三組暗三條。到了 Q43，AA 和 KK 合起來就有十二組超對。',
      '大盲拿 KK，翻成暗三條當然比超對強。不過在 K43 上，自己加上公牌已經用掉三張 K，對手想拿一對 K 付錢也變得困難。',
      '換成 Q43，大盲拿 KK 不會擋掉 QJs、Q9s、Q8s。對方配到 Q 以後還有機會付錢。連同前面 BTN 頂對減少的情況一起看，才比較容易理解大盲為什麼能在 Q43 打這麼多小注。'
    ],chart:chart('超對占兩家各自範圍多少？',()=>shares(low,(r,b)=>r.hand==='AA'||(r.hand==='KK'&&b[0]==='Q')),
      'BTN 翻前也留了 AA、KK，只是平跟範圍比大盲加到 6bb 的範圍寬得多。')},
    {title:'大盲少打的那部分，換誰收錢？',paragraphs:[
      'K43 上，大盲過牌之後，輪到 BTN 時約有 84% 會打。換到 Q43，大盲過牌以後，BTN 也有約 64% 會下注。',
      '還要乘回大盲有多常過牌。一百次 K43，約有 62 次換 BTN 先打。一百次 Q43，只有約 18 次。兩家都過牌的比例反而很接近，分別約 12% 和 10%。',
      '所以在 K43 上，大盲雖然較少先打，這一輪還是很常有錢進到底池。至於 BTN 拿 K6s，別因為頂對踢腳小就先把它放到最弱的那一端，先看對方還剩哪些 K，再看哪些轉牌能多給自己一條路。'
    ],chart:chart('每百局翻到這張牌，最先下注的是哪一家？',()=>firstBets(low),
      '使用兩家整個範圍的行動。指定 AA 或 K6s 以後，對方的行動比例還會受阻擋效應影響。')}
  ],
  rule:'頂對的踢腳值多少，先看對手有沒有帶進那些剛好被自己壓住的頂對。如果這些牌很少，再比兩種踢腳落後時各能靠什麼追上。',
  transfer:'K♠️5♠️ 對 KK 的順子機會比 K♠️6♠️ 還多。換成大盲整個加注範圍，還能再多贏一點嗎？',
  resolution:'兩手幾乎一樣。K♠️5♠️ 約 68.14%，K♠️6♠️ 約 68.26%。只看對手剛好有暗三條，能看清楚後門順子的差別。碰到其他牌，順子的補牌和被自己擋掉的組合都會跟著變。'
});

export const bbShort=[smallKicker];
